// Caminho do esgoto em corte (Raio-X 3D · EP03 "Para onde vai a água quando você dá descarga?").
// Banheiro com vaso (sifão à mostra), cano sob o piso, caixa de inspeção, rede da rua,
// estação de tratamento (grade, caixa de areia, tanque de aeração, decantador) e rio.
// Unidades ~0,6 m. O corte é no plano z = -0.3 (onde passam os canos); a câmera fica em +z.
import { Edges } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

export const Z_CANO = -0.3;

// ---- caminho da água: do vaso até a entrada da estação ----
const PONTOS = [
  [0, 0.6, 0.16], // superfície da água no vaso
  [0, 0.36, 0.12],
  [0, 0.27, -0.04], // fundo do sifão (fecho hídrico)
  [0, 0.56, -0.2], // crista do sifão
  [0, 0.42, -0.34],
  [0, 0.05, Z_CANO], // saída do vaso no piso
  [0, -0.55, Z_CANO],
  [0.5, -0.95, Z_CANO],
  [3, -1.12, Z_CANO],
  [7, -1.35, Z_CANO], // caixa de inspeção
  [9, -1.95, Z_CANO],
  [11, -2.6, Z_CANO], // poço de visita / rede da rua
  [20, -2.78, Z_CANO],
  [30, -2.96, Z_CANO],
  [40, -3.14, Z_CANO],
  [44.2, -3.0, Z_CANO], // entrada da estação
];
export const CAMINHO = new THREE.CatmullRomCurve3(PONTOS.map((p) => new THREE.Vector3(...p)), false, "centripetal");
const AMOSTRAS = Array.from({ length: 3001 }, (_, i) => CAMINHO.getPointAt(i / 3000));
export const uDe = ([x, y, z]) => {
  let melhor = 0;
  let d = Infinity;
  AMOSTRAS.forEach((p, i) => {
    const e = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2;
    if (e < d) {
      d = e;
      melhor = i / 3000;
    }
  });
  return melhor;
};
export const U = {
  crista: uDe(PONTOS[3]),
  piso: uDe(PONTOS[5]),
  curva: uDe(PONTOS[7]),
  casa: uDe(PONTOS[8]),
  caixa: uDe(PONTOS[9]),
  rede: uDe(PONTOS[11]),
};
export const pontoEm = (u) => CAMINHO.getPointAt(Math.min(1, Math.max(0, u)));

const tubo = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), 64, r, 14, false);

const Cano = ({ pts, r, raiox, cor = "#cbd5e1", destaque = 0, t = 0 }) => {
  const geo = useMemo(() => tubo(pts, r), [pts, r]);
  return (
    <mesh geometry={geo} renderOrder={3}>
      <meshStandardMaterial
        color={destaque > 0 ? "#facc15" : raiox > 0.5 ? "#7dd3fc" : cor}
        emissive={destaque > 0 ? "#facc15" : "#0ea5e9"}
        emissiveIntensity={destaque > 0 ? destaque * (0.35 + 0.25 * Math.abs(Math.sin(t * 6))) : 0.15 * raiox}
        roughness={0.35}
        metalness={0.1}
        transparent
        opacity={1 - 0.62 * raiox}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

const Material = ({ cor, raiox, min = 0.12, edges = true }) => (
  <>
    <meshStandardMaterial color={cor} roughness={0.85} transparent={raiox > 0.01} opacity={1 - (1 - min) * raiox} depthWrite={raiox < 0.3} />
    {edges && raiox > 0.05 ? <Edges color="#7dd3fc" transparent opacity={0.8 * raiox} /> : null}
  </>
);

// ---------------- banheiro e vaso ----------------
const perfilBacia = [
  [0.0, 0.3],
  [0.12, 0.3],
  [0.2, 0.36],
  [0.3, 0.5],
  [0.36, 0.68],
  [0.38, 0.8],
  [0.4, 0.82],
];

export const Vaso = ({ raiox, nivel = 0.6, tanque = 1, botao = 0, sifaoAceso = 0, t = 0 }) => {
  const bacia = useMemo(() => new THREE.LatheGeometry(perfilBacia.map(([r, y]) => new THREE.Vector2(r, y)), 40), []);
  const louca = (
    <meshStandardMaterial
      color={raiox > 0.5 ? "#bae6fd" : "#f8fafc"}
      roughness={0.25}
      transparent={raiox > 0.01}
      opacity={1 - 0.8 * raiox}
      depthWrite={raiox < 0.3}
      side={THREE.DoubleSide}
    />
  );
  const rAgua = 0.12 + ((nivel - 0.3) / 0.52) * 0.26;
  return (
    <group position={[0, 0, 0.12]}>
      <mesh geometry={bacia}>{louca}</mesh>
      {/* pé */}
      <mesh position={[0, 0.15, -0.12]}>
        <cylinderGeometry args={[0.2, 0.24, 0.3, 24]} />
        {louca}
      </mesh>
      {/* assento */}
      <mesh position={[0, 0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.33, 0.05, 10, 32]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} transparent={raiox > 0.01} opacity={1 - 0.7 * raiox} />
      </mesh>
      {/* caixa acoplada */}
      <mesh position={[0, 1.12, -0.5]}>
        <boxGeometry args={[0.74, 0.62, 0.26]} />
        {louca}
      </mesh>
      {/* água da caixa (some na descarga) */}
      {raiox > 0.05 && tanque > 0.02 ? (
        <mesh position={[0, 0.84 + 0.25 * tanque, -0.5]}>
          <boxGeometry args={[0.66, 0.5 * tanque, 0.2]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.4} transparent opacity={0.75} toneMapped={false} />
        </mesh>
      ) : null}
      <mesh position={[0.15, 1.45 - 0.03 * botao, -0.5]}>
        <cylinderGeometry args={[0.07, 0.07, 0.04, 20]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* água do vaso */}
      <mesh position={[0, nivel, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[rAgua, 32]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.35 + 0.4 * sifaoAceso} transparent opacity={0.85} toneMapped={false} />
      </mesh>
      {/* sifão (só no raio-X) */}
      {raiox > 0.05 ? (
        <group position={[0, 0, -0.12]}>
          <Cano pts={PONTOS.slice(1, 7)} r={0.075} raiox={raiox} destaque={sifaoAceso} t={t} />
        </group>
      ) : null}
    </group>
  );
};

export const Banheiro = ({ raiox }) => (
  <group>
    {/* piso */}
    <mesh position={[0.5, -0.15, -0.2]}>
      <boxGeometry args={[7, 0.3, 3.6]} />
      <Material cor="#cbd5e1" raiox={raiox} min={0.18} />
    </mesh>
    {/* azulejo da parede do fundo */}
    <mesh position={[0.5, 1.6, -2]}>
      <boxGeometry args={[7, 3.2, 0.12]} />
      <Material cor="#a7c4d9" raiox={raiox} min={0.25} edges={false} />
    </mesh>
    {Array.from({ length: 7 }, (_, i) => (
      <mesh key={i} position={[-2.9 + i, 1.6, -1.93]}>
        <boxGeometry args={[0.02, 3.2, 0.01]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.6 * (1 - raiox)} />
      </mesh>
    ))}
    <mesh position={[-3, 1.6, -0.2]}>
      <boxGeometry args={[0.12, 3.2, 3.6]} />
      <Material cor="#94b3c9" raiox={raiox} min={0.2} edges={false} />
    </mesh>
    {/* tapete e lixeira */}
    <mesh position={[-1.0, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.0, 0.7]} />
      <meshStandardMaterial color="#f472b6" transparent opacity={1 - 0.7 * raiox} />
    </mesh>
    <mesh position={[0.9, 0.25, -0.6]}>
      <cylinderGeometry args={[0.16, 0.13, 0.5, 18]} />
      <meshStandardMaterial color="#64748b" transparent opacity={1 - 0.7 * raiox} />
    </mesh>
  </group>
);

// ---------------- subsolo, rua, casas ----------------
export const Bairro = ({ raiox, t, casasAcesas = 0 }) => (
  <group>
    {/* terra em corte */}
    <mesh position={[18, -2.4, -0.9]} renderOrder={-1}>
      <boxGeometry args={[48, 4.5, 3.8]} />
      <meshStandardMaterial color="#5a3519" roughness={1} transparent={raiox > 0.01} opacity={1 - 0.9 * raiox} depthWrite={raiox < 0.3} />
      {raiox > 0.05 ? <Edges color="#f59e0b" transparent opacity={0.5 * raiox} /> : null}
    </mesh>
    {/* camadas da terra (linhas) */}
    {raiox > 0.05
      ? [-1.2, -2.2, -3.4].map((y) => (
          <mesh key={y} position={[18, y, 1.02]}>
            <boxGeometry args={[48, 0.02, 0.01]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.3 * raiox} />
          </mesh>
        ))
      : null}
    {/* gramado e rua */}
    <mesh position={[23, 0.01, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[38, 3.8]} />
      <meshStandardMaterial color="#3f7d3a" roughness={1} />
    </mesh>
    <mesh position={[11, 0.02, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4.2, 3.8]} />
      <meshStandardMaterial color="#2b2f3f" roughness={0.95} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[11, 0.03, -0.9 + s * 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.6, 0.1]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>
    ))}
    {/* tampa do poço de visita */}
    <mesh position={[11, 0.04, Z_CANO]}>
      <cylinderGeometry args={[0.45, 0.45, 0.04, 24]} />
      <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.5} />
    </mesh>
    <mesh position={[11, -1.2, Z_CANO]}>
      <cylinderGeometry args={[0.5, 0.5, 2.4, 20, 1, true]} />
      <meshStandardMaterial color="#94a3b8" transparent opacity={1 - 0.7 * raiox} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    {/* caixa de inspeção */}
    <mesh position={[7, -1.2, Z_CANO]}>
      <boxGeometry args={[0.8, 0.7, 0.8]} />
      <meshStandardMaterial color="#9ca3af" transparent opacity={1 - 0.65 * raiox} depthWrite={false} />
      {raiox > 0.05 ? <Edges color="#e2e8f0" transparent opacity={0.8 * raiox} /> : null}
    </mesh>
    {/* canos */}
    <Cano pts={PONTOS.slice(5, 10)} r={0.1} raiox={raiox} />
    <Cano pts={PONTOS.slice(9, 12)} r={0.1} raiox={raiox} />
    <Cano pts={[[11, -2.6, Z_CANO], ...PONTOS.slice(12, 16)]} r={0.36} raiox={raiox} cor="#9ca3af" />
    {/* casas do bairro, cada uma ligada à rede */}
    {CASAS.map((c, i) => (
      <group key={i}>
        <group position={[c.x, 0, -1.2]}>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[3.2, 2.2, 2.4]} />
            <meshStandardMaterial color={c.cor} roughness={0.8} />
          </mesh>
          <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[2.5, 1.2, 4]} />
            <meshStandardMaterial color="#9a3412" roughness={0.8} />
          </mesh>
          {[-0.8, 0.8].map((dx) => (
            <mesh key={dx} position={[dx, 1.3, 1.21]}>
              <planeGeometry args={[0.6, 0.6]} />
              <meshStandardMaterial color="#fde68a" emissive="#fde68a" emissiveIntensity={0.4 + casasAcesas} />
            </mesh>
          ))}
        </group>
        <Cano pts={[[c.x, 0, Z_CANO], [c.x, -1.0, Z_CANO], [c.x + 0.8, c.yRede + 0.4, Z_CANO]]} r={0.08} raiox={raiox} />
      </group>
    ))}
    {/* casa do Davi (por fora, só telhado e parede do fundo) */}
    <mesh position={[0.5, 3.6, -1.2]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[5.2, 1.6, 4]} />
      <meshStandardMaterial color="#b45309" roughness={0.8} transparent opacity={1 - 0.8 * raiox} />
    </mesh>
    {/* setas de gravidade ao longo da rede */}
    {raiox > 0.05
      ? [14, 22, 30, 38].map((x, i) => (
          <mesh key={x} position={[x + ((t * 2 + i * 0.3) % 1.5), -2.05 - (x - 11) * 0.018, Z_CANO + 0.6]} rotation={[0, 0, -Math.PI / 2 - 0.02]}>
            <coneGeometry args={[0.22, 0.5, 3]} />
            <meshBasicMaterial color="#facc15" transparent opacity={0.9 * raiox} toneMapped={false} />
          </mesh>
        ))
      : null}
  </group>
);

export const CASAS = [
  { x: 16.5, cor: "#93c5fd", yRede: -2.75 },
  { x: 24.5, cor: "#fca5a5", yRede: -2.88 },
  { x: 33, cor: "#86efac", yRede: -3.04 },
];

// ---------------- estação de tratamento e rio ----------------
export const ETE = { grade: 47, areia: 52, aeracao: 59, decantador: 68, rio: 92, sujo: 98.5 };
const AGUA_Y = -2.75;
const RIO_Y = -3.6;

const Tanque = ({ x, larg, prof = 1.6, z = -0.4, zLarg = 2.6, agua = "#0ea5e9", opAgua = 0.55 }) => (
  <group position={[x, 0, z]}>
    {/* paredes de concreto (frente aberta = corte) */}
    <mesh position={[0, -2.5 - prof / 2, -zLarg / 2]}>
      <boxGeometry args={[larg, prof + 0.3, 0.15]} />
      <meshStandardMaterial color="#9ca3af" roughness={0.9} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[(s * larg) / 2, -2.5 - prof / 2, 0]}>
        <boxGeometry args={[0.15, prof + 0.3, zLarg]} />
        <meshStandardMaterial color="#a1a1aa" roughness={0.9} />
      </mesh>
    ))}
    <mesh position={[0, -2.5 - prof - 0.1, 0]}>
      <boxGeometry args={[larg, 0.2, zLarg]} />
      <meshStandardMaterial color="#71717a" roughness={0.9} />
    </mesh>
    <mesh position={[0, -2.5 - prof / 2, zLarg / 2]}>
      <boxGeometry args={[larg, prof + 0.3, 0.05]} />
      <meshStandardMaterial color="#bae6fd" transparent opacity={0.12} depthWrite={false} />
      <Edges color="#7dd3fc" />
    </mesh>
    {/* água */}
    <mesh position={[0, AGUA_Y - (prof - 0.25) / 2 + 0.0, 0]}>
      <boxGeometry args={[larg - 0.16, prof - 0.25, zLarg - 0.16]} />
      <meshStandardMaterial color={agua} transparent opacity={opAgua * 0.45} depthWrite={false} />
    </mesh>
    <mesh position={[0, AGUA_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[larg - 0.16, zLarg - 0.16]} />
      <meshStandardMaterial color={agua} transparent opacity={opAgua} depthWrite={false} />
    </mesh>
  </group>
);

const Peixe = ({ cor = "#f97316", triste = 0 }) => (
  <group>
    <mesh scale={[0.5, 0.26, 0.16]}>
      <sphereGeometry args={[1, 20, 14]} />
      <meshStandardMaterial color={cor} roughness={0.5} />
    </mesh>
    <mesh position={[-0.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.3]}>
      <coneGeometry args={[0.22, 0.3, 3]} />
      <meshStandardMaterial color={cor} roughness={0.5} />
    </mesh>
    {[-1, 1].map((s) => (
      <group key={s} position={[0.32, 0.07, 0.12 * s]}>
        <mesh>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.02, -0.01 * triste, 0.03 * s]}>
          <sphereGeometry args={[0.03, 8, 6]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </group>
    ))}
  </group>
);

const PEIXES = [
  { x: 86, z: -0.9, f: 0 },
  { x: 89, z: 0.4, f: 1.3 },
  { x: 93, z: -1.6, f: 2.1 },
  { x: 95.5, z: 0.2, f: 0.7 },
  { x: 97, z: -1.0, f: 2.9 },
];

const rand = (k) => {
  const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const BOLHAS = Array.from({ length: 60 }, (_, i) => ({ x: ETE.aeracao - 3.6 + rand(i) * 7.2, z: -1.6 + rand(i + 99) * 2.4, f: rand(i + 7) }));
const BACTERIAS = Array.from({ length: 10 }, (_, i) => ({ x: ETE.aeracao - 3.2 + (i % 5) * 1.6, y: -3.2 - (i < 5 ? 0 : 0.55), z: -0.2 + (i % 2) * 0.5, f: rand(i + 31) * 6 }));
const AREIA = Array.from({ length: 30 }, (_, i) => ({ x: ETE.areia - 1.4 + rand(i + 3) * 2.8, z: -1.0 + rand(i + 5) * 1.6, f: rand(i + 11) }));
const LIXO = [
  { cor: "#f8fafc", s: [0.35, 0.04, 0.3], z: -0.9 },
  { cor: "#ef4444", s: [0.2, 0.08, 0.12], z: -0.3 },
  { cor: "#22c55e", s: [0.12, 0.3, 0.12], z: 0.2 },
  { cor: "#f8fafc", s: [0.3, 0.04, 0.25], z: -0.55 },
  { cor: "#a855f7", s: [0.18, 0.06, 0.18], z: 0.55 },
  { cor: "#facc15", s: [0.1, 0.1, 0.25], z: -1.2 },
];

// comida: 0..1 (quanto da sujeira as bactérias já comeram); mancha: 0..1 (esgoto sem tratamento no rio)
export const Estacao = ({ t, lixo = 1, comida = 0, mancha = 0, fuga = 0 }) => (
  <group>
    {/* terreno mais baixo */}
    <mesh position={[61, -4.5, -4.0]}>
      <boxGeometry args={[38, 4, 4]} />
      <meshStandardMaterial color="#5b3a24" roughness={1} />
    </mesh>
    <mesh position={[61, -2.49, -4.0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[38, 4]} />
      <meshStandardMaterial color="#4d7c3a" roughness={1} />
    </mesh>
    <mesh position={[61, -4.75, -0.1]}>
      <boxGeometry args={[38, 0.5, 3.8]} />
      <meshStandardMaterial color="#5b3a24" roughness={1} />
    </mesh>
    <mesh position={[61, -3.6, -0.1]}>
      <boxGeometry args={[38, 2.2, 3.8]} />
      <meshStandardMaterial color="#7c4a26" roughness={1} transparent opacity={0.16} depthWrite={false} />
      <Edges color="#f59e0b" transparent opacity={0.45} />
    </mesh>
    <mesh position={[110, -4.5, -1.5]}>
      <boxGeometry args={[12, 4, 6]} />
      <meshStandardMaterial color="#5b3a24" roughness={1} />
    </mesh>
    <mesh position={[110, -2.49, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[12, 6]} />
      <meshStandardMaterial color="#4d7c3a" roughness={1} />
    </mesh>
    {/* 1) canal com grade */}
    <Tanque x={ETE.grade} larg={5.4} prof={0.9} zLarg={1.6} z={Z_CANO} />
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[ETE.grade + 0.6, -2.9, Z_CANO - 0.7 + i * 0.175]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[0.05, 1.1, 0.05]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
      </mesh>
    ))}
    {LIXO.map((l, i) => (
      <mesh key={i} position={[ETE.grade + 0.35 - 0.12 * (i % 2), AGUA_Y + 0.02 + 0.03 * Math.sin(t * 3 + i), Z_CANO + l.z * 0.55]} rotation={[0.3 * i, 0.5 * i, 0.2]} scale={lixo}>
        <boxGeometry args={l.s} />
        <meshStandardMaterial color={l.cor} roughness={0.6} />
      </mesh>
    ))}
    {Array.from({ length: 14 }, (_, i) => {
      const k = (t * 0.5 + i / 14) % 1;
      return (
        <mesh key={i} position={[ETE.grade - 2.6 + 5.2 * k, AGUA_Y - 0.04, Z_CANO - 0.5 + rand(i) * 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.5, 0.05]} />
          <meshBasicMaterial color="#e0f2fe" transparent opacity={0.6} />
        </mesh>
      );
    })}
    {/* 2) caixa de areia */}
    <Tanque x={ETE.areia} larg={3.6} prof={1.5} zLarg={2.2} z={Z_CANO} agua="#38bdf8" />
    {AREIA.map((a, i) => {
      const k = (t * 0.45 + a.f) % 1;
      return (
        <mesh key={i} position={[a.x, AGUA_Y - 0.1 - 1.1 * k, Z_CANO + a.z * 0.6]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color="#d6a35c" />
        </mesh>
      );
    })}
    <mesh position={[ETE.areia, -4.0, Z_CANO]} scale={[1.6, 0.35, 0.9]}>
      <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#c2924f" roughness={1} />
    </mesh>
    {/* 3) tanque de aeração: bolhas de ar e bactérias comendo a sujeira */}
    <Tanque x={ETE.aeracao} larg={8} prof={1.7} zLarg={3} z={Z_CANO} agua="#7c9a5a" opAgua={0.5} />
    {BOLHAS.map((b, i) => {
      const k = (t * 0.8 + b.f) % 1;
      return (
        <mesh key={i} position={[b.x + 0.08 * Math.sin(t * 5 + i), -4.1 + 1.35 * k, Z_CANO + b.z * 0.9]}>
          <sphereGeometry args={[0.05 + 0.04 * k, 8, 6]} />
          <meshStandardMaterial color="#f0f9ff" transparent opacity={0.85} />
        </mesh>
      );
    })}
    {BACTERIAS.map((b, i) => {
      const cresce = 1 + 0.35 * comida;
      return (
        <group key={i} position={[b.x + 0.15 * Math.sin(t * 1.3 + b.f), b.y + 0.1 * Math.sin(t * 2 + b.f), Z_CANO + b.z]} scale={0.22 * cresce}>
          <mesh scale={[1.25, 0.85, 0.9]} rotation={[0, 0, Math.sin(t * 3 + b.f) * 0.3]}>
            <sphereGeometry args={[1, 18, 14]} />
            <meshStandardMaterial color="#4ade80" emissive="#16a34a" emissiveIntensity={0.4} roughness={0.5} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0.55, 0.35, 0.4 * s]}>
              <sphereGeometry args={[0.22, 10, 8]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          ))}
          <mesh position={[0.95, -0.15, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.5, 0.25 + 0.25 * Math.abs(Math.sin(t * 9 + b.f)), 0.5]}>
            <torusGeometry args={[0.35, 0.1, 6, 14, Math.PI]} />
            <meshStandardMaterial color="#14532d" />
          </mesh>
          {/* sujeira em volta (vai sumindo) */}
          {[0, 1, 2].map((j) => {
            const a = t * 1.5 + j * 2.1 + b.f;
            const r = 2.2 - 0.9 * comida;
            return (
              <mesh key={j} position={[r * Math.cos(a), r * 0.6 * Math.sin(a), 0.3]} scale={Math.max(0.001, 1 - comida * (0.75 + 0.1 * j))}>
                <dodecahedronGeometry args={[0.38, 0]} />
                <meshStandardMaterial color="#78350f" roughness={0.9} />
              </mesh>
            );
          })}
        </group>
      );
    })}
    {/* 4) decantador redondo */}
    <group position={[ETE.decantador, 0, Z_CANO - 0.4]}>
      <mesh position={[0, -3.25, 0]}>
        <cylinderGeometry args={[2.6, 2.6, 1.6, 40, 1, true]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.9} side={THREE.DoubleSide} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh position={[0, AGUA_Y + 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.5, 40]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, AGUA_Y + 0.32, 0]} rotation={[0, t * 0.6, 0]}>
        <boxGeometry args={[5.0, 0.08, 0.14]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>
      <mesh position={[0, -3.95, 0]}>
        <coneGeometry args={[2.4, 0.5, 32]} />
        <meshStandardMaterial color="#713f12" roughness={1} />
      </mesh>
    </group>
    {/* cano de saída da água tratada até o rio */}
    <Cano pts={[[ETE.decantador + 2.6, -2.9, Z_CANO], [76, -3.0, Z_CANO], [81.5, -3.05, Z_CANO]]} r={0.25} raiox={0.4} cor="#9ca3af" />
    {Array.from({ length: 16 }, (_, i) => {
      const k = (t * 1.1 + i / 16) % 1;
      return (
        <mesh key={i} position={[81.6 + 0.6 * k, -3.05 - 0.55 * k * k, Z_CANO + 0.1 * Math.sin(i)]}>
          <sphereGeometry args={[0.08, 8, 6]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.6} toneMapped={false} />
        </mesh>
      );
    })}
    {/* rio */}
    <mesh position={[ETE.rio, RIO_Y - 0.9, -1.5]}>
      <boxGeometry args={[24, 1.6, 6]} />
      <meshStandardMaterial color="#3f2a1a" roughness={1} />
    </mesh>
    <mesh position={[ETE.rio, RIO_Y, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[24, 6]} />
      <meshStandardMaterial color="#1d6fd8" transparent opacity={0.62} roughness={0.2} metalness={0.1} depthWrite={false} />
    </mesh>
    {Array.from({ length: 18 }, (_, i) => {
      const k = (t * 0.25 + i / 18) % 1;
      return (
        <mesh key={i} position={[80.5 + 23 * k, RIO_Y + 0.01, -3.8 + rand(i + 50) * 4.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.8, 0.05]} />
          <meshBasicMaterial color="#dbeafe" transparent opacity={0.5} />
        </mesh>
      );
    })}
    {/* cano de outro bairro, sem tratamento */}
    <Cano pts={[[104, -2.8, Z_CANO], [101, -2.95, Z_CANO], [ETE.sujo, -3.05, Z_CANO]]} r={0.3} raiox={0} cor="#57534e" />
    {Array.from({ length: 16 }, (_, i) => {
      const k = (t * 1.1 + i / 16) % 1;
      return (
        <mesh key={i} position={[ETE.sujo - 0.5 * k, -3.05 - 0.55 * k * k, Z_CANO + 0.1 * Math.sin(i)]}>
          <sphereGeometry args={[0.09, 8, 6]} />
          <meshStandardMaterial color="#78350f" roughness={0.8} />
        </mesh>
      );
    })}
    {mancha > 0.01 ? (
      <mesh position={[ETE.sujo - 2.2 * mancha, RIO_Y + 0.02, Z_CANO - 0.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.3, 1, 1]}>
        <circleGeometry args={[0.6 + 2.8 * mancha, 36]} />
        <meshStandardMaterial color="#6b4423" transparent opacity={0.8} roughness={0.9} depthWrite={false} />
      </mesh>
    ) : null}
    {PEIXES.map((p, i) => {
      const perto = Math.abs(p.x - ETE.sujo) < 6;
      const foge = perto ? fuga : 0;
      const x = p.x + 0.6 * Math.sin(t * 0.8 + p.f) - foge * 7;
      const vira = foge > 0.02 ? Math.PI : Math.cos(t * 0.8 + p.f) > 0 ? 0 : Math.PI;
      return (
        <group key={i} position={[x, RIO_Y - 0.25 + 0.06 * Math.sin(t * 3 + p.f), p.z]} rotation={[0, vira, 0.1 * Math.sin(t * 6 + p.f)]}>
          <Peixe cor={i % 2 ? "#fb923c" : "#facc15"} triste={perto ? mancha : 0} />
        </group>
      );
    })}
  </group>
);
