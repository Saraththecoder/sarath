"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { AnimatedButton, AnimateIcon } from "@/components/animate-ui";
import MobileGlassFloatingShell from "@/components/MobileGlassFloatingShell";
import {
  isSoundEnabled,
  setSoundEnabled,
  playFeedback,
  unlockAudio,
} from "@/lib/feedback";

const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], input[type="submit"], input[type="button"], input[type="color"], label[for]';

export default function FeedbackController() {
  const [soundOn, setSoundOn] = useState(true);
  const lastHoveredRef = useRef<Element | null>(null);

  useEffect(() => {
    setSoundOn(isSoundEnabled());

    const syncState = () => setSoundOn(isSoundEnabled());
    window.addEventListener("portfolio-feedback-settings", syncState);

    const handleUnlock = () => {
      unlockAudio();
    };

    const handleClick = (e: MouseEvent) => {
      unlockAudio();
      const target = (e.target as Element | null)?.closest(INTERACTIVE_SELECTOR);
      if (target) {
        playFeedback("click", true);
      }
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = (e.target as Element | null)?.closest(INTERACTIVE_SELECTOR);
      if (!target) {
        lastHoveredRef.current = null;
        return;
      }
      if (lastHoveredRef.current === target) return;
      lastHoveredRef.current = target;
      playFeedback("hover", true);
    };

    window.addEventListener("pointerdown", handleUnlock, { passive: true });
    window.addEventListener("keydown", handleUnlock, { passive: true });
    window.addEventListener("click", handleClick);
    document.addEventListener("pointerover", handlePointerOver, { passive: true });

    return () => {
      window.removeEventListener("portfolio-feedback-settings", syncState);
      window.removeEventListener("pointerdown", handleUnlock);
      window.removeEventListener("keydown", handleUnlock);
      window.removeEventListener("click", handleClick);
      document.removeEventListener("pointerover", handlePointerOver);
    };
  }, []);

  const toggleSound = () => {
    unlockAudio();
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) {
      playFeedback("switch");
    } else {
      // still give tactile haptic confirmation when muting
      playFeedback("click");
    }
  };

  return (
    <div className="fixed bottom-4 left-[4.75rem] sm:bottom-6 sm:left-[5.75rem] z-50">
      <MobileGlassFloatingShell isActive={soundOn} isDimmed={!soundOn}>
        <AnimatedButton
          type="button"
          withBurst
          onClick={toggleSound}
          aria-label={soundOn ? "Mute interactive sounds" : "Enable interactive sounds"}
          aria-pressed={soundOn}
          title={soundOn ? "Interactive Sounds: ON" : "Interactive Sounds: MUTED"}
          className={`relative flex flex-col items-center justify-center w-full h-full sm:w-16 sm:h-16 bg-transparent sm:bg-background border-0 sm:border-2 sm:border-foreground ${
            soundOn
              ? "sm:shadow-[4px_4px_0px_var(--accent)] sm:hover:shadow-none sm:hover:translate-x-[4px] sm:hover:translate-y-[4px]"
              : "sm:shadow-none sm:opacity-75 sm:hover:opacity-100"
          } rounded-2xl sm:rounded-none transition-[box-shadow,transform,opacity] duration-200 group`}
        >
          <div className="flex flex-col items-center justify-center">
            <AnimateIcon animation="sound">
              {soundOn ? (
                <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              ) : (
                <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-mutedGray group-hover:text-foreground transition-colors" />
              )}
            </AnimateIcon>
            <span className="font-mono text-[6px] sm:text-[7px] leading-none text-foreground sm:text-mutedGray uppercase tracking-widest mt-1">
              {soundOn ? "SFX" : "MUTE"}
            </span>
          </div>
        </AnimatedButton>
      </MobileGlassFloatingShell>
    </div>
  );
}
