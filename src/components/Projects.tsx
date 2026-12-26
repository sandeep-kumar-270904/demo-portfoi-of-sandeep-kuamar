import { Suspense, lazy, useMemo, useState } from "react";
import TiltCard from "@/components/TiltCard";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useProjects } from "@/hooks/useSupabase";
import { useSiteCopy } from "@/hooks/useSiteCopy";
import type { DbProject } from "@/data/projectsFallback";
import { getProjectVisual, is3DWorldProject } from "@/data/projectVisuals";
import type { Project, ProjectCategory } from "@/data/projects";
import { useScrollParallax } from "@/hooks/useScrollParallax";
import { MaskedHeading, ParallaxLayer } from "@/components/MotionPrimitives";
import OwnerEditBadge from "@/components/OwnerEditBadge";
import { SPRING_UI, ease } from "@/lib/motion";

const ProjectWorld3D = lazy(() => import("@/components/ProjectWorld3D"));

// Media layer with scroll-linked parallax; scaled up so the drift never shows edges.
function ParallaxMedia({ children }: { children: React.ReactNode }) {
  const { ref, y } = useScrollParallax<HTMLDivElement>(42);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-[-8%] will-change-transform" style={{ y }}>
        {children}
      </motion.div>
    </div>
  );
}

const CATEGORIES: ("All" | string)[] = ["All", "SaaS", "E-Commerce", "Dev Tools", "DevOps"];

// Adapt a DB row into the Project shape that ProjectModal expects.
function toProject(p: DbProject, idx: number): Project {
  const slug = (p.tags?.[0] ?? p.title.toLowerCase().replace(/\s+/g, "-")) as string;
  const visual = p.image_url ? (
    <img src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
  ) : is3DWorldProject(slug) ? (
    <Suspense fallback={getProjectVisual(slug)}>
      <ProjectWorld3D slug={slug} />
    </Suspense>
  ) : (
    getProjectVisual(slug)
  );
  // pills: skip the slug stored in tags[0]
  const pills = (p.tags ?? []).slice(1);
  return {
    slug,
    number: `${String(idx + 1).padStart(2, "0")}`,
    name: p.title,
    category: (p.category as ProjectCategory) ?? "SaaS",
    title: p.title,
    description: p.description ?? "",
    pills,
    metrics: p.stats ?? [],
    features: (p.long_description ?? "")
      .split(/\.\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean),
    stack: p.tech_stack ?? [],
    liveUrl: p.live_url ?? undefined,
    githubUrl: p.github_url ?? undefined,
    visual,
  };
}

function cardMotionProps(idx: number, reduce: boolean | null, immediate = false) {
  if (reduce) return {};
  if (immediate) {
    return {
      initial: { opacity: 0, y: 24, scale: 0.96 },
      animate: { opacity: 1, y: 0, scale: 1 },
      transition: { duration: 0.55, ease: ease.out, delay: idx * 0.07 },
    };
  }
  return {
    initial: { opacity: 0, y: 40, scale: 0.95 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.14 },
    transition: { duration: 0.78, ease: ease.out, delay: idx * 0.08 },
  };
}

function clipMotionProps(idx: number, reduce: boolean | null, immediate = false) {
  if (reduce) return {};
  if (immediate) {
    return {
      initial: { clipPath: "inset(0% 0% 100% 0%)", scale: 1.05 },
      animate: { clipPath: "inset(0% 0% 0% 0%)", scale: 1 },
      transition: { duration: 0.65, ease: ease.out, delay: idx * 0.07 + 0.05 },
    };
  }
  return {
    initial: { clipPath: "inset(0% 0% 100% 0%)", scale: 1.06 },
    whileInView: { clipPath: "inset(0% 0% 0% 0%)", scale: 1 },
    viewport: { once: true, amount: 0.14 },
    transition: { duration: 0.85, ease: ease.out, delay: idx * 0.08 + 0.06 },
  };
}

function FeaturedCard({ p, reduce, immediate }: { p: Project; reduce: boolean | null; immediate: boolean }) {
  return (
    <motion.div {...cardMotionProps(0, reduce, immediate)} className="will-change-transform">
      <TiltCard className="rounded-2xl" max={4}>
        <Link
          to={`/projects/${p.slug}`}
          data-cursor="project"
          className="hairline-card group relative block w-full overflow-hidden rounded-2xl bg-card text-left hover:shadow-[0_30px_80px_-20px_rgba(0,255,179,0.22)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <motion.div
              layoutId={reduce ? undefined : `project-media-${p.slug}`}
              className="media-zoom relative aspect-[5/4] overflow-hidden lg:aspect-auto"
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.div
                {...clipMotionProps(0, reduce, immediate)}
                className="relative h-full w-full will-change-transform"
              >
                <ParallaxMedia>{p.visual}</ParallaxMedia>
                <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/20 to-transparent transition-opacity duration-300 group-hover:opacity-85" />
                <span className="absolute left-6 top-6 font-mono text-[11px] uppercase tracking-widest text-acid">
                  {p.number}
                </span>
                {is3DWorldProject(p.slug) && (
                  <span className="absolute right-6 top-6 rounded-full border border-acid/40 bg-void/80 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-acid backdrop-blur">
                    Interactive 3D ✦
                  </span>
                )}
                <span className="absolute bottom-6 left-6 font-syne text-[30px] font-extrabold leading-none text-ink transition-transform duration-300 ease-out group-hover:translate-x-1 lg:text-[34px]">
                  {p.name}
                </span>
              </motion.div>
            </motion.div>
            <div className="flex flex-col justify-center p-8 lg:p-12">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-acid transition-all duration-300 group-hover:w-9" />
                <span className="font-mono text-[10px] uppercase tracking-widest text-acid">{p.category}</span>
              </div>
              <h3 className="mt-4 font-syne text-[26px] font-bold text-ink transition-colors duration-200 group-hover:text-acid">
                {p.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{p.description}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {p.pills.map((pl) => (
                  <span
                    key={pl}
                    className="rounded-md border border-soft-2 bg-raised px-2.5 py-1 font-mono text-[11px] text-ink-2 transition-colors group-hover:border-acid/40 group-hover:text-acid"
                  >
                    {pl}
                  </span>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-soft-2 pt-6">
                <div className="flex gap-6">
                  {p.metrics.slice(0, 2).map((m) => (
                    <div key={m.label}>
                      <div className="font-syne text-[20px] font-extrabold text-grad-acid">{m.value}</div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-4 font-mono text-[11px] uppercase tracking-wider text-ink-2">
                  <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-acid">
                    Case Study →
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </TiltCard>
    </motion.div>
  );
}

function GridCard({ p, idx, reduce, immediate }: { p: Project; idx: number; reduce: boolean | null; immediate: boolean }) {
  const choreoIdx = idx + 1;
  const colOffset = idx % 3 === 1 ? 34 : 14;
  return (
    <ParallaxLayer offset={colOffset}>
      <motion.div {...cardMotionProps(choreoIdx, reduce, immediate)} className="will-change-transform">
      <TiltCard className="rounded-2xl" max={7}>
        <Link
          to={`/projects/${p.slug}`}
          data-cursor="project"
          className="hairline-card group relative block overflow-hidden rounded-2xl bg-card text-left hover:shadow-[0_25px_60px_-20px_rgba(0,255,179,0.18)]"
        >
          <motion.div
            layoutId={reduce ? undefined : `project-media-${p.slug}`}
            className="media-zoom relative aspect-[4/3] overflow-hidden"
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              {...clipMotionProps(choreoIdx, reduce, immediate)}
              className="relative h-full w-full will-change-transform"
            >
              <ParallaxMedia>{p.visual}</ParallaxMedia>
              <div className="absolute inset-0 bg-gradient-to-t from-void/85 via-void/25 to-transparent transition-opacity duration-300 group-hover:opacity-80" />
              <span className="absolute left-5 top-5 font-mono text-[10px] uppercase tracking-widest text-acid">
                {p.number}
              </span>
              <span className="absolute right-5 top-5 translate-y-1 rounded-full border border-acid/30 bg-void/75 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-acid opacity-0 backdrop-blur transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                View ↗
              </span>
              <span className="absolute bottom-5 left-5 font-syne text-[24px] font-extrabold leading-none text-ink transition-transform duration-300 ease-out group-hover:translate-x-1">
                {p.name}
              </span>
            </motion.div>
          </motion.div>
          <div className="p-6">
            <p className="min-h-[60px] text-[14px] leading-relaxed text-ink-2">{p.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {p.pills.map((pl) => (
                <span
                  key={pl}
                  className="rounded-md border border-soft-2 bg-raised px-2 py-1 font-mono text-[10px] text-ink-2 transition-colors group-hover:border-acid/40 group-hover:text-acid"
                >
                  {pl}
                </span>
              ))}
            </div>
          </div>
        </Link>
      </TiltCard>
      </motion.div>
    </ParallaxLayer>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<string>("All");
  const [hasFiltered, setHasFiltered] = useState(false);
  const { data: dbRows = [] } = useProjects();
  const { t } = useSiteCopy();
  const reduce = useReducedMotion();

  const projects = useMemo(() => dbRows.map((r, i) => toProject(r, i)), [dbRows]);

  const filtered = useMemo(
    () => (filter === "All" ? projects : projects.filter((p) => p.category === filter)),
    [filter, projects]
  );
  const [featured, ...rest] = filtered;

  return (
    <section id="projects" className="section-spotlight relative bg-void px-6 py-14 lg:py-24">
      <div className="mx-auto max-w-[1320px]">
        <ParallaxLayer offset={-22}>
          <div className="reveal flex items-center gap-3">
            <span className="h-px w-8 bg-acid" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">{t("projects_eyebrow")}</span>
            <OwnerEditBadge section="Projects" />
          </div>
          <h2
            className="mt-6 font-syne font-extrabold leading-[1.05]"
            style={{ fontSize: "clamp(36px, 5.5vw, 70px)", letterSpacing: "-0.04em" }}
          >
            <MaskedHeading text={t("projects_title_a")} className="text-ink" />
            <MaskedHeading text={t("projects_title_b")} className="text-grad-fire" baseDelay={0.08} />
          </h2>
        </ParallaxLayer>

        {/* Filter tabs with spring physics */}
        <div className="reveal mt-10 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const isActive = c === filter;
            const count = c === "All" ? projects.length : projects.filter((p) => p.category === c).length;
            return (
              <button
                key={c}
                onClick={() => {
                  setHasFiltered(true);
                  setFilter(c);
                }}
                className={`hairline-pill group relative inline-flex items-center gap-2 rounded-full bg-surface/60 px-4 py-2 font-mono text-[11px] uppercase tracking-wider ${
                  isActive
                    ? "text-acid"
                    : "text-ink-2 hover:text-acid"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={reduce ? undefined : "projects-filter-pill"}
                    transition={SPRING_UI}
                    className="pointer-events-none absolute inset-0 rounded-full border border-acid/60 bg-acid/10"
                  />
                )}
                <span className="relative z-10">{c}</span>
                <span className={`relative z-10 rounded-md bg-void/60 px-1.5 py-0.5 text-[9px] ${isActive ? "text-acid" : "text-muted-foreground"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={filter}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={reduce ? { duration: 0 } : { duration: 0.25, ease: ease.out }}
          >
            {filtered.length === 0 ? (
              <div className="mt-14 rounded-2xl border border-dashed border-soft-2 bg-card p-16 text-center">
                <p className="font-mono text-[12px] uppercase tracking-widest text-muted-foreground">
                  {t("projects_empty")}
                </p>
              </div>
            ) : (
              <>
                <ParallaxLayer offset={18} className="mt-14">
                  <FeaturedCard key={featured.slug} p={featured} reduce={reduce} immediate={hasFiltered} />
                </ParallaxLayer>
                {rest.length > 0 && (
                  <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {rest.map((p, i) => (
                      <GridCard key={p.slug} p={p} idx={i} reduce={reduce} immediate={hasFiltered} />
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
