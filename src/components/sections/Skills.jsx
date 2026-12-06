import React, { useState } from "react";
import styled from "styled-components";
import { ExpandMoreRounded } from "@mui/icons-material";
import { skills } from "../../data";
import Section from "../common/SectionLayout";
import { glass } from "../common/CardStyles";

/* Laid out like the component list on a status page; each row expands. */
const Components = styled.ul`
  list-style: none;
  ${glass}
  border-radius: ${({ theme }) => theme.radius.lg};
  overflow: hidden;
`;

const Row = styled.li`
  & + & {
    border-top: 1px solid ${({ theme }) => theme.border};
  }
`;

const Toggle = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  color: ${({ theme }) => theme.text};

  &:hover {
    background: ${({ theme }) => theme.surfaceHover};
  }

  > svg {
    color: ${({ theme }) => theme.textDim};
    transition: transform 0.2s ease;
  }

  &[aria-expanded="true"] > svg {
    transform: rotate(180deg);
  }
`;

const Name = styled.span`
  flex: 1;
  font-size: 16px;
  font-weight: 600;
`;

const Count = styled.span`
  font-size: 13px;
  color: ${({ theme }) => theme.textDim};

  @media (max-width: 520px) {
    display: none;
  }
`;

const Status = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 500;
  color: ${({ theme }) => theme.primary};

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
  }
`;

const Panel = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 20px 18px;
`;

const Item = styled.li`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 11px;
  font-size: 13.5px;
  color: ${({ theme }) => theme.textMuted};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.bg};
`;

const Icon = styled.img`
  width: 18px;
  height: 18px;
  object-fit: contain;
`;

const Controls = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 10px;

  button {
    border: none;
    background: none;
    font-size: 14px;
    font-weight: 500;
    color: ${({ theme }) => theme.secondary};
    cursor: pointer;
  }
`;

/** Decorative icon; dropped from the tree if the remote SVG fails to load. */
const SkillIcon = ({ src }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Icon src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
  );
};

const Skills = () => {
  const [open, setOpen] = useState(() => new Set([skills[0]?.title]));
  const allOpen = open.size === skills.length;

  const flip = (title) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });

  return (
    <Section
      id="Skills"
      title="Skills"
      description="Core Cloud, DevOps, SRE, Infrastructure as Code, and Software Engineering skills developed across production environments."
    >
      <Controls>
        <button
          type="button"
          onClick={() =>
            setOpen(allOpen ? new Set() : new Set(skills.map((g) => g.title)))
          }
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </Controls>
      <Components>
        {skills.map((group) => {
          const isOpen = open.has(group.title);
          const panelId = `skills-${group.title.replace(/\W+/g, "-")}`;
          return (
            <Row key={group.title}>
              <Toggle
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => flip(group.title)}
              >
                <Name>{group.title}</Name>
                <Count>{group.skills.length} tools</Count>
                <Status>Operational</Status>
                <ExpandMoreRounded aria-hidden="true" />
              </Toggle>
              {isOpen && (
                <Panel id={panelId}>
                  {group.skills.map((item) => (
                    <Item key={item.name}>
                      {item.image && <SkillIcon src={item.image} />}
                      {item.name}
                    </Item>
                  ))}
                </Panel>
              )}
            </Row>
          );
        })}
      </Components>
    </Section>
  );
};

export default Skills;
