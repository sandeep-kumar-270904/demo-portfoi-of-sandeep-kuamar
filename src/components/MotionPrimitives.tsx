import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ease, useIsTouchOrSmall } from "@/lib/motion";

/**
 * Scroll-linked multi-speed parallax layer.
 * Uses silky spring smoothing on transform-only Y travel so sections have
 * genuine foreground/midground/background depth without layout shifts.
 */
export function ParallaxLayer({
  children,
  offset = 54,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const isTouch = useIsTouchOrSmall();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 22,
    mass: 0.5,
  });
  const y = useTransform(smooth, [0, 1], [offset, -offset]);

  if (reduce || isTouch) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Smooth editorial pop-up reveal from a disappeared state (opacity 0, y 48, scale 0.93).
 */
export function SmoothReveal({
  children,
  delay = 0,
  y = 48,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.93 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.88, delay, ease: ease.out }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
