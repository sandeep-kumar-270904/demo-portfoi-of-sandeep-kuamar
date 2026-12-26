import { MapPin, Globe2, Languages, Github, Linkedin, Twitter, Youtube, Instagram, Code2 } from "lucide-react";
import { SITE } from "@/config";
import { usePersonalInfo } from "@/hooks/useSupabase";
import { useSiteCopy } from "@/hooks/useSiteCopy";
import { MaskedHeading, ParallaxLayer, SmoothReveal } from "./MotionPrimitives";
import SpotlightCard from "./SpotlightCard";
import OwnerEditBadge from "./OwnerEditBadge";
import NowPlaying from "./NowPlaying";

function Trait({ icon, title, desc, idx }: { icon: string; title: string; desc: string; idx: number }) {
  return (
    <SmoothReveal delay={idx * 0.09}>
      <SpotlightCard className="group flex items-start gap-4 p-5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-soft-2 bg-surface text-lg transition-colors group-hover:border-acid/40">
          {icon}
        </div>
        <div>
          <h4 className="font-syne text-[16px] font-bold text-ink transition-colors group-hover:text-acid">{title}</h4>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{desc}</p>
        </div>
      </SpotlightCard>
    </SmoothReveal>
  );
}

const SOCIAL_DEFS: { key: string; fallback: string; label: string; Icon: typeof Github }[] = [
  { key: "social_github", fallback: SITE.socials.github, label: "GitHub", Icon: Github },
  { key: "social_linkedin", fallback: SITE.socials.linkedin, label: "LinkedIn", Icon: Linkedin },
  { key: "social_leetcode", fallback: SITE.socials.leetcode, label: "LeetCode", Icon: Code2 },
  { key: "social_twitter", fallback: SITE.socials.twitter, label: "X (Twitter)", Icon: Twitter },
  { key: "social_instagram", fallback: SITE.socials.instagram, label: "Instagram", Icon: Instagram },
  { key: "social_youtube", fallback: SITE.socials.youtube, label: "YouTube", Icon: Youtube },
];

export default function About() {
  const { data: info } = usePersonalInfo();
  const { t } = useSiteCopy();
  const photoUrl = info?.profile_photo_url;
  const socials = SOCIAL_DEFS.map((s) => ({ ...s, href: info?.[s.key] || s.fallback })).filter((s) => s.href);

  return (
    <section id="about" className="section-spotlight relative overflow-hidden bg-base px-6 py-14 lg:py-24">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-24">
        {/* Left — square profile photo with counter-depth aura + foreground parallax */}
        <div className="relative flex flex-col items-center lg:items-start">
          <ParallaxLayer offset={-42} className="relative">
            <SmoothReveal>
              <div className="relative">
                <ParallaxLayer offset={55} className="pointer-events-none absolute -inset-3">
                  <div className="h-full w-full rounded-2xl bg-gradient-to-br from-acid/35 via-cyan/15 to-plasma/25 opacity-70 blur-2xl" />
                </ParallaxLayer>
                <div className="relative h-[320px] w-[320px] overflow-hidden rounded-2xl border border-acid/40 bg-surface shadow-[0_20px_60px_-20px_hsl(var(--acid)/0.4)] lg:h-[380px] lg:w-[380px]">
                  {photoUrl ? (
                    <img src={photoUrl} alt={info?.name || "Profile"} className="h-full w-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-void via-surface to-base">
                      <span className="font-syne text-[120px] font-extrabold text-grad-acid">ES</span>
                    </div>
                  )}
                </div>

                {/* Available badge */}
                <div className="absolute -bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-acid/40 bg-void px-4 py-2 shadow-[0_10px_30px_-5px_rgba(0,255,179,0.4)]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-sonar rounded-full bg-acid" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-acid animate-pulse-dot" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-acid">
                    {SITE.isAvailable ? "Available" : "Booked"}
                  </span>
                </div>
              </div>
            </SmoothReveal>
          </ParallaxLayer>

          {/* Socials below photo */}
          {socials.length > 0 && (
            <SmoothReveal delay={0.14}>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                {socials.map(({ key, label, Icon, href }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    title={label}
                    className="hairline-pill group grid h-11 w-11 place-items-center rounded-xl bg-card text-ink-2 hover:text-acid hover:shadow-[0_10px_30px_-10px_hsl(var(--acid)/0.5)]"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </SmoothReveal>
          )}
        </div>

        {/* Right text — counter-parallax column with individual staggered smooth reveals */}
        <ParallaxLayer offset={26}>
          <div>
            <div className="reveal flex items-center gap-3">
              <span className="h-px w-8 bg-acid" />
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">{t("about_eyebrow")}</span>
              <OwnerEditBadge section="About" />
            </div>
            <h2
              className="mt-6 font-syne font-extrabold leading-[1.05]"
              style={{ fontSize: "clamp(36px, 5.5vw, 70px)", letterSpacing: "-0.04em" }}
            >
              <MaskedHeading text={t("about_title_a")} className="text-ink" />
              <MaskedHeading text={t("about_title_b")} className="text-grad-acid" baseDelay={0.08} />
            </h2>
            <SmoothReveal delay={0.08}>
              <p className="mt-7 text-[16px] leading-[1.85] text-ink-2">
                {t("about_body_1")}
              </p>
            </SmoothReveal>
            <SmoothReveal delay={0.14}>
              <p className="mt-4 text-[16px] leading-[1.85] text-ink-2">
                {t("about_body_2")}
              </p>
            </SmoothReveal>

            {/* Quick facts */}
            <SmoothReveal delay={0.2}>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                <div className="inline-flex items-center gap-2 font-mono text-[12px] text-ink-2">
                  <MapPin size={14} className="text-acid" /> {SITE.location}
                </div>
                <div className="inline-flex items-center gap-2 font-mono text-[12px] text-ink-2">
                  <Globe2 size={14} className="text-acid" /> {SITE.timezone}
                </div>
                <div className="inline-flex items-center gap-2 font-mono text-[12px] text-ink-2">
                  <Languages size={14} className="text-acid" /> {SITE.languages.join(" · ")}
                </div>
              </div>
            </SmoothReveal>

            <SmoothReveal delay={0.24}>
              <NowPlaying />
            </SmoothReveal>

            <div className="mt-10 space-y-3">
              <Trait idx={0} icon="⚡" title="Systems First" desc="Architecture before implementation. I design for 10x scale from day one." />
              <Trait idx={1} icon="🎯" title="Full Ownership" desc="DB schema to CI/CD pipeline — I own every layer, no handoffs needed." />
              <Trait idx={2} icon="🚀" title="Ship-Obsessed" desc="Success = deployed features + zero-bug production. Nothing else counts." />
            </div>
          </div>
        </ParallaxLayer>
      </div>
    </section>
  );
}
