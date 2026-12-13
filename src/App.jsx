import styled from "styled-components";
import { MotionConfig } from "framer-motion";
import { ThemeModeProvider } from "./styles/ThemeMode";
import { useSmoothScroll } from "./site/useSmoothScroll";
import Nav from "./site/Nav";
import Hero from "./site/Hero";
import Statement from "./site/Statement";
import Dive from "./site/Dive";
import Marquee from "./site/Marquee";
import Toolchain from "./site/Toolchain";
import Experience from "./site/Experience";
import Portal from "./site/Portal";
import Projects from "./site/Projects";
import Credentials from "./site/Credentials";
import Contact from "./site/Contact";

const Page = styled.div`
  min-height: 100vh;
  overflow-x: clip; /* clip, not hidden: hidden would break position: sticky */
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  font-family: ${({ theme }) => theme.fonts.body};
  transition: background-color 0.4s ease, color 0.4s ease;
`;

const Shell = () => {
  useSmoothScroll();
  return (
    <Page>
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Dive />
        <Marquee />
        <Toolchain />
        <Experience />
        <Portal />
        <Projects />
        <Credentials />
        <Contact />
      </main>
    </Page>
  );
};

const App = () => (
  <ThemeModeProvider>
    <MotionConfig reducedMotion="user">
      <Shell />
    </MotionConfig>
  </ThemeModeProvider>
);

export default App;
