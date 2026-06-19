const params = new URLSearchParams(window.location.search);
const raw = params.get("match");

const errorBox = document.getElementById("errorBox");
const detailSubtitle = document.getElementById("detailSubtitle");
const matchTitle = document.getElementById("matchTitle");
const matchMeta = document.getElementById("matchMeta");
const team1 = document.getElementById("team1");
const team2 = document.getElementById("team2");
const team1Score = document.getElementById("team1Score");
const team2Score = document.getElementById("team2Score");
const statusEl = document.getElementById("status");
const matchTypeEl = document.getElementById("matchType");
const dateTimeEl = document.getElementById("dateTime");
const venueEl = document.getElementById("venue");
const scorecardLink = document.getElementById("scorecardLink");

function parseMatch() {
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch {
    return null;
  }
}

const match = parseMatch();

if (!match) {
  errorBox.style.display = "block";
  errorBox.textContent = "Match details not found. Go back and open a match card from the home page.";
} else {
  const t1 = match.t1 || "Team 1";
  const t2 = match.t2 || "Team 2";
  const mt = match.matchType || "Cricket Match";
  const stat = match.status || "Live";
  const dt = match.dateTimeGMT ? new Date(match.dateTimeGMT).toLocaleString() : "Unknown time";
  const venue = match.venue || match.ground || "Venue not available";

  detailSubtitle.textContent = `${t1} vs ${t2}`;
  matchTitle.textContent = `${t1} vs ${t2}`;
  matchMeta.textContent = `${mt} • ${stat}`;
  team1.textContent = t1;
  team2.textContent = t2;
  team1Score.textContent = match.t1s || "N/A";
  team2Score.textContent = match.t2s || "N/A";
  statusEl.textContent = stat;
  matchTypeEl.textContent = mt;
  dateTimeEl.textContent = dt;
  venueEl.textContent = venue;

  scorecardLink.href = `scorecard.html?match=${encodeURIComponent(JSON.stringify(match))}`;
}