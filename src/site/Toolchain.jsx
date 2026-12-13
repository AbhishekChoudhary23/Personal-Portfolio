import React, { useLayoutEffect, useRef, useState } from "react";
import styled from "styled-components";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { skills } from "../data";
import { Container, FadeUp, Lead, RevealText, Title, useMediaQuery } from "./primitives";

const Pin = styled.section`
  position: relative;
`;

const Sticky = styled.div`
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 48px;
  overflow: hidden;
`;

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
`;

const Bar = styled.div`
  width: 220px;
  height: 2px;
  background: ${({ theme }) => theme.line};
  overflow: hidden;
`;

const BarFill = styled(motion.div)`
  height: 100%;
  transform-origin: left;
  background: ${({ theme }) => theme.accent};
`;

const Track = styled(motion.ul)`
  display: flex;
  gap: 20px;
  list-style: none;
  padding: 0 max(32px, calc((100vw - 1200px) / 2 + 32px));
  width: max-content;
`;

const Card = styled.li`
  flex-shrink: 0;
  width: 310px;
  min-height: 330px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid ${({ theme }) => theme.line};
  background: ${({ theme }) => theme.surface};

  h3 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 21px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.025em;
    color: ${({ theme }) => theme.text};
  }

  @media (max-width: 899px) {
    width: auto;
    min-height: 0;
  }
`;

const Count = styled.span`
  font-size: 13px;
  color: ${({ theme }) => theme.dim};
`;

const Tools = styled.ul`
  list-style: none;
  display: grid;
  gap: 2px;
  margin-top: auto;

  li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 0;
    font-size: 14px;
    color: ${({ theme }) => theme.muted};
    border-top: 1px solid ${({ theme }) => theme.line};
  }

  img {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
`;

const Stack = styled.ul`
  display: grid;
  gap: 16px;
  margin-top: 48px;
  list-style: none;
`;

const Icon = ({ src }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span style={{ width: 20 }} aria-hidden="true" />;
  return <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />;
};

const SkillCard = ({ group }) => (
  <Card>
    <div>
      <Count>{group.skills.length} tools</Count>
      <h3>{group.title}</h3>
    </div>
    <Tools>
      {group.skills.map((s) => (
        <li key={s.name}>
          <Icon src={s.image} />
          {s.name}
        </li>
      ))}
    </Tools>
  </Card>
);

const Heading = ({ children }) => (
  <Head>
    <div>
      <Title>
        <RevealText text="The toolchain" />
      </Title>
      <Lead>What I reach for to build, ship and run production systems.</Lead>
    </div>
    {children}
  </Head>
);

/**
 * Wide screens: the section pins and vertical scrolling slides the skill
 * cards sideways, so the whole toolchain passes by in one continuous move.
 * Narrow screens get a plain stacked list.
 */
const Toolchain = () => {
  const wide = useMediaQuery("(min-width: 900px)");
  const pin = useRef(null);
  const track = useRef(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    if (!wide || !track.current) return undefined;
    const measure = () =>
      setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [wide]);

  const { scrollYProgress } = useScroll({ target: pin, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);

  if (!wide) {
    return (
      <section id="Skills" style={{ padding: "96px 0" }}>
        <Container>
          <Heading />
          <Stack>
            {skills.map((group, i) => (
              <FadeUp key={group.title} delay={(i % 2) * 0.05}>
                <SkillCard group={group} />
              </FadeUp>
            ))}
          </Stack>
        </Container>
      </section>
    );
  }

  return (
    <Pin id="Skills" ref={pin} style={{ height: `calc(100vh + ${distance}px)` }}>
      <Sticky>
        <Container>
          <Heading>
            <Bar aria-hidden="true">
              <BarFill style={{ scaleX: smooth }} />
            </Bar>
          </Heading>
        </Container>
        <Track ref={track} style={{ x }}>
          {skills.map((group) => (
            <SkillCard key={group.title} group={group} />
          ))}
        </Track>
      </Sticky>
    </Pin>
  );
};

export default Toolchain;
