"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./homepage.module.css";

interface MotionRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "up" | "fade" | "scale";
}

export function MotionReveal({
  children,
  className = "",
  delayMs = 0,
  variant = "up",
}: MotionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"ssr" | "hidden" | "visible">("ssr");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("visible");
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      setState("visible");
      return;
    }

    setState("hidden");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("visible");
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const variantClass =
    variant === "fade"
      ? styles.revealFade
      : variant === "scale"
      ? styles.revealScale
      : styles.revealUp;

  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${variantClass} ${
        state === "hidden" ? styles.revealHidden : ""
      } ${state === "visible" ? styles.revealVisible : ""} ${className}`}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
