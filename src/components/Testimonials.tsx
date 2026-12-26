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
import { useTestimonials } from "@/hooks/useSupabase";
import { useSiteCopy } from "@/hooks/useSiteCopy";
import { ParallaxLayer } from "@/components/MotionPrimitives";
import type { DbTestimonial } from "@/data/testimonialsFallback";

const ACCENT_BG = ["bg-grad-acid", "bg-grad-fire", "bg-grad-plasma"];

function Card({ t, idx }: { t: DbTestimonial; idx: number }) {
  const initial = t.name.charAt(0).toUpperCase();
  const bg = ACCENT_BG[idx % ACCENT_BG.length];
  const meta = [t.role, t.company].filter(Boolean).join(" · ");
  return (
    <div className="hairline-card group flex h-full w-[420px] shrink-0 flex-col rounded-2xl bg-card p-7">
      <div className="font-syne text-[52px] font-extrabold leading-none text-grad-acid">"</div>
      <p className="mt-2 italic text-[15px] leading-[1.75] text-ink-2 line-clamp-6">{t.quote}</p>
      <div className="mt-7 flex items-center gap-3">
        {t.avatar_url ? (
          <img
            src={t.avatar_url}
            alt={t.name}
            className="h-11 w-11 rounded-full object-cover"
          />
        ) : (
          <div
            className={`grid h-11 w-11 place-items-center rounded-full ${bg} font-syne text-[16px] font-extrabold text-void`}
          >
            {initial}
          </div>
        )}
        <div>
          <div className="font-syne text-[14px] font-bold text-ink">{t.name}</div>
          {meta && (
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {meta}
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 text-acid text-[12px]">★★★★★</div>
    </div>
  );
}

export default function Testimonials() {
  const { data: items = [] } = useTestimonials();
  const { t: copy } = useSiteCopy();
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const x = useMotionValue(0);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 320 });
  const velocityBoost = useTransform(smoothVelocity, [-2000, 0, 2000], [2.8, 0, 2.8]);

  useAnimationFrame((_, delta) => {
    if (reduce || pausedRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth <= 0) return;

    const boost = Math.abs(velocityBoost.get());
    const moveBy = -(38 * (1 + boost)) * (delta / 1000);
    let next = x.get() + moveBy;
    if (next <= -halfWidth) next += halfWidth;
    x.set(next);
  });

  if (items.length === 0) return null;

  // Duplicate the list to enable seamless marquee scrolling.
  const loop = [...items, ...items, ...items, ...items];

  return (
    <section id="testimonials" className="section-spotlight relative overflow-hidden bg-base px-6 py-14 lg:py-24">
      <div className="mx-auto max-w-[1320px]">
        <ParallaxLayer offset={-20}>
          <div className="reveal flex items-center gap-3">
            <span className="h-px w-8 bg-acid" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">
              {copy("testimonials_eyebrow")}
            </span>
          </div>
          <h2
            className="reveal mt-6 font-syne font-extrabold leading-[1.05]"
            style={{ fontSize: "clamp(36px, 5.5vw, 70px)", letterSpacing: "-0.04em" }}
          >
            <span className="text-ink">{copy("testimonials_title_a")}</span>
            <span className="text-grad-acid">{copy("testimonials_title_b")}</span>
          </h2>
        </ParallaxLayer>
      </div>

      {/* Scroll-velocity marquee track — pauses on hover */}
      <ParallaxLayer offset={18}>
        <div
          className="reveal mt-14 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]"
          aria-label="Client testimonials"
          onPointerEnter={() => { pausedRef.current = true; }}
          onPointerLeave={() => { pausedRef.current = false; }}
        >
          <motion.div
            ref={trackRef}
            style={reduce ? undefined : { x }}
            className="flex w-max gap-6 px-6 will-change-transform"
          >
            {loop.map((t, i) => (
              <Card key={`${t.id}-${i}`} t={t} idx={i} />
            ))}
          </motion.div>
        </div>
      </ParallaxLayer>
    </section>
  );
}
