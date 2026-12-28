# ICS-Gen

Convert travel itineraries from pasted text or screenshots into standard RFC 5545 `.ics` calendar files using any OpenAI-compatible Chat Completions endpoint.

## Key Features

- **Text and image input:** Paste confirmation emails or upload PNG, JPG, WebP, or GIF screenshots (up to 10 MB).
- **Single OpenAI-compatible provider model:** Works with any `/chat/completions` endpoint (OpenAI-compatible gateways, OpenRouter, Gemini OpenAI compatibility, Anthropic OpenAI compatibility, Ollama, LM Studio, vLLM, and custom proxies).
- **Latest Chat Completions compatibility:** Sends standard `system` + `user` messages (plain string for text-only, data URI with detected MIME type for images), omits deprecated/incompatible `max_tokens`/`temperature` and non-standard aggregator headers, retries automatically without `response_format` when unsupported, strips `<think>...</think>` blocks, and handles content parts, refusals, and truncation errors.
- **Browser-only storage & offline shell:** Credentials stay in `localStorage`. Static PWA assets are cached via `sw.js`.
- **Safe event preview:** Parsed event fields are rendered with DOM text nodes (no raw HTML injection) and exported with RFC 5545 escaping and CRLF line endings.

## Setup

1. Install dependencies (optional, for local server and tests): `bun install`
2. Run tests: `bun run test`
3. Serve locally: `bun run serve`
4. Open `http://localhost:3000/` and configure your OpenAI-compatible endpoint:
   - **Base URL (optional):** Leave blank for `https://api.openai.com/v1`, or enter another base URL (for example `https://openrouter.ai/api/v1` or `http://localhost:11434/v1`). ICS-Gen appends `/chat/completions` unless already present.
   - **API key:** Required for remote endpoints; optional for `localhost` / `127.0.0.1` servers.
   - **Model name:** Enter a model supported by your endpoint (for example `gpt-5-mini`). Use a vision-capable model for screenshot parsing.

> **Browser CORS note:** Direct requests from a static webpage to `https://api.openai.com/v1` are typically blocked by browser CORS policy. Use a CORS-enabled OpenAI-compatible gateway/proxy, OpenRouter, or a local server when calling from the browser.

## Legacy Migration

Existing `localStorage` configurations saved under older OpenRouter or Anthropic settings are migrated automatically to the unified OpenAI-compatible keys (`provider_endpoint`, `provider_api_key`, `provider_model`).

## License

MIT
