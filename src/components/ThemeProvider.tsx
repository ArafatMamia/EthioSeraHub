"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { storageKeys } from "@/lib/site-config";

type Theme = "light" | "dark";

type Value = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggle: () => void;
};

const ThemeContext = createContext<Value | null>(null);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside <ThemeProvider>");
  return context;
}

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
  root.style.colorScheme = theme;
  try {
    window.localStorage.setItem(storageKeys.theme, theme);
  } catch {
    /* storage disabled */
  }
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    apply(next);
  }, []);

  const toggle = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  useEffect(() => {
    // Sync React state with whatever ThemeScript applied before paint.
    if (document.documentElement.classList.contains("dark")) {
      setThemeState("dark");
      return;
    }
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(storageKeys.theme);
    } catch {
      /* private mode */
    }
    if (stored === "dark") {
      setTheme("dark");
      return;
    }
    if (stored === "light") {
      setThemeState("light");
      return;
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}