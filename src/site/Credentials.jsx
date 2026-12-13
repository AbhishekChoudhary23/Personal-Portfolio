import React from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { ArrowOutward } from "@mui/icons-material";
import { certifications, education } from "../data";
import { Container, EASE, RevealText, Section, Title } from "./primitives";

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 64px;

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`;

const Cert = styled(motion.a)`
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 28px;
  text-decoration: none;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid ${({ theme }) => theme.line};
  background: ${({ theme }) => theme.surface};
  transition: border-color 0.25s ease;

  img {
    width: 96px;
    height: 96px;
    flex-shrink: 0;
    object-fit: contain;
    transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
  }

  h3 {
    font-size: 17px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.015em;
    color: ${({ theme }) => theme.text};
  }

  p {
    margin-top: 6px;
    font-size: 14px;
    color: ${({ theme }) => theme.muted};
  }

  span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: 14px;
    font-size: 14px;
    font-weight: 600;
    color: ${({ theme }) => theme.accent};
  }

  svg {
    font-size: 16px;
  }

  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }

  &:hover img {
    transform: rotate(-6deg) scale(1.06);
  }

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const Sub = styled.h3`
  margin-top: 112px;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(24px, 2.6vw, 34px);
  font-weight: 800;
  letter-spacing: -0.04em;
  color: ${({ theme }) => theme.text};
`;

const Schools = styled.ol`
  list-style: none;
  margin-top: 32px;
  border-top: 1px solid ${({ theme }) => theme.line};
`;

const School = styled(motion.li)`
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr) auto;
  gap: 32px;
  padding: 32px 0;
  border-bottom: 1px solid ${({ theme }) => theme.line};

  time {
    font-size: 14px;
    color: ${({ theme }) => theme.dim};
  }

  h4 {
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: ${({ theme }) => theme.text};
  }

  p {
    margin-top: 6px;
    font-size: 14.5px;
    line-height: 1.6;
    color: ${({ theme }) => theme.muted};
  }

  strong {
    font-size: 14.5px;
    font-weight: 600;
    white-space: nowrap;
    color: ${({ theme }) => theme.text};
  }

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    gap: 8px;
  }
`;

const rise = (i) => ({
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -10% 0px" },
  transition: { duration: 0.9, delay: i * 0.08, ease: EASE },
});

const Credentials = () => (
  <Section id="Credentials">
    <Container>
      <Title>
        <RevealText text="Credentials" />
      </Title>

      <Grid>
        {certifications.map((c, i) => (
          <Cert key={c.id} href={c.link} target="_blank" rel="noopener noreferrer" {...rise(i)}>
            <img src={c.image} alt="" loading="lazy" />
            <div>
              <h3>{c.name}</h3>
              <p>{c.date}</p>
              <span>
                Verify on Credly <ArrowOutward />
              </span>
            </div>
          </Cert>
        ))}
      </Grid>

      <Sub>
        <RevealText text="Education" />
      </Sub>
      <Schools>
        {education.map((e, i) => (
          <School key={e.id} {...rise(i)}>
            <time>{e.date}</time>
            <div>
              <h4>{e.degree}</h4>
              <p>{e.school}</p>
            </div>
            <strong>{e.grade}</strong>
          </School>
        ))}
      </Schools>
    </Container>
  </Section>
);

export default Credentials;
