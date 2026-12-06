// Capa vertical do EP01 (1080x1920, 1 quadro): cena 3D do frame de abertura + título grande.
// Render: yarn remotion still src/three/index.jsx BitResolveEp01Capa out/bitresolve/ep01-capa.png --gl=swangle
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Cena3D } from "./Ep01";

const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["latin"] });

const T = 1.0;
const BATIDA = { id: "b01", inicio: 0, fim: 2, camera: "capa", falas: [{ quem: "davi", inicio: 0.12, fim: 1.374 }] };

const sombra = "0 8px 0 rgba(0,0,0,0.6), 0 0 34px rgba(0,0,0,0.65)";

export const BitResolveEp01Capa = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0f2a", fontFamily }}>
      <ThreeCanvas width={width} height={height}>
        <Cena3D t={T} b={BATIDA} lt={T} p={0.5} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,30,0.85) 0%, rgba(8,8,30,0.35) 30%, rgba(8,8,30,0) 45%, rgba(8,8,30,0) 62%, rgba(8,8,30,0.7) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.1 }}>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 132, lineHeight: 0.98, textAlign: "center", textShadow: sombra, maxWidth: "92%" }}>
          A IA ME
          <br />
          <span style={{ color: "#fbbf24" }}>PRENDEU</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: height * 0.25 }}>
        <div style={{ background: "#f97316", color: "#fff", fontWeight: 800, fontSize: 74, padding: "10px 38px", borderRadius: 28, boxShadow: "0 10px 0 rgba(0,0,0,0.45)", textShadow: "0 4px 0 rgba(0,0,0,0.35)" }}>
          BRIEFING → 3 SLIDES
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
