(() => {
  const root = document.documentElement;
  const storageKey = "stilllight-appearance";
  let appearance = "modern";

  try {
    if (localStorage.getItem(storageKey) === "bondi") appearance = "bondi";
  } catch {
    // The switch still works when browser storage is unavailable.
  }
  root.dataset.appearance = appearance;

  document.addEventListener("DOMContentLoaded", () => {
    const switcher = document.querySelector(".appearance-switch");
    const buttons = switcher.querySelectorAll("button");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function updateAppearance() {
      root.dataset.appearance = appearance;
      themeColor.content = appearance === "bondi" ? "#2ea8b8" : "#100e0d";
      buttons.forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.appearanceChoice === appearance));
      });
    }

    switcher.addEventListener("click", event => {
      const button = event.target.closest("button[data-appearance-choice]");
      if (!button) return;
      appearance = button.dataset.appearanceChoice;
      updateAppearance();
      try {
        localStorage.setItem(storageKey, appearance);
      } catch {
        // Keep the selected appearance for this page.
      }
    });

    updateAppearance();
    switcher.hidden = false;
  });
})();
