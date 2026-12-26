import { useRef } from "react";
import { Download } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import Terminal from "./Terminal";
import ParticleNetwork from "./ParticleNetwork";
import TiltCard from "./TiltCard";
import { useCounter, useInView } from "@/hooks/useCounter";
import MagneticButton from "./MagneticButton";
import { SITE } from "@/config";
import { usePersonalInfo } from "@/hooks/useSupabase";
import { useSiteCopy } from "@/hooks/useSiteCopy";
import { ease, usePointerDepth } from "@/lib/motion";

// Linear-style word-by-word reveal for hero name lines.
function WordReveal({
  text,
  className,
  wordClassName,
  baseDelay = 0,
  wordDelay = 0.09,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  baseDelay?: number;
  wordDelay?: number;
}) {
  const reduce = useReducedMotion();
  const words = (text ?? "").split(/\s+/).filter(Boolean);
  if (reduce)
    return (
      <span className={className}>
        {words.map((w, i) => (
          <span key={i} className={wordClassName}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    );
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pr-[0.22em]">
          <motion.span
            className={`inline-block will-change-transform ${wordClassName ?? ""}`}
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 0.9, ease: ease.brand, delay: baseDelay + i * wordDelay }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

// Typing-style character-by-character reveal with a blinking caret, used for the name line.
function TypeReveal({
  text,
  className,
  charClassName,
  baseDelay = 0,
  charDelay = 0.045,
}: {
  text: string;
  className?: string;
  charClassName?: string;
  baseDelay?: number;
  charDelay?: number;
}) {
  const reduce = useReducedMotion();
  const chars = Array.from(text ?? "");
  const total = baseDelay + chars.length * charDelay;
  if (reduce)
    return (
      <span className={className}>
        <span className={charClassName}>{text}</span>
      </span>
    );
  return (
    <span className={className} aria-label={text}>
      {chars.map((c, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className={`inline-block will-change-transform ${charClassName ?? ""}`}
          initial={{ opacity: 0, y: "0.35em", filter: "blur(4px)" }}
          animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
          transition={{ duration: 0.32, ease: ease.brand, delay: baseDelay + i * charDelay }}
        >
          {c === " " ? " " : c}
        </motion.span>
      ))}
      <motion.span
        aria-hidden="true"
        className="name-caret"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{ duration: total + 2.2, times: [0, 0.02, 0.85, 1], ease: "linear" }}
      />
    </span>
  );
}

function Stat({ value, suffix = "", label, start }: { value: number; suffix?: string; label: string; start: boolean }) {
  const v = useCounter(value, 1200, start);
  return (
    <div className="flex flex-col">
      <span className="font-syne text-[34px] font-extrabold leading-none text-grad-acid">
        {v}{suffix}
      </span>
      <span className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

export default function Hero() {
  const { ref, inView } = useInView<HTMLDivElement>(0.15);
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 100, damping: 28, mass: 0.45 });
  const k = reduce ? 0 : 1;

  // Multi-layer Lusion scroll-linked exit — background, grid, headline, copy, and terminal separate in depth.
  const headY = useTransform(smoothScroll, [0, 1], [0, -130 * k]);
  const copyY = useTransform(smoothScroll, [0, 1], [0, -82 * k]);
  const termY = useTransform(smoothScroll, [0, 1], [0, -170 * k]);
  const termScale = useTransform(smoothScroll, [0, 1], [1, 1 - 0.07 * k]);
  const bgY = useTransform(smoothScroll, [0, 1], [0, 95 * k]);
  const gridScrollY = useTransform(smoothScroll, [0, 1], [0, 50 * k]);
  const contentOpacity = useTransform(smoothScroll, [0, 0.88], [1, reduce ? 1 : 0.14]);

  // Pointer depth — ambient in the back, strongest on the terminal.
  const { x: pxv, y: pyv } = usePointerDepth();
  const meshX = useTransform(pxv, [-1, 1], [-10 * k, 10 * k]);
  const meshY = useTransform(pyv, [-1, 1], [-10 * k, 10 * k]);
  const gridX = useTransform(pxv, [-1, 1], [-16 * k, 16 * k]);
  const gridY = useTransform(pyv, [-1, 1], [-16 * k, 16 * k]);
  const termX = useTransform(pxv, [-1, 1], [-18 * k, 18 * k]);
  const termTiltY = useTransform(pyv, [-1, 1], [-14 * k, 14 * k]);
  const headX = useTransform(pxv, [-1, 1], [-6 * k, 6 * k]);
  const { data: info } = usePersonalInfo();
  const { t } = useSiteCopy();
  const resumeUrl = info?.resume_url || SITE.resumeUrl;

  return (
    <section ref={sectionRef} id="top" className="relative min-h-screen overflow-hidden bg-void">
      {/* Subtle slow-drifting GPU-only ambient gradient glow (14s infinite alternate) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ x: meshX, y: bgY }}
      >
        <div
          className={`absolute -inset-[15%] ${reduce ? "" : "hero-ambient-glow"}`}
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 24%, rgba(0, 255, 179, 0.24) 0%, transparent 45%), radial-gradient(circle at 82% 66%, rgba(124, 111, 255, 0.24) 0%, transparent 48%), radial-gradient(circle at 52% 48%, rgba(0, 184, 255, 0.14) 0%, transparent 52%)",
          }}
        />
      </motion.div>
      {/* Dot grid */}
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          x: gridX,
          y: reduce ? gridY : gridScrollY,
          backgroundImage:
            "linear-gradient(hsl(var(--acid)/0.06) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--acid)/0.06) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <ParticleNetwork />

      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-14 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-20">
        {/* Left */}
        <motion.div ref={ref} className="min-w-0" style={{ y: headY, x: headX }}>
          <div className="inline-flex items-center gap-2.5 rounded-full border border-acid/25 bg-acid/10 px-3.5 py-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-sonar rounded-full bg-acid" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-acid animate-pulse-dot" />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">
              {t("hero_eyebrow")}
            </span>
          </div>

          <h1
            className="mt-6 font-syne font-extrabold uppercase"
            style={{
              fontSize: "clamp(29px, 5.6vw, 88px)",
              letterSpacing: "0",
              lineHeight: 0.92,
            }}
          >
            <span className="block overflow-hidden">
              <WordReveal text={t("hero_line1")} className="block text-ink" baseDelay={0.05} />
            </span>
            <span className="block overflow-hidden">
              <WordReveal text={t("hero_line2")} className="block text-stroke" baseDelay={0.35} />
            </span>
            <span className="block overflow-hidden">
              <TypeReveal text={t("hero_line3")} className="block" charClassName="text-grad-acid" baseDelay={0.7} />
            </span>
          </h1>

          <motion.p style={{ y: copyY }} className="mt-8 max-w-[540px] text-[17px] leading-[1.8] text-ink-2">
            <span className="reveal block">{t("hero_subtitle")}</span>
          </motion.p>

          <div className="reveal mt-9 flex flex-wrap items-center gap-4">
            <MagneticButton>
              <a
                href="#projects"
                className="press inline-flex items-center rounded-lg bg-acid px-6 py-3.5 font-syne text-[14px] font-bold text-void transition-all duration-200 ease-out hover:-translate-y-0.5 hover:glow-acid"
              >
                {t("hero_cta_primary")}
              </a>
            </MagneticButton>
            <a
              href={resumeUrl}
              download
              className="hairline-pill inline-flex items-center gap-2 rounded-lg bg-surface/60 px-6 py-3.5 font-syne text-[14px] font-bold text-ink hover:bg-acid/10"
            >
              <Download size={15} /> {t("hero_cta_secondary")}
            </a>
            <a
              href="#contact"
              className="hairline-pill inline-flex items-center rounded-lg bg-surface/60 px-6 py-3.5 font-syne text-[14px] font-bold text-ink hover:bg-acid/10"
            >
              {t("hero_cta_tertiary")}
            </a>
          </div>

          <div className="reveal mt-12 grid grid-cols-3 divide-x divide-soft-2 border-y border-soft-2 py-6">
            <div className="pr-6"><Stat value={12} suffix="+" label="Projects Shipped" start={inView} /></div>
            <div className="px-6"><Stat value={3} suffix="+" label="Years Building" start={inView} /></div>
            <div className="pl-6"><Stat value={42} suffix="%" label="Perf Improvement" start={inView} /></div>
          </div>
        </motion.div>

        {/* Right */}
        <motion.div
          className="min-w-0 lg:pl-6 will-change-transform"
          style={{ y: termY, x: termX, scale: termScale, translateZ: 0 }}
        >
          <motion.div style={{ y: termTiltY }} className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-3xl bg-gradient-to-tr from-acid/20 via-cyan/10 to-plasma/20 opacity-70 blur-3xl"
            />
            <TiltCard className="reveal rounded-2xl" max={7}>
              <Terminal />
            </TiltCard>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <div className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <div className="flex h-9 w-5 justify-center rounded-full border border-soft-2 pt-1.5">
          <span className="h-1.5 w-1 rounded-full bg-acid animate-scroll-wheel" />
        </div>
        <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">Scroll</span>
      </div>
    </section>
  );
}
