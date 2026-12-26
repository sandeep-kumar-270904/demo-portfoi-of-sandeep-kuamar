import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Subtle scroll-linked entrance glide for sections without shrinking full-bleed backgrounds.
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

  const opacity = useTransform(smooth, [0, 0.12, 0.94, 1], [0.35, 1, 1, 0.85]);

  if (reduce) {
    return <div>{children}</div>;
  }

  return (
    <div ref={ref} className="relative">
      <motion.div style={{ opacity }}>{children}</motion.div>
    </div>
  );
}
