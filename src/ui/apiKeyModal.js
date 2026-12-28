import {
  bindPasswordToggle,
  clearProviderValidation,
  updateEndpointPreview,
  validateProviderFields,
} from "./providerConfigForm.js";

export function setupApiKeyModal({
  apiKeyModal,
  apiProviderEndpointInput,
  apiProviderEndpointPreview,
  apiProviderCorsNote,
  apiProviderApiKeyInput,
  apiProviderKeyToggle,
  apiProviderModelInput,
  saveApiKeyBtn,
  apiKeyError,
  settingsProviderEndpointInput,
  settingsProviderApiKeyInput,
  settingsProviderModelInput,
  settingsStore,
}) {
  const syncPreview = () =>
    updateEndpointPreview({
      baseUrlInput: apiProviderEndpointInput,
      previewEl: apiProviderEndpointPreview,
      corsNoteEl: apiProviderCorsNote,
      settingsStore,
    });

  const hydrate = () => {
    apiProviderEndpointInput.value = settingsStore.getBaseUrl();
    apiProviderApiKeyInput.value = settingsStore.getApiKey();
    apiProviderModelInput.value = settingsStore.getModel();
    clearProviderValidation({
      endpointInput: apiProviderEndpointInput,
      apiKeyInput: apiProviderApiKeyInput,
      modelInput: apiProviderModelInput,
      errorEl: apiKeyError,
    });
    syncPreview();
  };

  hydrate();
  bindPasswordToggle(apiProviderKeyToggle, apiProviderApiKeyInput);

  if (!settingsStore.isConfigured()) {
    apiKeyModal.classList.remove("hidden");
  }

  apiProviderEndpointInput.addEventListener("input", syncPreview);

  saveApiKeyBtn.addEventListener("click", () => {
    const baseUrl = apiProviderEndpointInput.value.trim();
    const apiKey = apiProviderApiKeyInput.value.trim();
    const model = apiProviderModelInput.value.trim();

    const valid = validateProviderFields({
      baseUrl,
      apiKey,
      model,
      endpointInput: apiProviderEndpointInput,
      apiKeyInput: apiProviderApiKeyInput,
      modelInput: apiProviderModelInput,
      errorEl: apiKeyError,
      settingsStore,
    });

    if (!valid) return;

    settingsStore.setBaseUrl(baseUrl);
    settingsStore.setApiKey(apiKey);
    settingsStore.setModel(model);

    if (settingsProviderEndpointInput) {
      settingsProviderEndpointInput.value = baseUrl;
    }
    if (settingsProviderApiKeyInput) {
      settingsProviderApiKeyInput.value = apiKey;
    }
    if (settingsProviderModelInput) {
      settingsProviderModelInput.value = model;
    }

    apiKeyModal.classList.add("hidden");
  });
}
