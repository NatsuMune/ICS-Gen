import { buildItineraryPrompt } from "../../domain/itineraryPrompt.js";
import { parseModelJson } from "../../utils/parseModelJson.js";
import { isLocalBaseUrl, isValidBaseUrl } from "../settingsStore.js";

export const DEFAULT_OPENAI_COMPATIBLE_BASE_URL = "https://api.openai.com/v1";
const CHAT_COMPLETIONS_PATH = "/chat/completions";

export function buildChatCompletionsUrl(
  baseUrl = DEFAULT_OPENAI_COMPATIBLE_BASE_URL
) {
  const raw = (baseUrl || DEFAULT_OPENAI_COMPATIBLE_BASE_URL).trim();
  if (!isValidBaseUrl(raw)) {
    throw new Error(
      "Invalid provider base URL. Use a full http:// or https:// URL."
    );
  }

  const parsed = new URL(raw);
  const normalizedPath = parsed.pathname.replace(/\/+$/, "");
  parsed.pathname = normalizedPath.endsWith(CHAT_COMPLETIONS_PATH)
    ? normalizedPath
    : `${normalizedPath}${CHAT_COMPLETIONS_PATH}`;
  return parsed.toString();
}

export function detectImageMimeType(base64) {
  if (!base64 || typeof base64 !== "string") return "image/png";
  if (base64.startsWith("/9j/")) return "image/jpeg";
  if (base64.startsWith("iVBOR")) return "image/png";
  if (base64.startsWith("R0lG")) return "image/gif";
  if (base64.startsWith("UklGR")) return "image/webp";
  return "image/png";
}

function buildImageDataUrl(imageBase64, imageMimeType) {
  const trimmed = imageBase64.trim();
  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }
  const mimeType = imageMimeType || detectImageMimeType(trimmed);
  return `data:${mimeType};base64,${trimmed}`;
}

function extractMessageText(message) {
  if (!message || typeof message !== "object") return "";

  if (typeof message.content === "string" && message.content.trim()) {
    return message.content;
  }

  if (Array.isArray(message.content)) {
    const joined = message.content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part?.type === "text" && typeof part.text === "string") {
          return part.text;
        }
        return "";
      })
      .join("\n")
      .trim();
    if (joined) return joined;
  }

  if (typeof message.reasoning === "string" && message.reasoning.trim()) {
    return message.reasoning;
  }

  if (
    typeof message.reasoning_content === "string" &&
    message.reasoning_content.trim()
  ) {
    return message.reasoning_content;
  }

  if (Array.isArray(message.reasoning_details)) {
    return message.reasoning_details
      .map((detail) => (typeof detail?.text === "string" ? detail.text : ""))
      .join("\n")
      .trim();
  }

  return "";
}

function extractErrorDetail(errorBody) {
  if (!errorBody) return "";
  try {
    const parsed = JSON.parse(errorBody);
    const message = parsed?.error?.message || parsed?.message;
    if (typeof message === "string" && message.trim()) {
      return message.trim();
    }
  } catch {
    // Non-JSON error body; fall through to raw text.
  }
  return errorBody.trim().slice(0, 240);
}

function shouldRetryWithoutResponseFormat(status, errorBody) {
  return (
    (status === 400 || status === 422) &&
    /response_format|json_object|structured output/i.test(errorBody || "")
  );
}

function createAuthError(message) {
  const error = new Error(message);
  error.code = "AUTH_ERROR";
  return error;
}

export function createOpenAICompatibleProvider({
  fetchImpl = window.fetch.bind(window),
  settingsStore,
  nowProvider = () => new Date(),
} = {}) {
  if (!settingsStore) {
    throw new Error("settingsStore is required");
  }

  const name = "openai-compatible";

  async function sendChatCompletion({ url, headers, payload }) {
    try {
      return await fetchImpl(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
    } catch {
      const target = new URL(url).origin;
      throw new Error(
        `Could not reach ${target}. Check the base URL, your connection, and browser CORS settings.`
      );
    }
  }

  async function parseItinerary({ text, imageBase64, imageMimeType }) {
    const baseUrl = settingsStore.getBaseUrl();
    const apiKey = settingsStore.getApiKey();
    const model = settingsStore.getModel();

    if (!isValidBaseUrl(baseUrl)) {
      throw new Error(
        "Invalid provider base URL. Use a full http:// or https:// URL."
      );
    }

    if (!model) {
      throw new Error("Provider model is not configured.");
    }

    if (!apiKey && !isLocalBaseUrl(baseUrl)) {
      throw new Error("Provider API key is not configured.");
    }

    const endpointUrl = buildChatCompletionsUrl(baseUrl);
    const systemPrompt = buildItineraryPrompt(nowProvider());
    const trimmedText = typeof text === "string" ? text.trim() : "";

    let userContent;
    if (imageBase64) {
      userContent = [
        {
          type: "text",
          text:
            trimmedText || "Extract all itinerary events from this image as JSON.",
        },
        {
          type: "image_url",
          image_url: {
            url: buildImageDataUrl(imageBase64, imageMimeType),
          },
        },
      ];
    } else {
      userContent = trimmedText;
    }

    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ];

    const headers = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    const payload = {
      model,
      messages,
      response_format: { type: "json_object" },
    };

    let response = await sendChatCompletion({
      url: endpointUrl,
      headers,
      payload,
    });

    let errorBody = "";
    if (!response.ok) {
      errorBody = await response.text();
      if (shouldRetryWithoutResponseFormat(response.status, errorBody)) {
        const fallbackPayload = { model, messages };
        response = await sendChatCompletion({
          url: endpointUrl,
          headers,
          payload: fallbackPayload,
        });
        errorBody = response.ok ? "" : await response.text();
      }
    }

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw createAuthError(
          "Authentication failed. Verify your API key and endpoint permissions."
        );
      }
      const detail = extractErrorDetail(errorBody);
      throw new Error(
        detail
          ? `API request failed (${response.status}): ${detail}`
          : `API request failed with status ${response.status}.`
      );
    }

    const result = await response.json();
    const choice = result?.choices?.[0];
    const message = choice?.message;

    if (!message) {
      throw new Error("Provider returned an unexpected response structure.");
    }

    if (typeof message.refusal === "string" && message.refusal.trim()) {
      throw new Error(`Model refused the request: ${message.refusal.trim()}`);
    }

    const jsonText = extractMessageText(message);
    if (!jsonText) {
      if (choice?.finish_reason === "length") {
        throw new Error(
          "Model hit its output token limit before returning events. Try a different model."
        );
      }
      throw new Error(
        "Model returned no content. Try a vision-capable or non-reasoning model."
      );
    }

    try {
      const parsedData = parseModelJson(jsonText);
      if (!Array.isArray(parsedData.events)) {
        throw new Error('Response JSON is missing an "events" array.');
      }
      return parsedData.events;
    } catch (error) {
      console.error("Failed to parse model JSON:", error, jsonText);
      if (choice?.finish_reason === "length") {
        throw new Error(
          "Model output was truncated before finishing JSON. Try a different model."
        );
      }
      throw new Error("Model returned invalid JSON. Please try again.");
    }
  }

  return {
    name,
    parseItinerary,
  };
}
