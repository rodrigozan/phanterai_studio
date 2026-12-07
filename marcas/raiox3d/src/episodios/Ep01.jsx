// Raio-X 3D · EP01 "E se o cabo do elevador arrebentar?" (piloto do nicho "como funciona" em 3D)
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep01/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Poco, POCO } from "../cenarios/Poco";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP01_FPS = 30;
export const RAIOX_EP01_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP01_FPS);

const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

// ---- física da queda (câmera lenta) ----
const Y0 = 7.2;
const QUEDA = 5.0;
const T_UM_CABO = 0.2; // b01: um cabo arrebenta
const T_TODOS = B.b04.falas[0].fim - 0.15; // "...todos arrebentem"
const T_TRAVA = B.b05.fim - 0.7; // limitador trava
const T_PARA = B.b06.inicio + 1.6; // cunhas param a cabine
const T1 = T_TRAVA - T_TODOS;
const T2 = T_PARA - T_TRAVA;
const ACEL = (2 * QUEDA) / (T1 * (T1 + T2));
const V1 = ACEL * T1;
const descida = (t) => {
  if (t < T_TODOS) return t >= T_UM_CABO ? 0.06 * Math.min(1, (t - T_UM_CABO) / 0.08) : 0;
  if (t < T_TRAVA) return 0.06 + 0.5 * ACEL * (t - T_TODOS) ** 2;
  if (t < T_PARA) {
    const u = t - T_TRAVA;
    return 0.06 + 0.5 * ACEL * T1 * T1 + V1 * u - (0.5 * V1 * u * u) / T2;
  }
  return 0.06 + QUEDA;
};
const velocidade = (t) => (t < T_TODOS ? 0 : t < T_TRAVA ? ACEL * (t - T_TODOS) : t < T_PARA ? V1 * (1 - (t - T_TRAVA) / T2) : 0);
const yCabine = (t) => Y0 - descida(t);
// cabo andando parado = polias girando com a cabine; a máquina gira até os cabos arrebentarem
const angGov = (t) => descida(t) / POCO.govR + (t < T_TODOS ? t * 0.15 : 0);

const camEm = (t, b) => {
  const y = yCabine(t);
  const lt = t - b.inicio;
  switch (b.id) {
    case "b01":
      return { p: [1.5, y + 2.4, 5.6], a: [0, y + 2.4, 0], fov: 56 };
    case "b02": {
      const k = interpolate(lt, [0, 1.6], [0, 1], clamp);
      const e = 1 - (1 - k) ** 3;
      return { p: [1.5 + 2.5 * e, y + 2.4 + 0.6 * e, 5.6 + 9 * e], a: [0, y + 2.4 - 0.4 * e, 0], fov: 56 - 6 * e };
    }
    case "b03":
      return { p: [2.2, y + 4.2, 5.4], a: [0, y + 4.4, 0], fov: 54 };
    case "b04":
      return lt < 2.4 ? { p: [3.6, y + 4.0, 11.5], a: [0, y + 4.2, 0], fov: 52 } : { p: [0.2, y + 1.8, 3.9], a: [0, y + 1.7, 0], fov: 48 };
    case "b05":
      return lt < 2.6
        ? { p: [2.9, POCO.govY - 0.3, 3.4], a: [POCO.govX + 0.3, POCO.govY, POCO.govZ], fov: 42 }
        : { p: [3.4, y + 2.0, 7.5], a: [0.4, y + 2.0, 0], fov: 50 };
    case "b06":
      return lt < 2.6 ? { p: [1.62, y - 0.7, 2.3], a: [POCO.trilhoX, y + 0.1, 0], fov: 52 } : { p: [3.2, y + 1.6, 7.0], a: [0.3, y + 1.2, 0], fov: 50 };
    case "b07":
      return { p: [2.6, POCO.fundo + 2.2, 5.2], a: [0, POCO.fundo + 1.0, 0], fov: 50 };
    case "b08":
      return t < B.b08.falas[1].inicio ? { p: [0.1, y + 2.25, 4.0], a: [0, y + 2.1, 0], fov: 46 } : { p: [2.8, y + 2.2, 8.2], a: [0, y + 1.8, 0], fov: 50 };
    default:
      return { p: [0.1, y + 2.0, 4.6], a: [0, y + 1.75, 0], fov: 46 };
  }
};

// soco de zoom a cada fala e "passo" a cada 1 s para manter o ritmo de corte
const ritmo = (t, b) => {
  let desde = t - b.inicio;
  for (const f of b.falas) if (t >= f.inicio) desde = t - f.inicio;
  const soco = 1 - 0.1 * Math.max(0, 1 - desde / 0.22);
  const passo = Math.floor(desde / 1.1) % 2 === 1 ? 0.93 : 1;
  return soco * passo;
};

const Cena = ({ t }) => {
  const b = achaBatida(t);
  const lt = t - b.inicio;
  const y = yCabine(t);
  const cam = camEm(t, b);
  const caindo = t >= T_TODOS && t < T_PARA;
  const tremor = (t >= T_UM_CABO && t < T_UM_CABO + 0.5) || (t >= T_PARA - 0.9 && t < T_PARA + 0.2) ? Math.sin(t * 70) * 0.05 : caindo ? Math.sin(t * 40) * 0.015 : 0;
  const daviFala = falaEm(t)?.quem === "davi";
  const boca = daviFala ? (0.35 + 0.6 * Math.abs(Math.sin(t * 17))) * (b.id === "b01" ? 1.3 : 1) : 0.12;

  const rompidos = [t >= T_UM_CABO ? T_UM_CABO : null, ...[1, 2, 3, 4].map((i) => (t >= T_TODOS + i * 0.07 ? T_TODOS + i * 0.07 : null))];
  const trava = interpolate(t, [T_TRAVA - 0.15, T_TRAVA + 0.1], [0, 1], clamp);
  const cunhas = interpolate(t, [T_TRAVA, T_TRAVA + 0.3], [0, 1], clamp);
  const faiscas = t >= T_TRAVA && t < T_PARA + 0.15 ? 1 : 0;
  const raiox = b.id === "b01" ? 0 : b.id === "b02" ? interpolate(lt, [0.2, 1.0], [0, 1], clamp) : 1;
  const destaque = { b03: "cabos", b05: "gov", b06: "cunhas", b07: "amortecedor" }[b.id] || null;
  const luz = t >= T_UM_CABO && t < T_UM_CABO + 0.6 ? (Math.floor(t * 20) % 2 ? 1 : 0.2) : caindo && Math.floor(t * 9) % 5 === 0 ? 0.4 : 1;

  let expr = { sobrancelha: 1, olhar: [0, 0.6], arregalado: 1.4, bracos: 1, cruzado: 0, inclina: 0 };
  if (b.id === "b02" || b.id === "b03") expr = { sobrancelha: 0.7, olhar: [0, 0.9], arregalado: 1.2, bracos: interpolate(lt, [0, 0.8], [1, 0.25], clamp), cruzado: 0, inclina: 0 };
  if (b.id === "b04" && t < T_TODOS) expr = { sobrancelha: 0.5, olhar: [0.4, 0.2], arregalado: 1.1, bracos: 0.1, cruzado: 0, inclina: -0.05 };
  if (b.id === "b07") expr = { sobrancelha: 0.6, olhar: [0, -0.8], arregalado: 1.2, bracos: 0.3, cruzado: 0, inclina: 0.05 };
  if (b.id === "b08") expr = { sobrancelha: 0.3, olhar: [0.3, 0.3], arregalado: 1.05, bracos: 0.15, cruzado: 0, inclina: -0.08 };
  if (b.id === "b09") expr = { sobrancelha: 0.15, olhar: [0, 0], arregalado: 0.95, bracos: 0, cruzado: interpolate(lt, [0, 0.4], [0, 1], clamp), inclina: 0.06 };
  // flutua um pouco na queda (quase sem peso) e cai de volta quando o freio pega
  const flutua = caindo ? Math.min(0.22, (t - T_TODOS) * 0.4) * (t < T_TRAVA ? 1 : interpolate(t, [T_TRAVA, T_TRAVA + 0.25], [1, 0], clamp)) : 0;

  const fov = cam.fov * ritmo(t, b);
  return (
    <>
      <Camera posicao={[cam.p[0] + tremor, cam.p[1] + tremor * 0.6, cam.p[2]]} alvo={cam.a} fov={fov} />
      <color attach="background" args={["#0b1024"]} />
      <fog attach="fog" args={["#0b1024", 14, 34]} />
      <ambientLight intensity={0.6} color="#9fb4ff" />
      <hemisphereLight args={["#8fb2ff", "#151a33", 0.7]} />
      <directionalLight position={[4, 12, 8]} intensity={2.2} color="#ffe2c4" />
      <directionalLight position={[-5, 6, 4]} intensity={1.0} color="#7dd3fc" />
      <pointLight position={[1.5, POCO.govY + 0.8, 1.8]} intensity={4} distance={5} color="#fff3d6" />
      <pointLight position={[1.5, POCO.fundo + 2, 2]} intensity={4} distance={5} color="#bae6fd" />
      {faiscas ? <pointLight position={[POCO.trilhoX, y + 0.4, 0.4]} intensity={8} distance={3} color="#fb923c" /> : null}
      <Poco
        yCabine={y}
        rompidos={rompidos}
        angMaquina={t < T_TODOS ? t * 0.15 : T_TODOS * 0.15}
        angGov={-angGov(t)}
        trava={trava}
        cunhas={cunhas}
        faiscas={faiscas}
        destaque={destaque}
        raiox={raiox}
        luz={luz}
        t={t}
      >
        <group position={[0, 0.08 + flutua, 0.1]} scale={0.82} rotation={[0, b.id === "b04" && t >= T_TODOS ? -0.15 : 0, 0]}>
          <DaviEmPe
            boca={boca}
            sobrancelha={expr.sobrancelha}
            olhar={expr.olhar}
            arregalado={expr.arregalado}
            bracos={expr.bracos}
            cruzado={expr.cruzado}
            inclinaCabeca={expr.inclina}
          />
        </group>
      </Poco>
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
        <div
          style={{
            fontFamily,
            fontWeight: 800,
            fontSize: resto.length > 18 ? 70 : 96,
            lineHeight: 1.05,
            textAlign: n ? "left" : "center",
            color: "#fff",
            textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.7)",
          }}
        >
          {resto}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SeloCameraLenta = ({ t }) => {
  if (t < T_TODOS + 0.3 || t >= T_PARA) return null;
  const pisca = Math.floor(t * 2) % 2 === 0 ? 1 : 0.55;
  return (
    <AbsoluteFill style={{ alignItems: "flex-end", paddingTop: 470, paddingRight: 50, pointerEvents: "none" }}>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 38, color: "#fff", background: `rgba(220,38,38,${0.85 * pisca})`, borderRadius: 14, padding: "6px 18px" }}>
        ● CÂMERA LENTA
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
        {davi ? (
          <div style={{ display: "inline-block", background: "#0f5f68", color: "#fff", fontWeight: 800, fontSize: 34, padding: "4px 18px", borderRadius: 14, marginBottom: 10 }}>Davi</div>
        ) : null}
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

const VIRADA = T_PARA; // silêncio curto quando o freio pega
const volumeMusica = (t) => {
  if (t >= VIRADA - 0.05 && t < VIRADA + 0.35) return 0;
  const perto = todasFalas.some((f) => t >= f.inicio - 0.08 && t < f.fim + 0.2);
  return perto ? 0.28 : 0.7;
};

const Trilhas = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep01.mp3")} volume={(f) => volumeMusica(f / fps)} />
      {timeline.batidas.map((b) => (
        <Sequence key={b.id} from={Math.round(b.inicio * fps)} durationInFrames={Math.round(1.5 * fps)}>
          <Audio src={staticFile(`sfx/${b.som}.mp3`)} volume={0.35} />
        </Sequence>
      ))}
      {[T_UM_CABO, T_TODOS, T_TRAVA, T_PARA - 0.9].map((s, i) => (
        <Sequence key={`x${i}`} from={Math.round(s * fps)} durationInFrames={Math.round(1.2 * fps)}>
          <Audio src={staticFile(i === 2 ? "sfx/coin.mp3" : "sfx/error.mp3")} volume={0.45} />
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

export const RaioXEp01 = () => {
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
      <SeloCameraLenta t={t} />
      <Legenda t={t} />
      <Trilhas />
    </AbsoluteFill>
  );
};
