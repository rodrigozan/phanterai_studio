// Airbag em corte (Raio-X 3D · EP08 "Como o airbag abre tão rápido?").
// Palco A: pista de teste (muro, carro de teste sem marca, boneco de teste no volante).
// Palco B: o mecanismo ampliado, visto de lado: sensor de batida com massa e mola, central,
// fio até o volante, gerador de gás (espoleta + pastilhas), bolsa que enche e esvazia, boneco.
// Unidades arbitrárias; o palco B fica em x = CX.
import { Edges, RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

export const CX = 30;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const suave = (u) => {
  const k = clamp01(u);
  return k * k * (3 - 2 * k);
};
export const rampa = (t, a, b) => suave((t - a) / (b - a));

const GAS = "#bae6fd";
const SENSOR = "#22d3ee";
const FOGO = "#f97316";
const DESTAQUE = "#facc15";
const BONECO = "#facc15";
const CINTO = "#ef4444";

const jit = (i, k) => {
  const s = Math.sin(i * 91.7 + k * 13.3) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

const Casca = ({ cor = "#94a3b8", raiox, pos, rot, children, borda = "#7dd3fc", opacMin = 0.14 }) => (
  <mesh position={pos} rotation={rot} renderOrder={3}>
    {children}
    <meshStandardMaterial color={cor} roughness={0.5} metalness={0.4} transparent opacity={1 - (1 - opacMin) * raiox} depthWrite={raiox < 0.3} />
    {raiox > 0.3 ? <Edges color={borda} threshold={20} /> : null}
  </mesh>
);

const Barra = ({ a, b, r = 0.035, children }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const m = va.clone().add(vb).multiplyScalar(0.5);
  return (
    <mesh position={m.toArray()} quaternion={q}>
      <cylinderGeometry args={[r, r, dir.length(), 12]} />
      {children}
    </mesh>
  );
};

const caminho = (pts) => {
  const v = pts.map((p) => new THREE.Vector3(...p));
  const seg = [];
  let total = 0;
  for (let i = 0; i < v.length - 1; i++) {
    const d = v[i].distanceTo(v[i + 1]);
    seg.push([total, d]);
    total += d;
  }
  const em = (s) => {
    const k = Math.min(total - 1e-6, Math.max(0, s));
    let i = seg.findIndex(([ini, d]) => k < ini + d);
    if (i < 0) i = seg.length - 1;
    const f = (k - seg[i][0]) / seg[i][1];
    return v[i].clone().lerp(v[i + 1], f);
  };
  return { total, em, v };
};

const Tubo = ({ pts, r, children }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.1), 80, r, 8, false), [pts, r]);
  return <mesh geometry={geo}>{children}</mesh>;
};

const Massa = ({ cor, brilho = 0 }) => <meshStandardMaterial color={cor} roughness={0.55} metalness={0.1} emissive={brilho > 0 ? cor : "#000000"} emissiveIntensity={brilho} />;

// Boneco de teste sentado, virado para -x. escala e base em coordenadas do grupo.
// inclina: tronco para a frente (0..1); cinto: brilho do cinto (0..1)
const Boneco = ({ inclina = 0, cinto = 0 }) => {
  const tronco = 0.32 * inclina;
  return (
    <group>
      {/* banco */}
      <RoundedBox args={[0.22, 0.75, 0.55]} radius={0.06} position={[0.3, 0.42, 0]} rotation={[0, 0, -0.12]}>
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[0.6, 0.14, 0.55]} radius={0.05} position={[0.02, 0.0, 0]}>
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </RoundedBox>
      {/* pernas */}
      {[-0.13, 0.13].map((z) => (
        <group key={z}>
          <Barra a={[0.05, 0.12, z]} b={[-0.45, 0.14, z]} r={0.075}>
            <Massa cor={BONECO} />
          </Barra>
          <Barra a={[-0.45, 0.14, z]} b={[-0.55, -0.4, z]} r={0.065}>
            <Massa cor={BONECO} />
          </Barra>
        </group>
      ))}
      {/* tronco, cabeça e braços giram juntos a partir do quadril */}
      <group position={[0.08, 0.12, 0]} rotation={[0, 0, tronco]}>
        <mesh position={[0, 0.33, 0]}>
          <capsuleGeometry args={[0.15, 0.32, 6, 16]} />
          <Massa cor={BONECO} />
        </mesh>
        <mesh position={[-0.02, 0.78, 0]}>
          <sphereGeometry args={[0.15, 24, 18]} />
          <Massa cor={BONECO} />
        </mesh>
        {/* marca de teste na cabeça */}
        <mesh position={[-0.02, 0.78, 0.151]}>
          <circleGeometry args={[0.07, 24]} />
          <meshBasicMaterial color="#111827" />
        </mesh>
        <mesh position={[-0.02, 0.78, 0.152]}>
          <ringGeometry args={[0.0, 0.07, 24, 1, 0, Math.PI / 2]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
        {[-0.2, 0.2].map((z) => (
          <group key={z}>
            <Barra a={[0, 0.52, z]} b={[-0.25, 0.28, z]} r={0.055}>
              <Massa cor={BONECO} />
            </Barra>
            <Barra a={[-0.25, 0.28, z]} b={[-0.45, 0.42, z * 0.8]} r={0.05}>
              <Massa cor={BONECO} />
            </Barra>
          </group>
        ))}
        {/* cinto de três pontos */}
        <Barra a={[-0.14, 0.6, 0.15]} b={[-0.2, 0.06, -0.15]} r={0.035}>
          <Massa cor={CINTO} brilho={cinto * 0.9} />
        </Barra>
        <Barra a={[-0.19, 0.05, 0.2]} b={[-0.19, 0.05, -0.2]} r={0.035}>
          <Massa cor={CINTO} brilho={cinto * 0.9} />
        </Barra>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- PALCO A
// s: { carroX, tremor, bolsa (0..1), murcha (0..1), inclina, raiox, cinto }
export const CARRO_X = -2.4;
export const PistaTeste = ({ t, s }) => {
  const rx = s.raiox;
  const tremor = s.tremor * 0.04 * Math.sin(t * 70);
  const b = s.bolsa * (1 - 0.55 * s.murcha);
  return (
    <group>
      {/* chão com faixas */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#1b2447" roughness={0.95} />
      </mesh>
      {[-0.95, 0.95].map((z) => (
        <mesh key={z} position={[-1.5, 0.0, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7, 0.08]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
      ))}
      {/* muro de teste com faixas */}
      <mesh position={[-4.65, 1.1, 0]}>
        <boxGeometry args={[0.7, 2.2, 3.6]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      {[...Array(7)].map((_, i) => (
        <mesh key={i} position={[-4.295, 1.1, -1.5 + i * 0.5]}>
          <boxGeometry args={[0.02, 2.2, 0.5]} />
          <meshStandardMaterial color={i % 2 ? "#111827" : "#facc15"} roughness={0.7} />
        </mesh>
      ))}
      {/* carro de teste (frente para -x) */}
      <group position={[s.carroX + tremor, 0, 0]}>
        <Casca raiox={rx} pos={[0, 0.78, 0]} cor="#e2e8f0" borda="#7dd3fc">
          <boxGeometry args={[3.8, 0.7, 1.5]} />
        </Casca>
        {/* faixas de teste xadrez na lateral */}
        {[...Array(6)].map((_, i) => (
          <mesh key={i} position={[-1.5 + i * 0.6, 0.98, 0.752]}>
            <planeGeometry args={[0.3, 0.3]} />
            <meshBasicMaterial color="#111827" transparent opacity={1 - 0.8 * rx} />
          </mesh>
        ))}
        {/* cabine de vidro */}
        <mesh position={[0.2, 1.48, 0]} renderOrder={4}>
          <boxGeometry args={[1.9, 0.7, 1.4]} />
          <meshStandardMaterial color="#93c5fd" transparent opacity={0.22} roughness={0.1} depthWrite={false} />
          <Edges color="#cbd5e1" threshold={20} />
        </mesh>
        {[-1.2, 1.2].map((x) =>
          [-0.7, 0.7].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.38, z]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.4, 0.4, 0.22, 20]} />
              <meshStandardMaterial color="#0f172a" roughness={0.9} />
            </mesh>
          )),
        )}
        {/* boneco no banco do motorista */}
        <group position={[0.55, 0.95, 0.3]}>
          <Boneco inclina={s.inclina} cinto={s.cinto} />
        </group>
        {/* volante */}
        <group position={[-0.08, 1.38, 0.3]} rotation={[0, 0, -0.4]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.17, 0.028, 10, 32]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 18]} />
            <meshStandardMaterial color={rx > 0.3 ? FOGO : "#334155"} emissive={rx > 0.3 ? FOGO : "#000000"} emissiveIntensity={0.9 * rx} />
          </mesh>
        </group>
        <Barra a={[-0.08, 1.38, 0.3]} b={[-0.6, 1.0, 0.3]} r={0.03}>
          <meshStandardMaterial color="#334155" />
        </Barra>
        {/* bolsa do airbag */}
        {b > 0.02 ? (
          <mesh position={[0.06 + 0.12 * b, 1.42 - 0.08 * s.murcha, 0.3]} scale={[0.22 * b, 0.3 * b * (1 - 0.2 * s.murcha), 0.3 * b]}>
            <sphereGeometry args={[1, 28, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.7} transparent opacity={0.92} />
          </mesh>
        ) : null}
        {/* peças que o raio-X revela: sensor na frente e fio até o volante */}
        {rx > 0.05 ? (
          <group>
            <mesh position={[-1.65, 0.75, 0.3]}>
              <boxGeometry args={[0.2, 0.14, 0.2]} />
              <meshStandardMaterial color={SENSOR} emissive={SENSOR} emissiveIntensity={0.8 * rx} transparent opacity={rx} toneMapped={false} />
            </mesh>
            <Tubo
              pts={[
                [-1.65, 0.75, 0.3],
                [-1.2, 0.62, 0.3],
                [-0.7, 0.75, 0.3],
                [-0.5, 1.02, 0.3],
                [-0.12, 1.34, 0.3],
              ]}
              r={0.018}
            >
              <meshStandardMaterial color={DESTAQUE} emissive={DESTAQUE} emissiveIntensity={0.6 * rx} transparent opacity={rx} toneMapped={false} />
            </Tubo>
          </group>
        ) : null}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- PALCO B
// coordenadas locais (o grupo fica em x = CX)
const HUB = [-0.3, 3.2, 0];
const SENSOR_X = -3.2;
const SENSOR_Y = 0.6;
const ECU = [-3.2, 1.55, 0];
export const PONTOS_B = { HUB, SENSOR: [SENSOR_X, SENSOR_Y, 0], ECU, BOLSA: [1.6, 3.2, 0], BONECO: [4.2, 2.6, 0] };

const FIO = caminho([
  [-2.7, 1.55, 0.1],
  [-1.4, 1.55, 0.1],
  [-1.0, 2.2, 0.1],
  [-0.7, 2.9, 0.1],
  [-0.45, 3.2, 0.1],
]);

// mola em hélice ao longo de +x, comprimento 1 (escala no eixo x)
const useMola = () =>
  useMemo(() => {
    const pts = [];
    const voltas = 7;
    for (let i = 0; i <= 140; i++) {
      const u = i / 140;
      const a = u * voltas * Math.PI * 2;
      pts.push(new THREE.Vector3(u, 0.11 * Math.cos(a), 0.11 * Math.sin(a)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.018, 6, false);
  }, []);

// alvos fixos das partículas de gás dentro da bolsa (esfera unitária)
const ALVOS = [...Array(48)].map((_, i) => {
  const u = (i + 0.5) / 48;
  const th = Math.acos(1 - 2 * u);
  const ph = i * 2.39996;
  const r = 0.35 + 0.55 * Math.abs(jit(i, 9));
  return [r * Math.cos(th), r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph)];
});

export const bolsaB = (s) => {
  const e = s.enche;
  const ov = e >= 1 ? 1 + 0.05 * Math.sin(s.tEnche * 18) * Math.exp(-s.tEnche * 3) : e;
  const sx = 1.3 * ov * (1 - 0.15 * s.esvazia);
  const sy = 1.7 * ov * (1 - 0.3 * s.esvazia);
  return { sx, sy, sz: sy, cx: 0.3 + sx, frente: 0.3 + 2 * sx };
};

// s: { tranco, sinal, espoleta, queima, gas, enche, tEnche, esvazia, afunda, po, passo }
export const AirbagB = ({ t, s }) => {
  const mola = useMola();
  const luz = (p) => s.passo === p;
  const massaX = SENSOR_X + 0.1 - 0.55 * s.tranco;
  const contato = s.tranco > 0.85;
  const bag = bolsaB(s);
  const dxBoneco = -1.5 * s.afunda; // peito encosta na frente da bolsa já murchando
  const pulso = s.sinal > 0 && s.sinal < 1 ? FIO.em(s.sinal * FIO.total) : null;
  const fioAceso = s.sinal > 0;

  const pellets = [];
  for (let camada = 0; camada < 2; camada++)
    for (let i = 0; i < 12; i++) {
      const id = camada * 12 + i;
      const a = (i / 12) * Math.PI * 2 + camada * 0.26;
      const queima = clamp01((s.queima - (id / 24) * 0.6) / 0.4);
      const k = 1 - 0.85 * queima;
      pellets.push(
        <mesh key={id} position={[HUB[0] - 0.12 + camada * 0.24, HUB[1] + 0.33 * Math.cos(a), 0.33 * Math.sin(a)]} rotation={[0, 0, Math.PI / 2]} scale={k}>
          <cylinderGeometry args={[0.085, 0.085, 0.14, 12]} />
          <meshStandardMaterial
            color={queima > 0 && queima < 1 ? FOGO : "#94a3b8"}
            emissive={queima > 0 && queima < 1 ? FOGO : "#000000"}
            emissiveIntensity={queima > 0 && queima < 1 ? 0.8 + 0.4 * Math.abs(Math.sin(t * 30 + id)) : 0}
            toneMapped={false}
          />
        </mesh>,
      );
    }

  // gás dentro do gerador (antes de sair) e jato para dentro da bolsa
  const gas = [];
  if (s.gas > 0 && s.enche < 0.05) {
    const n = Math.round(26 * s.gas);
    for (let i = 0; i < n; i++) {
      const a = t * (3 + jit(i, 1)) + i;
      const r = 0.15 + 0.3 * Math.abs(jit(i, 2));
      gas.push(
        <mesh key={`g${i}`} position={[HUB[0] + 0.25 * jit(i, 3), HUB[1] + r * Math.cos(a), r * Math.sin(a)]}>
          <sphereGeometry args={[0.045, 8, 6]} />
          <meshStandardMaterial color={GAS} emissive={GAS} emissiveIntensity={0.9} toneMapped={false} />
        </mesh>,
      );
    }
  }
  if (s.enche > 0.01 && s.enche < 1 && s.tEnche < 0.4 + 1.8) {
    ALVOS.forEach((alvo, i) => {
      const u = (s.enche * 2.2 + i / ALVOS.length) % 1;
      const p = [
        HUB[0] + 0.3 + (bag.cx + alvo[0] * bag.sx - HUB[0] - 0.3) * u,
        HUB[1] + alvo[1] * bag.sy * u,
        alvo[2] * bag.sz * u,
      ];
      gas.push(
        <mesh key={`j${i}`} position={p}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshStandardMaterial color={GAS} emissive={GAS} emissiveIntensity={0.9} toneMapped={false} />
        </mesh>,
      );
    });
  }

  // jatos de saída pelos furinhos de trás
  const sopro = [];
  const furos = [
    [bag.cx - bag.sx * 0.72, HUB[1] + bag.sy * 0.62, 0.25],
    [bag.cx - bag.sx * 0.72, HUB[1] - bag.sy * 0.62, 0.25],
  ];
  if (s.esvazia > 0 && s.esvazia < 1) {
    furos.forEach((f, j) => {
      for (let i = 0; i < 10; i++) {
        const u = (t * 1.6 + i / 10) % 1;
        const dir = j === 0 ? 1 : -1;
        sopro.push(
          <mesh key={`s${j}${i}`} position={[f[0] - 1.0 * u, f[1] + dir * 0.9 * u, f[2] + 0.3 * jit(i, j)]} scale={0.6 + 1.2 * u}>
            <sphereGeometry args={[0.06, 8, 6]} />
            <meshStandardMaterial color={GAS} emissive={GAS} emissiveIntensity={0.7} transparent opacity={1 - u} toneMapped={false} />
          </mesh>,
        );
      }
    });
  }

  // pó (talco/amido) que sai junto
  const po = [];
  if (s.po > 0) {
    for (let i = 0; i < 70; i++) {
      const sx = jit(i, 11);
      const sy = jit(i, 12);
      const sz = jit(i, 13);
      const espalha = 0.6 + 2.2 * s.po;
      po.push(
        <mesh key={`p${i}`} position={[bag.cx + sx * espalha * 2.2, HUB[1] + sy * espalha * 1.6 + 0.8 * s.po * Math.abs(jit(i, 14)), sz * espalha * 1.5]} scale={0.7 + 0.8 * Math.abs(jit(i, 15))}>
          <sphereGeometry args={[0.09, 8, 6]} />
          <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={0.4} transparent opacity={0.75 * (1 - 0.3 * s.po)} />
        </mesh>,
      );
    }
  }

  return (
    <group position={[CX, 0, 0]}>
      {/* SENSOR DE BATIDA */}
      <Casca raiox={1} pos={[SENSOR_X, SENSOR_Y, 0]} cor="#475569" borda={luz(1) ? SENSOR : "#7dd3fc"} opacMin={0.1}>
        <boxGeometry args={[1.6, 0.8, 0.8]} />
      </Casca>
      <Barra a={[SENSOR_X - 0.75, SENSOR_Y, 0]} b={[SENSOR_X + 0.75, SENSOR_Y, 0]} r={0.025}>
        <meshStandardMaterial color="#64748b" metalness={0.6} />
      </Barra>
      <mesh position={[massaX, SENSOR_Y, 0]}>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <meshStandardMaterial color={SENSOR} emissive={SENSOR} emissiveIntensity={luz(1) ? 0.6 : 0.2} toneMapped={false} />
      </mesh>
      <mesh geometry={mola} position={[massaX + 0.17, SENSOR_Y, 0]} scale={[SENSOR_X + 0.75 - (massaX + 0.17), 1, 1]}>
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[SENSOR_X - 0.72, SENSOR_Y, 0]}>
        <boxGeometry args={[0.06, 0.5, 0.5]} />
        <meshStandardMaterial color={contato ? DESTAQUE : "#b45309"} emissive={contato ? DESTAQUE : "#000000"} emissiveIntensity={contato ? 1 : 0} toneMapped={false} />
      </mesh>
      {/* central (placa) */}
      <mesh position={ECU}>
        <boxGeometry args={[1.1, 0.12, 0.8]} />
        <meshStandardMaterial color="#166534" roughness={0.6} />
      </mesh>
      <mesh position={[ECU[0] - 0.15, ECU[1] + 0.1, 0]}>
        <boxGeometry args={[0.4, 0.1, 0.4]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[ECU[0] + 0.35, ECU[1] + 0.1, 0.25]}>
        <sphereGeometry args={[0.06, 12, 8]} />
        <meshStandardMaterial color={contato ? "#ef4444" : "#450a0a"} emissive={contato ? "#ef4444" : "#000000"} emissiveIntensity={contato ? 1.2 : 0} toneMapped={false} />
      </mesh>
      <Barra a={[SENSOR_X + 0.3, SENSOR_Y + 0.4, 0.1]} b={[ECU[0] + 0.3, ECU[1] - 0.06, 0.1]} r={0.025}>
        <meshStandardMaterial color={contato ? DESTAQUE : "#78716c"} emissive={contato ? DESTAQUE : "#000000"} emissiveIntensity={contato ? 0.7 : 0} toneMapped={false} />
      </Barra>
      {/* fio até o volante */}
      <Tubo pts={FIO.v.map((v) => v.toArray())} r={0.04}>
        <meshStandardMaterial color={fioAceso ? DESTAQUE : "#78716c"} emissive={fioAceso ? DESTAQUE : "#000000"} emissiveIntensity={fioAceso ? (luz(1) ? 0.9 : 0.4) : 0} toneMapped={false} />
      </Tubo>
      {pulso ? (
        <mesh position={pulso.toArray()}>
          <sphereGeometry args={[0.16, 16, 12]} />
          <meshStandardMaterial color="#fff7ae" emissive={DESTAQUE} emissiveIntensity={2} toneMapped={false} />
        </mesh>
      ) : null}
      {/* coluna de direção */}
      <Barra a={[-2.4, 1.3, -0.45]} b={[HUB[0], HUB[1], -0.45]} r={0.16}>
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.5} transparent opacity={0.45} />
      </Barra>
      {/* volante (aro) */}
      <mesh position={HUB} rotation={[0, Math.PI / 2, 0]} renderOrder={3}>
        <torusGeometry args={[1.25, 0.12, 14, 48]} />
        <meshStandardMaterial color="#475569" roughness={0.6} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      {/* capa do miolo do volante */}
      <Casca raiox={1} pos={[HUB[0] - 0.05, HUB[1], 0]} rot={[0, 0, Math.PI / 2]} cor="#334155" borda={luz(2) ? FOGO : "#7dd3fc"} opacMin={0.08}>
        <cylinderGeometry args={[0.8, 0.8, 0.8, 32]} />
      </Casca>
      {/* gerador de gás */}
      <Casca raiox={1} pos={HUB} rot={[0, 0, Math.PI / 2]} cor="#94a3b8" borda={luz(2) ? FOGO : "#cbd5e1"} opacMin={0.2}>
        <cylinderGeometry args={[0.55, 0.55, 0.55, 32]} />
      </Casca>
      <mesh position={HUB} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, 0.5, 14]} />
        <meshStandardMaterial
          color={s.espoleta > 0 ? FOGO : "#78716c"}
          emissive={s.espoleta > 0 ? FOGO : "#000000"}
          emissiveIntensity={s.espoleta * (1.2 + 0.6 * Math.abs(Math.sin(t * 40)))}
          toneMapped={false}
        />
      </mesh>
      {s.espoleta > 0 && s.enche < 0.2
        ? [...Array(10)].map((_, i) => {
            const a = i * 0.63 + t * 9;
            const r = 0.12 + 0.12 * Math.abs(Math.sin(t * 25 + i));
            return (
              <mesh key={`f${i}`} position={[HUB[0] + 0.2 * jit(i, 21), HUB[1] + r * Math.cos(a), r * Math.sin(a)]}>
                <sphereGeometry args={[0.035, 6, 4]} />
                <meshStandardMaterial color="#fde68a" emissive={FOGO} emissiveIntensity={2} toneMapped={false} />
              </mesh>
            );
          })
        : null}
      {pellets}
      {/* bolsa dobrada (antes de encher) */}
      {s.enche < 0.04 ? (
        <group position={[HUB[0] + 0.55, HUB[1], 0]}>
          {[...Array(5)].map((_, i) => (
            <RoundedBox key={i} args={[0.07, 1.0, 1.0]} radius={0.03} position={[i * 0.075, 0, 0]}>
              <meshStandardMaterial color={i % 2 ? "#e2e8f0" : "#f8fafc"} roughness={0.8} />
            </RoundedBox>
          ))}
        </group>
      ) : null}
      {/* bolsa cheia */}
      {s.enche >= 0.04 ? (
        <group position={[bag.cx, HUB[1], 0]} scale={[bag.sx, bag.sy, bag.sz]}>
          <mesh renderOrder={5}>
            <sphereGeometry args={[1, 40, 28]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.7} transparent opacity={0.42} depthWrite={false} emissive={luz(3) || luz(4) ? "#38bdf8" : "#000000"} emissiveIntensity={0.12} />
          </mesh>
          <mesh renderOrder={6}>
            <sphereGeometry args={[1.002, 16, 10]} />
            <meshBasicMaterial color="#7dd3fc" wireframe transparent opacity={0.28} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
      {/* furinhos de saída */}
      {s.enche >= 1
        ? furos.map((f, i) => (
            <mesh key={`h${i}`} position={f}>
              <sphereGeometry args={[0.09, 12, 8]} />
              <meshStandardMaterial color="#0f172a" emissive={luz(4) ? DESTAQUE : "#000000"} emissiveIntensity={luz(4) ? 0.8 : 0} toneMapped={false} />
            </mesh>
          ))
        : null}
      {gas}
      {sopro}
      {po}
      {/* boneco ampliado */}
      <group position={[4.4 + dxBoneco, 1.85, 0]} scale={2.4}>
        <Boneco inclina={s.afunda} cinto={s.cinto ?? 0} />
      </group>
    </group>
  );
};
