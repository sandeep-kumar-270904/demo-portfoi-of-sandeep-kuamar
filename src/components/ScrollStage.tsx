import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Scroll-linked entrance glide for sections keeping full-bleed backgrounds crisp.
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

  const opacity = useTransform(smooth, [0, 0.06, 0.96, 1], [0.85, 1, 1, 0.95]);

  if (reduce) {
    return <div>{children}</div>;
  }

  return (
    <div ref={ref} className="relative">
      <motion.div style={{ opacity }}>{children}</motion.div>
    </div>
  );
}
