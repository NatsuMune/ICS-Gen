const SVG_NS = "http://www.w3.org/2000/svg";

function formatEventDate(value) {
  if (!value || typeof value !== "string") return "Time not specified";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function createMetaIcon(type) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("result-icon", type);

  if (type === "location") {
    const pin = document.createElementNS(SVG_NS, "path");
    pin.setAttribute("d", "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z");
    const dot = document.createElementNS(SVG_NS, "circle");
    dot.setAttribute("cx", "12");
    dot.setAttribute("cy", "10");
    dot.setAttribute("r", "2.5");
    svg.append(pin, dot);
    return svg;
  }

  const circle = document.createElementNS(SVG_NS, "circle");
  circle.setAttribute("cx", "12");
  circle.setAttribute("cy", "12");
  circle.setAttribute("r", "9");
  const hand = document.createElementNS(SVG_NS, "polyline");
  hand.setAttribute("points", type === "start" ? "12 7 12 12 15 14" : "12 7 12 12 9 14");
  svg.append(circle, hand);
  return svg;
}

function createMetaRow({ type, label, value, timezone }) {
  const row = document.createElement("div");
  row.className = "result-row";

  const icon = createMetaIcon(type);
  const labelEl = document.createElement("span");
  labelEl.className = "result-label";
  labelEl.textContent = label;

  const valueWrap = document.createElement("span");
  valueWrap.className =
    type === "location" ? "result-value" : "result-value result-value-mono";
  valueWrap.textContent = value;

  if (timezone) {
    const tzEl = document.createElement("span");
    tzEl.className = "result-timezone";
    tzEl.textContent = timezone;
    valueWrap.append(" ", tzEl);
  }

  row.append(icon, labelEl, valueWrap);
  return row;
}

export function showError(errorMessageEl, message) {
  errorMessageEl.textContent = message;
  errorMessageEl.classList.remove("hidden");
}

export function hideError(errorMessageEl) {
  errorMessageEl.textContent = "";
  errorMessageEl.classList.add("hidden");
}

export function setLoading(
  { loader, generateBtn, emptyState },
  isLoading
) {
  if (isLoading) {
    loader.classList.remove("hidden");
    emptyState?.classList.add("hidden");
    generateBtn.disabled = true;
    generateBtn.classList.add("btn-disabled");
    return;
  }

  loader.classList.add("hidden");
  generateBtn.disabled = false;
  generateBtn.classList.remove("btn-disabled");
}

export function resetResults({
  resultsContainer,
  downloadContainer,
  loader,
  emptyState,
  eventCount,
}) {
  resultsContainer.classList.add("hidden");
  resultsContainer.innerHTML = "";
  downloadContainer.classList.add("hidden");
  loader.classList.add("hidden");
  emptyState?.classList.remove("hidden");
  if (eventCount) {
    eventCount.textContent = "";
    eventCount.classList.add("hidden");
  }
}

export function renderResults(
  { resultsContainer, downloadContainer, emptyState, eventCount },
  data
) {
  resultsContainer.innerHTML = "";
  if (!Array.isArray(data) || data.length === 0) {
    resultsContainer.classList.add("hidden");
    downloadContainer.classList.add("hidden");
    emptyState?.classList.remove("hidden");
    if (eventCount) {
      eventCount.textContent = "";
      eventCount.classList.add("hidden");
    }
    return false;
  }

  data.forEach((event, index) => {
    const card = document.createElement("article");
    card.className = "result-card";
    card.style.setProperty("--stagger-index", String(index));

    const header = document.createElement("div");
    header.className = "result-card-header";

    const indexTag = document.createElement("span");
    indexTag.className = "result-index";
    indexTag.textContent = String(index + 1).padStart(2, "0");

    const title = document.createElement("h3");
    title.className = "result-title";
    title.textContent = event?.summary || "Untitled event";

    header.append(indexTag, title);

    const meta = document.createElement("div");
    meta.className = "result-meta";

    meta.append(
      createMetaRow({
        type: "start",
        label: "Start",
        value: formatEventDate(event?.dtstart),
        timezone: event?.start_timezone || "",
      }),
      createMetaRow({
        type: "end",
        label: "End",
        value: formatEventDate(event?.dtend),
        timezone: event?.end_timezone || "",
      }),
      createMetaRow({
        type: "location",
        label: "Location",
        value: event?.location || "Not specified",
      })
    );

    card.append(header, meta);

    if (event?.description) {
      const desc = document.createElement("p");
      desc.className = "result-desc";
      desc.textContent = event.description;
      card.append(desc);
    }

    resultsContainer.append(card);
  });

  emptyState?.classList.add("hidden");
  resultsContainer.classList.remove("hidden");
  downloadContainer.classList.remove("hidden");

  if (eventCount) {
    eventCount.textContent = `${data.length} ${
      data.length === 1 ? "event" : "events"
    }`;
    eventCount.classList.remove("hidden");
  }

  return true;
}
