import React, { useRef } from "react";
import styled, { keyframes } from "styled-components";
import { motion, useScroll, useTransform } from "framer-motion";
import { DescriptionOutlined } from "@mui/icons-material";
import { Bio } from "../data";
import HeroImg from "../assets/images/Abhishek-hero-960.jpg";
import HeroImgSmall from "../assets/images/Abhishek-hero-480.jpg";
import { Button, Container, EASE } from "./primitives";

const Root = styled.section`
  position: relative;
  min-height: 100vh;
  padding: 132px 0 72px;
  overflow: clip;

  @media (max-width: 768px) {
    padding: 112px 0 56px;
  }
`;

const Meta = styled(motion.div)`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px 24px;
  font-size: 14px;
  color: ${({ theme }) => theme.muted};
`;

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 currentColor; }
  70%, 100% { box-shadow: 0 0 0 8px transparent; }
`;

const Available = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: ${({ theme }) => theme.text};

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    flex-shrink: 0;
    border-radius: 50%;
    background: ${({ theme }) => theme.ok};
    color: ${({ theme }) => theme.ok};
    animation: ${pulse} 2.2s infinite;
  }
`;

const Name = styled(motion.h1)`
  margin: 28px 0 0 -0.04em;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(52px, 9.4vw, 142px);
  font-weight: 800;
  line-height: 0.86;
  letter-spacing: -0.055em;
  color: ${({ theme }) => theme.text};
`;

const Line = styled.span`
  display: block;
  overflow: hidden;
  padding-bottom: 0.06em;
`;

const Letter = styled(motion.span)`
  display: inline-block;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 48px;
  align-items: end;
  margin-top: 40px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Summary = styled(motion.p)`
  max-width: 560px;
  font-size: clamp(16px, 1.25vw, 18.5px);
  line-height: 1.55;
  color: ${({ theme }) => theme.muted};

  strong {
    color: ${({ theme }) => theme.text};
    font-weight: 600;
  }
`;

const Actions = styled(motion.div)`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
`;

const Frame = styled(motion.figure)`
  position: relative;
  aspect-ratio: 4 / 5;
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
  background: ${({ theme }) => theme.surface2};

  @media (max-width: 900px) {
    max-width: 340px;
  }
`;

const Photo = styled(motion.img)`
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
`;

const cue = keyframes`
  0% { transform: scaleY(0); transform-origin: top; }
  50% { transform: scaleY(1); transform-origin: top; }
  51% { transform: scaleY(1); transform-origin: bottom; }
  100% { transform: scaleY(0); transform-origin: bottom; }
`;

const ScrollCue = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 56px;
  font-size: 13px;
  color: ${({ theme }) => theme.dim};

  span {
    width: 1px;
    height: 40px;
    background: ${({ theme }) => theme.text};
    animation: ${cue} 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    span {
      animation: none;
    }
  }
`;

/* Rises in on load; scrolling away lifts it back out of its mask at its own speed. */
const ScrollLetter = ({ ch, index, progress }) => {
  const lift = useTransform(progress, [0, 0.85], ["0%", `-${70 + ((index * 53) % 7) * 18}%`]);
  return (
    <motion.span style={{ display: "inline-block", y: lift }}>
      <Letter
        initial={{ y: "105%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1, delay: 0.15 + index * 0.035, ease: EASE }}
      >
        {ch}
      </Letter>
    </motion.span>
  );
};

const letters = (word, offset, progress) =>
  word.split("").map((ch, i) => (
    <ScrollLetter key={`${ch}-${i}`} ch={ch} index={offset + i} progress={progress} />
  ));

/**
 * Opening scene: the name rises letter by letter on load. Scrolling away
 * lifts the name faster than the page and slowly zooms the portrait.
 */
const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const nameY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const frameY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.25]);

  const [first, last] = Bio.name.split(" ");

  return (
    <Root id="About" ref={ref}>
      <Container>
        <Meta
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <span>DevOps and Site Reliability Engineer, {Bio.location.split(",")[0]}, India</span>
          <Available>{Bio.availability}</Available>
        </Meta>

        <Name aria-label={Bio.name} style={{ y: nameY }}>
          <Line aria-hidden="true">{letters(first, 0, scrollYProgress)}</Line>
          <Line aria-hidden="true">{letters(last, first.length, scrollYProgress)}</Line>
        </Name>

        <Grid>
          <div>
            <Summary
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.7, ease: EASE }}
            >
              I keep production <strong>boring</strong>: AWS across 10+ accounts,
              Kubernetes shipped through GitOps, and incidents handled calmly.
            </Summary>
            <Actions
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.85, ease: EASE }}
            >
              <Button $primary href={Bio.resume} target="_blank" rel="noopener noreferrer">
                <DescriptionOutlined /> View resume
              </Button>
              <Button href="#Contact">Get in touch</Button>
            </Actions>
            <ScrollCue aria-hidden="true">
              <span />
              Scroll
            </ScrollCue>
          </div>

          <Frame
            style={{ y: frameY }}
            initial={{ clipPath: "inset(100% 0 0 0 round 22px)" }}
            animate={{ clipPath: "inset(0% 0 0 0 round 22px)" }}
            transition={{ duration: 1.3, delay: 0.4, ease: EASE }}
          >
            <Photo
              src={HeroImg}
              srcSet={`${HeroImgSmall} 480w, ${HeroImg} 960w`}
              sizes="(max-width: 900px) 340px, 340px"
              alt={Bio.name}
              style={{ scale: photoScale }}
            />
          </Frame>
        </Grid>
      </Container>
    </Root>
  );
};

export default Hero;
