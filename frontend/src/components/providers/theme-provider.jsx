import { useEffect, useLayoutEffect, useState } from "react";

import { ThemeProviderContext } from "@/hooks/use-theme";

const VALID_THEMES = ["light", "dark", "system"];
const SYSTEM_THEME_QUERY = "(prefers-color-scheme: dark)";

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "nexoria-theme",
}) {
  // Restore the saved theme preference
  const [theme, setThemeState] = useState(() => {
    const savedTheme = localStorage.getItem(storageKey);

    return VALID_THEMES.includes(savedTheme) ? savedTheme : defaultTheme;
  });

  // Detect the operating system theme
  const [systemTheme, setSystemTheme] = useState(() =>
    window.matchMedia(SYSTEM_THEME_QUERY).matches ? "dark" : "light",
  );

  const resolvedTheme = theme === "system" ? systemTheme : theme;

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia(SYSTEM_THEME_QUERY);

    const updateSystemTheme = () => {
      setSystemTheme(mediaQuery.matches ? "dark" : "light");
    };

    updateSystemTheme();

    mediaQuery.addEventListener("change", updateSystemTheme);

    return () => {
      mediaQuery.removeEventListener("change", updateSystemTheme);
    };
  }, []);

  // Apply the resolved theme to the HTML document
  useLayoutEffect(() => {
    const root = document.documentElement;

    root.classList.remove("light", "dark");
    root.classList.add(resolvedTheme);
    root.style.colorScheme = resolvedTheme;

    const favicon = document.getElementById("nexoria-favicon");
    if (favicon) {
      favicon.href = `/favicon-${resolvedTheme}.svg`;
    }
  }, [resolvedTheme]);

  // Validate, persist and update the theme
  const setTheme = (nextTheme) => {
    if (!VALID_THEMES.includes(nextTheme)) {
      return;
    }

    localStorage.setItem(storageKey, nextTheme);
    setThemeState(nextTheme);
  };

  return (
    <ThemeProviderContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeProviderContext.Provider>
  );
}
