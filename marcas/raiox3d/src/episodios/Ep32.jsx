// Raio-X 3D · EP32 "Por que o elevador não despenca se o cabo arrebentar?"
// Ângulo: quem segura a cabine numa queda não é o cabo, é o trilho (limitador + cunhas).
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import timeline from "../../../../public/raiox3d/episodes/ep32/timeline.json";
import { Camera } from "../../../bitresolve/src/Camera";
import { Poco, POCO } from "../cenarios/Poco";
import { DaviEmPe } from "../personagens/DaviEmPe";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

export const RAIOX_EP32_FPS = 30;
export const RAIOX_EP32_FRAMES = Math.ceil(timeline.duracao * RAIOX_EP32_FPS);

const B = Object.fromEntries(timeline.batidas.map((b) => [b.id, b]));
const todasFalas = timeline.batidas.flatMap((b) => b.falas);
const falaEm = (t) => todasFalas.find((f) => t >= f.inicio && t < f.fim);
const achaBatida = (t) => timeline.batidas.find((b) => t >= b.inicio && t < b.fim) || timeline.batidas[timeline.batidas.length - 1];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const lin = (t, a, b, de = 0, ate = 1) => interpolate(t, [a, b], [de, ate], clamp);
const ease = (k) => 1 - (1 - k) ** 3;
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// ---- instantes: início de cada palavra na transcrição (Whisper local) do áudio final ----
const T_SNAP = 1.56; // "agora"
const T_PAUSA = 2.0; // a cena congela
const T_CABO = 5.12; // "não é o cabo"
const T_TRILHO = 5.8; // "é o trilho"
const T_DOIS = 7.4; // "dois lados"
const T_PRESO = 9.76; // "preso no prédio"
const T_PREDIO = 10.48; // "prédio inteiro"
const T_CAINDO = 12.6; // "caindo" (a queda volta, em câmera lenta)
const T_LIMITADOR = 13.52;
const T_OUTRO = 15.96; // "outro cabo"
const T_RAPIDO = 16.8; // "rápido demais"
const T_TRAVA = 18.1; // "trava"
const T_PUXA = 19.64;
const T_CUNHAS = 20.38;
const T_MORDEM = 22.26; // "mordem o trilho"
const T_ESCORREGA = 25.08;
const T_RAMPA = 26.88;
const T_DESCE = 28.12; // "quanto mais desce"
const T_APERTA = 28.88; // "mais aperta"
const T_CABOS = 30.78; // "os cabos"
const T_VARIOS = 31.62;
const T_SOZINHO = 32.96; // "cada um sozinho"
const T_LOTADA = 34.5;
const C_CUNHA = B.b06.inicio; // corte para o desenho da cunha
const C_VOLTA = B.b07.inicio; // corte de volta ao elevador inteiro (antes da queda)
const FIM_FALAS = todasFalas[todasFalas.length - 1].fim;

// ---- física: cabos estouram, a cena pausa, a queda volta em câmera lenta e as cunhas param a cabine ----
const Y0 = 7.2;
const PULO = 0.15;
const QUEDA = 4.0;
const T_PARA = T_MORDEM + 0.65;
const T1 = T_MORDEM - T_CAINDO;
const T2 = T_PARA - T_MORDEM;
const ACEL = (2 * QUEDA) / (T1 * (T1 + T2));
const V1 = ACEL * T1;
const descidaQueda = (t) => {
  if (t < T_SNAP) return 0;
  if (t < T_PAUSA) return PULO * ((t - T_SNAP) / (T_PAUSA - T_SNAP)) ** 2;
  if (t < T_CAINDO) return PULO;
  if (t < T_MORDEM) return PULO + 0.5 * ACEL * (t - T_CAINDO) ** 2;
  if (t < T_PARA) {
    const u = t - T_MORDEM;
    return PULO + 0.5 * ACEL * T1 * T1 + V1 * u - (0.5 * V1 * u * u) / T2;
  }
  return PULO + QUEDA;
};
const naQueda = (t) => t >= T_SNAP && t < C_CUNHA;
const yCabine = (t) => (naQueda(t) || (t >= C_CUNHA && t < C_VOLTA) ? Y0 - descidaQueda(Math.min(t, C_CUNHA)) : Y0);
const congelado = (t) => t >= T_PAUSA && t < T_CAINDO;
// relógio das pontas soltas dos cabos: para durante a pausa
const tCabos = (t) => (t < T_PAUSA ? t : t < T_CAINDO ? T_PAUSA : t - (T_CAINDO - T_PAUSA));
// limitador gira com a cabine e para quando trava
const angGov = (t) => (Y0 - yCabine(Math.min(t, T_TRAVA))) / POCO.govR + (t < T_SNAP || t >= C_VOLTA ? t * 0.15 : 0);

// ---- palcos ----
const palcoEm = (t) => (t >= C_CUNHA && t < C_VOLTA ? "cunha" : "poco");

// ---- câmera ----
const CAM_DAVI = (y) => ({ p: [0.9, y + 2.0, 4.6], a: [0, y + 1.9, 0], fov: 48 });
const camEm = (t, b) => {
  const y = yCabine(t);
  const lt = t - b.inicio;
  switch (b.id) {
    case "b01":
      return CAM_DAVI(y);
    case "b02": {
      if (t < T_TRILHO) {
        const e = ease(lin(t, b.inicio, T_TRILHO - 0.2));
        return { p: mix([0.9, y + 2.0, 4.6], [3.5, y + 2.6, 13], e), a: mix([0, y + 1.9, 0], [0, y + 1.6, 0], e), fov: 48 + 2 * e };
      }
      const e = ease(lin(t, T_TRILHO, T_TRILHO + 0.5));
      return { p: mix([3.5, y + 2.6, 13], [2.6, y + 1.5, 6.2], e), a: mix([0, y + 1.6, 0], [1.2, y + 1.3, 0], e), fov: 50 - 6 * e };
    }
    case "b03": {
      if (t < T_PREDIO) {
        const sobe = ease(lin(t, b.inicio, T_PREDIO));
        return { p: [2.6, y + 1.5 + 3.0 * sobe, 6.2], a: [1.2, y + 1.3 + 3.4 * sobe, 0], fov: 44 };
      }
      const e = ease(lin(t, T_PREDIO, T_PREDIO + 0.7));
      return { p: mix([2.6, y + 4.5, 6.2], [5.5, 7.9, 23], e), a: mix([1.2, y + 4.7, 0], [0, 7.9, 0], e), fov: 44 + 6 * e };
    }
    case "b04":
      if (t < T_LIMITADOR) return { ...CAM_DAVI(y), p: [0.6, y + 2.05, 4.0] };
      if (t < T_OUTRO || t >= T_RAPIDO) return { p: [2.9, POCO.govY - 0.3, 3.4 - 0.1 * lin(t, T_RAPIDO, T_TRAVA)], a: [POCO.govX + 0.3, POCO.govY, POCO.govZ], fov: 42 };
      return { p: [3.4, y + 3.0, 7.2], a: [0.9, y + 3.0, 0], fov: 50 };
    case "b05":
      if (t < T_PARA + 0.4) return { p: [3.0, y + 0.8, 4.6], a: [1.0, y + 0.5, 0], fov: 46 };
      return { p: [3.2, y + 1.6, 7.0], a: [0.3, y + 1.3, 0], fov: 50 };
    case "b06":
      return { p: [0, 0.55, 4.3 - 0.12 * lt], a: [0, 0.55, 0], fov: 40 };
    case "b07":
      if (t < T_SOZINHO) return { p: [2.0, Y0 + 4.9, 5.0], a: [0, Y0 + 5.1, 0], fov: 54 };
      return { p: [2.8, Y0 + 3.4, 8.6], a: [0, Y0 + 3.4, 0], fov: 54 };
    default:
      return CAM_DAVI(y);
  }
};

// soco de zoom a cada fala e "passo" a cada 1,1 s; parado no primeiro e no último instante (loop limpo)
const ritmo = (t, b) => {
  if (t < todasFalas[0].inicio || t > FIM_FALAS + 0.25) return 1;
  let desde = t - b.inicio;
  for (const f of b.falas) if (t >= f.inicio) desde = t - f.inicio;
  const soco = 1 - 0.08 * Math.max(0, 1 - desde / 0.22);
  const passo = Math.floor(desde / 1.1) % 2 === 1 ? 0.94 : 1;
  return soco * passo;
};

// expressão parada do começo e do fim (o vídeo emenda)
const EXPR_LOOP = { sobrancelha: 1, olhar: [0, 0.7], arregalado: 1.3, bracos: 0.35, cruzado: 0, inclina: 0 };
const exprDavi = (t, b) => {
  const lt = t - b.inicio;
  if (b.id === "b01") return t < T_SNAP ? EXPR_LOOP : { sobrancelha: 1, olhar: [0, 0.8], arregalado: 1.5, bracos: lin(t, T_SNAP, T_SNAP + 0.3, 0.35, 1), cruzado: 0, inclina: 0 };
  if (b.id === "b02" || b.id === "b03") return { sobrancelha: 1, olhar: [0, 0.8], arregalado: 1.5, bracos: 1, cruzado: 0, inclina: 0 };
  if (b.id === "b04") return { sobrancelha: 0.9, olhar: [0.3, 0.5], arregalado: 1.4, bracos: 0.9, cruzado: 0, inclina: -0.06 };
  if (b.id === "b05") return t < T_PARA ? { sobrancelha: 0.9, olhar: [0, -0.6], arregalado: 1.4, bracos: 0.8, cruzado: 0, inclina: 0 } : { sobrancelha: 0.3, olhar: [0.2, 0.2], arregalado: 1.05, bracos: lin(t, T_PARA, T_PARA + 0.5, 0.8, 0.1), cruzado: 0, inclina: -0.08 };
  if (b.id === "b07") return { sobrancelha: 0.5, olhar: [0, 0.9], arregalado: 1.15, bracos: 0.1, cruzado: 0, inclina: 0.05 };
  // b08: volta à pose do começo enquanto fala
  return { ...EXPR_LOOP, bracos: lin(lt, 0, 0.6, 0.1, 0.35) };
};

// suportes que prendem o trilho na parede do prédio
const SUPORTES_Y = [-0.6, 1.2, 3.0, 4.8, 6.6, 8.4, 10.2, 12.0, 13.8, 15.6];
const Suportes = ({ ativo, t }) =>
  [-1, 1].flatMap((s) =>
    SUPORTES_Y.map((y) => (
      <mesh key={`${s}${y}`} position={[1.63 * s, y, 0]}>
        <boxGeometry args={[0.28, 0.12, 0.26]} />
        <meshStandardMaterial
          color={ativo ? "#fb923c" : "#64748b"}
          emissive={ativo ? "#fb923c" : "#000"}
          emissiveIntensity={ativo ? 0.6 + 0.4 * Math.abs(Math.sin(t * 6)) : 0}
          metalness={0.5}
          roughness={0.5}
        />
      </mesh>
    )),
  );

const PalcoPoco = ({ t, b }) => {
  const y = yCabine(t);
  const caindo = (t >= T_SNAP && t < T_PAUSA) || (t >= T_CAINDO && t < T_PARA && t < C_CUNHA);
  const rompidos = t >= T_SNAP && t < C_VOLTA ? [0, 1, 2, 3, 4].map((i) => T_SNAP + i * 0.05) : [null, null, null, null, null];
  const trava = t >= C_VOLTA ? 0 : lin(t, T_TRAVA - 0.15, T_TRAVA + 0.1);
  const cunhas = t >= C_VOLTA ? 0 : lin(t, T_PUXA, T_CUNHAS, 0, 0.45) + lin(t, T_MORDEM - 0.3, T_MORDEM, 0, 0.55);
  const faiscas = t >= T_MORDEM && t < T_PARA + 0.15 ? 1 : 0;
  const raiox = b.id === "b01" || b.id === "b08" ? 0 : b.id === "b02" ? lin(t, b.inicio + 0.2, b.inicio + 1.0) : 1;
  let destaque = null;
  if ((b.id === "b02" && t >= T_TRILHO) || b.id === "b03") destaque = "trilho";
  if (b.id === "b04" && t >= T_LIMITADOR) destaque = "gov";
  if (b.id === "b05") destaque = "cunhas";
  let cabosAtivos;
  if (b.id === "b07") {
    if (t < T_CABOS) cabosAtivos = [];
    else if (t < T_VARIOS) cabosAtivos = [0, 1, 2, 3, 4];
    else if (t < T_SOZINHO) cabosAtivos = [0, 1, 2, 3, 4].slice(0, Math.min(5, 1 + Math.floor((t - T_VARIOS) / 0.2)));
    else cabosAtivos = [2];
  }
  const luz = t >= T_SNAP && t < T_PAUSA ? (Math.floor(t * 20) % 2 ? 1 : 0.2) : caindo && Math.floor(t * 9) % 5 === 0 ? 0.4 : 1;
  const tremor = (t >= T_SNAP && t < T_PAUSA) || (t >= T_MORDEM && t < T_PARA + 0.15) ? Math.sin(t * 70) * 0.04 : caindo ? Math.sin(t * 40) * 0.012 : 0;
  const d = exprDavi(t, b);
  const daviFala = falaEm(t)?.quem === "davi";
  const boca = daviFala ? 0.32 + 0.55 * Math.abs(Math.sin(t * 16)) : 0.12;
  // quase sem peso na queda; cai de volta quando as cunhas pegam
  const flutua = t >= T_SNAP && t < C_VOLTA ? (t < T_CAINDO ? 0.12 * lin(t, T_SNAP, T_PAUSA) : Math.min(0.22, 0.12 + (t - T_CAINDO) * 0.03) * (1 - lin(t, T_MORDEM, T_MORDEM + 0.25))) : 0;
  return (
    <>
      <color attach="background" args={["#0b1024"]} />
      <fog attach="fog" args={["#0b1024", 16, 40]} />
      <ambientLight intensity={0.6} color="#9fb4ff" />
      <hemisphereLight args={["#8fb2ff", "#151a33", 0.7]} />
      <directionalLight position={[4, 12, 8]} intensity={2.2} color="#ffe2c4" />
      <directionalLight position={[-5, 6, 4]} intensity={1.0} color="#7dd3fc" />
      <pointLight position={[1.5, POCO.govY + 0.8, 1.8]} intensity={4} distance={5} color="#fff3d6" />
      {faiscas ? <pointLight position={[POCO.trilhoX, y + 0.4, 0.4]} intensity={8} distance={3} color="#fb923c" /> : null}
      <group position={[tremor, tremor * 0.6, 0]}>
        <Suportes ativo={b.id === "b03" && t >= T_PRESO} t={t} />
        <Poco
          yCabine={y}
          rompidos={rompidos}
          angMaquina={t < T_SNAP || t >= C_VOLTA ? t * 0.15 : T_SNAP * 0.15}
          angGov={-angGov(t)}
          trava={trava}
          cunhas={cunhas}
          faiscas={faiscas}
          destaque={destaque}
          cabosAtivos={cabosAtivos}
          raiox={raiox}
          luz={luz}
          t={t}
          tCabos={tCabos(t)}
        >
          <group position={[0, 0.08 + flutua, 0.1]} scale={0.82}>
            <DaviEmPe
              boca={congelado(t) ? 0.5 : boca}
              sobrancelha={d.sobrancelha}
              olhar={d.olhar}
              arregalado={d.arregalado}
              bracos={d.bracos}
              cruzado={d.cruzado}
              inclinaCabeca={d.inclina}
            />
          </group>
        </Poco>
      </group>
    </>
  );
};

// ---- close da cunha (corte): trilho no meio, caixa do freio dos dois lados com a face em rampa ----
const RAMPA = 0.2; // a face inclinada chega 0,2 m mais perto do trilho a cada 1 m de subida
const MEIO_TRILHO = 0.12;
const FOLGA = 0.06;
const formaCunha = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, 0.9);
  s.lineTo(0.08, 0.9);
  s.lineTo(0.26, 0);
  s.closePath();
  return s;
})();
const xFace = (y) => MEIO_TRILHO + FOLGA + 0.26 - RAMPA * y;
const formaCaixa = (() => {
  const s = new THREE.Shape();
  s.moveTo(xFace(-0.25), -0.25);
  s.lineTo(xFace(1.3), 1.3);
  s.lineTo(0.9, 1.3);
  s.lineTo(0.9, -0.25);
  s.closePath();
  return s;
})();
const EXTRUDE = { depth: 0.5, bevelEnabled: false };

// subida da cunha dentro da caixa (0 = solta; 0,3 = encostou no trilho e trava)
const subidaCunha = (t) => 0.18 * lin(t, C_CUNHA, T_ESCORREGA + 0.3) + 0.12 * ease(lin(t, T_DESCE, T_APERTA));
// o trilho "sobe" na tela porque a cabine desce; para quando aperta
const velTrilho = (t) => (t < T_APERTA ? 0.35 + 0.25 * lin(t, T_DESCE, T_DESCE + 0.3) : 0.6 * (1 - lin(t, T_APERTA, T_APERTA + 0.25)));
const posTrilho = (t) => {
  // integral aproximada de velTrilho
  let s = 0;
  const n = Math.max(1, Math.round((t - C_CUNHA) * 30));
  for (let i = 0; i < n; i++) s += velTrilho(C_CUNHA + (i + 0.5) / 30) / 30;
  return s;
};

const Seta = ({ pos, rot, cor, k = 1 }) => (
  <group position={pos} rotation={[0, 0, rot]} scale={k}>
    <mesh position={[0, -0.12, 0]}>
      <boxGeometry args={[0.06, 0.24, 0.04]} />
      <meshBasicMaterial color={cor} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.06, 0]}>
      <coneGeometry args={[0.1, 0.16, 3]} />
      <meshBasicMaterial color={cor} toneMapped={false} />
    </mesh>
  </group>
);

const PalcoCunha = ({ t }) => {
  const d = subidaCunha(t);
  const aperta = lin(t, T_APERTA - 0.05, T_APERTA + 0.15);
  const rampaAcesa = t >= T_RAMPA - 0.05;
  const pulso = 0.5 + 0.5 * Math.abs(Math.sin(t * 6));
  const tremor = t >= T_APERTA && t < T_APERTA + 0.3 ? Math.sin(t * 80) * 0.01 : 0;
  const off = posTrilho(t) % 0.4;
  return (
    <>
      <color attach="background" args={["#0e1733"]} />
      <ambientLight intensity={0.8} color="#c7d2fe" />
      <directionalLight position={[2, 4, 6]} intensity={2.0} color="#fff1dc" />
      <directionalLight position={[-3, 2, 3]} intensity={0.8} color="#7dd3fc" />
      <group position={[tremor, 0, 0]}>
        {/* trilho de aço */}
        <mesh position={[0, 0.5, 0.25]}>
          <boxGeometry args={[MEIO_TRILHO * 2, 6, 0.5]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* marcas no trilho mostram o movimento */}
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[0, -2.5 + i * 0.4 + off, 0.505]}>
            <boxGeometry args={[MEIO_TRILHO * 2, 0.03, 0.01]} />
            <meshBasicMaterial color="#475569" />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <group key={s} scale={[s, 1, 1]}>
            <mesh>
              <extrudeGeometry args={[formaCaixa, EXTRUDE]} />
              <meshStandardMaterial color="#5b6b85" metalness={0.4} roughness={0.55} side={THREE.DoubleSide} />
            </mesh>
            {/* face em rampa acesa */}
            <mesh position={[(xFace(-0.25) + xFace(1.3)) / 2, 0.525, 0.52]} rotation={[0, 0, Math.atan(RAMPA)]}>
              <boxGeometry args={[0.03, 1.6, 0.02]} />
              <meshBasicMaterial color={rampaAcesa ? "#facc15" : "#64748b"} toneMapped={false} transparent opacity={rampaAcesa ? 0.55 + 0.45 * pulso : 1} />
            </mesh>
            <group position={[MEIO_TRILHO + FOLGA - RAMPA * d, d, 0]}>
              <mesh>
                <extrudeGeometry args={[formaCunha, EXTRUDE]} />
                <meshStandardMaterial
                  color="#fb923c"
                  emissive="#fb923c"
                  emissiveIntensity={0.25 + 0.6 * aperta * pulso}
                  metalness={0.6}
                  roughness={0.4}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
            {/* aperta: setas empurrando a cunha contra o trilho */}
            {aperta > 0 ? <Seta pos={[0.52, 0.45, 0.6]} rot={Math.PI / 2} cor="#4ade80" k={aperta * (0.9 + 0.15 * pulso)} /> : null}
          </group>
        ))}
        {/* fundo da cabine em cima das caixas */}
        <mesh position={[0, 1.42, 0.25]}>
          <boxGeometry args={[2.4, 0.12, 0.6]} />
          <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.5} />
        </mesh>
      </group>
    </>
  );
};

const Cena = ({ t }) => {
  const b = achaBatida(t);
  const cam = camEm(t, b);
  return (
    <>
      <Camera posicao={cam.p} alvo={cam.a} fov={cam.fov * ritmo(t, b)} />
      {palcoEm(t) === "cunha" ? <PalcoCunha t={t} /> : <PalcoPoco t={t} b={b} />}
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

const Selo = ({ t }) => {
  let texto = null;
  let cor = "220,38,38";
  if (t >= T_PAUSA + 0.1 && t < T_CAINDO) {
    texto = "❚❚ PAUSADO";
    cor = "37,99,235";
  } else if (t >= T_CAINDO && t < T_PARA) texto = "● CÂMERA LENTA";
  if (!texto) return null;
  const pisca = Math.floor(t * 2) % 2 === 0 ? 1 : 0.6;
  return (
    <AbsoluteFill style={{ alignItems: "flex-end", paddingTop: 560, paddingRight: 50, pointerEvents: "none" }}>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 38, color: "#fff", background: `rgba(${cor},${0.85 * pisca})`, borderRadius: 14, padding: "6px 18px" }}>{texto}</div>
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
  if (t >= T_TRILHO && t < B.b03.inicio) return { de: T_TRILHO, grande: "É O TRILHO", pequeno: "quem segura a cabine", cor: LARANJA };
  if (t >= T_PRESO && t < B.b04.inicio) return { de: T_PRESO, grande: "AÇO", pequeno: "preso no prédio inteiro", cor: LARANJA };
  if (t >= T_TRAVA && t < B.b05.inicio) return { de: T_TRAVA, grande: "+15%", pequeno: "acima da velocidade: trava", cor: "#f87171" };
  if (t >= T_MORDEM && t < B.b06.inicio) return { de: T_MORDEM, grande: "PAROU", pequeno: "as cunhas mordem o trilho", cor: VERDE };
  if (t >= T_RAMPA && t < T_APERTA) return { de: T_RAMPA, grande: "RAMPA", pequeno: "desce mais, aperta mais", cor: AMARELO };
  if (t >= T_APERTA && t < B.b07.inicio) return { de: T_APERTA, grande: "TRAVOU", pequeno: "desce mais, aperta mais", cor: VERDE };
  if (t >= T_VARIOS && t < T_SOZINHO) return { de: T_VARIOS, grande: "VÁRIOS", pequeno: "cabos de aço", cor: AMARELO };
  if (t >= T_SOZINHO && t < B.b08.inicio) return { de: T_SOZINHO, grande: "1 CABO", pequeno: "aguenta a cabine lotada", cor: AMARELO };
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

// música baixa sob as falas e muda no meio segundo em que as cunhas pegam
const volumeMusica = (t) => {
  if (t >= T_MORDEM && t < T_MORDEM + 0.4) return 0.1;
  return todasFalas.some((f) => t >= f.inicio - 0.08 && t < f.fim + 0.2) ? 0.3 : 0.7;
};

const Trilhas = () => {
  const { fps } = useVideoConfig();
  const extras = [
    [T_SNAP, "error", 0.5],
    [T_PAUSA, "pop", 0.5],
    [T_TRILHO, "ding", 0.35],
    [T_PRESO, "pop", 0.4],
    [T_PREDIO, "whoosh", 0.35],
    [T_CAINDO, "riser", 0.25],
    [T_RAPIDO, "whoosh", 0.35],
    [T_TRAVA, "coin", 0.45],
    [T_CUNHAS, "pop", 0.4],
    [T_MORDEM, "error", 0.5],
    [T_RAMPA, "ding", 0.3],
    [T_APERTA, "pop", 0.6],
    [T_VARIOS, "pop", 0.35],
    [T_SOZINHO, "ding", 0.35],
  ];
  return (
    <>
      <Audio src={staticFile("raiox3d/music/ep32.mp3")} volume={(f) => volumeMusica(f / fps)} />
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

export const RaioXEp32 = () => {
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
      <Placa t={t} />
      <Selo t={t} />
      <Legenda t={t} />
      <Trilhas />
    </AbsoluteFill>
  );
};

// ---- capa (1 quadro): cabos rompidos, Davi assustado, trilhos acesos ----
const T_CAPA = 1.95;
export const RaioXEp32Capa = () => {
  const { width, height } = useVideoConfig();
  const y = yCabine(T_CAPA);
  const contorno = "0 0 0 #000, 5px 5px 0 #000, -5px 5px 0 #000, 5px -5px 0 #000, -5px -5px 0 #000, 0 10px 24px rgba(0,0,0,0.8)";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1024", fontFamily }}>
      <ThreeCanvas width={width} height={height}>
        <Camera posicao={[1.6, y + 2.3, 6.8]} alvo={[0, y + 2.0, 0]} fov={52} />
        <PalcoPoco t={T_CAPA} b={B.b03} />
      </ThreeCanvas>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: height * 0.07 }}>
        <div style={{ fontWeight: 800, fontSize: 150, lineHeight: 0.95, textAlign: "center", color: AMARELO, textShadow: contorno }}>
          5 CABOS
          <br />
          ROMPIDOS
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
