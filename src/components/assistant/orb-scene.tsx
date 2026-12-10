import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { AiOrbState } from "./ai-orb";

/** Visual tuning per real assistant state. Values are colors/energies only; state comes from the voice loop. */
const LOOK: Record<AiOrbState, { core: string; ring: number; glow: number }> = {
  idle: { core: "#3b82f6", ring: 0.25, glow: 1.2 },
  listening: { core: "#38bdf8", ring: 0.6, glow: 2 },
  processing: { core: "#4688ff", ring: 1.4, glow: 1.6 },
  speaking: { core: "#60a5fa", ring: 0.7, glow: 2.2 },
  success: { core: "#34d399", ring: 0.4, glow: 2 },
  error: { core: "#f87171", ring: 0.2, glow: 1.4 },
};

function Orb({
  stateRef,
  levelRef,
}: {
  stateRef: RefObject<AiOrbState>;
  levelRef?: RefObject<number> | undefined;
}) {
  const shell = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);
  const rings = useRef<THREE.Group>(null);
  const dust = useRef<THREE.Points>(null);
  const color = useMemo(() => new THREE.Color(), []);
  const level = useRef(0);
  const dustGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pts = new Float32Array(40 * 3);
    for (let i = 0; i < 40; i++) {
      const r = 1.5 + Math.random() * 0.6;
      const a = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 1.6;
      pts.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    return g;
  }, []);
  useEffect(() => () => dustGeo.dispose(), [dustGeo]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = stateRef.current ?? "idle";
    const look = LOOK[s];
    const live = levelRef?.current ?? -1;
    const target =
      (s === "listening" || s === "speaking") && live >= 0 ? live : s === "processing" ? 0.35 : 0.1;
    level.current += (target - level.current) * (1 - Math.exp(-8 * dt));
    const t = clock.elapsedTime;
    if (shell.current) {
      shell.current.rotation.y += dt * 0.15;
      shell.current.position.y = Math.sin(t * 0.8) * 0.04;
    }
    if (core.current && coreMat.current) {
      core.current.scale.setScalar(0.3 + level.current * 0.1);
      color.set(look.core);
      coreMat.current.emissive.lerp(color, 1 - Math.exp(-4 * dt));
      coreMat.current.emissiveIntensity = look.glow + level.current * 2;
    }
    if (rings.current) {
      rings.current.children.forEach((r, i) => {
        r.rotation.z += dt * look.ring * (i ? -0.7 : 1);
      });
    }
    if (dust.current) dust.current.rotation.y -= dt * 0.08 * (1 + look.ring);
  });

  return (
    <group>
      <mesh ref={shell}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          color="#bfdbfe"
          transparent
          opacity={0.32}
          roughness={0.05}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.6}
          iridescence={0.4}
          iridescenceIOR={1.3}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={core}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial ref={coreMat} color="#1e3a8a" emissive="#3b82f6" toneMapped={false} />
      </mesh>
      <group ref={rings}>
        <mesh rotation={[1.2, 0.3, 0]}>
          <torusGeometry args={[1.35, 0.008, 8, 160]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.7} toneMapped={false} />
        </mesh>
        <mesh rotation={[1.7, -0.5, 0.4]}>
          <torusGeometry args={[1.5, 0.006, 8, 160]} />
          <meshBasicMaterial color="#93c5fd" transparent opacity={0.5} toneMapped={false} />
        </mesh>
      </group>
      <points ref={dust} geometry={dustGeo}>
        <pointsMaterial size={0.035} color="#bae6fd" transparent opacity={0.8} sizeAttenuation />
      </points>
    </group>
  );
}

export default function OrbScene(props: {
  stateRef: RefObject<AiOrbState>;
  levelRef?: RefObject<number> | undefined;
}) {
  return (
    <div className="ai-orb__canvas" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.2], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop="always"
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[2, 3, 3]} intensity={30} color="#bfdbfe" />
        <pointLight position={[-3, -1, 2]} intensity={14} color="#22d3ee" />
        <Environment resolution={64}>
          <Lightformer intensity={2.5} position={[0, 4, 2]} scale={[6, 2, 1]} color="#ffffff" />
          <Lightformer
            intensity={1.5}
            position={[-4, 0, 1]}
            rotation-y={Math.PI / 2}
            scale={[6, 1, 1]}
            color="#60a5fa"
          />
          <Lightformer
            intensity={1.2}
            position={[4, -1, 1]}
            rotation-y={-Math.PI / 2}
            scale={[6, 1, 1]}
            color="#22d3ee"
          />
        </Environment>
        <Orb {...props} />
      </Canvas>
    </div>
  );
}
