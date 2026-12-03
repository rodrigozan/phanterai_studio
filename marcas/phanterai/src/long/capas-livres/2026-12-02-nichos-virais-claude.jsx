// Capa livre de 02/12 (nichos virais com o Claude). Metáfora: a pantera observa o vale antes de caçar, em vez de chutar.
// Imagem da pantera já aprovada (ia/ai-05-cacada.png, reaproveitada; nenhuma imagem nova de IA). Texto: PARE DE CHUTAR.
import { AbsoluteFill, Img } from "remotion";
import { ANTON, caber } from "../CapaFormatos";
import { pasta } from "../base";

export default ({ slug }) => {
  const s2 = caber("CHUTAR", 700, 290, 0.52);
  return (
    <AbsoluteFill style={{ background: "#05040C" }}>
      <Img src={pasta(slug, "ia/ai-05-cacada.png")} style={{ position: "absolute", left: -120, top: -30, width: 1400, height: 787, maxWidth: "none" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,4,12,0) 22%, rgba(5,4,12,0.82) 55%, rgba(5,4,12,0.94) 100%)" }} />
      <div style={{ position: "absolute", left: 540, top: 90, width: 720, textAlign: "center", fontFamily: ANTON, fontSize: 170, lineHeight: 1, color: "#fff", textShadow: "0 10px 0 rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>PARE DE</div>
      <div style={{ position: "absolute", left: 540, top: 262, width: 720, textAlign: "center", fontFamily: ANTON, fontSize: s2, lineHeight: 1, color: "#FBBF24", textShadow: "0 0 50px rgba(251,191,36,0.55), 0 10px 0 rgba(0,0,0,0.5)" }}>CHUTAR</div>
      <div style={{ position: "absolute", left: 610, top: 520, width: 580, height: 14, borderRadius: 7, background: "#EF4444" }} />
    </AbsoluteFill>
  );
};
