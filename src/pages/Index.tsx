import { useEffect } from "react";
import CommandPalette from "@/components/CommandPalette";
import AvailabilityBanner from "@/components/AvailabilityBanner";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Certificates from "@/components/Certificates";
import Experience from "@/components/Experience";
import Testimonials from "@/components/Testimonials";
import GitHub from "@/components/GitHub";

import BlogSection from "@/components/BlogSection";
import Contact from "@/components/Contact";
import Impact from "@/components/Impact";
import Footer from "@/components/Footer";
import SectionCounter from "@/components/SectionCounter";
import ScrollStage from "@/components/ScrollStage";
import { initRevealAll } from "@/hooks/useReveal";

const Index = () => {
  useEffect(() => {
    const cleanup = initRevealAll();
    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  return (
    <>

      <CommandPalette />
      <ScrollProgress />
      <AvailabilityBanner />
      <Nav />
      <SectionCounter />
      <main>
        <Hero />
        <Marquee />
        <ScrollStage><About /></ScrollStage>
        <ScrollStage><Projects /></ScrollStage>
        <ScrollStage><Skills /></ScrollStage>
        <ScrollStage><Certificates /></ScrollStage>
        <ScrollStage><Experience /></ScrollStage>
        <ScrollStage><Impact /></ScrollStage>
        <ScrollStage><Testimonials /></ScrollStage>
        <ScrollStage><GitHub /></ScrollStage>
        <ScrollStage><BlogSection /></ScrollStage>
        <ScrollStage><Contact /></ScrollStage>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
};

export default Index;
