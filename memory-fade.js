const montage = document.querySelector(".memory-montage");
const primary = montage.querySelector(".blue-memory video");
const memories = [...montage.querySelectorAll(".memory-plane")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const timers = new Set();
let started = false;

function shuffleMemories() {
  const slots = memories.map(card => [...card.classList].find(name => name !== "memory-plane"));
  const shuffled = [...slots];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }

  const key = "stilllight-memory-layout";
  let previous = slots.join(",");
  try {
    previous = sessionStorage.getItem(key) || previous;
  } catch {
    // The shuffle still works when browser storage is unavailable.
  }
  if (shuffled.join(",") === previous) shuffled.push(shuffled.shift());
  try {
    sessionStorage.setItem(key, shuffled.join(","));
  } catch {
    // Each page load still generates a random arrangement.
  }

  memories.forEach((card, index) => {
    card.classList.remove(slots[index]);
    card.classList.add(shuffled[index]);
    card.style.setProperty("--offset-x", `${(Math.random() * 4 - 2).toFixed(2)}%`);
    card.style.setProperty("--offset-y", `${(Math.random() * 5 - 2.5).toFixed(2)}%`);
  });
}

shuffleMemories();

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
