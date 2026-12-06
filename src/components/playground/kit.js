import { useCallback, useEffect, useRef, useState } from "react";
import styled, { css } from "styled-components";
import { motion } from "framer-motion";
import { glass } from "../common/CardStyles";

export const Stage = styled.div`
  ${glass}
  border-radius: ${({ theme }) => theme.radius.lg};
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (max-width: 640px) {
    padding: 16px;
  }
`;

export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;

  h3 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 24px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  p {
    max-width: 560px;
    margin-top: 6px;
    font-size: 15px;
    color: ${({ theme }) => theme.textMuted};
  }
`;

export const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;

export const Btn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  font-size: 14px;
  font-weight: 600;
  border-radius: ${({ theme }) => theme.radius.pill};
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease, opacity 0.15s ease;
  border: 1px solid
    ${({ theme, $tone }) =>
      $tone === "primary" ? "transparent" : theme.borderStrong};
  background: ${({ theme, $tone }) =>
    $tone === "primary"
      ? theme.primary
      : $tone === "danger"
        ? `${theme.danger}22`
        : theme.surface};
  color: ${({ theme, $tone }) =>
    $tone === "primary"
      ? theme.onPrimary
      : $tone === "danger"
        ? theme.danger
        : theme.text};

  svg {
    font-size: 18px;
  }

  &:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const LogBox = styled.ol`
  list-style: none;
  height: 150px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) =>
    theme.mode === "dark" ? "rgba(0, 0, 0, 0.35)" : "rgba(13, 27, 42, 0.86)"};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 12.5px;
  line-height: 1.7;
  color: #c9d6e3;

  time {
    color: #6f849b;
    margin-right: 10px;
  }
`;

const toneColor = {
  ok: "#2ad4b5",
  info: "#8fb2ff",
  warn: "#ffb070",
  bad: "#ff8593",
};

/** Terminal-style event log; newest line at the bottom. */
export const Log = ({ lines, label }) => (
  <LogBox aria-label={label} aria-live="polite">
    {lines.map((line) => (
      <li key={line.id} style={{ color: toneColor[line.tone] }}>
        <time>{line.at}</time>
        {line.text}
      </li>
    ))}
  </LogBox>
);

let logId = 0;
export const useLog = (initial) => {
  const [lines, setLines] = useState(() =>
    initial ? [{ id: logId++, at: stamp(), text: initial, tone: "info" }] : []
  );
  const push = useCallback((text, tone) => {
    setLines((prev) =>
      [...prev, { id: logId++, at: stamp(), text, tone }].slice(-7)
    );
  }, []);
  return [lines, push];
};

const stamp = () => new Date().toTimeString().slice(0, 8);

/**
 * Runs an async scripted sequence that stops cleanly when restarted or
 * unmounted: `wait(ms)` resolves false once the run is stale.
 */
export const useScript = () => {
  const runId = useRef(0);
  useEffect(() => () => void runId.current++, []);
  return useCallback((script) => {
    const mine = ++runId.current;
    const wait = (ms) =>
      new Promise((resolve) =>
        setTimeout(() => resolve(runId.current === mine), ms)
      );
    script(wait);
  }, []);
};

export const randomId = () => Math.random().toString(36).slice(2, 7);

/* Pod chip: colour is the version, outline is the health. */
const podStatus = {
  Pending: css`
    border-style: dashed;
    opacity: 0.75;
  `,
  Running: css``,
  Terminating: css`
    opacity: 0.35;
    text-decoration: line-through;
  `,
  Failed: css`
    border-color: ${({ theme }) => theme.danger};
    background: ${({ theme }) => theme.danger}26;
    color: ${({ theme }) => theme.danger};
  `,
};

export const PodChip = styled(motion.li)`
  list-style: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 10px;
  border-radius: ${({ theme }) => theme.radius.sm};
  border: 1px solid ${({ theme, $color }) => theme[$color || "primary"]};
  background: ${({ theme, $color }) => theme[$color || "primary"]}1f;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.text};
  white-space: nowrap;

  &::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
    color: ${({ theme, $status }) =>
      $status === "Running"
        ? theme.primary
        : $status === "Failed"
          ? theme.danger
          : theme.warn};
  }

  ${({ $status }) => podStatus[$status]}
`;

export const podMotion = {
  layout: true,
  initial: { opacity: 0, scale: 0.6 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.6 },
  transition: { type: "spring", stiffness: 380, damping: 28 },
};

/** Small panel used for nodes, registry, etc. inside a demo. */
export const Box = styled.div`
  position: relative;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) =>
    theme.mode === "dark" ? "rgba(255, 255, 255, 0.03)" : "rgba(255, 255, 255, 0.4)"};
  padding: 12px;
  min-width: 0;

  ${({ $dim }) =>
    $dim &&
    css`
      opacity: 0.5;
      border-style: dashed;
    `}
`;

export const BoxTitle = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.textMuted};

  code {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-weight: 500;
  }
`;
