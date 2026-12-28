import { describe, it, expect } from "vitest";
import { renderResults, showError, hideError, setLoading } from "../../src/ui/render.js";

describe("render", () => {
  it("renders results safely without executing injected HTML", () => {
    document.body.innerHTML = `
      <div id="results" class="hidden"></div>
      <div id="download" class="hidden"></div>
      <div id="empty"></div>
      <span id="count" class="hidden"></span>
    `;

    const resultsContainer = document.getElementById("results");
    const downloadContainer = document.getElementById("download");
    const emptyState = document.getElementById("empty");
    const eventCount = document.getElementById("count");

    const rendered = renderResults(
      { resultsContainer, downloadContainer, emptyState, eventCount },
      [
        {
          summary: "<img src=x onerror=alert(1)>Trip",
          dtstart: "2025-01-01T10:00:00",
          dtend: "2025-01-01T12:00:00",
          start_timezone: "America/New_York",
          end_timezone: "America/New_York",
          location: "NYC",
          description: "<script>alert(1)</script>Hello",
        },
      ]
    );

    expect(rendered).toBe(true);
    expect(resultsContainer.classList.contains("hidden")).toBe(false);
    expect(downloadContainer.classList.contains("hidden")).toBe(false);
    expect(emptyState.classList.contains("hidden")).toBe(true);
    expect(eventCount.textContent).toBe("1 event");
    expect(resultsContainer.querySelector("img")).toBeNull();
    expect(resultsContainer.querySelector("script")).toBeNull();
    expect(resultsContainer.textContent).toContain("<img src=x onerror=alert(1)>Trip");
  });

  it("returns false and restores empty state for empty data", () => {
    document.body.innerHTML = `
      <div id="results"></div>
      <div id="download"></div>
      <div id="empty" class="hidden"></div>
      <span id="count">2 events</span>
    `;

    const resultsContainer = document.getElementById("results");
    const downloadContainer = document.getElementById("download");
    const emptyState = document.getElementById("empty");
    const eventCount = document.getElementById("count");

    const rendered = renderResults(
      { resultsContainer, downloadContainer, emptyState, eventCount },
      []
    );

    expect(rendered).toBe(false);
    expect(resultsContainer.classList.contains("hidden")).toBe(true);
    expect(downloadContainer.classList.contains("hidden")).toBe(true);
    expect(emptyState.classList.contains("hidden")).toBe(false);
    expect(eventCount.classList.contains("hidden")).toBe(true);
  });

  it("toggles error and loading states", () => {
    document.body.innerHTML = `
      <div id="error" class="hidden"></div>
      <div id="loader" class="hidden"></div>
      <div id="empty"></div>
      <button id="generate"></button>
    `;

    const errorMessage = document.getElementById("error");
    const loader = document.getElementById("loader");
    const emptyState = document.getElementById("empty");
    const generateBtn = document.getElementById("generate");

    showError(errorMessage, "Connection failed");
    expect(errorMessage.classList.contains("hidden")).toBe(false);

    hideError(errorMessage);
    expect(errorMessage.classList.contains("hidden")).toBe(true);

    setLoading({ loader, generateBtn, emptyState }, true);
    expect(loader.classList.contains("hidden")).toBe(false);
    expect(emptyState.classList.contains("hidden")).toBe(true);
    expect(generateBtn.disabled).toBe(true);

    setLoading({ loader, generateBtn, emptyState }, false);
    expect(loader.classList.contains("hidden")).toBe(true);
    expect(generateBtn.disabled).toBe(false);
  });
});
