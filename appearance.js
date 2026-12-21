(() => {
  const root = document.documentElement;
  const storageKey = "stilllight-appearance";
  const mobile = matchMedia("(max-width: 48rem), (hover: none) and (pointer: coarse)");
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
  root.dataset.appearance = mobile.matches ? "modern" : preference;

  document.addEventListener("DOMContentLoaded", () => {
    const switcher = document.querySelector(".appearance-switch");
    const buttons = switcher.querySelectorAll("button");
    const trigger = document.querySelector(".hero h1 > .wordmark");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function updateAppearance() {
      const appearance = mobile.matches ? "modern" : preference;
      root.dataset.appearance = appearance;
      themeColor.content = themeColors[appearance];
      buttons.forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.appearanceChoice === appearance));
      });
    }

    if (trigger) {
      trigger.addEventListener("dblclick", () => {
        if (!mobile.matches) switcher.hidden = !switcher.hidden;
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

    function updateForViewport() {
      switcher.hidden = true;
      updateAppearance();
    }

    mobile.addEventListener("change", updateForViewport);
    updateForViewport();
  });
})();
