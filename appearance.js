(() => {
  const root = document.documentElement;
  const storageKey = "stilllight-appearance";
  const themeColors = {
    modern: "#100e0d",
    bondi: "#2ea8b8",
    frrrut: "#87d6ff",
    hour: "#111726"
  };
  let preference = "modern";

  try {
    const saved = localStorage.getItem(storageKey);
    if (Object.hasOwn(themeColors, saved)) preference = saved;
  } catch {
    // The switch still works when browser storage is unavailable.
  }
  root.dataset.appearance = preference;

  document.addEventListener("DOMContentLoaded", () => {
    const switcher = document.querySelector(".appearance-switch");
    const buttons = switcher.querySelectorAll("button");
    const trigger = document.querySelector(".hero h1 > .wordmark");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function updateAppearance() {
      root.dataset.appearance = preference;
      themeColor.content = themeColors[preference];
      buttons.forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.appearanceChoice === preference));
      });
    }

    if (trigger) {
      let touchStart;
      let previousTap;
      let lastTouchToggle = -Infinity;
      const tapDelay = 450;

      function toggle() {
        switcher.hidden = !switcher.hidden;
      }

      trigger.addEventListener("dblclick", event => {
        // Touch browsers can also emit a synthetic double-click after two taps.
        if (event.timeStamp - lastTouchToggle > tapDelay) toggle();
      });

      trigger.addEventListener("pointerdown", event => {
        if (event.pointerType === "touch" && event.isPrimary) touchStart = event;
      });
      trigger.addEventListener("pointercancel", () => {
        touchStart = undefined;
        previousTap = undefined;
      });
      trigger.addEventListener("pointerup", event => {
        if (event.pointerType !== "touch" || !event.isPrimary || !touchStart) return;
        const validTap = event.pointerId === touchStart.pointerId &&
          event.timeStamp - touchStart.timeStamp <= tapDelay &&
          Math.hypot(event.clientX - touchStart.clientX, event.clientY - touchStart.clientY) <= 15;
        touchStart = undefined;
        if (!validTap) {
          previousTap = undefined;
          return;
        }
        if (previousTap && event.timeStamp - previousTap.timeStamp <= tapDelay &&
            Math.hypot(event.clientX - previousTap.clientX, event.clientY - previousTap.clientY) <= 40) {
          previousTap = undefined;
          lastTouchToggle = event.timeStamp;
          toggle();
        } else {
          previousTap = event;
        }
      });
    }

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") switcher.hidden = true;
    });

    switcher.addEventListener("click", event => {
      const button = event.target.closest("button[data-appearance-choice]");
      if (!button) return;
      preference = button.dataset.appearanceChoice;
      updateAppearance();
      switcher.hidden = true;
      window.getSelection()?.removeAllRanges();
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the selected appearance for this page.
      }
    });

    updateAppearance();
  });
})();
