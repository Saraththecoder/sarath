"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/animations";

interface Greeting {
  code: string;
  language: string;
  nativeName: string;
  text: string;
  lang: string;
  fontFamily: string;
  durationMs: number;
}

const GREETINGS: Greeting[] = [
  {
    code: "EN",
    language: "English",
    nativeName: "English",
    text: "Hello",
    lang: "en",
    fontFamily: "Outfit, sans-serif",
    durationMs: 850,
  },
  {
    code: "TE",
    language: "Telugu",
    nativeName: "తెలుగు",
    text: "నమస్కారం",
    lang: "te",
    fontFamily: "'Noto Sans Telugu', Outfit, sans-serif",
    durationMs: 950,
  },
  {
    code: "TA",
    language: "Tamil",
    nativeName: "தமிழ்",
    text: "வணக்கம்",
    lang: "ta",
    fontFamily: "'Noto Sans Tamil', Outfit, sans-serif",
    durationMs: 950,
  },
  {
    code: "HI",
    language: "Hindi",
    nativeName: "हिन्दी",
    text: "नमस्ते",
    lang: "hi",
    fontFamily: "'Noto Sans Devanagari', Outfit, sans-serif",
    durationMs: 1050,
  },
];

declare global {
  interface Window {
    __portfolioSplashDone?: boolean;
  }
}

export default function SplashScreen() {
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const exitedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const triggerExit = useCallback(() => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    setIsExiting(true);

    window.__portfolioSplashDone = true;
    window.dispatchEvent(new CustomEvent("portfolio-splash-exiting"));

    const exitDuration = reducedMotion ? 200 : 720;
    exitTimerRef.current = window.setTimeout(() => {
      document.documentElement.classList.remove("lenis-stopped");
      setIsCompleted(true);
    }, exitDuration);
  }, [reducedMotion]);

  useEffect(() => {
    document.documentElement.classList.add("lenis-stopped");

    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, []);

  useEffect(() => {
    if (exitedRef.current) return;

    if (reducedMotion) {
      const timer = window.setTimeout(triggerExit, 250);
      return () => window.clearTimeout(timer);
    }

    const currentDuration = GREETINGS[index]?.durationMs ?? 420;
    const timer = window.setTimeout(() => {
      if (index < GREETINGS.length - 1) {
        setIndex((prev) => prev + 1);
      } else {
        triggerExit();
      }
    }, currentDuration);

    return () => window.clearTimeout(timer);
  }, [index, reducedMotion, triggerExit]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        if (e.key === " ") e.preventDefault();
        triggerExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerExit]);

  if (isCompleted) {
    return null;
  }

  const current = GREETINGS[index];
  const stepLabel = `${String(index + 1).padStart(2, "0")} / ${String(GREETINGS.length).padStart(2, "0")}`;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Language welcome splash screen"
      initial={{ y: "0%", opacity: 1 }}
      animate={
        isExiting
          ? reducedMotion
            ? { opacity: 0 }
            : { y: "-100%" }
          : { y: "0%", opacity: 1 }
      }
      transition={
        reducedMotion
          ? { duration: 0.2, ease: "easeOut" }
          : { duration: 0.72, ease: [0.76, 0, 0.24, 1] }
      }
      className="fixed inset-0 z-[99999] bg-background text-foreground flex flex-col justify-between px-4 sm:px-6 md:px-16 py-8 sm:py-12 select-none overflow-hidden"
      style={{ willChange: "transform, opacity" }}
    >
      {/* Matching subtle grid overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "50px 50px",
        }}
      />

      {/* Top telemetry bar */}
      <div className="relative z-10 w-full flex items-center justify-between gap-4">
        <span className="mono-label tracking-[0.2em] sm:tracking-[0.25em] text-accent font-semibold">
          SARATH KUMAR BHASA
        </span>
        <span className="mono-label tabular-nums text-mutedGray">
          {stepLabel}
        </span>
      </div>

      {/* Center multilingual greeting stage */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-2">
        {reducedMotion ? (
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2.5 mono-label text-mutedGray">
              <span className="w-2 h-2 rounded-full bg-accent" />
              <span>EN · TE · TA · HI</span>
            </div>
            <p className="text-2xl sm:text-4xl font-bold tracking-tight flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              {GREETINGS.map((item) => (
                <span
                  key={item.code}
                  lang={item.lang}
                  style={{ fontFamily: item.fontFamily }}
                >
                  {item.text}
                </span>
              ))}
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.code}
              initial={{ opacity: 0, y: 24 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
              }}
              exit={{
                opacity: 0,
                y: -16,
                transition: { duration: 0.16, ease: [0.7, 0, 0.84, 0] },
              }}
              className="flex flex-col items-center gap-4 sm:gap-5"
            >
              <div className="flex items-center gap-2.5 mono-label text-mutedGray">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span>
                  {current.code} &middot; {current.language} &middot;{" "}
                  <span lang={current.lang} className="text-foreground">
                    {current.nativeName}
                  </span>
                </span>
              </div>

              <h2
                lang={current.lang}
                style={{ fontFamily: current.fontFamily }}
                className="text-[clamp(2.75rem,11vw,7.5rem)] font-bold tracking-tight leading-[1.28] py-2 text-foreground"
              >
                {current.text}
              </h2>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Bottom progress & skip bar */}
      <div className="relative z-10 w-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 sm:gap-3" aria-label="Language sequence progress">
          {GREETINGS.map((item, i) => {
            const isActive = i === index;
            const isDone = i < index;
            return (
              <div key={item.code} className="flex flex-col gap-1.5">
                <span
                  className={`font-mono text-[10px] tracking-[0.18em] transition-colors duration-150 ${
                    isActive
                      ? "text-accent font-semibold"
                      : isDone
                      ? "text-foreground"
                      : "text-mutedGray/50"
                  }`}
                >
                  {item.code}
                </span>
                <div className="w-8 sm:w-12 h-[2px] bg-borderDark overflow-hidden">
                  {isActive ? (
                    <motion.div
                      key={`progress-${item.code}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: item.durationMs / 1000, ease: "linear" }}
                      className="h-full w-full bg-accent origin-left"
                    />
                  ) : (
                    <div
                      className={`h-full ${isDone ? "w-full bg-accent" : "w-0 bg-accent"}`}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={triggerExit}
          className="min-h-[44px] min-w-[44px] px-4 py-2 border border-borderDark hover:border-accent text-mutedGray hover:text-accent font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-150 cursor-pointer"
        >
          Skip [ESC]
        </button>
      </div>
    </motion.div>
  );
}
