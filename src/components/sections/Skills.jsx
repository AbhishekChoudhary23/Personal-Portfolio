import React, { useCallback, useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { motion, useInView, useScroll, useSpring } from "framer-motion";
import { skills } from "../../data";
import Section from "../common/SectionLayout";
import { glass } from "../common/CardStyles";

const groupId = (title) => `skills-${title.replace(/\W+/g, "-")}`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  gap: 40px;
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

/* Sticky status board: how many components have come online so far. */
const Board = styled.aside`
  ${glass}
  position: sticky;
  top: 104px;
  padding: 22px;
  border-radius: ${({ theme }) => theme.radius.lg};

  @media (max-width: 900px) {
    position: static;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 18px;
  }
`;

const Big = styled.p`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 56px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;
  color: ${({ theme }) => theme.text};

  span {
    color: ${({ theme }) => theme.textDim};
  }

  @media (max-width: 900px) {
    font-size: 30px;
  }
`;

const BoardLabel = styled.p`
  margin-top: 6px;
  font-size: 14px;
  color: ${({ theme }) => theme.textMuted};

  @media (max-width: 900px) {
    margin-top: 0;
  }
`;

const Meter = styled.span`
  display: block;
  height: 6px;
  margin-top: 16px;
  border-radius: 3px;
  overflow: hidden;
  background: ${({ theme }) => theme.border};

  &::after {
    content: "";
    display: block;
    height: 100%;
    width: ${({ $value }) => $value}%;
    background: ${({ theme }) => theme.gradient};
    transition: width 0.5s ease;
  }

  @media (max-width: 900px) {
    flex: 1;
    margin-top: 0;
  }
`;

const MiniMap = styled.ul`
  list-style: none;
  margin-top: 18px;
  display: grid;
  gap: 2px;

  button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px;
    border: none;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: none;
    text-align: left;
    font-size: 13.5px;
    color: ${({ theme }) => theme.textMuted};
    cursor: pointer;

    &:hover {
      background: ${({ theme }) => theme.surfaceHover};
      color: ${({ theme }) => theme.text};
    }
  }

  @media (max-width: 900px) {
    display: none;
  }
`;

const Dot = styled.span`
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ theme, $up }) => ($up ? theme.ok : theme.border)};
  box-shadow: ${({ theme, $up }) => ($up ? `0 0 10px ${theme.ok}` : "none")};
  transition: background 0.3s ease, box-shadow 0.3s ease;
`;

/* The list, with a rail that fills as you scroll through it. */
const Track = styled.div`
  position: relative;
  padding-left: 34px;
  display: grid;
  gap: 16px;

  @media (max-width: 560px) {
    padding-left: 24px;
  }
`;

const Rail = styled.div`
  position: absolute;
  left: 11px;
  top: 12px;
  bottom: 12px;
  width: 2px;
  border-radius: 1px;
  background: ${({ theme }) => theme.border};
  overflow: hidden;

  @media (max-width: 560px) {
    left: 5px;
  }
`;

const RailFill = styled(motion.div)`
  position: absolute;
  inset: 0;
  transform-origin: top;
  background: ${({ theme }) => theme.gradient};
`;

const Card = styled(motion.article)`
  ${glass}
  position: relative;
  padding: 20px 22px;
  border-radius: ${({ theme }) => theme.radius.lg};
  scroll-margin-top: 120px;

  @media (max-width: 560px) {
    padding: 16px;
  }
`;

const Node = styled.span`
  position: absolute;
  left: -29px;
  top: 26px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid ${({ theme, $up }) => ($up ? theme.ok : theme.borderStrong)};
  background: ${({ theme, $up }) => ($up ? theme.ok : theme.bg)};
  box-shadow: ${({ theme, $up }) => ($up ? `0 0 14px ${theme.ok}` : "none")};
  transition: all 0.35s ease;

  @media (max-width: 560px) {
    left: -24px;
  }
`;

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 14px;
  margin-bottom: 14px;
`;

const Name = styled.h3`
  flex: 1;
  min-width: 180px;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.text};
`;

const Count = styled.span`
  font-size: 13px;
  color: ${({ theme }) => theme.textDim};
`;

const blink = keyframes`
  50% { opacity: 0.25; }
`;

/* Amber "Starting" until the card has booted, then "Operational". */
const Status = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 500;
  color: ${({ theme, $up }) => ($up ? theme.ok : theme.warn)};
  transition: color 0.3s ease;

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    animation: ${({ $up }) => ($up ? "none" : blink)} 0.8s ease-in-out infinite;
  }
`;

const Chips = styled(motion.ul)`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Chip = styled(motion.li)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  font-size: 13.5px;
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.surface};
  transition: border-color 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primaryGlow};
  }
`;

const Icon = styled.img`
  width: 18px;
  height: 18px;
  object-fit: contain;
`;

/** Decorative icon; dropped from the tree if the remote SVG fails to load. */
const SkillIcon = ({ src }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <Icon src={src} alt="" loading="lazy" onError={() => setFailed(true)} />;
};

const chips = {
  hidden: {},
  shown: { transition: { delayChildren: 0.25, staggerChildren: 0.04 } },
};
const chip = {
  hidden: { opacity: 0, y: 10, scale: 0.9 },
  shown: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 420, damping: 26 } },
};

/**
 * One skill group: rises out of a blur when scrolled to, pops its tools in,
 * shows "Starting" for a beat, then reports itself online.
 */
const SkillCard = ({ group, up, onOnline }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });

  useEffect(() => {
    if (!inView) return undefined;
    const t = setTimeout(() => onOnline(group.title), 700);
    return () => clearTimeout(t);
  }, [inView, group.title, onOnline]);

  return (
    <Card
      ref={ref}
      id={groupId(group.title)}
      initial={{ opacity: 0, y: 48, scale: 0.97, filter: "blur(8px)" }}
      animate={inView ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" } : undefined}
      transition={{ duration: 0.7, ease: [0.21, 0.6, 0.35, 1] }}
    >
      <Node $up={up} aria-hidden="true" />
      <Head>
        <Name>{group.title}</Name>
        <Count>{group.skills.length} tools</Count>
        <Status $up={up}>{up ? "Operational" : "Starting"}</Status>
      </Head>
      <Chips variants={chips} initial="hidden" animate={inView ? "shown" : "hidden"}>
        {group.skills.map((item) => (
          <Chip key={item.name} variants={chip} whileHover={{ y: -3 }}>
            {item.image && <SkillIcon src={item.image} />}
            {item.name}
          </Chip>
        ))}
      </Chips>
    </Card>
  );
};

const Skills = () => {
  const track = useRef(null);
  const [online, setOnline] = useState(() => new Set());
  const markOnline = useCallback(
    (title) => setOnline((prev) => new Set(prev).add(title)),
    []
  );

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start 75%", "end 60%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });

  const share = Math.round((online.size / skills.length) * 100);

  return (
    <Section
      id="Skills"
      title="Skills"
      description="Core Cloud, DevOps, SRE, Infrastructure as Code, and Software Engineering skills developed across production environments."
    >
      <Layout>
        <Board aria-live="polite">
          <div>
            <Big>
              {online.size}
              <span>/{skills.length}</span>
            </Big>
            <BoardLabel>components online</BoardLabel>
          </div>
          <Meter $value={share} aria-hidden="true" />
          <MiniMap aria-label="Jump to a skill group">
            {skills.map((g) => (
              <li key={g.title}>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById(groupId(g.title))
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                >
                  <Dot $up={online.has(g.title)} />
                  {g.title}
                </button>
              </li>
            ))}
          </MiniMap>
        </Board>

        <Track ref={track}>
          <Rail aria-hidden="true">
            <RailFill style={{ scaleY: fill }} />
          </Rail>
          {skills.map((group) => (
            <SkillCard
              key={group.title}
              group={group}
              up={online.has(group.title)}
              onOnline={markOnline}
            />
          ))}
        </Track>
      </Layout>
    </Section>
  );
};

export default Skills;
