"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/animations";

interface Greeting {
  text: string;
  lang: string;
  fontFamily: string;
  sizeClass: string;
  durationMs: number;
}

const GREETINGS: Greeting[] = [
  {
    text: "hello",
    lang: "en",
    fontFamily: "'Sacramento', cursive",
    sizeClass: "text-[clamp(4.25rem,16vw,11rem)]",
    durationMs: 1350,
  },
  {
    text: "నమస్కారం",
    lang: "te",
    fontFamily: "'Sree Krushnadevaraya', serif",
    sizeClass: "text-[clamp(3rem,11vw,8rem)]",
    durationMs: 1400,
  },
  {
    text: "வணக்கம்",
    lang: "ta",
    fontFamily: "'Kavivanar', cursive",
    sizeClass: "text-[clamp(3rem,11vw,8rem)]",
    durationMs: 1400,
  },
  {
    text: "नमस्ते",
    lang: "hi",
    fontFamily: "'Amita', cursive",
    sizeClass: "text-[clamp(3.25rem,12vw,8.5rem)]",
    durationMs: 1500,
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

    const exitDuration = reducedMotion ? 200 : 650;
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

    const currentDuration = GREETINGS[index]?.durationMs ?? 1400;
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
      onClick={triggerExit}
      initial={{ opacity: 1, scale: 1 }}
      animate={
        isExiting
          ? reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 1.03, filter: "blur(10px)" }
          : { opacity: 1, scale: 1, filter: "blur(0px)" }
      }
      transition={
        reducedMotion
          ? { duration: 0.2, ease: "easeOut" }
          : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
      }
      className="fixed inset-0 z-[99999] bg-background text-foreground flex items-center justify-center px-6 select-none overflow-hidden"
      style={{ willChange: "transform, opacity, filter" }}
    >
      {reducedMotion ? (
        <p className="text-3xl sm:text-5xl text-center flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          {GREETINGS.map((item) => (
            <span
              key={item.lang}
              lang={item.lang}
              style={{ fontFamily: item.fontFamily, fontWeight: 400 }}
            >
              {item.text}
            </span>
          ))}
        </p>
      ) : (
        <AnimatePresence mode="wait">
          <motion.h2
            key={current.lang}
            lang={current.lang}
            style={{ fontFamily: current.fontFamily, fontWeight: 400 }}
            initial={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
            animate={{
              opacity: 1,
              scale: 1,
              filter: "blur(0px)",
              transition: {
                opacity: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                scale: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
                filter: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            exit={{
              opacity: 0,
              scale: 1.025,
              filter: "blur(8px)",
              transition: { duration: 0.28, ease: [0.4, 0, 1, 1] },
            }}
            className={`${current.sizeClass} apple-ink-reveal leading-[1.35] px-6 py-4 text-center text-foreground`}
          >
            {current.text}
          </motion.h2>
        </AnimatePresence>
      )}

      <style jsx global>{`
        .apple-ink-reveal {
          -webkit-mask-image: linear-gradient(
            90deg,
            #000 0%,
            #000 42%,
            transparent 56%
          );
          mask-image: linear-gradient(
            90deg,
            #000 0%,
            #000 42%,
            transparent 56%
          );
          -webkit-mask-size: 280% 100%;
          mask-size: 280% 100%;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
          animation: appleInkDraw 0.85s cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }

        @keyframes appleInkDraw {
          0% {
            -webkit-mask-position: 100% 0%;
            mask-position: 100% 0%;
          }
          100% {
            -webkit-mask-position: 0% 0%;
            mask-position: 0% 0%;
          }
        }
      `}</style>
    </motion.div>
  );
}
