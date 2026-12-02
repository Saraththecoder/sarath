"use client";

import React, { forwardRef, useState } from "react";
import { AnimatePresence, motion, type HTMLMotionProps } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/animations";
import { AnimateIconContext } from "./AnimateIcon";

const BURST_ANGLES = [0, 60, 120, 180, 240, 300];

const BUTTON_SPRING = {
  type: "spring" as const,
  stiffness: 500,
  damping: 28,
  mass: 0.7,
};

function ParticleBurst({ burstKey }: { burstKey: number }) {
  return (
    <AnimatePresence>
      {burstKey > 0 && (
        <span
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible flex items-center justify-center"
        >
          {BURST_ANGLES.map((angleDeg) => {
            const rad = (angleDeg * Math.PI) / 180;
            const dx = Math.cos(rad) * 26;
            const dy = Math.sin(rad) * 26;
            return (
              <motion.span
                key={angleDeg}
                initial={{ opacity: 0.95, scale: 1, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: 0.2, x: dx, y: dy }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="absolute w-1.5 h-1.5 bg-accent rounded-full"
              />
            );
          })}
        </span>
      )}
    </AnimatePresence>
  );
}

interface AnimatedButtonProps extends HTMLMotionProps<"button"> {
  children: React.ReactNode;
  withBurst?: boolean;
  hoverLift?: boolean;
}

/**
 * Tactile spring-animated button that drives child <AnimateIcon> instances
 * on hover/focus and optionally emits a subtle accent particle burst on click.
 */
export const AnimatedButton = forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  function AnimatedButton(
    {
      children,
      withBurst = false,
      hoverLift = false,
      disabled,
      onClick,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) {
    const reducedMotion = usePrefersReducedMotion();
    const [isActive, setIsActive] = useState(false);
    const [burstKey, setBurstKey] = useState(0);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (withBurst && !reducedMotion && !disabled) {
        setBurstKey((k) => k + 1);
      }
      onClick?.(e);
    };

    return (
      <AnimateIconContext.Provider value={{ isActive: !disabled && isActive }}>
        <motion.button
          ref={ref}
          disabled={disabled}
          onClick={handleClick}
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
          whileHover={
            !reducedMotion && !disabled && hoverLift ? { y: -2 } : undefined
          }
          whileTap={!reducedMotion && !disabled ? { scale: 0.96 } : undefined}
          transition={BUTTON_SPRING}
          {...props}
        >
          {children}
          {withBurst && !reducedMotion && <ParticleBurst burstKey={burstKey} />}
        </motion.button>
      </AnimateIconContext.Provider>
    );
  }
);

interface AnimatedLinkButtonProps extends HTMLMotionProps<"a"> {
  children: React.ReactNode;
  hoverLift?: boolean;
}

/**
 * Tactile spring-animated anchor CTA that drives child <AnimateIcon> instances on hover.
 */
export const AnimatedLinkButton = forwardRef<
  HTMLAnchorElement,
  AnimatedLinkButtonProps
>(function AnimatedLinkButton(
  {
    children,
    hoverLift = true,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref
) {
  const reducedMotion = usePrefersReducedMotion();
  const [isActive, setIsActive] = useState(false);

  return (
    <AnimateIconContext.Provider value={{ isActive }}>
      <motion.a
        ref={ref}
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
        whileHover={!reducedMotion && hoverLift ? { y: -2 } : undefined}
        whileTap={!reducedMotion ? { scale: 0.97 } : undefined}
        transition={BUTTON_SPRING}
        {...props}
      >
        {children}
      </motion.a>
    </AnimateIconContext.Provider>
  );
});
