<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="icons/icon-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="icons/icon-light.png" />
    <img src="icons/icon-light.png" alt="ICS-Gen app icon" width="76" height="76" />
  </picture>
  <h1>ICS-Gen</h1>
  <p>Convert travel confirmations and screenshots into RFC 5545 <code>.ics</code> calendar files using any OpenAI-compatible endpoint.</p>
  <p>
    <a href="https://natsumune.github.io/ICS-Gen/"><strong>Open Web App</strong></a>
    &nbsp;&nbsp;/&nbsp;&nbsp;
    <a href="#quick-start">Quick Start</a>
    &nbsp;&nbsp;/&nbsp;&nbsp;
    <a href="#endpoint-configuration">Configuration</a>
    &nbsp;&nbsp;/&nbsp;&nbsp;
    <a href="DESIGN.md">Design System</a>
    &nbsp;&nbsp;/&nbsp;&nbsp;
    <a href="#license">MIT License</a>
  </p>
</div>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/desktop-light.png" />
  <img src="docs/screenshots/desktop-light.png" alt="ICS-Gen desktop workspace showing pasted itinerary text and three extracted calendar events with IANA timezones" width="100%" />
</picture>

<p align="center"><sub>Desktop workspace adapting automatically to system light and dark appearance (sample itinerary data).</sub></p>

<br />

## How It Works

| Input | Parse | Export |
| :--- | :--- | :--- |
| Paste booking confirmation emails, rail schedules, or upload PNG, JPG, WebP, or GIF screenshots up to 10 MB. | Calls your configured `/chat/completions` endpoint directly from the browser. Credentials never pass through an intermediary hosted by ICS-Gen. | Review extracted titles, start and end times, IANA timezones, and locations, then download one combined RFC 5545 `.ics` file. |

## What It Includes

- **Single OpenAI-compatible client:** Works with any Chat Completions API including OpenRouter, custom proxies, Gemini/Anthropic OpenAI compatibility layers, Ollama, LM Studio, and vLLM.
- **Modern API resilience:** Sends standard `system` + `user` messages (plain string for text, data URI with detected MIME type for images), omits incompatible `max_tokens` and `temperature` parameters, retries automatically without `response_format` when unsupported, strips `<think>...</think>` blocks, and handles content arrays, refusals, and truncation errors.
- **Safe preview and valid calendar output:** Untrusted model output is rendered strictly via DOM `textContent` with no raw HTML interpolation. Exported `.ics` files follow RFC 5545 escaping with CRLF line endings.
- **Static offline-ready PWA:** Zero bundler, zero build step. Static assets are cached via `sw.js` with `manifest.json` install support.
- **Adaptive dual-theme UI:** Warm paper stone in light mode, matte graphite in dark mode, paired with one steel-blue accent and `Geist` / `Geist Mono` typography. Full design tokens live in [DESIGN.md](DESIGN.md).

## Interface Preview

<table>
  <tr>
    <td width="76%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/settings-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/settings-light.png" />
        <img src="docs/screenshots/settings-light.png" alt="ICS-Gen provider settings modal with live endpoint preview, masked API key input, and model field" width="100%" />
      </picture>
      <p align="center"><sub>Provider settings with live resolved POST endpoint preview and browser-only storage.</sub></p>
    </td>
    <td width="24%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/mobile-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/mobile-light.png" />
        <img src="docs/screenshots/mobile-light.png" alt="ICS-Gen mobile PWA layout showing brand lockup, headline, and workflow summary" width="100%" />
      </picture>
      <p align="center"><sub>Responsive mobile PWA layout.</sub></p>
    </td>
  </tr>
</table>

## Quick Start

Use the hosted build at **[natsumune.github.io/ICS-Gen](https://natsumune.github.io/ICS-Gen/)**, or run it locally:

```sh
git clone https://github.com/NatsuMune/ICS-Gen.git
cd ICS-Gen
bun install
bun run serve
```

Open `http://localhost:3000/`, configure your endpoint, and run the unit test suite with:

```sh
bun run test
```

## Endpoint Configuration

Open **Provider settings** (top-right slider icon) and enter a Base URL, API key, and model name. ICS-Gen appends `/chat/completions` automatically when missing.

| Provider | Base URL | API Key | Model Example |
| :--- | :--- | :--- | :--- |
| **OpenRouter** | `https://openrouter.ai/api/v1` | Required | `openai/gpt-5-mini` |
| **Ollama (local)** | `http://localhost:11434/v1` | Optional | Vision-capable local model |
| **LM Studio (local)** | `http://localhost:1234/v1` | Optional | Loaded local model |
| **Custom gateway / proxy** | `https://your-gateway.example/v1` | Required | Endpoint-supported model |
| **OpenAI (default if blank)** | `https://api.openai.com/v1` | Required | `gpt-5-mini` |

Use a vision-capable model when uploading screenshots.

> [!NOTE]
> **Browser CORS:** Direct browser requests from a static webpage to `https://api.openai.com/v1` (or gateways without `Access-Control-Allow-Origin` headers) are blocked by browser CORS policy. Use a CORS-enabled gateway, OpenRouter, or a local server such as Ollama when running in the browser.

<details>
<summary><strong>Project Structure &amp; Legacy Migration</strong></summary>

<br />

- `index.html` - Semantic markup for the workspace, overview brief, and configuration modals.
- `styles/app.css` - Design tokens, dual-theme palette, and responsive layouts aligned with [DESIGN.md](DESIGN.md).
- `src/` - Modular ES modules (`app/`, `domain/`, `infrastructure/`, `ui/`, `utils/`).
- `tests/` - Vitest + jsdom unit test suite (`bun run test`).
- `manifest.json` &amp; `sw.js` - PWA metadata and offline service worker cache list.
- `icons/` - Adaptive light and dark app icons.
- `docs/screenshots/` - Theme-aware desktop, settings, and mobile screenshots used by this README.

Existing `localStorage` configurations saved under older OpenRouter or Anthropic settings migrate automatically to the unified OpenAI-compatible keys (`provider_endpoint`, `provider_api_key`, `provider_model`).

</details>

## License

MIT
