export function getDom() {
  return {
    appShell: document.querySelector(".app-shell"),
    hero: document.getElementById("tutorial-hero"),
    helpBtn: document.getElementById("help-btn"),
    dismissHeroBtn: document.getElementById("dismiss-hero-btn"),
    textInput: document.getElementById("text-input"),
    textInputPanel: document.getElementById("text-input-panel"),
    imageInputPanel: document.getElementById("image-input-panel"),
    modeTextBtn: document.getElementById("mode-text-btn"),
    modeImageBtn: document.getElementById("mode-image-btn"),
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
    resetBtn: document.getElementById("reset-btn"),
    settingsBtn: document.getElementById("settings-btn"),
    footerSettingsBtn: document.getElementById("footer-settings-btn"),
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
