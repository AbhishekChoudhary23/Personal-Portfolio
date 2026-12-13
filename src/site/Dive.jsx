import React, { useLayoutEffect, useRef, useState } from "react";
import styled, { css, keyframes } from "styled-components";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDownward } from "@mui/icons-material";
import HeroImg from "../assets/images/Abhishek-hero-480.jpg";
import { Bio } from "../data";
import { Button, EASE, RevealText, RollingNumber, Scramble } from "./primitives";

/*
 * "Inside the stack": a camera that flies through nested frames. Each level
 * is a full-screen scene holding one framed window, and the next scene lives
 * inside that window. Scrolling zooms (and rolls) the camera into the window
 * until the next scene fills the screen, all the way down to the engineer.
 */

const SIGMA = 0.86; // side of a frame window, in diagram units
const GRID = 1.08; // spacing of tiled diagrams, in diagram units
const HOLD = 0.3; // share of each level's scroll spent parked before zooming
const LINGER = 0.6; // extra scroll, in levels, to stay on the last scene
const PER_LEVEL_VH = 110;
// Screen room the diagram keeps clear of, in px. COPY_TALL is the tallest scene copy at 360px wide.
const NAV_PX = 84;
const HUD_PX = 88;
const METER_PX = 224; // the meter with its longest label, "Production account" (207px)
const COPY_TALL_PX = 250;
const GAP_PX = 16;

const pad = (n) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/* Diagram building blocks. Positions are in diagram units ("f"),      */
/* measured from the scene's anchor point.                             */
/* ------------------------------------------------------------------ */

const at = (x, y, w = SIGMA, h = SIGMA) => ({
  left: `calc(50% + var(--ax) + ${x - w / 2} * var(--f))`,
  top: `calc(50% + var(--ay) + ${y - h / 2} * var(--f))`,
  width: `calc(${w} * var(--f))`,
  height: `calc(${h} * var(--f))`,
});

const Group = styled.div`
  position: absolute;
  border: 1px dashed ${({ theme }) => theme.lineStrong};
  border-radius: calc(var(--f) * 0.18);

  > span {
    position: absolute;
    top: calc(var(--f) * 0.07);
    left: calc(var(--f) * 0.14);
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: calc(var(--f) * 0.072);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.dim};
  }
`;

const Box = styled.div`
  position: absolute;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: calc(var(--f) * 0.04);
  padding: calc(var(--f) * 0.075) calc(var(--f) * 0.085);
  border-radius: calc(var(--f) * 0.1);
  border: 1px solid ${({ theme, $hot }) => ($hot ? theme.accent : theme.lineStrong)};
  background: ${({ theme, $hot }) => ($hot ? theme.accentSoft : "var(--box)")};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: calc(var(--f) * 0.085);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  color: ${({ theme }) => theme.muted};

  b {
    font-weight: 500;
    color: ${({ theme, $hot }) => ($hot ? theme.accent : theme.text)};
  }
`;

const Chip = styled(Box)`
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const blink = keyframes`
  50% { opacity: 0.3; }
`;

const Dot = styled.i`
  display: inline-block;
  flex-shrink: 0;
  width: calc(var(--f) * 0.05);
  height: calc(var(--f) * 0.05);
  margin-right: calc(var(--f) * 0.035);
  border-radius: 50%;
  vertical-align: middle;
  background: ${({ theme }) => theme.ok};
  animation: ${blink} 1.8s ease-in-out infinite;
`;

const breathe = keyframes`
  50% { transform: scaleY(0.5); }
`;

const BarRow = styled.span`
  display: flex;
  align-items: flex-end;
  gap: calc(var(--f) * 0.025);
  height: calc(var(--f) * 0.18);

  i {
    flex: 1;
    border-radius: 2px;
    background: ${({ theme }) => theme.accent};
    opacity: 0.55;
    transform-origin: bottom;
    animation: ${breathe} 2.4s ease-in-out infinite;
  }
`;

/* Little live-looking bar chart; heights are fixed per seed so it never jumps. */
const Bars = ({ seed }) => (
  <BarRow aria-hidden="true">
    {[0, 1, 2, 3, 4].map((i) => (
      <i
        key={i}
        style={{
          height: `${30 + ((seed * 7 + i * 13) % 6) * 12}%`,
          animationDelay: `${-((seed + i) % 5) * 0.45}s`,
        }}
      />
    ))}
  </BarRow>
);

const PodDots = styled.span`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: calc(var(--f) * 0.035);

  i {
    aspect-ratio: 1;
    border-radius: calc(var(--f) * 0.025);
    border: 1px solid ${({ theme }) => theme.line};
    background: ${({ theme }) => theme.accentSoft};
  }

  i:nth-child(3n + 1) {
    background: ${({ theme }) => theme.accent};
    opacity: 0.7;
  }
`;

const ring = keyframes`
  from { box-shadow: 0 0 0 0 var(--glow); }
  to { box-shadow: 0 0 0 calc(var(--f) * 0.24) transparent; }
`;

const FrameBox = styled.div`
  --glow: ${({ theme }) => theme.primaryGlow};
  position: absolute;
  border-radius: calc(var(--f) * 0.1);
  outline: 2px solid ${({ theme }) => theme.accent};
  outline-offset: calc(var(--f) * 0.035);
  background: var(--box);
  animation: ${ring} 2.2s ease-out infinite;

  > span {
    position: absolute;
    bottom: 100%;
    left: calc(var(--f) * -0.035);
    margin-bottom: calc(var(--f) * 0.09);
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: calc(var(--f) * 0.08);
    white-space: nowrap;
    color: ${({ theme }) => theme.accent};
  }
`;

/* The window the camera flies into. It is tilted to match the scene inside it. */
const Frame = ({ pos, tilt, label }) => (
  <FrameBox style={{ ...at(pos[0], pos[1]), transform: `rotate(${-tilt}rad)` }}>
    <span>↘ zoom: {label}</span>
  </FrameBox>
);

const flow = keyframes`
  to { stroke-dashoffset: -0.24; }
`;

const Wires = styled.svg`
  position: absolute;
  overflow: visible;
  fill: none;
  stroke: ${({ theme }) => theme.lineStrong};
  stroke-width: 0.012;
  stroke-linecap: round;
  pointer-events: none;

  .flow {
    stroke: ${({ theme }) => theme.accent};
    stroke-dasharray: 0.06 0.06;
    animation: ${flow} 1.6s linear infinite;
  }

  .spark {
    stroke: ${({ theme }) => theme.accent};
    stroke-width: 0.02;
    stroke-linejoin: round;
  }
`;

/* SVG layer whose user units are diagram units, so wires line up with boxes. */
const Wiring = ({ children }) => (
  <Wires viewBox="-2.2 -1.75 4.4 3.5" style={at(0, 0, 4.4, 3.5)} aria-hidden="true">
    {children}
  </Wires>
);

const Terminal = styled.div`
  position: absolute;
  overflow: hidden;
  border-radius: calc(var(--f) * 0.14);
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: var(--box);

  header {
    display: flex;
    align-items: center;
    gap: calc(var(--f) * 0.05);
    height: calc(var(--f) * 0.3);
    padding: 0 calc(var(--f) * 0.12);
    border-bottom: 1px solid ${({ theme }) => theme.line};
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: calc(var(--f) * 0.08);
    color: ${({ theme }) => theme.dim};
  }

  header i {
    width: calc(var(--f) * 0.07);
    height: calc(var(--f) * 0.07);
    border-radius: 50%;
    background: ${({ theme }) => theme.ok};
  }

  header i:first-child {
    background: ${({ theme }) => theme.ember};
  }

  header i:nth-child(2) {
    background: #f5b83d;
  }

  header span {
    margin-left: calc(var(--f) * 0.08);
  }
`;

const LogLine = styled(motion.div)`
  position: absolute;
  display: flex;
  align-items: center;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: calc(var(--f) * 0.095);
  white-space: nowrap;
  color: ${({ theme }) => theme.text};

  em,
  b {
    margin-right: 0.6em;
    font-style: normal;
    font-weight: 500;
  }

  em {
    color: ${({ theme }) => theme.ok};
  }

  b {
    color: ${({ theme }) => theme.accent};
  }
`;

const caret = keyframes`
  50% { opacity: 0; }
`;

const Caret = styled.i`
  display: inline-block;
  width: 0.55em;
  height: 1.05em;
  margin-left: 0.3em;
  background: ${({ theme }) => theme.accent};
  animation: ${caret} 1s steps(1) infinite;
`;

const Photo = styled.figure`
  position: absolute;
  margin: 0;
  overflow: hidden;
  border-radius: calc(var(--f) * 0.16);
  background: ${({ theme }) => theme.surface2};
  box-shadow: 0 calc(var(--f) * 0.25) calc(var(--f) * 0.7) calc(var(--f) * -0.3)
    rgba(8, 12, 24, 0.55);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
  }

  span {
    position: absolute;
    left: calc(var(--f) * 0.1);
    display: inline-flex;
    align-items: center;
    padding: calc(var(--f) * 0.04) calc(var(--f) * 0.1);
    border-radius: 999px;
    background: rgba(12, 18, 32, 0.74);
    color: #fff;
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: calc(var(--f) * 0.085);
  }

  span:first-of-type {
    top: calc(var(--f) * 0.1);
  }

  span:last-of-type {
    bottom: calc(var(--f) * 0.1);
  }
`;

/* ------------------------------------------------------------------ */
/* The six scenes                                                      */
/* ------------------------------------------------------------------ */

const ACCOUNTS = [
  ["management", "security", "log-archive", "network"],
  ["shared-svc", "staging", null, "dr"],
  ["dev", "sandbox", "tenant-a", "tenant-b"],
];

const OrgDiagram = ({ frame, tilt }) => (
  <>
    <Group style={at(0, 0, 4.42, 3.5)}>
      <span>aws organization</span>
    </Group>
    {ACCOUNTS.flatMap((row, r) =>
      row.map((name, c) =>
        name ? (
          <Box key={name} style={at((c - 1.5) * GRID, (r - 1) * GRID)}>
            <b>{name}</b>
            <span>
              <Dot />
              healthy
            </span>
            <Bars seed={r * 4 + c} />
          </Box>
        ) : null
      )
    )}
    <Frame pos={frame} tilt={tilt} label="acct/prod" />
  </>
);

const RegionDiagram = ({ frame, tilt }) => (
  <>
    <Group style={at(0, 0, 4.42, 3.5)}>
      <span>ap-south-1 · vpc</span>
    </Group>
    <Wiring>
      <path d="M -1.4 -0.99 L -0.55 -0.81 M 0 -0.99 L 0 -0.81 M 1.4 -0.99 L 0.55 -0.81" />
      <path className="flow" d="M 0 -0.39 L 0 -0.22" />
      <path className="flow" d="M -0.48 0.25 L -1.02 0.25 M 0.48 0.25 L 1.02 0.25" />
      <path d="M 0 0.72 L 0 1" />
    </Wiring>
    <Chip style={at(-1.4, -1.2, 1.2, 0.42)}>
      <b>Route 53</b>
    </Chip>
    <Chip style={at(0, -1.2, 1.2, 0.42)}>
      <b>ACM · TLS</b>
    </Chip>
    <Chip style={at(1.4, -1.2, 1.2, 0.42)}>
      <b>CloudFront</b>
    </Chip>
    <Chip $hot style={at(0, -0.6, 2.2, 0.42)}>
      <b>Application Load Balancer</b>
    </Chip>
    <Box style={at(-1.5, 0.25, 0.95, 0.86)}>
      <b>ECR</b>
      <span>images</span>
    </Box>
    <Box style={at(1.5, 0.25, 0.95, 0.86)}>
      <b>RDS</b>
      <span>MySQL</span>
    </Box>
    <Chip style={at(0, 1.2, 4, 0.4)}>
      <Dot />
      <b>CloudWatch</b>&nbsp;alarms
    </Chip>
    <Frame pos={frame} tilt={tilt} label="eks/prod" />
  </>
);

const ClusterDiagram = ({ frame, tilt }) => (
  <>
    <Group style={at(0, 0, 4.42, 3.5)}>
      <span>eks/prod · cluster</span>
    </Group>
    <Wiring>
      <path className="flow" d="M -0.9 -1.18 L -0.4 -1.18" />
      <path d="M 0.7 -0.97 C 0.7 -0.62, -1.3 -0.62, -1.3 -0.21" />
      <path className="flow" d="M 0.7 -0.97 C 0.7 -0.6, 0 -0.6, 0 -0.27" />
      <path d="M 0.7 -0.97 C 0.7 -0.62, 1.3 -0.62, 1.3 -0.21" />
    </Wiring>
    <Chip style={at(-1.45, -1.18, 1.1, 0.42)}>
      <b>git · main</b>
    </Chip>
    <Chip $hot style={at(0.7, -1.18, 2.2, 0.42)}>
      <b>ArgoCD · App of Apps</b>
    </Chip>
    {[
      ["node-a", -1.3],
      ["node-c", 1.3],
    ].map(([name, x]) => (
      <Box key={name} style={at(x, 0.22)}>
        <b>{name}</b>
        <PodDots aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </PodDots>
      </Box>
    ))}
    <Chip style={at(0, 1.2, 4, 0.4)}>
      <b>Prometheus</b>&nbsp;·&nbsp;<b>Grafana</b>&nbsp;· metrics
    </Chip>
    <Frame pos={frame} tilt={tilt} label="node-b" />
  </>
);

const PODS = [
  ["api-5d2a", null, "web-81bc", "worker-3e"],
  ["prometheus", "grafana", "argocd", "ingress"],
];

const SPARK =
  "M -0.9 1.31 L -0.62 1.25 L -0.34 1.33 L -0.06 1.21 L 0.22 1.28 L 0.5 1.17 L 0.78 1.26 L 1.06 1.2 L 1.34 1.29 L 1.62 1.22 L 1.9 1.24";

const NodeDiagram = ({ frame, tilt, active }) => (
  <>
    <Group style={at(0, 0, 4.42, 3.5)}>
      <span>node-b · kubelet</span>
    </Group>
    {PODS.flatMap((row, r) =>
      row.map((name, c) =>
        name ? (
          <Box key={name} style={at((c - 1.5) * GRID, (r - 0.5) * GRID - 0.25)}>
            <b>{name}</b>
            <span>
              <Dot />
              Running
            </span>
            <Bars seed={r * 4 + c + 3} />
          </Box>
        ) : null
      )
    )}
    <Box style={at(0, 1.2, 4, 0.52)}>
      <b>SLO · p99 latency</b>
      <span>prometheus → grafana</span>
    </Box>
    <Wiring>
      <path className="flow" d="M -0.9 1.07 L 1.9 1.07" />
      <motion.path
        className="spark"
        d={SPARK}
        initial={false}
        animate={{ pathLength: active ? 1 : 0 }}
        transition={{ duration: 1.8, delay: active ? 0.4 : 0, ease: EASE }}
      />
    </Wiring>
    <Frame pos={frame} tilt={tilt} label="pod/api-7f9c" />
  </>
);

const LOG = [
  "$ git push origin main",
  "✓ GitHub Actions: build and test",
  "✓ docker build api:7f9c",
  "✓ push image to Amazon ECR",
  "✓ manifest tag bumped",
  "✓ ArgoCD synced · Healthy",
  "$ whoami",
];

const PodDiagram = ({ frame, tilt, active }) => (
  <>
    <Terminal style={at(0, 0, 4.42, 3.5)}>
      <header>
        <i />
        <i />
        <i />
        <span>pod/api-7f9c · release log</span>
      </header>
    </Terminal>
    {LOG.map((line, i) => (
      <LogLine
        key={line}
        style={at(-0.72, -1.08 + i * 0.27, 2.6, 0.24)}
        initial={false}
        animate={{ clipPath: active ? "inset(0% 0% 0% 0%)" : "inset(0% 100% 0% 0%)" }}
        transition={{ duration: 0.4, delay: active ? 0.3 + i * 0.2 : 0, ease: "linear" }}
      >
        {line[0] === "$" ? <b>$</b> : <em>✓</em>}
        {line.slice(2)}
        {i === LOG.length - 1 && <Caret />}
      </LogLine>
    ))}
    <Frame pos={frame} tilt={tilt} label="whoami" />
  </>
);

const MeDiagram = () => (
  <Photo style={at(0, 0, 2.5, 3.1)}>
    <img src={HeroImg} alt="" />
    <span>$ whoami</span>
    <span>
      <Dot />
      open to new roles
    </span>
  </Photo>
);

// `frame` is where the next level's window sits; `tilt` is how far the camera rolls.
const LEVELS = [
  {
    crumb: "aws-org",
    name: "Organization",
    title: "The whole estate",
    text: "Production AWS across 10+ accounts, built from code with remote state and drift detection.",
    facts: [
      ["10+", "AWS accounts in production"],
      ["25+", "databases upgraded with zero downtime"],
    ],
    tone: "bg",
    frame: [0.5 * GRID, 0],
    tilt: -0.14,
    Diagram: OrgDiagram,
  },
  {
    crumb: "acct/prod",
    name: "Production account",
    title: "One account, opened up",
    text: "VPC, load balancer, DNS and TLS, provisioned with Terraform and CloudFormation so dev and prod stay in parity.",
    facts: [
      ["6+", "accounts provisioned as code"],
      ["50%", "faster provisioning"],
    ],
    tone: "surface",
    frame: [0, 0.25],
    tilt: 0.12,
    Diagram: RegionDiagram,
  },
  {
    crumb: "eks/prod",
    name: "EKS cluster",
    title: "GitOps all the way down",
    text: "ArgoCD (App of Apps) syncs every manifest from Git. No manual kubectl, no configuration drift.",
    facts: [
      ["30%", "faster deployments"],
      ["0", "manual kubectl"],
    ],
    tone: "bg",
    frame: [0, 0.22],
    tilt: -0.12,
    Diagram: ClusterDiagram,
  },
  {
    crumb: "node-b",
    name: "Worker node",
    title: "Watched against SLOs",
    text: "Prometheus, Grafana and CloudWatch track pod health, request rates and latency against defined SLIs and SLOs.",
    facts: [["40%", "lower mean time to detect"]],
    tone: "surface",
    frame: [-0.5 * GRID, -0.5 * GRID - 0.25],
    tilt: 0.14,
    Diagram: NodeDiagram,
  },
  {
    crumb: "pod/api-7f9c",
    name: "Pod",
    title: "Shipped by pipeline",
    text: "CI builds the image, pushes it to Amazon ECR and bumps the manifest tag. Jenkins gates production builds.",
    facts: [["7h → 25m", "tenant onboarding, automated"]],
    tone: "bg",
    frame: [1.3, 0.55],
    tilt: -0.1,
    Diagram: PodDiagram,
  },
  {
    crumb: "whoami",
    name: "whoami",
    title: Bio.name,
    text: "DevOps and Site Reliability Engineer. Led the incident bridge through the October 2025 AWS us-east-1 outage and brought production back within 10 hours.",
    facts: [
      ["10h", "to restore production in that outage"],
      ["80%", "lower recovery time (RTO)"],
    ],
    tone: "accent",
    Diagram: MeDiagram,
  },
];

/* ------------------------------------------------------------------ */
/* Camera maths. Points and scale+rotations are complex numbers        */
/* [re, im] in px from the stage centre.                               */
/* ------------------------------------------------------------------ */

const ONE = [1, 0];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a, b) => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
const polar = (r, angle) => [r * Math.cos(angle), r * Math.sin(angle)];
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const formatZoom = (z) => (z < 10 ? z.toFixed(1) : Math.round(z).toLocaleString("en-US"));

/** Scroll progress (0-1) to camera time: whole numbers are levels, fractions mid-zoom. */
const cameraTime = (p) => {
  const T = clamp01(p) * (LEVELS.length - 1 + LINGER);
  const k = Math.min(Math.floor(T), LEVELS.length - 1);
  const w = T - k;
  if (k === LEVELS.length - 1 || w <= HOLD) return k;
  return k + easeInOut((w - HOLD) / (1 - HOLD));
};

/**
 * Everything the camera needs for a stage of W x H px. Scene m+1 sits in
 * scene m as x -> x / lambda + C (scaled down by Z, rolled by -tilt), placed
 * so its anchor lands on the frame. P is the point the zoom is centred on,
 * which takes the frame to full screen exactly when the zoom ends.
 */
const buildRig = (W, H) => {
  const tall = W / H < 1.3;
  const Z = tall ? 5.2 : 6;
  // The free box beside (wide) or below (tall) the copy. The diagrams, 4.4 x 3.5 f, are fitted and centred in it.
  const [x0, y0, x1, y1] = tall
    ? [0.04 * W, Math.max(0.09 * H, NAV_PX) + COPY_TALL_PX + GAP_PX, 0.96 * W, H - HUD_PX]
    : [0.065 * W + Math.min(0.31 * W, 430) + GAP_PX, NAV_PX, W - METER_PX, H - HUD_PX];
  const M = Math.min(W, H, (Z * (x1 - x0)) / 4.4, (Z * (y1 - y0)) / 3.5);
  const F = M / Z;
  const win = SIGMA * M; // the window, in the nested scene's own px
  const A = [(x0 + x1 - W) / 2, (y0 + y1 - H) / 2];
  const steps = LEVELS.slice(0, -1).map(({ frame, tilt }) => {
    const lambda = polar(Z, tilt);
    const C = sub(add(A, [frame[0] * F, frame[1] * F]), div(A, lambda));
    return { lambda, C, P: div(mul(lambda, C), sub(lambda, ONE)), tilt };
  });
  return { W, H, M, Z, F, win, A, tall, steps };
};

/** Scene j's screen transform at camera time t, or null when it is out of shot. */
const placeScene = (j, t, rig) => {
  const last = rig.steps.length;
  const k = Math.min(Math.floor(t), last);
  if (j < k || j > k + 3) return null;
  let a = ONE;
  let off = [0, 0];
  if (k < last) {
    const u = t - k;
    const { tilt, P } = rig.steps[k];
    a = polar(rig.Z ** u, tilt * u);
    off = mul(sub(ONE, a), P);
  }
  for (let m = k; m < j; m += 1) {
    off = add(mul(a, rig.steps[m].C), off);
    a = div(a, rig.steps[m].lambda);
  }
  return { a, off };
};

// Self-check (development only): finishing a zoom must leave the next scene exactly full screen.
if (process.env.NODE_ENV !== "production") {
  [buildRig(1440, 900), buildRig(390, 844)].forEach((rig) => {
    rig.steps.forEach((_, k) => {
      const { a, off } = placeScene(k + 1, k + 1 - 1e-9, rig);
      const drift = Math.abs(a[0] - 1) + Math.abs(a[1]) + Math.abs(off[0]) + Math.abs(off[1]);
      console.assert(drift < 1e-3, `Dive camera drifts ${drift}px arriving at level ${k + 1}`);
    });
  });
}

const transformFor = (j, t, rig) => {
  const place = placeScene(j, t, rig);
  if (!place) return "scale(0)";
  const { a, off } = place;
  const angle = Math.atan2(a[1], a[0]);
  return `translate(${off[0]}px, ${off[1]}px) rotate(${angle}rad) scale(${Math.hypot(a[0], a[1])})`;
};

/* Nested scenes show only their framed window; it opens to full screen as we arrive. */
const clipFor = (j, t, rig) => {
  const k = Math.floor(t);
  if (j <= k) return "inset(0px 0px 0px 0px round 0px)";
  const { W, H, A, win, M } = rig;
  const left = W / 2 + A[0] - win / 2;
  const top = H / 2 + A[1] - win / 2;
  const shut = j === k + 1 ? 1 - easeInOut(clamp01((t - k - 0.45) / 0.55)) : 1;
  const px = (v) => `${(v * shut).toFixed(2)}px`;
  return `inset(${px(top)} ${px(W - left - win)} ${px(H - top - win)} ${px(left)} round ${px(0.1 * M)})`;
};

/* ------------------------------------------------------------------ */
/* Stage, scenes and HUD                                               */
/* ------------------------------------------------------------------ */

const Root = styled.section`
  position: relative;
`;

const Stage = styled.div`
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  isolation: isolate;
  background: ${({ theme }) => theme.bg};
`;

const toneOf = (theme, tone) =>
  tone === "accent"
    ? {
        bg: theme.accent,
        ink: theme.onAccent,
        sub: theme.onAccent,
        box: theme.surface,
        grid: `color-mix(in srgb, ${theme.onAccent} 14%, transparent)`,
      }
    : {
        bg: theme[tone],
        ink: theme.text,
        sub: theme.muted,
        box: tone === "surface" ? theme.bg : theme.surface,
        grid: theme.line,
      };

const Scene = styled(motion.div)`
  position: ${({ $static }) => ($static ? "relative" : "absolute")};
  inset: 0;
  height: ${({ $static }) => ($static ? "100vh" : "auto")};
  overflow: hidden;

  ${({ theme, $tone }) => {
    const c = toneOf(theme, $tone);
    return css`
      --box: ${c.box};
      --sub: ${c.sub};
      color: ${c.ink};
      background-color: ${c.bg};
      background-image: radial-gradient(
          circle at calc(50% + var(--ax)) calc(50% + var(--ay)),
          ${theme.accentSoft},
          transparent 46%
        ),
        linear-gradient(${c.grid} 1px, transparent 1px),
        linear-gradient(90deg, ${c.grid} 1px, transparent 1px);
      background-size: auto, calc(var(--f) * 0.5) calc(var(--f) * 0.5),
        calc(var(--f) * 0.5) calc(var(--f) * 0.5);
      background-position: center, calc(50% + var(--ax)) calc(50% + var(--ay)),
        calc(50% + var(--ax)) calc(50% + var(--ay));
    `;
  }}
`;

const Copy = styled.div`
  position: absolute;
  z-index: 3;
  ${({ $tall }) =>
    $tall
      ? css`
          left: 7%;
          right: 7%;
          top: max(9%, ${NAV_PX}px);
        `
      : css`
          left: 6.5%;
          width: min(31%, 430px);
          top: 50%;
          transform: translateY(-50%);
        `}

  .eyebrow {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sub);
  }

  h3 {
    margin: 12px 0 14px;
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: ${({ $tall }) => ($tall ? "26px" : "clamp(28px, 2.7vw, 42px)")};
    font-weight: 800;
    line-height: 1.02;
    letter-spacing: -0.035em;
  }

  .text {
    font-size: ${({ $tall }) => ($tall ? "14px" : "16px")};
    line-height: 1.6;
    color: var(--sub);
  }

  .cta {
    margin-top: 28px;
  }

  .cta a {
    border-color: transparent;
    background: ${({ theme }) => theme.onAccent};
    color: ${({ theme }) => theme.accent};
  }
`;

const Facts = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px 32px;
  margin-top: 26px;

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: clamp(24px, 2.2vw, 32px);
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }

  .label {
    display: block;
    max-width: 180px;
    margin-top: 6px;
    font-size: 13px;
    line-height: 1.4;
    color: var(--sub);
  }
`;

const rise = {
  hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
};

/* The words for a scene. Hidden while the scene is only a preview in a window. */
const SceneCopy = ({ level, index, active, tall }) => {
  const isLast = index === LEVELS.length - 1;
  // On phones the last scene's CTA takes the facts' room so it clears the photo; its text already says 10 hours.
  const facts = tall ? (isLast ? [] : level.facts.slice(0, 1)) : level.facts;
  return (
    <Copy $tall={tall}>
      <motion.div
        initial="hidden"
        animate={active ? "shown" : "hidden"}
        variants={{ shown: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } }, hidden: {} }}
      >
        <motion.p className="eyebrow" variants={rise}>
          Depth {pad(index)} · {level.name}
        </motion.p>
        <h3>
          <RevealText text={level.title} on={active} />
        </h3>
        <motion.p className="text" variants={rise}>
          {level.text}
        </motion.p>
        {facts.length > 0 && (
          <Facts>
            {facts.map(([value, label]) => (
              <motion.div key={label} variants={rise}>
                <strong>
                  <RollingNumber value={value} on={active} delay={0.3} />
                </strong>
                <span className="label">{label}</span>
              </motion.div>
            ))}
          </Facts>
        )}
        {isLast && (
          <motion.div className="cta" variants={rise}>
            <Button href="#Experience">
              See where I&apos;ve worked <ArrowDownward />
            </Button>
          </motion.div>
        )}
      </motion.div>
    </Copy>
  );
};

const SceneLayer = ({ index, level, t, rig, active }) => {
  const transform = useTransform(t, (v) => transformFor(index, v, rig));
  const clipPath = useTransform(t, (v) => clipFor(index, v, rig));
  const visibility = useTransform(t, (v) => (placeScene(index, v, rig) ? "visible" : "hidden"));
  const { Diagram } = level;
  return (
    <Scene $tone={level.tone} style={{ transform, clipPath, visibility, zIndex: index + 1 }}>
      <Diagram frame={level.frame} tilt={level.tilt} active={active} />
      <SceneCopy level={level} index={index} active={active} tall={rig.tall} />
    </Scene>
  );
};

const WarpLayer = styled(motion.div)`
  position: absolute;
  inset: 0;
  z-index: 30;
  pointer-events: none;
  background: repeating-conic-gradient(
    from 0deg at var(--c),
    ${({ theme }) => theme.accent} 0deg 0.35deg,
    transparent 0.35deg 4.5deg
  );
  -webkit-mask-image: radial-gradient(circle at var(--c), transparent 16%, #000 70%);
  mask-image: radial-gradient(circle at var(--c), transparent 16%, #000 70%);
`;

/* Hyperspace streaks out of the zoom's vanishing point, strongest mid-flight. */
const Warp = ({ t, rig }) => {
  const last = rig.steps.length;
  const opacity = useTransform(t, (v) => {
    const k = Math.floor(v);
    return k >= last ? 0 : Math.sin(Math.PI * (v - k)) * 0.5;
  });
  const centre = useTransform(t, (v) => {
    const { P } = rig.steps[Math.min(Math.floor(v), last - 1)];
    return `${rig.W / 2 + P[0]}px ${rig.H / 2 + P[1]}px`;
  });
  return <WarpLayer aria-hidden="true" style={{ opacity, "--c": centre }} />;
};

const HudLayer = styled.div`
  --dot: ${({ theme, $onAccent }) => ($onAccent ? theme.onAccent : theme.accent)};
  position: absolute;
  inset: 0;
  z-index: 40;
  pointer-events: none;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 11.5px;
  letter-spacing: 0.02em;
  color: ${({ theme, $onAccent }) => ($onAccent ? theme.onAccent : theme.muted)};
  transition: color 0.4s ease;
`;

const Meter = styled.ol`
  position: absolute;
  right: 28px;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  gap: 14px;
  list-style: none;

  &::before {
    content: "";
    position: absolute;
    top: 4px;
    bottom: 4px;
    right: 2.5px;
    width: 1px;
    background: currentColor;
    opacity: 0.3;
  }

  li {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    height: 16px;
    padding-right: 18px;
  }

  em {
    font-style: normal;
    white-space: nowrap;
    opacity: 0;
    transform: translateX(6px);
    transition: opacity 0.3s ease, transform 0.3s ease;
  }

  li.on em {
    opacity: 1;
    transform: none;
  }

  i {
    position: absolute;
    right: 0;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--dot);
  }
`;

const Bottom = styled.div`
  position: absolute;
  left: 4%;
  right: 4%;
  bottom: 22px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
`;

const PathRow = styled.div`
  display: flex;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  font-size: 13px;
`;

const Readout = styled.dl`
  display: grid;
  grid-template-columns: auto auto;
  gap: 3px 14px;
  text-align: right;

  dt {
    opacity: 0.7;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  dd {
    display: flex;
    justify-content: flex-end;
    gap: 0.4em;
    font-variant-numeric: tabular-nums;
    color: ${({ theme, $onAccent }) => ($onAccent ? theme.onAccent : theme.text)};
  }
`;

const bob = keyframes`
  50% { transform: translateY(4px); }
`;

const Hint = styled(motion.div)`
  position: absolute;
  left: 50%;
  bottom: 88px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};
  font-size: 12px;
  white-space: nowrap;

  svg {
    font-size: 16px;
    animation: ${bob} 1.6s ease-in-out infinite;
  }
`;

const Hud = ({ t, rig, level }) => {
  const zoom = useTransform(t, (v) => `×${formatZoom(rig.Z ** v)}`);
  const hint = useTransform(t, [0, 0.18], [1, 0]);
  const final = level === LEVELS.length - 1;
  const crumbs = LEVELS.slice(rig.tall ? Math.max(0, level - 1) : 0, level + 1);

  return (
    <HudLayer $onAccent={final} aria-hidden="true">
      {!rig.tall && (
        <Meter>
          {LEVELS.map((lv, i) => (
            <li key={lv.crumb} className={i === level ? "on" : undefined}>
              <em>{lv.name}</em>
              <span>{pad(i)}</span>
              {i === level && (
                <motion.i
                  layoutId="dive-depth"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
            </li>
          ))}
        </Meter>
      )}
      <Bottom>
        <PathRow>
          <span>~</span>
          <AnimatePresence initial={false} mode="popLayout">
            {crumbs.map((lv) => (
              <motion.span
                key={lv.crumb}
                layout="position"
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(4px)", transition: { duration: 0.18 } }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                /{lv.crumb}
              </motion.span>
            ))}
          </AnimatePresence>
        </PathRow>
        <Readout $onAccent={final}>
          <dt>depth</dt>
          <dd>
            <RollingNumber value={pad(level)} />/ {pad(LEVELS.length - 1)}
          </dd>
          <dt>zoom</dt>
          <motion.dd>{zoom}</motion.dd>
          <dt>layer</dt>
          <dd>
            <Scramble text={LEVELS[level].name} />
          </dd>
        </Readout>
      </Bottom>
      <Hint style={{ opacity: hint }}>
        Scroll to go inside <ArrowDownward />
      </Hint>
    </HudLayer>
  );
};

const ZoomDive = () => {
  const root = useRef(null);
  const stage = useRef(null);
  const [rig, setRig] = useState(null);
  const [level, setLevel] = useState(0);
  const inView = useInView(root, { margin: "-35% 0px -35% 0px" });

  useLayoutEffect(() => {
    const el = stage.current;
    const measure = () => setRig(buildRig(el.clientWidth, el.clientHeight));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] });
  const t = useTransform(scrollYProgress, cameraTime);
  // Arrive a touch early so the words start writing in as the window opens.
  useMotionValueEvent(t, "change", (v) =>
    setLevel(Math.min(Math.floor(v + 0.12), LEVELS.length - 1))
  );

  const vars = rig && { "--f": `${rig.F}px`, "--ax": `${rig.A[0]}px`, "--ay": `${rig.A[1]}px` };

  return (
    <Root
      ref={root}
      aria-label="Inside the stack"
      style={{ height: `${100 + (LEVELS.length - 1 + LINGER) * PER_LEVEL_VH}vh` }}
    >
      <Stage ref={stage} style={vars || undefined}>
        {rig &&
          LEVELS.map((lv, j) => (
            <SceneLayer
              key={lv.crumb}
              index={j}
              level={lv}
              t={t}
              rig={rig}
              active={inView && level === j}
            />
          ))}
        {rig && <Warp t={t} rig={rig} />}
        {rig && <Hud t={t} rig={rig} level={level} />}
      </Stage>
    </Root>
  );
};

/* Reduced motion: the same scenes, stacked, with no camera move. */
const StaticDive = () => {
  const [rig] = useState(() => buildRig(window.innerWidth, window.innerHeight));
  const vars = { "--f": `${rig.F}px`, "--ax": `${rig.A[0]}px`, "--ay": `${rig.A[1]}px` };
  return (
    <section aria-label="Inside the stack" style={vars}>
      {LEVELS.map((lv, j) => {
        const { Diagram } = lv;
        return (
          <Scene key={lv.crumb} $tone={lv.tone} $static>
            <Diagram frame={lv.frame} tilt={lv.tilt} active />
            <SceneCopy level={lv} index={j} active tall={rig.tall} />
          </Scene>
        );
      })}
    </section>
  );
};

const Dive = () => (useReducedMotion() ? <StaticDive /> : <ZoomDive />);

export default Dive;
