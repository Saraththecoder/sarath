"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/animations";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, .project-card, .skills-card';

export default function CustomCursor() {
  const hLineRef = useRef<HTMLDivElement>(null);
  const vLineRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const coordTextRef = useRef<HTMLSpanElement>(null);

  const reducedMotion = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  const mousePos = useRef({ x: -200, y: -200 });
  const smoothPos = useRef({ x: -200, y: -200 });
  const isVisibleRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)");
    if (!mediaQuery.matches || reducedMotion) {
      return;
    }

    document.documentElement.classList.add("custom-cursor-active");

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        smoothPos.current.x = e.clientX;
        smoothPos.current.y = e.clientY;
        setIsVisible(true);
      }
    };

    const onMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
      setIsHovered(false);
    };

    const onPointerOver = (e: PointerEvent) => {
      const hit = !!(e.target as Element | null)?.closest(INTERACTIVE_SELECTOR);
      setIsHovered(hit);
    };

    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    const render = () => {
      if (isVisibleRef.current) {
        const mx = mousePos.current.x;
        const my = mousePos.current.y;

        smoothPos.current.x += (mx - smoothPos.current.x) * 0.24;
        smoothPos.current.y += (my - smoothPos.current.y) * 0.24;

        const sx = smoothPos.current.x;
        const sy = smoothPos.current.y;

        if (hLineRef.current) {
          hLineRef.current.style.transform = `translate3d(0, ${my}px, 0)`;
        }
        if (vLineRef.current) {
          vLineRef.current.style.transform = `translate3d(${mx}px, 0, 0)`;
        }
        if (reticleRef.current) {
          reticleRef.current.style.transform = `translate3d(calc(${sx}px - 50%), calc(${sy}px - 50%), 0)`;
        }
        if (hudRef.current) {
          hudRef.current.style.transform = `translate3d(${sx + 16}px, ${sy + 14}px, 0)`;
        }
        if (coordTextRef.current) {
          const xStr = String(Math.max(0, Math.round(mx))).padStart(4, "0");
          const yStr = String(Math.max(0, Math.round(my))).padStart(4, "0");
          coordTextRef.current.textContent = `X:${xStr} Y:${yStr}`;
        }
      }

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("pointerover", onPointerOver);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-[99990] mix-blend-difference transition-opacity duration-200 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Full-viewport hairline crosshair axes */}
      <div
        ref={hLineRef}
        className="fixed top-0 left-0 w-full h-[1px] bg-white/15 will-change-transform"
      />
      <div
        ref={vLineRef}
        className="fixed top-0 left-0 h-full w-[1px] bg-white/15 will-change-transform"
      />

      {/* Precision difference reticle */}
      <div
        ref={reticleRef}
        className="fixed top-0 left-0 will-change-transform flex items-center justify-center"
      >
        <div
          className={`relative border border-white transition-all duration-150 ease-out flex items-center justify-center ${
            isClicking
              ? "w-4 h-4 scale-75"
              : isHovered
              ? "w-8 h-8 rotate-45 bg-white/15"
              : "w-5 h-5"
          }`}
        >
          <span className="w-1 h-1 bg-white block" />
        </div>
      </div>

      {/* Live X/Y telemetry coordinates */}
      <div
        ref={hudRef}
        className="fixed top-0 left-0 will-change-transform flex items-center gap-1.5"
      >
        <span
          ref={coordTextRef}
          className="font-mono text-[9px] tracking-widest text-white/85 uppercase tabular-nums whitespace-nowrap"
        >
          X:0000 Y:0000
        </span>
      </div>
    </div>
  );
}
