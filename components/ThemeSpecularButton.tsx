"use client";

import React, { useEffect, useState } from "react";
import SpecularButton, { type SpecularButtonProps } from "@/components/SpecularButton";
import { AnimateIconContext } from "@/components/animate-ui";
import { useThemeColors } from "@/lib/useThemeColors";
import { usePrefersReducedMotion } from "@/lib/animations";

export type SpecularVariant = "accent" | "glass";

interface ThemeSpecularButtonProps extends SpecularButtonProps {
  variant?: SpecularVariant;
}

/**
 * Wraps React Bits' WebGL2 SpecularButton with live portfolio theme colors,
 * guaranteed border contrast fallback, touch auto-animation, and AnimateIconContext.
 */
export default function ThemeSpecularButton({
  variant = "glass",
  children,
  radius = 0,
  tint,
  tintOpacity,
  textColor,
  lineColor,
  baseColor,
  blur = 8,
  autoAnimate = false,
  idleIntensity,
  disabled,
  className = "",
  style,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: ThemeSpecularButtonProps) {
  const colors = useThemeColors();
  const reducedMotion = usePrefersReducedMotion();
  const [isActive, setIsActive] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () => setIsTouch(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const isAccent = variant === "accent";
  const borderColor = isAccent ? colors.accent : colors.borderDark;

  return (
    <AnimateIconContext.Provider value={{ isActive: !disabled && isActive }}>
      <SpecularButton
        radius={radius}
        blur={isTouch ? 4 : blur}
        tint={tint ?? (isAccent ? colors.accent : colors.foreground)}
        tintOpacity={tintOpacity ?? (isAccent ? 0.92 : 0.06)}
        textColor={textColor ?? (isAccent ? colors.accentFg : colors.foreground)}
        lineColor={lineColor ?? (isAccent ? colors.accentFg : colors.accent)}
        baseColor={baseColor ?? (isAccent ? colors.accent : colors.borderDark)}
        autoAnimate={!reducedMotion && (autoAnimate || (isTouch && isAccent))}
        idleIntensity={idleIntensity ?? (isTouch ? 0.65 : 0.4)}
        disabled={disabled}
        className={className}
        style={
          {
            "--sb-border": borderColor,
            ...style,
          } as React.CSSProperties
        }
        onMouseEnter={(e) => {
          setIsActive(true);
          onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          setIsActive(false);
          onMouseLeave?.(e);
        }}
        onFocus={(e) => {
          setIsActive(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsActive(false);
          onBlur?.(e);
        }}
        {...rest}
      >
        {children}
      </SpecularButton>
    </AnimateIconContext.Provider>
  );
}
