"use client";

import { useEffect, useState } from "react";

export interface PortfolioThemeColors {
  background: string;
  foreground: string;
  accent: string;
  accentFg: string;
  cardBg: string;
  cardElevated: string;
  borderDark: string;
  mutedGray: string;
  isLight: boolean;
}

const DEFAULT_COLORS: PortfolioThemeColors = {
  background: "#08080A",
  foreground: "#EDEDEF",
  accent: "#E50914",
  accentFg: "#FFFFFF",
  cardBg: "#0F0F12",
  cardElevated: "#16161B",
  borderDark: "#1E1E24",
  mutedGray: "#8A8A93",
  isLight: false,
};

function readThemeColors(): PortfolioThemeColors {
  if (typeof document === "undefined") return DEFAULT_COLORS;
  const styles = getComputedStyle(document.documentElement);
  const read = (prop: string, fallback: string) =>
    styles.getPropertyValue(prop).trim() || fallback;

  return {
    background: read("--background", DEFAULT_COLORS.background),
    foreground: read("--foreground", DEFAULT_COLORS.foreground),
    accent: read("--accent", DEFAULT_COLORS.accent),
    accentFg: read("--accent-fg", DEFAULT_COLORS.accentFg),
    cardBg: read("--card-bg", DEFAULT_COLORS.cardBg),
    cardElevated: read("--card-elevated", DEFAULT_COLORS.cardElevated),
    borderDark: read("--border-dark", DEFAULT_COLORS.borderDark),
    mutedGray: read("--muted-gray", DEFAULT_COLORS.mutedGray),
    isLight:
      document.documentElement.dataset.themeMode === "light" ||
      document.documentElement.style.colorScheme === "light",
  };
}

/** Subscribes to live CSS custom properties and `portfolio-theme-change` events. */
export function useThemeColors(): PortfolioThemeColors {
  const [colors, setColors] = useState<PortfolioThemeColors>(DEFAULT_COLORS);

  useEffect(() => {
    const sync = () => setColors(readThemeColors());
    sync();
    window.addEventListener("portfolio-theme-change", sync);
    return () => window.removeEventListener("portfolio-theme-change", sync);
  }, []);

  return colors;
}
