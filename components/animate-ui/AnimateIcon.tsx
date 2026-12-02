"use client";

import React, { createContext, useContext, useState } from "react";
import { motion, type TargetAndTransition } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/animations";

export type IconAnimationType =
  | "nudge-tr"
  | "nudge-r"
  | "float"
  | "sound"
  | "spin"
  | "bounce"
  | "pulse";

interface AnimateIconContextValue {
  isActive: boolean;
}

export const AnimateIconContext = createContext<AnimateIconContextValue | null>(
  null
);

const ANIMATION_TARGETS: Record<IconAnimationType, TargetAndTransition> = {
  "nudge-tr": {
    x: 3,
    y: -3,
    scale: 1.08,
    transition: { type: "spring", stiffness: 460, damping: 20 },
  },
  "nudge-r": {
    x: 4,
    scale: 1.06,
    transition: { type: "spring", stiffness: 460, damping: 20 },
  },
  float: {
    y: -2.5,
    rotate: -4,
    scale: 1.06,
    transition: { type: "spring", stiffness: 380, damping: 18 },
  },
  sound: {
    scale: [1, 1.18, 0.96, 1.08],
    rotate: [0, -10, 10, -4, 0],
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
  spin: {
    rotate: 90,
    scale: 1.08,
    transition: { type: "spring", stiffness: 400, damping: 22 },
  },
  bounce: {
    y: -2,
    scale: 1.14,
    rotate: -6,
    transition: { type: "spring", stiffness: 480, damping: 18 },
  },
  pulse: {
    scale: 1.15,
    transition: { type: "spring", stiffness: 420, damping: 16 },
  },
};

const REST_TARGET: TargetAndTransition = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
  transition: { type: "spring", stiffness: 420, damping: 26 },
};

interface AnimateIconProps {
  children: React.ReactNode;
  animation?: IconAnimationType;
  animateOnHover?: boolean;
  className?: string;
}

/**
 * Wraps an icon (e.g. Lucide SVG) with spring micro-interactions.
 * Automatically responds to parent AnimatedButton / AnimatedLinkButton hover
 * via AnimateIconContext, or independently when `animateOnHover` is true.
 */
export function AnimateIcon({
  children,
  animation = "bounce",
  animateOnHover = true,
  className = "inline-flex items-center justify-center shrink-0",
}: AnimateIconProps) {
  const reducedMotion = usePrefersReducedMotion();
  const parentContext = useContext(AnimateIconContext);
  const [localHovered, setLocalHovered] = useState(false);

  const isTriggered = parentContext ? parentContext.isActive : localHovered;

  if (reducedMotion) {
    return <span className={className}>{children}</span>;
  }

  return (
    <motion.span
      className={className}
      onMouseEnter={
        !parentContext && animateOnHover ? () => setLocalHovered(true) : undefined
      }
      onMouseLeave={
        !parentContext && animateOnHover ? () => setLocalHovered(false) : undefined
      }
      animate={isTriggered ? ANIMATION_TARGETS[animation] : REST_TARGET}
      style={{ willChange: "transform" }}
    >
      {children}
    </motion.span>
  );
}
