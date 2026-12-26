import { useMemo, useRef, useState } from "react";
import { useExperience } from "@/hooks/useSupabase";
import { useSiteCopy } from "@/hooks/useSiteCopy";
import BrandLogo from "@/components/BrandLogo";
import type { DbExperience } from "@/data/experienceFallback";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { MaskedHeading, ParallaxLayer } from "@/components/MotionPrimitives";
import SpotlightCard from "@/components/SpotlightCard";
import OwnerEditBadge from "@/components/OwnerEditBadge";
import { SPRING_UI, ease } from "@/lib/motion";

const colorMap: Record<string, { dot: string; text: string; pill: string; bg: string }> = {
  acid: { dot: "bg-acid", text: "text-acid", pill: "border-acid/30 text-acid bg-acid/10", bg: "shadow-[0_0_20px_hsl(var(--acid)/0.6)]" },
  plasma: { dot: "bg-plasma", text: "text-plasma", pill: "border-plasma/30 text-plasma bg-plasma/10", bg: "" },
  ember: { dot: "bg-ember", text: "text-ember", pill: "border-ember/30 text-ember bg-ember/10", bg: "" },
  cyan: { dot: "bg-cyan", text: "text-cyan", pill: "border-cyan/30 text-cyan bg-cyan/10", bg: "" },
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "work", label: "Work Only" },
  { key: "education", label: "Education Only" },
] as const;

const COLOR_CYCLE = ["acid", "plasma", "ember", "cyan"];

function badgeFor(item: DbExperience): string {
  if (item.type === "education") return "EDUCATION";
  const r = item.role.toLowerCase();
  if (r.includes("freelance")) return "FREELANCE";
  if (r.includes("intern")) return "INTERNSHIP";
  if (r.includes("award") || r.includes("place") || r.includes("hackathon")) return "AWARD";
  return "WORK";
}

export default function Experience() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const { data: rows = [] } = useExperience();
  const { t } = useSiteCopy();
  const reduce = useReducedMotion();

  const items = useMemo(() => {
    const list = filter === "all" ? rows : rows.filter((i) => i.type === filter);
    return list.map((i, idx) => ({
      ...i,
      color: i.type === "education" ? "cyan" : COLOR_CYCLE[idx % COLOR_CYCLE.length],
      badge: badgeFor(i),
    }));
  }, [filter, rows]);

  // GPU-driven timeline progress synced smoothly with page scroll (no nested scroll trap, no setState flicker)
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 78%", "end 62%"],
  });
  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });

  return (
    <section id="experience" className="section-spotlight relative bg-void px-6 py-14 lg:py-24">
      <div className="mx-auto max-w-[1320px]">
        <ParallaxLayer offset={-18}>
          <div className="reveal flex items-center gap-3">
            <span className="h-px w-8 bg-acid" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">{t("experience_eyebrow")}</span>
            <OwnerEditBadge section="Experience" />
          </div>
          <h2
            className="mt-6 font-syne font-extrabold leading-[1.05]"
            style={{ fontSize: "clamp(36px, 5.5vw, 70px)", letterSpacing: "-0.04em" }}
          >
            <MaskedHeading text={t("experience_title_a")} className="text-ink" />
            <MaskedHeading text={t("experience_title_b")} className="text-stroke" baseDelay={0.06} />{" "}
            <MaskedHeading text={t("experience_title_c")} className="text-grad-acid" baseDelay={0.12} />
          </h2>
        </ParallaxLayer>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-[rgba(255,255,255,0.08)] bg-card p-1">
            {FILTERS.map((f) => {
              const isActive = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`relative rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors duration-200 ${
                    isActive ? "text-void" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={reduce ? undefined : "experience-filter-pill"}
                      transition={SPRING_UI}
                      className="pointer-events-none absolute inset-0 rounded-full bg-acid"
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </button>
              );
            })}
          </div>

          <span className="rounded-full border border-soft-2 bg-card/70 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {items.length} {items.length === 1 ? "milestone" : "milestones"}
          </span>
        </div>

        {/* Full-flow timeline synced directly with page scroll — never traps wheel or cursor */}
        <div ref={timelineRef} className="relative mt-12 space-y-10">
          {/* Timeline rail aligned dead-center through the dot column */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-[122px] top-3 w-px bg-soft-2 md:left-[252px]"
          >
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-acid via-acid/80 to-cyan/40 will-change-transform"
              style={{ scaleY: reduce ? 1 : lineScaleY }}
            />
          </div>

          {items.map((it, i) => {
            const c = colorMap[it.color] ?? colorMap.acid;
            return (
              <motion.div
                key={`${filter}-${it.id}`}
                className="grid grid-cols-[96px_28px_1fr] gap-3 md:grid-cols-[200px_40px_1fr] md:gap-8"
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: reduce ? 0 : 0.6,
                  delay: reduce ? 0 : Math.min(i, 4) * 0.07,
                  ease: ease.out,
                }}
              >
                <div className="pt-2">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {it.period}
                  </div>
                  <div
                    className={`mt-2 inline-block rounded-md border px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${c.pill}`}
                  >
                    {it.badge}
                  </div>
                </div>
                <div className="relative flex justify-center">
                  <div className={`relative z-10 mt-3 h-3 w-3 rounded-full ring-4 ring-void ${c.dot} ${c.bg}`} />
                </div>
                <SpotlightCard className="group p-6 lg:p-7">
                  <div className="flex items-start gap-4">
                    <BrandLogo src={it.company_logo_url} name={it.company} />
                    <div className="min-w-0">
                      <h3 className="font-syne text-[20px] font-bold text-ink">{it.role}</h3>
                      <div className={`mt-1 font-syne text-[14px] font-semibold ${c.text}`}>{it.company}</div>
                    </div>
                  </div>
                  {it.bullets.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {it.bullets.map((h) => (
                        <li key={h} className="flex items-start gap-2.5 text-[14px] text-ink-2">
                          <span className={`mt-2 h-1 w-1 shrink-0 rounded-full ${c.dot}`} />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
