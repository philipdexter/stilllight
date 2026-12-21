const montage = document.querySelector(".memory-montage");
const primary = montage.querySelector(".blue-memory video");
const memories = [...montage.querySelectorAll(".memory-plane")];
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
  memories.forEach(card => card.querySelector("video").pause());
}

function begin() {
  if (started || document.hidden || reducedMotion.matches) return;
  started = true;
  montage.setAttribute("data-animating", "");
  schedule(() => play(primary), 380);
  memories.forEach(card => {
    const delay = parseFloat(getComputedStyle(card).getPropertyValue("--delay")) * 1000;
    schedule(() => play(card.querySelector("video")), delay + 650);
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
