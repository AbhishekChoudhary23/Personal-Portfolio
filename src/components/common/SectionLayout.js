import React from "react";
import styled from "styled-components";
import Reveal from "./Reveal";

const SectionRoot = styled.section`
  position: relative;
  padding: 72px 24px;
  border-top: 1px solid ${({ theme }) => theme.border};

  @media (max-width: 768px) {
    padding: 60px 16px;
  }
`;

const Container = styled.div`
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
`;

const Header = styled.header`
  max-width: 680px;
  margin-bottom: 44px;

  @media (max-width: 768px) {
    margin-bottom: 32px;
  }
`;

const Title = styled.h2`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(30px, 4vw, 40px);
  line-height: 1.1;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.text};
`;

const Description = styled.p`
  margin-top: 14px;
  font-size: 17px;
  color: ${({ theme }) => theme.textMuted};

  @media (max-width: 768px) {
    font-size: 15px;
  }
`;

/**
 * Standard page section: title, optional lead paragraph,
 * then the section body.
 */
const Section = ({ id, title, description, children }) => (
  <SectionRoot id={id} aria-labelledby={`${id}-title`}>
    <Container>
      <Reveal>
        <Header>
          <Title id={`${id}-title`}>{title}</Title>
          {description && <Description>{description}</Description>}
        </Header>
      </Reveal>
      {children}
    </Container>
  </SectionRoot>
);

export default Section;
