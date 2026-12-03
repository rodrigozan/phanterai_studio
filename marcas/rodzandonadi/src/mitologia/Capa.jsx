import { AbsoluteFill, Img } from "remotion";
import { colors, radii } from "../theme";
import { FONT, marca, pasta } from "../base";

const CORES = ["#4FA3D1", "#6FBF5B", "#E0663A", "#D9B26A", "#9FB8FF", "#F2B544", "#E9D9B6"];

export const CapaMitologia = ({ slug = "mitologia-com-ia" }) => (
  <AbsoluteFill style={{ background: colors.roxoEscuro, fontFamily: FONT, overflow: "hidden" }}>
    <Img src={pasta(slug, "zanathos/ep1-mapa-final.png")} style={{ position: "absolute", right: -40, top: -330, width: 760, height: 1351, objectFit: "cover", opacity: 0.55, filter: "saturate(0.8)" }} />
    <AbsoluteFill style={{ background: `linear-gradient(90deg, ${colors.roxoEscuro} 38%, ${colors.roxoEscuro}00 78%)` }} />
    <div style={{ position: "absolute", left: 60, top: 90, color: colors.branco, fontWeight: 900, fontSize: 190, lineHeight: 0.86, textTransform: "uppercase", textShadow: "0 8px 0 #000a" }}>
      NÃO PEÇA
      <div style={{ color: colors.amarelo }}>DEUSES</div>
    </div>
    <div style={{ position: "absolute", left: 66, top: 470, display: "flex", gap: 18 }}>
      {CORES.map((c, i) => (
        <div key={c} style={{ width: 72, height: 72, borderRadius: radii.pill, background: c, boxShadow: `0 0 28px ${c}aa`, border: `4px solid ${colors.roxoEscuro}`, marginTop: i % 2 ? 14 : 0 }} />
      ))}
    </div>
    <Img src={marca("simbolo-amarelo.png")} style={{ position: "absolute", right: 36, bottom: 30, height: 110 }} />
  </AbsoluteFill>
);
