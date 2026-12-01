// Capa livre de 01/12 (app de pedidos com o Claude). Metáfora: o caderninho de pedidos da marmitaria vira um app
// no computador. Caderno riscado à esquerda, seta, ícone do app + janela com o caixa real do vídeo (R$ 460,00).
import { AbsoluteFill } from "remotion";
import { ANTON, INTER, MARKER, Faisca, Pantera } from "../CapaFormatos";

const LAR = "#C2410C";
const Caderno = () => (
  <div style={{ position: "absolute", left: 50, top: 210, width: 430, height: 470, background: "#FFFDF2", borderRadius: 14, transform: "rotate(-7deg)", boxShadow: "0 24px 50px rgba(0,0,0,0.5)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 54, background: "#E9E2C8", borderRight: "3px solid #E06464" }} />
    {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 14, top: 26 + i * 50, width: 26, height: 26, borderRadius: 13, background: "#2A2A2A" }} />)}
    {["2 feijoada 11h30", "3 frango 11h45", "1 veget. 12h??", "5 parmeg. Lima", "R$ 56+66+... ?"].map((t, i) => (
      <div key={i} style={{ position: "absolute", left: 80, top: 30 + i * 84, fontFamily: MARKER, fontSize: 44, color: "#1E3A8A", whiteSpace: "nowrap", transform: `rotate(${(i % 2 ? 1 : -1) * 2}deg)` }}>{t}</div>
    ))}
    <svg width="430" height="470" style={{ position: "absolute", left: 0, top: 0 }}>
      <path d="M70 60 L400 420 M400 60 L70 420" stroke="#E11D2E" strokeWidth="22" strokeLinecap="round" opacity="0.92" />
    </svg>
  </div>
);
const Janela = () => (
  <div style={{ position: "absolute", left: 650, top: 250, width: 590, height: 400, borderRadius: 22, background: "#FFF8EE", boxShadow: "0 30px 70px rgba(0,0,0,0.55)", overflow: "hidden", fontFamily: INTER }}>
    <div style={{ height: 56, background: "#F3F3F3", display: "flex", alignItems: "center", gap: 14, padding: "0 20px", fontWeight: 800, fontSize: 26, color: "#222" }}>
      <div style={{ width: 36, height: 36, borderRadius: 9, background: LAR, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>P</div>Pedidos do Dia
    </div>
    <div style={{ margin: 26, borderRadius: 20, background: "#166534", color: "#fff", padding: "22px 28px" }}>
      <div style={{ fontSize: 30, fontWeight: 500, color: "#D1FAE5" }}>Caixa do dia</div>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05 }}>R$ 460</div>
    </div>
    <div style={{ display: "flex", gap: 18, margin: "0 26px" }}>
      {[["8", "pedidos"], ["8", "entregues"]].map(([n, t]) => (
        <div key={t} style={{ flex: 1, background: "#fff", borderRadius: 16, padding: "12px 20px", fontSize: 26, color: "#7A5A44", boxShadow: "0 3px 12px #0001" }}><b style={{ color: "#2B1D12", fontSize: 40 }}>{n}</b> {t}</div>
      ))}
    </div>
  </div>
);
export default ({ slug }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 40%, #3B1A6B, #120826 75%)" }}>
    <div style={{ position: "absolute", left: 40, top: 18, fontFamily: ANTON, fontSize: 180, lineHeight: 1, color: "#fff", textTransform: "uppercase", textShadow: "0 10px 0 rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>
      Virou <span style={{ color: "#FFD43B" }}>app</span>
    </div>
    <Caderno />
    <svg width="220" height="160" style={{ position: "absolute", left: 455, top: 360 }}>
      <path d="M10 80 L170 80 M120 25 L185 80 L120 135" stroke="#FFD43B" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
    <Janela />
    <div style={{ position: "absolute", right: 40, top: 40 }}><Faisca size={150} /></div>
  </AbsoluteFill>
);
