const nav = document.querySelector("[data-nav]");
const toggle = document.querySelector(".nav-toggle");
const menu = document.getElementById("site-menu");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (toggle && nav && menu) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.querySelector(".sr-only").textContent = "Open menu";
    });
  });
}

const tabs = [...document.querySelectorAll("[data-tab]")];
const panels = [...document.querySelectorAll("[data-panel]")];
const soundButton = document.querySelector("[data-sound]");

function resetSound() {
  document.querySelectorAll("video").forEach((video) => {
    video.muted = true;
  });
  if (!soundButton) return;
  soundButton.setAttribute("aria-pressed", "false");
  soundButton.textContent = "Sound off";
}

function activeVideo() {
  const panel = document.querySelector(".panel:not([hidden])");
  return panel ? panel.querySelector("video") : null;
}

function selectTest(id) {
  const known = panels.some((panel) => panel.dataset.panel === id);
  if (!known) return;

  tabs.forEach((tab) => {
    const on = tab.dataset.tab === id;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
  });

  panels.forEach((panel) => {
    const on = panel.dataset.panel === id;
    panel.hidden = !on;
    const video = panel.querySelector("video");
    if (!video) return;
    if (on) {
      if (!reduceMotion) video.play().catch(() => {});
    } else {
      video.pause();
    }
  });

  resetSound();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => selectTest(tab.dataset.tab));
});

const switcher = document.querySelector(".switcher");
if (switcher) {
  switcher.addEventListener("keydown", (event) => {
    const current = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    if (current < 0) return;
    let next = current;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (current + 1) % tabs.length;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    if (next === current) return;
    event.preventDefault();
    selectTest(tabs[next].dataset.tab);
    tabs[next].focus();
  });
}

document.querySelectorAll("[data-jump]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    selectTest(link.dataset.jump);
    const lab = document.getElementById("tests");
    if (lab) lab.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
});

if (soundButton) {
  soundButton.addEventListener("click", () => {
    const video = activeVideo();
    if (!video) return;
    const turnOn = video.muted;
    document.querySelectorAll("video").forEach((other) => {
      other.muted = true;
    });
    video.muted = !turnOn;
    soundButton.setAttribute("aria-pressed", String(turnOn));
    soundButton.textContent = turnOn ? "Sound on" : "Sound off";
    if (turnOn) video.play().catch(() => {});
  });
}

const videos = document.querySelectorAll("video");

if (!reduceMotion && "IntersectionObserver" in window) {
  const player = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      const hiddenPanel = video.closest(".panel[hidden]");
      if (entry.isIntersecting && !hiddenPanel) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.35 });

  videos.forEach((video) => player.observe(video));
} else {
  videos.forEach((video) => {
    video.removeAttribute("autoplay");
    video.pause();
  });
}
