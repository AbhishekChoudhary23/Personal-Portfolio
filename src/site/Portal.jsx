import React, { useLayoutEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { projects } from "../data";
import { Container, Lead, RevealText, Section, Title } from "./primitives";

const WORD = "WORK";
const MAX_ZOOM = 48;
const FAMILY = '"Schibsted Grotesk", system-ui, sans-serif';
const font = (size) => `800 ${size}px ${FAMILY}`;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);
const LEAD = "Platforms and pipelines first, then the front-end projects that came before.";

/** Lays WORD out one letter at a time, so the centre of the O's hole is known exactly. */
const layoutWord = (W, H) => {
  const ctx = document.createElement("canvas").getContext("2d");
  const chars = WORD.split("");
  ctx.font = font(100);
  const perPx = chars.reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) / 100;
  const size = Math.min((W * 0.84) / perPx, H * 0.56);
  ctx.font = font(size);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const o = ctx.measureText("O");
  let x = (W - widths.reduce((a, b) => a + b, 0)) / 2;
  const letters = chars.map((ch, i) => {
    const left = x;
    x += widths[i];
    return { ch, x: left };
  });
  const oLeft = letters[chars.indexOf("O")].x;
  return {
    W,
    H,
    size,
    // Baseline chosen so the O's ink is centred vertically on the stage.
    baseline: H / 2 + (o.actualBoundingBoxAscent - o.actualBoundingBoxDescent) / 2,
    letters,
    origin: `${oLeft + (o.actualBoundingBoxRight - o.actualBoundingBoxLeft) / 2}px ${H / 2}px`,
  };
};

const Root = styled.section`
  position: relative;
  height: 250vh;
`;

const Stage = styled.div`
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
`;

const World = styled(motion.div)`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  text-align: center;
  background: radial-gradient(60% 60% at 50% 50%, ${({ theme }) => theme.accentSoft}, transparent 70%),
    ${({ theme }) => theme.bg};
`;

const Head = styled.div`
  position: relative;
  z-index: 1;
  padding: 0 24px;
`;

const Eyebrow = styled.p`
  margin-bottom: 18px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
`;

const ShotBox = styled(motion.div)`
  position: absolute;
  width: clamp(120px, 15vw, 230px);
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid ${({ theme }) => theme.line};
  background: ${({ theme }) => theme.surface};
  box-shadow: ${({ theme }) => theme.shadow};

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
  }
`;

const Slab = styled(motion.svg)`
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;

  .slab {
    fill: ${({ theme }) => theme.accent};
  }
`;

const Cue = styled(motion.p)`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 9%;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.onAccent};
  pointer-events: none;
`;

const SPOTS = [
  { left: "6%", top: "11%", r: -7 },
  { left: "75%", top: "8%", r: 6 },
  { left: "79%", top: "63%", r: -5 },
  { left: "8%", top: "66%", r: 8 },
  { left: "43%", top: "77%", r: -3 },
];

/* Project thumbnails floating around the heading; they settle as you fly in. */
const Shot = ({ project, index, progress }) => {
  const spot = SPOTS[index];
  const sign = index % 2 ? 1 : -1;
  const rotate = useTransform(progress, [0.05, 0.8], [spot.r * 2.5, spot.r]);
  const y = useTransform(progress, [0, 1], [70 * sign, -50 * sign]);
  const logo = project.image?.endsWith(".svg");
  return (
    <ShotBox style={{ left: spot.left, top: spot.top, rotate, y }}>
      <img
        src={project.image}
        alt=""
        loading="lazy"
        style={logo ? { objectFit: "contain", padding: "14%" } : undefined}
        onError={(e) => {
          e.currentTarget.style.visibility = "hidden";
        }}
      />
    </ShotBox>
  );
};

/**
 * A slab of colour with WORK cut out of it. Scrolling dives the camera into
 * the hole of the O until it swallows the screen; on the other side is the
 * projects heading, which hands straight over to the list below.
 */
const PortalZoom = () => {
  const root = useRef(null);
  const stage = useRef(null);
  const [word, setWord] = useState(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const el = stage.current;
    let alive = true;
    const measure = () => {
      if (alive) setWord(layoutWord(el.clientWidth, el.clientHeight));
    };
    measure();
    // Re-measure once the display face has loaded; fallback metrics differ.
    if (document.fonts) document.fonts.load(font(100)).then(measure, () => {});
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] });
  const zoom = useTransform(scrollYProgress, (p) => MAX_ZOOM ** smooth(clamp01((p - 0.06) / 0.7)));
  const slabShown = useTransform(zoom, (z) => (z < MAX_ZOOM * 0.85 ? "visible" : "hidden"));
  const worldScale = useTransform(scrollYProgress, [0.04, 0.7], [1.5, 1]);
  const cue = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  useMotionValueEvent(scrollYProgress, "change", (p) => setOpen(p > 0.4));

  return (
    <Root id="Projects" ref={root}>
      <Stage ref={stage}>
        <World style={{ scale: worldScale }}>
          {projects.slice(0, SPOTS.length).map((p, i) => (
            <Shot key={p.id} project={p} index={i} progress={scrollYProgress} />
          ))}
          <Head>
            <Eyebrow>{String(projects.length).padStart(2, "0")} projects</Eyebrow>
            <Title>
              <RevealText text="Selected work" on={open} />
            </Title>
            <Lead style={{ margin: "18px auto 0" }}>{LEAD}</Lead>
          </Head>
        </World>
        {word && (
          <Slab
            aria-hidden="true"
            viewBox={`0 0 ${word.W} ${word.H}`}
            style={{ scale: zoom, visibility: slabShown, transformOrigin: word.origin }}
          >
            <defs>
              <mask
                id="work-portal-mask"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={word.W}
                height={word.H}
              >
                <rect width={word.W} height={word.H} fill="#fff" />
                {word.letters.map((l) => (
                  <text
                    key={l.ch}
                    x={l.x}
                    y={word.baseline}
                    fontSize={word.size}
                    fontWeight="800"
                    fontFamily={FAMILY}
                    fill="#000"
                  >
                    {l.ch}
                  </text>
                ))}
              </mask>
            </defs>
            <rect className="slab" width={word.W} height={word.H} mask="url(#work-portal-mask)" />
          </Slab>
        )}
        <Cue aria-hidden="true" style={{ opacity: cue }}>
          Scroll into the work
        </Cue>
      </Stage>
    </Root>
  );
};

const PortalStatic = () => (
  <Section id="Projects" style={{ paddingBottom: 0 }}>
    <Container>
      <Title>
        <RevealText text="Selected work" />
      </Title>
      <Lead>{LEAD}</Lead>
    </Container>
  </Section>
);

const Portal = () => (useReducedMotion() ? <PortalStatic /> : <PortalZoom />);

export default Portal;
