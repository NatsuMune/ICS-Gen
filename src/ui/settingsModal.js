import {
  bindPasswordToggle,
  clearProviderValidation,
  updateEndpointPreview,
  validateProviderFields,
} from "./providerConfigForm.js";

export function setupSettingsModal({
  settingsBtn,
  settingsModal,
  closeSettingsBtn,
  settingsProviderEndpointInput,
  settingsProviderEndpointPreview,
  settingsProviderCorsNote,
  settingsProviderApiKeyInput,
  settingsProviderKeyToggle,
  settingsProviderModelInput,
  saveSettingsBtn,
  cancelSettingsBtn,
  settingsError,
  settingsStore,
}) {
  const syncPreview = () =>
    updateEndpointPreview({
      baseUrlInput: settingsProviderEndpointInput,
      previewEl: settingsProviderEndpointPreview,
      corsNoteEl: settingsProviderCorsNote,
      settingsStore,
    });

  const resetValidation = () =>
    clearProviderValidation({
      endpointInput: settingsProviderEndpointInput,
      apiKeyInput: settingsProviderApiKeyInput,
      modelInput: settingsProviderModelInput,
      errorEl: settingsError,
    });

  const hydrate = () => {
    settingsProviderEndpointInput.value = settingsStore.getBaseUrl();
    settingsProviderApiKeyInput.value = settingsStore.getApiKey();
    settingsProviderModelInput.value = settingsStore.getModel();
    resetValidation();
    syncPreview();
  };

  const closeModal = () => {
    settingsModal.classList.add("hidden");
    resetValidation();
  };

  const openModal = (authErrorMessage = "") => {
    hydrate();
    if (authErrorMessage && settingsError) {
      settingsError.textContent = authErrorMessage;
      settingsError.classList.remove("hidden");
      settingsProviderApiKeyInput?.classList.add("field-error-state");
    }
    settingsModal.classList.remove("hidden");
  };

  bindPasswordToggle(settingsProviderKeyToggle, settingsProviderApiKeyInput);

  settingsBtn.addEventListener("click", () => openModal());
  closeSettingsBtn.addEventListener("click", closeModal);
  cancelSettingsBtn.addEventListener("click", closeModal);

  settingsModal.addEventListener("click", (event) => {
    if (event.target === settingsModal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      !settingsModal.classList.contains("hidden")
    ) {
      closeModal();
    }
  });

  settingsProviderEndpointInput.addEventListener("input", syncPreview);

  saveSettingsBtn.addEventListener("click", () => {
    const baseUrl = settingsProviderEndpointInput.value.trim();
    const apiKey = settingsProviderApiKeyInput.value.trim();
    const model = settingsProviderModelInput.value.trim();

    const valid = validateProviderFields({
      baseUrl,
      apiKey,
      model,
      endpointInput: settingsProviderEndpointInput,
      apiKeyInput: settingsProviderApiKeyInput,
      modelInput: settingsProviderModelInput,
      errorEl: settingsError,
      settingsStore,
    });

    if (!valid) return;

    settingsStore.setBaseUrl(baseUrl);
    settingsStore.setApiKey(apiKey);
    settingsStore.setModel(model);
    closeModal();
  });

  hydrate();

  return {
    openModal,
    closeModal,
  };
}
