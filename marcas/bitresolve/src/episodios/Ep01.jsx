import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { RoundedBox } from "@react-three/drei";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/bitresolve/episodes/ep01/timeline.json";
import { Bit } from "../personagens/Bit";
import { DaviSentado } from "../personagens/Davi";
import { Cadeira, Escritorio } from "../cenarios/Escritorio";
import { Camera } from "../Camera";
import { Monitor2D } from "../telas/Monitor2D";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const EP01_FPS = 30;
export const EP01_FRAMES = Math.ceil(timeline.duracao * EP01_FPS);

const CAMERAS = {
  closeFrontal: { p: [0.1, 2.05, 4.3], a: [0.1, 1.55, 0], fov: 46 },
  closeDavi: { p: [0.1, 2.05, 3.8], a: [0.1, 1.75, 0], fov: 44 },
  medioDois: { p: [0.75, 2.35, 5.9], a: [0.7, 1.5, 0], fov: 50 },
  medioBit: { p: [1.0, 2.3, 4.6], a: [1.2, 1.6, -0.6], fov: 44 },
  closeBit: { p: [1.05, 2.15, 3.4], a: [1.35, 1.95, -0.75], fov: 36 },
  aberto: { p: [0.2, 3.1, 7.9], a: [0.1, 1.4, 0], fov: 52 },
  mesaCelular: { p: [1.4, 1.5, 4.4], a: [0.5, 1.4, 0.5], fov: 54 },
  capa: { p: [0.5, 2.05, 5.3], a: [0.55, 1.5, -0.2], fov: 50 },
};

const CAMERA_QUEM = { davi: "closeDavi", bit: "closeBit", arnaldo: "mesaCelular" };
const CAUDA_LOOP = 0.3;
const VIRADA = 30.0;

const MONITOR = { b03: "briefing", b05: "objetivo", b07: "publico", b12: "passos" };
const COR_FALA = { davi: "#0f5f68", bit: "#8b5cf6", arnaldo: "#dc2626" };
const NOME = { davi: "Davi", bit: "Bit", arnaldo: "Seu Arnaldo" };

const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const fala = (quem, t) => {
  const f = falaEm(t);
  return f && f.quem === quem ? f : null;
};
const boca = (quem, t, forca = 1) => (fala(quem, t) ? (0.3 + 0.6 * Math.abs(Math.sin(t * 17))) * forca : 0.1);
const falaDaBatida = (b, t) => {
  let idx = 0;
  b.falas.forEach((f, i) => {
    if (t >= f.inicio) idx = i;
  });
  return { idx, f: b.falas[idx] };
};
const cameraEm = (b, t) => {
  const { idx, f } = falaDaBatida(b, t);
  const base = idx === 0 ? CAMERAS[b.camera] : CAMERAS[CAMERA_QUEM[f.quem]];
  const desde = Math.max(0, t - (idx === 0 ? b.inicio : f.inicio));
  const soco = 1 - 0.1 * Math.max(0, 1 - desde / 0.22);
  const passo = Math.floor(desde / 1.0) % 2 === 1 ? 0.92 : 1;
  return { ...base, fov: base.fov * soco * passo, chave: `${b.id}-${idx}` };
};
const escalaMonitor = (b, t) => {
  const { idx, f } = falaDaBatida(b, t);
  const desde = Math.max(0, t - (idx === 0 ? b.inicio : f.inicio));
  return (1 + 0.07 * Math.max(0, 1 - desde / 0.22)) * (Math.floor(desde / 1.0) % 2 === 1 ? 1.06 : 1);
};
const volumeMusica = (t) => {
  if (t >= VIRADA - 0.05 && t < VIRADA + 0.4) return 0;
  const perto = todasFalas.some((f) => t >= f.inicio - 0.08 && t < f.fim + 0.25);
  return perto ? 0.3 : 0.75;
};
const norm = (s) => s.toLowerCase().replace(/[^a-záéíóúâêôãõç ]/g, "").trim();

const Teclado = ({ x }) => (
  <RoundedBox args={[0.9, 0.06, 0.32]} radius={0.02} smoothness={2} position={[x, 0.9, 1.25]}>
    <meshStandardMaterial color="#d9d6ee" roughness={0.6} />
  </RoundedBox>
);

const Celular = ({ vibra, t }) => (
  <group position={[0.75 + (vibra ? Math.sin(t * 90) * 0.015 : 0), 0.9, 1.3]} rotation={[0, -0.3, 0]}>
    <RoundedBox args={[0.22, 0.03, 0.42]} radius={0.015} smoothness={2}>
      <meshStandardMaterial color="#111" roughness={0.4} />
    </RoundedBox>
    <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.18, 0.36]} />
      <meshBasicMaterial color={vibra ? "#22c55e" : "#1e293b"} toneMapped={false} />
    </mesh>
    {vibra ? <pointLight position={[0, 0.3, 0]} intensity={2.5} distance={1.6} color="#4ade80" /> : null}
  </group>
);

const PostItsVoando = ({ p }) =>
  [0, 1, 2].map((i) => {
    const k = Math.min(1, Math.max(0, p * 1.3 - i * 0.15));
    const x = interpolate(k, [0, 1], [-1.6, -0.15 + i * 0.15]);
    const y = interpolate(k, [0, 1], [1.4, 2.35]) + Math.sin(k * Math.PI) * 0.6;
    const z = interpolate(k, [0, 1], [1.4, 0.5]);
    return (
      <mesh key={i} position={[x, y, z]} rotation={[k * 6, k * 4, k * 3]}>
        <boxGeometry args={[0.2, 0.2, 0.012]} />
        <meshStandardMaterial color={["#fde047", "#f9a8d4", "#86efac"][i]} roughness={0.8} />
      </mesh>
    );
  });

export const Cena3D = ({ t, b, lt, p }) => {
  const { fps } = useVideoConfig();
  const cam = cameraEm(b, t);
  const push = 0.25 * p;
  const id = b.id;
  const ordem = Number(id.slice(1));

  let giro = 0;
  if (id === "b01") giro = interpolate(spring({ frame: lt * fps, fps, config: { damping: 9, stiffness: 140 } }), [0, 1], [-1.1, 0]);
  if (id === "b13") giro = interpolate(t, [timeline.duracao - CAUDA_LOOP - 0.5, timeline.duracao - CAUDA_LOOP], [0, -1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const balanco = id === "b08" ? Math.sin(lt * 7) * 0.11 * Math.max(0, 1 - Math.max(0, lt - 1.4) * 1.5) : 0;
  const bravo = ordem <= 8;
  const tremor = bravo && fala("davi", t) ? Math.sin(t * 40) * 0.02 : 0;

  let faixa = 1;
  if (id === "b09" || id === "b10") faixa = interpolate(id === "b09" ? lt : 9, [0, 0.8], [1, 1.25], { extrapolateRight: "clamp" });
  if (id === "b11" || id === "b12") faixa = id === "b11" && lt < 0.4 ? 1.25 : 0;
  if (id === "b13") faixa = spring({ frame: lt * fps - 6, fps, config: { damping: 10 } }) > 0.05 ? 1 : 0;

  const postIts = ordem >= 6 && ordem <= 9 ? (id === "b06" && p < 0.3 ? 0 : 3) : 0;
  const tecladoX = ordem < 4 ? 0 : ordem === 4 ? interpolate(lt, [0.2, 0.9], [0, 1.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : ordem < 11 ? 1.15 : 0;
  const perna = id === "b04" ? 0.45 + 0.35 * Math.sin(lt * 9) : 0;
  const bracos = id === "b02" ? 0.55 : id === "b05" || id === "b06" ? 0.35 + 0.35 * Math.abs(Math.sin(lt * 8)) : id === "b13" ? 0.2 : 0.05;

  let sobrancelha = 0.85;
  let olhar = [0.5, 0.1];
  let arregalado = 1.15;
  if (id === "b02") olhar = [-0.8, 0];
  if (id === "b09") {
    sobrancelha = 0.1;
    olhar = [-0.7, -0.4];
    arregalado = 1;
  }
  if (id === "b10") {
    sobrancelha = fala("davi", t) ? 1 : 0.3;
    arregalado = fala("davi", t) ? 1.35 : 1.05;
    olhar = [0.6, -0.5];
  }
  if (id === "b11") {
    sobrancelha = 0.2;
    arregalado = 1;
  }

  const bitFala = !!fala("bit", t);
  const bracoEsquerdo = id === "b11" ? interpolate(lt, [0, 0.6], [0.85, 0.15], { extrapolateRight: "clamp" }) : ordem >= 11 && ordem < 13 ? 0.15 : 0.85;
  const bracoDireito = id === "b08" ? 1 : id === "b04" ? interpolate(lt, [0, 0.6], [0, 0.9], { extrapolateRight: "clamp" }) : bitFala ? 0.25 + 0.15 * Math.sin(t * 5) : 0;

  return (
    <>
      <Camera posicao={[cam.p[0], cam.p[1], cam.p[2] - push]} alvo={cam.a} fov={cam.fov} />
      <color attach="background" args={["#0d0f2a"]} />
      <ambientLight intensity={0.55} color="#8f9bff" />
      <hemisphereLight args={["#7f8cff", "#1a1430", 0.6]} />
      <directionalLight position={[2.5, 4, 5]} intensity={2.3} color="#ffd9b8" />
      <directionalLight position={[-4, 2.5, -3]} intensity={1.2} color="#6f7dff" />
      <pointLight position={[0.8, 2.2, 1.6]} intensity={6} distance={5} color="#fbbf24" />
      <Escritorio frame={Math.round(t * fps)} />
      <Teclado x={tecladoX} />
      <Celular vibra={id === "b10" && !fala("davi", t)} t={t} />
      {id === "b06" && p < 0.3 ? <PostItsVoando p={p / 0.3} /> : null}
      <group rotation={[0, giro, balanco]}>
        <Cadeira faixa={faixa} />
        <group position={[tremor, 0, 0]}>
          <DaviSentado
            boca={boca("davi", t, id === "b01" || id === "b10" ? 1.25 : 1)}
            sobrancelha={sobrancelha}
            olhar={olhar}
            arregalado={arregalado}
            bracos={bracos}
            perna={perna}
            postIts={postIts}
            inclinaCabeca={id === "b09" ? -0.08 : 0}
          />
        </group>
      </group>
      <group position={[1.35, 0, -0.75]} rotation={[0, -0.45, 0]}>
        <Bit
          piscar={Math.round(t * fps) % 70 > 66 ? 1 : 0}
          olhar={id === "b11" || id === "b12" ? [0.6, 0] : [-0.6, -0.3]}
          bracoEsquerdo={bracoEsquerdo}
          bracoDireito={bracoDireito}
          inclina={bitFala ? Math.sin(t * 6) * 0.03 : 0.02}
          brilho={bitFala ? 1 + 0.5 * Math.abs(Math.sin(t * 15)) : 1}
        />
      </group>
    </>
  );
};

const TextoTela = ({ b, lt }) => {
  const { fps, height } = useVideoConfig();
  const atraso = b.id === "b13" ? 1.1 : 0;
  const pop = b.id === "b01" ? 1 : spring({ frame: (lt - atraso) * fps, fps, config: { damping: 11, stiffness: 180 } });
  const longo = b.tela.length > 22;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: height * (MONITOR[b.id] ? 0.1 : 0.13), pointerEvents: "none" }}>
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: longo ? 66 : 100,
          lineHeight: 1.05,
          maxWidth: "88%",
          textAlign: "center",
          color: "#fff",
          textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.6)",
          transform: `scale(${pop})`,
        }}
      >
        {b.tela}
      </div>
    </AbsoluteFill>
  );
};

const Legenda = ({ t, b }) => {
  const f = falaEm(t);
  if (!f || norm(f.texto) === norm(b.tela)) return null;
  const dentro = Math.min(1, (t - f.inicio) / 0.12);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300, pointerEvents: "none" }}>
      <div style={{ fontFamily, textAlign: "center", maxWidth: "86%", opacity: dentro, transform: `translateY(${(1 - dentro) * 12}px)` }}>
        <div
          style={{
            display: "inline-block",
            background: COR_FALA[f.quem],
            color: "#fff",
            fontWeight: 800,
            fontSize: 34,
            padding: "4px 18px",
            borderRadius: 14,
            marginBottom: 10,
          }}
        >
          {NOME[f.quem]}
        </div>
        <div style={{ display: "inline-block", background: "rgba(10,8,30,0.55)", borderRadius: 22, padding: "8px 24px", color: "#fff", fontWeight: 800, fontSize: 56, lineHeight: 1.15, textShadow: "0 4px 0 rgba(0,0,0,0.7), 0 0 18px rgba(0,0,0,0.7)" }}>
          {f.texto}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Trilhas = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio
        src={staticFile("bitresolve/music/ep01.mp3")}
        volume={(f) => volumeMusica(f / fps)}
      />
      {timeline.batidas.map((b) => (
        <Sequence key={b.id} from={Math.round(b.inicio * fps)} durationInFrames={Math.round(1.5 * fps)}>
          <Audio src={staticFile(`sfx/${b.som}.mp3`)} volume={0.35} />
        </Sequence>
      ))}
      {todasFalas.map((f) => (
        <Sequence key={f.arquivo} from={Math.round(f.inicio * fps)}>
          <Audio src={staticFile(f.arquivo)} volume={f.quem === "arnaldo" ? 0.85 : 1} />
        </Sequence>
      ))}
    </>
  );
};

export const BitResolveEp01 = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const tReal = frame / fps;
  const cauda = tReal >= timeline.duracao - CAUDA_LOOP;
  const t = cauda ? 0 : tReal;
  const b = achaBatida(t);
  const lt = t - b.inicio;
  const p = Math.min(1, lt / Math.max(0.1, b.fim - b.inicio));
  const modo = MONITOR[b.id];
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0f2a", fontFamily }}>
      {modo ? (
        <AbsoluteFill style={{ transform: `scale(${escalaMonitor(b, t)})` }}>
          <Monitor2D modo={modo} t={lt * fps} />
        </AbsoluteFill>
      ) : (
        <ThreeCanvas width={width} height={height}>
          <Cena3D t={t} b={b} lt={lt} p={p} />
        </ThreeCanvas>
      )}
      <TextoTela b={b} lt={lt} />
      {cauda ? null : <Legenda t={t} b={b} />}
      <Trilhas />
    </AbsoluteFill>
  );
};
