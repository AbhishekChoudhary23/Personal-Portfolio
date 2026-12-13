import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { motion, useReducedMotion } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];

export const Container = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 32px;

  @media (max-width: 640px) {
    padding: 0 20px;
  }
`;

export const Section = styled.section`
  position: relative;
  padding: 140px 0;

  @media (max-width: 768px) {
    padding: 96px 0;
  }
`;

export const Title = styled.h2`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(32px, 4.4vw, 58px);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.04em;
  color: ${({ theme }) => theme.text};
`;

export const Lead = styled.p`
  max-width: 540px;
  margin-top: 18px;
  font-size: 16.5px;
  line-height: 1.6;
  color: ${({ theme }) => theme.muted};
`;

export const Button = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 22px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid
    ${({ theme, $primary }) => ($primary ? theme.accent : theme.lineStrong)};
  background: ${({ theme, $primary }) => ($primary ? theme.accent : "transparent")};
  color: ${({ theme, $primary }) => ($primary ? theme.onAccent : theme.text)};
  transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
  cursor: pointer;

  svg {
    font-size: 18px;
  }

  &:hover {
    transform: translateY(-2px);
    border-color: ${({ theme }) => theme.accent};
  }

  &:active {
    transform: scale(0.97);
  }
`;

const Mask = styled.span`
  display: inline-block;
  overflow: hidden;
  vertical-align: top;
  padding-bottom: 0.08em;
  margin-bottom: -0.08em;
`;

/**
 * Splits text into words that rise out of a mask one after another. Without
 * `on` it plays the first time it scrolls into view; with `on` it follows it.
 */
export const RevealText = ({ text, as = "span", delay = 0, stagger = 0.06, on }) => {
  const words = text.split(" ");
  const Tag = motion[as];
  const trigger =
    on === undefined
      ? { whileInView: "shown", viewport: { once: true, margin: "0px 0px -15% 0px" } }
      : { animate: on ? "shown" : "hidden" };
  return (
    <Tag
      aria-label={text}
      initial="hidden"
      {...trigger}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      style={{ display: "block" }}
    >
      {words.map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <Mask aria-hidden="true">
            <motion.span
              style={{ display: "inline-block" }}
              variants={{
                hidden: { y: "110%" },
                shown: { y: "0%", transition: { duration: 0.9, ease: EASE } },
              }}
            >
              {word}
            </motion.span>
          </Mask>
          {i < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </Tag>
  );
};

/** Fades and lifts children in once, when they scroll into view. */
export const FadeUp = ({ children, delay = 0, y = 40, className }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    transition={{ duration: 0.9, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query]);
  return matches;
};

const Rolling = styled.span`
  display: inline-flex;
  font-variant-numeric: tabular-nums;

  > span {
    display: inline-block;
    height: 1.1em;
    line-height: 1.1em;
    overflow: hidden;
  }

  > span > span {
    display: block;
  }

  > span > span > span {
    display: block;
    height: 1.1em;
  }
`;

// Two turns of the wheel, so every digit spins past zero at least once.
const WHEEL = "01234567890123456789".split("");

/**
 * Odometer: every digit in `value` is a wheel that spins to its place when
 * `on` turns true (and rolls on whenever the value changes). Other
 * characters ("+", "%", "h → ") stay put.
 */
export const RollingNumber = ({ value, on = true, delay = 0 }) => {
  let wheel = 0;
  return (
    <Rolling aria-label={value}>
      {value.split("").map((ch, i) => {
        if (!/\d/.test(ch)) {
          return (
            <span key={i} aria-hidden="true">
              {ch === " " ? "\u00a0" : ch}
            </span>
          );
        }
        const stop = 10 + Number(ch);
        const wait = delay + 0.07 * wheel;
        wheel += 1;
        return (
          <span key={i} aria-hidden="true">
            <motion.span
              initial={false}
              animate={{ y: on ? `-${stop * 5}%` : "0%" }}
              transition={{ duration: 1.5, delay: wait, ease: EASE }}
            >
              {WHEEL.map((digit, j) => (
                <span key={j}>{digit}</span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </Rolling>
  );
};

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_-";

/**
 * Decodes `text` from random glyphs, left to right, each time it changes.
 * Writes straight to the DOM node so the effect never re-renders React.
 */
export const Scramble = ({ text, duration = 650 }) => {
  const node = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = node.current;
    if (!el || reduce) return undefined;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const settled = Math.floor(p * text.length);
      el.textContent = text
        .split("")
        .map((c, i) =>
          i < settled || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        )
        .join("");
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.textContent = text;
    };
  }, [text, duration, reduce]);

  return (
    <span aria-label={text}>
      <span ref={node} aria-hidden="true">
        {text}
      </span>
    </span>
  );
};
