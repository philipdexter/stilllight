(() => {
  const root = document.documentElement;
  const storageKey = "stilllight-appearance";
  const mobile = matchMedia("(max-width: 48rem), (hover: none) and (pointer: coarse)");
  let preference = "modern";

  try {
    if (localStorage.getItem(storageKey) === "bondi") preference = "bondi";
  } catch {
    // The switch still works when browser storage is unavailable.
  }
  root.dataset.appearance = mobile.matches ? "modern" : preference;

  document.addEventListener("DOMContentLoaded", () => {
    const switcher = document.querySelector(".appearance-switch");
    const buttons = switcher.querySelectorAll("button");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function updateAppearance() {
      const appearance = mobile.matches ? "modern" : preference;
      root.dataset.appearance = appearance;
      switcher.hidden = mobile.matches;
      themeColor.content = appearance === "bondi" ? "#2ea8b8" : "#100e0d";
      buttons.forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.appearanceChoice === appearance));
      });
    }

    switcher.addEventListener("click", event => {
      const button = event.target.closest("button[data-appearance-choice]");
      if (!button) return;
      preference = button.dataset.appearanceChoice;
      updateAppearance();
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the selected appearance for this page.
      }
    });

    mobile.addEventListener("change", updateAppearance);
    updateAppearance();
  });
})();
