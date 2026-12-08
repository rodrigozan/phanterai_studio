// Raio-X 3D · EP02 "Como o trânsito para sem ter acidente?" (engarrafamento fantasma)
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep02/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Carro, COR_DAVI, Estrada, PistaAnel, corCarro } from "../cenarios/Estrada";
import { ANEL_N, ANEL_R, CALMO, DAVI, V0, carro, criaAnel, indices, onda } from "../transito";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP02_FPS = 30;
export const RAIOX_EP02_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP02_FPS);

const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = (k) => 1 - (1 - k) ** 3;
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// ---- tempo de vídeo -> tempo da simulação da estrada ----
const T_DAVI_PARA = B.b06.falas[1].inicio; // a onda chega no Davi junto com "Em mim?!"
const T_REW = B.b02.falas[0].fim + 0.02; // começo do "rebobinar"
const T_REW_FIM = T_REW + 0.7;
const CHAVES = [
  [0, 10.75],
  [B.b02.inicio, 10.75 + B.b02.inicio],
  [T_REW, 14.4],
  [T_REW_FIM, 0],
  [T_REW_FIM + 0.8, 1.0], // o carro 0 freia
  [B.b04.inicio, 2.3],
  [B.b05.inicio, 5.4],
  [B.b06.inicio, 7.5],
  [T_DAVI_PARA, 12.05],
  [B.b07.inicio, 12.9],
  [B.b09.inicio, 15.5],
  [B.b09.fim, 15.5 + (B.b09.fim - B.b09.inicio)],
];
const simEm = (t) => {
  for (let k = 0; k < CHAVES.length - 1; k++) {
    const [a, sa] = CHAVES[k];
    const [b, sb] = CHAVES[k + 1];
    if (t < b) return sa + ((sb - sa) * (t - a)) / (b - a);
  }
  return CHAVES[CHAVES.length - 1][1];
};
const naEstrada = (t) => t < B.b07.inicio || t >= B.b09.inicio;
const camLenta = (t) => t >= B.b04.inicio && t < B.b06.inicio;
const rebobinando = (t) => t >= T_REW && t < T_REW_FIM;

// ---- anel (Sugiyama 2008 / Stern 2018): tempo do anel = vídeo - início do b07 ----
const T_ANEL0 = B.b07.inicio;
const F7 = B.b07.falas[0];
const F8 = B.b08.falas[0];
const T_CALMO = F8.inicio + 0.62 * (F8.fim - F8.inicio); // "um só carro assim"
const ANEL = criaAnel({
  nasce: [F7.inicio + 0.45 * (F7.fim - F7.inicio) - T_ANEL0, F7.inicio + 0.82 * (F7.fim - F7.inicio) - T_ANEL0],
  some: [T_CALMO + 0.3 - T_ANEL0, T_CALMO + 3.2 - T_ANEL0],
});
const posAnel = (ang, r = ANEL_R) => [r * Math.cos(ang), 0, -r * Math.sin(ang)];

const zCarro = (i, s) => -carro(i, s).x;
const cabecaDavi = (s) => [-0.42, 1.52, zCarro(DAVI, s) + 0.45];

const camEm = (t, b) => {
  const s = simEm(t);
  const lt = t - b.inicio;
  const zD = zCarro(DAVI, s);
  const head = cabecaDavi(s);
  const rosto = (dx = 0) => ({ p: [-1.7 + dx + 0.25 * Math.sin(t * 0.9), 2.0, zD - 2.9], a: head, fov: 44 });
  switch (b.id) {
    case "b01":
      if (t < 0.95) return { p: [1.5, 3.0, zD + 9.5 - 2.2 * t], a: [0, 1.3, zD - 10], fov: 50 };
      return { p: [-3.5 + 0.4 * (t - 0.95), 1.95, zD - 2.4 - 0.3 * (t - 0.95)], a: head, fov: 40 };
    case "b02": {
      const k = ease(interpolate(lt, [0, 2.2], [0, 1], clamp));
      const de = { p: [-3.1, 1.95, zD - 2.7] };
      return { p: lerp(de.p, [10 + 2 * lt, 40, zD + 16], k), a: lerp(head, [0, 0, zD - 34], k), fov: 44 + 6 * k };
    }
    case "b03": {
      const z0 = zCarro(0, s);
      if (t < T_REW_FIM) return { p: [12 + 2 * (t - B.b03.inicio), 40, zCarro(DAVI, 14) + 14], a: [0, 0, zCarro(DAVI, 14) - 36], fov: 50 };
      if (t < T_REW_FIM + 1.1) return { p: [6 - 1.5 * (t - T_REW_FIM), 13, z0 + 17], a: [0, 0.8, z0 - 3], fov: 46 };
      return { p: [4.3, 1.5, z0 + 3.8 - 0.8 * (t - T_REW_FIM - 1.1)], a: [0, 0.6, z0 + 1.3], fov: 50 };
    }
    case "b04": {
      const z1 = zCarro(1, s);
      const z2 = zCarro(2, s);
      if (lt < 2.1) return { p: [4.6, 1.7 + 0.2 * lt, z1 + 4.2], a: [0, 0.7, z1 + 1.2], fov: 50 };
      if (lt < 4.2) return { p: [-4.3 + 0.3 * (lt - 2.1), 2.2, z2 - 5.2], a: [0, 1.0, z2], fov: 48 };
      const zm = (zCarro(0, s) + zCarro(4, s)) / 2;
      const u = lt - 4.2;
      return { p: [8, 22 + 4 * u, zm + 16 + 3 * u], a: [0, 0, zm - 2], fov: 48 };
    }
    case "b05": {
      const z4 = zCarro(4, s);
      if (lt < 1.85) return { p: [3.9, 2.0, z4 + 4.6 - 0.5 * lt], a: [0, 1.0, z4 + 0.4], fov: 48 };
      const o = onda(s);
      const zb = o ? -(o.de + o.ate) / 2 : z4;
      const u = lt - 1.85;
      return { p: [8 - u, 30 + 3 * u, zb + 20], a: [0, 0, zb - 4], fov: 48 };
    }
    case "b06": {
      if (t < T_DAVI_PARA - 0.75) {
        const o = onda(s);
        const zb = o ? -(o.de + o.ate) / 2 : zD;
        const u = lt;
        return { p: [3 + 0.5 * u, 50 - 2 * u, zb + 15], a: [0, 0, zb - 7], fov: 50 };
      }
      return rosto(-0.2 * (t - T_DAVI_PARA));
    }
    case "b07":
    case "b08": {
      const ta = t - T_ANEL0;
      if (b.id === "b07" && lt < 3.4) {
        return { p: [14 + 3 * lt, 64 - 2 * lt, 100 - 5 * lt], a: [0, 0, -8], fov: 48 };
      }
      if (b.id === "b07" && lt < 6.3) {
        const c = ANEL.carro(2, ta);
        const p = posAnel(c.ang, ANEL_R + 14);
        const alvo = posAnel(c.ang + 0.35);
        return { p: [p[0], 9, p[2]], a: [alvo[0], 0.5, alvo[2]], fov: 52 };
      }
      if (b.id === "b07") {
        const ca = ANEL.centroOnda(ta);
        const p = posAnel(ca - 0.2, ANEL_R + 42);
        const alvo = posAnel(ca, ANEL_R * 0.55);
        return { p: [p[0], 58 - 2 * (lt - 6.3), p[2]], a: alvo, fov: 50 };
      }
      if (t < T_CALMO - 0.6) {
        const ca = ANEL.centroOnda(ta);
        const p = posAnel(ca + 0.5 + 0.06 * lt, ANEL_R + 40);
        return { p: [p[0], 48, p[2]], a: posAnel(ca, ANEL_R * 0.5), fov: 50 };
      }
      if (t < T_CALMO + 2.4) {
        const c = ANEL.carro(CALMO, ta);
        const p = posAnel(c.ang - 0.18, ANEL_R + 9);
        const alvo = posAnel(c.ang + 0.08);
        return { p: [p[0], 7, p[2]], a: [alvo[0], 0.6, alvo[2]], fov: 50 };
      }
      const u = t - T_CALMO - 2.4;
      return { p: [12, 120 + 6 * u, 70 + 4 * u], a: [0, 0, -4], fov: 50 };
    }
    default: {
      // b09: de volta à estrada, andando
      if (t < B.b09.falas[1].inicio - 0.1) return rosto(0.25 * lt);
      if (t < B.b09.falas[2].inicio - 0.05) {
        const u = t - B.b09.falas[1].inicio;
        return { p: [2.2, 7 + 1.2 * u, zD + 12], a: [0, 0, zD - 70], fov: 46 };
      }
      return rosto(-0.4 + 0.3 * (t - B.b09.falas[2].inicio));
    }
  }
};

// soco de zoom a cada fala e "passo" a cada 1,1 s (mantém o ritmo de corte)
const ritmo = (t, b) => {
  let desde = t - b.inicio;
  for (const f of b.falas) if (t >= f.inicio) desde = t - f.inicio;
  const soco = 1 - 0.1 * Math.max(0, 1 - desde / 0.22);
  const passo = Math.floor(desde / 1.1) % 2 === 1 ? 0.94 : 1;
  return soco * passo;
};

const exprDavi = (t, b) => {
  const lt = t - b.inicio;
  const f = falaEm(t);
  const fala = f?.quem === "davi";
  const boca = fala ? 0.3 + 0.55 * Math.abs(Math.sin(t * 15)) : 0.12;
  if (b.id === "b01") return { boca, sobrancelha: 0.85, olhar: [0, 0.1], arregalado: interpolate(t, [0.15, 0.5], [1.05, 1.35], clamp), bracos: 0.2 };
  if (b.id === "b06") return { boca: fala ? boca : 0.5, sobrancelha: 1, olhar: [0, 0], arregalado: 1.5, bracos: 0.6 };
  if (b.id === "b09") {
    if (t >= B.b09.falas[2].inicio - 0.1) return { boca, sobrancelha: 0.05, olhar: [0.5, 0.1], arregalado: 0.85, bracos: 0, inclinaCabeca: 0.08 };
    return { boca, sobrancelha: 0.55, olhar: [0, 0.2], arregalado: 1.1, bracos: 0.1, inclinaCabeca: -0.05 * Math.min(1, lt) };
  }
  return { boca, sobrancelha: 0.4, olhar: [0, 0.2], arregalado: 1.1, bracos: 0 };
};

const CenaEstrada = ({ t, b }) => {
  const s = simEm(t);
  const raiox = b.id === "b01" ? 0 : b.id === "b02" ? interpolate(t - b.inicio, [0.3, 1.2], [0, 1], clamp) : 1;
  const o = onda(s);
  const davi = exprDavi(t, b);
  const tremor = t > 0.15 && t < 0.6 ? Math.sin(t * 60) * 0.04 : 0;
  return (
    <>
      <Estrada raiox={raiox} onda={o} t={t} />
      {indices().map((i) => {
        const c = carro(i, s);
        const ehDavi = i === DAVI;
        const freio = c.freando ? Math.min(1, 0.4 + 0.8 * (1 - c.v / V0)) : 0;
        const lider = i === 0 && b.id === "b03" && t >= T_REW_FIM;
        const foco = (b.id === "b04" && i === (t - b.inicio < 2.1 ? 1 : 2)) || (b.id === "b05" && i === 4);
        return (
          <group key={i} position={[0, ehDavi ? tremor : 0, -c.x]}>
            <Carro
              cor={ehDavi ? COR_DAVI : corCarro(i)}
              raiox={ehDavi && raiox > 0 ? Math.min(raiox, 0.75) : raiox}
              freio={freio}
              rodas={c.x / 0.4}
              vel={c.v / V0}
              davi={ehDavi ? davi : null}
              motorista={i + 3}
              destaque={lider || foco ? "#facc15" : ehDavi && raiox > 0.5 ? COR_DAVI : null}
            />
          </group>
        );
      })}
    </>
  );
};

const CenaAnel = ({ t, b }) => {
  const ta = t - T_ANEL0;
  const amp = ANEL.amp(ta);
  const calmo = t >= T_CALMO - 0.4;
  return (
    <>
      <PistaAnel raio={ANEL_R} onda={amp} centro={ANEL.centroOnda(ta)} t={t} />
      {Array.from({ length: ANEL_N }, (_, i) => {
        const c = ANEL.carro(i, ta);
        const ehCalmo = calmo && i === CALMO;
        const v1 = ANEL.carro(i, ta + 0.05).v;
        const freio = v1 < c.v - 0.003 || c.v < 0.5 ? Math.min(1, 0.4 + (1 - c.v)) : 0;
        return (
          <group key={i} position={posAnel(c.ang)} rotation={[0, c.ang, 0]}>
            <Carro
              escala={0.75}
              cor={ehCalmo ? "#22c55e" : corCarro(i)}
              raiox={ehCalmo ? 0.35 : 0.8}
              freio={freio}
              rodas={(c.ang * ANEL_R) / 0.3}
              vel={Math.min(1, c.v)}
              motorista={i}
              barra={false}
              destaque={ehCalmo ? "#22c55e" : null}
            />
            {ehCalmo ? (
              <mesh position={[0, 0.05, -6.5]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[3.4, 7]} />
                <meshBasicMaterial color="#22c55e" transparent opacity={0.35} toneMapped={false} depthWrite={false} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </>
  );
};

const Cena = ({ t }) => {
  const b = achaBatida(t);
  const cam = camEm(t, b);
  const fov = cam.fov * ritmo(t, b);
  return (
    <>
      <Camera posicao={cam.p} alvo={cam.a} fov={fov} />
      <color attach="background" args={["#0b1024"]} />
      <fog attach="fog" args={["#0b1024", 70, 260]} />
      <ambientLight intensity={0.7} color="#9fb4ff" />
      <hemisphereLight args={["#8fb2ff", "#151a33", 0.8]} />
      <directionalLight position={[20, 40, 20]} intensity={2.2} color="#ffe2c4" />
      <directionalLight position={[-20, 20, -10]} intensity={0.9} color="#7dd3fc" />
      {naEstrada(t) ? <CenaEstrada t={t} b={b} /> : <CenaAnel t={t} b={b} />}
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

const Selo = ({ texto, cor, pisca = true, t }) => {
  const a = pisca && Math.floor(t * 2) % 2 ? 0.55 : 1;
  return (
    <AbsoluteFill style={{ alignItems: "flex-end", paddingTop: 470, paddingRight: 50, pointerEvents: "none" }}>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 38, color: "#fff", background: cor.replace("A", String(0.85 * a)), borderRadius: 14, padding: "6px 18px" }}>{texto}</div>
    </AbsoluteFill>
  );
};

const Rebobina = ({ t }) => {
  if (!rebobinando(t)) return null;
  const k = (t - T_REW) / (T_REW_FIM - T_REW);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(56,189,248,${0.18 * Math.sin(Math.PI * k)})` }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 2px, transparent 2px 9px)", transform: `translateY(${(t * 900) % 9}px)` }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily, fontWeight: 800, fontSize: 150, color: "#fff", textShadow: "0 0 30px rgba(56,189,248,0.9)" }}>◀◀</div>
      </AbsoluteFill>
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
  if (t >= T_DAVI_PARA - 0.2 && t < T_DAVI_PARA + 0.15) return 0; // silêncio curto antes do "Em mim?!"
  const perto = todasFalas.some((f) => t >= f.inicio - 0.08 && t < f.fim + 0.2);
  return perto ? 0.28 : 0.7;
};

const Trilhas = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep02.mp3")} volume={(f) => volumeMusica(f / fps)} />
      {timeline.batidas.map((b) => (
        <Sequence key={b.id} from={Math.round(b.inicio * fps)} durationInFrames={Math.round(1.5 * fps)}>
          <Audio src={staticFile(`sfx/${b.som}.mp3`)} volume={0.35} />
        </Sequence>
      ))}
      <Sequence from={Math.round(T_REW * fps)} durationInFrames={Math.round(1.2 * fps)}>
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.5} />
      </Sequence>
      {todasFalas.map((f) => (
        <Sequence key={f.arquivo} from={Math.round(f.inicio * fps)}>
          <Audio src={staticFile(f.arquivo)} />
        </Sequence>
      ))}
    </>
  );
};

export const RaioXEp02 = () => {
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
      {camLenta(t) ? <Selo t={t} texto="● CÂMERA LENTA" cor="rgba(220,38,38,A)" /> : null}
      {rebobinando(t) ? <Selo t={t} pisca={false} texto="◀◀ VOLTANDO NO TEMPO" cor="rgba(14,116,144,A)" /> : null}
      <Rebobina t={t} />
      <Legenda t={t} />
      <Trilhas />
    </AbsoluteFill>
  );
};
