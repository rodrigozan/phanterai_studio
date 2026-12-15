// Raio-X 3D · EP26 "Como a panela de pressão não explode?"
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "../../../../public/raiox3d/episodes/ep26/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { CB, CE, CP, Chama, Cozinha, FOGAO, Panela, TampaZoom, VX, rampa } from "../cenarios/Panela";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP26_FPS = 30;
export const RAIOX_EP26_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP26_FPS);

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
const T_TAMPA = 3.38; // "A tampa prende"
const T_VAPOR = 4.14; // "o vapor"
const T_PRESSAO = 4.88; // "a pressão sobe"
const T_FERVE = 6.38; // "a água ferve"
const T_120 = 7.82; // "cento e vinte graus"
const T_EMCIMA = 10.04; // "Em cima"
const T_PESO = 11.78; // "um peso"
const T_FURO = 12.7; // "um furinho"
const T_LIMITE = 13.48; // "Passou do limite"
const T_LEVANTA = 15.48; // "levanta o peso"
const T_ESCAPA = 16.98; // "escapa"
const T_DESCE = 18.62; // "e ele desce"
const T_ENTUPIR = 20.32; // "entupir?"
const T_VALVULA = 21.56; // "a válvula de segurança"
const T_TAMPAO = 23.02; // "um tampão de borracha"
const T_PULA = 24.26; // "pula fora"
const T_SOLTA = 24.94; // "solta o vapor"
const T_PRESS2 = 26.5; // "com pressão lá dentro"
const T_TAMPA2 = 27.5; // "a tampa"
const T_TRAVADA = 28.02; // "fica travada"
const T_SUJO = 30.02; // "pino sujo"
const T_CHEIA = 30.8; // "panela cheia demais"
const T_SELO = 32.26; // "sem selo do Inmetro"
const T_LIMPAR = 34.42; // "limpar o pino"
const T_ENCHER = 35.06; // "não encher"
const T_2_3 = 36.12; // "No máximo dois terços"
const T_CHIOU = 37.6; // "E chiou"
const T_ABAIXA = 38.16; // "abaixa o fogo"

// cortes de palco
const C_B = 3.3; // da cozinha para o raio-X
const C_C = 11.0; // do raio-X para o pino ampliado
const C_DAVI4 = 20.22; // rosto do Davi -> furinho entupindo
const C_CHEIA = 30.72;
const C_SELO = 32.18;
const C_LIMPO = 34.36;
const C_NIVEL = 34.98;
const C_FIM = 37.42;

const palcoEm = (t) => {
  if (t < C_B) return "A";
  if (t < C_C) return "B";
  if (t < B.b04.inicio) return "C";
  if (t < B.b05.inicio) return t < C_DAVI4 ? "A" : "C";
  if (t < B.b06.inicio) return "E";
  if (t < B.b07.inicio) return t < C_CHEIA ? "C" : t < C_SELO ? "B" : "E";
  if (t < C_LIMPO) return "A";
  if (t < C_NIVEL) return "C";
  if (t < C_FIM) return "B";
  return "A";
};

// ---- estados ----
const POS_PANELA = [FOGAO[0], 1.29, 0.1];
const DAVI = [-1.0, 0, 0.6];
const estadoA = (t, b) => {
  if (b.id === "b01") return { jato: 1, tremor: 1, fogo: 1, botao: 0 };
  if (b.id === "b02") return { jato: lin(t, 2.46, 3.3, 1, 0.55), tremor: 0.4, fogo: 1, botao: 0 };
  if (b.id === "b04") return { jato: 0.55, tremor: 0.3, fogo: 1, botao: 0 };
  if (t < C_FIM) return { jato: 0.3, tremor: 0, fogo: 0.9, botao: 0 };
  const abaixa = ease(lin(t, T_ABAIXA, T_ABAIXA + 0.7));
  return { jato: (0.25 + 0.5 * rampa(t, T_CHIOU - 0.1, T_CHIOU + 0.2)) * (1 - 0.6 * abaixa), tremor: 0.3 * (1 - abaixa), fogo: 1 - 0.68 * abaixa, botao: 1.5 * abaixa };
};

const estadoB = (t, b) => {
  if (b.id === "b06")
    return { raiox: 1, nivel: 0.97, ferve: 0.8, vapor: 0.25, pressao: 0.5, espuma: 1, linha: { y: 2 / 3, cor: "#ef4444" }, brilhoTampa: 0 };
  if (b.id === "b07") {
    const nivel = lin(t, T_ENCHER, T_2_3 + 0.1, 0.97, 0.64);
    return { raiox: 1, nivel, ferve: 0.5, vapor: 0.6, pressao: 0.4, espuma: 1 - rampa(t, T_ENCHER, T_2_3), linha: { y: 2 / 3, cor: t < T_2_3 ? "#ef4444" : "#22c55e" }, brilhoTampa: 0 };
  }
  return {
    raiox: lin(t, C_B, C_B + 0.6, 0.15, 1),
    nivel: 0.55,
    ferve: 0.15 + 0.85 * rampa(t, T_FERVE - 0.2, T_FERVE + 0.6),
    vapor: rampa(t, T_VAPOR - 0.1, T_VAPOR + 0.7),
    pressao: 0.95 * rampa(t, T_PRESSAO - 0.1, T_PRESSAO + 1.2),
    espuma: 0,
    linha: null,
    brilhoTampa: 1.4 * bump(t, T_TAMPA - 0.05, T_TAMPA + 0.9),
  };
};

const estadoC = (t, b) => {
  if (b.id === "b03") {
    const sobe = rampa(t, T_LEVANTA - 0.1, T_LEVANTA + 0.5) * (1 - rampa(t, T_DESCE - 0.1, T_DESCE + 0.3));
    return {
      pressao: 0.4 + 0.55 * rampa(t, T_LIMITE - 0.1, T_LIMITE + 1.2) - 0.5 * rampa(t, T_ESCAPA, T_DESCE),
      destaquePeso: rampa(t, T_PESO - 0.1, T_PESO + 0.3) * (1 - rampa(t, T_FURO - 0.1, T_FURO + 0.2)),
      destaqueFuro: rampa(t, T_FURO - 0.1, T_FURO + 0.3) * (1 - rampa(t, T_LIMITE, T_LIMITE + 0.5)),
      sobe: sobe * (1 + 0.06 * Math.sin(t * 40)),
      escapa: (0.35 * rampa(t, T_LEVANTA + 0.2, T_LEVANTA + 0.6) + 0.65 * rampa(t, T_ESCAPA - 0.2, T_ESCAPA + 0.2)) * (1 - rampa(t, T_DESCE - 0.3, T_DESCE + 0.1)),
    };
  }
  if (b.id === "b04") {
    const depois = rampa(t, T_SOLTA - 0.2, T_SOLTA + 0.8);
    return {
      pressao: lin(t, T_ENTUPIR, T_PULA, 0.5, 1) * (1 - 0.6 * depois),
      quente: t > T_ENTUPIR + 0.5 && t < T_SOLTA + 0.4 ? 1 : 0,
      entope: t - T_ENTUPIR,
      sobe: t > T_ENTUPIR + 0.5 && t < T_PULA ? 0.015 * Math.sin(t * 50) : 0,
      valvula: rampa(t, T_VALVULA, T_VALVULA + 0.3) * (1 - rampa(t, T_PULA, T_PULA + 0.3)) * (0.75 + 0.25 * Math.sin(t * 12)) + 0.6 * bump(t, T_TAMPAO - 0.05, T_TAMPAO + 0.9),
      pula: t >= T_PULA ? t - T_PULA : -1,
    };
  }
  if (b.id === "b06") return { pressao: 0.4, sujo: rampa(t, T_SUJO - 0.35, T_SUJO + 0.25) };
  return { pressao: 0.4, sujo: 1, limpo: lin(t, T_LIMPAR, T_LIMPAR + 0.5) };
};

const estadoE = (t, b) => {
  if (b.id === "b05") {
    const tenta = 0.16 * bump(t, T_TAMPA2 - 0.1, T_TAMPA2 + 0.35) + 0.16 * bump(t, T_TRAVADA + 0.25, T_TRAVADA + 0.6);
    return { raiox: 0.5, nivel: 0.55, ferve: 0.5, vapor: 1, pressao: 0.8, jato: 0.4, tampaGiro: -tenta, trava: rampa(t, T_PRESS2 - 0.2, T_PRESS2 + 0.4), selo: 0 };
  }
  return { raiox: 0, nivel: 0.55, ferve: 0, vapor: 0, pressao: 0, jato: 0, tampaGiro: 0, trava: 0, selo: rampa(t, T_SELO - 0.1, T_SELO + 0.15) };
};

// ---- câmera ----
const camEm = (t, b) => {
  const lt = t - b.inicio;
  const palco = palcoEm(t);
  if (palco === "A") {
    if (b.id === "b01") {
      if (t < 1.1) return { p: [0.95, 2.4, 3.5 - 0.35 * t], a: [0.6, 2.05, 0.1], fov: 40 };
      return { p: [-0.25 + 0.12 * (t - 1.1), 2.25, 6.4], a: [-0.25, 1.75, 0], fov: 42 };
    }
    if (b.id === "b02") return { p: [-0.2, 2.25, 6.3 - 0.25 * lt], a: [-0.25, 1.75, 0], fov: 42 };
    if (b.id === "b04" || t < C_LIMPO) return { p: [-0.45, 2.35, 4.6 - 0.15 * lt], a: [-0.55, 1.95, 0], fov: 40 };
    const u = t - C_FIM;
    const perto = ease(lin(t, T_ABAIXA - 0.15, T_ABAIXA + 0.45)) * (1 - ease(lin(t, 39.3, 39.9)));
    return { p: lerp([-0.15, 1.95, 6.2 - 0.12 * u], [0.75, 1.5, 3.6], perto), a: lerp([-0.15, 1.45, 0], [0.7, 1.25, 0.3], perto), fov: 46 };
  }
  if (palco === "B") {
    if (b.id === "b03") {
      const k = ease(lin(t, T_EMCIMA - 0.05, C_C));
      return { p: lerp([CB + 0.5, 1.75, 6.6], [CB + 0.3, 3.2, 4.4], k), a: lerp([CB, 1.25, 0], [CB, 2.35, 0], k), fov: 42 };
    }
    const de = b.id === "b02" ? C_B : b.id === "b06" ? C_CHEIA : C_NIVEL;
    return { p: [CB + 0.5, 1.75, 7.0 - 0.12 * (t - de)], a: [CB, 1.25, 0], fov: 42 };
  }
  if (palco === "C") {
    if (b.id === "b03") return { p: [CP + 0.4, 1.2, 7.0 - 0.08 * (t - C_C)], a: [CP, 1.0, 0], fov: 42 };
    if (b.id === "b04") {
      const k = ease(lin(t, T_VALVULA - 0.4, T_VALVULA + 0.5));
      const sobe = ease(lin(t, T_PULA, T_PULA + 0.8));
      return { p: [CP + VX * k + 0.3 + 0.5 * sobe, 1.2 + 0.8 * sobe, 7.0 + 0.8 * sobe], a: [CP + VX * k + 0.5 * sobe, 1.0 + 0.9 * sobe, 0], fov: 42 };
    }
    const de = b.id === "b06" ? B.b06.inicio : C_LIMPO;
    return { p: [CP + 0.3, 1.3, 5.4 - 0.15 * (t - de)], a: [CP, 1.1, 0], fov: 42 };
  }
  // E
  if (b.id === "b05") return { p: [CE + 4.2, 3.1, 4.9 - 0.12 * lt], a: [CE + 0.75, 1.35, 0], fov: 42 };
  return { p: [CE + 0.1, 1.25, 5.4 - 0.15 * (t - C_SELO)], a: [CE, 0.9, 0], fov: 42 };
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
  if (b.id === "b01") return { boca, sobrancelha: 1, olhar: [t < 1.1 ? 0.5 : 0.2, 0.1], arregalado: lin(t, 0.2, 0.9, 1.1, 1.45), bracos: 0.75 + 0.1 * Math.sin(t * 14), inclina: 0.05 * Math.sin(t * 5), gira: 0.45 };
  if (b.id === "b02") return { boca, sobrancelha: 0.8, olhar: [0, 0], arregalado: 1.25, bracos: lin(t, 2.46, 3.2, 0.7, 0.25), inclina: 0.04, gira: 0.3 };
  if (b.id === "b04") return { boca, sobrancelha: 0.9, olhar: [0.45, -0.1], arregalado: 1.35, bracos: 0.3, inclina: -0.06, gira: 0.35 };
  if (t < C_FIM) return { boca, sobrancelha: 0.5, olhar: [0, 0], arregalado: 1.1, bracos: 0.35 + 0.1 * Math.sin(t * 8), inclina: 0.06, gira: 0.2 };
  return { boca: 0.18, sobrancelha: 0.45, olhar: t < T_ABAIXA + 0.8 ? [0.45, -0.3] : [0, 0], arregalado: 1.05, bracos: 0.2 + 0.35 * rampa(t, T_ABAIXA + 0.8, T_ABAIXA + 1.2), inclina: 0.08, gira: 0.3 };
};

const PalcoA = ({ t, b }) => {
  const s = estadoA(t, b);
  const d = exprDavi(t, b);
  return (
    <>
      <Cozinha t={t} fogo={s.fogo} botao={s.botao} />
      <group position={POS_PANELA} scale={0.75}>
        <Panela t={t} jato={s.jato} tremor={s.tremor} pinoSobe={0.5 * s.tremor} />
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
  const fundo = palco === "A" ? "#f5e1bd" : palco === "E" ? "#17284a" : "#0a1630";
  const escuro = palco === "B" || palco === "C";
  const sB = palco === "B" ? estadoB(t, b) : null;
  const sE = palco === "E" ? estadoE(t, b) : null;
  return (
    <>
      <Camera posicao={cam.p} alvo={cam.a} fov={cam.fov * ritmo(t, b)} />
      <color attach="background" args={[fundo]} />
      <fog attach="fog" args={[fundo, 14, 40]} />
      <ambientLight intensity={escuro ? 0.6 : 0.85} color={escuro ? "#b4c6ff" : "#fff4e6"} />
      <hemisphereLight args={["#e0ecff", "#3a2a1a", 0.7]} />
      <directionalLight position={[4, 9, 8]} intensity={escuro ? 1.2 : 2.0} color="#ffe2c4" />
      <directionalLight position={[-6, 5, 4]} intensity={0.8} color="#7dd3fc" />
      {palco === "A" ? <PalcoA t={t} b={b} /> : null}
      {palco === "B" ? (
        <>
          <Chama t={t} pos={[CB, 0.02, 0]} fogo={1} raio={0.85} />
          <group position={[CB, 0.3, 0]} scale={1.6}>
            <Panela t={t} {...sB} />
          </group>
        </>
      ) : null}
      {palco === "C" ? <TampaZoom t={t} {...estadoC(t, b)} /> : null}
      {palco === "E" ? (
        <>
          <mesh position={[CE, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.2, 40]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          <group position={[CE, 0, 0]} scale={1.6}>
            <Panela t={t} {...sE} />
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
const VERMELHO = "#f87171";
const AMARELO = "#facc15";
const placaEm = (t) => {
  if (t >= T_PRESSAO && t < T_FERVE) return { de: T_PRESSAO, grande: "PRESSÃO", pequeno: "subindo lá dentro", cor: "#fff", medidor: lin(t, T_PRESSAO, T_FERVE - 0.2, 0.15, 0.7) };
  if (t >= T_FERVE && t < B.b03.inicio) {
    const g = Math.round(lin(t, T_120 - 0.05, T_120 + 0.9, 100, 120));
    return { de: T_FERVE, grande: `${g} °C`, pequeno: g < 120 ? "ferve na panela comum: 100 °C" : "ferve na panela de pressão", cor: g < 120 ? "#fff" : "#fb923c" };
  }
  if (t >= T_PESO && t < T_LIMITE) return { de: T_PESO, grande: "PESO", pequeno: "em cima do furinho", cor: AMARELO };
  if (t >= T_LIMITE && t < T_LEVANTA) return { de: T_LIMITE, grande: "LIMITE!", pequeno: "a pressão passou do ponto", cor: AMARELO, medidor: lin(t, T_LIMITE, T_LIMITE + 1.2, 0.7, 0.88) };
  if (t >= T_LEVANTA && t < T_ESCAPA) return { de: T_LEVANTA, grande: "SOBE!", pequeno: "o vapor levanta o peso", cor: "#fff" };
  if (t >= T_ESCAPA && t < T_DESCE) return { de: T_ESCAPA, grande: "PSSSS", pequeno: "o excesso escapa", cor: "#e0f2fe", medidor: lin(t, T_ESCAPA, T_DESCE, 0.88, 0.7) };
  if (t >= T_DESCE && t < B.b04.inicio) return { de: T_DESCE, grande: "DESCE", pequeno: "e segura de novo", cor: VERDE };
  if (t >= T_ENTUPIR && t < T_TAMPAO) return { de: T_ENTUPIR, grande: "ENTUPIU!", pequeno: "o vapor não sai", cor: VERMELHO, medidor: lin(t, T_ENTUPIR, T_PULA, 0.7, 1) };
  if (t >= T_TAMPAO && t < T_PULA) return { de: T_TAMPAO, grande: "BORRACHA", pequeno: "válvula de segurança", cor: VERMELHO, medidor: lin(t, T_ENTUPIR, T_PULA, 0.7, 1) };
  if (t >= T_PULA && t < B.b05.inicio) return { de: T_PULA, grande: "PULOU!", pequeno: "o vapor sai por ali", cor: VERDE, medidor: lin(t, T_PULA, T_PULA + 1.2, 1, 0.2) };
  if (t >= T_TRAVADA && t < B.b06.inicio) return { de: T_TRAVADA, grande: "TRAVADA", pequeno: "não abre com pressão", cor: VERMELHO };
  if (t >= T_SUJO && t < T_CHEIA) return { de: T_SUJO, grande: "PINO SUJO", pequeno: "pode entupir", cor: VERMELHO };
  if (t >= T_CHEIA && t < T_SELO) return { de: T_CHEIA, grande: "CHEIA DEMAIS", pequeno: "a comida sobe e entope o pino", cor: VERMELHO };
  if (t >= T_SELO && t < B.b07.inicio) return { de: T_SELO, grande: "SELO?", pequeno: "procure o selo do Inmetro", cor: AMARELO };
  if (t >= T_2_3 && t < T_ABAIXA) return { de: T_2_3, grande: "MÁX. 2/3", pequeno: "da panela", cor: VERDE };
  if (t >= T_ABAIXA) return { de: T_ABAIXA, grande: "FOGO BAIXO", pequeno: "depois que chiar", cor: VERDE };
  return null;
};

const Medidor = ({ v }) => {
  const ang = -120 + 240 * v;
  const cor = v > 0.92 ? "#ef4444" : v > 0.78 ? "#facc15" : "#4ade80";
  return (
    <svg width="130" height="130" viewBox="-65 -65 130 130">
      <circle r="58" fill="rgba(8,12,30,0.8)" stroke="#fff" strokeWidth="6" />
      <path d="M -40.2 23.2 A 46.4 46.4 0 1 1 40.2 23.2" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="8" />
      <path d="M 40.2 -23.2 A 46.4 46.4 0 0 1 40.2 23.2" fill="none" stroke="#ef4444" strokeWidth="8" />
      <g transform={`rotate(${ang})`}>
        <path d="M -5 0 L 0 -44 L 5 0 Z" fill={cor} />
      </g>
      <circle r="8" fill={cor} />
    </svg>
  );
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
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          {p.medidor === undefined ? null : <Medidor v={p.medidor} />}
          <div style={{ fontWeight: 800, fontSize: tam, lineHeight: 1, color: p.cor, textShadow: "0 8px 0 rgba(0,0,0,0.6), 0 0 30px rgba(0,0,0,0.7)", whiteSpace: "nowrap" }}>{p.grande}</div>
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
    [T_TAMPA, "ding", 0.3],
    [T_120, "coin", 0.35],
    [T_LIMITE, "riser", 0.25],
    [T_LEVANTA, "pop", 0.4],
    [T_ESCAPA, "whoosh", 0.45],
    [T_DESCE, "pop", 0.35],
    [T_PULA, "pop", 0.8],
    [T_SOLTA, "whoosh", 0.5],
    [T_TRAVADA, "ding", 0.4],
    [T_CHEIA, "pop", 0.3],
    [T_SELO, "pop", 0.3],
    [T_LIMPAR, "ding", 0.35],
    [T_2_3, "ding", 0.4],
    [T_CHIOU, "whoosh", 0.3],
    [T_ABAIXA, "pop", 0.4],
  ];
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep26.mp3")} volume={(f) => volumeMusica(f / fps)} />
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

export const RaioXEp26 = () => {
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
