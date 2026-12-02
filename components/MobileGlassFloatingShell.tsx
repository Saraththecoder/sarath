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
 * Wraps floating action icon buttons in React Bits' GlassSurface on mobile (< 640px)
 * and passes children straight through on larger screens.
 */
export default function MobileGlassFloatingShell({
  children,
  isActive = false,
  isDimmed = false,
  size = 52,
}: MobileGlassFloatingShellProps) {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return <>{children}</>;
  }

  return (
    <GlassSurface
      width={size}
      height={size}
      borderRadius={16}
      borderWidth={0.08}
      brightness={55}
      opacity={0.94}
      blur={12}
      displace={0.4}
      backgroundOpacity={0.14}
      saturation={1.6}
      distortionScale={-140}
      className={`mobile-glass-shell transition-opacity duration-200 ${
        isActive
          ? "ring-1 ring-accent shadow-[0_6px_22px_rgb(var(--accent-rgb)/0.35)]"
          : "shadow-[0_8px_24px_rgba(0,0,0,0.32)]"
      } ${isDimmed ? "opacity-75" : "opacity-100"}`}
    >
      {children}
    </GlassSurface>
  );
}
