import { createItineraryService } from "./itineraryService.js";
import {
  renderResults,
  hideError,
  showError,
  resetResults,
  setLoading,
} from "../ui/render.js";
import { generateICS } from "../domain/ics.js";
import { downloadFile } from "../utils/download.js";

const DEFAULT_ICS_FILE_NAME = "itinerary.ics";
const TUTORIAL_DISMISSED_KEY = "icsgen_tutorial_dismissed";
const INPUT_MODE_TEXT = "text";
const INPUT_MODE_IMAGE = "image";

function getDatePart(value) {
  if (!value || typeof value !== "string") return "";
  const [date] = value.split("T");
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "";
}

function buildIcsFileName(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return DEFAULT_ICS_FILE_NAME;
  }

  const sorted = [...events].sort((a, b) =>
    String(a.dtstart || "").localeCompare(String(b.dtstart || ""))
  );
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const startDate = getDatePart(first?.dtstart);
  const endDate = getDatePart(last?.dtend || last?.dtstart);

  if (startDate && endDate && startDate !== endDate) {
    return `itinerary-${startDate}-to-${endDate}.ics`;
  }
  if (startDate || endDate) {
    return `itinerary-${startDate || endDate}.ics`;
  }
  return DEFAULT_ICS_FILE_NAME;
}

export function createAppController({
  dom,
  settingsStore,
  providerFactory,
  imageInputController,
  apiKeyModal,
  settingsModal,
  openSettingsModal,
}) {
  let eventsData = [];
  let inputMode = INPUT_MODE_TEXT;

  const setInputMode = (mode) => {
    if (mode !== INPUT_MODE_TEXT && mode !== INPUT_MODE_IMAGE) return;
    inputMode = mode;
    const isText = mode === INPUT_MODE_TEXT;
    dom.textInputPanel.classList.toggle("hidden", !isText);
    dom.imageInputPanel.classList.toggle("hidden", isText);
    dom.modeTextBtn.classList.toggle("is-active", isText);
    dom.modeImageBtn.classList.toggle("is-active", !isText);
    dom.modeTextBtn.setAttribute("aria-selected", String(isText));
    dom.modeImageBtn.setAttribute("aria-selected", String(!isText));
  };

  const showTutorial = () => {
    dom.hero.classList.remove("hidden");
    dom.appShell.classList.remove("tutorial-dismissed");
    dom.hero.classList.add("fade-in");
    window.localStorage.removeItem(TUTORIAL_DISMISSED_KEY);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const dismissTutorial = () => {
    dom.hero.classList.add("hidden");
    dom.appShell.classList.add("tutorial-dismissed");
    window.localStorage.setItem(TUTORIAL_DISMISSED_KEY, "true");
  };

  const resetForm = () => {
    dom.textInput.value = "";
    imageInputController.clearImage();
    resetResults({
      resultsContainer: dom.resultsContainer,
      downloadContainer: dom.downloadContainer,
      loader: dom.loader,
      emptyState: dom.emptyState,
      eventCount: dom.eventCount,
    });
    hideError(dom.errorMessage);
    eventsData = [];
    dom.generateBtn.disabled = false;
    dom.generateBtn.classList.remove("btn-disabled");
  };

  const normalizeBase64Payload = (value) => {
    if (!value || typeof value !== "string") return "";
    let normalized = value.trim();
    if (!normalized) return "";
    normalized = normalized.replace(/[\r\n\t]/g, "");
    normalized = normalized.replace(/ /g, "+");
    normalized = normalized.replace(/-/g, "+").replace(/_/g, "/");
    normalized = normalized.replace(/[^A-Za-z0-9+/=]/g, "");
    const remainder = normalized.length % 4;
    if (remainder) {
      normalized = normalized.padEnd(normalized.length + (4 - remainder), "=");
    }
    return normalized;
  };

  const decodeBase64ToText = (value) => {
    if (!value || typeof value !== "string") return "";
    let input = value.trim();
    if (!input) return "";

    if (input.startsWith("data:")) {
      const splitIndex = input.indexOf(",");
      if (splitIndex !== -1) {
        input = input.slice(splitIndex + 1);
      }
    }

    const decodePercent = (text) => {
      try {
        return decodeURIComponent(text);
      } catch {
        return text;
      }
    };

    input = decodePercent(input);
    if (input.includes("%")) {
      input = decodePercent(input);
    }

    const tryDecode = (payload) => {
      const normalized = normalizeBase64Payload(payload);
      if (!normalized) return "";
      const binary = window.atob(normalized);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    };

    try {
      let decoded = tryDecode(input);
      if (!decoded) return "";

      const looksLikeBase64 = (text) => {
        const compact = text.replace(/\s/g, "");
        return (
          compact.length >= 32 &&
          compact.length % 4 === 0 &&
          /^[A-Za-z0-9+/=]+$/.test(compact)
        );
      };

      if (looksLikeBase64(decoded)) {
        const secondPass = tryDecode(decoded);
        if (secondPass) {
          decoded = secondPass;
        }
      }

      return decoded.trim() ? decoded : "";
    } catch (error) {
      console.error("Failed to decode base64 input:", error);
      return "";
    }
  };

  const getUrlSeedInput = () => {
    const href = window.location.href;
    const queryFromHref = href.includes("?")
      ? href.split("?")[1].split("#")[0]
      : "";
    const searchParams = new URLSearchParams(
      window.location.search || queryFromHref
    );
    let hashParams = null;
    if (window.location.hash) {
      const rawHash = window.location.hash.replace(/^#\/?/, "");
      const hashQuery = rawHash.startsWith("?") ? rawHash.slice(1) : rawHash;
      if (hashQuery) {
        hashParams = new URLSearchParams(hashQuery);
      }
    }

    const getParam = (name) => {
      if (searchParams.has(name)) return searchParams.get(name) ?? "";
      if (hashParams && hashParams.has(name)) return hashParams.get(name) ?? "";
      return null;
    };

    const inputValue = getParam("input");
    if (!inputValue) return null;
    const decoded = decodeBase64ToText(inputValue);
    if (!decoded) {
      return {
        error:
          "Could not decode input. Ensure the input parameter is base64-encoded text.",
      };
    }
    return {
      mode: INPUT_MODE_TEXT,
      value: decoded,
    };
  };

  const tutorialDismissed =
    window.localStorage.getItem(TUTORIAL_DISMISSED_KEY) === "true";
  if (tutorialDismissed) {
    dom.hero.classList.add("hidden");
    dom.appShell.classList.add("tutorial-dismissed");
  }

  dom.helpBtn.addEventListener("click", showTutorial);
  dom.dismissHeroBtn.addEventListener("click", dismissTutorial);
  dom.footerSettingsBtn?.addEventListener("click", () => {
    if (typeof openSettingsModal === "function") {
      openSettingsModal();
    } else {
      settingsModal.classList.remove("hidden");
    }
  });

  dom.modeTextBtn.addEventListener("click", () => setInputMode(INPUT_MODE_TEXT));
  dom.modeImageBtn.addEventListener("click", () => setInputMode(INPUT_MODE_IMAGE));
  setInputMode(INPUT_MODE_TEXT);

  dom.resetBtn.addEventListener("click", resetForm);

  const parseItinerary = async () => {
    if (!settingsStore.isConfigured()) {
      showError(
        dom.errorMessage,
        "Configure your OpenAI-compatible endpoint, API key, and model first."
      );
      if (apiKeyModal) {
        apiKeyModal.classList.remove("hidden");
      } else if (typeof openSettingsModal === "function") {
        openSettingsModal();
      } else {
        settingsModal.classList.remove("hidden");
      }
      return;
    }

    const text = dom.textInput.value.trim();
    const imageBase64 = imageInputController.getImageBase64();
    const imageMimeType = imageInputController.getImageMimeType?.() || null;

    if (inputMode === INPUT_MODE_TEXT && !text) {
      showError(dom.errorMessage, "Paste your itinerary text before parsing.");
      return;
    }

    if (inputMode === INPUT_MODE_IMAGE && !imageBase64) {
      showError(dom.errorMessage, "Upload an itinerary image before parsing.");
      return;
    }

    hideError(dom.errorMessage);
    resetResults({
      resultsContainer: dom.resultsContainer,
      downloadContainer: dom.downloadContainer,
      loader: dom.loader,
      emptyState: dom.emptyState,
      eventCount: dom.eventCount,
    });
    setLoading(
      {
        loader: dom.loader,
        generateBtn: dom.generateBtn,
        emptyState: dom.emptyState,
      },
      true
    );

    let hadResults = false;
    try {
      const itineraryService = createItineraryService({
        provider: providerFactory(),
      });
      eventsData = await itineraryService.parseItinerary({
        text: inputMode === INPUT_MODE_TEXT ? text : "",
        imageBase64: inputMode === INPUT_MODE_IMAGE ? imageBase64 : null,
        imageMimeType: inputMode === INPUT_MODE_IMAGE ? imageMimeType : null,
      });

      hadResults = renderResults(
        {
          resultsContainer: dom.resultsContainer,
          downloadContainer: dom.downloadContainer,
          emptyState: dom.emptyState,
          eventCount: dom.eventCount,
        },
        eventsData
      );

      if (!hadResults) {
        showError(
          dom.errorMessage,
          "No calendar events were found in the provided input."
        );
      }
    } catch (error) {
      console.error("API call failed:", error);
      const message =
        error?.message || "Failed to parse itinerary. Please try again.";
      showError(dom.errorMessage, message);

      if (
        error?.code === "AUTH_ERROR" ||
        message.includes("Authentication failed")
      ) {
        if (typeof openSettingsModal === "function") {
          openSettingsModal(message);
        } else {
          settingsModal.classList.remove("hidden");
        }
      }
    } finally {
      setLoading(
        {
          loader: dom.loader,
          generateBtn: dom.generateBtn,
          emptyState: hadResults ? null : dom.emptyState,
        },
        false
      );
      if (!hadResults) {
        dom.emptyState?.classList.remove("hidden");
      }
    }
  };

  dom.generateBtn.addEventListener("click", parseItinerary);

  const urlSeed = getUrlSeedInput();
  if (urlSeed?.error) {
    showError(dom.errorMessage, urlSeed.error);
  } else if (urlSeed?.value) {
    setInputMode(INPUT_MODE_TEXT);
    dom.textInput.value = urlSeed.value;
    imageInputController.clearImage();

    window.setTimeout(() => {
      parseItinerary();
    }, 0);
  }

  dom.downloadBtn.addEventListener("click", () => {
    if (!eventsData || eventsData.length === 0) return;
    const icsContent = generateICS(eventsData);
    const fileName = buildIcsFileName(eventsData);
    downloadFile(icsContent, fileName, "text/calendar;charset=utf-8");
  });

  return {
    resetForm,
  };
}
