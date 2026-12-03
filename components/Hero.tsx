"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, FileText } from "lucide-react";
import { AnimateIcon } from "@/components/animate-ui";
import ThemeSpecularButton from "@/components/ThemeSpecularButton";
import BlurText from "@/components/BlurText";
import Waves from "@/components/Waves";
import { useThemeColors } from "@/lib/useThemeColors";

export default function Hero() {
  const colors = useThemeColors();
  const containerRef = useRef<HTMLDivElement>(null);
  const titleLine1Ref = useRef<HTMLDivElement>(null);
  const titleLine2Ref = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [splashReady, setSplashReady] = useState(false);

  // GSAP staggered loading reveal coordinated with SplashScreen exit
  useEffect(() => {
    let hasPlayed = false;
    let fallbackTimer: number | undefined;

    const ctx = gsap.context(() => {
      gsap.set([titleLine1Ref.current, titleLine2Ref.current], { y: 150, opacity: 0 });
      gsap.set(ctaRef.current, { y: 20, opacity: 0 });
      gsap.set(scrollRef.current, { opacity: 0 });
    }, containerRef);

    const playReveal = (delaySec = 0.12) => {
      if (hasPlayed) return;
      hasPlayed = true;
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
      setSplashReady(true);

      ctx.add(() => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: delaySec });

        tl.to([titleLine1Ref.current, titleLine2Ref.current], {
          y: 0,
          opacity: 1,
          duration: 1.2,
          stagger: 0.15,
        });

        tl.to(
          ctaRef.current,
          { y: 0, opacity: 1, duration: 0.8 },
          "-=0.5"
        );

        tl.to(
          scrollRef.current,
          { opacity: 1, duration: 1.2 },
          "-=0.4"
        );
      });
    };

    const splashDone = (window as Window & { __portfolioSplashDone?: boolean }).__portfolioSplashDone;
    if (splashDone) {
      playReveal(0.05);
    } else {
      const onSplashExit = () => playReveal(0.15);
      window.addEventListener("portfolio-splash-exiting", onSplashExit, { once: true });
      fallbackTimer = window.setTimeout(() => playReveal(0.05), 6400);

      return () => {
        window.removeEventListener("portfolio-splash-exiting", onSplashExit);
        if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
        ctx.revert();
      };
    }

    return () => {
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative w-full min-h-[100dvh] flex flex-col justify-between items-start px-4 sm:px-6 md:px-16 pt-8 pb-20 sm:py-12 select-none overflow-hidden"
    >
      {/* React Bits interactive Waves background */}
      <Waves
        lineColor={colors.mutedGray}
        accentColor={colors.accent}
        backgroundColor="transparent"
        spacing={14}
        lineWidth={1.1}
        rotation={-12}
        amplitude={30}
        twist={0.85}
        speed={0.75}
        fade={0.35}
        opacity={colors.isLight ? 0.3 : 0.38}
        lightMode={colors.isLight}
        mouseInteraction
        clickRipple
        className="pointer-events-none z-0"
      />

      {/* Top spacing / Header spacer */}
      <div className="w-full flex flex-wrap justify-between items-center gap-2 z-10">
        <span className="mono-label tracking-[0.2em] sm:tracking-[0.25em] text-accent font-semibold">
          SARATH KUMAR BHASA
        </span>
        <span className="mono-label text-mutedGray">PORTFOLIO &copy; 2026</span>
      </div>

      {/* Hero center copy */}
      <div className="w-full flex flex-col items-start z-10 my-auto pt-14 sm:pt-20 pb-8 sm:pb-10">
        <h1
          data-velocity-skew
          className="text-huge font-syne font-extrabold tracking-tight select-none uppercase mb-6 flex flex-col leading-none will-change-transform"
        >
          <span ref={titleLine1Ref} className="text-stroke block">
            SARATH
          </span>
          <span ref={titleLine2Ref} className="text-foreground block">
            KUMAR
          </span>
        </h1>

        <div ref={subtitleRef} className="mb-10 max-w-xl min-h-[1.75rem]">
          {splashReady && (
            <BlurText
              as="p"
              trigger="load"
              text="Frontend Developer · UI/UX Designer · AI/ML Student"
              animateBy="words"
              direction="bottom"
              delay={55}
              stepDuration={0.28}
              blur={8}
              distance={18}
              className="font-mono text-base md:text-lg tracking-wide text-mutedGray uppercase"
            />
          )}
        </div>

        {/* CTAs */}
        <div ref={ctaRef} className="grid grid-cols-2 sm:flex sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
          <ThemeSpecularButton
            variant="accent"
            size="md"
            autoAnimate
            onClick={() => {
              document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="w-full sm:w-auto px-3 sm:px-7 py-3.5 font-mono text-xs sm:text-sm uppercase tracking-wider font-semibold whitespace-nowrap"
          >
            <span>View Work</span>
            <AnimateIcon animation="nudge-tr">
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </AnimateIcon>
          </ThemeSpecularButton>
          <ThemeSpecularButton
            variant="glass"
            size="md"
            onClick={() => {
              window.open("/Sarath Kumar Bhasa.docx", "_blank", "noopener,noreferrer");
            }}
            className="w-full sm:w-auto px-3 sm:px-7 py-3.5 font-mono text-xs sm:text-sm uppercase tracking-wider whitespace-nowrap"
          >
            <span>Download CV</span>
            <AnimateIcon animation="float">
              <FileText className="w-4 h-4 shrink-0" />
            </AnimateIcon>
          </ThemeSpecularButton>
        </div>
      </div>

      {/* Scroll indicator footer */}
      <div ref={scrollRef} className="w-full flex justify-between items-end z-10">
        <span className="mono-label text-mutedGray max-w-xs leading-relaxed hidden md:block">
          Focused on building high-performance, visually gorgeous web products.
        </span>

        {/* Animated scrolling indicator */}
        <a
          href="#about"
          className="flex flex-col items-center gap-3 sm:gap-4 group cursor-pointer mx-auto md:mx-0"
        >
          <span className="mono-label group-hover:text-accent transition-colors">
            Scroll down
          </span>
          <div className="w-[1px] h-10 sm:h-16 bg-borderDark relative overflow-hidden">
            <div
              className="absolute top-0 left-0 w-full h-1/2 bg-accent animate-pulse rounded-full"
              style={{
                animation: "scrollIndicator 2s cubic-bezier(0.76, 0, 0.24, 1) infinite",
              }}
            />
          </div>
        </a>
      </div>

      {/* Custom pulse keyframe injected locally */}
      <style jsx global>{`
        @keyframes scrollIndicator {
          0% {
            transform: translateY(-100%);
          }
          50% {
            transform: translateY(100%);
          }
          100% {
            transform: translateY(200%);
          }
        }
      `}</style>
    </section>
  );
}
