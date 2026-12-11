// Raio-X 3D · EP08 "Como o airbag abre tão rápido?"
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep08/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { AirbagB, CARRO_X, CX, PistaTeste, rampa } from "../cenarios/Airbag";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP08_FPS = 30;
export const RAIOX_EP08_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP08_FPS);

const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = (k) => 1 - (1 - k) ** 3;
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const em = (fala, trecho) => {
  const i = fala.texto.indexOf(trecho);
  if (i < 0) throw new Error(`trecho não achado: ${trecho}`);
  return fala.inicio + (i / fala.texto.length) * (fala.fim - fala.inicio);
};

const DAVI_POS = [0.95, 0, 0.7];
const CABECA = [0.95, 1.95, 0.72];

// ---- instantes dos eventos ----
const F3 = B.b03.falas[0];
const F4 = B.b04.falas[0];
const F5 = B.b05.falas[0];
const F6 = B.b06.falas[0];
const T_POU_A = 0.28;
const T_TRANCO = em(F3, "o carro para") + 0.35;
const T_SINAL = em(F3, "manda um sinal");
const T_ESPOLETA = em(F4, "acende");
const T_QUEIMA = em(F4, "queima");
const T_GAS = em(F4, "vira gás");
const T_ENCHE = em(F5, "enche") - 0.1;
const DUR_ENCHE = 1.8; // 30 ms mostrados em câmera lenta
const T_PISCAR = em(F5, "Piscar");
const T_ESVAZIA = em(F6, "esvazia");
const T_AFUNDA = em(F6, "Você afunda");
const T_DAVI6 = B.b06.falas[1].inicio - 0.05;

const estadoA = (t) => ({
  carroX: CARRO_X + 0.9 * (1 - ease(interpolate(t, [0, 0.24], [0, 1], clamp))),
  tremor: t < 0.22 ? 0 : Math.exp(-(t - 0.22) * 5),
  bolsa: rampa(t, T_POU_A - 0.02, T_POU_A + 0.06),
  murcha: rampa(t, 1.0, 2.4),
  inclina: 0.9 * rampa(t, 0.22, 0.34) * (1 - 0.7 * rampa(t, 0.7, 1.6)),
  raiox: t < B.b02.inicio ? 0 : t >= B.b08.inicio ? 0.35 : interpolate(t, [B.b02.inicio + 0.6, B.b02.inicio + 1.6], [0, 1], clamp),
  cinto: rampa(t, B.b08.inicio, B.b08.inicio + 0.3),
});

const estadoB = (t) => {
  const fase2 = t >= B.b07.inicio;
  const k = Math.min(1, Math.max(0, (t - T_ENCHE) / DUR_ENCHE));
  return {
    tranco: rampa(t, T_TRANCO, T_TRANCO + 0.25),
    sinal: t < T_SINAL ? 0 : Math.min(1, (t - T_SINAL) / 1.3),
    espoleta: rampa(t, T_ESPOLETA, T_ESPOLETA + 0.25) * (1 - rampa(t, T_ENCHE + 0.6, T_ENCHE + 1.2)),
    queima: interpolate(t, [T_QUEIMA, F4.fim + 0.4], [0, 1], clamp),
    gas: rampa(t, T_GAS, T_GAS + 0.8),
    enche: fase2 ? 1 : 1 - (1 - k) ** 2,
    tEnche: fase2 ? 9 : t - T_ENCHE - DUR_ENCHE,
    esvazia: fase2 ? 1 : interpolate(t, [T_ESVAZIA, T_ESVAZIA + 2.6], [0, 1], clamp),
    afunda: fase2 ? 1 : rampa(t, T_AFUNDA - 0.2, T_AFUNDA + 0.6),
    po: fase2 ? interpolate(t, [B.b07.inicio, B.b07.fim], [0.15, 1], clamp) : 0,
    passo: t < B.b03.inicio ? 0 : t < B.b04.inicio ? 1 : t < B.b05.inicio ? 2 : t < B.b06.inicio ? 3 : t < B.b07.inicio ? 4 : 0,
  };
};
const msEm = (t) => Math.round(30 * Math.min(1, Math.max(0, (t - T_ENCHE) / DUR_ENCHE)));

const noPalcoB = (t) => (t >= B.b03.inicio && t < T_DAVI6) || (t >= B.b07.inicio && t < B.b08.inicio);

const somar = (a, d) => a.map((v, i) => v + d[i]);
const camEm = (t, b) => {
  const lt = t - b.inicio;
  const rosto = (dx = 0, dz = 0) => ({ p: [1.0 + dx + 0.12 * Math.sin(t * 0.8), 2.1, 3.7 + dz], a: CABECA, fov: 40 });
  switch (b.id) {
    case "b01": {
      if (t < 1.15) {
        const sacode = t < 0.22 ? 0 : 0.08 * Math.exp(-(t - 0.22) * 5) * Math.sin(t * 60);
        return { p: [-1.3 + sacode, 1.85 + sacode, 4.4 - 0.3 * t], a: [-2.45, 1.35, 0.2], fov: 46 };
      }
      return rosto(0.15 * (t - 1.15), -0.15);
    }
    case "b02": {
      const k = ease(interpolate(lt, [0, 2.8], [0, 1], clamp));
      return { p: lerp([1.2, 2.0, 3.8], [-1.3, 2.2, 5.3 - 0.1 * lt], k), a: lerp(CABECA, [-3.1, 1.1, 0.1], k), fov: 44 };
    }
    case "b03": {
      const sacode = t > T_TRANCO && t < T_TRANCO + 0.8 ? 0.05 * Math.exp(-(t - T_TRANCO) * 5) * Math.sin(t * 70) : 0;
      if (t < T_SINAL) {
        const a = [CX - 3.1, 1.0, 0];
        return { p: somar(a, [0.5 + sacode, 0.4 + sacode, 3.2 - 0.12 * lt]), a, fov: 40 };
      }
      const k = ease(interpolate(t, [T_SINAL, T_SINAL + 1.4], [0, 1], clamp));
      const a = lerp([CX - 2.8, 1.4, 0], [CX - 0.5, 3.0, 0], k);
      return { p: somar(a, [0.6, 0.4, 3.4]), a, fov: 40 };
    }
    case "b04": {
      const a = [CX - 0.25, 3.2, 0];
      return { p: somar(a, [0.9, 0.45, 2.6 - 0.12 * lt]), a, fov: 40 };
    }
    case "b05": {
      const a = [CX + 2.1, 3.1, 0];
      return { p: somar(a, [0.4, 0.6, 7.6 - 0.15 * lt]), a, fov: 42 };
    }
    case "b06": {
      if (t >= T_DAVI6) return rosto(0.1, -0.1);
      const a = [CX + 1.8, 3.0, 0];
      return { p: somar(a, [-0.6 - 0.1 * lt, 0.9, 7.0]), a, fov: 42 };
    }
    case "b07": {
      const a = [CX + 1.6, 3.3, 0];
      return { p: somar(a, [0.4, 0.5, 7.6 - 0.25 * lt]), a, fov: 42 };
    }
    default: {
      if (lt < 1.3) return { p: [-0.9 - 0.1 * lt, 1.9, 3.3 - 0.2 * lt], a: [-1.95, 1.4, 0.3], fov: 36 };
      return rosto(-0.1 * (lt - 1.3), -0.1);
    }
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
  if (b.id === "b01") return { boca, sobrancelha: 0.9, olhar: [-0.6, -0.2], arregalado: interpolate(t, [0.2, 0.9], [1.0, 1.45], clamp), bracos: 0.35 * rampa(t, 0.25, 0.6), cruzado: 0, inclina: 0.05 };
  if (b.id === "b06") return { boca, sobrancelha: 1, olhar: [0, 0], arregalado: 1.5, bracos: 0.55, cruzado: 0, inclina: 0 };
  if (b.id === "b08") return { boca, sobrancelha: 0.4, olhar: [0.2, -0.1], arregalado: 1.0, bracos: 0, cruzado: 0.85, inclina: 0.1 };
  return { boca, sobrancelha: 0.5, olhar: [-0.4, -0.2], arregalado: 1.1, bracos: 0, cruzado: 0, inclina: 0 };
};

const Cena = ({ t }) => {
  const b = achaBatida(t);
  const cam0 = camEm(t, b);
  const palcoB = noPalcoB(t);
  const abre = palcoB ? 1.7 : 1;
  const cam = { ...cam0, p: [cam0.a[0] + (cam0.p[0] - cam0.a[0]) * abre, cam0.a[1] + (cam0.p[1] - cam0.a[1]) * abre, cam0.a[2] + (cam0.p[2] - cam0.a[2]) * abre] };
  const fov = cam.fov * ritmo(t, b);
  const d = exprDavi(t, b);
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
          <pointLight position={[CX + 1, 4, 5]} intensity={4} distance={16} color="#fff3d6" />
          <AirbagB t={t} s={estadoB(t)} />
        </>
      ) : (
        <>
          <pointLight position={[-1.5, 2.8, 2.2]} intensity={3} distance={8} color="#fff3d6" />
          <PistaTeste t={t} s={estadoA(t)} />
          <group position={DAVI_POS} rotation={[0, -0.55, 0]} scale={0.82}>
            <DaviEmPe boca={d.boca} sobrancelha={d.sobrancelha} olhar={d.olhar} arregalado={d.arregalado} bracos={d.bracos} cruzado={d.cruzado} inclinaCabeca={d.inclina} />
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

const POU = [T_POU_A, T_ENCHE + 0.12];
const Pou = ({ t }) => {
  const { fps, height } = useVideoConfig();
  const alvo = POU.find((c) => t >= c && t < c + 0.85);
  if (alvo === undefined) return null;
  const k = spring({ frame: (t - alvo) * fps, fps, config: { damping: 9, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.56, pointerEvents: "none" }}>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 200, color: "#facc15", transform: `scale(${k}) rotate(-6deg)`, textShadow: "0 10px 0 rgba(0,0,0,0.6), 0 0 40px rgba(0,0,0,0.7)" }}>POU!</div>
    </AbsoluteFill>
  );
};

// cronômetro da bolsa (câmera lenta) e comparação com a piscada
const Cronometro = ({ t }) => {
  const { fps, height } = useVideoConfig();
  if (t < T_ENCHE - 0.2 || t >= B.b06.inicio) return null;
  const ms = msEm(t);
  const entra = spring({ frame: (t - T_ENCHE + 0.2) * fps, fps, config: { damping: 12, stiffness: 200 } });
  const comp = t >= T_PISCAR - 0.1 ? spring({ frame: (t - T_PISCAR + 0.1) * fps, fps, config: { damping: 14, stiffness: 120 } }) : 0;
  const barra = (rotulo, valor, largura, cor) => (
    <div style={{ display: "flex", alignItems: "center", gap: 18, width: 860 }}>
      <div style={{ width: 230, textAlign: "right", fontWeight: 800, fontSize: 40, color: "#fff" }}>{rotulo}</div>
      <div style={{ flex: 1, height: 58, background: "rgba(255,255,255,0.08)", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ width: `${largura * comp * 100}%`, height: "100%", background: cor, borderRadius: 14 }} />
      </div>
      <div style={{ width: 230, fontWeight: 800, fontSize: 38, color: cor }}>{valor}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.2, pointerEvents: "none", fontFamily }}>
      <div style={{ transform: `scale(${entra})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontWeight: 800, fontSize: 150, lineHeight: 1, color: ms >= 30 ? "#facc15" : "#fff", textShadow: "0 8px 0 rgba(0,0,0,0.6), 0 0 30px rgba(0,0,0,0.7)" }}>
          {ms} ms
        </div>
        <div style={{ marginTop: 8, background: "rgba(8,12,30,0.65)", color: "#7dd3fc", fontWeight: 800, fontSize: 34, padding: "4px 18px", borderRadius: 12 }}>câmera lenta</div>
      </div>
      {comp > 0 ? (
        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 16, background: "rgba(8,12,30,0.7)", padding: "22px 26px", borderRadius: 24, opacity: Math.min(1, comp * 1.5) }}>
          {barra("AIRBAG", "30 ms", 0.3, "#facc15")}
          {barra("PISCADA", "100+ ms", 1, "#7dd3fc")}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const volumeMusica = (t) => {
  if (POU.some((c) => t >= c - 0.03 && t < c + 0.25)) return 0.15;
  const perto = todasFalas.some((f) => t >= f.inicio - 0.08 && t < f.fim + 0.2);
  return perto ? 0.3 : 0.7;
};

const Trilhas = () => {
  const { fps } = useVideoConfig();
  const extras = [
    [0.05, "whoosh", 0.5],
    [T_POU_A, "pop", 0.85],
    [T_TRANCO, "error", 0.3],
    [T_SINAL, "whoosh", 0.35],
    [T_ESPOLETA, "riser", 0.3],
    [T_ENCHE + 0.12, "pop", 0.85],
    [T_ENCHE + DUR_ENCHE, "ding", 0.45],
  ];
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep08.mp3")} volume={(f) => volumeMusica(f / fps)} />
      {timeline.batidas.map((b) =>
        b.id === "b01" ? null : (
          <Sequence key={b.id} from={Math.round(b.inicio * fps)} durationInFrames={Math.round(1.5 * fps)}>
            <Audio src={staticFile(`sfx/${b.som}.mp3`)} volume={0.35} />
          </Sequence>
        ),
      )}
      {extras.map(([t0, som, v]) => (
        <Sequence key={`${som}${t0}`} from={Math.round(t0 * fps)} durationInFrames={Math.round(1.2 * fps)}>
          <Audio src={staticFile(`sfx/${som}.mp3`)} volume={v} />
        </Sequence>
      ))}
      {todasFalas.map((f) => (
        <Sequence key={f.arquivo} from={Math.round(f.inicio * fps)}>
          <Audio src={staticFile(f.arquivo)} />
        </Sequence>
      ))}
    </>
  );
};

export const RaioXEp08 = () => {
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
      <Cronometro t={t} />
      <Pou t={t} />
      <Legenda t={t} />
      <Trilhas />
    </AbsoluteFill>
  );
};
