import styled from "styled-components";
import { MotionConfig } from "framer-motion";
import { ThemeModeProvider } from "./styles/ThemeMode";
import CommandPalette from "./components/layout/CommandPalette";
import CursorField from "./components/canvas/CursorField";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Hero from "./components/sections/Hero";
import Operations from "./components/sections/Operations";
import Playground from "./components/sections/Playground";
import Skills from "./components/sections/Skills";
import Experience from "./components/sections/Experience";
import Education from "./components/sections/Education";
import Projects from "./components/sections/Projects";
import Certifications from "./components/sections/Certifications";
import Contact from "./components/sections/Contact";

const Page = styled.div`
  position: relative;
  min-height: 100vh;
  overflow-x: clip; /* clip, not hidden: hidden would break position: sticky */
  background-color: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text};
  font-family: ${({ theme }) => theme.fonts.body};

  /* Fixed colour pools behind the glass; panels blur whatever sits under them. */
  &::before {
    content: "";
    position: fixed;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
        38vw 38vw at 12% 18%,
        ${({ theme }) => theme.pools[0]},
        transparent 70%
      ),
      radial-gradient(
        42vw 42vw at 88% 30%,
        ${({ theme }) => theme.pools[1]},
        transparent 70%
      ),
      radial-gradient(
        36vw 36vw at 55% 92%,
        ${({ theme }) => theme.pools[2]},
        transparent 70%
      );
  }

  /* Fine film grain over the colour pools so the glass has something to catch. */
  &::after {
    content: "";
    position: fixed;
    inset: 0;
    pointer-events: none;
    opacity: ${({ theme }) => (theme.mode === "dark" ? 0.07 : 0.1)};
    mix-blend-mode: overlay;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
`;

const Main = styled.main`
  position: relative;
  z-index: 1;
`;

function App() {
  return (
    <ThemeModeProvider>
      <MotionConfig reducedMotion="user">
        <Page>
          <CursorField />
          <Navbar />
          <CommandPalette />
          <Main>
            <Hero />
            <Playground />
            <Operations />
            <Certifications />
            <Skills />
            <Experience />
            <Projects />
            <Education />
            <Contact />
          </Main>
          <Footer />
        </Page>
      </MotionConfig>
    </ThemeModeProvider>
  );
}

export default App;
