import { describe, it, expect } from "vitest";
import { setupSettingsModal } from "../../src/ui/settingsModal.js";
import { createSettingsStore } from "../../src/infrastructure/settingsStore.js";
import { createMemoryStorage } from "../helpers/storage.js";

function setupDom() {
  document.body.innerHTML = `
    <button id="settings-btn"></button>
    <div id="settings-modal" class="hidden"></div>
    <button id="close-settings-btn"></button>
    <input id="settings-provider-endpoint-input" />
    <p id="settings-provider-endpoint-preview"></p>
    <p id="settings-provider-cors-note" class="hidden"></p>
    <input id="settings-provider-api-key-input" type="password" />
    <button id="settings-provider-key-toggle" type="button" aria-pressed="false"></button>
    <input id="settings-provider-model-input" />
    <button id="save-settings-btn"></button>
    <button id="cancel-settings-btn"></button>
    <p id="settings-error" class="hidden"></p>
  `;

  return {
    settingsBtn: document.getElementById("settings-btn"),
    settingsModal: document.getElementById("settings-modal"),
    closeSettingsBtn: document.getElementById("close-settings-btn"),
    settingsProviderEndpointInput: document.getElementById(
      "settings-provider-endpoint-input"
    ),
    settingsProviderEndpointPreview: document.getElementById(
      "settings-provider-endpoint-preview"
    ),
    settingsProviderCorsNote: document.getElementById(
      "settings-provider-cors-note"
    ),
    settingsProviderApiKeyInput: document.getElementById(
      "settings-provider-api-key-input"
    ),
    settingsProviderKeyToggle: document.getElementById(
      "settings-provider-key-toggle"
    ),
    settingsProviderModelInput: document.getElementById(
      "settings-provider-model-input"
    ),
    saveSettingsBtn: document.getElementById("save-settings-btn"),
    cancelSettingsBtn: document.getElementById("cancel-settings-btn"),
    settingsError: document.getElementById("settings-error"),
  };
}

describe("settingsModal", () => {
  it("saves OpenAI-compatible settings and updates endpoint preview", () => {
    const store = createSettingsStore(createMemoryStorage());
    const dom = setupDom();
    setupSettingsModal({ ...dom, settingsStore: store });

    dom.settingsBtn.click();
    expect(dom.settingsModal.classList.contains("hidden")).toBe(false);

    dom.settingsProviderEndpointInput.value = "https://api.example.com/v1";
    dom.settingsProviderEndpointInput.dispatchEvent(new Event("input"));
    expect(dom.settingsProviderEndpointPreview.textContent).toBe(
      "POST https://api.example.com/v1/chat/completions"
    );

    dom.settingsProviderApiKeyInput.value = "sk-test";
    dom.settingsProviderModelInput.value = "gpt-5-mini";
    dom.saveSettingsBtn.click();

    expect(store.getProvider()).toBe("openai-compatible");
    expect(store.getBaseUrl()).toBe("https://api.example.com/v1");
    expect(store.getApiKey()).toBe("sk-test");
    expect(store.getModel()).toBe("gpt-5-mini");
    expect(dom.settingsModal.classList.contains("hidden")).toBe(true);
  });

  it("shows auth errors inline when opened by controller and closes on Escape", () => {
    const store = createSettingsStore(createMemoryStorage());
    const dom = setupDom();
    const { openModal } = setupSettingsModal({ ...dom, settingsStore: store });

    openModal("Authentication failed. Verify your API key.");
    expect(dom.settingsModal.classList.contains("hidden")).toBe(false);
    expect(dom.settingsError.textContent).toContain("Authentication failed");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(dom.settingsModal.classList.contains("hidden")).toBe(true);
    expect(dom.settingsError.classList.contains("hidden")).toBe(true);
  });
});
