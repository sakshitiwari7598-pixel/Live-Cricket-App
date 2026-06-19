const API_URL = "https://api.cricapi.com/v1/cricScore?apikey=e5a20f1d-294c-4d9d-b872-2980f009069e";

const matchesEl = document.getElementById("matches");
const statusEl = document.getElementById("status");
const errorBox = document.getElementById("errorBox");
const liveCountEl = document.getElementById("liveCount");
const lastRefreshEl = document.getElementById("lastRefresh");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

let allMatches = [];

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function filterMatches(query) {
  const q = query.trim().toLowerCase();
  if (!q) return allMatches;
  return allMatches.filter(match => {
    return [match.t1, match.t2, match.matchType, match.status]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
}

function renderMatches(matches) {
  if (!matches.length) {
    matchesEl.innerHTML = `<div class="empty-state">No live matches found.</div>`;
    liveCountEl.textContent = "0";
    statusEl.textContent = "No matches available.";
    return;
  }

  liveCountEl.textContent = matches.length;

  matchesEl.innerHTML = matches.map((match, index) => {
    const team1 = match.t1 || "Team 1";
    const team2 = match.t2 || "Team 2";
    const league = match.matchType || "Cricket Match";
    const status = match.status || "Live";
    const score1 = match.t1s || "N/A";
    const score2 = match.t2s || "N/A";
    const dateTime = match.dateTimeGMT || "";
    const venue = match.venue || match.ground || "";

    return `
      <article class="match-card" data-index="${index}">
        <div class="match-top">
          <div>
            <div class="league">${escapeHtml(league)}</div>
            <div class="match-title">${escapeHtml(team1)} vs ${escapeHtml(team2)}</div>
          </div>
          <div class="match-status">${escapeHtml(status)}</div>
        </div>

        <div class="match-row">
          <div>
            <div class="team-name">${escapeHtml(team1)}</div>
            <div class="meta">${escapeHtml(venue || dateTime)}</div>
          </div>
          <div class="score">${escapeHtml(score1)}</div>
        </div>

        <div class="match-row">
          <div>
            <div class="team-name">${escapeHtml(team2)}</div>
            <div class="meta">${escapeHtml(match.overs || "")}</div>
          </div>
          <div class="score">${escapeHtml(score2)}</div>
        </div>
      </article>
    `;
  }).join("");

  document.querySelectorAll(".match-card").forEach(card => {
    card.addEventListener("click", () => {
      const index = Number(card.dataset.index);
      const match = filterMatches(searchInput.value)[index];
      if (!match) return;
      const encoded = encodeURIComponent(JSON.stringify(match));
      window.location.href = `details.html?match=${encoded}`;
    });
  });

  statusEl.textContent = `Showing ${matches.length} match${matches.length > 1 ? "es" : ""}.`;
}

async function fetchMatches() {
  try {
    errorBox.style.display = "none";
    statusEl.textContent = "Refreshing live scores...";

    const response = await fetch(API_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    allMatches = Array.isArray(data?.data) ? data.data : [];

    renderMatches(filterMatches(searchInput.value));
    lastRefreshEl.textContent = formatTime();
  } catch (error) {
    errorBox.textContent = "Could not load CricAPI data. Check API key, URL, and CORS.";
    errorBox.style.display = "block";
    statusEl.textContent = "Unable to refresh live scores.";
    matchesEl.innerHTML = `<div class="empty-state">Failed to load data.</div>`;
  }
}

searchBtn.addEventListener("click", () => renderMatches(filterMatches(searchInput.value)));
searchInput.addEventListener("input", () => renderMatches(filterMatches(searchInput.value)));

fetchMatches();
setInterval(fetchMatches, 30000);