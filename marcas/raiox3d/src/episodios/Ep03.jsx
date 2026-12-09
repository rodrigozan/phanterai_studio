// Raio-X 3D · EP03 "Para onde vai a água quando você dá descarga?"
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep03/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Bairro, Banheiro, CASAS, ETE, Estacao, U, Vaso, Z_CANO, pontoEm } from "../cenarios/Esgoto";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP03_FPS = 30;
export const RAIOX_EP03_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP03_FPS);

const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = (k) => 1 - (1 - k) ** 3;
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const suave = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// Davi no banheiro, ao lado do vaso, olhando para ele
const DAVI_POS = [-1.05, 0, 0.35];
const CABECA = [-1.05, 1.95, 0.38];

// ---- frente da água no cano (u de 0 a 1 ao longo do caminho até a estação) ----
const T3 = B.b03.inicio;
const CHAVES_U = [
  [T3 + 0.4, 0],
  [T3 + 3.2, U.crista],
  [T3 + 4.6, U.piso],
  [B.b04.inicio, U.curva],
  [B.b05.inicio, U.casa],
  [B.b05.inicio + 2.0, U.caixa],
  [B.b05.inicio + 3.6, U.rede],
  [B.b06.inicio, 1.0],
];
const frente = (t) => {
  if (t < CHAVES_U[0][0]) return -1;
  for (let k = 0; k < CHAVES_U.length - 1; k++) {
    const [a, ua] = CHAVES_U[k];
    const [b, ub] = CHAVES_U[k + 1];
    if (t < b) return ua + ((ub - ua) * (t - a)) / (b - a);
  }
  return 1.3;
};
const N_GOTAS = 110;
const ESPACO_U = 0.0016;
const jit = (i, k) => {
  const s = Math.sin(i * 91.7 + k * 13.3) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

const nivelVaso = (t) => {
  // b01: a água gira e desce; b02: volta devagar; b03: sobe com a caixa e o sifão puxa; b04: enche de novo
  if (t < B.b02.inicio) return interpolate(t, [0.15, 1.5], [0.6, 0.38], clamp);
  if (t < T3) return interpolate(t, [B.b02.inicio, T3], [0.38, 0.6], clamp);
  if (t < T3 + 1.6) return interpolate(t, [T3 + 0.3, T3 + 1.6], [0.6, 0.74], clamp);
  if (t < B.b04.inicio) return interpolate(t, [T3 + 1.6, T3 + 3.6], [0.74, 0.36], clamp);
  return interpolate(t, [B.b04.inicio, B.b04.inicio + 2.4], [0.36, 0.6], clamp);
};
const nivelCaixa = (t) => {
  if (t < T3) return 1;
  if (t < B.b04.inicio) return interpolate(t, [T3 + 0.2, T3 + 1.8], [1, 0.05], clamp);
  return interpolate(t, [B.b04.inicio, B.b05.inicio], [0.05, 1], clamp);
};

const camEm = (t, b) => {
  const lt = t - b.inicio;
  const rosto = (dx = 0, dz = 0) => ({ p: [0.2 + dx + 0.15 * Math.sin(t * 0.8), 2.15, 3.7 + dz], a: CABECA, fov: 40 });
  switch (b.id) {
    case "b01":
      if (t < 0.95) return { p: [0.32 - 0.1 * t, 1.75 - 0.25 * t, 0.85], a: [0, 0.45, 0.1], fov: 46 };
      return rosto(0.25 * (t - 0.95), -0.2 * (t - 0.95));
    case "b02": {
      const k = ease(interpolate(lt, [0, 2.3], [0, 1], clamp));
      return { p: lerp([0.45, 2.15, 3.5], [3.4, 1.2, 8.6], k), a: lerp(CABECA, [1.2, -0.4, -0.3], k), fov: 40 + 6 * k };
    }
    case "b03": {
      if (lt < 1.9) return { p: [2.3 - 0.15 * lt, 0.95 - 0.1 * lt, 0.9 - 0.3 * lt], a: [0, 0.55, -0.15], fov: 42 };
      if (lt < 3.8) {
        const u = lt - 1.9;
        return { p: [1.45, 0.55 + 0.05 * u, -0.05 - 0.25 * u], a: [0, 0.42, -0.2], fov: 40 };
      }
      const f = pontoEm(Math.max(0, frente(t)));
      return { p: [f.x + 1.5, f.y + 0.55, 1.6], a: [f.x + 0.2, f.y, Z_CANO], fov: 44 };
    }
    case "b04": {
      if (lt < 1.9) {
        const a = 0.6 + 0.35 * lt;
        return { p: [1.4 * Math.sin(a), 1.55, 1.4 * Math.cos(a)], a: [0, 0.55, 0.1], fov: 44 };
      }
      if (lt < 3.6) {
        const u = lt - 1.9;
        return { p: [1.7, 0.05 - 0.1 * u, 0.6 + 0.2 * u], a: [0, 0.1, -0.25], fov: 42 };
      }
      return rosto(-0.15 * (lt - 3.6), 0.1);
    }
    case "b05": {
      const f = pontoEm(Math.min(1, Math.max(0, frente(t))));
      if (lt < 1.9) return { p: [f.x + 1.2, f.y + 1.0, 3.8], a: [f.x + 1.6, f.y, Z_CANO], fov: 46 };
      if (lt < 3.8) return { p: [f.x - 1.5, 3.2, 13], a: [f.x + 4, -1.5, Z_CANO], fov: 46 };
      return { p: [f.x - 3, 0.5, 5.5], a: [f.x + 2, f.y - 0.2, Z_CANO], fov: 48 };
    }
    case "b06": {
      if (lt < 1.75) return { p: [ETE.grade - 2.2 + 0.5 * lt, -1.0, 2.8], a: [ETE.grade + 0.4, -2.85, Z_CANO], fov: 46 };
      if (lt < 3.4) {
        const u = lt - 1.75;
        return { p: [ETE.areia - 1.2 + 0.6 * u, -1.6, 3.4], a: [ETE.areia, -3.4, Z_CANO], fov: 46 };
      }
      if (t < B.b06.falas[1].inicio - 0.05) {
        const u = lt - 3.4;
        return { p: [ETE.aeracao - 2.2 + 0.7 * u, -2.2, 3.0], a: [ETE.aeracao - 0.6 + 0.6 * u, -3.3, Z_CANO], fov: 46 };
      }
      return rosto(0.3 * (t - B.b06.falas[1].inicio), -0.25);
    }
    case "b07": {
      const k = ease(interpolate(lt, [0, 2.2], [0, 1], clamp));
      return { p: lerp([ETE.decantador - 1.5, 1.8, 4.6], [79, -1.8, 4.5], k), a: lerp([ETE.decantador + 0.3, -2.8, -0.7], [83, -3.5, -0.6], k), fov: 46 };
    }
    case "b08": {
      const u = lt;
      return { p: [79 + 0.6 * u, -0.6 - 0.15 * u, 3.2 + 0.2 * u], a: [95, -3.6, -0.8], fov: 44 };
    }
    default: {
      // b09
      if (t < B.b09.falas[1].inicio - 0.05) return rosto(0.2 * (t - B.b09.inicio), -0.15);
      if (t < B.b09.falas[2].inicio - 0.05) {
        const u = t - B.b09.falas[1].inicio;
        if (u < 1.6) return { p: [ETE.sujo - 4.5 - 0.4 * u, -1.6, 4.2], a: [ETE.sujo - 1.8, -3.6, -0.6], fov: 46 };
        return { p: [ETE.sujo - 2.5 + 0.5 * (u - 1.6), -2.2, 4.0], a: [ETE.sujo - 7, -3.8, -0.7], fov: 48 };
      }
      return rosto(-0.25 + 0.2 * (t - B.b09.falas[2].inicio), 0.1);
    }
  }
};

// soco de zoom a cada fala e "passo" a cada 1,1 s (ritmo de corte)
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
  if (b.id === "b01") return { boca, sobrancelha: 0.8, olhar: [0.45, -0.55], arregalado: interpolate(t, [0.2, 0.9], [1.05, 1.35], clamp), bracos: 0.15, inclina: 0.05 };
  if (b.id === "b04") return { boca, sobrancelha: 0.2, olhar: [0.3, -0.3], arregalado: 1.0, bracos: 0, inclina: -0.05 };
  if (b.id === "b06") return { boca, sobrancelha: 1, olhar: [0, 0], arregalado: 1.5, bracos: 0.55, inclina: 0 };
  if (b.id === "b09") {
    if (t >= B.b09.falas[2].inicio - 0.1) return { boca, sobrancelha: 0.9, olhar: [0.4, -0.7], arregalado: 0.9, bracos: 0, inclina: 0.12, culpa: 1 };
    return { boca, sobrancelha: 0.6, olhar: [0, 0.1], arregalado: 1.15, bracos: 0.1, inclina: -0.05 };
  }
  return { boca, sobrancelha: 0.5, olhar: [0.3, -0.4], arregalado: 1.1, bracos: 0, inclina: 0 };
};

const Gotas = ({ t }) => {
  const uf = frente(t);
  if (uf < 0 || uf > 1.25) return null;
  return (
    <>
      {Array.from({ length: N_GOTAS }, (_, i) => {
        const u = uf - i * ESPACO_U;
        if (u < 0 || u > 1) return null;
        const p = pontoEm(u);
        const grande = u > U.rede;
        const r = grande ? 0.2 : u > U.piso ? 0.05 : 0.04;
        const sujo = i % 6 === 2;
        return (
          <mesh key={i} position={[p.x + jit(i, 1) * r * 1.2, p.y + jit(i, 2) * r * 1.2, p.z + jit(i, 3) * r * 1.2]}>
            <sphereGeometry args={[grande ? 0.09 : 0.035, 8, 6]} />
            <meshStandardMaterial color={sujo ? "#92400e" : "#38bdf8"} emissive={sujo ? "#000000" : "#0ea5e9"} emissiveIntensity={0.7} toneMapped={false} />
          </mesh>
        );
      })}
    </>
  );
};

// redemoinho da descarga (b01)
const Redemoinho = ({ t }) => {
  if (t > B.b02.inicio + 0.4) return null;
  const nivel = nivelVaso(t);
  return (
    <group position={[0, 0, 0.12]}>
      {Array.from({ length: 16 }, (_, i) => {
        const a = t * 9 + (i / 16) * Math.PI * 2;
        const r = 0.2 * (1 - 0.35 * ((i % 4) / 4)) * (1 - 0.3 * Math.min(1, t));
        return (
          <mesh key={i} position={[r * Math.cos(a), nivel + 0.015, r * Math.sin(a)]}>
            <sphereGeometry args={[0.025, 8, 6]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={0.6} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// gás do esgoto subindo e barrado pela água do sifão (b04)
const Gas = ({ t }) => {
  const lt = t - B.b04.inicio;
  if (lt < 1.2 || t >= B.b05.inicio) return null;
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const k = ((lt - 1.2) * 0.55 + i / 10) % 1;
        const y = -0.9 + 1.25 * Math.min(1, k * 1.2);
        const barrado = k > 0.83;
        return (
          <mesh key={i} position={[0.05 * Math.sin(i * 3 + t * 4), y, Z_CANO + 0.05 * Math.cos(i * 2)]} scale={barrado ? 1.4 - (k - 0.83) * 6 : 1}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color="#84cc16" emissive="#65a30d" emissiveIntensity={0.5} transparent opacity={0.75} />
          </mesh>
        );
      })}
    </>
  );
};

// esgoto das outras casas entrando na rede (b05)
const OutrasCasas = ({ t }) => {
  const lt = t - B.b05.inicio;
  if (lt < 1.5 || lt > 7) return null;
  return (
    <>
      {CASAS.map((c, j) =>
        Array.from({ length: 8 }, (_, i) => {
          const k = (lt * 0.9 + i / 8 + j * 0.3) % 1;
          const y = k < 0.6 ? -1.0 * (k / 0.6) : -1.0 + (c.yRede + 1.4) * ((k - 0.6) / 0.4);
          const x = k < 0.6 ? c.x : c.x + 0.8 * ((k - 0.6) / 0.4);
          return (
            <mesh key={`${j}-${i}`} position={[x, y, Z_CANO]}>
              <sphereGeometry args={[0.045, 8, 6]} />
              <meshStandardMaterial color={i % 3 ? "#38bdf8" : "#92400e"} emissive={i % 3 ? "#0ea5e9" : "#000000"} emissiveIntensity={0.7} toneMapped={false} />
            </mesh>
          );
        }),
      )}
    </>
  );
};

const raioxEm = (t) => (t < B.b02.inicio ? 0 : t < B.b03.inicio ? interpolate(t, [B.b02.inicio + 0.3, B.b02.inicio + 1.2], [0, 1], clamp) : 1);
const noBanheiro = (t, b) => ["b01", "b02", "b03", "b04"].includes(b.id) || camEm(t, b).a === CABECA || (b.id === "b05" && t < B.b05.inicio + 2);

const Cena = ({ t }) => {
  const b = achaBatida(t);
  const cam = camEm(t, b);
  const fov = cam.fov * ritmo(t, b);
  const raiox = raioxEm(t);
  const rx = cam.a === CABECA && b.id !== "b01" ? Math.min(raiox, 0.5) : raiox; // nos closes do Davi o banheiro fica mais visível
  const d = exprDavi(t, b);
  const naEstacao = cam.p[0] > 40;
  const lt6 = t - B.b06.inicio;
  return (
    <>
      <Camera posicao={cam.p} alvo={cam.a} fov={fov} />
      <color attach="background" args={["#0b1024"]} />
      <fog attach="fog" args={["#0b1024", 30, 90]} />
      <ambientLight intensity={0.75} color="#9fb4ff" />
      <hemisphereLight args={["#8fb2ff", "#151a33", 0.8]} />
      <directionalLight position={[6, 14, 10]} intensity={2.1} color="#ffe2c4" />
      <directionalLight position={[-6, 6, 4]} intensity={0.9} color="#7dd3fc" />
      <pointLight position={[0, 2.6, 1.2]} intensity={3} distance={6} color="#fff3d6" />
      {naEstacao ? (
        <>
          <pointLight position={[ETE.aeracao, 0, 3]} intensity={6} distance={14} color="#e0f2fe" />
          <pointLight position={[ETE.rio, 0, 3]} intensity={6} distance={16} color="#e0f2fe" />
          <Estacao
            t={t}
            lixo={interpolate(lt6, [0.1, 1.2], [0.3, 1], clamp)}
            comida={interpolate(lt6, [3.4, 5.0], [0, 1], clamp)}
            mancha={interpolate(t, [B.b08.inicio, B.b09.falas[1].fim], [0.15, 1], clamp)}
            fuga={suave(interpolate(t, [B.b09.falas[1].inicio + 0.6, B.b09.falas[1].fim], [0, 1], clamp))}
          />
        </>
      ) : (
        <>
          {noBanheiro(t, b) || cam.p[0] < 12 ? <Banheiro raiox={rx} /> : null}
          <Vaso raiox={rx} nivel={nivelVaso(t)} tanque={nivelCaixa(t)} botao={t < 0.4 ? 1 : 0} sifaoAceso={b.id === "b03" ? 1 : b.id === "b04" && t - b.inicio < 3.6 ? 0.6 : 0} t={t} />
          <Redemoinho t={t} />
          <Gas t={t} />
          <group position={DAVI_POS} rotation={[0, 0.55, 0]} scale={0.82}>
            <DaviEmPe boca={d.boca} sobrancelha={d.sobrancelha} olhar={d.olhar} arregalado={d.arregalado} bracos={d.bracos} cruzado={0} inclinaCabeca={d.inclina} />
          </group>
          <Bairro raiox={raiox} t={t} casasAcesas={b.id === "b05" ? 0.5 : 0} />
          <Gotas t={t} />
          <OutrasCasas t={t} />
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

// barra "52% tratado" no b08
const Barra = ({ t }) => {
  if (t < B.b08.inicio || t >= B.b09.inicio) return null;
  const k = interpolate(t, [B.b08.inicio + 0.2, B.b08.inicio + 1.4], [0, 0.518], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 420, pointerEvents: "none" }}>
      <div style={{ width: 780, height: 64, borderRadius: 32, background: "rgba(120,53,15,0.9)", overflow: "hidden", border: "4px solid #fff", position: "relative" }}>
        <div style={{ width: `${k * 100}%`, height: "100%", background: "#38bdf8" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 22px", fontFamily, fontWeight: 800, fontSize: 32, color: "#fff", textShadow: "0 2px 0 rgba(0,0,0,0.6)" }}>
          <span>{Math.round(k * 1000) / 10}% tratado</span>
          <span>sem tratamento</span>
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

const volumeMusica = (t) => {
  if (t >= B.b08.inicio - 0.05 && t < B.b08.inicio + 0.3) return 0; // corte seco na má notícia
  const perto = todasFalas.some((f) => t >= f.inicio - 0.08 && t < f.fim + 0.2);
  return perto ? 0.3 : 0.7;
};

const Trilhas = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep03.mp3")} volume={(f) => volumeMusica(f / fps)} />
      {timeline.batidas.map((b) => (
        <Sequence key={b.id} from={Math.round(b.inicio * fps)} durationInFrames={Math.round(1.5 * fps)}>
          <Audio src={staticFile(`sfx/${b.som}.mp3`)} volume={0.35} />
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

export const RaioXEp03 = () => {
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
      <Barra t={t} />
      <Legenda t={t} />
      <Trilhas />
    </AbsoluteFill>
  );
};
