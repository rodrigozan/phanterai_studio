// Raio-X 3D · EP06 "Como a bomba do posto sabe que o tanque encheu?"
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep06/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { BicoB, CX, Posto, rampa } from "../cenarios/Bomba";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP06_FPS = 30;
export const RAIOX_EP06_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP06_FPS);

const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = (k) => 1 - (1 - k) ** 3;
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// instante em que um trecho da fala é dito (proporcional ao tamanho do texto)
const em = (fala, trecho) => fala.inicio + (fala.texto.indexOf(trecho) / fala.texto.length) * (fala.fim - fala.inicio);

const DAVI_POS = [0.95, 0, 0.7];
const CABECA = [0.95, 1.95, 0.72];

// ---- instantes dos eventos ----
const F6 = B.b06.falas[0];
const F7 = B.b07.falas[0];
const T_COBRE = B.b05.inicio + 3.0;
const T_DIP = em(F6, "puxa uma membrana");
const T_PINO = em(F6, "solta a trava");
const T_FECHA = em(F6, "fecha a válvula");
const T_CLIQUE = em(F6, "Clique");
const T_COBRE2 = em(F7, "tapando");
const T_FECHA2 = em(F7, "fecha antes");
const T_DAVI6 = B.b06.falas[1].inicio - 0.05;

const nivelEm = (t) => {
  if (t >= B.b07.inicio) return interpolate(t, [B.b07.inicio, B.b07.inicio + 3], [-0.2, 0.1], clamp);
  if (t < B.b05.inicio) return interpolate(t, [B.b03.inicio, B.b05.inicio], [-2.2, -1.5], clamp);
  return interpolate(t, [B.b05.inicio, T_COBRE + 0.1], [-1.5, 0.8], clamp);
};

const estado = (t) => {
  const fase2 = t >= B.b07.inicio;
  const cobre = fase2 ? rampa(t, T_COBRE2, T_COBRE2 + 0.25) : rampa(t, T_COBRE, T_COBRE + 0.25);
  const dip = fase2 ? rampa(t, T_COBRE2 + 0.3, T_COBRE2 + 0.8) : rampa(t, T_DIP, T_DIP + 0.7);
  const pino = fase2 ? rampa(t, T_FECHA2 - 0.7, T_FECHA2 - 0.3) : rampa(t, T_PINO, T_PINO + 0.35);
  const fecha = fase2 ? rampa(t, T_FECHA2, T_FECHA2 + 0.3) : rampa(t, T_FECHA, T_FECHA + 0.35);
  const aberto = fecha < 0.5;
  const passo = t < B.b03.inicio ? 0 : t < B.b04.inicio ? 1 : t < B.b05.inicio ? 2 : t < B.b06.inicio ? 3 : t < B.b07.inicio ? 4 : 0;
  const espuma = fase2 ? rampa(t, T_COBRE2 - 0.9, T_COBRE2) * (1 - 0.4 * rampa(t, T_FECHA2, T_FECHA2 + 0.5)) : 0;
  return {
    nivel: nivelEm(t),
    cobre,
    dip,
    pino,
    fecha,
    ar: cobre < 0.5 && t >= B.b03.inicio + 0.3,
    fluxo: aberto && t >= B.b03.inicio && t < T_DAVI6,
    passo,
    espuma,
  };
};

const noPalcoB = (t) => (t >= B.b03.inicio && t < T_DAVI6) || (t >= B.b07.inicio && t < B.b08.inicio);

const camEm = (t, b) => {
  const lt = t - b.inicio;
  const rosto = (dx = 0, dz = 0) => ({ p: [1.0 + dx + 0.12 * Math.sin(t * 0.8), 2.1, 3.7 + dz], a: CABECA, fov: 40 });
  switch (b.id) {
    case "b01":
      if (t < 1.1) return { p: [1.6 - 0.2 * t, 1.75, 4.6 - 0.25 * t], a: [0.2, 1.4, 0], fov: 44 };
      return rosto(0.15 * (t - 1.1), -0.15);
    case "b02": {
      const k = ease(interpolate(lt, [0, 3.2], [0, 1], clamp));
      return { p: lerp([1.2, 2.0, 3.8], [-1.0, 1.45, 2.4], k), a: lerp(CABECA, [-1.1, 1.0, 0], k), fov: 40 };
    }
    case "b03": {
      if (lt < 2.2) return { p: [CX + 0.35 - 0.05 * lt, 0.35, 4.9 - 0.2 * lt], a: [CX, 0.45, 0.1], fov: 40 };
      if (lt < 5.0) {
        const k = ease(interpolate(lt, [2.2, 5.0], [0, 1], clamp));
        return { p: [CX + 0.5 + 0.8 * k, 0.9 + 3.0 * k, 4.8], a: [CX + 0.1 + 0.4 * k, 0.9 + 3.0 * k, 0.2], fov: 42 };
      }
      return { p: [CX + 1.7, 2.4, 11.0 - 0.2 * (lt - 5.0)], a: [CX + 1.7, 2.1, 0], fov: 42 };
    }
    case "b04": {
      if (lt < 4.5) return { p: [CX + 2.4 - 0.3 * lt, 3.7, 5.2 - 0.1 * lt], a: [CX + 2.2 - 0.4 * lt, 3.5, 0], fov: 42 };
      return { p: [CX + 1.5 + 0.1 * (lt - 4.5), 4.1, 3.9], a: [CX + 1.4, 4.1, 0], fov: 42 };
    }
    case "b05": {
      if (lt < 3.4) return { p: [CX + 0.4, 0.4 + 0.1 * lt, 5.4 - 0.2 * lt], a: [CX, 0.3 + 0.1 * lt, 0], fov: 42 };
      return { p: [CX + 0.3, 0.5, 3.6], a: [CX, 0.5, 0.2], fov: 38 };
    }
    case "b06": {
      if (t >= T_DAVI6) return rosto(0.1, -0.1);
      if (t < T_PINO - 0.4) return { p: [CX + 1.6 + 0.2 * (t - b.inicio), 4.2, 4.6], a: [CX + 1.5, 4.0, 0], fov: 42 };
      if (t < T_FECHA - 0.3) return { p: [CX + 3.0, 3.9, 4.4], a: [CX + 4.2, 3.4, 0], fov: 42 };
      return { p: [CX + 3.2, 3.6, 5.4], a: [CX + 3.6, 3.3, 0], fov: 44 };
    }
    case "b07":
      return { p: [CX + 0.5 - 0.04 * lt, 0.7, 3.4 - 0.15 * lt], a: [CX, 0.55, 0.2], fov: 40 };
    default:
      return rosto(-0.1 * lt, -0.1);
  }
};

const ritmo = (t, b) => {
  let desde = t - b.inicio;
  for (const f of b.falas) if (t >= f.inicio) desde = t - f.inicio;
  const soco = 1 - 0.1 * Math.max(0, 1 - desde / 0.22);
  const passo = Math.floor(desde / 1.1) % 2 === 1 ? 0.94 : 1;
  return soco * passo;
};

const exprDavi = (t, b) => {
  const f = falaEm(t);
  const fala = f?.quem === "davi";
  const boca = fala ? 0.3 + 0.55 * Math.abs(Math.sin(t * 15)) : 0.12;
  if (b.id === "b01") return { boca, sobrancelha: 0.8, olhar: [-0.5, -0.2], arregalado: interpolate(t, [0.1, 0.9], [1.0, 1.35], clamp), bracos: 0.1, inclina: 0.05 };
  if (b.id === "b06") return { boca, sobrancelha: 1, olhar: [0, 0], arregalado: 1.5, bracos: 0.55, inclina: 0 };
  if (b.id === "b08") return { boca, sobrancelha: 0.9, olhar: [0.4, -0.7], arregalado: 0.9, bracos: 0, inclina: 0.12, culpa: 1 };
  return { boca, sobrancelha: 0.5, olhar: [-0.3, -0.2], arregalado: 1.1, bracos: 0, inclina: 0 };
};

const raioxA = (t) => interpolate(t, [B.b02.inicio + 0.5, B.b02.inicio + 1.5], [0, 1], clamp);

const Cena = ({ t }) => {
  const b = achaBatida(t);
  const cam0 = camEm(t, b);
  const abre = noPalcoB(t) ? 1.7 : 1;
  const cam = { ...cam0, p: [cam0.a[0] + (cam0.p[0] - cam0.a[0]) * abre, cam0.a[1] + (cam0.p[1] - cam0.a[1]) * abre, cam0.a[2] + (cam0.p[2] - cam0.a[2]) * abre] };
  const fov = cam.fov * ritmo(t, b);
  const d = exprDavi(t, b);
  const palcoB = noPalcoB(t);
  const rx = t < B.b02.inicio ? 0 : t > T_DAVI6 ? 0.55 : raioxA(t);
  return (
    <>
      <Camera posicao={cam.p} alvo={cam.a} fov={fov} />
      <color attach="background" args={["#0b1024"]} />
      <fog attach="fog" args={["#0b1024", 25, 70]} />
      <ambientLight intensity={0.8} color="#9fb4ff" />
      <hemisphereLight args={["#8fb2ff", "#151a33", 0.8]} />
      <directionalLight position={[6, 14, 10]} intensity={2.1} color="#ffe2c4" />
      <directionalLight position={[-6, 6, 4]} intensity={0.9} color="#7dd3fc" />
      {palcoB ? (
        <>
          <pointLight position={[CX + 1, 3, 4]} intensity={4} distance={14} color="#fff3d6" />
          <BicoB t={t} s={estado(t)} />
        </>
      ) : (
        <>
          <pointLight position={[0, 2.8, 2]} intensity={3} distance={8} color="#fff3d6" />
          <Posto raiox={rx} nivel={0.6 + 0.3 * rampa(t, 0, 1)} />
          <group position={DAVI_POS} rotation={[0, -0.55, 0]} scale={0.82}>
            <DaviEmPe boca={d.boca} sobrancelha={d.sobrancelha} olhar={d.olhar} arregalado={d.arregalado} bracos={d.bracos} cruzado={0} inclinaCabeca={d.inclina} />
          </group>
        </>
      )}
    </>
  );
};

const TextoTela = ({ b, lt }) => {
  const { fps, height } = useVideoConfig();
  if (!b.tela) return null;
  const pop = b.id === "b01" ? 1 : spring({ frame: lt * fps, fps, config: { damping: 11, stiffness: 180 } });
  const numero = /^\d\./.test(b.tela);
  const [n, resto] = numero ? [b.tela.slice(0, 1), b.tela.slice(3)] : [null, b.tela];
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.1, pointerEvents: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, maxWidth: "90%", transform: `scale(${pop})` }}>
        {n ? (
          <div style={{ fontFamily, fontWeight: 800, fontSize: 72, color: "#0b1024", background: "#facc15", borderRadius: 999, width: 104, height: 104, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            {n}
          </div>
        ) : null}
        <div style={{ fontFamily, fontWeight: 800, fontSize: resto.length > 18 ? 70 : 96, lineHeight: 1.05, textAlign: n ? "left" : "center", color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.7)" }}>
          {resto}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Legenda = ({ t }) => {
  const f = falaEm(t);
  if (!f) return null;
  const dentro = Math.min(1, (t - f.inicio) / 0.12);
  const davi = f.quem === "davi";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300, pointerEvents: "none" }}>
      <div style={{ fontFamily, textAlign: "center", maxWidth: "86%", opacity: dentro, transform: `translateY(${(1 - dentro) * 12}px)` }}>
        {davi ? <div style={{ display: "inline-block", background: "#0f5f68", color: "#fff", fontWeight: 800, fontSize: 34, padding: "4px 18px", borderRadius: 14, marginBottom: 10 }}>Davi</div> : null}
        <div
          style={{
            display: "inline-block",
            background: davi ? "rgba(15,95,104,0.55)" : "rgba(8,12,30,0.6)",
            borderRadius: 22,
            padding: "8px 24px",
            color: davi ? "#fff" : "#fde68a",
            fontWeight: 800,
            fontSize: 54,
            lineHeight: 1.15,
            textShadow: "0 4px 0 rgba(0,0,0,0.7), 0 0 18px rgba(0,0,0,0.7)",
          }}
        >
          {f.texto}
        </div>
      </div>
    </AbsoluteFill>
  );
};


const CLIQUE = [T_CLIQUE, T_FECHA2 + 0.1];
const Clique = ({ t }) => {
  const { fps, height } = useVideoConfig();
  const alvo = CLIQUE.find((c) => t >= c && t < c + 0.9);
  if (alvo === undefined) return null;
  const k = spring({ frame: (t - alvo) * fps, fps, config: { damping: 9, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: height * 0.12, pointerEvents: "none" }}>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 190, color: "#facc15", transform: `scale(${k}) rotate(-6deg)`, textShadow: "0 10px 0 rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.7)" }}>CLIQUE!</div>
    </AbsoluteFill>
  );
};

const volumeMusica = (t) => {
  if (t >= T_CLIQUE - 0.05 && t < T_CLIQUE + 0.3) return 0; // corte seco no clique
  const perto = todasFalas.some((f) => t >= f.inicio - 0.08 && t < f.fim + 0.2);
  return perto ? 0.3 : 0.7;
};

const Trilhas = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep06.mp3")} volume={(f) => volumeMusica(f / fps)} />
      {timeline.batidas.map((b) => (
        <Sequence key={b.id} from={Math.round(b.inicio * fps)} durationInFrames={Math.round(1.5 * fps)}>
          <Audio src={staticFile(`sfx/${b.som}.mp3`)} volume={0.35} />
        </Sequence>
      ))}
      {CLIQUE.map((c) => (
        <Sequence key={c} from={Math.round(c * fps)} durationInFrames={Math.round(1.0 * fps)}>
          <Audio src={staticFile("sfx/pop.mp3")} volume={0.7} />
        </Sequence>
      ))}
      <Sequence from={Math.round(0.1 * fps)} durationInFrames={Math.round(1.2 * fps)}>
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.55} />
      </Sequence>
      {todasFalas.map((f) => (
        <Sequence key={f.arquivo} from={Math.round(f.inicio * fps)}>
          <Audio src={staticFile(f.arquivo)} />
        </Sequence>
      ))}
    </>
  );
};

export const RaioXEp06 = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const b = achaBatida(t);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1024", fontFamily }}>
      <ThreeCanvas width={width} height={height}>
        <Cena t={t} />
      </ThreeCanvas>
      <TextoTela b={b} lt={t - b.inicio} />
      <Clique t={t} />
      <Legenda t={t} />
      <Trilhas />
    </AbsoluteFill>
  );
};
