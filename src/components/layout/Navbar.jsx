import React, { useEffect, useState } from "react";
import styled from "styled-components";
import {
  CloseRounded,
  DarkModeOutlined,
  GitHub,
  LightModeOutlined,
  MenuRounded,
  SearchRounded,
} from "@mui/icons-material";
import { Bio, navLinks } from "../../data";
import useActiveSection from "../../hooks/useActiveSection";
import { useThemeMode } from "../../styles/ThemeMode";
import Logo from "../common/Logo";
import { glass } from "../common/CardStyles";
import { openCommandPalette } from "./CommandPalette";

const SECTION_IDS = navLinks.map((item) => item.href.slice(1));
const MOBILE = "960px";

/* Floating glass pill; it tightens up once the page scrolls. */
const Header = styled.header`
  position: fixed;
  top: ${({ $scrolled }) => ($scrolled ? "10px" : "16px")};
  left: 16px;
  right: 16px;
  z-index: 100;
  transition: top 0.25s ease;

  @media (max-width: 768px) {
    top: 8px;
    left: 8px;
    right: 8px;
  }
`;

const Bar = styled.nav`
  ${glass}
  position: relative;
  max-width: 1168px;
  height: 60px;
  margin: 0 auto;
  padding: 0 10px 0 18px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme, $scrolled }) =>
    $scrolled ? theme.surfaceHover : theme.surface};

  @media (max-width: 768px) {
    padding: 0 8px 0 12px;
  }
`;

const LogoLink = styled.a`
  display: flex;
  align-items: center;
  margin-right: auto;
  text-decoration: none;
`;

const Links = styled.ul`
  display: flex;
  gap: 2px;
  list-style: none;

  @media (max-width: ${MOBILE}) {
    display: none;
  }
`;

const NavLink = styled.a`
  display: block;
  padding: 6px 10px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  color: ${({ theme, $active }) => ($active ? theme.text : theme.textMuted)};
  background: ${({ theme, $active }) => ($active ? theme.surface : "none")};
  box-shadow: ${({ theme, $active }) =>
    $active ? `inset 0 0 0 1px ${theme.border}` : "none"};

  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const Tools = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const IconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  min-width: 36px;
  padding: 0 9px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.textMuted};
  font-size: 13px;
  text-decoration: none;
  cursor: pointer;

  svg {
    font-size: 19px;
  }

  kbd {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 12px;
    white-space: nowrap;

    @media (max-width: 600px) {
      display: none;
    }
  }

  &.wide-only {
    @media (max-width: 600px) {
      display: none;
    }
  }

  &:hover {
    color: ${({ theme }) => theme.text};
    border-color: ${({ theme }) => theme.borderStrong};
  }
`;

const MenuButton = styled(IconButton)`
  display: none;
  @media (max-width: ${MOBILE}) {
    display: inline-flex;
  }
`;

const MobileMenu = styled.ul`
  position: absolute;
  top: 68px;
  left: 0;
  right: 0;
  list-style: none;
  padding: 8px;
  border-radius: ${({ theme }) => theme.radius.lg};
  /* Solid: a backdrop-filter nested in the glass bar cannot blur the page. */
  background: ${({ theme }) => theme.surfaceSolid};
  border: 1px solid ${({ theme }) => theme.border};
  box-shadow: 0 24px 60px -30px rgba(0, 0, 0, 0.5);
  display: ${({ $isOpen }) => ($isOpen ? "block" : "none")};

  a {
    padding: 11px 10px;
    font-size: 16px;
  }

  @media (min-width: 961px) {
    display: none;
  }
`;

const isMac =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const activeId = useActiveSection(SECTION_IDS);
  const { mode, toggle } = useThemeMode();

  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const renderLinks = (onClick) =>
    navLinks.map((item) => {
      const isActive = activeId === item.href.slice(1);
      return (
        <li key={item.href}>
          <NavLink
            href={item.href}
            onClick={onClick}
            $active={isActive}
            aria-current={isActive ? "true" : undefined}
          >
            {item.label}
          </NavLink>
        </li>
      );
    });

  return (
    <Header $scrolled={scrolled || isOpen}>
      <Bar aria-label="Primary" $scrolled={scrolled || isOpen}>
        <LogoLink href="#About" aria-label="Back to top" onClick={closeMenu}>
          <Logo size={34} wordmark />
        </LogoLink>

        <Links>{renderLinks()}</Links>

        <Tools>
          <IconButton
            type="button"
            onClick={openCommandPalette}
            aria-label="Open command palette"
            title="Search and commands"
          >
            <SearchRounded />
            <kbd>{isMac ? "⌘K" : "Ctrl K"}</kbd>
          </IconButton>
          <IconButton
            type="button"
            onClick={toggle}
            aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} theme`}
            title="Toggle theme"
          >
            {mode === "dark" ? <LightModeOutlined /> : <DarkModeOutlined />}
          </IconButton>
          <IconButton
            as="a"
            className="wide-only"
            href={Bio.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            title="GitHub profile"
          >
            <GitHub />
          </IconButton>
          <MenuButton
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? <CloseRounded /> : <MenuRounded />}
          </MenuButton>
        </Tools>

        <MobileMenu $isOpen={isOpen}>{renderLinks(closeMenu)}</MobileMenu>
      </Bar>
    </Header>
  );
};

export default Navbar;
