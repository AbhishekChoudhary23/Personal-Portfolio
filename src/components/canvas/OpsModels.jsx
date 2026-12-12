import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";
import { useInView, useReducedMotion } from "framer-motion";
import styled from "styled-components";

/* Prism palette, shared with the logo. */
const VIOLET = "#a797ff";
const CYAN = "#4fd8f5";
const CORAL = "#ff8a5c";
const RED = "#ff5c7a";
const METAL = "#5d5878";
const METAL_DARK = "#3a3552";
const SLOT = "#0d0b14";
const RED_COLOR = new THREE.Color(RED);
const METAL_COLOR = new THREE.Color(METAL);

const Stage = styled.div`
  width: 100%;
  height: 260px;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }

  @media (max-width: 768px) {
    height: 220px;
  }
`;

/** Pointer cursor while hovering something clickable inside a canvas. */
const usePointerCursor = () => {
  const { gl } = useThree();
  return (on) => {
    gl.domElement.parentElement.style.cursor = on ? "pointer" : "";
  };
};

/* A click that ended a drag is a rotate, not a click. */
const isClick = (e) => e.delta < 6;

/** Moves a value toward its target each frame; frame-rate independent. */
const approach = (current, target, delta, speed = 10) =>
  current + (target - current) * (1 - Math.exp(-speed * delta));

/* -------------------------------------------------------------------------- */
/* Server rack: click a server to slide it out for maintenance.                */
/* -------------------------------------------------------------------------- */

const UNITS = 5;
const UNIT_H = 0.32;
const PITCH = UNIT_H + 0.06;

const Led = ({ position, color, phase, speed, steady }) => {
  const mat = useRef();
  useFrame(({ clock }) => {
    if (!mat.current) return;
    const on = steady || Math.sin(clock.elapsedTime * speed + phase) > 0.1;
    mat.current.emissiveIntensity = on ? 3 : 0.3;
  });
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.028, 12, 12]} />
      <meshStandardMaterial
        ref={mat}
        color={color}
        emissive={color}
        emissiveIntensity={2}
        toneMapped={false}
      />
    </mesh>
  );
};

const Server = ({ index, open, onToggle, setCursor }) => {
  const group = useRef();
  const [hover, setHover] = useState(false);
  const y = (index - (UNITS - 1) / 2) * PITCH;

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.position.z = approach(group.current.position.z, open ? 0.55 : 0, delta, 8);
  });

  const led = open ? CORAL : null;

  return (
    <group
      ref={group}
      position={[0, y, 0]}
      onClick={(e) => {
        if (!isClick(e)) return;
        e.stopPropagation();
        onToggle(index);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        setCursor(true);
      }}
      onPointerOut={() => {
        setHover(false);
        setCursor(false);
      }}
    >
      <RoundedBox args={[1.24, UNIT_H, 0.95]} radius={0.03} smoothness={3}>
        <meshPhysicalMaterial
          color={METAL}
          metalness={0.85}
          roughness={0.32}
          clearcoat={0.4}
          emissive={VIOLET}
          emissiveIntensity={hover ? 0.18 : 0}
        />
      </RoundedBox>
      {/* Front bezel: vents and drive bays */}
      {[0, 1, 2, 3, 4, 5].map((v) => (
        <mesh key={`v${v}`} position={[-0.44, -0.08 + v * 0.032, 0.476]}>
          <boxGeometry args={[0.22, 0.012, 0.01]} />
          <meshStandardMaterial color={SLOT} roughness={0.9} />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((bay) => (
        <group key={bay} position={[-0.12 + bay * 0.19, 0, 0.476]}>
          <mesh>
            <boxGeometry args={[0.16, UNIT_H * 0.62, 0.012]} />
            <meshStandardMaterial color={SLOT} roughness={0.6} metalness={0.3} />
          </mesh>
          <mesh position={[0.05, -0.05, 0.008]}>
            <boxGeometry args={[0.04, 0.012, 0.01]} />
            <meshStandardMaterial color="#8a84a8" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <Led position={[0.55, 0.06, 0.48]} color={led || CYAN} phase={index * 1.7} speed={2.6 + (index % 3)} steady={open} />
      <Led position={[0.55, -0.04, 0.48]} color={led || VIOLET} phase={index * 0.8 + 1} speed={3.4 + (index % 2)} steady={open} />
    </group>
  );
};

export const ServerRack = () => {
  const [open, setOpen] = useState(null);
  const setCursor = usePointerCursor();
  const height = UNITS * PITCH + 0.12;

  return (
    <group position={[0, 0.05, 0]}>
      {Array.from({ length: UNITS }, (_, i) => (
        <Server
          key={i}
          index={i}
          open={open === i}
          onToggle={(n) => setOpen((cur) => (cur === n ? null : n))}
          setCursor={setCursor}
        />
      ))}
      {/* Frame */}
      {[-0.68, 0.68].flatMap((x) =>
        [-0.52, 0.52].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0, z]}>
            <boxGeometry args={[0.07, height, 0.07]} />
            <meshPhysicalMaterial color={METAL_DARK} metalness={0.9} roughness={0.25} clearcoat={0.6} />
          </mesh>
        ))
      )}
      {[-1, 1].map((side) => (
        <RoundedBox key={side} args={[1.44, 0.07, 1.12]} radius={0.02} position={[0, (side * height) / 2, 0]}>
          <meshPhysicalMaterial color={METAL_DARK} metalness={0.9} roughness={0.25} clearcoat={0.6} />
        </RoundedBox>
      ))}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* Cluster: click a pod to crash it; the control plane brings it back.         */
/* -------------------------------------------------------------------------- */

const PODS = 6;
const ORBIT = 1.3;

const Pod = ({ index, setCursor, spin }) => {
  const group = useRef();
  const mat = useRef();
  const [down, setDown] = useState(false);
  const [hover, setHover] = useState(false);
  const angle = (index / PODS) * Math.PI * 2;

  useEffect(() => {
    if (!down) return undefined;
    const t = setTimeout(() => setDown(false), 1600);
    return () => clearTimeout(t);
  }, [down]);

  useFrame(({ clock }, delta) => {
    if (!group.current || !mat.current) return;
    const beat = spin ? 1 + Math.sin(clock.elapsedTime * 2 + index) * 0.05 : 1;
    const target = down ? 0.35 : hover ? 1.18 : beat;
    const s = approach(group.current.scale.x, target, delta, down ? 6 : 12);
    group.current.scale.setScalar(s);
    mat.current.color.lerp(down ? RED_COLOR : METAL_COLOR, 1 - Math.exp(-8 * delta));
  });

  return (
    <group position={[Math.cos(angle) * ORBIT, 0, Math.sin(angle) * ORBIT]}>
      <group
        ref={group}
        onClick={(e) => {
          if (!isClick(e)) return;
          e.stopPropagation();
          setDown(true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          setCursor(true);
        }}
        onPointerOut={() => {
          setHover(false);
          setCursor(false);
        }}
      >
        <mesh>
          <cylinderGeometry args={[0.24, 0.24, 0.24, 6]} />
          <meshPhysicalMaterial
            ref={mat}
            color={METAL}
            metalness={0.7}
            roughness={0.28}
            clearcoat={0.8}
            emissive={down ? RED : index % 2 ? CYAN : VIOLET}
            emissiveIntensity={down ? 0.8 : hover ? 0.7 : 0.25}
          />
        </mesh>
        <mesh position={[0, 0.125, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.01, 6]} />
          <meshStandardMaterial
            color={down ? RED : index % 2 ? CYAN : VIOLET}
            emissive={down ? RED : index % 2 ? CYAN : VIOLET}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      </group>
      {/* Link to the control plane */}
      <mesh position={[-Math.cos(angle) * 0.52, 0, -Math.sin(angle) * 0.52]} rotation={[0, -angle, Math.PI / 2]}>
        <cylinderGeometry args={[0.01, 0.01, 0.56, 6]} />
        <meshBasicMaterial color={down ? RED : VIOLET} transparent opacity={0.5} />
      </mesh>
    </group>
  );
};

export const Cluster = ({ spin = true }) => {
  const ring = useRef();
  const setCursor = usePointerCursor();

  useFrame((_, delta) => {
    if (ring.current && spin) ring.current.rotation.y -= delta * 0.25;
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Control plane: metal hex base with a glowing core */}
      <mesh>
        <cylinderGeometry args={[0.5, 0.56, 0.3, 6]} />
        <meshPhysicalMaterial color={METAL_DARK} metalness={0.9} roughness={0.22} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.3, 0.38, 0.12, 6]} />
        <meshStandardMaterial color={VIOLET} emissive={VIOLET} emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <torusGeometry args={[ORBIT, 0.012, 8, 120]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
      <group ref={ring}>
        {Array.from({ length: PODS }, (_, i) => (
          <Pod key={i} index={i} setCursor={setCursor} spin={spin} />
        ))}
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/* Pipeline: click the loop to start a build; click a build to fail it.        */
/* -------------------------------------------------------------------------- */

const MAX_BUILDS = 9;
let buildSeq = 0;
const makeBuild = (offset) => ({ id: buildSeq++, offset, failed: false });

const Build = ({ build, curve, onFail, setCursor, speed }) => {
  const mesh = useRef();
  const progress = useRef(build.offset);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    if (build.failed) {
      mesh.current.position.y -= delta * 1.6;
      mesh.current.scale.setScalar(approach(mesh.current.scale.x, 0, delta, 5));
      return;
    }
    progress.current = (progress.current + delta * speed) % 1;
    mesh.current.position.copy(curve.getPointAt(progress.current));
    mesh.current.lookAt(curve.getPointAt((progress.current + 0.01) % 1));
  });

  const color = build.failed ? RED : build.id % 2 ? CYAN : VIOLET;

  return (
    <RoundedBox
      ref={mesh}
      args={[0.2, 0.2, 0.32]}
      radius={0.04}
      onClick={(e) => {
        if (!isClick(e)) return;
        e.stopPropagation();
        onFail(build.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setCursor(true);
      }}
      onPointerOut={() => setCursor(false)}
    >
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} toneMapped={false} />
    </RoundedBox>
  );
};

export const Pipeline = ({ spin = true }) => {
  const [builds, setBuilds] = useState(() =>
    Array.from({ length: 4 }, (_, i) => makeBuild(i / 4))
  );
  const setCursor = usePointerCursor();

  const curve = useMemo(() => {
    const points = [];
    for (let step = 0; step < 120; step += 1) {
      const t = (step / 120) * Math.PI * 2;
      const scale = 1.7 / (1 + Math.sin(t) ** 2);
      points.push(new THREE.Vector3(scale * Math.cos(t), Math.sin(t) * 0.3, scale * Math.sin(t) * Math.cos(t)));
    }
    return new THREE.CatmullRomCurve3(points, true);
  }, []);

  const addBuild = (e) => {
    if (!isClick(e)) return;
    e.stopPropagation();
    setBuilds((prev) =>
      prev.filter((b) => !b.failed).length >= MAX_BUILDS ? prev : [...prev, makeBuild(0)]
    );
  };

  const fail = (id) => {
    setBuilds((prev) => prev.map((b) => (b.id === id ? { ...b, failed: true } : b)));
    setTimeout(() => setBuilds((prev) => prev.filter((b) => b.id !== id)), 1200);
  };

  return (
    <group position={[0, 0.15, 0]}>
      <mesh
        onClick={addBuild}
        onPointerOver={() => setCursor(true)}
        onPointerOut={() => setCursor(false)}
      >
        <tubeGeometry args={[curve, 260, 0.08, 16, true]} />
        <meshPhysicalMaterial color={METAL} metalness={0.9} roughness={0.2} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      {builds.map((b) => (
        <Build key={b.id} build={b} curve={curve} onFail={fail} setCursor={setCursor} speed={spin ? 0.09 : 0} />
      ))}
    </group>
  );
};

/* -------------------------------------------------------------------------- */

/* OrbitControls blocks touch scrolling; only the horizontal swipe is ours. */
const AllowVerticalScroll = () => {
  const { gl } = useThree();
  useEffect(() => {
    const t = setTimeout(() => {
      gl.domElement.style.touchAction = "pan-y";
    }, 0);
    return () => clearTimeout(t);
  }, [gl]);
  return null;
};

/**
 * Canvas for one model: studio reflections, a soft contact shadow, drag to
 * turn. Renders only while on screen; reduced motion stops the idle spin.
 */
const ModelStage = ({ children, label }) => {
  const stage = useRef(null);
  const inView = useInView(stage, { margin: "120px" });
  const reducedMotion = useReducedMotion();
  // Hold still under the pointer so moving parts are easy to click.
  const [held, setHeld] = useState(false);
  const moving = !reducedMotion && !held;

  return (
    <Stage
      ref={stage}
      role="img"
      aria-label={label}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <Canvas
        dpr={[1, 2]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 1.5, 4.4], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[6, 2, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={4} position={[-4, 1, 1]} scale={[2, 4, 1]} color={VIOLET} />
          <Lightformer form="rect" intensity={3} position={[4, 0, -1]} scale={[2, 4, 1]} color={CYAN} />
          <Lightformer form="ring" intensity={2} position={[0, 1, -4]} scale={2} color={CORAL} />
        </Environment>
        {React.cloneElement(children, { spin: moving })}
        <ContactShadows position={[0, -1.15, 0]} opacity={0.55} scale={5} blur={2.4} far={2.5} resolution={256} frames={1} color="#0e0c1b" />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={moving}
          autoRotateSpeed={0.8}
          minPolarAngle={1.15}
          maxPolarAngle={1.15}
          rotateSpeed={0.6}
        />
        <AllowVerticalScroll />
      </Canvas>
    </Stage>
  );
};

export default ModelStage;
