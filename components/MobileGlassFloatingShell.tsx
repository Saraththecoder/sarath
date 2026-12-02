"use client";

import React, { useEffect, useState } from "react";
import GlassSurface from "@/components/GlassSurface";

/** Returns true when viewport width is below Tailwind's `sm` breakpoint (640px). */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return isMobile;
}

interface MobileGlassFloatingShellProps {
  children: React.ReactNode;
  isActive?: boolean;
  isDimmed?: boolean;
  size?: number;
}

/**
 * Wraps floating action icon buttons in React Bits' GlassSurface (hardware-accelerated
 * frosted glass mode without heavy SVG displacement filters) on mobile (< 640px).
 */
export default function MobileGlassFloatingShell({
  children,
  isActive = false,
  isDimmed = false,
  size = 48,
}: MobileGlassFloatingShellProps) {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return <>{children}</>;
  }

  return (
    <GlassSurface
      width={size}
      height={size}
      borderRadius={14}
      refraction={false}
      backgroundOpacity={0.28}
      saturation={1.5}
      className={`mobile-glass-shell bg-background/55 backdrop-blur-md border transition-opacity duration-200 ${
        isActive
          ? "border-accent shadow-[0_6px_20px_rgb(var(--accent-rgb)/0.35)]"
          : "border-foreground/25 shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
      } ${isDimmed ? "opacity-75" : "opacity-100"}`}
    >
      {children}
    </GlassSurface>
  );
}
