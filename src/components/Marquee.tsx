import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const ROW1 = [
  "Edhubilli Sandeep Kumar",
  "Full Stack Engineer",
  "React",
  "Node.js",
  "Next.js",
  "TypeScript",
  "PostgreSQL",
  "Redis",
  "Docker",
  "AWS",
  "Available for Hire",
];

const ROW2 = [...ROW1].reverse();

function VelocityRow({
  items,
  dir,
  baseSpeed = 48,
}: {
  items: string[];
  dir: 1 | -1;
  baseSpeed?: number;
}) {
  const dup = [...items, ...items, ...items, ...items];
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const x = useMotionValue(0);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 320 });
  const velocityBoost = useTransform(smoothVelocity, [-2000, 0, 2000], [3.2, 0, 3.2]);

  useAnimationFrame((_, delta) => {
    if (reduce || pausedRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth <= 0) return;

    const boost = Math.abs(velocityBoost.get());
    const moveBy = dir * (baseSpeed * (1 + boost)) * (delta / 1000);
    let next = x.get() + moveBy;
    if (next <= -halfWidth) next += halfWidth;
    if (next >= 0) next -= halfWidth;
    x.set(next);
  });

  return (
    <div
      className="marquee-mask overflow-hidden"
      onPointerEnter={() => { pausedRef.current = true; }}
      onPointerLeave={() => { pausedRef.current = false; }}
    >
      <motion.div
        ref={trackRef}
        className="flex w-max will-change-transform"
        style={reduce ? undefined : { x }}
      >
        {dup.map((it, i) => {
          const accent = it === ROW1[0] || it === "Available for Hire";
          return (
            <span
              key={i}
              className="flex items-center gap-6 px-6 font-mono text-[11px] uppercase tracking-[0.15em] whitespace-nowrap"
            >
              <span className={accent ? "text-acid" : "text-muted-foreground"}>{it}</span>
              <span className="text-dim">◆</span>
            </span>
          );
        })}
      </motion.div>
    </div>
  );
}

export default function Marquee() {
  return (
    <section className="border-y border-soft-2 bg-surface py-5">
      <VelocityRow items={ROW1} dir={-1} baseSpeed={44} />
      <div className="h-2" />
      <VelocityRow items={ROW2} dir={1} baseSpeed={40} />
    </section>
  );
}
