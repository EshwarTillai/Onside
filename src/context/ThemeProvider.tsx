import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
  import { ThemeContext, type Theme } from "./ThemeContext";

  // Same key as the inline script in index.html, which applies the theme before React loads
  const STORAGE_KEY = "onside-theme";

  function getInitialTheme(): Theme {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      // localStorage unavailable (e.g. blocked storage): fall back to the system preference
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<Theme>(getInitialTheme);

    useEffect(() => {
      document.documentElement.setAttribute("data-theme", theme);
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        // Not persisted, the theme still works for this visit
      }
    }, [theme]);

    const toggleTheme = useCallback(()=> {
      setTheme((prev) => (prev === "light" ? "dark" : "light"));
    },[])

    const value = useMemo(()=> ({theme,toggleTheme}) ,[theme,toggleTheme])
    return (
      <ThemeContext.Provider value={value}>
        {children}
      </ThemeContext.Provider>
    );
  }
