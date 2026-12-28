import { getDom } from "./ui/dom.js";
import { createImageInputController } from "./ui/imageInput.js";
import { setupApiKeyModal } from "./ui/apiKeyModal.js";
import { setupSettingsModal } from "./ui/settingsModal.js";
import { hideError, showError } from "./ui/render.js";
import { createSettingsStore } from "./infrastructure/settingsStore.js";
import { createOpenAICompatibleProvider } from "./infrastructure/providers/openaiCompatibleProvider.js";
import { createAppController } from "./app/controller.js";

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    const swUrl = new URL("../sw.js", import.meta.url);
    navigator.serviceWorker.register(swUrl).then(
      (registration) => {
        console.log(
          "ServiceWorker registration successful with scope:",
          registration.scope
        );
      },
      (err) => {
        console.log("ServiceWorker registration failed:", err);
      }
    );
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const dom = getDom();
  const settingsStore = createSettingsStore();

  const imageInputController = createImageInputController({
    dropZone: dom.dropZone,
    imageUploadInput: dom.imageUploadInput,
    uploadPrompt: dom.uploadPrompt,
    imagePreviewContainer: dom.imagePreviewContainer,
    imagePreview: dom.imagePreview,
    imageName: dom.imageName,
    removeImageBtn: dom.removeImageBtn,
    onError: (message) => {
      if (message) {
        showError(dom.errorMessage, message);
      } else {
        hideError(dom.errorMessage);
      }
    },
  });

  setupApiKeyModal({
    apiKeyModal: dom.apiKeyModal,
    apiProviderEndpointInput: dom.apiProviderEndpointInput,
    apiProviderEndpointPreview: dom.apiProviderEndpointPreview,
    apiProviderCorsNote: dom.apiProviderCorsNote,
    apiProviderApiKeyInput: dom.apiProviderApiKeyInput,
    apiProviderKeyToggle: dom.apiProviderKeyToggle,
    apiProviderModelInput: dom.apiProviderModelInput,
    saveApiKeyBtn: dom.saveApiKeyBtn,
    apiKeyError: dom.apiKeyError,
    settingsProviderEndpointInput: dom.settingsProviderEndpointInput,
    settingsProviderApiKeyInput: dom.settingsProviderApiKeyInput,
    settingsProviderModelInput: dom.settingsProviderModelInput,
    settingsStore,
  });

  const { openModal: openSettingsModal } = setupSettingsModal({
    settingsBtn: dom.settingsBtn,
    settingsModal: dom.settingsModal,
    closeSettingsBtn: dom.closeSettingsBtn,
    settingsProviderEndpointInput: dom.settingsProviderEndpointInput,
    settingsProviderEndpointPreview: dom.settingsProviderEndpointPreview,
    settingsProviderCorsNote: dom.settingsProviderCorsNote,
    settingsProviderApiKeyInput: dom.settingsProviderApiKeyInput,
    settingsProviderKeyToggle: dom.settingsProviderKeyToggle,
    settingsProviderModelInput: dom.settingsProviderModelInput,
    saveSettingsBtn: dom.saveSettingsBtn,
    cancelSettingsBtn: dom.cancelSettingsBtn,
    settingsError: dom.settingsError,
    settingsStore,
  });

  const providerFactory = () =>
    createOpenAICompatibleProvider({
      settingsStore,
    });

  createAppController({
    dom,
    settingsStore,
    providerFactory,
    imageInputController,
    apiKeyModal: dom.apiKeyModal,
    settingsModal: dom.settingsModal,
    openSettingsModal,
  });

  registerServiceWorker();
});
