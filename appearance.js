(() => {
  const root = document.documentElement;
  const storageKey = "stilllight-appearance";
  const mobile = matchMedia("(max-width: 48rem), (hover: none) and (pointer: coarse)");
  const themeColors = {
    modern: "#100e0d",
    bondi: "#d1f0f5",
    frrrut: "#87d6ff"
  };
  let preference = "modern";

  try {
    const saved = localStorage.getItem(storageKey);
    if (Object.hasOwn(themeColors, saved)) preference = saved;
  } catch {
    // The switch still works when browser storage is unavailable.
  }
  root.dataset.appearance = mobile.matches ? "modern" : preference;

  document.addEventListener("DOMContentLoaded", () => {
    const switcher = document.querySelector(".appearance-switch");
    const buttons = switcher.querySelectorAll("button");
    const trigger = document.querySelector(".appearance-trigger");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function updateAppearance() {
      const appearance = mobile.matches ? "modern" : preference;
      root.dataset.appearance = appearance;
      themeColor.content = themeColors[appearance];
      buttons.forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.appearanceChoice === appearance));
      });
    }

    function setSwitcherVisible(visible) {
      switcher.hidden = !visible;
      if (trigger) trigger.setAttribute("aria-expanded", String(visible));
    }

    function toggleSwitcher() {
      if (mobile.matches) return;
      setSwitcherVisible(switcher.hidden);
      if (!switcher.hidden) switcher.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    }

    if (trigger) {
      trigger.addEventListener("dblclick", toggleSwitcher);
      trigger.addEventListener("click", event => {
        if (event.detail === 0) toggleSwitcher();
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !switcher.hidden) {
          setSwitcherVisible(false);
          trigger.focus({ preventScroll: true });
        }
      });
    }

    switcher.addEventListener("click", event => {
      const button = event.target.closest("button[data-appearance-choice]");
      if (!button) return;
      preference = button.dataset.appearanceChoice;
      updateAppearance();
      setSwitcherVisible(false);
      if (trigger) trigger.focus({ preventScroll: true });
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the selected appearance for this page.
      }
    });

    function updateForViewport() {
      setSwitcherVisible(false);
      if (trigger) trigger.disabled = mobile.matches;
      updateAppearance();
    }

    mobile.addEventListener("change", updateForViewport);
    updateForViewport();
  });
})();
