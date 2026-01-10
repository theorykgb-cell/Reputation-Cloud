import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ThemeSlug, designThemes, DEFAULT_THEME, getThemeBySlug } from "@shared/themes";

interface ThemeContextType {
  currentTheme: ThemeSlug;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  currentTheme: DEFAULT_THEME,
  isLoading: true,
});

export function useDesignTheme() {
  return useContext(ThemeContext);
}

function applyThemeVariables(themeSlug: ThemeSlug, isDark: boolean) {
  const theme = getThemeBySlug(themeSlug);
  if (!theme) return;

  const root = document.documentElement;
  const variables = isDark ? theme.cssVariables.dark : theme.cssVariables.light;

  Object.entries(variables).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

export function DesignThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const { data: themeData, isLoading } = useQuery<{ theme: ThemeSlug }>({
    queryKey: ["/api/settings/theme"],
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const currentTheme = themeData?.theme || DEFAULT_THEME;

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const newIsDark = document.documentElement.classList.contains('dark');
          setIsDark(newIsDark);
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      applyThemeVariables(currentTheme, isDark);
    }
  }, [currentTheme, isDark, isLoading]);

  return (
    <ThemeContext.Provider value={{ currentTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}
