// Raio-X 3D · EP31 "Como o caminhão de lixo guarda tanto lixo?"
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep31/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Aterro, CB, CD, CORES_SACO, CP, Caminhao, ESMAGADOS, G0, G1, JUNTOS, Prensa, Rua, SOLTOS, ejetorX, rampa } from "../cenarios/Caminhao";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP31_FPS = 30;
export const RAIOX_EP31_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP31_FPS);

const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const lin = (t, a, b, de = 0, ate = 1) => interpolate(t, [a, b], [de, ate], clamp);
const ease = (k) => 1 - (1 - k) ** 3;
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const bump = (t, a, b) => (t > a && t < b ? Math.sin((Math.PI * (t - a)) / (b - a)) : 0);

// ---- instantes dos eventos: início de cada palavra, medido na transcrição do áudio final ----
const T_CAI = 4.16; // "cai solto"
const T_SOLTO = 4.4;
const T_AR = 5.8; // "cheio de ar"
const T_HIDRA = 8.06; // "hidráulicas"
const T_RASPAM = 8.76; // "raspam a bacia"
const T_ESMAGAM = 10.14; // "esmagam tudo"
const T_DENTRO = 11.0; // "pra dentro"
const T_18 = 12.14; // "dezoito toneladas"
const T_PAREDE = 17.06; // "parede móvel"
const T_SEGURA = 18.22; // "segura o lixo"
const T_PRENSA = 19.74; // "contra a prensa"
const T_RECUA = 20.64; // "recuando"
const T_TERCO = 24.52; // "um terço"
const T_CABEM = 25.9; // "Cabem"
const T_ONZE = 27.06; // "onze toneladas"
const T_CHORUME = 29.53; // "chorume"
const T_CALDO = 30.23; // "o caldo do lixo"
const T_ESCORRE = 31.03; // "escorre"
const T_CALHA = 31.83; // "uma calha"
const T_ATERRO = 34.42; // "No aterro"
const T_PORTA = 35.28; // "a porta abre"
const T_ABRE = 35.78;
const T_PAREDE2 = 36.76; // "a mesma parede"
const T_EMPURRA = 37.2; // "empurra"
const T_FORA = 37.82; // "tudo pra fora"

// cortes de palco
const C_B = 3.5; // rua -> raio-X
const C_B4 = 15.85; // rosto do Davi -> raio-X
const C_CABEM = 25.85; // prensa de teste -> caminhão inteiro
const C_ATERRO = 34.35; // rosto do Davi -> aterro

const palcoEm = (t) => {
  if (t < C_B) return "A";
  if (t < B.b04.inicio) return "B";
  if (t < C_B4) return "A";
  if (t < B.b05.inicio) return "B";
  if (t < C_CABEM) return "C";
  if (t < B.b07.inicio) return "B";
  if (t < C_ATERRO) return "A";
  return "D";
};

// ---- ciclo da máquina: cada lote cai na bacia, é raspado, esmagado e empurrado para dentro ----
const LOTES = [
  { f: 4.1, sw: T_RASPAM, sq: T_ESMAGAM, pu: T_DENTRO, inc: 0.1 },
  { f: 11.9, sw: 12.35, sq: 12.95, pu: 13.55, inc: 0.1 },
  ...[16.0, 18.2, 20.4, 22.6, 24.8].map((f) => ({ f, sw: f + 0.5, sq: f + 1.0, pu: f + 1.35, inc: 0.125 })),
];
const FILL0 = 0.12;
const fillEm = (t) => LOTES.reduce((s, l) => s + l.inc * rampa(t, l.pu + 0.15, l.pu + 0.65), FILL0);
const FILL_FIM = fillEm(99);

const maquinaEm = (t) => {
  let L = null;
  for (const l of LOTES) if (t >= l.sw) L = l;
  if (!L) return { carro: 1, lamina: 0 };
  const lamina = (rampa(t, L.sw, L.sw + 0.6) + 0.05 * rampa(t, L.sq, L.sq + 0.3)) * (1 - rampa(t, L.pu + 0.65, L.pu + 0.95));
  const carro = 1 - rampa(t, L.pu, L.pu + 0.6) + rampa(t, L.pu + 0.95, L.pu + 1.3);
  return { carro, lamina };
};

const sacosEm = (t) => {
  let L = null;
  let n = 0;
  LOTES.forEach((l, i) => {
    if (t >= l.f) {
      L = l;
      n = i;
    }
  });
  if (!L || t > L.pu + 0.75) return [];
  const g = Math.min(1, (t - L.f) / 0.45);
  const kw = rampa(t, L.sw, L.sw + 0.6);
  const kq = rampa(t, L.sq, L.sq + 0.4);
  const kp = rampa(t, L.pu, L.pu + 0.6);
  const some = 1 - rampa(t, L.pu + 0.45, L.pu + 0.75);
  return SOLTOS.map((s, j) => {
    const de = [s[0] + 0.75, s[1] + 1.5, s[2]];
    let p = lerp(de, s, g * g);
    p[1] += 0.06 * bump(t, L.f + 0.45, L.f + 0.7);
    p = lerp(p, JUNTOS[j], kw);
    p = lerp(p, ESMAGADOS[j], kq);
    p = [p[0] + kp * (G0[0] - G1[0]), p[1] + kp * (G0[1] - G1[1]), p[2]];
    const esc = lerp([1, 1, 1], [0.75, 0.42, 0.95], kq).map((v) => v * some);
    return { pos: p, esc, cor: CORES_SACO[(j + n) % CORES_SACO.length], rot: (j * 1.3 + n) % 3 };
  });
};

// ---- estados ----
const DAVI = [3.2, 0.15, 2.4];
const CAMINHAO_A = [0, 0, -0.9];

const estadoB = (t, b) => {
  const m = maquinaEm(t);
  const base = {
    raiox: b.id === "b02" ? lin(t, C_B, C_B + 0.6, 0.15, 1) : 1,
    fill: fillEm(t),
    sacos: sacosEm(t),
    carro: m.carro,
    lamina: m.lamina,
    ar: rampa(t, T_AR - 0.1, T_AR + 0.4) * (1 - rampa(t, T_ESMAGAM, T_ESMAGAM + 0.4)),
    hidra: Math.max(0.15, 1.3 * bump(t, T_HIDRA - 0.1, T_HIDRA + 1.4), t >= T_18 && t < B.b04.inicio ? 0.9 : 0),
    forca: rampa(t, T_18 - 0.1, T_18 + 0.3) * (1 - rampa(t, B.b04.inicio - 0.3, B.b04.inicio)),
    ejGlow: b.id === "b04" ? rampa(t, T_PAREDE - 0.1, T_PAREDE + 0.3) : 0,
    segura: rampa(t, T_SEGURA - 0.1, T_SEGURA + 0.3) * (1 - rampa(t, T_RECUA - 0.25, T_RECUA)),
    prensa: rampa(t, T_PRENSA - 0.1, T_PRENSA + 0.3) * (1 - rampa(t, T_RECUA - 0.25, T_RECUA)),
    recua: b.id === "b04" ? rampa(t, T_RECUA - 0.1, T_RECUA + 0.3) : 0,
    chorume: null,
  };
  if (b.id === "b06")
    return {
      ...base,
      chorume: {
        poca: rampa(t, T_CHORUME - 0.1, T_CHORUME + 0.5),
        gotas: rampa(t, T_CALDO - 0.2, T_CALDO + 0.3),
        desce: rampa(t, T_ESCORRE - 0.2, T_ESCORRE + 0.3),
        calha: t >= T_CALHA ? 1 : 0,
        nivel: lin(t, T_ESCORRE, B.b07.inicio, 0.15, 0.85),
      },
    };
  return base;
};

const estadoD = (t) => {
  const xe0 = ejetorX(FILL_FIM);
  return {
    raiox: lin(t, C_ATERRO, C_ATERRO + 0.8, 0.35, 0.85),
    fill: FILL_FIM,
    carro: 1,
    lamina: 0,
    tampa: rampa(t, T_PORTA - 0.1, T_ABRE + 0.35),
    ejGlow: rampa(t, T_PAREDE2 - 0.1, T_PAREDE2 + 0.3),
    empurra: (2.1 - xe0) * rampa(t, T_EMPURRA - 0.1, T_FORA + 0.9),
  };
};

// ---- câmera ----
const camEm = (t, b) => {
  const lt = t - b.inicio;
  const palco = palcoEm(t);
  if (palco === "A") {
    if (b.id === "b01") {
      if (t < 1.3) return { p: [6.6 - 0.3 * t, 2.4, 2.6 - 0.2 * t], a: [3.1, 1.45, -0.9], fov: 40 };
      return { p: [2.4 + 0.15 * (t - 1.3), 2.6, 9.8 - 0.2 * (t - 1.3)], a: [2.2, 1.7, 0], fov: 42 };
    }
    if (b.id === "b04") return { p: [3.0, 2.0, 6.3 - 0.2 * lt], a: [3.0, 1.6, 1.0], fov: 40 };
    return { p: [3.6, 1.9, 6.2 - 0.2 * lt], a: [3.1, 1.6, 1.0], fov: 40 };
  }
  if (palco === "B") {
    if (b.id === "b02") return { p: [CB + 3.3, 2.0, 6.8 - 0.15 * (t - C_B)], a: [CB + 2.6, 1.4, 0], fov: 42 };
    if (b.id === "b03") return { p: [CB + 2.7, 2.2, 7.6 - 0.06 * lt], a: [CB + 2.1, 1.75, 0], fov: 42 };
    if (b.id === "b04") {
      const segue = ease(lin(t, T_RECUA - 0.2, T_RECUA + 1.0));
      return { p: [CB + 0.6 - 0.5 * segue, 2.4, 10.5 - 0.12 * (t - C_B4)], a: [CB + 0.1 - 0.5 * segue, 2.0, 0], fov: 42 };
    }
    if (b.id === "b05") return { p: [CB - 0.2, 2.8, 19.5 - 0.15 * (t - C_CABEM)], a: [CB - 0.2, 1.9, 0], fov: 42 };
    return { p: [CB + 2.4, 1.4, 6.2 - 0.12 * lt], a: [CB + 2.0, 0.95, 0], fov: 42 };
  }
  if (palco === "C") return { p: [CP + 0.5, 1.7, 6.8 - 0.1 * lt], a: [CP, 1.45, 0], fov: 42 };
  // D: aterro
  const u = t - C_ATERRO;
  return { p: [CD + 3.0, 2.5, 14 - 0.25 * u], a: [CD + 2.6, 1.9, 0], fov: 42 };
};

const ritmo = (t, b) => {
  let desde = t - b.inicio;
  for (const f of b.falas) if (t >= f.inicio) desde = t - f.inicio;
  const soco = 1 - 0.08 * Math.max(0, 1 - desde / 0.22);
  const passo = Math.floor(desde / 1.1) % 2 === 1 ? 0.95 : 1;
  return soco * passo;
};

const exprDavi = (t, b) => {
  const fala = falaEm(t)?.quem === "davi";
  const boca = fala ? 0.3 + 0.55 * Math.abs(Math.sin(t * 15)) : 0.12;
  if (b.id === "b01") return { boca, sobrancelha: 1, olhar: [-0.45, 0.15], arregalado: lin(t, 0.2, 0.9, 1.1, 1.45), bracos: 0.75 + 0.1 * Math.sin(t * 14), inclina: 0.05 * Math.sin(t * 5), gira: -0.3 };
  if (b.id === "b04") return { boca, sobrancelha: 0.9, olhar: [-0.4, 0], arregalado: 1.35, bracos: 0.3, inclina: -0.06, gira: -0.25 };
  return { boca, sobrancelha: 0.6, olhar: [-0.35, 0.05], arregalado: 1.15, bracos: 0.45 + 0.1 * Math.sin(t * 8), inclina: 0.08, gira: -0.25 };
};

const PalcoA = ({ t, b }) => {
  const d = exprDavi(t, b);
  return (
    <>
      <Rua />
      <group position={CAMINHAO_A}>
        <Caminhao t={t} interno={false} cheio tremor={1} />
      </group>
      <group position={DAVI} rotation={[0, d.gira, 0]} scale={0.9}>
        <DaviEmPe boca={d.boca} sobrancelha={d.sobrancelha} olhar={d.olhar} arregalado={d.arregalado} bracos={d.bracos} inclinaCabeca={d.inclina} />
      </group>
    </>
  );
};

const Cena = ({ t }) => {
  const b = achaBatida(t);
  const palco = palcoEm(t);
  const cam = camEm(t, b);
  const fundo = palco === "A" ? "#bfe3ff" : palco === "C" ? "#17284a" : palco === "D" ? "#14284a" : "#0a1630";
  const escuro = palco !== "A";
  return (
    <>
      <Camera posicao={cam.p} alvo={cam.a} fov={cam.fov * ritmo(t, b)} />
      <color attach="background" args={[fundo]} />
      <fog attach="fog" args={[fundo, 20, 60]} />
      <ambientLight intensity={escuro ? 0.6 : 0.85} color={escuro ? "#b4c6ff" : "#fff4e6"} />
      <hemisphereLight args={["#e0ecff", "#3a2a1a", 0.7]} />
      <directionalLight position={[4, 9, 8]} intensity={escuro ? 1.2 : 2.0} color="#ffe2c4" />
      <directionalLight position={[-6, 5, 4]} intensity={0.8} color="#7dd3fc" />
      {palco === "A" ? <PalcoA t={t} b={b} /> : null}
      {palco === "B" ? (
        <>
          <mesh position={[CB, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[30, 16]} />
            <meshStandardMaterial color="#0f1f3d" roughness={0.9} />
          </mesh>
          <group position={[CB, 0, 0]}>
            <Caminhao t={t} {...estadoB(t, b)} />
          </group>
        </>
      ) : null}
      {palco === "C" ? <Prensa t={t} k={ease(rampa(t, T_TERCO - 0.15, T_TERCO + 0.45))} ar={1 - rampa(t, T_TERCO - 0.15, T_TERCO + 0.2)} /> : null}
      {palco === "D" ? (
        <>
          <Aterro t={t} />
          <group position={[CD, 0, 0]}>
            <Caminhao t={t} {...estadoD(t)} />
          </group>
        </>
      ) : null}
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
        <div style={{ fontFamily, fontWeight: 800, fontSize: resto.length > 14 ? 70 : 96, lineHeight: 1.05, textAlign: n ? "left" : "center", color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.7)" }}>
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

// ---- placas de dado (uma por vez, logo abaixo do título) ----
const VERDE = "#4ade80";
const AMARELO = "#facc15";
const LARANJA = "#fb923c";
const placaEm = (t) => {
  if (t >= T_SOLTO && t < B.b03.inicio) return { de: T_SOLTO, grande: "SOLTO", pequeno: "cheio de ar", cor: "#a5f3fc" };
  if (t >= T_18 && t < B.b04.inicio) return { de: T_18, grande: "18 t", pequeno: "de força", cor: LARANJA };
  if (t >= T_PAREDE && t < T_RECUA) return { de: T_PAREDE, grande: "PAREDE MÓVEL", pequeno: "segura o lixo do outro lado", cor: LARANJA };
  if (t >= T_RECUA && t < B.b05.inicio) return { de: T_RECUA, grande: "RECUA", pequeno: "conforme a caixa enche", cor: VERDE };
  if (t >= T_TERCO && t < C_CABEM) return { de: T_TERCO, grande: "1/3", pequeno: "do tamanho", cor: AMARELO };
  if (t >= T_ONZE && t < B.b06.inicio) return { de: T_ONZE, grande: "≈ 11 t", pequeno: "numa caixa de 15 m³", cor: AMARELO };
  if (t >= T_CHORUME && t < B.b07.inicio) return { de: T_CHORUME, grande: "CHORUME", pequeno: t < T_CALHA ? "o caldo do lixo" : "vai pra calha", cor: "#bef264" };
  if (t >= T_EMPURRA) return { de: T_EMPURRA, grande: "PRA FORA", pequeno: "no aterro", cor: VERDE };
  return null;
};

const Placa = ({ t }) => {
  const { fps, height } = useVideoConfig();
  const p = placaEm(t);
  if (!p) return null;
  const k = spring({ frame: (t - p.de) * fps, fps, config: { damping: 12, stiffness: 200 } });
  const tam = p.grande.length > 9 ? 96 : p.grande.length > 7 ? 118 : 140;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.175, pointerEvents: "none", fontFamily }}>
      <div style={{ transform: `scale(${k})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontWeight: 800, fontSize: tam, lineHeight: 1, color: p.cor, textShadow: "0 8px 0 rgba(0,0,0,0.6), 0 0 30px rgba(0,0,0,0.7)", whiteSpace: "nowrap" }}>{p.grande}</div>
        <div style={{ marginTop: 6, background: "rgba(8,12,30,0.75)", color: "#7dd3fc", fontWeight: 800, fontSize: 38, padding: "4px 20px", borderRadius: 12 }}>{p.pequeno}</div>
      </div>
    </AbsoluteFill>
  );
};

const volumeMusica = (t) => (todasFalas.some((f) => t >= f.inicio - 0.08 && t < f.fim + 0.2) ? 0.3 : 0.7);

const Trilhas = () => {
  const { fps } = useVideoConfig();
  const extras = [
    [0.02, "whoosh", 0.5],
    [T_CAI, "pop", 0.4],
    [T_HIDRA, "riser", 0.25],
    [T_RASPAM, "whoosh", 0.4],
    [T_ESMAGAM, "pop", 0.6],
    [T_DENTRO, "whoosh", 0.4],
    [T_18, "ding", 0.35],
    [T_PAREDE, "ding", 0.3],
    [T_RECUA, "whoosh", 0.3],
    [T_TERCO, "pop", 0.6],
    [T_ONZE, "coin", 0.4],
    [T_CALHA, "ding", 0.3],
    [T_ABRE, "whoosh", 0.4],
    [T_EMPURRA, "riser", 0.25],
    [T_FORA, "pop", 0.6],
  ];
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep31.mp3")} volume={(f) => volumeMusica(f / fps)} />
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

export const RaioXEp31 = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const b = achaBatida(t);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a1630", fontFamily }}>
      <ThreeCanvas width={width} height={height}>
        <Cena t={t} />
      </ThreeCanvas>
      <TextoTela b={b} lt={t - b.inicio} />
      <Placa t={t} />
      <Legenda t={t} />
      <Trilhas />
    </AbsoluteFill>
  );
};
