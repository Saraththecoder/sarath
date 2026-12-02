"use client";

import React, { useState } from "react";
import SpecularButton, { type SpecularButtonProps } from "@/components/SpecularButton";
import { AnimateIconContext } from "@/components/animate-ui";
import { useThemeColors } from "@/lib/useThemeColors";

export type SpecularVariant = "accent" | "glass";

interface ThemeSpecularButtonProps extends SpecularButtonProps {
  variant?: SpecularVariant;
}

/**
 * Wraps React Bits' SpecularButton with live portfolio theme colors and
 * AnimateIconContext so child <AnimateIcon> icons animate on button hover/focus.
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
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: ThemeSpecularButtonProps) {
  const colors = useThemeColors();
  const [isActive, setIsActive] = useState(false);

  const isAccent = variant === "accent";

  return (
    <AnimateIconContext.Provider value={{ isActive: !disabled && isActive }}>
      <SpecularButton
        radius={radius}
        blur={blur}
        tint={tint ?? (isAccent ? colors.accent : colors.foreground)}
        tintOpacity={tintOpacity ?? (isAccent ? 0.92 : 0.04)}
        textColor={textColor ?? (isAccent ? colors.accentFg : colors.foreground)}
        lineColor={lineColor ?? (isAccent ? colors.accentFg : colors.accent)}
        baseColor={baseColor ?? (isAccent ? colors.accent : colors.borderDark)}
        disabled={disabled}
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
        {...props}
      >
        {children}
      </SpecularButton>
    </AnimateIconContext.Provider>
  );
}
