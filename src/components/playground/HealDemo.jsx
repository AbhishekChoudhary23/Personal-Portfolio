import React, { useEffect, useReducer, useRef, useState } from "react";
import styled from "styled-components";
import { AnimatePresence } from "framer-motion";
import { AddRounded, BoltRounded, RemoveRounded } from "@mui/icons-material";
import {
  Box,
  BoxTitle,
  Btn,
  Controls,
  Head,
  Log,
  PodChip,
  podMotion,
  randomId,
  Stage,
  useLog,
} from "./kit";

const NODES = ["node-a", "node-b", "node-c"];
const SPIKE_REPLICAS = 7;
const SPIKE_MS = 8000;
const BASE_LOAD = 150;
const SPIKE_LOAD = 450;

const newPod = (node, status = "Pending") => ({
  id: `web-${randomId()}`,
  node,
  status,
  since: Date.now(),
});

const NodeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

const PodList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-height: 96px;
  align-content: flex-start;

  @media (max-width: 720px) {
    min-height: 34px;
  }
`;

const PodButton = styled.button`
  all: unset;
  cursor: pointer;
  border-radius: ${({ theme }) => theme.radius.sm};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.secondary};
  }
`;

const Cordon = styled.button`
  border: none;
  background: none;
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme, $on }) => ($on ? theme.warn : theme.secondary)};
  cursor: pointer;
`;

const Gauges = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: 10px 28px;
  font-size: 13px;
  color: ${({ theme }) => theme.textMuted};

  div {
    display: flex;
    align-items: baseline;
    gap: 8px;
  }

  dd {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 22px;
    font-weight: 700;
    color: ${({ theme }) => theme.text};
  }
`;

const Meter = styled.span`
  display: inline-block;
  width: 90px;
  height: 6px;
  border-radius: 3px;
  background: ${({ theme }) => theme.border};
  overflow: hidden;

  &::after {
    content: "";
    display: block;
    height: 100%;
    width: ${({ $value }) => $value}%;
    background: ${({ theme, $value }) => ($value > 80 ? theme.danger : theme.primary)};
    transition: width 0.4s ease, background 0.4s ease;
  }
`;

/**
 * A tiny ReplicaSet + HPA: a reconcile loop keeps the number of healthy pods
 * equal to the desired count, so killing a pod or draining a node heals itself.
 */
const HealDemo = () => {
  const pods = useRef(NODES.map((n) => newPod(n, "Running")));
  const [, render] = useReducer((x) => x + 1, 0);
  const [replicas, setReplicas] = useState(3);
  const [spike, setSpike] = useState(false);
  const [cordoned, setCordoned] = useState([]);
  const [lines, push] = useLog("deployment/web: 3/3 ready");

  const desired = spike ? SPIKE_REPLICAS : replicas;
  const config = useRef({});
  config.current = { desired, cordoned };

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const { desired: want, cordoned: off } = config.current;
      let list = pods.current.filter(
        (p) =>
          !(p.status === "Terminating" && now - p.since > 700) &&
          !(p.status === "Failed" && now - p.since > 1400)
      );

      list = list.map((p) => {
        if (p.status === "Pending" && now - p.since > 900) {
          push(`${p.id} Running on ${p.node}`, "ok");
          return { ...p, status: "Running", since: now };
        }
        return p;
      });

      const alive = list.filter((p) => p.status === "Pending" || p.status === "Running");
      const evict = alive.find((p) => off.includes(p.node));
      if (evict) {
        push(`evicting ${evict.id}: ${evict.node} is cordoned`, "warn");
        list = list.map((p) => (p === evict ? { ...p, status: "Terminating", since: now } : p));
      } else if (alive.length > want) {
        const victim = alive[alive.length - 1];
        push(`scale down: terminating ${victim.id}`, "info");
        list = list.map((p) => (p === victim ? { ...p, status: "Terminating", since: now } : p));
      } else if (alive.length < want) {
        const open = NODES.filter((n) => !off.includes(n));
        if (open.length) {
          const load = (n) => alive.filter((p) => p.node === n).length;
          const node = open.reduce((a, b) => (load(b) < load(a) ? b : a));
          const pod = newPod(node);
          push(`replicaset: ${alive.length}/${want}, creating ${pod.id} on ${node}`, "warn");
          list = [...list, pod];
        }
      }

      pods.current = list;
      render();
    };
    const id = setInterval(tick, 600);
    return () => clearInterval(id);
  }, [push]);

  useEffect(() => {
    if (!spike) return undefined;
    const id = setTimeout(() => {
      setSpike(false);
      push(`HPA: load back to normal, scaling to ${replicas}`, "info");
    }, SPIKE_MS);
    return () => clearTimeout(id);
  }, [spike, replicas, push]);

  const kill = (pod) => {
    if (pod.status !== "Running" && pod.status !== "Pending") return;
    pods.current = pods.current.map((p) =>
      p.id === pod.id ? { ...p, status: "Failed", since: Date.now() } : p
    );
    push(`${pod.id} OOMKilled (exit 137)`, "bad");
    render();
  };

  const toggleCordon = (node) => {
    const on = cordoned.includes(node);
    if (!on && cordoned.length === NODES.length - 1) {
      push("refusing to cordon the last schedulable node", "bad");
      return;
    }
    setCordoned(on ? cordoned.filter((n) => n !== node) : [...cordoned, node]);
    push(`kubectl ${on ? "uncordon" : "drain"} ${node}`, on ? "info" : "warn");
  };

  const sendSpike = () => {
    setSpike(true);
    push(`HPA: CPU 94% above 70% target, scaling to ${SPIKE_REPLICAS}`, "warn");
  };

  const scale = (delta) => {
    const next = Math.min(6, Math.max(1, replicas + delta));
    setReplicas(next);
    push(`kubectl scale deploy/web --replicas=${next}`, "info");
  };

  const running = pods.current.filter((p) => p.status === "Running").length;
  // Load is shared across ready pods, so more replicas bring CPU back down.
  const cpu = Math.min(100, Math.round((spike ? SPIKE_LOAD : BASE_LOAD) / Math.max(running, 1)));

  return (
    <Stage>
      <Head>
        <div>
          <h3>Self-healing cluster</h3>
          <p>
            Click a pod to crash it, drain a node, or send a traffic spike.
            Kubernetes keeps bringing the deployment back to the count you ask for.
          </p>
        </div>
        <Controls>
          <Btn type="button" onClick={() => scale(-1)} disabled={replicas <= 1} aria-label="Remove a replica">
            <RemoveRounded />
          </Btn>
          <Btn type="button" onClick={() => scale(1)} disabled={replicas >= 6} aria-label="Add a replica">
            <AddRounded />
          </Btn>
          <Btn $tone="danger" type="button" onClick={sendSpike} disabled={spike}>
            <BoltRounded /> Send traffic spike
          </Btn>
        </Controls>
      </Head>

      <Gauges>
        <div>
          <dt>Desired</dt>
          <dd>{desired}</dd>
        </div>
        <div>
          <dt>Ready</dt>
          <dd>{running}</dd>
        </div>
        <div>
          <dt>CPU per pod</dt>
          <dd>{cpu}%</dd>
          <Meter $value={cpu} aria-hidden="true" />
        </div>
      </Gauges>

      <NodeGrid>
        {NODES.map((node) => {
          const off = cordoned.includes(node);
          return (
            <Box key={node} $dim={off}>
              <BoxTitle>
                <code>{node}</code>
                <Cordon type="button" $on={off} onClick={() => toggleCordon(node)}>
                  {off ? "Uncordon" : "Drain"}
                </Cordon>
              </BoxTitle>
              <PodList>
                <AnimatePresence>
                  {pods.current
                    .filter((p) => p.node === node)
                    .map((p) => (
                      <PodChip key={p.id} $status={p.status} {...podMotion}>
                        <PodButton
                          type="button"
                          onClick={() => kill(p)}
                          aria-label={`${p.id}, ${p.status}. Crash this pod`}
                          title="Crash this pod"
                        >
                          {p.id}
                        </PodButton>
                      </PodChip>
                    ))}
                </AnimatePresence>
              </PodList>
            </Box>
          );
        })}
      </NodeGrid>

      <Log lines={lines} label="Cluster events" />
    </Stage>
  );
};

export default HealDemo;
