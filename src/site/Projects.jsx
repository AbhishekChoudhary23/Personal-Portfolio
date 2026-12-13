import React, { useRef, useState } from "react";
import styled from "styled-components";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowOutward, GitHub } from "@mui/icons-material";
import { projects } from "../data";
import { Container, EASE, Section } from "./primitives";

const List = styled.div`
  display: grid;
  gap: 120px;

  @media (max-width: 899px) {
    gap: 72px;
  }
`;

const Row = styled.article`
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 56px;
  align-items: center;

  &:nth-child(even) > :first-child {
    order: 2;
  }

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
    gap: 28px;

    &:nth-child(even) > :first-child {
      order: 0;
    }
  }
`;

const Media = styled(motion.div)`
  position: relative;
  aspect-ratio: 16 / 11;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.surface2};
`;

const Shot = styled(motion.img)`
  width: 100%;
  height: 100%;
  object-fit: ${({ $logo }) => ($logo ? "contain" : "cover")};
  object-position: top center;
  padding: ${({ $logo }) => ($logo ? "18%" : "0")};
`;

const Index = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.accent};
  font-variant-numeric: tabular-nums;
`;

const Name = styled.h3`
  margin: 14px 0 18px;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(22px, 2.3vw, 30px);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.035em;
  color: ${({ theme }) => theme.text};
`;

const Desc = styled.p`
  font-size: 15px;
  line-height: 1.65;
  color: ${({ theme }) => theme.muted};
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Tags = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-top: 20px;
  font-size: 13px;
  color: ${({ theme }) => theme.dim};
`;

const Links = styled.div`
  display: flex;
  gap: 24px;
  margin-top: 28px;

  a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14.5px;
    font-weight: 600;
    color: ${({ theme }) => theme.text};
    text-decoration: none;
    border-bottom: 1px solid ${({ theme }) => theme.lineStrong};
    padding-bottom: 3px;
    transition: color 0.2s ease, border-color 0.2s ease;
  }

  a:hover {
    color: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
  }

  svg {
    font-size: 17px;
  }
`;

/* The image wipes open from the bottom as it enters, then drifts inside its frame. */
const Project = ({ project, index }) => {
  const ref = useRef(null);
  const [broken, setBroken] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const logo = project.image?.endsWith(".svg");

  return (
    <Row ref={ref}>
      <Media
        initial={{ clipPath: "inset(30% 8% 30% 8% round 22px)", opacity: 0.4 }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0% round 22px)", opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -20% 0px" }}
        transition={{ duration: 1.2, ease: EASE }}
      >
        {!broken && project.image && (
          <Shot
            src={project.image}
            alt=""
            loading="lazy"
            $logo={logo}
            style={{ y, scale: logo ? 1 : 1.18 }}
            onError={() => setBroken(true)}
          />
        )}
      </Media>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
      >
        <Index>
          {String(index + 1).padStart(2, "0")} / {project.date}
        </Index>
        <Name>{project.title}</Name>
        <Desc>{project.description}</Desc>
        <Tags>
          {project.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </Tags>
        <Links>
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer">
              <GitHub /> Source
            </a>
          )}
          {project.webapp && (
            <a href={project.webapp} target="_blank" rel="noopener noreferrer">
              Live site <ArrowOutward />
            </a>
          )}
        </Links>
      </motion.div>
    </Row>
  );
};

/* The heading lives in the WORK portal above, which hands straight over to this list. */
const Projects = () => (
  <Section style={{ paddingTop: 48 }}>
    <Container>
      <List>
        {projects.map((p, i) => (
          <Project key={p.id} project={p} index={i} />
        ))}
      </List>
    </Container>
  </Section>
);

export default Projects;
