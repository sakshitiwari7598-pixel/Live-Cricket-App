const params = new URLSearchParams(window.location.search);
const raw = params.get("match");

const errorBox = document.getElementById("errorBox");
const scorecardSubtitle = document.getElementById("scorecardSubtitle");
const scorecardTitle = document.getElementById("scorecardTitle");
const scorecardMeta = document.getElementById("scorecardMeta");
const battingList = document.getElementById("battingList");
const bowlingList = document.getElementById("bowlingList");
const extrasBox = document.getElementById("extrasBox");
const detailsLink = document.getElementById("detailsLink");
const tabBtns = document.querySelectorAll(".tab-btn");

function parseMatch() {
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch {
    return null;
  }
}

function row(name, meta, value) {
  return `
    <div class="player-row">
      <div>
        <div class="player-name">${name}</div>
        <div class="player-meta">${meta}</div>
      </div>
      <div class="player-name">${value}</div>
    </div>
  `;
}

const match = parseMatch();

if (!match) {
  errorBox.style.display = "block";
  errorBox.textContent = "Scorecard data not found. Open a match from the home page first.";
} else {
  const t1 = match.t1 || "Team 1";
  const t2 = match.t2 || "Team 2";
  scorecardSubtitle.textContent = `${t1} vs ${t2}`;
  scorecardTitle.textContent = `${t1} vs ${t2}`;
  scorecardMeta.textContent = `${match.matchType || "Cricket Match"} • ${match.status || "Live"}`;
  detailsLink.href = `details.html?match=${encodeURIComponent(JSON.stringify(match))}`;

  const batting = match.scorecard?.batting || match.batting || [
    { name: "No batting data", runs: "-", balls: "-", fours: "-", sixes: "-" }
  ];

  const bowling = match.scorecard?.bowling || match.bowling || [
    { name: "No bowling data", overs: "-", maidens: "-", runs: "-", wickets: "-" }
  ];

  battingList.innerHTML = batting.map(p =>
    row(
      p.name || p.batsman || "Player",
      `Runs: ${p.runs ?? p.r ?? "-"} | Balls: ${p.balls ?? p.b ?? "-"} | 4s: ${p.fours ?? "-"} | 6s: ${p.sixes ?? "-"}`,
      p.dismissal || p.out || ""
    )
  ).join("");

  bowlingList.innerHTML = bowling.map(p =>
    row(
      p.name || p.bowler || "Bowler",
      `Overs: ${p.overs ?? "-"} | Maidens: ${p.maidens ?? "-"} | Runs: ${p.runs ?? "-"} | Wkts: ${p.wickets ?? "-"}`,
      p.econ ? `Econ: ${p.econ}` : ""
    )
  ).join("");

  extrasBox.textContent =
    `Teams: ${t1} vs ${t2}\n` +
    `Status: ${match.status || "Live"}\n` +
    `Match Type: ${match.matchType || "Cricket Match"}\n` +
    `Date: ${match.dateTimeGMT ? new Date(match.dateTimeGMT).toLocaleString() : "Unknown"}\n` +
    `Venue: ${match.venue || match.ground || "Unavailable"}\n\n` +
    `Note: If your API returns a dedicated scorecard endpoint, replace the placeholder batting and bowling arrays with that API response.`;
}

tabBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    tabBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const tab = btn.dataset.tab;
    battingList.parentElement.style.display = tab === "batting" ? "block" : "none";
    bowlingList.parentElement.style.display = tab === "bowling" ? "block" : "none";
    extrasBox.parentElement.style.display = tab === "extras" ? "block" : "none";
  });
});