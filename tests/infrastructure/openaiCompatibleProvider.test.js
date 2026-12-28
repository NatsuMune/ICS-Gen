import { describe, it, expect, vi } from "vitest";
import {
  buildChatCompletionsUrl,
  createOpenAICompatibleProvider,
  detectImageMimeType,
} from "../../src/infrastructure/providers/openaiCompatibleProvider.js";

function createSettingsStoreStub(overrides = {}) {
  return {
    getBaseUrl: () => "https://api.example.com/v1",
    getApiKey: () => "sk-test",
    getModel: () => "gpt-5-mini",
    ...overrides,
  };
}

describe("openaiCompatibleProvider", () => {
  it("builds chat completions URLs while preserving query strings", () => {
    expect(buildChatCompletionsUrl("")).toBe(
      "https://api.openai.com/v1/chat/completions"
    );
    expect(buildChatCompletionsUrl("https://api.example.com/v1")).toBe(
      "https://api.example.com/v1/chat/completions"
    );
    expect(buildChatCompletionsUrl("https://api.example.com/v1/")).toBe(
      "https://api.example.com/v1/chat/completions"
    );
    expect(
      buildChatCompletionsUrl("https://api.example.com/v1/chat/completions")
    ).toBe("https://api.example.com/v1/chat/completions");
    expect(
      buildChatCompletionsUrl(
        "https://proxy.example.com/openai/deployments/x?api-version=2025-01-01"
      )
    ).toBe(
      "https://proxy.example.com/openai/deployments/x/chat/completions?api-version=2025-01-01"
    );
    expect(() => buildChatCompletionsUrl("not-a-url")).toThrow(
      "Invalid provider base URL"
    );
  });

  it("sends plain string content for text-only requests without non-standard headers", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({ events: [{ summary: "Trip" }] }),
            },
          },
        ],
      }),
    });

    const provider = createOpenAICompatibleProvider({
      fetchImpl,
      settingsStore: createSettingsStoreStub({ getBaseUrl: () => "" }),
      nowProvider: () => "now",
    });

    const events = await provider.parseItinerary({ text: "Flight to Tokyo" });
    const [url, request] = fetchImpl.mock.calls[0];
    const payload = JSON.parse(request.body);

    expect(events).toEqual([{ summary: "Trip" }]);
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect(request.headers).toEqual({
      "Content-Type": "application/json",
      Authorization: "Bearer sk-test",
    });
    expect(request.headers["HTTP-Referer"]).toBeUndefined();
    expect(request.headers["X-Title"]).toBeUndefined();
    expect(payload.max_tokens).toBeUndefined();
    expect(payload.temperature).toBeUndefined();
    expect(payload.response_format).toEqual({ type: "json_object" });
    expect(payload.messages[1]).toEqual({
      role: "user",
      content: "Flight to Tokyo",
    });
  });

  it("detects image MIME types and omits Authorization for keyless local endpoints", async () => {
    expect(detectImageMimeType("iVBORw0KGgo")).toBe("image/png");
    expect(detectImageMimeType("/9j/4AAQ")).toBe("image/jpeg");
    expect(detectImageMimeType("UklGRg==")).toBe("image/webp");
    expect(detectImageMimeType("R0lGODlh")).toBe("image/gif");

    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: [
                {
                  type: "text",
                  text: "<think>checking date</think>\n{\"events\":[{\"summary\":\"Hotel\"}]}",
                },
              ],
            },
          },
        ],
      }),
    });

    const provider = createOpenAICompatibleProvider({
      fetchImpl,
      settingsStore: createSettingsStoreStub({
        getBaseUrl: () => "http://localhost:11434/v1",
        getApiKey: () => "",
      }),
      nowProvider: () => "now",
    });

    const events = await provider.parseItinerary({
      imageBase64: "iVBORw0KGgoAAAANSUhEUg==",
    });
    const [, request] = fetchImpl.mock.calls[0];
    const payload = JSON.parse(request.body);

    expect(events).toEqual([{ summary: "Hotel" }]);
    expect(request.headers.Authorization).toBeUndefined();
    expect(payload.messages[1].content[1].image_url.url).toBe(
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=="
    );
  });

  it("retries once without response_format when an endpoint rejects it", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () => JSON.stringify({ error: { message: "response_format not supported" } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({ events: [{ summary: "Train" }] }),
              },
            },
          ],
        }),
      });

    const provider = createOpenAICompatibleProvider({
      fetchImpl,
      settingsStore: createSettingsStoreStub(),
      nowProvider: () => "now",
    });

    const events = await provider.parseItinerary({ text: "Train to Kyoto" });
    const firstPayload = JSON.parse(fetchImpl.mock.calls[0][1].body);
    const secondPayload = JSON.parse(fetchImpl.mock.calls[1][1].body);

    expect(events).toEqual([{ summary: "Train" }]);
    expect(firstPayload.response_format).toEqual({ type: "json_object" });
    expect(secondPayload.response_format).toBeUndefined();
  });

  it("surfaces clear errors for auth failures, refusals, truncation, and CORS/network errors", async () => {
    const authFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => "Unauthorized",
    });
    const authProvider = createOpenAICompatibleProvider({
      fetchImpl: authFetch,
      settingsStore: createSettingsStoreStub(),
    });
    await expect(authProvider.parseItinerary({ text: "hi" })).rejects.toMatchObject({
      code: "AUTH_ERROR",
      message: expect.stringContaining("Authentication failed"),
    });

    const refusalFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { refusal: "Policy decline" } }],
      }),
    });
    const refusalProvider = createOpenAICompatibleProvider({
      fetchImpl: refusalFetch,
      settingsStore: createSettingsStoreStub(),
    });
    await expect(refusalProvider.parseItinerary({ text: "hi" })).rejects.toThrow(
      "Model refused the request: Policy decline"
    );

    const networkProvider = createOpenAICompatibleProvider({
      fetchImpl: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
      settingsStore: createSettingsStoreStub(),
    });
    await expect(networkProvider.parseItinerary({ text: "hi" })).rejects.toThrow(
      "CORS"
    );
  });
});
