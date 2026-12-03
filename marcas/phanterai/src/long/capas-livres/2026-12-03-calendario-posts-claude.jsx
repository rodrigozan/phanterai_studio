// Capa livre de 03/12 (calendário de posts com o Claude). Metáfora: o calendário de parede com os 30 dias do mês já preenchidos,
// ao lado do "o que postar hoje?" riscado. Os formatos (Reels, carrossel, foto, stories) são os mesmos da planilha real do vídeo.
// Pantera já aprovada (pantera/comemorando.png), nenhuma imagem nova de IA.
import { AbsoluteFill } from "remotion";
import { ANTON, INTER, MARKER, Pantera, caber } from "../CapaFormatos";

const COR = { Reels: "#7C3AED", Carrossel: "#F2B705", Foto: "#16A34A", Stories: "#06B6D4" };
const SEQ = ["Reels", "Foto", "Stories", "Carrossel", "Reels", "Foto", "Stories", "Carrossel", "Reels", "Foto", "Stories", "Carrossel", "Foto", "Reels", "Stories", "Foto", "Stories", "Carrossel", "Foto", "Reels", "Stories", "Foto", "Carrossel", "Foto", "Reels", "Stories", "Carrossel", "Foto", "Reels", "Stories"];

export default ({ slug }) => {
  const s = caber("RESOLVIDO", 600, 168, 0.5);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 40%, #2B1A5C, #0B0820 70%)" }}>
      <div style={{ position: "absolute", left: 640, top: 56, width: 590, height: 610, background: "#fff", borderRadius: 26, transform: "rotate(3.5deg)", boxShadow: "0 36px 80px rgba(0,0,0,0.65)", padding: "20px 22px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 44, color: "#B83280", marginBottom: 10 }}>JANEIRO</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
          {Array.from({ length: 4 }, (_, i) => <div key={"v" + i} />)}
          {SEQ.map((f, i) => (
            <div key={i} style={{ height: 88, borderRadius: 12, background: COR[f], color: f === "Reels" ? "#fff" : "#140B2E", fontFamily: ANTON, fontSize: 38, padding: "6px 10px", boxSizing: "border-box" }}>{i + 1}</div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 70, fontFamily: MARKER, fontSize: 62, color: "#A8A3BD", whiteSpace: "nowrap", transform: "rotate(-3deg)" }}>
        O que posto hoje?
        <svg width="520" height="70" style={{ position: "absolute", left: -10, top: -2 }}><path d="M0 40 L520 26" stroke="#EF4444" strokeWidth="12" strokeLinecap="round" /></svg>
      </div>
      <div style={{ position: "absolute", left: 40, top: 190, fontFamily: ANTON, fontSize: s, lineHeight: 1, color: "#22C55E", textShadow: "0 0 50px rgba(34,197,94,0.55), 0 10px 30px rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>RESOLVIDO</div>
      <div style={{ position: "absolute", left: 44, top: 400, padding: "12px 38px", borderRadius: 60, background: "#F2B705", color: "#140B2E", fontFamily: INTER, fontWeight: 900, fontSize: 60, transform: "rotate(-2deg)", boxShadow: "0 16px 36px rgba(0,0,0,0.55)" }}>1 PEDIDO</div>
      <Pantera slug={slug} pose="comemorando" style={{ left: 330, top: 410, width: 330 }} />
    </AbsoluteFill>
  );
};
