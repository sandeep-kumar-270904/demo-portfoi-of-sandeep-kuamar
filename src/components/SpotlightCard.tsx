import { useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SPRING_UI } from "@/lib/motion";

/**
 * Linear / Vercel-style interactive spotlight card.
 * Tracks pointer position cleanly via CSS variables (--sx, --sy) with
 * GPU-accelerated spring lift and hairline border glow.
 */
export default function SpotlightCard({
  children,
  className = "",
  interactive = true,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${e.clientX - r.left}px`);
    el.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      whileHover={reduce || !interactive ? undefined : { y: -4, transition: SPRING_UI }}
      whileTap={reduce || !interactive ? undefined : { scale: 0.98, transition: { duration: 0.12 } }}
      className={`spotlight-card relative overflow-hidden rounded-2xl border border-[rgba(255,255,255,0.09)] bg-card/85 backdrop-blur-md transition-colors duration-300 hover:border-acid/40 ${className}`}
    >
      {children}
    </motion.div>
  );
}
