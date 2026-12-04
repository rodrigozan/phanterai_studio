// Capa livre v2 de 04/12 (nichos virais com o Claude), pedida pelo Rod no lugar de "PARE DE CHUTAR NICHO".
// Metáfora: "o achado". Um card de vídeo do YouTube desenhado por nós com o dado real do vídeo (canal de finanças com 7,3 mil
// inscritos, vídeo com 1,7 mi de views, 4.590x a média do canal; captura cap-03). A faísca do Claude vira a lupa que achou.
// Sem nome nem arte do canal. Pantera já aprovada (pantera/surpresa.png), nenhuma imagem nova de IA.
import { AbsoluteFill } from "remotion";
import { ANTON, INTER, Faisca, Pantera } from "../CapaFormatos";

const Olho = ({ size }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 100 62">
    <path d="M4 31 C 22 4, 78 4, 96 31 C 78 58, 22 58, 4 31 Z" fill="#fff" />
    <circle cx="50" cy="31" r="19" fill="#0F0F0F" /><circle cx="57" cy="24" r="6" fill="#fff" />
  </svg>
);
const SetaVerde = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 92 L50 22 M20 50 L50 16 L80 50" fill="none" stroke="#22C55E" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default ({ slug }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 36% 55%, #6B2D10 0%, #24102A 42%, #07050D 78%)" }}>
    <div style={{ position: "absolute", left: 20, top: 150, width: 880, height: 520, borderRadius: 60, background: "radial-gradient(circle, rgba(255,138,61,0.55), rgba(255,138,61,0) 68%)", filter: "blur(30px)" }} />
    <div style={{ position: "absolute", left: 50, top: 185, width: 820, height: 430, borderRadius: 30, background: "#161616", border: "4px solid #3D3D3D", transform: "rotate(-3deg)", boxShadow: "0 40px 90px rgba(0,0,0,0.75)", boxSizing: "border-box", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 26, top: 24, padding: "6px 26px", borderRadius: 40, background: "#3A3A3A", color: "#F1F1F1", fontFamily: INTER, fontWeight: 800, fontSize: 38, whiteSpace: "nowrap" }}>7,3 mil inscritos</div>
      <div style={{ position: "absolute", left: 24, top: 78, display: "flex", alignItems: "center", gap: 16 }}>
        <Olho size={88} />
        <div style={{ fontFamily: ANTON, fontSize: 232, lineHeight: 1.1, color: "#fff", whiteSpace: "nowrap", textShadow: "0 0 50px rgba(255,255,255,0.25), 0 10px 0 rgba(0,0,0,0.5)" }}>1,7 MI</div>
        <SetaVerde size={104} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: "#4A4A4A" }}><div style={{ width: "74%", height: 14, background: "#FF0000" }} /></div>
    </div>
    <Pantera slug={slug} pose="surpresa" style={{ left: 880, top: 215, width: 390, filter: "drop-shadow(0 24px 40px rgba(0,0,0,0.6))" }} />
    <div style={{ position: "absolute", left: 500, top: 520, padding: "0 30px", borderRadius: 18, background: "#FBBF24", border: "7px solid #fff", transform: "rotate(6deg)", boxShadow: "0 24px 50px rgba(0,0,0,0.65)", fontFamily: ANTON, fontSize: 150, lineHeight: 1.12, color: "#1A0C20", whiteSpace: "nowrap" }}>4.590X</div>
    <svg width="360" height="300" viewBox="0 0 360 300" style={{ position: "absolute", left: 600, top: 0 }}>
      <line x1="262" y1="82" x2="338" y2="14" stroke="#D97757" strokeWidth="34" strokeLinecap="round" />
      <circle cx="190" cy="150" r="112" fill="rgba(255,255,255,0.14)" stroke="#D97757" strokeWidth="24" />
    </svg>
    <div style={{ position: "absolute", left: 600 + 190 - 75, top: 0 + 150 - 75 }}><Faisca size={150} tile={false} /></div>
  </AbsoluteFill>
);
