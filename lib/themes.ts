export type PresetThemeId =
  | "crimson"
  | "neon"
  | "glass"
  | "bw"
  | "midnight"
  | "light"
  | "paper"
  | "daylight";

export type ThemeId = PresetThemeId | "custom";

export interface ThemePalette {
  background: string;
  foreground: string;
  accent: string;
  cardBg: string;
  cardElevated: string;
  borderDark: string;
  mutedGray: string;
  gridLine: string;
  mode: "DARK" | "LIGHT";
}

export interface ThemePreset extends ThemePalette {
  id: PresetThemeId;
  name: string;
  swatch: [string, string, string];
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "crimson",
    name: "CRIMSON",
    mode: "DARK",
    swatch: ["#08080A", "#E50914", "#EDEDEF"],
    background: "#08080A",
    foreground: "#EDEDEF",
    accent: "#E50914",
    cardBg: "#0F0F12",
    cardElevated: "#16161B",
    borderDark: "#1E1E24",
    mutedGray: "#8A8A93",
    gridLine: "rgba(255, 255, 255, 0.035)",
  },
  {
    id: "neon",
    name: "NEON",
    mode: "DARK",
    swatch: ["#090514", "#FF00CC", "#00F0FF"],
    background: "#090512",
    foreground: "#F5F3FF",
    accent: "#FF00CC",
    cardBg: "#110B1E",
    cardElevated: "#18102B",
    borderDark: "#2A1B45",
    mutedGray: "#9E8FB8",
    gridLine: "rgba(255, 0, 204, 0.055)",
  },
  {
    id: "glass",
    name: "GLASS",
    mode: "DARK",
    swatch: ["#2A225A", "#6C9EFF", "#E863B8"],
    background: "#0D0E1B",
    foreground: "#EEF2FF",
    accent: "#7BA4FF",
    cardBg: "#14162A",
    cardElevated: "#1C1F38",
    borderDark: "#2B2F52",
    mutedGray: "#94A0C7",
    gridLine: "rgba(123, 164, 255, 0.05)",
  },
  {
    id: "bw",
    name: "BLACK & WHITE",
    mode: "DARK",
    swatch: ["#080808", "#FFFFFF", "#71717A"],
    background: "#080808",
    foreground: "#FAFAFA",
    accent: "#FFFFFF",
    cardBg: "#101010",
    cardElevated: "#18181B",
    borderDark: "#27272A",
    mutedGray: "#9CA3AF",
    gridLine: "rgba(255, 255, 255, 0.04)",
  },
  {
    id: "midnight",
    name: "MIDNIGHT",
    mode: "DARK",
    swatch: ["#07111E", "#4DA6FF", "#CBD5E1"],
    background: "#060D17",
    foreground: "#E8F0FA",
    accent: "#4DA6FF",
    cardBg: "#0C1726",
    cardElevated: "#122136",
    borderDark: "#1E334D",
    mutedGray: "#899FB8",
    gridLine: "rgba(77, 166, 255, 0.045)",
  },
  {
    id: "light",
    name: "LIGHT",
    mode: "LIGHT",
    swatch: ["#F7F7F8", "#E50914", "#141418"],
    background: "#F7F7F8",
    foreground: "#111115",
    accent: "#DC0813",
    cardBg: "#FFFFFF",
    cardElevated: "#EFEFF2",
    borderDark: "#DCDCE2",
    mutedGray: "#5A5A66",
    gridLine: "rgba(0, 0, 0, 0.05)",
  },
  {
    id: "paper",
    name: "PAPER",
    mode: "LIGHT",
    swatch: ["#F3EFE6", "#3E382E", "#9C9283"],
    background: "#F3EFE6",
    foreground: "#242019",
    accent: "#4A4134",
    cardBg: "#FAF7F0",
    cardElevated: "#E8E2D5",
    borderDark: "#D6CEC0",
    mutedGray: "#6B6254",
    gridLine: "rgba(36, 32, 25, 0.055)",
  },
  {
    id: "daylight",
    name: "DAYLIGHT",
    mode: "LIGHT",
    swatch: ["#FFFFFF", "#2563EB", "#0F172A"],
    background: "#F8FAFC",
    foreground: "#0F172A",
    accent: "#2563EB",
    cardBg: "#FFFFFF",
    cardElevated: "#F1F5F9",
    borderDark: "#CBD5E1",
    mutedGray: "#475569",
    gridLine: "rgba(15, 23, 42, 0.05)",
  },
];

export const THEME_STORAGE_KEY = "portfolio-theme-id";
export const CUSTOM_COLOR_STORAGE_KEY = "portfolio-custom-color";
export const CUSTOM_BASE_MODE_KEY = "portfolio-custom-base";
export const THEME_VARS_STORAGE_KEY = "portfolio-theme-vars";

function normalizeHex(hex: string): string {
  const clean = hex.trim().replace("#", "");
  if (clean.length === 3) {
    return "#" + clean.split("").map((c) => c + c).join("");
  }
  return "#" + clean.slice(0, 6).padEnd(6, "0");
}

function hexToRgbTriplet(hex: string): string {
  const full = normalizeHex(hex).slice(1);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `${r} ${g} ${b}`;
}

/** Returns high-contrast foreground (#08080A or #FFFFFF) for text placed on top of `hex`. */
export function getContrastForeground(hex: string): string {
  const full = normalizeHex(hex).slice(1);
  const r = (parseInt(full.slice(0, 2), 16) || 0) / 255;
  const g = (parseInt(full.slice(2, 4), 16) || 0) / 255;
  const b = (parseInt(full.slice(4, 6), 16) || 0) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.36 ? "#08080A" : "#FFFFFF";
}

export function buildThemeVars(
  themeId: ThemeId,
  customColor = "#FF00CC",
  baseMode: "DARK" | "LIGHT" = "DARK"
): Record<string, string> {
  const preset =
    THEME_PRESETS.find((t) => t.id === themeId) ??
    (baseMode === "LIGHT"
      ? THEME_PRESETS.find((t) => t.id === "light")!
      : THEME_PRESETS[0]);

  const accent = themeId === "custom" ? normalizeHex(customColor) : preset.accent;
  const accentFg = getContrastForeground(accent);
  const mode = themeId === "custom" ? baseMode : preset.mode;

  return {
    "--background": preset.background,
    "--background-rgb": hexToRgbTriplet(preset.background),
    "--foreground": preset.foreground,
    "--foreground-rgb": hexToRgbTriplet(preset.foreground),
    "--accent": accent,
    "--accent-rgb": hexToRgbTriplet(accent),
    "--accent-fg": accentFg,
    "--accent-fg-rgb": hexToRgbTriplet(accentFg),
    "--card-bg": preset.cardBg,
    "--card-bg-rgb": hexToRgbTriplet(preset.cardBg),
    "--card-elevated": preset.cardElevated,
    "--card-elevated-rgb": hexToRgbTriplet(preset.cardElevated),
    "--border-dark": preset.borderDark,
    "--border-dark-rgb": hexToRgbTriplet(preset.borderDark),
    "--muted-gray": preset.mutedGray,
    "--muted-gray-rgb": hexToRgbTriplet(preset.mutedGray),
    "--grid-line": preset.gridLine,
    colorScheme: mode === "LIGHT" ? "light" : "dark",
  };
}

export function applyTheme(
  themeId: ThemeId,
  customColor = "#FF00CC",
  baseMode: "DARK" | "LIGHT" = "DARK"
) {
  if (typeof document === "undefined") return;

  const vars = buildThemeVars(themeId, customColor, baseMode);
  const root = document.documentElement;

  Object.entries(vars).forEach(([key, value]) => {
    if (key === "colorScheme") {
      root.style.colorScheme = value;
    } else {
      root.style.setProperty(key, value);
    }
  });

  root.dataset.theme = themeId;
  root.dataset.themeMode = vars.colorScheme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
    localStorage.setItem(CUSTOM_COLOR_STORAGE_KEY, normalizeHex(customColor));
    localStorage.setItem(CUSTOM_BASE_MODE_KEY, baseMode);
    localStorage.setItem(THEME_VARS_STORAGE_KEY, JSON.stringify(vars));
  } catch {
    // ignore storage errors in restricted contexts
  }

  window.dispatchEvent(
    new CustomEvent("portfolio-theme-change", {
      detail: { themeId, accent: vars["--accent"], mode: vars.colorScheme },
    })
  );
}
