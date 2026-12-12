// Raio-X 3D · EP09 "E quando um container cai do navio? O que acontece?"
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep09/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Barco, CD, CE, CF, COR_HEROI, CT, CX, CargaD, Chuva, Container, CorteB, FundoC, Mar, Navio, NavioLonge, OndasRadio, Pacote, Pato, PraiaE, Splash, TravaT, onda, rampa } from "../cenarios/Container";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP09_FPS = 30;
export const RAIOX_EP09_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP09_FPS);

const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const lin = (t, a, b, de = 0, ate = 1) => interpolate(t, [a, b], [de, ate], clamp);
const ease = (k) => 1 - (1 - k) ** 3;
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const em = (fala, trecho) => {
  const i = fala.texto.indexOf(trecho);
  if (i < 0) throw new Error(`trecho não achado: ${trecho}`);
  return fala.inicio + (i / fala.texto.length) * (fala.fim - fala.inicio);
};

// ---- instantes dos eventos (pausas medidas no áudio + posição do trecho na fala) ----
const F2 = B.b02.falas[0];
const F3 = B.b03.falas[0];
const F4 = B.b04.falas[1];
const F5 = B.b05.falas[0];
const F6 = B.b06.falas[0];
const F7 = B.b07.falas[0];
const T_GRAUS = em(F2, "trinta e seis");
const T_TRAVAS = 7.92; // "As travas cederam"
const T_QUEBRA = 8.85;
const T_CAEM = 9.36; // volta para o navio: "e cento e nove caíram"
const T_AFUNDAM = B.b03.inicio + 0.1;
const T_AR = 14.1; // "Com ar dentro"
const T_DIAS = em(F3, "por dias");
const T_CAPITAO = F4.inicio - 0.05; // "Perigo! O capitão..."
const T_RADIO = 20.8;
const T_DESCE = em(F5, "ele desce") - 0.1;
const T_7ANOS = 29.9;
const T_VIRA = 31.0;
const T_SOLTA = em(F7, "soltou") - 0.15;
const T_ALASCA = 38.1; // "Dez meses depois"
const T_NADAR = 42.5;

const GRAUS36 = (36 * Math.PI) / 180;
const palcoEm = (t) => {
  if (t < B.b02.inicio) return "A";
  if (t < B.b03.inicio) return t >= T_TRAVAS && t < T_CAEM ? "T" : "A";
  if (t < B.b04.inicio) return "B";
  if (t < B.b05.inicio) return "A";
  if (t < B.b06.inicio) return "B";
  if (t < B.b07.inicio) return "C";
  if (t < B.b08.inicio) return t < T_ALASCA ? "D" : "E";
  return "A";
};

// ---- palco A ----
const amp = (t) => (t < B.b03.inicio ? 1 : 0.45);
const BARCO = [1.9, 0, 3.2];
const barcoEm = (t) => {
  const a = amp(t);
  return { y: onda(BARCO[0], BARCO[2], t, a) - 0.05, rot: [0.05 * a * Math.sin(t * 1.6), -0.15, 0.08 * a * Math.sin(t * 1.9 + 1)] };
};
const anguloNavio = (t) => {
  if (t < B.b02.inicio) return -0.5 - 0.06 * Math.sin(t * 2);
  if (t < B.b03.inicio) {
    const vai = rampa(t, B.b02.inicio + 0.7, B.b02.inicio + 2.0) * 0.35 - rampa(t, B.b02.inicio + 1.8, T_GRAUS + 0.9) * (GRAUS36 + 0.35);
    return vai + 0.02 * Math.sin(t * 5) * rampa(t, T_CAEM, T_CAEM + 0.2);
  }
  return 0.05 * Math.sin(t * 1.4);
};
// quem se solta: no gancho, só o container do pacote; na batida 2, uma leva
const soltosEm = (t) => (c, r, b) => {
  if (t < B.b02.inicio) return c === 4 && r === 3 && b === 0 ? { t0: -0.12, ang0: -0.5, cor: COR_HEROI, vel: 1.3 } : null;
  if (t < T_CAEM) return null;
  if (r < 2 && !(r === 1 && c > 2)) return null;
  const ordem = 4 - c + (3 - r) * 1.6 + b * 0.8;
  return { t0: T_CAEM + 0.02 + ordem * 0.2, ang0: -GRAUS36 };
};

// ---- palco B ----
const estadoB = (t) => {
  if (t < B.b05.inicio)
    return {
      y: 0.1,
      giro: 0.1 * Math.sin(t * 1.7),
      raiox: rampa(t, T_AR - 0.1, T_AR + 0.4),
      nivel: lin(t, T_DIAS, B.b03.fim, 0.08, 0.2),
      ar: rampa(t, T_AR, T_AR + 0.5) * (0.8 + 0.3 * Math.sin(t * 6)),
      entra: 0,
      outros: T_AFUNDAM,
      dia: t < T_DIAS ? 0.35 : 0.5 - 0.5 * Math.cos((t - T_DIAS) * 5.2),
    };
  const desce = lin(t, T_DESCE, B.b05.fim);
  return {
    y: 0.02 - 0.45 * rampa(t, B.b05.inicio, T_DESCE) - 4.4 * desce ** 1.7,
    giro: 0.06 * Math.sin(t * 1.7) - 0.28 * rampa(t, B.b05.inicio + 0.3, B.b05.fim),
    raiox: 1,
    nivel: lin(t, B.b05.inicio, T_DESCE + 0.3, 0.2, 0.92),
    ar: 0.8,
    entra: rampa(t, B.b05.inicio, B.b05.inicio + 0.25),
    outros: null,
    dia: 0.6,
  };
};

const somar = (a, d) => a.map((v, i) => v + d[i]);
const camEm = (t, b) => {
  const lt = t - b.inicio;
  const yb = barcoEm(t).y;
  const cabeca = [BARCO[0], yb + 2.3, BARCO[2]];
  const rosto = (dx = 0, dz = 0) => ({ p: [cabeca[0] + 0.25 + dx, cabeca[1] + 0.25, BARCO[2] + 3.6 + dz], a: somar(cabeca, [0, -0.1, 0]), fov: 42 });
  switch (b.id) {
    case "b01": {
      if (t < 1.3) return { p: [2.3, 2.5, 11.4 - 0.4 * t], a: [2.5, 2.7, -3], fov: 47 };
      return rosto(0.12 * (t - 1.3), -0.1);
    }
    case "b02": {
      if (palcoEm(t) === "T") {
        const k = t - T_TRAVAS;
        const sacode = t > T_QUEBRA ? 0.06 * Math.exp(-(t - T_QUEBRA) * 6) * Math.sin(t * 70) : 0;
        return { p: [CT + 1.2 + sacode, 0.9 + sacode, 9.2 - 0.6 * k], a: [CT + 0.1, 0.1, 0], fov: 38 };
      }
      if (t >= T_CAEM) return { p: [1.6, 3.0, 12.5 - 0.15 * (t - T_CAEM)], a: [1.6, 2.5, -3], fov: 47 };
      const k = ease(lin(lt, 0, 2.4));
      const x = 1.5 * rampa(t, B.b02.inicio + 1.8, T_GRAUS + 0.9);
      return { p: lerp([0.6, 4.0, 15.5], [0.1 + x, 3.6, 12.8 - 0.1 * lt], k), a: lerp([-0.6, 3.6, -3], [-0.9 + x, 3.5, -3], k), fov: 47 };
    }
    case "b03":
      return { p: [CX + 0.5, 0.7, 9.4 - 0.16 * lt], a: [CX, -0.15, 0], fov: 42 };
    case "b04": {
      if (t < T_CAPITAO) return rosto(-0.25, 0.3);
      return { p: [1.4 - 0.12 * (t - T_CAPITAO), 6.4, 17], a: [1.0, 3.6, -5], fov: 48 };
    }
    case "b05": {
      const y = estadoB(t).y;
      return { p: [CX + 1.2, 0.4 + 0.85 * y, 7.6 - 0.1 * lt], a: [CX + 0.15, 0.9 * y + 0.05, 0], fov: 42 };
    }
    case "b06": {
      const k = ease(lin(t, T_7ANOS - 0.2, T_7ANOS + 1));
      const chega = ease(lin(lt, 0, 1.4));
      return { p: lerp([CF + 0.8, 3.8 - 2.0 * chega, 10.4], [CF + 0.35, 1.5, 9.2 - 0.12 * Math.max(0, t - T_7ANOS)], k), a: lerp([CF, 2.0 - 1.4 * chega, 0], [CF, 0.15, 0.4], k), fov: 42 };
    }
    case "b07": {
      if (t < T_ALASCA) {
        const k = ease(lin(t, T_SOLTA, T_SOLTA + 2.2));
        return { p: lerp([CD + 0.8, 2.0, 5.2], [CD + 0.3, 5.0, 9.2], k), a: lerp([CD - 0.9, 0.5, -3], [CD, 0.2, -0.8], k), fov: 44 };
      }
      const u = t - T_ALASCA;
      return { p: [CE + 0.1, 2.9 - 0.06 * u, 7.6 - 0.2 * u], a: [CE + 0.1, 0.55, -2], fov: 48 };
    }
    default: {
      if (t < T_NADAR - 0.15) return rosto(0, 0);
      return { p: [3.1, 2.9, 12.0 - 0.25 * (t - T_NADAR)], a: [3.0, 0.95, 3], fov: 42 };
    }
  }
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
  if (b.id === "b01") return { boca, sobrancelha: 1, olhar: [t < 1.3 ? 0.5 : 0, 0.1], arregalado: lin(t, 0.2, 0.9, 1.1, 1.45), bracos: 0.75 + 0.1 * Math.sin(t * 14), cruzado: 0, inclina: 0.05 * Math.sin(t * 5) };
  if (b.id === "b04") return { boca, sobrancelha: 0.9, olhar: [-0.5, -0.1], arregalado: 1.35, bracos: 0.3, cruzado: 0, inclina: -0.05 };
  return { boca, sobrancelha: 0.5, olhar: t < T_NADAR ? [0, 0] : [0.6, -0.4], arregalado: 1.05, bracos: 0.2 + 0.5 * rampa(t, T_NADAR, T_NADAR + 0.4), cruzado: 0, inclina: 0.08 };
};

const PalcoA = ({ t, b }) => {
  const a = amp(t);
  const d = exprDavi(t, b);
  const bb = barcoEm(t);
  const fim = b.id === "b08";
  const alerta = b.id === "b04" ? rampa(t, T_RADIO, T_RADIO + 0.2) : 0;
  const boia = (x, z) => onda(x, z, t, a);
  const xNado = lin(t, T_NADAR - 0.2, B.b08.fim, 3.3, 3.75);
  const mostraDavi = b.id !== "b02" && !(b.id === "b04" && t >= T_CAPITAO);
  return (
    <>
      <Mar t={t} amp={a} cor={a === 1 ? "#12619c" : "#1676b5"} />
      {t < B.b03.inicio ? <Chuva t={t} /> : null}
      {fim || (b.id === "b04" && t < T_CAPITAO) ? null : (
        <Navio
          t={t}
          ang={anguloNavio(t)}
          raiox={b.id === "b02" ? rampa(t, B.b02.inicio + 0.4, B.b02.inicio + 1.2) * (t < T_CAEM ? 0.75 : 0) : 0}
          soltos={b.id === "b04" ? () => null : soltosEm(t)}
          semTopo={b.id === "b04"}
          radio={alerta}
        />
      )}
      {b.id === "b04" ? (
        <>
          {t < T_CAPITAO ? (
            <group position={[0.55, boia(0.55, 0.6) + 0.15, 0.6]} rotation={[0.12, 0.6, 0.14 + 0.06 * Math.sin(t * 2)]}>
              <Container cor={COR_HEROI} />
            </group>
          ) : (
            <>
              <group position={[3.1, boia(3.1, -1.5) + 0.15, -1.5]} rotation={[0.15, 0.45, 0.14 + 0.07 * Math.sin(t * 2)]}>
                <Container cor={COR_HEROI} />
              </group>
              <group position={[5.4, 0.2, -13]} rotation={[0, 0.25, 0.03 * Math.sin(t * 1.7)]} scale={0.95}>
                <NavioLonge alerta={t > T_RADIO + 0.9 ? 0.5 + 0.5 * Math.sin(t * 12) : 0} />
              </group>
            </>
          )}
          <OndasRadio pos={[-1.2, 9.5, -10.2]} d={t - T_RADIO} />
        </>
      ) : null}
      {mostraDavi ? (
        <group position={[BARCO[0], bb.y, BARCO[2]]} rotation={bb.rot}>
          <Barco />
          <group position={[0, 0.5, -0.1]} rotation={[0, b.id === "b01" && t < 1.3 ? 0.35 : 0.1, 0]} scale={0.82}>
            <DaviEmPe boca={d.boca} sobrancelha={d.sobrancelha} olhar={d.olhar} arregalado={d.arregalado} bracos={d.bracos} cruzado={d.cruzado} inclinaCabeca={d.inclina} />
          </group>
        </group>
      ) : null}
      {fim ? (
        <>
          <group position={[xNado, boia(xNado, 4.4) + 0.3 + 0.06 * Math.sin(t * 9), 4.4]} rotation={[0, 0.2, 0.12 * Math.sin(t * 9)]} scale={0.95}>
            <Pacote />
          </group>
          <Splash pos={[xNado - 0.6, 0.05, 4.2]} d={t < T_NADAR ? -1 : ((t - T_NADAR) * 1.6) % 1.2} tam={0.35} />
          {[[4.7, 1.6, 0.4], [3.5, 0.6, 5.6], [2.6, 6.0, 0.7], [4.2, 6.1, 5.4]].map(([x, z, g], i) => (
            <group key={i} position={[x, boia(x, z) + 0.12, z]} rotation={[0, g, 0.1 * Math.sin(t * 3 + i)]} scale={0.8}>
              <Pato />
            </group>
          ))}
        </>
      ) : null}
    </>
  );
};

const Cena = ({ t }) => {
  const b = achaBatida(t);
  const palco = palcoEm(t);
  const cam = camEm(t, b);
  const claro = palco === "D" || palco === "E" || b.id === "b08" || b.id === "b04";
  const fundo = palco === "C" ? "#06142e" : claro ? "#6db2de" : "#1a2c4d";
  return (
    <>
      <Camera posicao={cam.p} alvo={cam.a} fov={cam.fov * ritmo(t, b)} />
      <color attach="background" args={[fundo]} />
      <fog attach="fog" args={[fundo, palco === "C" ? 9 : 22, palco === "C" ? 24 : 60]} />
      <ambientLight intensity={palco === "C" ? 0.65 : 0.85} color="#b4c6ff" />
      <hemisphereLight args={["#a9c6ff", "#151a33", 0.8]} />
      <directionalLight position={[6, 14, 10]} intensity={palco === "C" ? 1.1 : 2.1} color="#ffe2c4" />
      <directionalLight position={[-6, 6, 4]} intensity={0.9} color="#7dd3fc" />
      {palco === "A" ? <PalcoA t={t} b={b} /> : null}
      {palco === "T" ? <TravaT t={t} cede={lin(t, T_TRAVAS, T_QUEBRA)} quebra={ease(lin(t, T_QUEBRA, T_CAEM))} /> : null}
      {palco === "B" ? <CorteB t={t} s={estadoB(t)} /> : null}
      {palco === "C" ? <FundoC t={t} vida={(i) => (t < T_7ANOS ? 0 : spring({ frame: (t - T_7ANOS - 0.15 - i * 0.27) * 30, fps: 30, config: { damping: 10, stiffness: 170 } }))} robo={t < T_7ANOS + 1.2 ? lin(t, B.b06.inicio + 0.9, B.b06.inicio + 2.4, -4.2, -1.25) - 3 * rampa(t, T_7ANOS, T_7ANOS + 1.2) : null} /> : null}
      {palco === "D" ? <CargaD t={t} d={t - T_SOLTA} /> : null}
      {palco === "E" ? <PraiaE t={t} d={t - T_ALASCA} /> : null}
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

// ---- placas de dado (uma por vez, logo abaixo do título) ----
const milhar = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ".");
const placaEm = (t) => {
  if (t >= B.b02.inicio + 0.6 && t < T_TRAVAS) {
    const g = Math.abs((anguloNavio(t) * 180) / Math.PI);
    return { de: B.b02.inicio + 0.6, grande: `${Math.round(g)}°`, pequeno: "inclinação do navio", cor: g > 34.5 ? "#f87171" : "#fff", agulha: (-anguloNavio(t) * 180) / Math.PI };
  }
  if (t >= T_TRAVAS && t < T_CAEM) return { de: T_TRAVAS, grande: t < T_QUEBRA ? "TRAVA" : "QUEBROU!", pequeno: t < T_QUEBRA ? "prende um container no outro" : "força demais para a peça", cor: t < T_QUEBRA ? "#facc15" : "#f87171" };
  if (t >= T_CAEM && t < B.b03.inicio) return { de: T_CAEM, grande: milhar(lin(t, T_CAEM, T_CAEM + 1.3, 0, 109)), pequeno: "containers no mar (2021)", cor: "#facc15" };
  if (t >= T_DIAS - 0.1 && t < B.b04.inicio) {
    const d = Math.round(lin(t, T_DIAS, B.b03.fim - 0.35, 1, 14));
    return { de: T_DIAS - 0.1, grande: `DIA ${d}`, pequeno: "ainda boiando", cor: "#fff" };
  }
  if (t >= T_RADIO && t < B.b05.inicio) return { de: T_RADIO, grande: "ATENÇÃO!", pequeno: "container à deriva", cor: "#fde047" };
  if (t >= B.b06.inicio + 0.2 && t < T_7ANOS) {
    const m = lin(t, B.b06.inicio + 0.2, 29.2, 0, 1300);
    return { de: B.b06.inicio + 0.2, grande: `${m >= 1299 ? "≈ " : ""}${milhar(Math.round(m / 10) * 10)} m`, pequeno: "de profundidade", cor: "#7dd3fc" };
  }
  if (t >= T_7ANOS && t < B.b07.inicio) return { de: T_7ANOS, grande: "7 ANOS", pequeno: "depois", cor: "#facc15" };
  if (t >= T_SOLTA && t < T_ALASCA) return { de: T_SOLTA, grande: milhar(lin(t, T_SOLTA, T_SOLTA + 2.1, 0, 28800)), pequeno: "brinquedos no mar (1992)", cor: "#facc15" };
  if (t >= T_ALASCA && t < B.b08.inicio) return { de: T_ALASCA, grande: "10 MESES", pequeno: "depois, no Alasca", cor: "#fff" };
  return null;
};
const Placa = ({ t }) => {
  const { fps, height } = useVideoConfig();
  const p = placaEm(t);
  if (!p) return null;
  const k = spring({ frame: (t - p.de) * fps, fps, config: { damping: 12, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.175, pointerEvents: "none", fontFamily }}>
      <div style={{ transform: `scale(${k})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          {p.agulha === undefined ? null : (
            <svg width="130" height="130" viewBox="-65 -65 130 130">
              <circle r="58" fill="rgba(8,12,30,0.75)" stroke="#fff" strokeWidth="6" />
              <line x1="-44" x2="44" y1="0" y2="0" stroke="rgba(255,255,255,0.35)" strokeWidth="5" />
              <g transform={`rotate(${p.agulha})`}>
                <path d="M-40 -4 H40 L28 20 H-28 Z" fill={p.cor} />
                <rect x="-18" y="-24" width="36" height="20" fill={p.cor} />
              </g>
            </svg>
          )}
          <div style={{ fontWeight: 800, fontSize: 140, lineHeight: 1, color: p.cor, textShadow: "0 8px 0 rgba(0,0,0,0.6), 0 0 30px rgba(0,0,0,0.7)" }}>{p.grande}</div>
        </div>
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
    [T_TRAVAS, "riser", 0.25],
    [T_QUEBRA, "pop", 0.8],
    [T_CAEM + 0.1, "whoosh", 0.4],
    [T_AR, "ding", 0.3],
    [T_RADIO, "ding", 0.4],
    [T_DESCE, "whoosh", 0.4],
    [T_VIRA, "pop", 0.45],
    [T_SOLTA, "pop", 0.6],
    [T_ALASCA, "whoosh", 0.3],
    [T_NADAR, "pop", 0.5],
  ];
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep09.mp3")} volume={(f) => volumeMusica(f / fps)} />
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

export const RaioXEp09 = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const b = achaBatida(t);
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a2c4d", fontFamily }}>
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
