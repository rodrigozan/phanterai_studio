import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Bit } from "../personagens/Bit";
import { DaviSentado } from "../personagens/Davi";
import { Cadeira, Escritorio } from "../cenarios/Escritorio";
import { Camera } from "../Camera";

const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["latin"] });

const Cena = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const freio = spring({ frame, fps, config: { damping: 9, stiffness: 140 } });
  const giro = interpolate(freio, [0, 1], [-1.1, 0]);
  const grito = frame < 45 ? 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.55)) : 0.25;
  const tremor = frame < 45 ? Math.sin(frame * 2.3) * 0.03 : 0;
  const piscar = frame % 60 > 55 ? 1 : 0;

  return (
    <>
      <Camera posicao={[0.1, 2.05, 4.3]} alvo={[0.1, 1.55, 0]} fov={46} />
      <color attach="background" args={["#0d0f2a"]} />
      <ambientLight intensity={0.55} color="#8f9bff" />
      <hemisphereLight args={["#7f8cff", "#1a1430", 0.6]} />
      <directionalLight position={[2.5, 4, 5]} intensity={2.3} color="#ffd9b8" />
      <directionalLight position={[-4, 2.5, -3]} intensity={1.2} color="#6f7dff" />
      <pointLight position={[0.8, 2.2, 1.6]} intensity={6} distance={5} color="#fbbf24" />
      <Escritorio frame={frame} />
      <group rotation={[0, giro, 0]}>
        <Cadeira />
        <group position={[tremor, 0, 0]}>
          <DaviSentado boca={grito} sobrancelha={0.9} olhar={[0.2, 0.1]} arregalado={1.18} bracos={0.05} />
        </group>
      </group>
      <group position={[1.35, 0, -0.75]} rotation={[0, -0.45, 0]}>
        <Bit piscar={piscar} olhar={[-0.6, -0.3]} bracoEsquerdo={0.85} inclina={0.05} />
      </group>
    </>
  );
};

export const BitResolveLookTeste = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 11, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0f2a" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0.15, 1.85, 4.6], fov: 42 }}>
        <Cena />
      </ThreeCanvas>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.15 }}>
        <div
          style={{
            fontFamily,
            fontWeight: 800,
            fontSize: 104,
            color: "#fff",
            letterSpacing: -1,
            textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.6)",
            transform: `scale(${pop})`,
          }}
        >
          A conta é MINHA!
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
