import React, { useState } from "react";
import styled from "styled-components";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  CloseRounded,
  DarkModeOutlined,
  LightModeOutlined,
  MenuRounded,
} from "@mui/icons-material";
import { Bio, navLinks } from "../data";
import useActiveSection from "../hooks/useActiveSection";
import { useThemeMode } from "../styles/ThemeMode";
import Logo from "./Logo";
import { EASE } from "./primitives";

const IDS = navLinks.map((l) => l.href.slice(1));

const Progress = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 110;
  transform-origin: left;
  background: ${({ theme }) => theme.accent};
`;

const Header = styled(motion.header)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: ${({ theme, $solid }) => ($solid ? `${theme.bg}d9` : "transparent")};
  backdrop-filter: ${({ $solid }) => ($solid ? "blur(14px)" : "none")};
  -webkit-backdrop-filter: ${({ $solid }) => ($solid ? "blur(14px)" : "none")};
  border-bottom: 1px solid
    ${({ theme, $solid }) => ($solid ? theme.line : "transparent")};
  transition: background 0.3s ease, border-color 0.3s ease;
`;

const Bar = styled.nav`
  position: relative;
  max-width: 1200px;
  height: 72px;
  margin: 0 auto;
  padding: 0 32px;
  display: flex;
  align-items: center;
  gap: 24px;

  @media (max-width: 640px) {
    padding: 0 20px;
  }
`;

const Home = styled.a`
  margin-right: auto;
  text-decoration: none;
`;

const Links = styled.ul`
  display: flex;
  gap: 4px;
  list-style: none;

  a {
    position: relative;
    display: block;
    padding: 8px 12px;
    font-size: 14.5px;
    font-weight: 500;
    text-decoration: none;
    color: ${({ theme }) => theme.muted};
    transition: color 0.2s ease;

    &:hover,
    &[aria-current="true"] {
      color: ${({ theme }) => theme.text};
    }
  }

  @media (max-width: 900px) {
    display: none;
  }
`;

/* Underline that glides between links as the active section changes. */
const Underline = styled(motion.span)`
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 2px;
  height: 2px;
  border-radius: 1px;
  background: ${({ theme }) => theme.accent};
`;

const IconButton = styled.button`
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid ${({ theme }) => theme.line};
  border-radius: 50%;
  background: transparent;
  color: ${({ theme }) => theme.text};
  cursor: pointer;

  svg {
    font-size: 19px;
  }

  &:hover {
    border-color: ${({ theme }) => theme.lineStrong};
  }
`;

const Resume = styled.a`
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.bg};

  @media (max-width: 520px) {
    display: none;
  }
`;

const MenuButton = styled(IconButton)`
  display: none;
  @media (max-width: 900px) {
    display: inline-grid;
  }
`;

const Sheet = styled(motion.ul)`
  position: absolute;
  top: 72px;
  left: 12px;
  right: 12px;
  list-style: none;
  padding: 10px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.line};
  box-shadow: ${({ theme }) => theme.shadow};

  a {
    display: block;
    padding: 12px 14px;
    font-size: 17px;
    font-weight: 500;
    text-decoration: none;
    color: ${({ theme }) => theme.text};
  }
`;

const Nav = () => {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(IDS);
  const { mode, toggle } = useThemeMode();

  // Tuck the bar away while reading down; bring it back on any scroll up.
  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(y > previous && y > 240 && !open);
    setSolid(y > 24);
  });

  return (
    <>
      <Progress style={{ scaleX: progress }} />
      <Header
        $solid={solid || open}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <Bar aria-label="Primary">
          <Home href="#About" aria-label="Back to top" onClick={() => setOpen(false)}>
            <Logo size={34} wordmark />
          </Home>
          <Links>
            {navLinks.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <li key={link.href}>
                  <a href={link.href} aria-current={isActive ? "true" : undefined}>
                    {link.label}
                    {isActive && <Underline layoutId="nav-underline" />}
                  </a>
                </li>
              );
            })}
          </Links>
          <IconButton
            type="button"
            onClick={toggle}
            aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} theme`}
          >
            {mode === "dark" ? <LightModeOutlined /> : <DarkModeOutlined />}
          </IconButton>
          <Resume href={Bio.resume} target="_blank" rel="noopener noreferrer">
            Resume
          </Resume>
          <MenuButton
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseRounded /> : <MenuRounded />}
          </MenuButton>
          {open && (
            <Sheet
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={() => setOpen(false)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </Sheet>
          )}
        </Bar>
      </Header>
    </>
  );
};

export default Nav;
