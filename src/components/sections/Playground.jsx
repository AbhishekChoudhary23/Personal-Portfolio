import React, { useRef, useState } from "react";
import styled from "styled-components";
import Section from "../common/SectionLayout";
import { glass } from "../common/CardStyles";
import ShipDemo from "../playground/ShipDemo";
import HealDemo from "../playground/HealDemo";
import RolloutDemo from "../playground/RolloutDemo";

const DEMOS = [
  { id: "ship", label: "Containerize and ship", Demo: ShipDemo },
  { id: "heal", label: "Self-healing cluster", Demo: HealDemo },
  { id: "rollout", label: "Rolling deploy", Demo: RolloutDemo },
];

const Tabs = styled.div`
  ${glass}
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 5px;
  margin-bottom: 16px;
  border-radius: ${({ theme }) => theme.radius.pill};

  @media (max-width: 560px) {
    border-radius: ${({ theme }) => theme.radius.md};
  }
`;

const Tab = styled.button`
  padding: 9px 16px;
  border: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  background: ${({ theme, $active }) => ($active ? theme.text : "transparent")};
  color: ${({ theme, $active }) => ($active ? theme.bg : theme.textMuted)};
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    color: ${({ theme, $active }) => ($active ? theme.bg : theme.text)};
  }
`;

const Playground = () => {
  const [active, setActive] = useState(DEMOS[0].id);
  const tabs = useRef([]);
  const { Demo } = DEMOS.find((d) => d.id === active);

  // Arrow keys move between tabs, as in the WAI-ARIA tabs pattern.
  const onKeyDown = (e, i) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = (i + step + DEMOS.length) % DEMOS.length;
    setActive(DEMOS[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <Section
      id="Playground"
      title="Playground"
      description="The work I do every day, shrunk to fit a browser tab. Press the buttons and break things; the system recovers on its own."
    >
      <Tabs role="tablist" aria-label="Interactive demos">
        {DEMOS.map((d, i) => (
          <Tab
            key={d.id}
            ref={(el) => (tabs.current[i] = el)}
            role="tab"
            id={`tab-${d.id}`}
            aria-selected={active === d.id}
            aria-controls={`panel-${d.id}`}
            tabIndex={active === d.id ? 0 : -1}
            $active={active === d.id}
            onClick={() => setActive(d.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {d.label}
          </Tab>
        ))}
      </Tabs>
      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`}>
        <Demo key={active} />
      </div>
    </Section>
  );
};

export default Playground;
