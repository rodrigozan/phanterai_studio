import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep33/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Cruzamento, CRUZ } from "../cenarios/Cruzamento";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
export const RAIOX_EP33_FPS = 30;
export const RAIOX_EP33_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP33_FPS);
const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const fala = timeline.batidas.flatMap((b) => b.falas);
const batida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas.at(-1);
const lin = (t, a, b, x = 0, y = 1) => interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const AMARELO = "#facc15";

const CAMS = {
  b01: { p: [-0.6, 2.4, 13.6], a: [2.9, 2.0, 7.0], fov: 48 },
  b02: { p: [8.5, 6.2, 16.5], a: [2.2, 1.2, 6.8], fov: 44 },
  b03: { p: [6.4, 6.8, 14.2], a: [1.75, 0, 8.9], fov: 42 },
  b04: { p: [6.0, 6.0, 13.6], a: [1.75, 0.2, 8.9], fov: 40 },
  b05: { p: [5.4, 4.6, 13.2], a: [1.75, 0.3, 8.9], fov: 40 },
  b06: { p: [8.6, 3.4, 13.0], a: [3.4, 0.8, 8.8], fov: 46 },
  b07: { p: [-0.6, 2.4, 13.6], a: [2.9, 2.0, 7.0], fov: 48 },
  b08: { p: [6.0, 7.2, 16.0], a: [1.75, 0, 10.4], fov: 44 },
};
CAMS.b09 = CAMS.b01;

const Cena = ({ t, b, cam: camFixa }) => {
  const raio = b.id === "b01" || b.id === "b07" || b.id === "b08" || b.id === "b09" ? 0 : lin(t, b.inicio, b.inicio + 0.7, 0.25, 1);
  const carroZ = b.id === "b08" ? lin(t, b.inicio + 0.2, b.inicio + 1.4, 8.9, 13.6) : 8.9;
  const wire = b.id === "b03" ? lin(t, b.inicio, b.fim, 0, 1) : b.id === "b04" || b.id === "b05" || b.id === "b06" ? 1 : 0;
  const campo = b.id === "b04" ? lin(t, b.inicio + 1.3, b.inicio + 2.3, 0, 1) : b.id === "b05" || b.id === "b06" ? 1 : 0;
  const mexe = b.id === "b05" ? lin(t, b.inicio + 0.4, b.inicio + 1.1, 0, 1) : b.id === "b06" ? 1 : 0;
  const detectado = b.id === "b06" ? t >= b.inicio + 1.6 : b.id === "b07";
  const verde = b.id === "b07" && t >= b.inicio + 0.35;
  const cam = camFixa || CAMS[b.id];
  const vidro = raio > 0.5;
  return <>
    <ambientLight intensity={0.65} color="#a5b4fc" />
    <hemisphereLight args={["#8fb2ff", "#151a33", 0.8]} />
    <directionalLight position={[6, 12, 14]} intensity={2.0} color="#ffe2c4" />
    <directionalLight position={[-6, 5, 6]} intensity={0.8} color="#7dd3fc" />
    <pointLight position={[3.2, 2.6, 11.5]} intensity={4} distance={6} color="#fff3d6" />
    <Camera posicao={cam.p} alvo={cam.a} fov={cam.fov} />
    <Cruzamento t={t} raiox={raio} luzNossa={verde ? "verde" : "vermelho"} luzCruz={verde ? "vermelho" : "verde"} desenhoFio={wire} corrente={campo} campo={campo} mexe={mexe} zCarro={carroZ} mudanca={mexe} detectado={detectado} pulsoLaco={b.id === "b06" ? lin(t, b.inicio + 0.3, b.inicio + 1.6, 0.01, 0.99) : 0} pulsoPostes={detectado && b.id === "b06" ? (t * 0.8) % 1 : 0} riscosAcesos={b.id === "b08" && t >= b.inicio + 1.4} faixaAcesa={verde ? 1 : 0}>
      <group position={[1.75, 0.25, carroZ]}>
        <mesh key={vidro ? "carro-v" : "carro-o"} position={[0, 0.1, 0]}><boxGeometry args={[1.65, 0.6, 3.8]} /><meshStandardMaterial color="#ef4444" metalness={0.2} roughness={0.45} transparent={vidro} opacity={vidro ? 0.28 : 1} depthWrite={!vidro} /></mesh>
        <mesh position={[0, 0.6, 0.35]}><boxGeometry args={[1.25, 0.42, 1.2]} /><meshStandardMaterial color="#93c5fd" metalness={0.1} roughness={0.25} transparent opacity={vidro ? 0.2 : 0.55} depthWrite={false} /></mesh>
        {[[-0.85, -1.2], [0.85, -1.2], [-0.85, 1.2], [0.85, 1.2]].map(([x, z]) => <mesh key={`${x}${z}${vidro}`} position={[x, -0.08, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.2, 16]} /><meshStandardMaterial color="#111827" transparent={vidro} opacity={vidro ? 0.3 : 1} /></mesh>)}
        <group position={[0, -0.25, 0.35]} scale={0.45}><DaviEmPe boca={b.id === "b07" ? 0.8 : 0.2} sobrancelha={0.7} olhar={[0, 0.2]} arregalado={1.1} bracos={b.id === "b07" ? 1 : 0.3} cruzado={0} inclinaCabeca={0} /></group>
      </group>
    </Cruzamento>
  </>;
};

const Texto = ({ b, t }) => <AbsoluteFill style={{ alignItems: "center", paddingTop: 110, pointerEvents: "none" }}><div style={{ color: AMARELO, fontFamily, fontWeight: 800, fontSize: b.id === "b07" ? 180 : 92, textAlign: "center", lineHeight: 0.95, textShadow: "0 5px 0 #000, 5px 5px 0 #000, -5px 5px 0 #000", opacity: lin(t, b.inicio, b.inicio + 0.18) }}>{b.tela}</div></AbsoluteFill>;
const Legenda = ({ t }) => { const f = fala.find((x) => t >= x.inicio && t < x.fim); return f ? <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: 70 }}><div style={{ background: "rgba(0,0,0,.72)", color: "white", fontFamily, fontSize: 42, fontWeight: 600, textAlign: "center", padding: "14px 24px", borderRadius: 18 }}>{f.texto}</div></AbsoluteFill> : null; };
export const RaioXEp33 = () => { const frame = useCurrentFrame(); const { fps, width, height } = useVideoConfig(); const t = frame / fps; const b = batida(t); return <AbsoluteFill style={{ backgroundColor: "#121a32", fontFamily }}><ThreeCanvas width={width} height={height}><Cena t={t} b={b} /></ThreeCanvas><Texto b={b} t={t} /><Legenda t={t} /><Audio src={staticFile("raiox3d/music/ep33.mp3")} volume={0.18} />{timeline.batidas.map((x) => <Sequence key={x.id} from={Math.round(x.inicio * fps)} durationInFrames={Math.round(1.2 * fps)}><Audio src={staticFile(`sfx/${x.som}.mp3`)} volume={0.3} /></Sequence>)}{fala.map((f) => <Sequence key={f.arquivo} from={Math.round(f.inicio * fps)}><Audio src={staticFile(f.arquivo)} /></Sequence>)}</AbsoluteFill>; };
export const RaioXEp33Capa = () => <AbsoluteFill style={{ backgroundColor: "#121a32", fontFamily }}><ThreeCanvas width={1080} height={1920}><Cena t={B.b05.inicio + 2} b={B.b05} cam={{ p: [-0.6, 2.6, 14.2], a: [2.9, 1.6, 7.6], fov: 50 }} /></ThreeCanvas><AbsoluteFill style={{ alignItems: "center", paddingTop: 120 }}><div style={{ color: AMARELO, fontWeight: 800, fontSize: 118, textAlign: "center", lineHeight: .95, textShadow: "0 6px 0 #000, 6px 6px 0 #000, -6px 6px 0 #000" }}>ELE SENTE<br/>SEU CARRO</div></AbsoluteFill></AbsoluteFill>;
