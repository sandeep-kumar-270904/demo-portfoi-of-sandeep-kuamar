import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Scroll-linked Lusion-style stage wrapper for homepage sections.
 * Smoothly scales, lifts, and fades sections as they glide into and out of the viewport.
 */
export default function ScrollStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  });

  const opacity = useTransform(smooth, [0, 0.16, 0.92, 1], [0.18, 1, 1, 0.72]);
  const scale = useTransform(smooth, [0, 0.18, 0.9, 1], [0.955, 1, 1, 0.985]);
  const y = useTransform(smooth, [0, 0.18, 0.9, 1], [42, 0, 0, -20]);

  if (reduce) {
    return <div>{children}</div>;
  }

  return (
    <div ref={ref} className="relative">
      <motion.div style={{ opacity, scale, y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
