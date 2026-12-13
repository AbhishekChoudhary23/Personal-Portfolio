import React, { useRef } from "react";
import styled from "styled-components";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { Bio } from "../data";
import { Container, EASE, RollingNumber, Section } from "./primitives";

const Text = styled.p`
  max-width: 980px;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(22px, 2.7vw, 38px);
  font-weight: 600;
  line-height: 1.22;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.text};
`;

const Word = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }}>
      {children}{" "}
    </motion.span>
  );
};

const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: 80px;
  border-top: 1px solid ${({ theme }) => theme.line};

  @media (max-width: 820px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const Stat = styled(motion.div)`
  display: flex;
  flex-direction: column-reverse;
  gap: 8px;
  padding: 26px 24px 0 0;

  dd {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: clamp(30px, 3.2vw, 46px);
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1;
    white-space: nowrap;
    color: ${({ theme }) => theme.text};
  }

  dt {
    font-size: 14px;
    color: ${({ theme }) => theme.muted};
  }
`;

/* Lifts in, then its digits spin up like an odometer. */
const StatItem = ({ stat, index }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  return (
    <Stat
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, delay: index * 0.08, ease: EASE }}
    >
      <dt>{stat.label}</dt>
      <dd>
        <RollingNumber value={stat.value} on={inView} delay={0.15 + index * 0.08} />
      </dd>
    </Stat>
  );
};

/**
 * The summary, read aloud by the scrollbar: each word brightens as it passes
 * through the middle of the screen. Then the numbers roll in.
 */
const Statement = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.4"] });
  const words = Bio.description.split(" ");

  return (
    <Section aria-label="Profile">
      <Container>
        <Text ref={ref} aria-label={Bio.description}>
          <span aria-hidden="true">
            {words.map((word, i) => (
              <Word
                key={`${word}-${i}`}
                progress={scrollYProgress}
                range={[i / words.length, (i + 1) / words.length]}
              >
                {word}
              </Word>
            ))}
          </span>
        </Text>

        <Stats>
          {Bio.stats.map((stat, i) => (
            <StatItem key={stat.label} stat={stat} index={i} />
          ))}
        </Stats>
      </Container>
    </Section>
  );
};

export default Statement;
