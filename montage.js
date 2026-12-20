const montage = document.querySelector(".memory-montage");
const primary = montage.querySelector(".blue-memory video");
const flights = [...montage.querySelectorAll(".memory-flight-card")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const timers = new Set();
let started = false;

function schedule(callback, delay) {
  const timer = setTimeout(() => {
    timers.delete(timer);
    callback();
  }, delay);
  timers.add(timer);
}

function play(video) {
  video.play().catch(() => {});
}

function settle() {
  timers.forEach(clearTimeout);
  timers.clear();
  montage.setAttribute("data-settled", "");
  montage.removeAttribute("data-animating");
  flights.forEach(card => card.querySelector("video").pause());
}

function begin() {
  if (started || document.hidden || reducedMotion.matches) return;
  started = true;
  montage.setAttribute("data-animating", "");
  schedule(() => play(primary), 380);
  flights.forEach(card => {
    const delay = parseFloat(getComputedStyle(card).getPropertyValue("--delay")) * 1000;
    const video = card.querySelector("video");
    video.loop = true;
    card.addEventListener("animationend", () => video.pause(), { once: true });
    schedule(() => play(video), Math.max(0, delay - 50));
  });
  schedule(settle, 5300);
}

if (!reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !document.hidden) {
      begin();
      observer.disconnect();
    }
  }, { threshold: .22 });
  observer.observe(montage);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || started) return;
    const rect = montage.getBoundingClientRect();
    if (rect.top < innerHeight && rect.bottom > 0) {
      begin();
      observer.disconnect();
    }
  });
  reducedMotion.addEventListener("change", event => {
    if (event.matches) {
      settle();
      primary.pause();
    }
  });
} else {
  settle();
}
