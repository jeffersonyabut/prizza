const hover_Seffect = new Audio("public/Effects/tick.mp3");
const click_Seffect = new Audio("public/Effects/click.mp3");

const backgroundMusic = new Audio("setadrift.mp3");
backgroundMusic.loop = true;
backgroundMusic.volume = 0;
document.getElementById("year").textContent = new Date().getFullYear();

const soundToggle = document.getElementById("soundToggle");
const soundState = document.getElementById("soundState");
let musicEnabled = false;

function setSoundState(enabled) {
  musicEnabled = enabled;
  soundState.textContent = enabled ? "Sound on" : "Sound off";
  soundToggle.setAttribute("aria-pressed", String(enabled));
}

function startMusic() {
  backgroundMusic.volume = 0;
  backgroundMusic.play().then(() => {
    setSoundState(true);
    let volume = 0;
    const fadeInterval = setInterval(() => {
      volume = Math.min(volume + 0.05, 0.3);
      backgroundMusic.volume = volume;
      if (volume >= 0.3) clearInterval(fadeInterval);
    }, 100);
  }).catch((error) => {
    setSoundState(false);
    console.warn("Background music could not play:", error);
  });
}

// ========================================
// COLOR THEME
// ========================================

const themeButtons = document.querySelectorAll("[data-theme-choice]");
const savedTheme = localStorage.getItem("prizza-theme");
const initialTheme = ["system", "light", "dark"].includes(savedTheme)
  ? savedTheme
  : "system";

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  });
  localStorage.setItem("prizza-theme", theme);
}

themeButtons.forEach((button) => {
  button.addEventListener("click", () => applyTheme(button.dataset.themeChoice));
});
applyTheme(initialTheme);

// ========================================
// BACKGROUND MUSIC INTRO
// ========================================

const soundIntro = document.getElementById("soundIntro");
const soundButtons = document.getElementById("soundButtons");
const introLoading = document.getElementById("introLoading");

const unmuteBtn = document.getElementById("unmuteBtn");
const muteBtn = document.getElementById("muteBtn");

let introStarted = false;
document.body.classList.add("intro-active");

function enterWebsite(playMusic) {
  if (introStarted) return;

  introStarted = true;

  soundButtons.style.display = "none";
  introLoading.classList.add("active");

  if (playMusic) startMusic();
  else setSoundState(false);

  setTimeout(() => {
    soundIntro.classList.add("hidden");
    document.body.classList.remove("intro-active");
    startTour();
  }, 1000);
}

unmuteBtn.addEventListener("click", () => enterWebsite(true));
muteBtn.addEventListener("click", () => enterWebsite(false));

soundToggle.addEventListener("click", () => {
  if (musicEnabled) {
    backgroundMusic.pause();
    setSoundState(false);
  } else {
    startMusic();
  }
});

// The welcome choice opens a short, cursor-led tour of the page.
const tourLayer = document.getElementById("tourLayer");
const tourSpotlight = document.getElementById("tourSpotlight");
const tourCursor = document.getElementById("tourCursor");
const tourTooltip = document.getElementById("tourTooltip");
const tourCount = document.getElementById("tourCount");
const tourText = document.getElementById("tourText");
const tourNext = document.getElementById("tourNext");
const tourSkip = document.getElementById("tourSkip");
const tourSteps = [
  { selector: ".hero-copy", text: "A quick introduction to who I am and the kind of work I enjoy." },
  { selector: "#about .section-heading", text: "A little about how I approach clear interfaces and maintainable software." },
  { selector: "#projects .section-heading", text: "A selection of projects, experiments, and tools I’ve worked on." },
  { selector: "#approach .section-heading", text: "How I use Codex, sandboxes, tests, and engineering judgment in an AI-driven workflow." },
  { selector: "#contact .contact-link", text: "Have an idea or want to connect? You can reach me here." },
];
let activeTourStep = 0;
let tourResizeHandler;

function positionTour() {
  if (!tourLayer.classList.contains("active")) return;
  const target = document.querySelector(tourSteps[activeTourStep].selector);
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const centerX = Math.max(45, Math.min(window.innerWidth - 45, rect.left + rect.width / 2));
  const centerY = Math.max(45, Math.min(window.innerHeight - 45, rect.top + rect.height / 2));
  const size = Math.max(66, Math.min(150, Math.max(rect.width, rect.height) + 26));
  tourSpotlight.style.left = `${centerX}px`;
  tourSpotlight.style.top = `${centerY}px`;
  tourSpotlight.style.width = `${size}px`;
  tourSpotlight.style.height = `${size}px`;
  tourCursor.style.left = `${centerX + size * 0.27}px`;
  tourCursor.style.top = `${centerY + size * 0.28}px`;
  const tooltipWidth = Math.min(300, window.innerWidth - 40);
  const tooltipLeft = Math.max(20, Math.min(window.innerWidth - tooltipWidth - 20, centerX - tooltipWidth / 2));
  const placeAbove = centerY > window.innerHeight * 0.62;
  tourTooltip.style.left = `${tooltipLeft}px`;
  tourTooltip.style.top = `${placeAbove ? Math.max(18, centerY - size / 2 - 158) : Math.min(window.innerHeight - 150, centerY + size / 2 + 26)}px`;
  tourCount.textContent = `SITE TOUR  /  0${activeTourStep + 1} OF 0${tourSteps.length}`;
  tourText.textContent = tourSteps[activeTourStep].text;
  tourNext.innerHTML = activeTourStep === tourSteps.length - 1 ? 'Finish <span aria-hidden="true">✓</span>' : 'Next <span aria-hidden="true">→</span>';
}

function showTourStep(index) {
  activeTourStep = index;
  const target = document.querySelector(tourSteps[index].selector);
  if (!target) return endTour();
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(positionTour, 320);
}

function startTour() {
  activeTourStep = 0;
  tourLayer.classList.add("active");
  tourLayer.setAttribute("aria-hidden", "false");
  showTourStep(0);
  tourResizeHandler = () => positionTour();
  window.addEventListener("resize", tourResizeHandler);
  window.addEventListener("scroll", tourResizeHandler, { passive: true });
}

function endTour() {
  tourLayer.classList.remove("active");
  tourLayer.setAttribute("aria-hidden", "true");
  window.removeEventListener("resize", tourResizeHandler);
  window.removeEventListener("scroll", tourResizeHandler);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

tourNext.addEventListener("click", () => {
  if (activeTourStep >= tourSteps.length - 1) endTour();
  else showTourStep(activeTourStep + 1);
});
tourSkip.addEventListener("click", endTour);
document.getElementById("tourReplay").addEventListener("click", startTour);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && tourLayer.classList.contains("active")) endTour();
});

// ========================================
// SOUND EFFECTS
// ========================================

function playHoverSound() {
  const viewportWidth = window.innerWidth;

  if (viewportWidth < 834) {
    hover_Seffect.muted = true;
    click_Seffect.muted = true;
    hover_Seffect.volume = 0;
    click_Seffect.volume = 0;
  }
}

playHoverSound();

// ========================================
// PROJECT CARDS
// ========================================

const previewAccents = {
  "Maternity Management System": "#79b8e8",
  Portfolio: "#9bb8ff",
  Multiplaycation: "#8ac9c2",
  Filmstack: "#a6a8ff",
  Anonmsg: "#83c7e5",
  "AI Agent": "#83b7d7",
};

const projectDescriptions = {
  "Maternity Management System": "A desktop application for organizing maternity care records and workflows.",
  Portfolio: "A personal website for sharing my work, process, and ongoing learning.",
  Multiplaycation: "A playful web project built with HTML, CSS, and JavaScript.",
  Filmstack: "A film-focused interface built with React and Tailwind CSS.",
  Anonmsg: "A lightweight web experience for sending anonymous messages.",
  "AI Agent": "An n8n automation workflow for handling database backups.",
};

// Project destinations
const projectLinks = {
  "Maternity Management System": {
    repo: "https://github.com/jeffersonyabut/MaternityManagementSystem",
  },

  Portfolio: {
    demo: "https://jeffersonyabut.github.io/prizza/",
    repo: "https://github.com/jeffersonyabut/prizza",
  },

  Multiplaycation: {
    demo: "https://jeffersonyabut.github.io/multiplaycation/",
    repo: "https://github.com/jeffersonyabut/multiplaycation",
  },

  Filmstack: {
    demo: "https://jeffersonyabut.github.io/Filmstack/",
    repo: "https://github.com/jeffersonyabut/Filmstack",
  },

  Anonmsg: {
    demo: "https://jeffersonyabut.github.io/Anonmsg/",
    repo: "https://github.com/jeffersonyabut/Anonmsg",
  },

  "AI Agent": {
    repo: "https://github.com/jeffersonyabut/n8n-db-backup",
  },
};

const projectCards = document.querySelectorAll(".card");

projectCards.forEach((el, index) => {
  const title = el.getAttribute("data-title") || "Untitled project";

  const tech = (el.getAttribute("data-tech") || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const project = projectLinks[title] || {};
  const description = projectDescriptions[title] || "A project exploring useful ideas through software.";
  const accent = previewAccents[title] || "#72bbff";
  const projectNumber = String(index + 1).padStart(2, "0");

  const techMarkup = tech
    .map((item) => `<span class="tech-tag">${item}</span>`)
    .join("");

  el.style.setProperty("--preview-accent", accent);

  el.setAttribute("role", "group");
  el.setAttribute("tabindex", "0");
  el.setAttribute("aria-label", `${title} project`);

  el.innerHTML = `
    <div class="card-heading">
      <span class="project-index">${projectNumber} / SELECTED WORK</span>

      ${
        project.repo
          ? `
            <a
              class="project-link"
              href="${project.repo}"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View ${title} source code on GitHub"
              title="View source code"
            >
              <img src="public/link.svg" alt="" />
            </a>
          `
          : ""
      }
    </div>

    <div class="thumbnail" aria-hidden="true">
      <div class="preview-window">
        <div class="preview-toolbar">
          <span class="preview-dot"></span>
          <span class="preview-dot"></span>
          <span class="preview-dot"></span>
          <span class="preview-toolbar-line"></span>
        </div>

        <div class="preview-layout">
          <div class="preview-sidebar">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>

          <div class="preview-main">
            <span class="preview-heading"></span>

            <div class="preview-metrics">
              <span class="preview-metric"></span>
              <span class="preview-metric"></span>
              <span class="preview-metric"></span>
            </div>

            <div class="preview-chart"></div>
          </div>
        </div>
      </div>

      <span class="preview-float"></span>
    </div>

    <div class="card-footer">
      <div class="project-copy">
        <h4>${title}</h4>
          <p>${description}</p>
      </div>

      <span class="project-arrow" aria-hidden="true">↗</span>
    </div>

    <div class="tech-list">
      ${techMarkup}
    </div>
  `;

  // Prevent GitHub link clicks from triggering the card click
  const repoLink = el.querySelector(".project-link");

  if (repoLink) {
    repoLink.addEventListener("click", (event) => {
      event.stopPropagation();

      click_Seffect.currentTime = 0;
      click_Seffect.play().catch(() => {});
    });
  }

  // Hover sound
  el.addEventListener("mouseenter", () => {
    click_Seffect.currentTime = 0;
    click_Seffect.play().catch(() => {});
  });

  // Main card click
  el.addEventListener("click", () => {
    hover_Seffect.currentTime = 0;
    hover_Seffect.play().catch(() => {});

    openProject(title);
  });

  // Keyboard accessibility
  el.addEventListener("keydown", (event) => {
    if (event.target !== el) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProject(title);
    }
  });
});

// ========================================
// PROJECT LINKS
// ========================================

function openProject(title) {
  const project = projectLinks[title];

  if (!project) return;

  const destination = project.demo || project.repo;

  if (destination) {
    window.open(destination, "_blank", "noopener,noreferrer");
  }
}

// ========================================
// DOWNLOAD BUTTON
// ========================================

// const dl_btn = document.querySelector(".dl_button");

// if (dl_btn) {
//   dl_btn.addEventListener("click", () => {
//     hover_Seffect.currentTime = 0;
//     hover_Seffect.play().catch(() => {});
//   });

//   dl_btn.addEventListener("mouseenter", () => {
//     click_Seffect.currentTime = 0;
//     click_Seffect.play().catch(() => {});
//   });
// }

// // ========================================
// // PROJECT LINKS
// // ========================================

// function openLink(title) {
//   if (title === "Anonmsg") {
//     window.open("https://jeffersonyabut.github.io/Anonmsg/", "_blank");
//   }

//   if (title === "POS + Inventory") {
//     alert("Project is On Development");
//   }

//   if (title === "Multiplaycation") {
//     window.open("https://jeffersonyabut.github.io/multiplaycation/", "_blank");
//   }

//   if (title === "Portfolio") {
//     window.open("https://jeffersonyabut.github.io/prizza/", "_blank");
//   }

//   if (title === "Filmstack") {
//     window.open("https://jeffersonyabut.github.io/Filmstack/", "_blank");
//   }

//   if (title === "Prizzabooth") {
//     alert("Project is On Development");
//   }

//   if (title === "AI Agent") {
//     window.open(
//       "https://www.facebook.com/profile.php?id=61581264338267",
//       "_blank",
//     );
//   }
// }
