// Capa livre: uma moeda abre uma trilha de quatro episódios. Grafismo original.
import { AbsoluteFill } from "remotion";
import { ANTON } from "../CapaFormatos";

const MAG = "#9A015C", AMARELO = "#DFD011", ROSA = "#E6335D", ESCURO = "#240018";
const Texto = ({ children, size, color = "#fff", style = {} }) => (
  <div style={{ position: "absolute", fontFamily: ANTON, fontSize: size, lineHeight: 0.92, color, whiteSpace: "nowrap", textTransform: "uppercase", ...style }}>{children}</div>
);

export default function Capa() {
  const nodes = ["1", "2", "3", "4"];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 75% 38%, #B51670 0%, ${MAG} 36%, ${ESCURO} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.13, backgroundImage: "radial-gradient(#fff 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
      <Texto size={100} color={AMARELO} style={{ left: 54, top: 52, textShadow: "0 8px 0 #3A0023" }}>E DEPOIS?</Texto>
      <Texto size={66} style={{ left: 60, top: 184 }}>UMA META</Texto>
      <Texto size={66} style={{ left: 60, top: 258 }}>VIRA SÉRIE</Texto>
      <svg width="1280" height="720" viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0 }}>
        <path d="M190 505 C300 405 405 600 535 500 S760 440 875 500 S1030 580 1150 420" fill="none" stroke="#16000D" strokeWidth="44" strokeLinecap="round" opacity=".42" />
        <path d="M190 490 C300 390 405 585 535 485 S760 425 875 485 S1030 565 1150 405" fill="none" stroke={AMARELO} strokeWidth="17" strokeLinecap="round" strokeDasharray="1 1" />
        {nodes.map((n, i) => {
          const x = [250, 500, 750, 1000][i], y = [440, 485, 440, 485][i];
          return <g key={n}><circle cx={x} cy={y} r="54" fill={i === 3 ? ROSA : "#fff"} stroke={AMARELO} strokeWidth="8" /><text x={x} y={y + 19} textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="900" fontSize="56" fill={i === 3 ? "#fff" : MAG}>{n}</text></g>;
        })}
        <circle cx="1110" cy="220" r="83" fill={AMARELO} stroke="#fff" strokeWidth="8" />
        <circle cx="1110" cy="220" r="63" fill="#C9B900" stroke="#7A7100" strokeWidth="4" />
        <text x="1110" y="239" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="900" fontSize="52" fill="#675E00">1¢</text>
        <path d="M1135 395 l56 0 -28 48z" fill={AMARELO} />
      </svg>
      <div style={{ position: "absolute", right: 52, bottom: 45, padding: "10px 22px", borderRadius: 16, background: AMARELO, color: MAG, fontFamily: ANTON, fontSize: 43, letterSpacing: 1 }}>MISSÃO → EPISÓDIOS</div>
    </AbsoluteFill>
  );
}
