import { describe, it, expect } from "vitest";
import { setupApiKeyModal } from "../../src/ui/apiKeyModal.js";
import { createSettingsStore } from "../../src/infrastructure/settingsStore.js";
import { createMemoryStorage } from "../helpers/storage.js";

function setupDom() {
  document.body.innerHTML = `
    <div id="api-key-modal" class="hidden"></div>
    <input id="api-provider-endpoint-input" />
    <p id="api-provider-endpoint-preview"></p>
    <p id="api-provider-cors-note" class="hidden"></p>
    <input id="api-provider-api-key-input" type="password" />
    <button id="api-provider-key-toggle" type="button" aria-pressed="false"></button>
    <input id="api-provider-model-input" />
    <button id="save-api-key-btn"></button>
    <p id="api-key-error" class="hidden"></p>
    <input id="settings-provider-endpoint-input" />
    <input id="settings-provider-api-key-input" />
    <input id="settings-provider-model-input" />
  `;

  return {
    apiKeyModal: document.getElementById("api-key-modal"),
    apiProviderEndpointInput: document.getElementById(
      "api-provider-endpoint-input"
    ),
    apiProviderEndpointPreview: document.getElementById(
      "api-provider-endpoint-preview"
    ),
    apiProviderCorsNote: document.getElementById("api-provider-cors-note"),
    apiProviderApiKeyInput: document.getElementById(
      "api-provider-api-key-input"
    ),
    apiProviderKeyToggle: document.getElementById("api-provider-key-toggle"),
    apiProviderModelInput: document.getElementById("api-provider-model-input"),
    saveApiKeyBtn: document.getElementById("save-api-key-btn"),
    apiKeyError: document.getElementById("api-key-error"),
    settingsProviderEndpointInput: document.getElementById(
      "settings-provider-endpoint-input"
    ),
    settingsProviderApiKeyInput: document.getElementById(
      "settings-provider-api-key-input"
    ),
    settingsProviderModelInput: document.getElementById(
      "settings-provider-model-input"
    ),
  };
}

describe("apiKeyModal", () => {
  it("opens on first run, previews endpoint URL, and saves OpenAI-compatible config", () => {
    const store = createSettingsStore(createMemoryStorage());
    const dom = setupDom();
    setupApiKeyModal({ ...dom, settingsStore: store });

    expect(dom.apiKeyModal.classList.contains("hidden")).toBe(false);
    expect(dom.apiProviderEndpointPreview.textContent).toBe(
      "POST https://api.openai.com/v1/chat/completions"
    );
    expect(dom.apiProviderCorsNote.classList.contains("hidden")).toBe(false);

    dom.apiProviderEndpointInput.value = "https://openrouter.ai/api/v1";
    dom.apiProviderEndpointInput.dispatchEvent(new Event("input"));
    expect(dom.apiProviderEndpointPreview.textContent).toBe(
      "POST https://openrouter.ai/api/v1/chat/completions"
    );
    expect(dom.apiProviderCorsNote.classList.contains("hidden")).toBe(true);

    dom.apiProviderApiKeyInput.value = "sk-test";
    dom.apiProviderModelInput.value = "gpt-5-mini";
    dom.saveApiKeyBtn.click();

    expect(store.getBaseUrl()).toBe("https://openrouter.ai/api/v1");
    expect(store.getApiKey()).toBe("sk-test");
    expect(store.getModel()).toBe("gpt-5-mini");
    expect(dom.apiKeyModal.classList.contains("hidden")).toBe(true);
  });

  it("stays hidden when already configured", () => {
    const storage = createMemoryStorage({
      provider_endpoint: "http://localhost:11434/v1",
      provider_model: "qwen2.5vl",
    });
    const store = createSettingsStore(storage);
    const dom = setupDom();
    setupApiKeyModal({ ...dom, settingsStore: store });

    expect(dom.apiKeyModal.classList.contains("hidden")).toBe(true);
  });

  it("validates invalid base URLs and missing credentials", () => {
    const store = createSettingsStore(createMemoryStorage());
    const dom = setupDom();
    setupApiKeyModal({ ...dom, settingsStore: store });

    dom.apiProviderEndpointInput.value = "invalid-url";
    dom.saveApiKeyBtn.click();
    expect(dom.apiKeyError.classList.contains("hidden")).toBe(false);
    expect(dom.apiProviderEndpointInput.classList.contains("field-error-state")).toBe(
      true
    );

    dom.apiProviderEndpointInput.value = "";
    dom.saveApiKeyBtn.click();
    expect(dom.apiProviderApiKeyInput.classList.contains("field-error-state")).toBe(
      true
    );
    expect(dom.apiProviderModelInput.classList.contains("field-error-state")).toBe(
      true
    );
  });
});
