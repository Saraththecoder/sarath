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
 * Renders React Bits' WebGL2 SpecularButton on desktop pointers (with a visible CSS border fallback)
 * and a fast, zero-WebGL native glass/accent button on mobile/touch viewports for 60fps performance.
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
  disabled,
  className = "",
  style,
  type = "button",
  onClick,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: ThemeSpecularButtonProps) {
  const colors = useThemeColors();
  const reducedMotion = usePrefersReducedMotion();
  const [isActive, setIsActive] = useState(false);
  const [useWebGLButton, setUseWebGLButton] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    const sync = () => setUseWebGLButton(mq.matches && !reducedMotion);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [reducedMotion]);

  const isAccent = variant === "accent";

  const interactionHandlers = {
    onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => {
      setIsActive(true);
      onMouseEnter?.(e);
    },
    onMouseLeave: (e: React.MouseEvent<HTMLButtonElement>) => {
      setIsActive(false);
      onMouseLeave?.(e);
    },
    onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
      setIsActive(true);
      onFocus?.(e);
    },
    onBlur: (e: React.FocusEvent<HTMLButtonElement>) => {
      setIsActive(false);
      onBlur?.(e);
    },
  };

  if (!useWebGLButton) {
    return (
      <AnimateIconContext.Provider value={{ isActive: !disabled && isActive }}>
        <button
          type={type}
          disabled={disabled}
          onClick={onClick}
          {...interactionHandlers}
          style={{ borderRadius: radius, ...style }}
          className={`relative inline-flex items-center justify-center gap-2 border transition-[transform,colors,border-color,box-shadow] duration-200 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
            isAccent
              ? "bg-accent text-accentFg border-accent hover:bg-transparent hover:text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
              : "bg-cardBg/80 text-foreground border-borderDark hover:border-accent hover:text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
          } ${className}`}
          {...rest}
        >
          {children}
        </button>
      </AnimateIconContext.Provider>
    );
  }

  return (
    <AnimateIconContext.Provider value={{ isActive: !disabled && isActive }}>
      <SpecularButton
        type={type}
        radius={radius}
        blur={blur}
        tint={tint ?? (isAccent ? colors.accent : colors.foreground)}
        tintOpacity={tintOpacity ?? (isAccent ? 0.92 : 0.06)}
        textColor={textColor ?? (isAccent ? colors.accentFg : colors.foreground)}
        lineColor={lineColor ?? (isAccent ? colors.accentFg : colors.accent)}
        baseColor={baseColor ?? (isAccent ? colors.accent : colors.borderDark)}
        disabled={disabled}
        onClick={onClick}
        className={`border ${
          isAccent ? "border-accent" : "border-borderDark"
        } ${className}`}
        style={style}
        {...interactionHandlers}
        {...rest}
      >
        {children}
      </SpecularButton>
    </AnimateIconContext.Provider>
  );
}
