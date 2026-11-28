const nav = document.querySelector("[data-nav]");
const toggle = document.querySelector(".nav-toggle");
const menu = document.getElementById("site-menu");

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
    });
  });
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const videos = document.querySelectorAll("video");

if (!reduceMotion && "IntersectionObserver" in window) {
  const player = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      if (entry.isIntersecting) {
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

document.querySelectorAll("[data-sound]").forEach((button) => {
  const video = document.getElementById(button.getAttribute("aria-controls"));
  if (!video) return;
  button.addEventListener("click", () => {
    const on = video.muted;
    videos.forEach((other) => {
      other.muted = true;
    });
    document.querySelectorAll("[data-sound]").forEach((other) => {
      other.setAttribute("aria-pressed", "false");
      other.textContent = "Sound off";
    });
    video.muted = !on;
    button.setAttribute("aria-pressed", String(on));
    button.textContent = on ? "Sound on" : "Sound off";
    if (on) video.play().catch(() => {});
  });
});

const strip = document.querySelector("[data-strip]");
const arrows = document.querySelectorAll("[data-scroll]");

function updateArrows() {
  if (!strip) return;
  const max = strip.scrollWidth - strip.clientWidth - 4;
  arrows.forEach((arrow) => {
    const dir = Number(arrow.getAttribute("data-scroll"));
    arrow.disabled = dir < 0 ? strip.scrollLeft <= 4 : strip.scrollLeft >= max;
  });
}

arrows.forEach((arrow) => {
  arrow.addEventListener("click", () => {
    const card = strip.querySelector(".shot");
    const amount = (card ? card.getBoundingClientRect().width + 18 : 360) * Number(arrow.getAttribute("data-scroll"));
    strip.scrollBy({ left: amount, behavior: reduceMotion ? "auto" : "smooth" });
  });
});

if (strip) {
  strip.addEventListener("scroll", updateArrows, { passive: true });
  updateArrows();
}
