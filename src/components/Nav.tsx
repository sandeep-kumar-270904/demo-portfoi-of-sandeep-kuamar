import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SPRING_UI, ease } from "@/lib/motion";
import { useActiveSection } from "@/hooks/useActiveSection";

const links = [
  { label: "About", href: "/#about", id: "about" },
  { label: "Projects", href: "/#projects", id: "projects" },
  { label: "Skills", href: "/#skills", id: "skills" },
  { label: "Open Source", href: "/#github", id: "github" },
  { label: "Blog", href: "/blog", id: "blog" },
  { label: "Contact", href: "/#contact", id: "contact" },
];

const SECTION_IDS = ["top", "about", "projects", "skills", "experience", "github", "writing", "contact"] as const;

const TITLE_MAP: Record<string, string> = {
  about: "About",
  projects: "Projects",
  skills: "Skills",
  experience: "Experience",
  github: "Open Source",
  writing: "Writing",
  contact: "Contact",
};

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const { pathname } = useLocation();
  const scrollSection = useActiveSection(SECTION_IDS, TITLE_MAP);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 200, damping: 28, mass: 0.25 });

  const active =
    pathname.startsWith("/blog")
      ? "blog"
      : pathname.startsWith("/projects")
        ? "projects"
        : scrollSection === "experience"
          ? "skills"
          : scrollSection === "writing"
            ? "blog"
            : scrollSection;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* spacer so the fixed capsule never sits on top of content */}
      <div aria-hidden className="h-[80px] w-full" />
      <header
        data-scrolled={scrolled}
        className="nav-capsule fixed left-1/2 top-4 z-50 h-[46px] -translate-x-1/2 rounded-full"
      >
        <motion.div
          animate={
            reduce
              ? undefined
              : {
                  y: scrolled ? 0 : 2,
                  scale: scrolled ? 0.985 : 1,
                }
          }
          transition={reduce ? { duration: 0 } : SPRING_UI}
          className={`relative h-full overflow-hidden rounded-full border backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-200 ${
            scrolled
              ? "border-[rgba(255,255,255,0.16)] bg-void/85"
              : "border-[rgba(255,255,255,0.08)] bg-void/65"
          }`}
        >
        <nav className="relative flex h-full items-center gap-1 px-2.5">
          <ul className="hidden items-center gap-1 lg:flex">
            {links.map((l) => {
              const isActive = active === l.id;
              return (
                <li key={l.href}>
                  <Link
                    to={l.href}
                    className={`group relative inline-flex items-center rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                      isActive ? "text-acid" : "text-muted-foreground hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={reduce ? undefined : "nav-active-pill"}
                        transition={SPRING_UI}
                        className="pointer-events-none absolute inset-0 rounded-full border border-acid/30 bg-acid/10"
                      />
                    )}
                    <span className="relative z-10">{l.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId={reduce ? undefined : "nav-active-dot"}
                        className="absolute bottom-0.5 left-[calc(50%-2px)] z-10 h-1 w-1 rounded-full bg-acid glow-acid-sm"
                        transition={SPRING_UI}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 lg:ml-2 lg:border-l lg:border-border lg:pl-2">
            <Link
              to="/#contact"
              className="press hidden md:inline-flex items-center rounded-full bg-acid px-3.5 py-1.5 font-syne text-[12px] font-bold text-void transition-all duration-200 hover:-translate-y-0.5 hover:glow-acid"
            >
              Hire Me →
            </Link>

            <Button
              variant="ghost" size="icon"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="portfolio-mobile-menu"
              onClick={() => setOpen(true)}
              className="lg:hidden px-2 text-ink"
            >
              <Menu size={20} />
            </Button>
          </div>
        </nav>

        {/* Scroll-state hairline keeping the floating capsule connected to the page */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-gradient-to-r from-acid/80 via-cyan/70 to-acid/80"
          style={{
            scaleX: reduce ? scrollYProgress : smoothProgress,
            opacity: scrolled ? 0.85 : 0.35,
          }}
        />
        </motion.div>
      </header>

      <AnimatePresence>
      {open && <motion.div
        id="portfolio-mobile-menu"
        role="dialog" aria-modal="true" aria-label="Navigation"
        data-lenis-prevent
        initial={reduce ? false : { opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: reduce ? 0 : 0.4, ease: ease.brand }}
        className="fixed inset-0 z-[60] overflow-y-auto bg-void lg:hidden"
        onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
      >
        <div className="flex h-[66px] items-center justify-between px-6">
          <span className="font-syne text-[18px] font-extrabold">SANDEEP<span className="text-acid">.</span></span>
          <Button variant="ghost" size="icon" autoFocus aria-label="Close menu" onClick={() => setOpen(false)}><X size={22} /></Button>
        </div>
        <ul className="flex flex-col gap-6 px-8 pt-12">
          {links.map((l, index) => (
            <motion.li key={l.href}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : index * 0.045, ease: ease.brand }}
            >
              <Link to={l.href} onClick={() => setOpen(false)} className="font-syne text-[36px] font-extrabold leading-none text-ink transition-colors hover:text-acid">{l.label}</Link>
            </motion.li>
          ))}
          <li className="pt-6"><Button asChild><Link to="/#contact" onClick={() => setOpen(false)}>Hire Me →</Link></Button></li>
        </ul>
      </motion.div>}
      </AnimatePresence>
    </>
  );
}
