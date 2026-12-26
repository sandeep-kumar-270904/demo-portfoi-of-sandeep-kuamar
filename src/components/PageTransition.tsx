import { motion, useReducedMotion } from "framer-motion";
import { forwardRef, type ReactNode } from "react";
import { ease, duration } from "@/lib/motion";

/**
 * Direct presence child for route transitions. popLayout removes the outgoing
 * route from document flow while the next page animates into place.
 */
const PageTransition = forwardRef<HTMLDivElement, { children: ReactNode }>(function PageTransition({ children }, ref) {
  const reduce = useReducedMotion();
  if (reduce) return <div ref={ref}>{children}</div>;
  return (
    <motion.div
      ref={ref}
      className="relative w-full"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: duration.md, ease: ease.brand }}
    >
      {children}
    </motion.div>
  );
});

export default PageTransition;

export function RouteOverlay() {
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[9997] origin-bottom bg-acid"
      initial={{ scaleY: 1 }}
      animate={{ scaleY: 0 }}
      exit={{ scaleY: 0 }}
      transition={{ duration: duration.md, ease: ease.sweep }}
    />
  );
}
