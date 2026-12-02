"use client";

import React, { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/animations";

interface MobileElectricBorderProps {
  children: React.ReactNode;
  color?: string;
  borderRadius?: number;
  isActive?: boolean;
  className?: string;
}

/**
 * Lightweight 2D-canvas electric border for mobile/tablet viewports.
 * Renders animated crackling current and glow around the perimeter without
 * allocating extra WebGL2 contexts or triggering mobile GPU stalls.
 */
export default function MobileElectricBorder({
  children,
  color = "#E50914",
  borderRadius = 12,
  isActive = false,
  className = "",
}: MobileElectricBorderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pad = 16;
    let raf = 0;
    let visible = false;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let phase = Math.random() * 100;
    let lastDraw = 0;

    const resize = () => {
      width = Math.max(1, container.offsetWidth);
      height = Math.max(1, container.offsetHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round((width + pad * 2) * dpr);
      canvas.height = Math.round((height + pad * 2) * dpr);
    };

    const pointOnRoundedRect = (tNorm: number, w: number, h: number, r: number): [number, number, number, number] => {
      const rr = Math.min(r, w / 2, h / 2);
      const straightX = Math.max(0, w - rr * 2);
      const straightY = Math.max(0, h - rr * 2);
      const arc = (Math.PI / 2) * rr;
      const perimeter = 2 * (straightX + straightY) + 4 * arc;
      let d = ((tNorm % 1) + 1) % 1 * perimeter;

      // Top edge
      if (d <= straightX) return [rr + d, 0, 0, -1];
      d -= straightX;
      // Top-right corner
      if (d <= arc) {
        const a = -Math.PI / 2 + (d / Math.max(arc, 0.001)) * (Math.PI / 2);
        return [w - rr + Math.cos(a) * rr, rr + Math.sin(a) * rr, Math.cos(a), Math.sin(a)];
      }
      d -= arc;
      // Right edge
      if (d <= straightY) return [w, rr + d, 1, 0];
      d -= straightY;
      // Bottom-right corner
      if (d <= arc) {
        const a = (d / Math.max(arc, 0.001)) * (Math.PI / 2);
        return [w - rr + Math.cos(a) * rr, h - rr + Math.sin(a) * rr, Math.cos(a), Math.sin(a)];
      }
      d -= arc;
      // Bottom edge
      if (d <= straightX) return [w - rr - d, h, 0, 1];
      d -= straightX;
      // Bottom-left corner
      if (d <= arc) {
        const a = Math.PI / 2 + (d / Math.max(arc, 0.001)) * (Math.PI / 2);
        return [rr + Math.cos(a) * rr, h - rr + Math.sin(a) * rr, Math.cos(a), Math.sin(a)];
      }
      d -= arc;
      // Left edge
      if (d <= straightY) return [0, h - rr - d, -1, 0];
      d -= straightY;
      // Top-left corner
      const a = Math.PI + (d / Math.max(arc, 0.001)) * (Math.PI / 2);
      return [rr + Math.cos(a) * rr, rr + Math.sin(a) * rr, Math.cos(a), Math.sin(a)];
    };

    const drawFrame = (now: number) => {
      raf = 0;
      if (!visible) return;

      // Cap at ~30fps on mobile for ultra-low battery & smooth scrolling
      if (now - lastDraw < 32 && !reducedMotion) {
        raf = requestAnimationFrame(drawFrame);
        return;
      }
      const dt = lastDraw ? Math.min(0.05, (now - lastDraw) / 1000) : 0.032;
      lastDraw = now;
      phase += dt * (isActive ? 7.5 : 5.2);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width + pad * 2, height + pad * 2);

      const segments = 84;
      const amp = reducedMotion ? 0 : isActive ? 4.2 : 3.0;

      const drawStrand = (seedOffset: number, lineWidth: number, strokeStyle: string, alpha: number) => {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          const [px, py, nx, ny] = pointOnRoundedRect(u, width, height, borderRadius);
          const wave =
            Math.sin(u * Math.PI * 18 + phase + seedOffset) * 0.55 +
            Math.sin(u * Math.PI * 34 - phase * 1.6 + seedOffset * 2.1) * 0.45;
          const jitter = wave * amp;
          const x = pad + px + nx * jitter;
          const y = pad + py + ny * jitter;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.globalAlpha = alpha;
        ctx.lineJoin = "round";
        ctx.stroke();
        ctx.restore();
      };

      // Outer colored aura + mid electric strand + crisp hot core
      drawStrand(0, 5.5, color, isActive ? 0.24 : 0.16);
      drawStrand(0, 2.0, color, isActive ? 0.85 : 0.65);
      drawStrand(3.7, 1.1, "#ffffff", isActive ? 0.72 : 0.48);

      if (!reducedMotion && visible) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const wake = () => {
      if (!raf && visible && document.visibilityState !== "hidden") {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion && visible) drawFrame(performance.now());
      else wake();
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) {
          if (reducedMotion) drawFrame(performance.now());
          else wake();
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVis = () => {
      if (document.visibilityState === "hidden" && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        wake();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    resize();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [color, borderRadius, isActive, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      style={{ borderRadius }}
    >
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 z-10 block"
        style={{ width: "calc(100% + 32px)", height: "calc(100% + 32px)" }}
      />
    </div>
  );
}
