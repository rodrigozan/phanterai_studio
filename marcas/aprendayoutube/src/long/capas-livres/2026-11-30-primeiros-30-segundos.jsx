// Capa livre de 30/11 (os primeiros 30 segundos que o YouTube mede): player de vídeo com a barra de progresso
// e a seta "SAÍRAM AQUI" cravada no 0:30, onde a plateia some. Paleta do banner do Aprenda YouTube.
import { AbsoluteFill } from "remotion";
import { ANTON } from "../CapaFormatos";

const MAG = "#9A015C", AMA = "#DFD011", PLAY = "#E6335D", ESC = "#4E002F";
const X30 = 300; // posição do 0:30 na barra (de 0 a 1060)

export default () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 30%, ${MAG}, ${ESC})` }}>
    {/* tela do player */}
    <div style={{ position: "absolute", left: 110, top: 40, width: 1060, height: 520, borderRadius: 26, background: "#12030b", border: "6px solid rgba(255,255,255,0.18)", boxShadow: "0 30px 70px rgba(0,0,0,0.6)", overflow: "hidden" }}>
      {/* plateia: cabeças que somem depois do 0:30 */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = 60 + i * 72, fora = x > X30 - 20;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 300 + (i % 2) * 40, opacity: fora ? 0.13 : 1 }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: fora ? "#fff" : AMA, margin: "0 auto" }} />
            <div style={{ width: 70, height: 90, borderRadius: "35px 35px 8px 8px", background: fora ? "#fff" : AMA, marginTop: 6 }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: X30 + 60, top: 50, fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: "#fff", textShadow: "0 8px 0 #000" }}>SAÍRAM</div>
      <div style={{ position: "absolute", left: X30 + 60, top: 200, fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: AMA, textShadow: "0 8px 0 #000" }}>AQUI</div>
    </div>
    {/* barra de progresso */}
    <div style={{ position: "absolute", left: 110, top: 600, width: 1060, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.3)" }} />
    <div style={{ position: "absolute", left: 110, top: 600, width: X30, height: 22, borderRadius: 11, background: PLAY }} />
    <div style={{ position: "absolute", left: 110 + X30 - 24, top: 587, width: 48, height: 48, borderRadius: 24, background: PLAY, border: "6px solid #fff" }} />
    <div style={{ position: "absolute", left: 110 + X30 - 95, top: 640, width: 190, textAlign: "center", fontFamily: ANTON, fontSize: 70, lineHeight: 1, color: "#fff" }}>0:30</div>
    {/* seta do texto até o marcador */}
    <svg width="1280" height="720" style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`M ${X30 + 160} 360 Q ${X30 + 60} 470 ${X30 + 118} 572`} stroke={PLAY} strokeWidth="18" fill="none" strokeLinecap="round" />
      <path d={`M ${X30 + 82} 540 L ${X30 + 116} 584 L ${X30 + 148} 536`} stroke={PLAY} strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </AbsoluteFill>
);
