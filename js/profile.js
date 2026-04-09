// ═══════════════════════════════════════
// PROFILE.JS — Rep Markets
// Fixed to match actual HTML structure
// ═══════════════════════════════════════

// ── REPUTATION TIER ENGINE ──
function getReputationTier(score) {
  if (score < 30) return { label: "PROBABLY BOT", cssClass: "status-bot" };
  if (score < 75)
    return { label: "PROBABLY HUMAN", cssClass: "status-probably" };
  return { label: "DEFINITELY HUMAN", cssClass: "status-definitely" };
}

// ── FAKE USER DATA (swap for real API later) ──
const MOCK_USER = {
  name: "BLOCKTECHDEFI",
  handle: "@blocktech",
  pfp: "img/blocktech.jpg",
  followers: "1,288",
  following: "1,183",
  rank: "43",
  calculatedScore: 82,
};

// ── LOGIN BUTTON → OPEN PRIVY MODAL ──
function simulateLogin() {
  const logoutBtn = document.getElementById("logout-btn-container");
  if (logoutBtn && logoutBtn.style.display === "grid") return;
  openPrivyModal();
}

// ── PRIVY MODAL ──
function openPrivyModal() {
  document.getElementById("privy-overlay").style.display = "flex";
}

function closePrivyModal() {
  document.getElementById("privy-overlay").style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("privy-overlay");
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closePrivyModal();
    });
  }
});

// ── X CONNECT → SCANNING FLOW ──
function confirmLogin() {
  closePrivyModal();
  setTimeout(startScanning, 300);
}

function startScanning() {
  const scanOverlay = document.getElementById("scanning-overlay");
  scanOverlay.style.display = "flex";

  const steps = ["step-1", "step-2", "step-3", "step-4"].map((id) =>
    document.getElementById(id),
  );
  const bar = document.getElementById("scanning-bar");
  const delays = [0, 900, 1800, 2700];
  const barTargets = ["25%", "50%", "75%", "100%"];

  delays.forEach((delay, i) => {
    setTimeout(() => {
      if (i > 0) {
        steps[i - 1].classList.remove("active");
        steps[i - 1].classList.add("done");
      }
      steps[i].classList.add("active");
      bar.style.width = barTargets[i];
    }, delay);
  });

  setTimeout(() => {
    steps[3].classList.remove("active");
    steps[3].classList.add("done");
    bar.style.width = "100%";
    setTimeout(() => {
      scanOverlay.style.display = "none";
      applyUserToProfile(MOCK_USER);
    }, 600);
  }, 3600);
}

// ── APPLY USER DATA TO PROFILE ──
function applyUserToProfile(userData) {
  const tier = getReputationTier(userData.calculatedScore);

  // Profile picture
  const pfpEl = document.getElementById("user-pfp");
  pfpEl.style.backgroundImage = `url('${userData.pfp}')`;
  pfpEl.style.backgroundColor = "transparent";

  // Name & stats
  document.getElementById("user-name").innerText = userData.name;
  document.getElementById("user-following").innerText = userData.following;
  document.getElementById("user-followers").innerText = userData.followers;
  document.getElementById("user-rank").innerText = userData.rank;
  document.getElementById("rep-score-text").innerText =
    `Reputation score: ${userData.calculatedScore}%`;

  // Rep bar
  setTimeout(() => {
    document.getElementById("rep-bar").style.width =
      userData.calculatedScore + "%";
  }, 80);

  // Status box — uses your existing .correct-on-vw-increase > p structure
  const statusBox = document.getElementById("status-box");
  statusBox.style.opacity = "1";
  statusBox.classList.remove(
    "status-bot",
    "status-probably",
    "status-definitely",
  );
  statusBox.classList.add(tier.cssClass);

  const textWrap = statusBox.querySelector(".correct-on-vw-increase");
  if (textWrap) {
    const paras = textWrap.querySelectorAll("p");
    if (tier.label === "PROBABLY BOT") {
      if (paras[0]) paras[0].innerText = "PROBABLY";
      if (paras[1]) paras[1].innerText = "BOT";
    } else if (tier.label === "DEFINITELY HUMAN") {
      if (paras[0]) paras[0].innerText = "DEFINITELY";
      if (paras[1]) paras[1].innerText = "HUMAN";
    } else {
      if (paras[0]) paras[0].innerText = "PROBABLY";
      if (paras[1]) paras[1].innerText = "HUMAN";
    }
  }

  // Show logout button
  document.getElementById("logout-btn-container").style.display = "grid";

  // Sidebar login text update
  const loginText = document.querySelector("#login-btn-wrapper p");
  if (loginText) {
    loginText.innerText = "Logged In";
    loginText.style.color = "#ffffff";
  }

  console.log(
    `✓ ${userData.name} | ${tier.label} | Score: ${userData.calculatedScore}`,
  );
}

// ── LOGOUT ──
function handleLogout() {
  const pfpEl = document.getElementById("user-pfp");
  pfpEl.style.backgroundImage = "none";
  pfpEl.style.backgroundColor = "#222";

  document.getElementById("user-name").innerText = "---";
  document.getElementById("user-following").innerText = "0";
  document.getElementById("user-followers").innerText = "0";
  document.getElementById("user-rank").innerText = "NA";
  document.getElementById("rep-score-text").innerText = "Reputation score: 0%";
  document.getElementById("rep-bar").style.width = "0%";

  const statusBox = document.getElementById("status-box");
  statusBox.style.opacity = "0";
  statusBox.classList.remove(
    "status-bot",
    "status-probably",
    "status-definitely",
  );

  const textWrap = statusBox.querySelector(".correct-on-vw-increase");
  if (textWrap) {
    const paras = textWrap.querySelectorAll("p");
    if (paras[0]) paras[0].innerText = "PROBABLY";
    if (paras[1]) paras[1].innerText = "HUMAN";
  }

  document.getElementById("logout-btn-container").style.display = "none";

  const loginText = document.querySelector("#login-btn-wrapper p");
  if (loginText) {
    loginText.innerText = "Login / Sign up";
    loginText.style.color = "#ffffff";
  }
}

// ── handleKey — fixes the onkeydown="handleKey(event)" in your HTML ──
function handleKey(event) {
  if (event.key === "Enter" || event.key === " ") handleLogout();
}

// ── SIDEBAR ACTIVE TAB ──
document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".tab-wrapper");
  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      const currentActive = document.querySelector(".tab-wrapper.active-green");
      if (currentActive) currentActive.classList.remove("active-green");
      this.classList.add("active-green");
    });
  });
});

// ── 7D LEADERBOARD DATA ──
const SEVEN_DAY = [
  { name: "Dino", img: "dino.png", score: "71%", chart: "green-chart.png" },
  { name: "Scott", img: "scott.png", score: "70%", chart: "green-chart.png" },
  { name: "Elliot", img: "elliot.png", score: "69%", chart: "green-chart.png" },
  { name: "Elliot", img: "elliot.png", score: "69%", chart: "green-chart.png" },
  { name: "Elliot", img: "elliot.png", score: "69%", chart: "green-chart.png" },
  { name: "Elliot", img: "elliot.png", score: "69%", chart: "green-chart.png" },
  { name: "Dino", img: "dino.png", score: "68%", chart: "green-chart.png" },
  { name: "Scott", img: "scott.png", score: "67%", chart: "green-chart.png" },
  { name: "Elliot", img: "elliot.png", score: "60%", chart: "red-chart.png" },
  { name: "Dino", img: "dino.png", score: "58%", chart: "red-chart.png" },
  { name: "Scott", img: "scott.png", score: "55%", chart: "red-chart.png" },
  { name: "Elliot", img: "elliot.png", score: "50%", chart: "red-chart.png" },
  { name: "Dino", img: "dino.png", score: "47%", chart: "red-chart.png" },
  { name: "Dino", img: "dino.png", score: "47%", chart: "red-chart.png" },
  { name: "Dino", img: "dino.png", score: "47%", chart: "red-chart.png" },
];

// ── RENDER 7D LEADERBOARD ONLY ──
// CT leaderboard is hardcoded in your HTML — we leave it alone.
document.addEventListener("DOMContentLoaded", () => {
  const sevenContainer = document.getElementById("reputation-list");
  if (sevenContainer) {
    sevenContainer.innerHTML = SEVEN_DAY.map(
      (entry) => `
      <div class="acct-info-div">
        <div class="pfp-name-repscore-holder">
          <div class="tiny-pfp">
            <img src="img/${entry.img}" alt="${entry.name}" />
          </div>
          <div class="name-repscore">
            <div class="tiny-name"><p>${entry.name}</p></div>
            <div class="tiny-repscore">
              <p>Repscore:</p>
              <p>${entry.score}</p>
            </div>
          </div>
        </div>
        <div class="chart-img">
          <img src="img/${entry.chart}" alt="chart" />
        </div>
      </div>
    `,
    ).join("");
  }
});

// ── VIEWPORT / DESKTOP GUARD ──
function checkViewport() {
  const guard = document.getElementById("desktop-guard");
  const minWidth = 894;
  const isMobile =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );
  const isTooSmall = window.innerWidth < minWidth;

  if (isMobile || isTooSmall) {
    guard.style.display = "flex";
    document.body.classList.add("locked");
  } else {
    guard.style.display = "none";
    document.body.classList.remove("locked");
  }
}

window.addEventListener("load", checkViewport);
window.addEventListener("resize", checkViewport);
