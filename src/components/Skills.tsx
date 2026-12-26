import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSkills } from "@/hooks/useSupabase";
import { useSiteCopy } from "@/hooks/useSiteCopy";
import type { DbSkill } from "@/data/skillsFallback";
import { MaskedHeading, ParallaxLayer } from "@/components/MotionPrimitives";
import SpotlightCard from "@/components/SpotlightCard";
import OwnerEditBadge from "@/components/OwnerEditBadge";
import { SPRING_UI, ease } from "@/lib/motion";

type Tab = { key: string; label: string; icon: string };

const TAB_DEFS: Tab[] = [
  { key: "Frontend", label: "Frontend", icon: "⚛" },
  { key: "Backend", label: "Backend", icon: "⚙️" },
  { key: "Database", label: "Database", icon: "🗄️" },
  { key: "DevOps", label: "DevOps", icon: "🚀" },
  { key: "Tools", label: "Tools", icon: "🛠" },
];

function tagFor(level: number | null): "EXPERT" | "ADVANCED" | "INTERMEDIATE" {
  const l = level ?? 0;
  if (l >= 88) return "EXPERT";
  if (l >= 75) return "ADVANCED";
  return "INTERMEDIATE";
}

function SkillBar({ s, idx, reduce }: { s: DbSkill; idx: number; reduce: boolean | null }) {
  const tag = tagFor(s.level);
  const level = s.level ?? 0;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reduce ? { duration: 0 } : { ...SPRING_UI, delay: idx * 0.07 }}
    >
      <SpotlightCard className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-soft-2 bg-surface text-base">
              {s.icon ?? "•"}
            </div>
            <span className="font-syne text-[15px] font-bold text-ink truncate">{s.name}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`font-mono text-[9px] uppercase tracking-widest ${
                tag === "EXPERT" ? "text-acid" : tag === "ADVANCED" ? "text-cyan" : "text-muted-foreground"
              }`}
            >
              {tag}
            </span>
            <span className="font-mono text-[11px] text-ink-2">{level}%</span>
          </div>
        </div>
        <div className="group/bar relative mt-4 h-1.5 w-full overflow-hidden rounded-full bg-void">
          <motion.div
            initial={reduce ? { scaleX: 1 } : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={reduce ? { duration: 0 } : { duration: 0.9, delay: idx * 0.06, ease: ease.out }}
            className="relative h-full origin-left rounded-full bg-acid transition-shadow duration-300 group-hover/bar:shadow-[0_0_14px_hsl(var(--acid)/0.7)]"
            style={{
              width: `${level}%`,
              boxShadow: "0 0 12px hsl(var(--acid)/0.5)",
            }}
          >
            <span className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.35)_50%,transparent_100%)] bg-[length:200%_100%]" />
          </motion.div>
        </div>
      </SpotlightCard>
    </motion.div>
  );
}

export default function Skills() {
  const [active, setActive] = useState(0);
  const { data: rows = [] } = useSkills();
  const { t: copy } = useSiteCopy();
  const reduce = useReducedMotion();

  // Build per-category groups using TAB_DEFS order, only showing tabs that have data.
  const tabs = useMemo(() => {
    return TAB_DEFS.map((t) => ({
      ...t,
      skills: rows.filter((r) => r.category === t.key),
    })).filter((t) => t.skills.length > 0);
  }, [rows]);

  if (tabs.length === 0) return null;
  const safeIdx = Math.min(active, tabs.length - 1);
  const tab = tabs[safeIdx];

  return (
    <section id="skills" className="section-spotlight relative bg-base px-6 py-14 lg:py-24">
      <div className="mx-auto max-w-[1320px]">
        <ParallaxLayer offset={-20}>
          <div className="reveal flex items-center gap-3">
            <span className="h-px w-8 bg-acid" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">{copy("skills_eyebrow")}</span>
            <OwnerEditBadge section="Skills" />
          </div>
          <h2
            className="mt-6 font-syne font-extrabold leading-[1.05]"
            style={{ fontSize: "clamp(36px, 5.5vw, 70px)", letterSpacing: "-0.04em" }}
          >
            <MaskedHeading text={copy("skills_title_a")} className="text-ink" />
            <MaskedHeading text={copy("skills_title_b")} className="text-grad-acid" baseDelay={0.08} />
          </h2>
        </ParallaxLayer>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
          <ParallaxLayer offset={-18} className="lg:sticky lg:top-24 self-start">
          <ul className="reveal flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {tabs.map((t, i) => {
              const a = i === safeIdx;
              return (
                <li key={t.key} className="relative">
                  <button
                    onClick={() => setActive(i)}
                    className={`relative flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left font-syne text-[15px] font-semibold transition-colors duration-200 ${
                      a
                        ? "text-acid"
                        : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {a && (
                      <motion.span
                        layoutId={reduce ? undefined : "skills-active-tab"}
                        transition={SPRING_UI}
                        className="pointer-events-none absolute inset-0 rounded-lg border border-acid/40 bg-acid/10"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2.5">
                      <span>{t.icon}</span>
                      <span>{t.label}</span>
                    </span>
                    <span className="relative z-10 rounded-md bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {t.skills.length}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          </ParallaxLayer>

          <ParallaxLayer offset={24}>
          <div className="reveal">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab.key}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={reduce ? { duration: 0 } : { duration: 0.25, ease: ease.out }}
              >
                <h3 className="font-syne text-[24px] font-bold text-ink">{tab.label} Stack</h3>
                <p className="mt-1 text-[14px] text-muted-foreground">
                  {tab.skills.length} technologies · production-ready
                </p>
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {tab.skills.map((s, idx) => (
                    <SkillBar key={s.id} s={s} idx={idx} reduce={reduce} />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          </ParallaxLayer>
        </div>
      </div>
    </section>
  );
}
