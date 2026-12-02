import type { CSSProperties, HTMLAttributes } from "react";
import type { TargetAndTransition } from "framer-motion";

export interface BlurTextProps
  extends Omit<HTMLAttributes<HTMLElement>, "color"> {
  text: string;
  as?: "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span" | "div";
  delay?: number;
  className?: string;
  style?: CSSProperties;
  animateBy?: "words" | "chars";
  direction?: "top" | "bottom" | "left" | "right";
  threshold?: number;
  rootMargin?: string;
  animationFrom?: TargetAndTransition;
  animationTo?: TargetAndTransition[];
  easing?: number[] | string;
  onAnimationComplete?: () => void;
  stepDuration?: number;
  blur?: number;
  distance?: number;
  effect?: "blur" | "zoom" | "tilt" | "focus" | "drift";
  staggerFrom?: "start" | "end" | "center" | "random";
  trigger?: "view" | "load" | "hover" | "click";
  loop?: boolean;
  loopDelay?: number;
  color?: string;
  fromColor?: string;
  focusOnHover?: boolean;
}

declare const BlurText: React.ComponentType<BlurTextProps>;
export default BlurText;
