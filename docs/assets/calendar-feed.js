/** Resolve ICS subscribe links from docs/data/calendar-feed.json (CMS can update).
 *  Fallback: afleiden uit docs/data/season.json, met dezelfde bestandsnaam als scripts/generate-calendar-ics.py. */
(() => {
  async function fetchJsonRelative(relativePath) {
    const url = new URL(relativePath, window.location.href).href;
    const response = await fetch(`${url}?_=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(relativePath);
    return response.json();
  }

  function icsPathForSeason(season) {
    const slug = String(season || "").replace(/[^a-zA-Z0-9_-]+/g, "-");
    return slug ? `kalender/scheve-toren-${slug}.ics` : null;
  }

  async function loadFeed() {
    try {
      return await fetchJsonRelative("./data/calendar-feed.json");
    } catch {
      try {
        const season = await fetchJsonRelative("./data/season.json");
        return { icsPath: icsPathForSeason(season.season) };
      } catch {
        return { icsPath: null };
      }
    }
  }

  function applyIcsPath(relativePath) {
    // Zonder pad laten we de statische links in de HTML staan.
    if (!relativePath) return;
    document.querySelectorAll("[data-ics-link]").forEach(anchor => {
      anchor.setAttribute("href", `./${relativePath}`);
    });
    const webcal = document.getElementById("calendarWebcal");
    if (webcal && window.SCHEVETOREN_CONFIG?.getWebcalUrl) {
      webcal.href = window.SCHEVETOREN_CONFIG.getWebcalUrl(relativePath);
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const feed = await loadFeed();
    applyIcsPath(feed.icsPath);
  });

  window.ScheveTorenCalendarFeed = { loadFeed, applyIcsPath, icsPathForSeason };
})();
