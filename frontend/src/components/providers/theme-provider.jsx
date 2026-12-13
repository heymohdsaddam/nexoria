import { useEffect, useState } from "react";
import { ThemeProviderContext } from "@/hooks/use-theme";

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "nexoria-theme",
  ...props
}) {
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem(storageKey) ||
      (storageKey === "nexoria-theme" &&
        localStorage.getItem("vite-ui-theme")) ||
      defaultTheme,
  );

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (theme !== "system") {
      root.classList.add(theme);
      root.style.colorScheme = theme;
      return;
    }

    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    const applySystemTheme = () => {
      const resolvedTheme = systemTheme.matches ? "dark" : "light";
      root.classList.remove("light", "dark");
      root.classList.add(resolvedTheme);
      root.style.colorScheme = resolvedTheme;
    };

    applySystemTheme();
    systemTheme.addEventListener("change", applySystemTheme);

    return () => systemTheme.removeEventListener("change", applySystemTheme);
  }, [theme]);

  const value = {
    theme,
    setTheme: (nextTheme) => {
      localStorage.setItem(storageKey, nextTheme);
      setTheme(nextTheme);
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}
