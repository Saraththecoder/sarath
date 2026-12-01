"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import {
  THEME_PRESETS,
  THEME_STORAGE_KEY,
  CUSTOM_COLOR_STORAGE_KEY,
  CUSTOM_BASE_MODE_KEY,
  ThemeId,
  PresetThemeId,
  applyTheme,
} from "@/lib/themes";
import {
  isHapticEnabled,
  isSoundEnabled,
  playFeedback,
  setHapticEnabled,
  setSoundEnabled,
} from "@/lib/feedback";

export default function AppearanceSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState<ThemeId>("crimson");
  const [customColor, setCustomColor] = useState("#FF00CC");
  const [customBaseMode, setCustomBaseMode] = useState<"DARK" | "LIGHT">("DARK");
  const [soundOn, setSoundOn] = useState(true);
  const [hapticOn, setHapticOn] = useState(true);

  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
    setHapticOn(isHapticEnabled());
    const syncFeedback = () => {
      setSoundOn(isSoundEnabled());
      setHapticOn(isHapticEnabled());
    };
    window.addEventListener("portfolio-feedback-settings", syncFeedback);

    try {
      const savedTheme = (localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null) || "crimson";
      const savedColor = localStorage.getItem(CUSTOM_COLOR_STORAGE_KEY) || "#FF00CC";
      const savedBase =
        (localStorage.getItem(CUSTOM_BASE_MODE_KEY) as "DARK" | "LIGHT" | null) || "DARK";

      setActiveTheme(savedTheme);
      setCustomColor(savedColor);
      setCustomBaseMode(savedBase);
      applyTheme(savedTheme, savedColor, savedBase);
    } catch {
      applyTheme("crimson");
    }

    return () => {
      window.removeEventListener("portfolio-feedback-settings", syncFeedback);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelectPreset = (id: PresetThemeId, mode: "DARK" | "LIGHT") => {
    playFeedback("switch");
    setActiveTheme(id);
    setCustomBaseMode(mode);
    applyTheme(id, customColor, mode);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextColor = e.target.value;
    setCustomColor(nextColor);
    setActiveTheme("custom");
    applyTheme("custom", nextColor, customBaseMode);
  };

  const handleToggleCustomBaseMode = (e: React.MouseEvent) => {
    e.stopPropagation();
    playFeedback("switch");
    const nextMode = customBaseMode === "DARK" ? "LIGHT" : "DARK";
    setCustomBaseMode(nextMode);
    setActiveTheme("custom");
    applyTheme("custom", customColor, nextMode);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    playFeedback(next ? "switch" : "click");
  };

  const handleToggleHaptic = () => {
    const next = !hapticOn;
    setHapticOn(next);
    setHapticEnabled(next);
    playFeedback(next ? "switch" : "click");
  };

  const currentPreset = THEME_PRESETS.find((t) => t.id === activeTheme);
  const triggerSwatch: [string, string, string] = currentPreset
    ? currentPreset.swatch
    : [
        customBaseMode === "LIGHT" ? "#F7F7F8" : "#08080A",
        customColor,
        customBaseMode === "LIGHT" ? "#111115" : "#EDEDEF",
      ];

  return (
    <>
      {/* Floating Appearance Trigger Button */}
      <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => {
            playFeedback("switch");
            setIsOpen((prev) => !prev);
          }}
          aria-label="Toggle Appearance Theme Picker"
          aria-expanded={isOpen}
          className={`flex flex-col items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-background border-2 border-foreground ${
            isOpen
              ? "shadow-none translate-x-[4px] translate-y-[4px] border-accent"
              : "shadow-[4px_4px_0px_var(--accent)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]"
          } rounded-none transition-all duration-200 group`}
        >
          {isOpen ? (
            <X className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
          ) : (
            <div className="flex flex-col items-center justify-center">
              <span
                className="w-4 h-4 sm:w-5 sm:h-5 border border-foreground/40 block group-hover:scale-105 transition-transform"
                style={{
                  background: `linear-gradient(135deg, ${triggerSwatch[0]} 33.3%, ${triggerSwatch[1]} 33.3%, ${triggerSwatch[1]} 66.6%, ${triggerSwatch[2]} 66.6%)`,
                }}
              />
              <span className="font-mono text-[6px] sm:text-[7px] leading-none text-mutedGray uppercase tracking-widest mt-1">
                THEME
              </span>
            </div>
          )}
        </button>
      </div>

      {/* Appearance Picker Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="dialog"
            aria-label="Appearance Theme Settings"
            className="fixed bottom-20 sm:bottom-24 left-4 sm:left-6 w-[calc(100vw-2rem)] sm:w-[460px] max-h-[calc(100dvh-6.5rem)] sm:max-h-[calc(100dvh-8rem)] overflow-y-auto bg-background border-2 border-foreground shadow-[8px_8px_0px_var(--accent)] p-4 sm:p-5 z-50 rounded-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-accent">
                APPEARANCE
              </span>
              <span className="font-mono text-[11px] text-mutedGray">
                Saved locally
              </span>
            </div>

            {/* 8 Preset Themes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {THEME_PRESETS.map((preset) => {
                const isSelected = activeTheme === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id, preset.mode)}
                    className={`flex items-center justify-between gap-2.5 px-3 py-2.5 text-left transition-all duration-150 ${
                      isSelected
                        ? "border-2 border-accent bg-accent/10"
                        : "border border-borderDark bg-cardBg hover:border-foreground/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-6 h-6 shrink-0 border border-foreground/30"
                        style={{
                          background: `linear-gradient(135deg, ${preset.swatch[0]} 33.3%, ${preset.swatch[1]} 33.3%, ${preset.swatch[1]} 66.6%, ${preset.swatch[2]} 66.6%)`,
                        }}
                      />
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-foreground truncate">
                        {preset.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-mutedGray shrink-0">
                      {preset.mode}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom Colour Row */}
            <div
              onClick={() => colorInputRef.current?.click()}
              className={`mt-2.5 px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-all duration-150 ${
                activeTheme === "custom"
                  ? "border-2 border-accent bg-accent/10"
                  : "border border-borderDark bg-cardBg hover:border-foreground/50"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-6 h-6 shrink-0 border border-foreground/30"
                  style={{
                    background:
                      "linear-gradient(135deg, #ff2a5f 0%, #ffb800 32%, #00e676 66%, #2979ff 100%)",
                  }}
                />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-foreground truncate">
                  CUSTOM COLOUR
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {activeTheme === "custom" ? (
                  <button
                    type="button"
                    onClick={handleToggleCustomBaseMode}
                    title="Switch Dark / Light base"
                    className="font-mono text-[9px] uppercase tracking-widest px-1.5 py-0.5 border border-borderDark bg-background text-mutedGray hover:text-foreground hover:border-foreground/50 transition-colors"
                  >
                    {customBaseMode}
                  </button>
                ) : (
                  <span className="font-mono text-[11px] text-mutedGray">
                    Any colour
                  </span>
                )}

                <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
                  PICK
                </span>

                <input
                  ref={colorInputRef}
                  type="color"
                  value={customColor}
                  onChange={handleCustomColorChange}
                  onClick={(e) => e.stopPropagation()}
                  aria-label="Pick custom accent colour"
                  className="sr-only"
                />
              </div>
            </div>

            {/* Interactive Sound & Haptics Controls */}
            <div className="mt-3 pt-3 border-t border-borderDark flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-mutedGray">
                FEEDBACK
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider border transition-colors ${
                    soundOn
                      ? "border-accent bg-accent/10 text-accent font-bold"
                      : "border-borderDark bg-cardBg text-mutedGray hover:text-foreground"
                  }`}
                >
                  SOUND: {soundOn ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  onClick={handleToggleHaptic}
                  className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider border transition-colors ${
                    hapticOn
                      ? "border-accent bg-accent/10 text-accent font-bold"
                      : "border-borderDark bg-cardBg text-mutedGray hover:text-foreground"
                  }`}
                >
                  HAPTICS: {hapticOn ? "ON" : "OFF"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
