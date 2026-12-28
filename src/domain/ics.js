function toICSDate(dateString) {
  if (!dateString || typeof dateString !== "string") return "";
  return dateString.trim().replace(/[-:]/g, "");
}

function escapeICS(value) {
  if (!value || typeof value !== "string") return "";
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function formatDateProperty(key, value, timezone) {
  const icsDate = toICSDate(value);
  if (!icsDate) return null;
  if (icsDate.endsWith("Z")) {
    return `${key}:${icsDate}`;
  }
  const cleanTz = typeof timezone === "string" ? timezone.trim() : "";
  if (cleanTz) {
    return `${key};TZID=${cleanTz}:${icsDate}`;
  }
  return `${key}:${icsDate}`;
}

export function generateICS(events) {
  const dtstamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const eventStrings = events.map((data, index) => {
    const uid = `${Date.now()}-${index}-${Math.random()
      .toString(36)
      .slice(2, 10)}@ics-gen`;
    const lines = [
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${dtstamp}`,
      formatDateProperty("DTSTART", data.dtstart, data.start_timezone),
      formatDateProperty("DTEND", data.dtend, data.end_timezone),
      `SUMMARY:${escapeICS(data.summary)}`,
      data.description ? `DESCRIPTION:${escapeICS(data.description)}` : null,
      data.location ? `LOCATION:${escapeICS(data.location)}` : null,
      "END:VEVENT",
    ].filter(Boolean);
    return lines.join("\r\n");
  });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ICS-Gen//EN",
    "CALSCALE:GREGORIAN",
    ...eventStrings,
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
