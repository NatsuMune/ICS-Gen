import {
  DEFAULT_OPENAI_COMPATIBLE_BASE_URL,
  buildChatCompletionsUrl,
} from "../infrastructure/providers/openaiCompatibleProvider.js";

export function updateEndpointPreview({
  baseUrlInput,
  previewEl,
  corsNoteEl,
  settingsStore,
}) {
  const raw = baseUrlInput.value.trim();

  if (!settingsStore.isValidBaseUrl(raw)) {
    if (previewEl) {
      previewEl.textContent = "Enter a valid http:// or https:// base URL.";
      previewEl.classList.add("is-invalid");
    }
    corsNoteEl?.classList.add("hidden");
    return;
  }

  const resolvedUrl = buildChatCompletionsUrl(
    raw || DEFAULT_OPENAI_COMPATIBLE_BASE_URL
  );
  if (previewEl) {
    previewEl.textContent = `POST ${resolvedUrl}`;
    previewEl.classList.remove("is-invalid");
  }

  if (corsNoteEl) {
    const isOfficialOpenAi = new URL(resolvedUrl).hostname === "api.openai.com";
    corsNoteEl.classList.toggle("hidden", !isOfficialOpenAi);
  }
}

export function clearProviderValidation({
  endpointInput,
  apiKeyInput,
  modelInput,
  errorEl,
}) {
  endpointInput?.classList.remove("field-error-state");
  apiKeyInput?.classList.remove("field-error-state");
  modelInput?.classList.remove("field-error-state");
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
  }
}

export function validateProviderFields({
  baseUrl,
  apiKey,
  model,
  endpointInput,
  apiKeyInput,
  modelInput,
  errorEl,
  settingsStore,
}) {
  clearProviderValidation({ endpointInput, apiKeyInput, modelInput, errorEl });

  if (!settingsStore.isValidBaseUrl(baseUrl)) {
    endpointInput?.classList.add("field-error-state");
    if (errorEl) {
      errorEl.textContent =
        "Enter a valid http:// or https:// base URL, or leave blank for OpenAI.";
      errorEl.classList.remove("hidden");
    }
    return false;
  }

  const requiresKey = !settingsStore.isLocalBaseUrl(baseUrl);
  const missingKey = requiresKey && !apiKey;
  const missingModel = !model;

  if (missingKey || missingModel) {
    apiKeyInput?.classList.toggle("field-error-state", missingKey);
    modelInput?.classList.toggle("field-error-state", missingModel);
    if (errorEl) {
      if (missingKey && missingModel) {
        errorEl.textContent = "Enter both an API key and a model name.";
      } else if (missingKey) {
        errorEl.textContent =
          "Enter an API key (only local localhost endpoints can omit it).";
      } else {
        errorEl.textContent = "Enter a model name supported by your endpoint.";
      }
      errorEl.classList.remove("hidden");
    }
    return false;
  }

  return true;
}

export function bindPasswordToggle(toggleBtn, inputEl) {
  if (!toggleBtn || !inputEl) return;
  toggleBtn.addEventListener("click", () => {
    const isPassword = inputEl.type === "password";
    inputEl.type = isPassword ? "text" : "password";
    toggleBtn.setAttribute("aria-pressed", String(isPassword));
    toggleBtn.setAttribute(
      "aria-label",
      isPassword ? "Hide API key" : "Show API key"
    );
  });
}
