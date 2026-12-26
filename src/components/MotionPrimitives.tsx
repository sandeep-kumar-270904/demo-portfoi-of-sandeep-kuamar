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
 * Smooth editorial pop-up reveal from a disappeared state (opacity 0, y 40, scale 0.95).
 */
export function SmoothReveal({
  children,
  delay = 0,
  y = 40,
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
      initial={{ opacity: 0, y, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.82, delay, ease: ease.out }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Word-by-word masked clip reveal matching the Hero's kinetic typography.
 */
export function MaskedHeading({
  text,
  className = "",
  baseDelay = 0,
}: {
  text: string;
  className?: string;
  baseDelay?: number;
}) {
  const reduce = useReducedMotion();
  const words = (text ?? "").split(/\s+/).filter(Boolean);
  if (reduce) {
    return <span className={className}>{text}</span>;
  }
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="inline-block overflow-hidden align-bottom pr-[0.22em]">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "112%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.82,
              ease: ease.brand,
              delay: baseDelay + i * 0.065,
            }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
