"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/animations";

interface Greeting {
  text: string;
  lang: string;
  fontFamily: string;
  fontWeight: number;
  fontStyle?: "normal" | "italic";
  letterSpacing?: string;
  durationMs: number;
}

const GREETINGS: Greeting[] = [
  {
    text: "Hello",
    lang: "en",
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontWeight: 500,
    fontStyle: "italic",
    letterSpacing: "-0.02em",
    durationMs: 850,
  },
  {
    text: "నమస్కారం",
    lang: "te",
    fontFamily: "'Tiro Telugu', serif",
    fontWeight: 400,
    fontStyle: "normal",
    letterSpacing: "0em",
    durationMs: 950,
  },
  {
    text: "வணக்கம்",
    lang: "ta",
    fontFamily: "'Tiro Tamil', serif",
    fontWeight: 400,
    fontStyle: "normal",
    letterSpacing: "0em",
    durationMs: 950,
  },
  {
    text: "नमस्ते",
    lang: "hi",
    fontFamily: "'Tiro Devanagari Hindi', serif",
    fontWeight: 400,
    fontStyle: "normal",
    letterSpacing: "0em",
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

    const currentDuration = GREETINGS[index]?.durationMs ?? 950;
    const timer = window.setTimeout(() => {
      if (index < GREETINGS.length - 1) {
        setIndex((prev) => prev + 1);
      } else {
        triggerExit();
      }
    }, currentDuration);

    return () => window.clearTimeout(timer);
  }, [index, reducedMotion, triggerExit]);

  if (isCompleted) {
    return null;
  }

  const current = GREETINGS[index];

  return (
    <motion.div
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
      className="fixed inset-0 z-[99999] bg-background text-foreground flex items-center justify-center px-6 select-none overflow-hidden"
      style={{ willChange: "transform, opacity" }}
    >
      {reducedMotion ? (
        <p className="text-3xl sm:text-5xl text-center flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {GREETINGS.map((item) => (
            <span
              key={item.lang}
              lang={item.lang}
              style={{
                fontFamily: item.fontFamily,
                fontWeight: item.fontWeight,
                fontStyle: item.fontStyle ?? "normal",
                letterSpacing: item.letterSpacing ?? "0em",
              }}
            >
              {item.text}
            </span>
          ))}
        </p>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.h2
            key={current.lang}
            lang={current.lang}
            style={{
              fontFamily: current.fontFamily,
              fontWeight: current.fontWeight,
              fontStyle: current.fontStyle ?? "normal",
              letterSpacing: current.letterSpacing ?? "0em",
            }}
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
            className="text-[clamp(3.25rem,12vw,8.5rem)] leading-[1.28] py-2 text-center text-foreground"
          >
            {current.text}
          </motion.h2>
        </AnimatePresence>
      )}
    </motion.div>
  );
}
