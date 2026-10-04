import { MotionConfig } from "framer-motion";
import { lazy, Suspense, useEffect } from "react";
import { BackToTop } from "./components/fx/BackToTop";
import { Cursor } from "./components/fx/Cursor";
import { SectionDots } from "./components/fx/SectionDots";
import { SectionFrame } from "./components/fx/SectionFrame";
import { Splash } from "./components/fx/Splash";
import { ScrollProgress } from "./components/fx/ScrollProgress";
import { About } from "./components/sections/About";
import { Contact } from "./components/sections/Contact";
import { Experience } from "./components/sections/Experience";
import { Footer } from "./components/sections/Footer";
import { Hero } from "./components/sections/Hero";
import { Navbar } from "./components/sections/Navbar";
import { Projects } from "./components/sections/Projects";
import { Skills } from "./components/sections/Skills";
import { Workflow } from "./components/sections/Workflow";
import { initSmoothScroll } from "./lib/scroll";

// three.js is code-split so the page text paints before the 3D bundle loads
const Scene = lazy(() => import("./components/three/Scene"));

function App() {
  useEffect(() => initSmoothScroll(), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="grain relative min-h-screen">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(60%_50%_at_80%_10%,rgba(34,197,94,0.10),transparent_70%),radial-gradient(50%_40%_at_10%_90%,rgba(190,242,100,0.10),transparent_70%)]"
        />
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
        <Splash />
        <ScrollProgress />
        <Cursor />
        <a
          href="#projects"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
        >
          Skip to work
        </a>
        <Navbar />
        <SectionDots />
        <BackToTop />
        <main className="relative z-10">
          <Hero />
          <SectionFrame>
            <About />
          </SectionFrame>
          <SectionFrame sheet>
            <Experience />
          </SectionFrame>
          <SectionFrame>
            <Projects />
          </SectionFrame>
          <SectionFrame sheet>
            <Skills />
          </SectionFrame>
          <SectionFrame exit={false}>
            <Workflow />
          </SectionFrame>
          <Contact />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;
