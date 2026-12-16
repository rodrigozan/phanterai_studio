// Cruzamento à noite com semáforo atuado e laço indutivo (Raio-X 3D · EP33).
// Nossa rua corre em Z (carro do Davi vem de +Z e aponta para -Z, faixa x 0..3,5).
// A rua transversal corre em X. O laço fica antes da faixa de retenção (z 6,2).
import { Edges } from "@react-three/drei";

export const CRUZ = {
  meia: 3.5, // meia largura das ruas
  retencao: 6.2, // faixa de retenção da nossa rua
  laco: { x0: 0.85, x1: 2.65, z0: 6.9, z1: 10.9 },
  caixa: [4.7, 0, 9.4], // armário do controlador na calçada
  nosso: [4.6, 0, 5.2], // poste do nosso semáforo
  cruz: [-4.6, 0, 4.4], // poste do semáforo da transversal
  faixaX: 1.75, // centro da nossa faixa
};

const CORES_LUZ = { vermelho: "#ff2d2d", amarelo: "#facc15", verde: "#22e06b" };

// ---- chão, ruas, calçadas, prédios ----
const JANELAS = (() => {
  const out = [];
  let s = 7;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (const [qx, qz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    for (let a = 0; a < 5; a++)
      for (let b = 0; b < 4; b++) {
        if (rnd() < 0.45) continue;
        out.push({ qx, qz, a, b, cor: rnd() < 0.5 ? "#fde68a" : "#fcd34d" });
      }
  }
  return out;
})();

const Predios = () => (
  <group>
    {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([qx, qz]) => (
      <mesh key={`${qx}${qz}`} position={[qx * 15, 6, qz * 15]}>
        <boxGeometry args={[14, 12, 14]} />
        <meshStandardMaterial color="#1b2340" roughness={0.9} />
      </mesh>
    ))}
    {JANELAS.map(({ qx, qz, a, b, cor }, i) => (
      // janelas na face que olha para a rua transversal (z) e para a nossa rua (x)
      <group key={i}>
        <mesh position={[qx * (9.5 + a * 2.4), 2 + b * 2.6, qz * 7.98]} rotation={[0, qz > 0 ? Math.PI : 0, 0]}>
          <planeGeometry args={[1.1, 1.3]} />
          <meshBasicMaterial color={cor} toneMapped={false} />
        </mesh>
        <mesh position={[qx * 7.98, 2 + b * 2.6, qz * (9.5 + a * 2.4)]} rotation={[0, qx > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <planeGeometry args={[1.1, 1.3]} />
          <meshBasicMaterial color={cor} toneMapped={false} />
        </mesh>
      </group>
    ))}
  </group>
);

const Faixa = ({ pos, tam, cor = "#e5e7eb", op = 1 }) => (
  <mesh position={[pos[0], 0.012, pos[1]]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={tam} />
    <meshBasicMaterial color={cor} transparent={op < 1} opacity={op} />
  </mesh>
);

const Ruas = ({ raiox, faixaAcesa = 0, t = 0 }) => {
  const m = CRUZ.meia;
  const asfalto = raiox > 0.5 ? "#121b36" : "#232838";
  const zebra = [];
  // faixas de pedestre nas 4 entradas
  for (let k = -3; k <= 3; k++) {
    const o = k * 0.95;
    zebra.push(<Faixa key={`n${k}`} pos={[o, m + 1.1]} tam={[0.5, 1.8]} />);
    zebra.push(<Faixa key={`s${k}`} pos={[o, -m - 1.1]} tam={[0.5, 1.8]} />);
    zebra.push(<Faixa key={`l${k}`} pos={[m + 1.1, o]} tam={[1.8, 0.5]} />);
    zebra.push(<Faixa key={`o${k}`} pos={[-m - 1.1, o]} tam={[1.8, 0.5]} />);
  }
  const tracos = [];
  for (let k = 0; k < 9; k++) {
    const d = 8 + k * 4;
    tracos.push(<Faixa key={`a${k}`} pos={[0, d]} tam={[0.14, 2]} cor="#facc15" />);
    tracos.push(<Faixa key={`b${k}`} pos={[0, -d]} tam={[0.14, 2]} cor="#facc15" />);
    tracos.push(<Faixa key={`c${k}`} pos={[d, 0]} tam={[2, 0.14]} cor="#facc15" />);
    tracos.push(<Faixa key={`d${k}`} pos={[-d, 0]} tam={[2, 0.14]} cor="#facc15" />);
  }
  const pisca = 0.6 + 0.4 * Math.abs(Math.sin(t * 6));
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color={asfalto} roughness={0.95} />
      </mesh>
      {/* calçadas nos 4 cantos */}
      {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([qx, qz]) => (
        <mesh key={`${qx}${qz}`} position={[qx * (m + 20), 0.08, qz * (m + 20)]}>
          <boxGeometry args={[40, 0.16, 40]} />
          <meshStandardMaterial color={raiox > 0.5 ? "#1e2a4a" : "#3b4256"} roughness={0.9} />
        </mesh>
      ))}
      {raiox > 0.05
        ? Array.from({ length: 21 }, (_, k) => (
            <group key={k}>
              <Faixa pos={[0, -20 + k * 2]} tam={[60, 0.03]} cor="#38bdf8" op={0.18 * raiox} />
              <Faixa pos={[-20 + k * 2, 0]} tam={[0.03, 60]} cor="#38bdf8" op={0.18 * raiox} />
            </group>
          ))
        : null}
      {zebra}
      {tracos}
      {/* faixas de retenção */}
      <Faixa pos={[m / 2, CRUZ.retencao]} tam={[m, 0.35]} cor={faixaAcesa ? "#facc15" : "#f1f5f9"} op={faixaAcesa ? pisca : 1} />
      <Faixa pos={[-m / 2, -CRUZ.retencao]} tam={[m, 0.35]} />
      <Faixa pos={[-6.0, m / 2]} tam={[0.35, m]} />
      <Faixa pos={[6.0, -m / 2]} tam={[0.35, m]} />
    </group>
  );
};

// ---- semáforo: grupo focal com 3 lâmpadas esféricas (aparecem dos dois lados) ----
const GrupoFocal = ({ estado, rot = 0, altura = 3.3, luzForte = 1 }) => (
  <group rotation={[0, rot, 0]}>
    <mesh position={[0, altura / 2, 0]}>
      <cylinderGeometry args={[0.08, 0.1, altura, 10]} />
      <meshStandardMaterial color="#4b5563" metalness={0.5} roughness={0.5} />
    </mesh>
    <group position={[0, altura + 0.55, 0]}>
      <mesh>
        <boxGeometry args={[0.46, 1.32, 0.3]} />
        <meshStandardMaterial color="#111827" roughness={0.7} />
        <Edges color="#374151" />
      </mesh>
      {["vermelho", "amarelo", "verde"].map((c, i) => {
        const aceso = estado === c;
        return (
          <mesh key={c} position={[0, 0.4 - i * 0.4, 0]}>
            <sphereGeometry args={[0.16, 18, 14]} />
            <meshStandardMaterial
              color={aceso ? CORES_LUZ[c] : "#1f2937"}
              emissive={aceso ? CORES_LUZ[c] : "#000"}
              emissiveIntensity={aceso ? 2.4 : 0}
              toneMapped={!aceso}
            />
          </mesh>
        );
      })}
      {estado ? (
        <pointLight position={[0, estado === "vermelho" ? 0.4 : estado === "amarelo" ? 0 : -0.4, 0.5]} color={CORES_LUZ[estado]} intensity={3 * luzForte} distance={7} />
      ) : null}
    </group>
  </group>
);

// ---- laço indutivo: 3 voltas de fio no risco do asfalto ----
const L = CRUZ.laco;
const voltas = [0, 0.05, 0.1];
const segmentos = (i) => {
  const a = L.x0 + i;
  const b = L.x1 - i;
  const c = L.z0 + i;
  const d = L.z1 - i;
  return [
    [a, d, b, d],
    [b, d, b, c],
    [b, c, a, c],
    [a, c, a, d],
  ];
};
const perimetro = 2 * (L.x1 - L.x0 + (L.z1 - L.z0));
const pontoNoLaco = (s) => {
  let r = ((s % perimetro) + perimetro) % perimetro;
  for (const [x1, z1, x2, z2] of segmentos(0)) {
    const comp = Math.hypot(x2 - x1, z2 - z1);
    if (r <= comp) return [x1 + ((x2 - x1) * r) / comp, z1 + ((z2 - z1) * r) / comp];
    r -= comp;
  }
  return [L.x0, L.z0];
};

const Barra = ({ x1, z1, x2, z2, larg, y, cor, op = 1, frac = 1, emissivo = false }) => {
  if (frac <= 0) return null;
  const xe = x1 + (x2 - x1) * frac;
  const ze = z1 + (z2 - z1) * frac;
  const comp = Math.hypot(xe - x1, ze - z1);
  return (
    <mesh position={[(x1 + xe) / 2, y, (z1 + ze) / 2]} rotation={[0, Math.atan2(xe - x1, ze - z1), 0]}>
      <boxGeometry args={[larg, 0.02, comp + larg]} />
      {emissivo ? (
        <meshBasicMaterial color={cor} toneMapped={false} transparent={op < 1} opacity={op} />
      ) : (
        <meshStandardMaterial color={cor} roughness={0.9} transparent={op < 1} opacity={op} />
      )}
    </mesh>
  );
};

// riscos: o corte no asfalto, sempre visível; acesos = destaque amarelo
const Riscos = ({ acesos, t }) => {
  const cor = acesos ? "#facc15" : "#0b0d12";
  const op = acesos ? 0.6 + 0.4 * Math.abs(Math.sin(t * 7)) : 1;
  return (
    <group>
      {segmentos(0).map(([x1, z1, x2, z2], k) => (
        <Barra key={k} x1={x1} z1={z1} x2={x2} z2={z2} larg={0.09} y={0.008} cor={cor} op={op} emissivo={acesos} />
      ))}
      <Barra x1={L.x1} z1={CRUZ.caixa[2]} x2={CRUZ.meia} z2={CRUZ.caixa[2]} larg={0.07} y={0.008} cor={cor} op={op} emissivo={acesos} />
    </group>
  );
};

// fio de cobre (só no raio-X); desenho: 0..1 vai traçando as 3 voltas
const Fio = ({ desenho, cor = "#fb923c" }) => {
  const segs = voltas.flatMap((i) => segmentos(i));
  const n = segs.length;
  return (
    <group>
      {segs.map(([x1, z1, x2, z2], k) => (
        <Barra key={k} x1={x1} z1={z1} x2={x2} z2={z2} larg={0.035} y={0.02} cor={cor} frac={Math.min(1, Math.max(0, desenho * n - k))} emissivo />
      ))}
    </group>
  );
};

// pontos de corrente correndo pelo fio
const Corrente = ({ t, forca }) =>
  forca <= 0
    ? null
    : Array.from({ length: 14 }, (_, k) => {
        const [x, z] = pontoNoLaco(k * (perimetro / 14) + t * 3.2);
        return (
          <mesh key={k} position={[x, 0.05, z]}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshBasicMaterial color="#fef08a" toneMapped={false} transparent opacity={forca} />
          </mesh>
        );
      });

// campo magnético: anéis em volta dos dois lados compridos do laço
const ZS = [7.3, 8.1, 8.9, 9.7, 10.5];
const RAIOS = [0.32, 0.62, 0.92];
const Campo = ({ t, forca, mexe, zCarro }) => {
  if (forca <= 0) return null;
  const aneis = [];
  for (const x of [L.x0, L.x1])
    for (const z of ZS)
      RAIOS.forEach((r, i) => {
        // quanto o carro cobre este anel (0..1)
        const cobre = Math.max(0, Math.min(1, (2.3 - Math.abs(z - zCarro)) / 0.6));
        const d = mexe * cobre;
        const pulso = 1 + 0.06 * Math.sin(t * 6 - i * 1.3 - z);
        const cresce = Math.min(1, forca * 3 - i * 0.6);
        if (cresce <= 0) return;
        const tremor = d > 0 ? Math.sin(t * 30 + z * 3 + i) * 0.04 * d : 0;
        aneis.push(
          <mesh key={`${x}${z}${i}`} position={[x + tremor, 0, z]} scale={[pulso * cresce * (1 + 0.15 * d), pulso * cresce * (1 - 0.45 * d), 1]}>
            <torusGeometry args={[r, 0.022, 6, 40]} />
            <meshBasicMaterial color={d > 0.3 ? "#fb923c" : "#22d3ee"} toneMapped={false} transparent opacity={(0.85 - i * 0.2) * Math.min(1, forca * 2)} />
          </mesh>,
        );
      });
  return <group>{aneis}</group>;
};

// correntes parasitas no fundo do carro (redemoinho laranja)
const Redemoinho = ({ t, forca, zCarro }) =>
  forca <= 0 ? null : (
    <group position={[CRUZ.faixaX, 0.43, zCarro]} rotation={[0, t * 4, 0]}>
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2;
        return (
          <mesh key={k} position={[Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8]} rotation={[Math.PI / 2, 0, -a]}>
            <coneGeometry args={[0.08, 0.24, 3]} />
            <meshBasicMaterial color="#fb923c" toneMapped={false} transparent opacity={forca} />
          </mesh>
        );
      })}
    </group>
  );

// armário do controlador com detector: tela (barra) e lâmpada no topo
const Caixa = ({ raiox, mudanca, detectado, t }) => {
  const [x, , z] = CRUZ.caixa;
  const pisca = detectado ? 0.6 + 0.4 * Math.abs(Math.sin(t * 8)) : 0;
  return (
    <group position={[x, 0.16, z]}>
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[0.6, 1.4, 0.9]} />
        <meshStandardMaterial color={raiox > 0.5 ? "#334155" : "#4b5563"} metalness={0.4} roughness={0.5} />
        {raiox > 0.5 ? <Edges color="#7dd3fc" /> : null}
      </mesh>
      {/* tela na face da rua (-X) */}
      <mesh position={[-0.305, 0.95, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.6, 0.5]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      <mesh position={[-0.31, 0.72 + 0.2 * (0.25 + 0.75 * mudanca), 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.16, 0.4 * (0.25 + 0.75 * mudanca)]} />
        <meshBasicMaterial color={mudanca > 0.5 ? "#4ade80" : "#22d3ee"} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <sphereGeometry args={[0.13, 16, 12]} />
        <meshStandardMaterial color={detectado ? "#4ade80" : "#3f1d1d"} emissive={detectado ? "#4ade80" : "#000"} emissiveIntensity={detectado ? 2.5 * pisca : 0} toneMapped={!detectado} />
      </mesh>
      {detectado ? <pointLight position={[0, 1.7, 0]} color="#4ade80" intensity={2 * pisca} distance={3} /> : null}
    </group>
  );
};

// cabos enterrados: laço → caixa → postes; pulsos (0..1) correm por eles
const CAMINHO_LACO = [
  [L.x1, CRUZ.caixa[2]],
  [CRUZ.caixa[0], CRUZ.caixa[2]],
];
const CAMINHO_POSTES = [
  [CRUZ.caixa[0], CRUZ.caixa[2]],
  [CRUZ.nosso[0], CRUZ.caixa[2]],
  [CRUZ.nosso[0], CRUZ.nosso[2]],
  [CRUZ.nosso[0], CRUZ.cruz[2]],
  [CRUZ.cruz[0], CRUZ.cruz[2]],
];
const ponto = (cam, f) => {
  const comps = cam.slice(1).map((p, i) => Math.hypot(p[0] - cam[i][0], p[1] - cam[i][1]));
  let r = f * comps.reduce((a, b) => a + b, 0);
  for (let i = 0; i < comps.length; i++) {
    if (r <= comps[i]) {
      const k = comps[i] ? r / comps[i] : 0;
      return [cam[i][0] + (cam[i + 1][0] - cam[i][0]) * k, cam[i][1] + (cam[i + 1][1] - cam[i][1]) * k];
    }
    r -= comps[i];
  }
  return cam[cam.length - 1];
};
const Cabos = ({ raiox, pulsoLaco, pulsoPostes }) => {
  if (raiox < 0.5) return null;
  const linhas = (cam, cor) =>
    cam.slice(1).map((p, i) => <Barra key={`${cor}${i}`} x1={cam[i][0]} z1={cam[i][1]} x2={p[0]} z2={p[1]} larg={0.04} y={0.17} cor={cor} op={0.7} emissivo />);
  const bola = (cam, f, cor) => {
    if (f <= 0 || f >= 1) return null;
    const [x, z] = ponto(cam, f);
    return (
      <group position={[x, 0.3, z]}>
        <mesh>
          <sphereGeometry args={[0.16, 14, 10]} />
          <meshBasicMaterial color={cor} toneMapped={false} />
        </mesh>
        <pointLight color={cor} intensity={2.5} distance={2.5} />
      </group>
    );
  };
  return (
    <group>
      {linhas(CAMINHO_LACO, "#fb923c")}
      {linhas(CAMINHO_POSTES, "#64748b")}
      {bola(CAMINHO_LACO, pulsoLaco, "#fef08a")}
      {bola(CAMINHO_POSTES, pulsoPostes, "#4ade80")}
    </group>
  );
};

// postes de luz da rua (clima de noite)
const Postes = () =>
  [
    [-5, 12],
    [5, -12],
    [12, 5],
    [-12, -5],
  ].map(([x, z], i) => (
    <group key={i} position={[x, 0, z]}>
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 6, 8]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[0, 6.05, 0]}>
        <sphereGeometry args={[0.22, 12, 10]} />
        <meshBasicMaterial color="#fff1c1" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 5.8, 0]} color="#ffe2a8" intensity={14} distance={16} />
    </group>
  ));

export const Cruzamento = ({
  t,
  raiox = 0,
  luzNossa = "vermelho",
  luzCruz = "verde",
  desenhoFio = 0,
  corrente = 0,
  campo = 0,
  mexe = 0,
  zCarro = 8.9,
  mudanca = 0,
  detectado = false,
  pulsoLaco = 0,
  pulsoPostes = 0,
  riscosAcesos = false,
  faixaAcesa = 0,
  children,
}) => (
  <group>
    <Ruas raiox={raiox} faixaAcesa={faixaAcesa} t={t} />
    <Predios />
    <Postes />
    <Riscos acesos={riscosAcesos} t={t} />
    {raiox > 0.5 ? <Fio desenho={desenhoFio} cor={mexe > 0.3 ? "#fdba74" : "#fb923c"} /> : null}
    {raiox > 0.5 ? <Corrente t={t} forca={corrente} /> : null}
    {raiox > 0.5 ? <Campo t={t} forca={campo} mexe={mexe} zCarro={zCarro} /> : null}
    {raiox > 0.5 ? <Redemoinho t={t} forca={mexe} zCarro={zCarro} /> : null}
    <Cabos raiox={raiox} pulsoLaco={pulsoLaco} pulsoPostes={pulsoPostes} />
    <Caixa raiox={raiox} mudanca={mudanca} detectado={detectado} t={t} />
    {/* nosso semáforo olha para +Z; o da transversal olha para -X (lâmpadas esféricas, visíveis dos lados) */}
    <group position={CRUZ.nosso}>
      <GrupoFocal estado={luzNossa} rot={0} />
    </group>
    <group position={CRUZ.cruz}>
      <GrupoFocal estado={luzCruz} rot={Math.PI / 2} />
    </group>
    {children}
  </group>
);
