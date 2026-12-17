import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep35/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Ponte, PONTE } from "../cenarios/Ponte";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
export const RAIOX_EP35_FPS = 30;
export const RAIOX_EP35_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP35_FPS);
const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const fala = timeline.batidas.flatMap((b) => b.falas);
const batida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas.at(-1);
const lin = (t, a, b, x = 0, y = 1) => interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const AMARELO = "#facc15";

const CAMS = {
  b01: { p: [13.5, 2.0, 13], a: [11.5, 4.6, 0], fov: 62 },
  b02: { p: [4, 9.5, 26], a: [3, 6.2, 0], fov: 46 },
  b03: { p: [6, 6.2, 11], a: [3.5, 5.6, 0], fov: 40 },
  b04: { p: [12.5, 3.6, 12], a: [7.5, 3.6, 0], fov: 42 },
  b05: { p: [11, -2.5, 19], a: [7.5, -4.5, 0], fov: 46 },
  b06: { p: [6, 6.8, 24], a: [6, 5.6, 0], fov: 50 },
  b07: { p: [7.5, -1.2, 29], a: [7.5, -1.4, 0], fov: 54 },
};
CAMS.b08 = CAMS.b01;

// caminhão: passa por cima do Davi no gancho, depois cruza devagar a ponte até o pilar
const caminhaoX = (t) => {
  if (t < B.b02.inicio) return lin(t, 0, B.b02.inicio, -2, 20);
  if (t >= B.b08.inicio) return lin(t, B.b08.inicio, B.b08.fim, -2, 16);
  return lin(t, B.b02.inicio, B.b07.fim, -2, 10.5);
};
// quanto da carga já acendeu
const nivelAt = (t, id) => {
  const i = B[id].inicio;
  switch (id) {
    case "b02": return lin(t, i + 0.9, i + 1.9, 0, 1);
    case "b03": return 1 + lin(t, i + 0.9, i + 2.2);
    case "b04": return 2 + lin(t, B.b04.falas[1].inicio, B.b04.falas[1].inicio + 1.2);
    case "b05": return 3 + 2 * lin(t, i + 0.8, i + 3.6);
    case "b06": case "b07": return 5;
    default: return 0;
  }
};

const Cena = ({ t, b, cam: camFixa }) => {
  const id = b.id;
  const rx = ["b02", "b03", "b04", "b05", "b06", "b07"].includes(id) ? lin(t, b.inicio, b.inicio + 0.7, 0.25, 1) : 0;
  const folga = id === "b06" ? lin(t, B.b06.falas[1].inicio + 3.8, B.b06.falas[1].inicio + 5.0) : id === "b07" ? 1 : 0;
  const cam = camFixa || CAMS[id];
  const alegre = id === "b07" || id === "b08";
  return <>
    <ambientLight intensity={0.55} color="#a5b4fc" />
    <hemisphereLight args={["#8fb2ff", "#151a33", 0.7]} />
    <directionalLight position={[-10, 22, 18]} intensity={1.8} color="#ffe2c4" />
    <directionalLight position={[20, 8, 14]} intensity={0.7} color="#7dd3fc" />
    <pointLight position={[12, 3.2, 8]} intensity={5} distance={9} color="#fff3d6" />
    <Camera posicao={cam.p} alvo={cam.a} fov={cam.fov} />
    <Ponte raiox={rx} nivel={nivelAt(t, id)} caminhaoX={caminhaoX(t)} folga={folga} t={t}>
      <group position={PONTE.davi}>
        <DaviEmPe boca={alegre ? 0.8 : 0.3} sobrancelha={0.7} olhar={[0, 0.2]} arregalado={1.1} bracos={alegre ? 1 : 0.3} cruzado={0} inclinaCabeca={id === "b01" ? 0.12 : 0} />
      </group>
    </Ponte>
  </>;
};

const sombra = "0 5px 0 #000, 5px 5px 0 #000, -5px 5px 0 #000";
const Texto = ({ b, t }) => <AbsoluteFill style={{ alignItems: "center", paddingTop: 110, pointerEvents: "none" }}>
  <div style={{ color: AMARELO, fontFamily, fontWeight: 800, fontSize: b.id === "b07" ? 100 : 92, textAlign: "center", lineHeight: 0.95, whiteSpace: "pre-line", textShadow: sombra, opacity: lin(t, b.inicio, b.inicio + 0.18) }}>{b.tela}</div>
  {b.id === "b06" && <div style={{ marginTop: 40, color: "white", fontFamily, fontWeight: 800, fontSize: 84, textAlign: "center", lineHeight: 1, textShadow: sombra, opacity: lin(t, B.b06.falas[1].inicio + 3.4, B.b06.falas[1].inicio + 3.7) }}>45 t × 1,35</div>}
</AbsoluteFill>;
const Legenda = ({ t }) => { const f = fala.find((x) => t >= x.inicio && t < x.fim); return f ? <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: 70 }}><div style={{ background: "rgba(0,0,0,.72)", color: "white", fontFamily, fontSize: 42, fontWeight: 600, textAlign: "center", padding: "14px 24px", borderRadius: 18 }}>{f.texto}</div></AbsoluteFill> : null; };

export const RaioXEp35 = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const b = batida(t);
  return <AbsoluteFill style={{ backgroundColor: "#0e1530", fontFamily }}>
    <ThreeCanvas width={width} height={height}><Cena t={t} b={b} /></ThreeCanvas>
    <Texto b={b} t={t} />
    <Legenda t={t} />
    <Audio src={staticFile("raiox3d/music/ep35.mp3")} volume={0.18} />
    {timeline.batidas.map((x) => <Sequence key={x.id} from={Math.round(x.inicio * fps)} durationInFrames={Math.round(1.2 * fps)}><Audio src={staticFile(`sfx/${x.som}.mp3`)} volume={0.3} /></Sequence>)}
    {fala.map((f) => <Sequence key={f.arquivo} from={Math.round(f.inicio * fps)}><Audio src={staticFile(f.arquivo)} /></Sequence>)}
  </AbsoluteFill>;
};

export const RaioXEp35Capa = () => <AbsoluteFill style={{ backgroundColor: "#0e1530", fontFamily }}>
  <ThreeCanvas width={1080} height={1920}><Cena t={B.b05.fim - 0.4} b={B.b05} cam={{ p: [9.5, 2.2, 21], a: [7.5, 1.4, 0], fov: 56 }} /></ThreeCanvas>
  <AbsoluteFill style={{ alignItems: "center", paddingTop: 120 }}><div style={{ color: AMARELO, fontWeight: 800, fontSize: 118, textAlign: "center", lineHeight: .95, textShadow: "0 6px 0 #000, 6px 6px 0 #000, -6px 6px 0 #000" }}>PESO<br />NO<br />CHÃO</div></AbsoluteFill>
</AbsoluteFill>;
