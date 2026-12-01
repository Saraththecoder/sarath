"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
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
    <div className="fixed bottom-4 left-[4.5rem] sm:bottom-6 sm:left-[5.75rem] z-50">
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? "Mute interactive sounds" : "Enable interactive sounds"}
        aria-pressed={soundOn}
        title={soundOn ? "Interactive Sounds: ON" : "Interactive Sounds: MUTED"}
        className={`flex flex-col items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-background border-2 border-foreground ${
          soundOn
            ? "shadow-[4px_4px_0px_var(--accent)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]"
            : "shadow-none opacity-75 hover:opacity-100"
        } rounded-none transition-all duration-200 group`}
      >
        <div className="flex flex-col items-center justify-center">
          {soundOn ? (
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-accent group-hover:scale-105 transition-transform" />
          ) : (
            <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-mutedGray group-hover:text-foreground transition-colors" />
          )}
          <span className="font-mono text-[6px] sm:text-[7px] leading-none text-mutedGray uppercase tracking-widest mt-1">
            {soundOn ? "SFX" : "MUTE"}
          </span>
        </div>
      </button>
    </div>
  );
}
