import React, { useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { RestartAltRounded, RocketLaunchOutlined } from "@mui/icons-material";
import {
  Box,
  BoxTitle,
  Btn,
  Controls,
  Head,
  Log,
  PodChip,
  podMotion,
  Stage,
  useLog,
  useScript,
} from "./kit";

const DOCKERFILE = [
  "FROM node:20-alpine",
  "WORKDIR /app",
  "COPY package*.json ./",
  "RUN npm ci --omit=dev",
  "COPY . . && CMD node server.js",
];
const LAYER_SIZES = ["41 MB", "0 B", "2 KB", "18 MB", "64 KB"];
const IMAGE = "ghcr.io/abhishek/web:1.4.0";

/* Where the image is during each phase; phases 1-5 type the Dockerfile,
   6-10 build one layer each, then it travels build -> registry -> cluster. */
const PH = { built: 11, pushed: 12, pulled: 13, creating: 14, running: 15 };

const Lanes = styled.div`
  display: grid;
  grid-template-columns: 1.25fr 1fr 1fr 1.1fr;
  gap: 12px;
  min-height: 250px;

  @media (max-width: 860px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Code = styled.pre`
  margin: 0;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 12px;
  line-height: 1.8;
  color: ${({ theme }) => theme.textMuted};
  white-space: pre-wrap;
  word-break: break-word;

  b {
    font-weight: 500;
    color: ${({ theme }) => theme.secondary};
  }
`;

const Layers = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column-reverse;
  gap: 4px;
`;

const Layer = styled(motion.li)`
  display: flex;
  justify-content: space-between;
  padding: 5px 8px;
  border-radius: 5px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.text};
  background: ${({ theme }) => theme.warn}2e;
  border-left: 3px solid ${({ theme }) => theme.warn};
`;

/* A shipping container: ribbed orange box carrying the image tag. */
const Container = styled(motion.div)`
  display: grid;
  place-items: center;
  height: 64px;
  margin-top: 8px;
  border-radius: 6px;
  color: #2a1200;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 11.5px;
  font-weight: 600;
  background: repeating-linear-gradient(
      90deg,
      rgba(0, 0, 0, 0.13) 0 2px,
      transparent 2px 11px
    ),
    linear-gradient(#ffb36b, #f07f2a);
  box-shadow: 0 10px 24px -12px #f07f2a;
`;

const Repo = styled.ul`
  list-style: none;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 11.5px;
  color: ${({ theme }) => theme.textMuted};
  line-height: 1.9;

  li:last-child {
    color: ${({ theme }) => theme.text};
  }
`;

const Nodes = styled.div`
  display: grid;
  gap: 8px;
`;

const PodList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-height: 30px;
`;

const ShipDemo = () => {
  const [phase, setPhase] = useState(0);
  const [lines, push] = useLog("waiting: click Containerize app");
  const run = useScript();

  const busy = phase > 0 && phase < PH.running;
  const typed = Math.min(phase, DOCKERFILE.length);
  const layers = Math.max(0, Math.min(phase - 5, DOCKERFILE.length));
  const podStatus = phase >= PH.running ? "Running" : "Pending";

  const start = () =>
    run(async (wait) => {
      const step = async (p, ms, text, tone) => {
        if (!(await wait(ms))) return false;
        setPhase(p);
        if (text) push(text, tone);
        return true;
      };
      setPhase(0);
      push("writing Dockerfile", "info");
      for (let i = 1; i <= 5; i += 1) if (!(await step(i, 320))) return;
      push(`docker build -t ${IMAGE} .`, "info");
      for (let i = 0; i < 5; i += 1) {
        if (!(await step(6 + i, 420, `#${i + 1} ${DOCKERFILE[i]}`))) return;
      }
      if (!(await step(PH.built, 500, "image built: 59.1 MB, sha256:9f3c1e", "ok"))) return;
      if (!(await step(PH.pushed, 900, `docker push ${IMAGE}`, "info"))) return;
      if (!(await step(PH.pulled, 1100, "kubectl apply -f deploy.yaml", "info"))) return;
      if (!(await step(PH.creating, 700, "scheduling 3 replicas on 2 nodes", "warn"))) return;
      await step(PH.running, 1300, "deployment/web: 3/3 ready, serving traffic", "ok");
    });

  const reset = () => {
    run(async () => {});
    setPhase(0);
    push("reset", "info");
  };

  const image = (
    <Container layoutId="ship-image" transition={{ type: "spring", stiffness: 120, damping: 20 }}>
      web:1.4.0
    </Container>
  );

  const pods = [0, 1, 2];
  const podsOn = (node) => pods.filter((i) => i % 2 === node);

  return (
    <Stage>
      <Head>
        <div>
          <h3>Containerize and ship</h3>
          <p>
            Watch an app become a Docker image, get pushed to a registry, and
            roll out as pods on a Kubernetes cluster.
          </p>
        </div>
        <Controls>
          <Btn $tone="primary" type="button" onClick={start} disabled={busy}>
            <RocketLaunchOutlined /> {phase >= PH.running ? "Ship again" : "Containerize app"}
          </Btn>
          <Btn type="button" onClick={reset} disabled={phase === 0}>
            <RestartAltRounded /> Reset
          </Btn>
        </Controls>
      </Head>

      <Lanes>
        <Box>
          <BoxTitle>
            Source <code>Dockerfile</code>
          </BoxTitle>
          <Code>
            {DOCKERFILE.slice(0, typed).map((line) => {
              const [kw, ...rest] = line.split(" ");
              return (
                <div key={line}>
                  <b>{kw}</b> {rest.join(" ")}
                </div>
              );
            })}
            {typed === 0 && "# empty, press Containerize app"}
          </Code>
        </Box>

        <Box $dim={phase < 6}>
          <BoxTitle>Build</BoxTitle>
          {phase < PH.built ? (
            <Layers>
              <AnimatePresence>
                {DOCKERFILE.slice(0, layers).map((line, i) => (
                  <Layer
                    key={line}
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <span>layer {i + 1}</span>
                    <span>{LAYER_SIZES[i]}</span>
                  </Layer>
                ))}
              </AnimatePresence>
            </Layers>
          ) : (
            phase === PH.built && image
          )}
        </Box>

        <Box $dim={phase < PH.pushed}>
          <BoxTitle>Registry</BoxTitle>
          <Repo>
            <li>web:1.2.0</li>
            <li>web:1.3.1</li>
            {phase >= PH.pushed && <li>web:1.4.0 latest</li>}
          </Repo>
          {phase === PH.pushed && image}
        </Box>

        <Box $dim={phase < PH.pulled}>
          <BoxTitle>
            Cluster <code>prod-eks</code>
          </BoxTitle>
          {phase === PH.pulled ? (
            image
          ) : (
            <Nodes>
              {[0, 1].map((node) => (
                <Box key={node}>
                  <BoxTitle>
                    <code>node-{node + 1}</code>
                  </BoxTitle>
                  <PodList>
                    <AnimatePresence>
                      {phase >= PH.creating &&
                        podsOn(node).map((i) => (
                          <PodChip key={i} $status={podStatus} {...podMotion}>
                            web-{i + 1}
                          </PodChip>
                        ))}
                    </AnimatePresence>
                  </PodList>
                </Box>
              ))}
            </Nodes>
          )}
        </Box>
      </Lanes>

      <Log lines={lines} label="Build and deploy log" />
    </Stage>
  );
};

export default ShipDemo;
