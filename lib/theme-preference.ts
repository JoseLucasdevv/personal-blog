export const themeStorageKey = "blog-theme";
export const darkThemeQuery = "(prefers-color-scheme: dark)";

// Apply the saved choice before the document paints, even on cached pages.
export const themeScript = `(() => {
  const root = document.documentElement;
  let saved;
  try { saved = localStorage.getItem(${JSON.stringify(themeStorageKey)}); } catch {}
  if (saved === "light" || saved === "dark") {
    root.dataset.themePreference = saved;
    root.dataset.theme = saved;
  } else {
    root.dataset.theme = matchMedia(${JSON.stringify(darkThemeQuery)}).matches ? "dark" : "light";
  }
})();`;
