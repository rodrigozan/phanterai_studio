// Bico da bomba de combustível em corte (Raio-X 3D · EP06 "Como a bomba do posto sabe que o tanque encheu?").
// Palco A: posto (carro, bomba, bico no tanque). Palco B: o bico ampliado em raio-X, na vertical:
// tanque embaixo, gargalo, ponta do bico com o furo sensor, tubinho de ar, Venturi, câmara com membrana,
// trava e válvula com mola. Unidades arbitrárias (~0,6 m no palco A; ampliado no palco B).
import { Edges, RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

export const CX = 30; // palco B fica em x = 30
const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const suave = (u) => {
  const k = clamp01(u);
  return k * k * (3 - 2 * k);
};
export const rampa = (t, a, b) => suave((t - a) / (b - a));

const AMBAR = "#f59e0b";
const AR = "#e0f2fe";
const SENSOR = "#22d3ee";
const DESTAQUE = "#facc15";

const Casca = ({ cor = "#94a3b8", raiox, args, pos, rot, children, borda = "#7dd3fc" }) => (
  <mesh position={pos} rotation={rot} renderOrder={3}>
    {children}
    <meshStandardMaterial color={cor} roughness={0.5} metalness={0.5} transparent opacity={1 - 0.86 * raiox} depthWrite={raiox < 0.3} />
    {raiox > 0.3 ? <Edges color={borda} threshold={20} /> : null}
  </mesh>
);

const Brilho = ({ ativo, t, cor = DESTAQUE }) => (
  <meshStandardMaterial
    color={ativo ? cor : "#cbd5e1"}
    emissive={ativo ? cor : "#000000"}
    emissiveIntensity={ativo ? 0.6 + 0.4 * Math.abs(Math.sin(t * 6)) : 0}
    roughness={0.4}
    metalness={0.5}
  />
);

// poligonal: posição a uma distância s ao longo dos pontos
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
  return { total, em };
};

const Barra = ({ a, b, r = 0.035, children }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const m = va.clone().add(vb).multiplyScalar(0.5);
  return (
    <mesh position={m.toArray()} quaternion={q}>
      <cylinderGeometry args={[r, r, dir.length(), 10]} />
      {children}
    </mesh>
  );
};

const jit = (i, k) => {
  const s = Math.sin(i * 91.7 + k * 13.3) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

// ---------------------------------------------------------------- PALCO B
const FUNDO_TANQUE = -3.4;
const TOPO_TANQUE = -0.5;
const PONTA = 0.4; // ponta do bico (saída do combustível)
const FURO = 0.62; // furo sensor
const Y_CANO = 3.3; // eixo do canal de combustível no corpo do bico

// perfil do Venturi (raio x posição), girado em torno do eixo x
const perfil = [
  [0.38, 5.0],
  [0.38, 2.7],
  [0.3, 2.3],
  [0.15, 1.85],
  [0.15, 1.2],
  [0.3, 0.7],
  [0.38, 0.35],
].map(([r, x]) => new THREE.Vector2(r, x));

const CAMINHO_AR = caminho([
  [0.0, FURO, 1.0],
  [0.0, FURO, 0.3],
  [0.0, FURO, 0.25],
  [0.0, 2.6, 0.25],
  [0.0, 2.9, 0.55],
  [0.0, 4.35, 0.55],
  [0.7, 4.35, 0.45],
  [1.5, 4.3, 0.0],
  [1.5, 3.5, 0.0],
  [1.5, Y_CANO, 0.0],
]);

export const Combustivel = ({ nivel }) => {
  const caixa = Math.min(nivel, TOPO_TANQUE) - FUNDO_TANQUE;
  const pescoco = Math.max(0, nivel - TOPO_TANQUE);
  const mat = <meshStandardMaterial color={AMBAR} emissive="#b45309" emissiveIntensity={0.5} transparent opacity={0.8} roughness={0.3} />;
  return (
    <group>
      {caixa > 0.01 ? (
        <mesh position={[0, FUNDO_TANQUE + caixa / 2, 0]}>
          <boxGeometry args={[3.0, caixa, 1.3]} />
          {mat}
        </mesh>
      ) : null}
      {pescoco > 0.01 ? (
        <mesh position={[0, TOPO_TANQUE + pescoco / 2, 0]}>
          <cylinderGeometry args={[0.5, 0.5, pescoco, 24]} />
          {mat}
        </mesh>
      ) : null}
      <mesh position={[0, nivel, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[nivel > TOPO_TANQUE ? 0.5 : 1.4, 28]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.55} toneMapped={false} />
      </mesh>
    </group>
  );
};

// s: estado {nivel, cobre, dip, pino, fecha, ar, fluxo, passo, espuma}
export const BicoB = ({ t, s }) => {
  const passo = s.passo;
  const luz = (p) => passo === p;
  const poppetX = 4.05 - 0.75 * s.fecha;
  const molaIni = poppetX + 0.4;
  const molaLen = Math.max(0.2, 4.9 - molaIni);
  const pinoY = Y_CANO + 0.6 * s.pino;
  const dipY = 4.65 - 0.28 * s.dip;
  const mola = useMemo(() => {
    const pts = [];
    const voltas = 7;
    for (let i = 0; i <= voltas * 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      pts.push(new THREE.Vector3(i / (voltas * 16), 0.16 * Math.cos(a), 0.16 * Math.sin(a)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.035, 6, false);
  }, []);
  const lathe = useMemo(() => new THREE.LatheGeometry(perfil, 28), []);
  const trilhaFluido = useMemo(() => {
    const fim = Math.max(s.nivel, -3.2);
    return caminho([
      [6.2, Y_CANO, 0],
      [0, Y_CANO, 0],
      [0, PONTA, 0],
      [0, Math.min(PONTA - 0.05, fim), 0],
    ]);
  }, [s.nivel]);

  return (
    <group position={[CX, 0, 0]}>
      {/* tanque do carro */}
      <Casca raiox={1} pos={[0, (FUNDO_TANQUE + TOPO_TANQUE) / 2, 0]}>
        <boxGeometry args={[3.2, TOPO_TANQUE - FUNDO_TANQUE + 0.1, 1.5]} />
      </Casca>
      {/* gargalo */}
      <Casca raiox={1} pos={[0, (TOPO_TANQUE + 2.0) / 2, 0]} cor="#64748b">
        <cylinderGeometry args={[0.58, 0.58, 2.5, 28, 1, true]} />
      </Casca>
      <mesh position={[0, 2.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.6, 0.06, 8, 28]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.4} />
      </mesh>
      <Combustivel nivel={s.nivel} />

      {/* ponta e haste do bico */}
      <Casca raiox={1} pos={[0, (PONTA + 3.1) / 2, 0]} cor="#cbd5e1" borda="#e0f2fe">
        <cylinderGeometry args={[0.3, 0.3, 3.1 - PONTA, 20, 1, true]} />
      </Casca>
      <mesh position={[0, (PONTA + 3.2) / 2, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 3.2 - PONTA, 16]} />
        <meshStandardMaterial color={AMBAR} emissive="#b45309" emissiveIntensity={s.fluxo ? 0.5 : 0.1} transparent opacity={s.fluxo ? 0.7 : 0.25} />
      </mesh>
      {/* furo sensor */}
      <mesh position={[0, FURO, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.06, 16]} />
        <meshStandardMaterial color="#020617" emissive={luz(1) || luz(3) ? DESTAQUE : "#000000"} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, FURO, 0.32]}>
        <torusGeometry args={[0.12, 0.022, 8, 24]} />
        <meshStandardMaterial color={DESTAQUE} emissive={DESTAQUE} emissiveIntensity={luz(1) || luz(3) ? 0.7 + 0.4 * Math.abs(Math.sin(t * 7)) : 0.15} toneMapped={false} />
      </mesh>

      {/* tubinho sensor */}
      <mesh>
        <tubeGeometry
          args={[
            new THREE.CatmullRomCurve3(
              [
                [0, FURO, 0.27],
                [0, 2.4, 0.25],
                [0, 2.85, 0.55],
                [0, 4.3, 0.55],
                [0.7, 4.35, 0.45],
                [1.3, 4.3, 0.1],
              ].map((p) => new THREE.Vector3(...p)),
              false,
              "catmullrom",
              0.1,
            ),
            80,
            0.05,
            8,
            false,
          ]}
        />
        <meshStandardMaterial color={SENSOR} emissive={SENSOR} emissiveIntensity={luz(1) ? 0.9 : 0.35} toneMapped={false} />
      </mesh>

      {/* corpo do bico */}
      <Casca raiox={1} pos={[2.4, Y_CANO + 0.1, 0]} cor="#475569">
        <boxGeometry args={[5.2, 1.5, 1.4]} />
      </Casca>
      <mesh position={[0, Y_CANO, 0]}>
        <sphereGeometry args={[0.38, 20, 16]} />
        <meshStandardMaterial color={AMBAR} emissive="#b45309" emissiveIntensity={0.25} transparent opacity={0.35} />
      </mesh>
      {/* Venturi */}
      <mesh geometry={lathe} position={[0, Y_CANO, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <meshStandardMaterial
          color={luz(2) ? DESTAQUE : "#bae6fd"}
          emissive={luz(2) ? DESTAQUE : "#0ea5e9"}
          emissiveIntensity={luz(2) ? 0.5 + 0.3 * Math.abs(Math.sin(t * 5)) : 0.15}
          transparent
          opacity={0.45}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* mangueira */}
      <mesh position={[5.7, Y_CANO, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.38, 0.38, 1.4, 20]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {/* gatilho */}
      <RoundedBox args={[2.2, 0.3, 0.5]} radius={0.12} position={[3.4, 2.1 - 0.05 * s.pino, 0]} rotation={[0, 0, 0.05 * s.pino]}>
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.5} />
      </RoundedBox>
      {[2.7, 4.1].map((x) => (
        <mesh key={x} position={[x, 2.6, 0]}>
          <boxGeometry args={[0.12, 0.8, 0.12]} />
          <meshStandardMaterial color="#334155" metalness={0.4} />
        </mesh>
      ))}

      {/* válvula: sede, cone, haste e mola */}
      <mesh position={[3.3, Y_CANO, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.38, 0.05, 8, 24]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.4} />
      </mesh>
      <group position={[poppetX, Y_CANO, 0]}>
        <mesh position={[0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.42, 0.55, 24]} />
          <Brilho ativo={luz(4)} t={t} />
        </mesh>
        <mesh position={[0.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 1.2, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.7} />
        </mesh>
      </group>
      <group position={[molaIni, Y_CANO, 0]} scale={[molaLen, 1, 1]}>
        <mesh geometry={mola}>
          <meshStandardMaterial color="#fb7185" emissive="#e11d48" emissiveIntensity={luz(4) ? 0.5 : 0.15} metalness={0.5} roughness={0.4} />
        </mesh>
      </group>

      {/* trava (pino) e haste da membrana */}
      <mesh position={[4.45, pinoY, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.9, 12]} />
        <Brilho ativo={luz(4)} t={t} />
      </mesh>
      <Barra a={[1.5, dipY, 0]} b={[4.45, pinoY + 0.45, 0]} r={0.03}>
        <meshStandardMaterial color="#e2e8f0" metalness={0.6} />
      </Barra>

      {/* câmara da membrana */}
      <Casca raiox={1} pos={[1.5, 4.65, 0]} cor="#475569">
        <cylinderGeometry args={[0.8, 0.8, 0.9, 28]} />
      </Casca>
      <mesh position={[1.5, dipY, 0]}>
        <cylinderGeometry args={[0.76, 0.76, 0.05, 28]} />
        <meshStandardMaterial
          color={luz(4) ? "#fb7185" : "#a78bfa"}
          emissive={luz(4) ? "#e11d48" : "#6d28d9"}
          emissiveIntensity={0.4 + 0.6 * s.dip}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[1.5, 3.9, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.9, 8]} />
        <meshStandardMaterial color={SENSOR} emissive={SENSOR} emissiveIntensity={0.35} toneMapped={false} />
      </mesh>

      <Particulas t={t} s={s} trilhaFluido={trilhaFluido} />
    </group>
  );
};

const Particulas = ({ t, s, trilhaFluido }) => {
  const ar = [];
  if (s.ar) {
    const N = 16;
    const v = 2.6;
    for (let i = 0; i < N; i++) {
      const d = ((t * v + (i / N) * CAMINHO_AR.total) % CAMINHO_AR.total) * 1;
      const p = CAMINHO_AR.em(d);
      ar.push(
        <mesh key={i} position={p.toArray()}>
          <sphereGeometry args={[0.07, 8, 6]} />
          <meshStandardMaterial color={AR} emissive={AR} emissiveIntensity={0.9} toneMapped={false} />
        </mesh>,
      );
    }
  }
  const fl = [];
  if (s.fluxo) {
    const N = 46;
    const v = 3.4;
    for (let i = 0; i < N; i++) {
      const d = (t * v + (i / N) * trilhaFluido.total) % trilhaFluido.total;
      const p = trilhaFluido.em(d);
      fl.push(
        <mesh key={i} position={[p.x + jit(i, 1) * 0.2, p.y, p.z + jit(i, 2) * 0.2]}>
          <sphereGeometry args={[0.075, 8, 6]} />
          <meshStandardMaterial color={AMBAR} emissive="#b45309" emissiveIntensity={0.8} toneMapped={false} />
        </mesh>,
      );
    }
  }
  const sp = [];
  if (s.espuma > 0) {
    for (let i = 0; i < 14; i++) {
      const a = jit(i, 3) * 6;
      const r = 0.34 + 0.05 * jit(i, 4);
      const y = FURO - 0.12 + 0.28 * (jit(i, 5) + 0.5);
      sp.push(
        <mesh key={i} position={[r * Math.sin(a) * 0.8, y, 0.32 + 0.1 * Math.abs(jit(i, 6))]} scale={s.espuma * (0.8 + 0.5 * Math.abs(jit(i, 7)))}>
          <sphereGeometry args={[0.1, 10, 8]} />
          <meshStandardMaterial color="#fffbeb" emissive="#fde68a" emissiveIntensity={0.5} />
        </mesh>,
      );
    }
  }
  return (
    <>
      {ar}
      {fl}
      {sp}
    </>
  );
};

// ---------------------------------------------------------------- PALCO A
export const Posto = ({ raiox, nivel = 0.5 }) => {
  return (
    <group>
      {/* chão e faixa */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#1b2447" roughness={0.95} />
      </mesh>
      <mesh position={[-1.5, 0.0, 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7, 0.12]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>
      {/* carro (de lado, olhando para a esquerda) */}
      <group position={[-2.2, 0, 0]}>
        <Casca raiox={raiox} pos={[0, 0.78, 0]} cor="#e11d48" borda="#fda4af">
          <boxGeometry args={[3.8, 0.7, 1.5]} />
        </Casca>
        <Casca raiox={raiox} pos={[-0.75, 1.38, 0]} cor="#be123c" borda="#fda4af">
          <boxGeometry args={[1.8, 0.6, 1.4]} />
        </Casca>
        {[-1.2, 1.2].map((x) =>
          [-0.7, 0.7].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.38, z]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.4, 0.4, 0.22, 20]} />
              <meshStandardMaterial color="#0f172a" roughness={0.9} />
            </mesh>
          )),
        )}
        {/* tanque, gargalo e combustível visíveis no raio-X */}
        <Casca raiox={1} pos={[1.1, 0.62, 0]} cor="#64748b" borda="#7dd3fc">
          <boxGeometry args={[1.2, 0.34, 1.0]} />
        </Casca>
        <mesh position={[1.1, 0.5 + 0.1 * nivel, 0]} scale={[1, 1, 1]}>
          <boxGeometry args={[1.14, 0.1 + 0.18 * nivel, 0.94]} />
          <meshStandardMaterial color={AMBAR} emissive="#b45309" emissiveIntensity={0.5} transparent opacity={0.85} />
        </mesh>
        <Casca raiox={1} pos={[1.1, 1.0, 0]} cor="#64748b" borda="#7dd3fc">
          <cylinderGeometry args={[0.16, 0.16, 0.5, 16, 1, true]} />
        </Casca>
      </group>
      {/* bico no gargalo */}
      <mesh position={[-1.1, 1.18, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.62, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.4} />
      </mesh>
      <RoundedBox args={[1.4, 0.2, 0.2]} radius={0.07} position={[-0.45, 1.58, 0]}>
        <meshStandardMaterial color="#475569" metalness={0.4} roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.6, 0.1, 0.12]} radius={0.04} position={[-0.3, 1.38, 0]}>
        <meshStandardMaterial color="#334155" />
      </RoundedBox>
      {/* mangueira até a bomba */}
      <mesh>
        <tubeGeometry
          args={[
            new THREE.CatmullRomCurve3(
              [
                [0.25, 1.58, 0],
                [1.0, 1.7, -0.1],
                [1.6, 1.0, -0.2],
                [2.0, 1.2, -0.3],
              ].map((p) => new THREE.Vector3(...p)),
            ),
            40,
            0.05,
            8,
            false,
          ]}
        />
        <meshStandardMaterial color="#111827" roughness={0.8} />
      </mesh>
      {/* bomba */}
      <group position={[2.7, 0, -0.3]}>
        <RoundedBox args={[1.2, 2.5, 0.9]} radius={0.1} position={[0, 1.25, 0]}>
          <meshStandardMaterial color="#0f5f68" roughness={0.6} />
        </RoundedBox>
        <mesh position={[0, 1.9, 0.46]}>
          <boxGeometry args={[0.9, 0.5, 0.04]} />
          <meshStandardMaterial color="#06201f" emissive="#34d399" emissiveIntensity={0.7} toneMapped={false} />
        </mesh>
        <mesh position={[0, 2.62, 0]}>
          <boxGeometry args={[1.4, 0.2, 1.1]} />
          <meshStandardMaterial color="#f97316" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};
