import React, { useRef } from "react";
import styled from "styled-components";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const ROWS = [
  ["AWS", "Kubernetes", "Terraform", "ArgoCD", "Docker", "Prometheus", "Grafana"],
  ["GitOps", "Jenkins", "GitHub Actions", "Python", "Linux", "CloudFormation", "Helm"],
];

const Band = styled.section`
  padding: 28px 0;
  overflow: hidden;
  border-block: 1px solid ${({ theme }) => theme.line};
`;

const Row = styled(motion.div)`
  display: flex;
  white-space: nowrap;
  width: max-content;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(30px, 4.6vw, 64px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.1;
  color: ${({ theme, $outline }) => ($outline ? "transparent" : theme.text)};
  -webkit-text-stroke: ${({ theme, $outline }) => ($outline ? `1.5px ${theme.lineStrong}` : "0")};

  span {
    padding-right: 0.5em;
  }

  span::after {
    content: "/";
    margin-left: 0.5em;
    color: ${({ theme }) => theme.accent};
    -webkit-text-stroke: 0;
  }
`;

const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/* One row drifts on its own; scrolling speeds it up and flips its direction. */
const Lane = ({ words, base, velocity, outline }) => {
  const offset = useMotionValue(0);
  const direction = useRef(1);
  const boost = useTransform(velocity, [-2000, 0, 2000], [-5, 0, 5], { clamp: false });
  // Four copies of the words; wrapping at -25% shifts by exactly one copy, so the loop is seamless.
  const x = useTransform(offset, (v) => `${wrap(-25, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    const b = boost.get();
    if (b < 0) direction.current = -1;
    else if (b > 0) direction.current = 1;
    offset.set(offset.get() + direction.current * base * (delta / 1000) * (1 + Math.abs(b)));
  });

  return (
    <Row style={{ x }} $outline={outline} aria-hidden="true">
      {[0, 1, 2, 3].flatMap((copy) =>
        words.map((w) => <span key={`${copy}-${w}`}>{w}</span>)
      )}
    </Row>
  );
};

const Marquee = () => {
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });

  return (
    <Band aria-label="Core tools">
      <Lane words={ROWS[0]} base={-2} velocity={velocity} />
      <Lane words={ROWS[1]} base={2} velocity={velocity} outline />
    </Band>
  );
};

export default Marquee;
