"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, FileText } from "lucide-react";
import { AnimateIcon } from "@/components/animate-ui";
import ThemeSpecularButton from "@/components/ThemeSpecularButton";
import BlurText from "@/components/BlurText";

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleLine1Ref = useRef<HTMLDivElement>(null);
  const titleLine2Ref = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [splashReady, setSplashReady] = useState(false);

  // Three.js Interactive 3D Wireframe Topographic Ripple
  useEffect(() => {
    if (typeof window === "undefined" || !canvasRef.current) return;

    const isSmallScreen = window.innerWidth < 768;

    let THREE: typeof import("three");
    let renderer: import("three").WebGLRenderer;
    let scene: import("three").Scene;
    let camera: import("three").PerspectiveCamera;
    let animationId: number;
    let mounted = true;

    const initThree = async () => {
      THREE = await import("three");
      if (!mounted || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 200);
      camera.position.set(0, 5.2, 13.5);
      camera.lookAt(0, -0.6, 0);

      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isSmallScreen,
        alpha: true,
      });
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmallScreen ? 1.5 : 2));

      // 3D Wireframe Terrain Plane (lighter mesh density on mobile)
      const segX = isSmallScreen ? 26 : 56;
      const segY = isSmallScreen ? 18 : 34;
      const geometry = new THREE.PlaneGeometry(36, 22, segX, segY);
      const posAttr = geometry.attributes.position;
      const vertexCount = posAttr.count;
      const baseX = new Float32Array(vertexCount);
      const baseY = new Float32Array(vertexCount);

      for (let i = 0; i < vertexCount; i++) {
        baseX[i] = posAttr.getX(i);
        baseY[i] = posAttr.getY(i);
      }

      const getAccentColor = () =>
        getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#E50914";

      const wireMaterial = new THREE.MeshBasicMaterial({
        color: getAccentColor(),
        wireframe: true,
        transparent: true,
        opacity: 0.2,
      });

      const pointsMaterial = new THREE.PointsMaterial({
        color: getAccentColor(),
        size: 0.065,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(geometry, wireMaterial);
      mesh.rotation.x = -Math.PI / 2.35;
      mesh.position.set(0, -1.1, 0);

      const points = new THREE.Points(geometry, pointsMaterial);
      points.rotation.copy(mesh.rotation);
      points.position.copy(mesh.position);

      scene.add(mesh);
      scene.add(points);

      const onThemeChange = () => {
        const nextColor = getAccentColor();
        wireMaterial.color.set(nextColor);
        pointsMaterial.color.set(nextColor);
      };
      window.addEventListener("portfolio-theme-change", onThemeChange);

      // Raycast pointer onto the tilted 3D wireframe plane
      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2(-99, -99);
      const planeNormal = new THREE.Vector3(0, 0, 1).applyEuler(mesh.rotation).normalize();
      const virtualPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(planeNormal, mesh.position);
      const intersectPt = new THREE.Vector3();
      const localHit = new THREE.Vector3();

      const targetPointer = { x: 0, y: 0, active: false };
      const smoothHit = { x: 0, y: 0, strength: 0 };
      const shockwaves: { x: number; y: number; start: number }[] = [];

      const updatePointer = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
        pointerNDC.set(nx, ny);
        targetPointer.x = nx;
        targetPointer.y = ny;
        targetPointer.active = true;
      };

      const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
      const onTouchMove = (e: TouchEvent) => {
        if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      };
      const onMouseLeave = () => {
        targetPointer.active = false;
      };
      const triggerShockwave = (clientX: number, clientY: number) => {
        updatePointer(clientX, clientY);
        raycaster.setFromCamera(pointerNDC, camera);
        if (raycaster.ray.intersectPlane(virtualPlane, intersectPt)) {
          localHit.copy(intersectPt);
          mesh.worldToLocal(localHit);
          shockwaves.push({ x: localHit.x, y: localHit.y, start: performance.now() * 0.001 });
          if (shockwaves.length > 4) shockwaves.shift();
        }
      };
      const onClick = (e: MouseEvent) => triggerShockwave(e.clientX, e.clientY);
      const onTouchStart = (e: TouchEvent) => {
        if (e.touches[0]) triggerShockwave(e.touches[0].clientX, e.touches[0].clientY);
      };

      window.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      window.addEventListener("click", onClick, { passive: true });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      canvas.addEventListener("mouseleave", onMouseLeave);

      const onResize = () => {
        if (!canvasRef.current) return;
        const newW = canvasRef.current.clientWidth;
        const newH = canvasRef.current.clientHeight;
        if (!newW || !newH) return;

        camera.aspect = newW / newH;
        camera.updateProjectionMatrix();
        renderer.setSize(newW, newH, false);
      };
      window.addEventListener("resize", onResize);

      const startTime = performance.now() * 0.001;

      const animate = () => {
        animationId = requestAnimationFrame(animate);
        const now = performance.now() * 0.001;
        const t = now - startTime;

        // Smooth camera parallax + scroll pitch
        const scrollRatio = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
        const camTargetX = targetPointer.active ? targetPointer.x * 0.9 : 0;
        const camTargetY = 5.2 + (targetPointer.active ? targetPointer.y * 0.45 : 0) - scrollRatio * 1.4;
        camera.position.x += (camTargetX - camera.position.x) * 0.05;
        camera.position.y += (camTargetY - camera.position.y) * 0.05;
        camera.lookAt(0, -0.6 - scrollRatio * 0.8, 0);

        // Raycast cursor hit onto mesh local space
        if (targetPointer.active) {
          raycaster.setFromCamera(pointerNDC, camera);
          if (raycaster.ray.intersectPlane(virtualPlane, intersectPt)) {
            localHit.copy(intersectPt);
            mesh.worldToLocal(localHit);
            smoothHit.x += (localHit.x - smoothHit.x) * 0.14;
            smoothHit.y += (localHit.y - smoothHit.y) * 0.14;
            smoothHit.strength += (1 - smoothHit.strength) * 0.12;
          }
        } else {
          smoothHit.strength += (0 - smoothHit.strength) * 0.08;
        }

        // Expire old shockwaves
        while (shockwaves.length > 0 && now - shockwaves[0].start > 2.4) {
          shockwaves.shift();
        }

        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < vertexCount; i++) {
          const vx = baseX[i];
          const vy = baseY[i];

          // Flowing topographic wave
          let z =
            Math.sin(vx * 0.34 + t * 0.9) * Math.cos(vy * 0.38 + t * 0.7) * 0.55 +
            Math.sin((vx + vy) * 0.22 - t * 0.6) * 0.25;

          // Cursor magnetic ripple
          if (smoothHit.strength > 0.01) {
            const dx = vx - smoothHit.x;
            const dy = vy - smoothHit.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 6.5) {
              const falloff = Math.exp(-dist * 0.42);
              z += Math.sin(dist * 2.4 - t * 5.5) * 0.75 * falloff * smoothHit.strength;
            }
          }

          // Click shockwaves
          for (let s = 0; s < shockwaves.length; s++) {
            const sw = shockwaves[s];
            const age = now - sw.start;
            const radius = age * 9.5;
            const dx = vx - sw.x;
            const dy = vy - sw.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const ringDist = Math.abs(dist - radius);
            if (ringDist < 2.2) {
              const env = (1 - ringDist / 2.2) * Math.max(0, 1 - age / 2.4);
              z += Math.sin((dist - radius) * 2.8) * 1.15 * env;
            }
          }

          arr[i * 3 + 2] = z;
        }

        posAttr.needsUpdate = true;
        renderer.render(scene, camera);
      };

      animate();

      return () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("click", onClick);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("portfolio-theme-change", onThemeChange);
        canvas.removeEventListener("mouseleave", onMouseLeave);
        cancelAnimationFrame(animationId);
        geometry.dispose();
        wireMaterial.dispose();
        pointsMaterial.dispose();
        renderer.dispose();
      };
    };

    let cleanupFn: (() => void) | undefined;
    initThree().then((cleanup) => {
      cleanupFn = cleanup;
    });

    return () => {
      mounted = false;
      if (cleanupFn) cleanupFn();
    };
  }, []);

  // GSAP staggered loading reveal coordinated with SplashScreen exit
  useEffect(() => {
    let hasPlayed = false;
    let fallbackTimer: number | undefined;

    const ctx = gsap.context(() => {
      gsap.set([titleLine1Ref.current, titleLine2Ref.current], { y: 150, opacity: 0 });
      gsap.set(ctaRef.current, { y: 20, opacity: 0 });
      gsap.set(scrollRef.current, { opacity: 0 });
    }, containerRef);

    const playReveal = (delaySec = 0.12) => {
      if (hasPlayed) return;
      hasPlayed = true;
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
      setSplashReady(true);

      ctx.add(() => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: delaySec });

        tl.to([titleLine1Ref.current, titleLine2Ref.current], {
          y: 0,
          opacity: 1,
          duration: 1.2,
          stagger: 0.15,
        });

        tl.to(
          ctaRef.current,
          { y: 0, opacity: 1, duration: 0.8 },
          "-=0.5"
        );

        tl.to(
          scrollRef.current,
          { opacity: 1, duration: 1.2 },
          "-=0.4"
        );
      });
    };

    const splashDone = (window as Window & { __portfolioSplashDone?: boolean }).__portfolioSplashDone;
    if (splashDone) {
      playReveal(0.05);
    } else {
      const onSplashExit = () => playReveal(0.15);
      window.addEventListener("portfolio-splash-exiting", onSplashExit, { once: true });
      fallbackTimer = window.setTimeout(() => playReveal(0.05), 6400);

      return () => {
        window.removeEventListener("portfolio-splash-exiting", onSplashExit);
        if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
        ctx.revert();
      };
    }

    return () => {
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative w-full min-h-[100dvh] flex flex-col justify-between items-start px-4 sm:px-6 md:px-16 pt-8 pb-20 sm:py-12 select-none overflow-hidden"
    >
      {/* Three.js interactive canvas in the background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0 block"
      />

      {/* Top spacing / Header spacer */}
      <div className="w-full flex flex-wrap justify-between items-center gap-2 z-10">
        <span className="mono-label tracking-[0.2em] sm:tracking-[0.25em] text-accent font-semibold">
          SARATH KUMAR BHASA
        </span>
        <span className="mono-label text-mutedGray">PORTFOLIO &copy; 2026</span>
      </div>

      {/* Hero center copy */}
      <div className="w-full flex flex-col items-start z-10 my-auto pt-14 sm:pt-20 pb-8 sm:pb-10">
        <h1
          data-velocity-skew
          className="text-huge font-syne font-extrabold tracking-tight select-none uppercase mb-6 flex flex-col leading-none will-change-transform"
        >
          <span ref={titleLine1Ref} className="text-stroke block">
            SARATH
          </span>
          <span ref={titleLine2Ref} className="text-foreground block">
            KUMAR
          </span>
        </h1>

        <div ref={subtitleRef} className="mb-10 max-w-xl min-h-[1.75rem]">
          {splashReady && (
            <BlurText
              as="p"
              trigger="load"
              text="Frontend Developer · UI/UX Designer · AI/ML Student"
              animateBy="words"
              direction="bottom"
              delay={55}
              stepDuration={0.28}
              blur={8}
              distance={18}
              className="font-mono text-base md:text-lg tracking-wide text-mutedGray uppercase"
            />
          )}
        </div>

        {/* CTAs */}
        <div ref={ctaRef} className="grid grid-cols-2 sm:flex sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
          <ThemeSpecularButton
            variant="accent"
            size="md"
            autoAnimate
            onClick={() => {
              document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="w-full sm:w-auto font-mono text-xs sm:text-sm uppercase tracking-wider font-semibold whitespace-nowrap"
            style={{ padding: "14px 24px" }}
          >
            <span>View Work</span>
            <AnimateIcon animation="nudge-tr">
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </AnimateIcon>
          </ThemeSpecularButton>
          <ThemeSpecularButton
            variant="glass"
            size="md"
            onClick={() => {
              window.open("/Sarath Kumar Bhasa.docx", "_blank", "noopener,noreferrer");
            }}
            className="w-full sm:w-auto font-mono text-xs sm:text-sm uppercase tracking-wider whitespace-nowrap"
            style={{ padding: "14px 24px" }}
          >
            <span>Download CV</span>
            <AnimateIcon animation="float">
              <FileText className="w-4 h-4 shrink-0" />
            </AnimateIcon>
          </ThemeSpecularButton>
        </div>
      </div>

      {/* Scroll indicator footer */}
      <div ref={scrollRef} className="w-full flex justify-between items-end z-10">
        <span className="mono-label text-mutedGray max-w-xs leading-relaxed hidden md:block">
          Focused on building high-performance, visually gorgeous web products.
        </span>
        
        {/* Animated scrolling indicator */}
        <a
          href="#about"
          className="flex flex-col items-center gap-3 sm:gap-4 group cursor-pointer mx-auto md:mx-0"
        >
          <span className="mono-label group-hover:text-accent transition-colors">
            Scroll down
          </span>
          <div className="w-[1px] h-10 sm:h-16 bg-borderDark relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1/2 bg-accent animate-pulse rounded-full" style={{
              animation: 'scrollIndicator 2s cubic-bezier(0.76, 0, 0.24, 1) infinite'
            }} />
          </div>
        </a>
      </div>

      {/* Custom pulse keyframe injected locally */}
      <style jsx global>{`
        @keyframes scrollIndicator {
          0% {
            transform: translateY(-100%);
          }
          50% {
            transform: translateY(100%);
          }
          100% {
            transform: translateY(200%);
          }
        }
      `}</style>
    </section>
  );
}
