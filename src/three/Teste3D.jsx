// Teste de fumaça do stack 3D (Remotion + Three.js via @remotion/three).
// Comum a todas as marcas, como src/shotcraft. Serve para medir tempo e memória do render 3D no VPS
// (sem GPU: render com --gl=swangle e --concurrency=1). Animação só por useCurrentFrame, nunca useFrame.
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const Cena = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const entrada = spring({ frame, fps, config: { damping: 12 } });
  const giro = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const cameraZ = interpolate(frame, [0, durationInFrames], [9, 6.5]);

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={30} color="#7c3aed" />
      <pointLight position={[3, -3, -2]} intensity={25} color="#f59e0b" />
      <group position={[0, 0, -cameraZ + 6.5]} scale={entrada}>
        <mesh rotation={[giro * 0.5, giro, 0]}>
          <torusKnotGeometry args={[1.4, 0.42, 220, 32]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.22} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = giro + (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 3, Math.sin(a * 2) * 0.6, Math.sin(a) * 3]}>
              <icosahedronGeometry args={[0.28, 0]} />
              <meshStandardMaterial color={i % 2 ? "#7c3aed" : "#f59e0b"} roughness={0.4} flatShading />
            </mesh>
          );
        })}
      </group>
    </>
  );
};

export const Teste3D = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #1e1b4b 0%, #050508 70%)" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 9], fov: 45 }}>
        <Cena />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
