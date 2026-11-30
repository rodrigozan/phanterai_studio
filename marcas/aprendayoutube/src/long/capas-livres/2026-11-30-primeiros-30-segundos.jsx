// Capas livres de 30/11 (primeiros 30 segundos). Refeitas a pedido do Rod: uma ideia por capa, texto gigante.
// v: "cumprimento" (a frase que expulsa), "ponte" (a barra quebra no 0:30), "saida" (porta de saída no 0:30).
import { AbsoluteFill } from "remotion";
import { ANTON } from "../CapaFormatos";

const MAG = "#9A015C", AMA = "#DFD011", PLAY = "#E6335D", ESC = "#4E002F", PRETO = "#16000D";
const T = ({ children, size, cor = "#fff", style = {} }) => (
  <div style={{ position: "absolute", fontFamily: ANTON, fontSize: size, lineHeight: 1, color: cor, whiteSpace: "nowrap", textTransform: "uppercase", ...style }}>{children}</div>
);
const Boneco = ({ x, y, e = 1, giro = 0, cor = "#fff" }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${e})`} stroke={cor} strokeWidth="20" strokeLinecap="round" fill="none">
    <circle cx="0" cy="-62" r="25" fill={cor} stroke="none" />
    <path d="M0 -26 L0 30 M0 -14 L-40 -42 M0 -14 L42 -38 M0 30 L-32 76 M0 30 L36 70" />
  </g>
);

const Cumprimento = () => (
  <AbsoluteFill style={{ background: `linear-gradient(135deg, ${MAG}, ${PRETO})` }}>
    <T size={158} style={{ left: 70, top: 95, textShadow: "0 12px 0 rgba(0,0,0,0.45)" }}>“Oi, gente!”</T>
    <div style={{ position: "absolute", left: 70, top: 350, background: PLAY, borderRadius: 24, width: 830, height: 280, transform: "rotate(-3deg)", boxShadow: "0 24px 50px rgba(0,0,0,0.5)" }} />
    <T size={180} style={{ left: 110, top: 398, transform: "rotate(-3deg)" }}>Tchau.</T>
    <svg width="1280" height="720" style={{ position: "absolute" }}>
      <circle cx="1105" cy="490" r="120" fill={AMA} />
      <path d="M1057 442 L1153 538 M1153 442 L1057 538" stroke={MAG} strokeWidth="44" strokeLinecap="round" />
    </svg>
  </AbsoluteFill>
);

const Ponte = () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 25%, ${MAG}, ${PRETO} 90%)` }}>
    <T size={170} style={{ left: 50, top: 40, textShadow: "0 12px 0 #000" }}>Caíram</T>
    <T size={170} cor={AMA} style={{ left: 50, top: 215, textShadow: "0 12px 0 #000" }}>aqui</T>
    <svg width="1280" height="720" style={{ position: "absolute" }}>
      <path d="M0 600 L720 600 L695 630 L735 650 L710 680 L0 680 Z" fill={PLAY} />
      <path d="M800 598 L1280 690 L1280 760 L775 668 L805 642 L778 620 Z" fill="#7d6470" />
      <Boneco x={150} y={525} e={0.95} cor={AMA} /><Boneco x={300} y={525} e={0.95} cor={AMA} /><Boneco x={450} y={525} e={0.95} cor={AMA} />
      <Boneco x={850} y={360} e={1.15} giro={35} /><Boneco x={1010} y={450} e={1} giro={115} /><Boneco x={1170} y={575} e={0.85} giro={200} />
    </svg>
    <div style={{ position: "absolute", left: 930, top: 55, background: "#fff", borderRadius: 22, padding: "8px 34px" }}>
      <span style={{ fontFamily: ANTON, fontSize: 100, lineHeight: 1.2, color: PLAY }}>0:30</span>
    </div>
  </AbsoluteFill>
);

const Saida = () => (
  <AbsoluteFill style={{ background: `linear-gradient(100deg, ${PRETO} 45%, ${MAG})` }}>
    <T size={160} style={{ left: 55, top: 95 }}>Todo</T>
    <T size={160} style={{ left: 55, top: 275 }}>mundo</T>
    <T size={220} cor={AMA} style={{ left: 55, top: 455 }}>sai</T>
    <svg width="1280" height="720" style={{ position: "absolute" }}>
      <rect x="860" y="170" width="360" height="550" fill="#fff" />
      <path d="M860 170 L975 230 L975 720 L860 720 Z" fill={AMA} />
      <circle cx="945" cy="475" r="16" fill={ESC} />
      <Boneco x={1100} y={520} e={2.1} giro={12} cor={MAG} />
    </svg>
    <div style={{ position: "absolute", left: 860, top: 30, width: 360, textAlign: "center", background: PLAY, borderRadius: 18 }}>
      <span style={{ fontFamily: ANTON, fontSize: 90, lineHeight: 1.3, color: "#fff" }}>0:30</span>
    </div>
  </AbsoluteFill>
);

const V = { cumprimento: Cumprimento, ponte: Ponte, saida: Saida };
export default ({ v = "cumprimento" }) => { const C = V[v]; return <C />; };
