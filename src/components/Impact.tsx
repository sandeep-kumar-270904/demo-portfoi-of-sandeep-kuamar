import { useState } from "react";
import { Download, FileText, Gauge, Layers, ShieldCheck, Timer, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCounter, useInView } from "@/hooks/useCounter";
import { usePersonalInfo } from "@/hooks/useSupabase";
import { SITE } from "@/config";
import { MaskedHeading, ParallaxLayer, SmoothReveal } from "@/components/MotionPrimitives";
import SpotlightCard from "@/components/SpotlightCard";
import OwnerEditBadge from "@/components/OwnerEditBadge";
import { SPRING_UI, ease } from "@/lib/motion";

const OUTCOMES = [
  {
    icon: Gauge,
    value: 42,
    suffix: "%",
    label: "Latency & Load Reduction",
    detail: "Eliminated N+1 queries, added Redis read-through caching, and split bundle chunks across production apps.",
    gradient: "text-grad-acid",
  },
  {
    icon: Layers,
    value: 12,
    suffix: "+",
    label: "Production Systems Shipped",
    detail: "End-to-end SaaS platforms, multi-vendor commerce, analytics pipelines, and container orchestrators.",
    gradient: "text-grad-fire",
  },
  {
    icon: ShieldCheck,
    value: 99,
    suffix: ".9%",
    label: "Production Uptime SLA",
    detail: "Automated CI/CD checks, health telemetry, graceful fallbacks, and zero-downtime rollouts.",
    gradient: "text-grad-plasma",
  },
  {
    icon: Timer,
    value: 3,
    suffix: "min",
    label: "Zero-to-Live Deploy Pipeline",
    detail: "Containerized Docker workflows with GitHub Actions & Terraform for repeatable infrastructure.",
    gradient: "text-grad-acid",
  },
];

function OutcomeCard({
  item,
  idx,
  start,
}: {
  item: (typeof OUTCOMES)[number];
  idx: number;
  start: boolean;
}) {
  const Icon = item.icon;
  const count = useCounter(item.value, 1200, start);
  return (
    <ParallaxLayer offset={idx % 2 === 0 ? 14 : 28}>
      <SmoothReveal delay={idx * 0.08}>
        <SpotlightCard className="group flex h-full flex-col p-6">
          <div className="flex items-center justify-between">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-soft-2 bg-surface text-acid transition-colors group-hover:border-acid/40">
              <Icon size={18} />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              0{idx + 1} · Outcome
            </span>
          </div>
          <div className={`mt-6 font-syne text-[42px] font-extrabold leading-none ${item.gradient}`}>
            {count}
            {item.suffix}
          </div>
          <h3 className="mt-3 font-syne text-[17px] font-bold text-ink">{item.label}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{item.detail}</p>
        </SpotlightCard>
      </SmoothReveal>
    </ParallaxLayer>
  );
}

export default function Impact() {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);
  const [resumeOpen, setResumeOpen] = useState(false);
  const { data: info } = usePersonalInfo();
  const reduce = useReducedMotion();
  const resumeUrl = info?.resume_url || SITE.resumeUrl;

  return (
    <section id="impact" className="section-spotlight relative overflow-hidden bg-base px-6 py-14 lg:py-24">
      <div ref={ref} className="mx-auto max-w-[1320px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <ParallaxLayer offset={-20}>
            <div className="reveal flex items-center gap-3">
              <span className="h-px w-8 bg-acid" />
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">
                05 — Engineering Impact
              </span>
              <OwnerEditBadge section="Impact" />
            </div>
            <h2
              className="mt-6 font-syne font-extrabold leading-[1.05]"
              style={{ fontSize: "clamp(36px, 5.5vw, 70px)", letterSpacing: "-0.04em" }}
            >
              <MaskedHeading text="Measurable " className="text-ink" />
              <MaskedHeading text="Outcomes" className="text-grad-acid" baseDelay={0.08} />
            </h2>
          </ParallaxLayer>

          <SmoothReveal delay={0.12}>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="hairline-pill inline-flex items-center gap-2 rounded-lg bg-card px-5 py-3 font-syne text-[13px] font-bold text-ink hover:text-acid"
              >
                <FileText size={15} className="text-acid" /> Interactive Resume
              </button>
              <a
                href={resumeUrl}
                download
                className="press inline-flex items-center gap-2 rounded-lg bg-acid px-5 py-3 font-syne text-[13px] font-bold text-void transition-all duration-200 hover:-translate-y-0.5 hover:glow-acid"
              >
                <Download size={15} /> Download PDF
              </a>
            </div>
          </SmoothReveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {OUTCOMES.map((item, idx) => (
            <OutcomeCard key={item.label} item={item} idx={idx} start={inView} />
          ))}
        </div>
      </div>

      {/* Web Resume Modal — matches site typography, zero PDF dump feel */}
      <AnimatePresence>
        {resumeOpen && (
          <motion.div
            onClick={() => setResumeOpen(false)}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.25, ease: ease.out }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-void/90 p-4 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label="Interactive Resume"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={reduce ? false : { opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
              transition={reduce ? { duration: 0 } : SPRING_UI}
              className="relative max-h-[90vh] w-full max-w-[820px] overflow-y-auto rounded-2xl border border-[rgba(255,255,255,0.12)] bg-card p-8 lg:p-10"
            >
              <button
                type="button"
                onClick={() => setResumeOpen(false)}
                aria-label="Close resume"
                className="hairline-pill absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-surface text-ink hover:text-acid"
              >
                <X size={16} />
              </button>

              <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">
                Curriculum Vitae · Web Edition
              </div>
              <h3 className="mt-3 font-syne text-[32px] font-extrabold leading-tight text-ink">
                {info?.name || SITE.name}
              </h3>
              <p className="mt-1 font-mono text-[12px] text-ink-2">
                Full Stack Engineer · {SITE.location} ({SITE.timezone}) · {SITE.email}
              </p>

              <div className="mt-7 grid grid-cols-1 gap-6 border-t border-soft-2 pt-6 sm:grid-cols-2">
                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-acid">Core Capabilities</h4>
                  <ul className="mt-3 space-y-2 text-[14px] text-ink-2">
                    <li>• Frontend Systems: React, Next.js, TypeScript, Framer Motion, Three.js</li>
                    <li>• Backend & APIs: Node.js, Express, REST/WebSockets, Auth & RBAC</li>
                    <li>• Data & Infra: PostgreSQL, Redis, Supabase, Docker, AWS, CI/CD</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-acid">Verified Impact</h4>
                  <ul className="mt-3 space-y-2 text-[14px] text-ink-2">
                    <li>• 12+ shipped full-stack products & developer tools</li>
                    <li>• 42% P99 latency & render performance improvement</li>
                    <li>• 99.9% production uptime across client & SaaS builds</li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-soft-2 pt-6">
                <span className="font-mono text-[11px] text-muted-foreground">
                  Languages: {SITE.languages.join(" · ")}
                </span>
                <a
                  href={resumeUrl}
                  download
                  className="press inline-flex items-center gap-2 rounded-lg bg-acid px-5 py-2.5 font-syne text-[13px] font-bold text-void hover:glow-acid"
                >
                  <Download size={14} /> Download PDF Resume
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
