"use client";

import { useEffect, useState } from "react";
import { darkThemeQuery, themeStorageKey } from "@/lib/theme-preference";
import type { Locale } from "@/lib/post";

type Theme = "light" | "dark";

export function ThemeToggle({ locale }: { locale: Locale }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const root = document.documentElement;
    const system = window.matchMedia(darkThemeQuery);

    function sync() {
      const preferred = root.dataset.themePreference;
      const current = preferred === "light" || preferred === "dark"
        ? preferred
        : system.matches ? "dark" : "light";
      root.dataset.theme = current;
      setTheme(current);
    }

    function syncStorage(event: StorageEvent) {
      if (event.key !== themeStorageKey && event.key !== null) return;

      if (event.newValue === "light" || event.newValue === "dark") {
        root.dataset.themePreference = event.newValue;
      } else {
        delete root.dataset.themePreference;
      }
      sync();
    }

    sync();
    system.addEventListener("change", sync);
    window.addEventListener("storage", syncStorage);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    root.dataset.themePreference = next;
    setTheme(next);
    try {
      localStorage.setItem(themeStorageKey, next);
    } catch {
      // The current page still switches when browser storage is unavailable.
    }
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={locale === "en" ? "Dark mode" : "Modo escuro"}
      aria-pressed={theme === "dark"}
      onClick={toggle}
    >
      <svg className="theme-moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
      </svg>
      <svg className="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42" />
      </svg>
    </button>
  );
}
