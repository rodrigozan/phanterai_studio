import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep36/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { CasaNaArvore, CASA } from "../cenarios/CasaNaArvore";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
export const RAIOX_EP36_FPS = 30;
export const RAIOX_EP36_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP36_FPS);
const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const fala = timeline.batidas.flatMap((b) => b.falas);
const batida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas.at(-1);
const lin = (t, a, b, x = 0, y = 1) => interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const AMARELO = "#facc15";
const D = timeline.duracao;

const CAMS = {
  b01: { p: [6.5, 7.6, 17.5], a: [2.4, 6.6, 0], fov: 50 },
  b02: { p: [4.5, 8, 26], a: [2.8, 6.2, 0], fov: 46 },
  b03: { p: [2.5, 6.2, 12.5], a: [0.3, 4.9, 0], fov: 44 },
  b04: { p: [-7.5, 6.4, 8.5], a: [0.4, 4.9, 0.2], fov: 40 },
  b05: { p: [9.5, 7.4, 13.5], a: [6, 5.6, 0], fov: 44 },
  b06: { p: [3, 4.6, 19], a: [1, 4.3, 0], fov: 44 },
  b07: { p: [3.2, 14.5, 8.5], a: [0.5, 5.4, 0], fov: 40 },
  b08: { p: [6.5, 7.6, 17.5], a: [2.4, 6.6, 0], fov: 50 },
};
// durante "prendendo as duas" a câmera abre para mostrar os dois troncos
const ABERTA = { p: [6, 7.6, 24], a: [3.2, 5.8, 0], fov: 48 };

const mix = (a, b, k) => ({ p: a.p.map((v, i) => v + (b.p[i] - v) * k), a: a.a.map((v, i) => v + (b.a[i] - v) * k), fov: a.fov + (b.fov - a.fov) * k });
// instantes (s) ligados às falas
const F = {
  corda: B.b02.falas[1].inicio,
  estrangula: B.b03.falas[0].inicio + 2.6,
  galho: B.b04.falas[0].inicio + 2.8,
  toneladas: B.b04.falas[0].inicio + 4.2,
  presa: B.b05.falas[1].inicio + 4.7,
};

const forcaVento = (t) => interpolate(t, [0, B.b02.fim, B.b03.inicio + 0.5, B.b05.inicio, B.b05.inicio + 0.5, B.b06.inicio, B.b06.inicio + 0.6, B.b08.inicio, B.b08.falas[1].inicio + 1, D], [1, 0.9, 0.35, 0.35, 1, 0.9, 0.3, 0.3, 1, 1]);
// quantas oscilações cabem no vídeo (inteiro, para o fim emendar no começo)
const CICLOS = Math.round(D * 0.42);
const onda = (t, fase = 0) => Math.sin((t / D) * CICLOS * Math.PI * 2 + fase);

const Cena = ({ t, b, cam: camFixa }) => {
  const id = b.id;
  // raio-X entra antes dos 3 s e sai no fim, para o loop
  const rx = t < B.b02.inicio ? lin(t, 0.8, 1.7) : id === "b08" ? lin(t, B.b08.falas[1].inicio + 1.6, D - 0.2, 1, 0) : 1;
  const amp = interpolate(t, [0, B.b02.fim, B.b03.inicio + 0.6, B.b05.inicio, B.b05.inicio + 0.6, B.b06.inicio, B.b06.inicio + 0.6, B.b08.inicio, B.b08.falas[1].inicio + 1, D], [2.6, 2.4, 0.7, 0.7, 2.8, 2.4, 0.8, 0.8, 2.6, 2.6]);
  const sway1 = amp * onda(t);
  // no apoio que desliza, o segundo tronco balança no contratempo
  const contra = lin(t, B.b05.inicio, B.b05.inicio + 0.8) * lin(t, B.b05.fim - 0.6, B.b05.fim, 1, 0);
  const sway2 = amp * onda(t) * (1 - 2 * contra) * 0.85;
  const presa = id === "b05" && t >= F.presa ? 1 : 0;

  let cam = camFixa || CAMS[id];
  if (!camFixa && id === "b05") cam = mix(CAMS.b05, ABERTA, lin(t, F.presa - 0.7, F.presa));
  if (!camFixa && id === "b04") cam = mix(CAMS.b04, { p: [-6, 5.6, 7], a: [0.2, 4.9, 0.4], fov: 40 }, lin(t, F.galho, b.fim));

  const corda = id === "b02" ? lin(t, F.corda, F.corda + 1.1) : id === "b03" ? 1 : 0;
  const grow = id === "b03" ? lin(t, b.inicio + 0.8, F.estrangula + 0.6, 0, 0.34) : 0;
  const feliz = id === "b06" || id === "b07" || (id === "b08" && t < B.b08.falas[1].inicio + 1.4);
  const susto = id === "b01" || id === "b05" || (id === "b08" && !feliz);
  const falando = fala.some((f) => f.quem === "davi" && t >= f.inicio && t < f.fim);
  const boca = falando ? 0.25 + 0.6 * Math.abs(Math.sin(t * 17)) : feliz ? 0.45 : 0.2;

  return <>
    <ambientLight intensity={0.6} color="#a5b4fc" />
    <hemisphereLight args={["#8fb2ff", "#151a33", 0.75]} />
    <directionalLight position={[-10, 22, 18]} intensity={1.8} color="#ffe2c4" />
    <directionalLight position={[20, 8, 14]} intensity={0.7} color="#7dd3fc" />
    <pointLight position={[3.5, 9, 4]} intensity={6} distance={9} color="#fff3d6" />
    <Camera posicao={cam.p} alvo={cam.a} fov={cam.fov} />
    <CasaNaArvore
      t={t} rx={rx} sway1={sway1} sway2={sway2} vento={forcaVento(t)}
      corda={corda} grow={grow}
      seiva={id === "b03" ? 1 : 0}
      doente={id === "b03" ? lin(t, F.estrangula, B.b03.fim, 0, 0.7) : 0}
      peso={id === "b02" ? lin(t, b.inicio + 0.3, b.inicio + 0.8) : 0}
      luzTab={id === "b04" ? lin(t, F.galho, F.galho + 0.8) : 0}
      madeira={id === "b04" ? lin(t, F.galho + 0.5, F.toneladas + 1) : 0}
      deslize={id === "b05" && !presa ? 1 : 0}
      presa={presa}
      luzViga={id === "b06" ? 1 : 0}
      luzMao={id === "b06" ? lin(t, b.inicio + 0.5, b.inicio + 1.3) : 0}
      folgaHl={id === "b07" ? lin(t, b.inicio + 0.5, b.inicio + 1) * (0.7 + 0.3 * Math.sin(t * 7)) : 0}
    >
      <group position={CASA.davi} scale={1.12} rotation={[0, 0, susto ? -0.05 * onda(t) : 0]}>
        <DaviEmPe boca={boca} sobrancelha={susto ? 0.9 : 0.5} olhar={[susto ? -0.4 : 0, 0.1]} arregalado={susto ? 1.2 : 1} bracos={susto ? 0.75 : feliz ? 0.6 : 0.2} cruzado={0} inclinaCabeca={susto ? 0.1 : 0} />
      </group>
    </CasaNaArvore>
  </>;
};

const sombra = "0 5px 0 #000, 5px 5px 0 #000, -5px 5px 0 #000";
const Etiqueta = ({ children, o, cor = "white", tam = 72 }) => <div style={{ marginTop: 36, color: cor, fontFamily, fontWeight: 800, fontSize: tam, textAlign: "center", lineHeight: 1, textShadow: sombra, opacity: o }}>{children}</div>;
const Texto = ({ b, t }) => <AbsoluteFill style={{ alignItems: "center", paddingTop: 110, pointerEvents: "none" }}>
  <div style={{ color: AMARELO, fontFamily, fontWeight: 800, fontSize: b.id === "b01" || b.id === "b08" ? 92 : 100, textAlign: "center", lineHeight: 0.95, whiteSpace: "pre-line", textShadow: sombra, opacity: b.id === "b01" ? 1 : lin(t, b.inicio, b.inicio + 0.18) }}>{b.tela}</div>
  {b.id === "b03" && <Etiqueta o={lin(t, F.estrangula, F.estrangula + 0.3)} cor="#fb7185" tam={64}>a seiva não passa</Etiqueta>}
  {b.id === "b04" && <Etiqueta o={lin(t, F.toneladas, F.toneladas + 0.3)}>segura toneladas<br /><span style={{ fontSize: 48 }}>(depende da árvore)</span></Etiqueta>}
  {b.id === "b05" && t >= F.presa && <Etiqueta o={lin(t, F.presa, F.presa + 0.2)} cor="#f87171" tam={80}>PRESA NOS DOIS:<br />QUEBRA</Etiqueta>}
  {b.id === "b07" && <Etiqueta o={lin(t, b.inicio + 0.8, b.inicio + 1.1)} tam={60}>pra ela engordar</Etiqueta>}
</AbsoluteFill>;
const Legenda = ({ t }) => { const f = fala.find((x) => t >= x.inicio && t < x.fim); return f ? <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: "0 70px 210px" }}><div style={{ background: "rgba(0,0,0,.72)", color: "white", fontFamily, fontSize: 42, fontWeight: 600, textAlign: "center", padding: "14px 24px", borderRadius: 18 }}>{f.texto}</div></AbsoluteFill> : null; };

export const RaioXEp36 = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const b = batida(t);
  return <AbsoluteFill style={{ backgroundColor: "#0e1530", fontFamily }}>
    <ThreeCanvas width={width} height={height}><Cena t={t} b={b} /></ThreeCanvas>
    <Texto b={b} t={t} />
    <Legenda t={t} />
    <Audio src={staticFile("raiox3d/music/ep36.mp3")} volume={0.18} />
    {timeline.batidas.map((x) => <Sequence key={x.id} from={Math.round(x.inicio * fps)} durationInFrames={Math.round(1.2 * fps)}><Audio src={staticFile(`sfx/${x.som}.mp3`)} volume={0.3} /></Sequence>)}
    {fala.map((f) => <Sequence key={f.arquivo} from={Math.round(f.inicio * fps)}><Audio src={staticFile(f.arquivo)} /></Sequence>)}
  </AbsoluteFill>;
};

export const RaioXEp36Capa = () => <AbsoluteFill style={{ backgroundColor: "#0e1530", fontFamily }}>
  <ThreeCanvas width={1080} height={1920}><Cena t={B.b04.fim - 0.3} b={B.b04} cam={{ p: [-3.5, 7.6, 21], a: [1.6, 5.6, 0], fov: 46 }} /></ThreeCanvas>
  <AbsoluteFill style={{ alignItems: "center", paddingTop: 140 }}><div style={{ color: AMARELO, fontWeight: 800, fontSize: 132, textAlign: "center", lineHeight: .95, textShadow: "0 6px 0 #000, 6px 6px 0 #000, -6px 6px 0 #000" }}>DENTRO<br />DO<br />TRONCO</div></AbsoluteFill>
</AbsoluteFill>;
