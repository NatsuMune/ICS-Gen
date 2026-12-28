import { describe, it, expect } from "vitest";
import { createAppController } from "../../src/app/controller.js";
import { createSettingsStore } from "../../src/infrastructure/settingsStore.js";
import { createMemoryStorage } from "../helpers/storage.js";

function setupDom() {
  document.body.innerHTML = `
    <div class="app-shell"></div>
    <section id="tutorial-hero"></section>
    <button id="help-btn"></button>
    <button id="dismiss-hero-btn"></button>
    <button id="footer-settings-btn"></button>
    <button id="mode-text-btn"></button>
    <button id="mode-image-btn"></button>
    <div id="text-input-panel"></div>
    <div id="image-input-panel"></div>
    <textarea id="text-input"></textarea>
    <input id="image-upload-input" />
    <button id="generate-btn"></button>
    <button id="download-btn"></button>
    <div id="loader" class="hidden"></div>
    <div id="empty-state"></div>
    <span id="event-count" class="hidden"></span>
    <div id="results-container" class="hidden"></div>
    <div id="download-container" class="hidden"></div>
    <div id="error-message" class="hidden"></div>
    <div id="drop-zone"></div>
    <div id="upload-prompt"></div>
    <div id="image-preview-container"></div>
    <img id="image-preview" />
    <div id="image-name"></div>
    <button id="remove-image-btn"></button>
    <div id="api-key-modal" class="hidden"></div>
    <button id="reset-btn"></button>
    <button id="settings-btn"></button>
    <div id="settings-modal" class="hidden"></div>
  `;

  return {
    appShell: document.querySelector(".app-shell"),
    hero: document.getElementById("tutorial-hero"),
    helpBtn: document.getElementById("help-btn"),
    dismissHeroBtn: document.getElementById("dismiss-hero-btn"),
    footerSettingsBtn: document.getElementById("footer-settings-btn"),
    modeTextBtn: document.getElementById("mode-text-btn"),
    modeImageBtn: document.getElementById("mode-image-btn"),
    textInputPanel: document.getElementById("text-input-panel"),
    imageInputPanel: document.getElementById("image-input-panel"),
    textInput: document.getElementById("text-input"),
    imageUploadInput: document.getElementById("image-upload-input"),
    generateBtn: document.getElementById("generate-btn"),
    downloadBtn: document.getElementById("download-btn"),
    loader: document.getElementById("loader"),
    emptyState: document.getElementById("empty-state"),
    eventCount: document.getElementById("event-count"),
    resultsContainer: document.getElementById("results-container"),
    downloadContainer: document.getElementById("download-container"),
    errorMessage: document.getElementById("error-message"),
    dropZone: document.getElementById("drop-zone"),
    uploadPrompt: document.getElementById("upload-prompt"),
    imagePreviewContainer: document.getElementById("image-preview-container"),
    imagePreview: document.getElementById("image-preview"),
    imageName: document.getElementById("image-name"),
    removeImageBtn: document.getElementById("remove-image-btn"),
    apiKeyModal: document.getElementById("api-key-modal"),
    resetBtn: document.getElementById("reset-btn"),
    settingsBtn: document.getElementById("settings-btn"),
    settingsModal: document.getElementById("settings-modal"),
  };
}

describe("app controller", () => {
  it("renders results and updates empty state when parse succeeds", async () => {
    const dom = setupDom();
    const storage = createMemoryStorage({
      provider_api_key: "sk-test",
      provider_model: "gpt-5-mini",
    });
    const settingsStore = createSettingsStore(storage);

    dom.textInput.value = "My trip";

    const providerFactory = () => ({
      parseItinerary: async () => [
        {
          summary: "Trip",
          dtstart: "2025-01-01T10:00:00",
          dtend: "2025-01-01T12:00:00",
          start_timezone: "America/New_York",
          end_timezone: "America/New_York",
          location: "NYC",
          description: "Hello",
        },
      ],
    });

    createAppController({
      dom,
      settingsStore,
      providerFactory,
      imageInputController: {
        getImageBase64: () => null,
        getImageMimeType: () => null,
        clearImage: () => {},
      },
      apiKeyModal: dom.apiKeyModal,
      settingsModal: dom.settingsModal,
    });

    dom.generateBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(dom.resultsContainer.classList.contains("hidden")).toBe(false);
    expect(dom.emptyState.classList.contains("hidden")).toBe(true);
    expect(dom.eventCount.textContent).toBe("1 event");
    expect(dom.resultsContainer.textContent).toContain("Trip");
  });

  it("shows error when no input is provided", async () => {
    const dom = setupDom();
    const storage = createMemoryStorage({
      provider_api_key: "sk-test",
      provider_model: "gpt-5-mini",
    });
    const settingsStore = createSettingsStore(storage);

    createAppController({
      dom,
      settingsStore,
      providerFactory: () => ({ parseItinerary: async () => [] }),
      imageInputController: {
        getImageBase64: () => null,
        getImageMimeType: () => null,
        clearImage: () => {},
      },
      apiKeyModal: dom.apiKeyModal,
      settingsModal: dom.settingsModal,
    });

    dom.generateBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(dom.errorMessage.classList.contains("hidden")).toBe(false);
  });

  it("opens settings modal with auth error message on 401 failure", async () => {
    const dom = setupDom();
    const storage = createMemoryStorage({
      provider_api_key: "sk-bad",
      provider_model: "gpt-5-mini",
    });
    const settingsStore = createSettingsStore(storage);
    dom.textInput.value = "Flight NH 109";

    let capturedAuthMessage = "";
    createAppController({
      dom,
      settingsStore,
      providerFactory: () => ({
        parseItinerary: async () => {
          const error = new Error("Authentication failed. Verify your API key.");
          error.code = "AUTH_ERROR";
          throw error;
        },
      }),
      imageInputController: {
        getImageBase64: () => null,
        getImageMimeType: () => null,
        clearImage: () => {},
      },
      apiKeyModal: dom.apiKeyModal,
      settingsModal: dom.settingsModal,
      openSettingsModal: (message) => {
        capturedAuthMessage = message;
        dom.settingsModal.classList.remove("hidden");
      },
    });

    dom.generateBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(capturedAuthMessage).toContain("Authentication failed");
    expect(dom.settingsModal.classList.contains("hidden")).toBe(false);
    expect(dom.emptyState.classList.contains("hidden")).toBe(false);
  });
});
