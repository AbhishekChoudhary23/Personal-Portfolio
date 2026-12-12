import React from "react";
import styled, { keyframes } from "styled-components";
import Typewriter from "typewriter-effect";
import { motion } from "framer-motion";
import {
  DescriptionOutlined,
  GitHub,
  LinkedIn,
  LocationOnOutlined,
} from "@mui/icons-material";
import { Bio } from "../../data";
import HeroImg from "../../assets/images/Abhishek-hero-960.jpg";
import HeroImgSmall from "../../assets/images/Abhishek-hero-480.jpg";
import { glass } from "../common/CardStyles";

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 currentColor; }
  70% { box-shadow: 0 0 0 7px transparent; }
  100% { box-shadow: 0 0 0 0 transparent; }
`;

const HeroRoot = styled.section`
  position: relative;
  padding: 124px 24px 64px;

  @media (max-width: 768px) {
    padding: 96px 16px 48px;
  }
`;

const Inner = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
`;

const Banner = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  flex-wrap: wrap;
  padding: 12px 20px;
  border-radius: ${({ theme }) => theme.radius.pill};
  ${glass}
  color: ${({ theme }) => theme.ok};
  font-weight: 600;
`;

const BannerStatus = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
`;

const Dot = styled.span`
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: currentColor;
  animation: ${pulse} 2.4s infinite;
`;

const BannerMeta = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: ${({ theme }) => theme.textMuted};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 40px;
  align-items: start;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: 28px;
  }
`;

const Name = styled.h1`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(46px, 7.4vw, 92px);
  line-height: 0.95;
  font-weight: 800;
  letter-spacing: -0.035em;
  color: ${({ theme }) => theme.text};
  background: linear-gradient(
    100deg,
    ${({ theme }) => theme.text} 35%,
    ${({ theme }) => theme.primary} 75%,
    ${({ theme }) => theme.secondary}
  );
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  padding-bottom: 0.06em;
`;

const RoleLine = styled.div`
  display: flex;
  flex-wrap: wrap;
  column-gap: 10px;
  margin-top: 16px;
  min-height: 28px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 16px;
  color: ${({ theme }) => theme.textDim};

  .Typewriter {
    color: ${({ theme }) => theme.text};
  }
`;

const Summary = styled.p`
  max-width: 640px;
  margin-top: 18px;
  font-size: 17px;
  line-height: 1.7;
  color: ${({ theme }) => theme.textMuted};
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 26px;
`;

const Button = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 18px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid
    ${({ theme, $primary }) => ($primary ? "transparent" : theme.borderStrong)};
  background: ${({ theme, $primary }) => ($primary ? theme.gradient : theme.surface)};
  backdrop-filter: blur(10px);
  color: ${({ theme, $primary }) => ($primary ? theme.onPrimary : theme.text)};
  transition: transform 0.15s ease, border-color 0.15s ease;

  svg {
    font-size: 18px;
  }

  &:hover {
    transform: translateY(-1px);
    border-color: ${({ theme }) => theme.text};
  }
`;

/* Pager-rota style card: who is on call right now. */
const OnCall = styled.aside`
  ${glass}
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;

  @media (max-width: 860px) {
    display: grid;
    grid-template-columns: 120px 1fr;
    align-items: center;
  }
`;

const Photo = styled.img`
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: center top;
`;

const OnCallBody = styled.div`
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const OnCallLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.ok};

  ${Dot} {
    width: 8px;
    height: 8px;
  }
`;

const OnCallText = styled.p`
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 14px;
  color: ${({ theme }) => theme.textMuted};

  svg {
    font-size: 17px;
    margin-top: 2px;
  }
`;

const Metrics = styled.dl`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  ${glass}
  border-radius: ${({ theme }) => theme.radius.lg};

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const Metric = styled.div`
  display: flex;
  flex-direction: column-reverse;
  padding: 16px 20px;
  border-left: 1px solid ${({ theme }) => theme.border};

  &:first-child {
    border-left: none;
  }

  @media (max-width: 768px) {
    &:nth-child(odd) {
      border-left: none;
    }
    &:nth-child(n + 3) {
      border-top: 1px solid ${({ theme }) => theme.border};
    }
  }
`;

const MetricValue = styled.dd`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 26px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
`;

const MetricLabel = styled.dt`
  font-size: 13px;
  color: ${({ theme }) => theme.textMuted};
`;

const updatedOn = new Date().toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const Hero = () => (
  <HeroRoot id="About">
    <Inner>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Banner role="status">
          <BannerStatus>
            <Dot aria-hidden="true" />
            All systems operational
          </BannerStatus>
          <BannerMeta>Updated {updatedOn}</BannerMeta>
        </Banner>
      </motion.div>

      <Grid>
        <div>
          <Name>{Bio.name}</Name>
          <RoleLine>
            <span aria-hidden="true">role:</span>
            <Typewriter
              options={{
                strings: Bio.roles,
                autoStart: true,
                loop: true,
                delay: 40,
                deleteSpeed: 20,
              }}
            />
          </RoleLine>
          <Summary>{Bio.description}</Summary>
          <Actions>
            <Button
              $primary
              href={Bio.resume}
              target="_blank"
              rel="noopener noreferrer"
            >
              <DescriptionOutlined /> View resume
            </Button>
            <Button href={Bio.github} target="_blank" rel="noopener noreferrer">
              <GitHub /> GitHub
            </Button>
            <Button
              href={Bio.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedIn /> LinkedIn
            </Button>
          </Actions>
        </div>

        <OnCall aria-label="Availability">
          <Photo
            src={HeroImg}
            srcSet={`${HeroImgSmall} 480w, ${HeroImg} 960w`}
            sizes="(max-width: 860px) 120px, 300px"
            width="960"
            height="960"
            alt={Bio.name}
          />
          <OnCallBody>
            <OnCallLabel>
              <Dot aria-hidden="true" /> On call
            </OnCallLabel>
            <OnCallText>{Bio.availability}.</OnCallText>
            <OnCallText>
              <LocationOnOutlined aria-hidden="true" />
              {Bio.location}
            </OnCallText>
          </OnCallBody>
        </OnCall>
      </Grid>

      <Metrics>
        {Bio.stats.map((stat) => (
          <Metric key={stat.label}>
            <MetricLabel>{stat.label}</MetricLabel>
            <MetricValue>{stat.value}</MetricValue>
          </Metric>
        ))}
      </Metrics>
    </Inner>
  </HeroRoot>
);

export default Hero;
