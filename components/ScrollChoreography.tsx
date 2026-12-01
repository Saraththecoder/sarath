"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "@studio-freight/react-lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/lib/animations";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollChoreography() {
  const reducedMotion = usePrefersReducedMotion();
  const targetSkewRef = useRef(0);
  const currentSkewRef = useRef(0);
  const skewYElsRef = useRef<HTMLElement[]>([]);
  const skewXElsRef = useRef<HTMLElement[]>([]);

  useLenis((lenis) => {
    if (reducedMotion) return;
    const velocity = (lenis as unknown as { velocity?: number })?.velocity ?? 0;
    const clamped = Math.max(-5.5, Math.min(5.5, velocity * 0.16));
    targetSkewRef.current = clamped;
  });

  useEffect(() => {
    if (reducedMotion) return;

    skewYElsRef.current = Array.from(
      document.querySelectorAll<HTMLElement>("[data-velocity-skew]")
    );
    skewXElsRef.current = Array.from(
      document.querySelectorAll<HTMLElement>("[data-velocity-skew-x]")
    );

    // Smooth velocity-skew damper loop via GSAP ticker
    const updateSkew = () => {
      targetSkewRef.current *= 0.86;
      currentSkewRef.current += (targetSkewRef.current - currentSkewRef.current) * 0.16;

      const skew = Math.abs(currentSkewRef.current) < 0.015 ? 0 : currentSkewRef.current;

      for (let i = 0; i < skewYElsRef.current.length; i++) {
        skewYElsRef.current[i].style.transform = skew === 0 ? "" : `skewY(${skew.toFixed(3)}deg)`;
      }
      for (let i = 0; i < skewXElsRef.current.length; i++) {
        skewXElsRef.current[i].style.transform =
          skew === 0 ? "" : `skewX(${(skew * 1.45).toFixed(3)}deg)`;
      }
    };

    gsap.ticker.add(updateSkew);

    // Diagonal clip-path curtain reveals for sections/blocks
    const ctx = gsap.context(() => {
      const curtains = gsap.utils.toArray<HTMLElement>("[data-curtain-reveal]");
      curtains.forEach((el) => {
        gsap.fromTo(
          el,
          {
            clipPath: "polygon(0% 12%, 100% 0%, 100% 100%, 0% 100%)",
            y: 36,
            opacity: 0.15,
          },
          {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: "power4.out",
            clearProps: "transform,clipPath",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    });

    return () => {
      gsap.ticker.remove(updateSkew);
      skewYElsRef.current.forEach((el) => {
        el.style.transform = "";
      });
      skewXElsRef.current.forEach((el) => {
        el.style.transform = "";
      });
      ctx.revert();
    };
  }, [reducedMotion]);

  return null;
}
