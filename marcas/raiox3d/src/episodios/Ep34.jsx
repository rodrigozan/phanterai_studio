import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep34/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Hidreletrica, HIDRO } from "../cenarios/Hidreletrica";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
export const RAIOX_EP34_FPS = 30;
export const RAIOX_EP34_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP34_FPS);
const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const fala = timeline.batidas.flatMap((b) => b.falas);
const batida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas.at(-1);
const lin = (t, a, b, x = 0, y = 1) => interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const AMARELO = "#facc15";

const CAMS = {
  b01: { p: [27.7, 2.2, 10.8], a: [26.6, 2.6, 0], fov: 50 },
  b02: { p: [-1, 13, 24], a: [-4, 4, -2], fov: 50 },
  b03: { p: [1.2, 5.2, 19], a: [0.8, 4.0, 0], fov: 42 },
  b04: { p: [6.8, 2.6, 6.2], a: [4.5, 1.3, 0], fov: 40 },
  b05: { p: [6.8, 4.8, 5.6], a: [4.5, 3.3, 0], fov: 40 },
  b06: { p: [3, 8, 10], a: [16, 3.5, -9], fov: 55 },
  b07: { p: [27.9, 2.6, 12], a: [26.6, 3.2, 0], fov: 52 },
  b08: { p: [13, 15, 25], a: [14, 2, -5], fov: 62 },
};
CAMS.b09 = CAMS.b01;

// a turbina começa a girar quando o narrador diz "a água empurra"
const T_EMPURRA = B.b04.falas[1].inicio + 2.3;
const giroAt = (t, id) => {
  if (id === "b04") {
    if (t < T_EMPURRA) return 0;
    const d = t - T_EMPURRA;
    return d < 1.5 ? 2 * d * d : 4.5 + 6 * (d - 1.5);
  }
  return 6 * t;
};

const Cena = ({ t, b, cam: camFixa }) => {
  const id = b.id;
  const rx = ["b03", "b04", "b05", "b08"].includes(id) ? lin(t, b.inicio, b.inicio + 0.7, 0.25, 1) : 0;
  const gerando = id === "b05" ? lin(t, B.b05.falas[0].fim - 1.3, B.b05.falas[0].fim - 0.6) : ["b06", "b07", "b08"].includes(id) ? 1 : id === "b04" ? 0 : 1;
  const pulso = ["b06", "b07", "b08"].includes(id) ? ((t - B.b06.inicio) * 0.3) % 1 : null;
  const linha = id === "b06" ? lin(t, B.b06.inicio + 1.1, B.b06.inicio + 1.8) : ["b07", "b08"].includes(id) ? 1 : 0;
  const luz = id === "b07" ? lin(t, B.b07.falas[0].fim - 1.2, B.b07.falas[0].fim - 0.2) : 1;
  const cam = camFixa || CAMS[id];
  const festa = id === "b07" && luz > 0.9;
  return <>
    <ambientLight intensity={0.55} color="#a5b4fc" />
    <hemisphereLight args={["#8fb2ff", "#151a33", 0.7]} />
    <directionalLight position={[-10, 20, 18]} intensity={1.8} color="#ffe2c4" />
    <directionalLight position={[20, 8, 10]} intensity={0.7} color="#7dd3fc" />
    <pointLight position={[27, 3.2, 8]} intensity={5} distance={7} color="#fff3d6" />
    <Camera posicao={cam.p} alvo={cam.a} fov={cam.fov} />
    <Hidreletrica raiox={rx} giro={giroAt(t, id)} fluxo={t * 0.22} gerando={gerando} pulso={pulso} linha={linha} luz={luz}>
      <group position={HIDRO.davi}>
        <DaviEmPe boca={festa ? 0.8 : 0.3} sobrancelha={0.7} olhar={[0, 0.15]} arregalado={1.1} bracos={festa ? 1 : 0.3} cruzado={0} inclinaCabeca={id === "b01" ? 0.12 : 0} />
      </group>
    </Hidreletrica>
  </>;
};

const sombra = "0 5px 0 #000, 5px 5px 0 #000, -5px 5px 0 #000";
const Texto = ({ b, t }) => <AbsoluteFill style={{ alignItems: "center", paddingTop: 110, pointerEvents: "none" }}>
  <div style={{ color: AMARELO, fontFamily, fontWeight: 800, fontSize: b.id === "b07" ? 180 : 92, textAlign: "center", lineHeight: 0.95, whiteSpace: "pre-line", textShadow: sombra, opacity: lin(t, b.inicio, b.inicio + 0.18) }}>{b.tela}</div>
  {b.id === "b08" && <div style={{ marginTop: 40, color: "white", fontFamily, fontWeight: 800, fontSize: 84, textAlign: "center", lineHeight: 1, textShadow: sombra, opacity: lin(t, B.b08.falas[1].inicio + 1.6, B.b08.falas[1].inicio + 1.9) }}>1,5 MILHÃO<br />DE PESSOAS</div>}
</AbsoluteFill>;
const Legenda = ({ t }) => { const f = fala.find((x) => t >= x.inicio && t < x.fim); return f ? <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: 70 }}><div style={{ background: "rgba(0,0,0,.72)", color: "white", fontFamily, fontSize: 42, fontWeight: 600, textAlign: "center", padding: "14px 24px", borderRadius: 18 }}>{f.texto}</div></AbsoluteFill> : null; };

export const RaioXEp34 = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const b = batida(t);
  return <AbsoluteFill style={{ backgroundColor: "#0e1530", fontFamily }}>
    <ThreeCanvas width={width} height={height}><Cena t={t} b={b} /></ThreeCanvas>
    <Texto b={b} t={t} />
    <Legenda t={t} />
    <Audio src={staticFile("raiox3d/music/ep34.mp3")} volume={0.18} />
    {timeline.batidas.map((x) => <Sequence key={x.id} from={Math.round(x.inicio * fps)} durationInFrames={Math.round(1.2 * fps)}><Audio src={staticFile(`sfx/${x.som}.mp3`)} volume={0.3} /></Sequence>)}
    {fala.map((f) => <Sequence key={f.arquivo} from={Math.round(f.inicio * fps)}><Audio src={staticFile(f.arquivo)} /></Sequence>)}
  </AbsoluteFill>;
};

export const RaioXEp34Capa = () => <AbsoluteFill style={{ backgroundColor: "#0e1530", fontFamily }}>
  <ThreeCanvas width={1080} height={1920}><Cena t={B.b05.fim - 0.5} b={B.b05} cam={{ p: [7.6, 4.2, 7.4], a: [4.2, 2.4, 0], fov: 50 }} /></ThreeCanvas>
  <AbsoluteFill style={{ alignItems: "center", paddingTop: 120 }}><div style={{ color: AMARELO, fontWeight: 800, fontSize: 118, textAlign: "center", lineHeight: .95, textShadow: "0 6px 0 #000, 6px 6px 0 #000, -6px 6px 0 #000" }}>ÁGUA<br />VIRA LUZ</div></AbsoluteFill>
</AbsoluteFill>;
