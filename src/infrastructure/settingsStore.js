const BASE_URL_STORAGE_KEY = "provider_endpoint";
const API_KEY_STORAGE_KEY = "provider_api_key";
const MODEL_STORAGE_KEY = "provider_model";
const PROVIDER_STORAGE_KEY = "ai_provider";

// Legacy keys kept solely for one-time migration from earlier versions.
const LEGACY_OPENROUTER_API_KEY = "openrouter_api_key";
const LEGACY_OPENROUTER_MODEL = "openrouter_model";
const LEGACY_ANTHROPIC_BASE_URL = "anthropic_endpoint";

const PROVIDER_NAME = "openai-compatible";
const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const ANTHROPIC_BASE_URL = "https://api.anthropic.com/v1";
const MODEL_PLACEHOLDER = "gpt-5-mini";

export function isValidBaseUrl(baseUrl) {
  const trimmed = (baseUrl || "").trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isLocalBaseUrl(baseUrl) {
  const trimmed = (baseUrl || "").trim();
  if (!trimmed) return false;
  try {
    const { hostname } = new URL(trimmed);
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]" ||
      hostname === "::1" ||
      hostname.endsWith(".local")
    );
  } catch {
    return false;
  }
}

function migrateLegacySettings(storage) {
  const legacyProvider = storage.getItem(PROVIDER_STORAGE_KEY);
  const existingBaseUrl = (storage.getItem(BASE_URL_STORAGE_KEY) || "").trim();
  const existingApiKey = (storage.getItem(API_KEY_STORAGE_KEY) || "").trim();
  const existingModel = (storage.getItem(MODEL_STORAGE_KEY) || "").trim();

  if (legacyProvider === "anthropic") {
    if (!existingBaseUrl) {
      const legacyAnthropicUrl = (
        storage.getItem(LEGACY_ANTHROPIC_BASE_URL) || ""
      ).trim();
      storage.setItem(
        BASE_URL_STORAGE_KEY,
        legacyAnthropicUrl || ANTHROPIC_BASE_URL
      );
    }
    storage.removeItem(LEGACY_ANTHROPIC_BASE_URL);
    storage.setItem(PROVIDER_STORAGE_KEY, PROVIDER_NAME);
    return;
  }

  const legacyOpenRouterKey = (
    storage.getItem(LEGACY_OPENROUTER_API_KEY) || ""
  ).trim();
  const legacyOpenRouterModel = (
    storage.getItem(LEGACY_OPENROUTER_MODEL) || ""
  ).trim();

  if (
    legacyOpenRouterKey &&
    !existingApiKey &&
    (!legacyProvider || legacyProvider === "openrouter")
  ) {
    storage.setItem(API_KEY_STORAGE_KEY, legacyOpenRouterKey);
    if (!existingBaseUrl) {
      storage.setItem(BASE_URL_STORAGE_KEY, OPENROUTER_BASE_URL);
    }
    if (!existingModel && legacyOpenRouterModel) {
      storage.setItem(MODEL_STORAGE_KEY, legacyOpenRouterModel);
    }
    storage.removeItem(LEGACY_OPENROUTER_API_KEY);
    storage.removeItem(LEGACY_OPENROUTER_MODEL);
    storage.setItem(PROVIDER_STORAGE_KEY, PROVIDER_NAME);
    return;
  }

  if (legacyProvider && legacyProvider !== PROVIDER_NAME) {
    storage.setItem(PROVIDER_STORAGE_KEY, PROVIDER_NAME);
  }
}

export function createSettingsStore(storage = window.localStorage) {
  migrateLegacySettings(storage);

  const getProvider = () => PROVIDER_NAME;

  const getBaseUrl = () => (storage.getItem(BASE_URL_STORAGE_KEY) || "").trim();
  const setBaseUrl = (baseUrl) => {
    const trimmed = (baseUrl || "").trim();
    if (trimmed) {
      storage.setItem(BASE_URL_STORAGE_KEY, trimmed);
    } else {
      storage.removeItem(BASE_URL_STORAGE_KEY);
    }
  };
  const clearBaseUrl = () => storage.removeItem(BASE_URL_STORAGE_KEY);

  const getApiKey = () => (storage.getItem(API_KEY_STORAGE_KEY) || "").trim();
  const setApiKey = (key) => {
    const trimmed = (key || "").trim();
    if (trimmed) {
      storage.setItem(API_KEY_STORAGE_KEY, trimmed);
    } else {
      storage.removeItem(API_KEY_STORAGE_KEY);
    }
  };
  const clearApiKey = () => storage.removeItem(API_KEY_STORAGE_KEY);

  const getModel = () => (storage.getItem(MODEL_STORAGE_KEY) || "").trim();
  const setModel = (model) => {
    const trimmed = (model || "").trim();
    if (trimmed) {
      storage.setItem(MODEL_STORAGE_KEY, trimmed);
    } else {
      storage.removeItem(MODEL_STORAGE_KEY);
    }
  };
  const clearModel = () => storage.removeItem(MODEL_STORAGE_KEY);

  const isConfigured = () => {
    const baseUrl = getBaseUrl();
    const apiKey = getApiKey();
    const model = getModel();
    if (!model || !isValidBaseUrl(baseUrl)) return false;
    return Boolean(apiKey) || isLocalBaseUrl(baseUrl);
  };

  return {
    getProvider,
    getBaseUrl,
    setBaseUrl,
    clearBaseUrl,
    getApiKey,
    setApiKey,
    clearApiKey,
    getModel,
    setModel,
    clearModel,
    isValidBaseUrl,
    isLocalBaseUrl,
    isConfigured,
    defaults: {
      provider: PROVIDER_NAME,
      baseUrl: DEFAULT_BASE_URL,
      modelPlaceholder: MODEL_PLACEHOLDER,
    },
  };
}
