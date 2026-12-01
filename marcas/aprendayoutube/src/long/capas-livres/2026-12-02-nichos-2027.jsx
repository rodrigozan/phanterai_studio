// Capa livre de 02/12 (10 nichos para ganhar dinheiro em 2027): UMA metáfora, o gráfico de barras em que uma barra sai da tela.
// Dados reais: mediana de dinheiro por mil views por nicho, AIR (300 canais, mai/2025 a mai/2026): educação e ciência 10,22,
// estilo de vida 2,98, tecnologia 2,33, música 2,28, culinária 2,25, games 2,05, finanças 2,01, saúde e fitness 1,23.
import { AbsoluteFill } from "remotion";
import { ANTON } from "../CapaFormatos";

const MAG = "#9A015C", AMA = "#DFD011", PLAY = "#E6335D", PRETO = "#16000D";
const BARRAS = [10.22, 2.98, 2.33, 2.28, 2.25, 2.05, 2.01, 1.23];
const T = ({ children, size, cor = "#fff", style = {} }) => (
  <div style={{ position: "absolute", fontFamily: ANTON, fontSize: size, lineHeight: 0.95, color: cor, whiteSpace: "nowrap", textTransform: "uppercase", ...style }}>{children}</div>
);

export default function Capa() {
  const base = 690;
  const k = 610 / 10.22; // a maior barra quase toca o topo
  const x0 = 715, w = 50, gap = 14;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 20%, ${MAG}, ${PRETO} 90%)` }}>
      <T size={188} cor={AMA} style={{ left: 48, top: 50, textShadow: "0 12px 0 #000" }}>Qual</T>
      <T size={188} style={{ left: 48, top: 250, textShadow: "0 12px 0 #000" }}>paga</T>
      <T size={188} style={{ left: 48, top: 450, textShadow: "0 12px 0 #000" }}>mais?</T>
      <svg width="1280" height="720" style={{ position: "absolute" }}>
        <line x1="700" y1={base} x2="1250" y2={base} stroke="#ffffff55" strokeWidth="4" />
        {BARRAS.map((v, i) => {
          const h = v * k;
          const x = x0 + i * (w + gap);
          return <rect key={i} x={x} y={base - h} width={w} height={h} rx="8" fill={i === 0 ? AMA : "#ffffffcc"} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: x0 + w + 20, top: 60, background: "#fff", borderRadius: 20, padding: "6px 30px" }}>
        <span style={{ fontFamily: ANTON, fontSize: 82, lineHeight: 1.2, color: PLAY, whiteSpace: "nowrap" }}>US$ 10,22</span>
      </div>
      <div style={{ position: "absolute", left: x0 + w + 26, top: 170, fontFamily: ANTON, fontSize: 40, whiteSpace: "nowrap", color: "#fff", textTransform: "uppercase", letterSpacing: 1 }}>por mil views</div>
    </AbsoluteFill>
  );
}
