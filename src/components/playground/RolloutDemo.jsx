import React, { useState } from "react";
import styled from "styled-components";
import { AnimatePresence } from "framer-motion";
import { BugReportOutlined, RestartAltRounded, UpgradeRounded } from "@mui/icons-material";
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
  useScript,
} from "./kit";

const REPLICAS = 4;
const v1Pods = () =>
  Array.from({ length: REPLICAS }, () => ({ id: `v1-${randomId()}`, ver: 1, status: "Running" }));

const Traffic = styled.div`
  display: flex;
  height: 34px;
  border-radius: ${({ theme }) => theme.radius.sm};
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.border};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 12px;
  font-weight: 500;

  span {
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    overflow: hidden;
    transition: width 0.5s ease;
  }
`;

const Seg = styled.span`
  background: ${({ theme, $color }) => theme[$color]}33;
  color: ${({ theme }) => theme.text};
`;

const PodList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 34px;
`;

const Legend = styled.p`
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  font-size: 13px;
  color: ${({ theme }) => theme.textMuted};

  span::before {
    content: "";
    display: inline-block;
    width: 9px;
    height: 9px;
    margin-right: 7px;
    border-radius: 2px;
    background: ${({ theme }) => theme.secondary};
  }
  span + span::before {
    background: ${({ theme }) => theme.primary};
  }
  span + span + span::before {
    background: ${({ theme }) => theme.danger};
  }
`;

/**
 * RollingUpdate with maxSurge 1, maxUnavailable 0: a new pod must pass its
 * readiness probe before an old one is removed, so a bad build never takes
 * traffic and the rollout is rolled back.
 */
const RolloutDemo = () => {
  const [pods, setPods] = useState(v1Pods);
  const [busy, setBusy] = useState(false);
  const [lines, push] = useLog("deployment/web: image web:1.0, 4/4 ready");
  const run = useScript();

  const current = pods.some((p) => p.ver === 2 && p.status === "Running") ? 2 : 1;
  const ready = pods.filter((p) => p.status === "Running");
  const v2Share = ready.length
    ? Math.round((ready.filter((p) => p.ver === 2).length / ready.length) * 100)
    : 0;

  const deploy = (broken) =>
    run(async (wait) => {
      setBusy(true);
      push(`kubectl set image deploy/web web=web:2.0${broken ? "-rc" : ""}`, "info");
      for (let i = 0; i < REPLICAS; i += 1) {
        const id = `v2-${randomId()}`;
        setPods((prev) => [...prev, { id, ver: 2, status: "Pending" }]);
        push(`surge: creating ${id}`, "warn");
        if (!(await wait(1000))) return;

        if (broken) {
          setPods((prev) => prev.map((p) => (p.id === id ? { ...p, status: "Failed" } : p)));
          push(`${id} readiness probe failed: GET /healthz 500`, "bad");
          if (!(await wait(1300))) return;
          push("rollout stalled: progress deadline exceeded", "bad");
          if (!(await wait(1000))) return;
          push("kubectl rollout undo deploy/web", "warn");
          setPods((prev) => prev.filter((p) => p.id !== id));
          if (!(await wait(600))) return;
          push("rolled back to web:1.0, users saw zero errors", "ok");
          setBusy(false);
          return;
        }

        setPods((prev) => prev.map((p) => (p.id === id ? { ...p, status: "Running" } : p)));
        push(`${id} ready, shifting traffic`, "ok");
        if (!(await wait(500))) return;

        let oldId;
        setPods((prev) => {
          const old = prev.find((p) => p.ver === 1 && p.status === "Running");
          oldId = old?.id;
          return prev.map((p) => (p === old ? { ...p, status: "Terminating" } : p));
        });
        if (!(await wait(700))) return;
        setPods((prev) => prev.filter((p) => p.status !== "Terminating"));
        if (oldId) push(`terminated ${oldId}`, "info");
      }
      push("rollout complete: web:2.0, 4/4 ready", "ok");
      setBusy(false);
    });

  const reset = () => {
    run(async () => {});
    setPods(v1Pods());
    setBusy(false);
    push("reset to web:1.0", "info");
  };

  return (
    <Stage>
      <Head>
        <div>
          <h3>Rolling deploy</h3>
          <p>
            Ship v2 one pod at a time. Try the bad build: its health check fails,
            the rollout stops, and traffic never leaves v1.
          </p>
        </div>
        <Controls>
          <Btn $tone="primary" type="button" onClick={() => deploy(false)} disabled={busy || current === 2}>
            <UpgradeRounded /> Deploy v2
          </Btn>
          <Btn $tone="danger" type="button" onClick={() => deploy(true)} disabled={busy || current === 2}>
            <BugReportOutlined /> Deploy a bad build
          </Btn>
          <Btn type="button" onClick={reset} disabled={busy}>
            <RestartAltRounded /> Reset
          </Btn>
        </Controls>
      </Head>

      <Box>
        <BoxTitle>
          Traffic <code>service/web</code>
        </BoxTitle>
        <Traffic role="img" aria-label={`${100 - v2Share}% of traffic on v1, ${v2Share}% on v2`}>
          <Seg $color="secondary" style={{ width: `${100 - v2Share}%` }}>
            {100 - v2Share > 12 && `v1 ${100 - v2Share}%`}
          </Seg>
          <Seg $color="primary" style={{ width: `${v2Share}%` }}>
            {v2Share > 12 && `v2 ${v2Share}%`}
          </Seg>
        </Traffic>
      </Box>

      <Box>
        <BoxTitle>
          Pods <code>deploy/web</code>
        </BoxTitle>
        <PodList>
          <AnimatePresence>
            {pods.map((p) => (
              <PodChip
                key={p.id}
                $status={p.status}
                $color={p.ver === 1 ? "secondary" : "primary"}
                {...podMotion}
              >
                {p.id}
              </PodChip>
            ))}
          </AnimatePresence>
        </PodList>
      </Box>

      <Legend>
        <span>v1 web:1.0</span>
        <span>v2 web:2.0</span>
        <span>Failed health check</span>
      </Legend>

      <Log lines={lines} label="Rollout log" />
    </Stage>
  );
};

export default RolloutDemo;
