import { describe, it, expect } from "vitest";
import {
  createSettingsStore,
  isLocalBaseUrl,
  isValidBaseUrl,
} from "../../src/infrastructure/settingsStore.js";
import { createMemoryStorage } from "../helpers/storage.js";

describe("settingsStore", () => {
  it("returns openai-compatible defaults when storage is empty", () => {
    const store = createSettingsStore(createMemoryStorage());

    expect(store.getProvider()).toBe("openai-compatible");
    expect(store.getBaseUrl()).toBe("");
    expect(store.getApiKey()).toBe("");
    expect(store.getModel()).toBe("");
    expect(store.isConfigured()).toBe(false);
  });

  it("reads, writes, and clears OpenAI-compatible settings", () => {
    const store = createSettingsStore(createMemoryStorage());

    store.setBaseUrl(" https://api.example.com/v1 ");
    store.setApiKey(" sk-test ");
    store.setModel(" gpt-5-mini ");

    expect(store.getBaseUrl()).toBe("https://api.example.com/v1");
    expect(store.getApiKey()).toBe("sk-test");
    expect(store.getModel()).toBe("gpt-5-mini");
    expect(store.isConfigured()).toBe(true);

    store.clearBaseUrl();
    store.clearApiKey();
    store.clearModel();

    expect(store.getBaseUrl()).toBe("");
    expect(store.isConfigured()).toBe(false);
  });

  it("allows omitting API key only for local endpoints", () => {
    const store = createSettingsStore(createMemoryStorage());
    store.setBaseUrl("http://localhost:11434/v1");
    store.setModel("qwen2.5vl");

    expect(isLocalBaseUrl("http://localhost:11434/v1")).toBe(true);
    expect(isLocalBaseUrl("https://api.openai.com/v1")).toBe(false);
    expect(isValidBaseUrl("https://api.example.com/v1")).toBe(true);
    expect(isValidBaseUrl("ftp://invalid.example")).toBe(false);
    expect(store.isConfigured()).toBe(true);
  });

  it("migrates legacy OpenRouter settings to OpenAI-compatible", () => {
    const storage = createMemoryStorage({
      ai_provider: "openrouter",
      openrouter_api_key: "sk-or-v1-legacy",
      openrouter_model: "google/gemini-2.5-flash",
    });

    const store = createSettingsStore(storage);

    expect(store.getProvider()).toBe("openai-compatible");
    expect(store.getBaseUrl()).toBe("https://openrouter.ai/api/v1");
    expect(store.getApiKey()).toBe("sk-or-v1-legacy");
    expect(store.getModel()).toBe("google/gemini-2.5-flash");
    expect(store.isConfigured()).toBe(true);
  });

  it("migrates legacy Anthropic settings to OpenAI-compatible base URL", () => {
    const storage = createMemoryStorage({
      ai_provider: "anthropic",
      anthropic_endpoint: "https://anthropic.proxy.example/v1",
      provider_api_key: "sk-ant-legacy",
      provider_model: "claude-sonnet-4-5",
    });

    const store = createSettingsStore(storage);

    expect(store.getProvider()).toBe("openai-compatible");
    expect(store.getBaseUrl()).toBe("https://anthropic.proxy.example/v1");
    expect(store.getApiKey()).toBe("sk-ant-legacy");
    expect(store.getModel()).toBe("claude-sonnet-4-5");
  });
});
