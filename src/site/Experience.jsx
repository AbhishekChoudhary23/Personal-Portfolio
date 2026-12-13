import React, { useRef } from "react";
import styled from "styled-components";
import { motion, useScroll, useTransform } from "framer-motion";
import { experiences } from "../data";
import { Container, FadeUp, Lead, RevealText, Section, Title, useMediaQuery } from "./primitives";

const Stack = styled.div`
  margin-top: 64px;
`;

/* Each slot is a screen tall; its card sticks and the next one slides over it. */
const Slot = styled.div`
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  align-items: center;

  @media (max-width: 899px) {
    position: static;
    height: auto;
    margin-bottom: 16px;
  }
`;

const Card = styled(motion.article)`
  position: relative;
  width: 100%;
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 40px;
  padding: 36px;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid ${({ theme }) => theme.line};
  background: ${({ theme }) => theme.surface};
  box-shadow: ${({ theme }) => theme.shadow};
  transform-origin: top center;

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 24px;
  }
`;

const Side = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;

  img {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    object-fit: contain;
    background: ${({ theme }) => theme.surface2};
    padding: 6px;
  }

  h3 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.1;
    color: ${({ theme }) => theme.text};
  }

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.muted};
  }

  time {
    font-size: 13px;
    font-weight: 600;
    color: ${({ theme }) => theme.accent};
  }
`;

const Body = styled.div`
  > p {
    font-size: 15.5px;
    line-height: 1.65;
    color: ${({ theme }) => theme.muted};
  }
`;

const Points = styled.ul`
  list-style: none;
  margin-top: 22px;
  display: grid;
  gap: 12px;

  li {
    position: relative;
    padding-left: 20px;
    font-size: 14.5px;
    line-height: 1.6;
    color: ${({ theme }) => theme.muted};

    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0.7em;
      width: 8px;
      height: 2px;
      background: ${({ theme }) => theme.accent};
    }
  }

  strong {
    color: ${({ theme }) => theme.text};
    font-weight: 600;
  }
`;

const Tags = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 24px;

  li {
    padding: 5px 12px;
    font-size: 13px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.accentSoft};
    color: ${({ theme }) => theme.accent};
  }
`;

/* "Label: detail" highlights render the label in bold. */
const Point = ({ text }) => {
  const at = text.indexOf(": ");
  if (at < 0 || at > 40) return <li>{text}</li>;
  return (
    <li>
      <strong>{text.slice(0, at)}.</strong> {text.slice(at + 2)}
    </li>
  );
};

const Job = ({ job, index, total, progress, stacked }) => {
  // Cards further down the stack shrink a little more once covered.
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.045]);
  const [company, place] = job.company.split(" • ");

  const card = (
    <Card
      style={stacked ? { scale, top: index * 28 } : undefined}
    >
      <Side>
        {job.img && <img src={job.img} alt="" loading="lazy" />}
        <time>{job.date}</time>
        <h3>{job.role}</h3>
        <p>
          {company}
          {place && (
            <>
              <br />
              {place}
            </>
          )}
        </p>
      </Side>
      <Body>
        <p>{job.desc}</p>
        {job.highlights?.length > 0 && (
          <Points>
            {job.highlights.slice(0, 4).map((h) => (
              <Point key={h} text={h} />
            ))}
          </Points>
        )}
        {job.skills?.length > 0 && (
          <Tags>
            {job.skills.slice(0, 8).map((s) => (
              <li key={s}>{s}</li>
            ))}
          </Tags>
        )}
      </Body>
    </Card>
  );

  return <Slot>{stacked ? card : <FadeUp>{card}</FadeUp>}</Slot>;
};

/**
 * Experience as a deck: every role sticks to the screen, the next one slides
 * up over it, and the ones underneath shrink back. Plain list on phones.
 */
const Experience = () => {
  const stacked = useMediaQuery("(min-width: 900px)");
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <Section id="Experience" style={{ paddingBottom: stacked ? 0 : undefined }}>
      <Container>
        <Title>
          <RevealText text="Where I've worked" />
        </Title>
        <Lead>Two years running production on AWS, and the internships before it.</Lead>
        <Stack ref={ref}>
          {experiences.map((job, i) => (
            <Job
              key={job.id}
              job={job}
              index={i}
              total={experiences.length}
              progress={scrollYProgress}
              stacked={stacked}
            />
          ))}
        </Stack>
      </Container>
    </Section>
  );
};

export default Experience;
