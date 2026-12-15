// Caminhão de lixo compactador (Raio-X 3D · EP31 "Como o caminhão de lixo guarda tanto lixo?").
// Coordenadas do caminhão: chão em y = 0, cabine em -x, porta traseira com a bacia em +x.
// Palco A (x = 0): rua, caminhão e Davi na calçada.
// Palco B (x = CB): o mesmo caminhão em raio-X (bacia, placas, parede móvel, lixo compactado, chorume).
// Palco C (x = CP): três sacos soltos prensados até um terço da altura.
// Palco D (x = CD): aterro; a porta sobe e a parede móvel empurra tudo para fora.
// Unidades arbitrárias, fora de escala.
import { Edges } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Pontos, rampa, suave } from "./Panela";

export { rampa, suave };
export const CB = 40;
export const CP = 80;
export const CD = 120;

const RAIO = "#67e8f9";
const VERDE = "#15803d";
const BRANCO = "#f1f5f9";
const LARANJA = "#f97316";
const frac = (v) => v - Math.floor(v);
const rnd = (i, k) => frac(Math.sin(i * 91.7 + k * 13.3) * 43758.5453);

// porta traseira: dobradiça no alto, na emenda com a caixa
const H = [2.0, 3.3];
// guia da placa transportadora: G0 = em cima (boca da caixa), G1 = embaixo (bacia)
export const G0 = [2.15, 2.55];
export const G1 = [2.55, 1.8];
// parede móvel (painel ejetor): perto da traseira com a caixa vazia, recua até a cabine
const EJ_MAX = 1.2;
const EJ_MIN = -1.65;
export const ejetorX = (fill) => EJ_MAX - fill * (EJ_MAX - EJ_MIN);

export const CORES_SACO = ["#1f2937", "#2563eb", "#e5e7eb", "#334155", "#16a34a", "#0f172a"];
// sacos soltos na bacia, depois juntados pela placa, depois esmagados
export const SOLTOS = [
  [2.45, 1.0, -0.55],
  [2.95, 1.0, 0.05],
  [2.4, 1.02, 0.52],
  [2.92, 1.5, -0.45],
  [2.52, 1.53, 0.1],
  [3.0, 1.55, 0.6],
];
export const JUNTOS = [
  [2.22, 1.08, -0.55],
  [2.3, 1.06, 0.02],
  [2.22, 1.08, 0.55],
  [2.38, 1.5, -0.5],
  [2.32, 1.46, 0.05],
  [2.4, 1.5, 0.55],
];
export const ESMAGADOS = [
  [2.14, 1.06, -0.58],
  [2.14, 1.06, 0.0],
  [2.14, 1.06, 0.58],
  [2.2, 1.3, -0.58],
  [2.2, 1.3, 0.0],
  [2.2, 1.3, 0.58],
];

// ---- peças ----
export const Saco = ({ pos, esc = [1, 1, 1], cor = "#1f2937", rot = 0, brilho = 0.12 }) => (
  <group position={pos} rotation={[rot * 0.5, rot, rot * 0.3]} scale={esc}>
    <mesh scale={[0.27, 0.25, 0.27]}>
      <sphereGeometry args={[1, 14, 10]} />
      <meshStandardMaterial color={cor} roughness={0.4} emissive={cor} emissiveIntensity={brilho} />
    </mesh>
    <mesh position={[0, 0.27, 0]}>
      <coneGeometry args={[0.07, 0.12, 8]} />
      <meshStandardMaterial color={cor} roughness={0.4} />
    </mesh>
  </group>
);

// cilindro entre dois pontos do plano xy
const Haste = ({ a, b, z = 0, r = 0.05, cor = "#94a3b8", brilho = 0 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.max(0.001, Math.hypot(dx, dy));
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}>
      <cylinderGeometry args={[r, r, L, 12]} />
      <meshStandardMaterial color={cor} metalness={0.6} roughness={0.3} emissive="#22d3ee" emissiveIntensity={brilho} />
    </mesh>
  );
};

// seta 3D: ang = 0 aponta para cima; PI/2 para -x (cabine); -PI/2 para +x (traseira)
export const Seta = ({ pos, ang = 0, k = 1, cor = "#facc15" }) =>
  k <= 0.01 ? null : (
    <group position={pos} rotation={[0, 0, ang]} scale={k}>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.32, 10]} />
        <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <coneGeometry args={[0.15, 0.2, 14]} />
        <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );

// caixas repetidas: pos(i) => [x, y, z, escala, giro]
const Caixas = ({ n, pos, cor, tam = 0.24, brilho = 0.15 }) => {
  const ref = useRef();
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const s3 = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const [x, y, z, s = 1, r = 0] = pos(i);
      e.set(r * 0.6, r, r * 0.4);
      q.setFromEuler(e);
      m.compose(v.set(x, y, z), q, s3.set(s, s, s));
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
      <boxGeometry args={[tam, tam, tam]} />
      <meshStandardMaterial color={cor} emissive={cor} emissiveIntensity={brilho} roughness={0.85} />
    </instancedMesh>
  );
};

// lixo compactado dentro da caixa: blocos entre a parede móvel e a traseira.
// empurra > 0: a parede anda para trás e o que passa da traseira cai no monte do aterro.
const NX = 14;
const NY = 9;
const NZ = 7;
const N_CEL = NX * NY * NZ;
const celula = (c) => [1.88 - 0.26 * (c % NX), 1.08 + 0.26 * (Math.floor(c / NX) % NY), -0.78 + 0.26 * Math.floor(c / (NX * NY))];
const CORES_BLOCO = ["#475569", "#64748b", "#8b5e34"];
const LONGE = [0, -50, 0, 0, 0];
const Compactado = ({ fill, empurra = 0 }) => {
  const xe = ejetorX(fill);
  const por = Math.ceil(N_CEL / CORES_BLOCO.length);
  return CORES_BLOCO.map((cor, k) => (
    <Caixas
      key={cor}
      n={por}
      cor={cor}
      pos={(i) => {
        const c = i * CORES_BLOCO.length + k;
        if (c >= N_CEL) return LONGE;
        const [x, y, z] = celula(c);
        if (x < xe + 0.12) return LONGE;
        const r = rnd(c, 4) - 0.5;
        const xa = x + empurra;
        if (xa <= 2.0) return [xa, y, z, 1.03, r * 0.25];
        const p = suave((xa - 2.0) / 0.9);
        const u = rnd(c, 1);
        const hm = Math.max(0, 1 - ((u - 0.35) / 0.65) ** 2);
        const alvo = [3.3 + u * 1.7, 0.12 + rnd(c, 3) * 1.05 * hm, (rnd(c, 2) - 0.5) * 2.0];
        const arco = 0.5 * Math.sin(Math.PI * p);
        return [xa + (alvo[0] - xa) * p, y + (alvo[1] - y) * p + arco, z + (alvo[2] - z) * p, 1.03 + 0.3 * p, r * 0.25 + p * r * 4];
      }}
    />
  ));
};

const Roda = ({ x, z }) => (
  <group position={[x, 0.5, z]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh>
      <cylinderGeometry args={[0.5, 0.5, 0.32, 28]} />
      <meshStandardMaterial color="#111827" roughness={0.9} />
    </mesh>
    <mesh position={[0, Math.sign(z) * 0.17, 0]}>
      <cylinderGeometry args={[0.24, 0.24, 0.02, 20]} />
      <meshStandardMaterial color="#9ca3af" metalness={0.6} roughness={0.3} />
    </mesh>
  </group>
);

// ---- o caminhão ----
// carro: placa transportadora 1 = embaixo (bacia), 0 = em cima (boca da caixa)
// lamina: placa compactadora 0 = aberta (para trás), 1 = fechada (raspando a bacia para a frente)
export const Caminhao = ({
  t = 0,
  raiox = 0,
  interno = true,
  fill = 0.12,
  sacos = [],
  carro = 1,
  lamina = 0,
  ar = 0,
  hidra = 0,
  forca = 0,
  ejGlow = 0,
  segura = 0,
  prensa = 0,
  recua = 0,
  chorume = null,
  tampa = 0,
  empurra = 0,
  cheio = false,
  tremor = 0,
}) => {
  const X = raiox > 0.02;
  const opac = 1 - 0.85 * raiox;
  const mat = (cor, rough = 0.5, metal = 0.2) => (
    <meshStandardMaterial key={X ? "t" : "o"} color={cor} roughness={rough} metalness={metal} transparent={X} opacity={opac} depthWrite={!X} side={THREE.DoubleSide} />
  );
  const aresta = raiox > 0.25 ? <Edges color={RAIO} threshold={20} /> : null;
  const P = [G0[0] + (G1[0] - G0[0]) * carro, G0[1] + (G1[1] - G0[1]) * carro];
  const ul = Math.hypot(G0[0] - G1[0], G0[1] - G1[1]);
  const u = [(G0[0] - G1[0]) / ul, (G0[1] - G1[1]) / ul];
  const th = ((70 - 205 * lamina) * Math.PI) / 180;
  const dl = [Math.cos(th), Math.sin(th)];
  const Q = [P[0] + u[0] * 0.6, P[1] + u[1] * 0.6];
  const xe = Math.min(2.1, ejetorX(fill) + empurra);
  const vibra = tremor * 0.015 * Math.sin(t * 47);
  return (
    <group position={[0, vibra, 0]}>
      {/* rodas e chassi */}
      {[-2.7, 0.55, 1.5].map((x) => [-0.92, 0.92].map((z) => <Roda key={`${x}${z}`} x={x} z={z} />))}
      <mesh position={[-0.6, 0.7, 0]}>
        <boxGeometry args={[5.6, 0.25, 1.4]} />
        {mat("#1f2937", 0.7, 0.3)}
      </mesh>
      {/* cabine */}
      <mesh position={[-2.8, 1.85, 0]}>
        <boxGeometry args={[1.5, 1.9, 2.0]} />
        {mat(BRANCO, 0.4, 0.1)}
        {aresta}
      </mesh>
      <mesh position={[-3.56, 2.3, 0]}>
        <boxGeometry args={[0.02, 0.75, 1.7]} />
        <meshStandardMaterial color="#1e3a8a" emissive="#1e40af" emissiveIntensity={0.2} roughness={0.2} metalness={0.4} transparent={X} opacity={opac} />
      </mesh>
      <mesh position={[-2.95, 2.3, 1.01]}>
        <boxGeometry args={[0.8, 0.6, 0.02]} />
        <meshStandardMaterial color="#1e3a8a" emissive="#1e40af" emissiveIntensity={0.2} roughness={0.2} metalness={0.4} transparent={X} opacity={opac} />
      </mesh>
      <mesh position={[-3.6, 0.85, 0]}>
        <boxGeometry args={[0.16, 0.26, 2.0]} />
        {mat("#6b7280", 0.5, 0.5)}
      </mesh>
      {[-0.75, 0.75].map((z) => (
        <mesh key={z} position={[-3.57, 1.25, z]}>
          <boxGeometry args={[0.04, 0.16, 0.3]} />
          <meshStandardMaterial color="#fde68a" emissive="#facc15" emissiveIntensity={0.6} />
        </mesh>
      ))}
      <mesh position={[-2.6, 2.88, 0]}>
        <boxGeometry args={[0.35, 0.1, 0.9]} />
        <meshStandardMaterial color={LARANJA} emissive={LARANJA} emissiveIntensity={0.5 + 0.4 * Math.max(0, Math.sin(t * 9))} />
      </mesh>
      {/* caixa de carga */}
      <mesh position={[0.05, 2.05, 0]} renderOrder={3}>
        <boxGeometry args={[3.9, 2.4, 2.1]} />
        {mat(VERDE, 0.45, 0.15)}
        {aresta}
      </mesh>
      {[-1.06, 1.06].map((z) => (
        <mesh key={z} position={[0.05, 1.35, z]}>
          <boxGeometry args={[3.9, 0.18, 0.01]} />
          {mat(LARANJA, 0.5, 0.1)}
        </mesh>
      ))}
      {[-1.06, 1.06].map((z) => (
        <mesh key={`b${z}`} position={[0.05, 1.6, z]}>
          <boxGeometry args={[3.9, 0.08, 0.01]} />
          {mat(BRANCO, 0.5, 0.1)}
        </mesh>
      ))}
      {/* calha / caixa de chorume, embaixo da bacia */}
      <group position={[2.62, 0.46, 0]}>
        <mesh>
          <boxGeometry args={[0.8, 0.16, 0.8]} />
          {mat("#374151", 0.6, 0.3)}
          {aresta}
        </mesh>
        {chorume && chorume.nivel > 0 ? (
          <mesh position={[0, -0.07 + 0.065 * chorume.nivel, 0]}>
            <boxGeometry args={[0.74, 0.13 * chorume.nivel, 0.74]} />
            <meshStandardMaterial color="#a3e635" emissive="#65a30d" emissiveIntensity={0.7} />
          </mesh>
        ) : null}
        {chorume && chorume.calha > 0.5 ? (
          <mesh scale={1 + 0.08 * Math.sin(t * 10)}>
            <boxGeometry args={[0.92, 0.26, 0.92]} />
            <meshBasicMaterial visible={false} />
            <Edges color="#facc15" />
          </mesh>
        ) : null}
      </group>
      {/* porta traseira com a bacia: gira na dobradiça para descarregar */}
      <group position={[H[0], H[1], 0]} rotation={[0, 0, tampa * 1.25]}>
        <group position={[-H[0], -H[1], 0]}>
          <mesh position={[2.65, 2.6, 0]}>
            <boxGeometry args={[1.3, 1.4, 2.15]} />
            {mat(VERDE, 0.45, 0.15)}
            {aresta}
          </mesh>
          {[-1.06, 1.06].map((z) => (
            <mesh key={z} position={[2.65, 1.3, z]}>
              <boxGeometry args={[1.3, 1.2, 0.05]} />
              {mat(VERDE, 0.45, 0.15)}
              {aresta}
            </mesh>
          ))}
          <mesh position={[2.65, 1.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 2.1, 28, 1, true, -Math.PI / 2, Math.PI]} />
            {mat("#166534", 0.5, 0.2)}
            {aresta}
          </mesh>
          <mesh position={[3.27, 0.98, 0]}>
            <boxGeometry args={[0.06, 0.55, 2.12]} />
            {mat("#166534", 0.5, 0.2)}
          </mesh>
          {[-0.95, 0.95].map((z) => (
            <mesh key={z} position={[3.31, 2.05, z]}>
              <boxGeometry args={[0.03, 0.2, 0.14]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.6} />
            </mesh>
          ))}
          {/* faixa refletiva */}
          <mesh position={[3.31, 2.3, 0]}>
            <boxGeometry args={[0.02, 0.12, 1.7]} />
            {mat("#fbbf24", 0.4, 0.1)}
          </mesh>
          {interno ? (
            <>
              {/* placa transportadora (desliza na guia) e placa compactadora (gira e raspa a bacia) */}
              <mesh position={[(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, 0]} rotation={[0, 0, Math.atan2(u[1], u[0]) - Math.PI / 2]}>
                <boxGeometry args={[0.1, 0.6, 1.9]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.35} emissive="#22d3ee" emissiveIntensity={0.15 + 0.6 * hidra} />
              </mesh>
              <mesh position={[P[0] + dl[0] * 0.42, P[1] + dl[1] * 0.42, 0]} rotation={[0, 0, th - Math.PI / 2]}>
                <boxGeometry args={[0.09, 0.85, 1.9]} />
                <meshStandardMaterial color="#facc15" metalness={0.4} roughness={0.35} emissive="#facc15" emissiveIntensity={0.15 + 0.5 * hidra} />
              </mesh>
              {/* cilindros hidráulicos */}
              {[-0.75, 0.75].map((z) => (
                <group key={z}>
                  <Haste a={[3.05, 3.15]} b={Q} z={z} r={0.06} brilho={hidra} />
                  <Haste a={Q} b={[P[0] + dl[0] * 0.55, P[1] + dl[1] * 0.55]} z={z * 0.8} r={0.05} brilho={hidra} />
                </group>
              ))}
              {/* seta da força das placas */}
              {[-0.5, 0.5].map((z) => (
                <Seta key={z} pos={[P[0] + dl[0] * 0.4, P[1] + dl[1] * 0.4, z]} ang={th - Math.PI} k={forca * (1 + 0.1 * Math.sin(t * 12))} cor="#fb923c" />
              ))}
            </>
          ) : null}
        </group>
      </group>
      {/* sacos na bacia (lote atual) */}
      {sacos.map((s, i) => (
        <Saco key={i} pos={s.pos} esc={s.esc} cor={s.cor} rot={s.rot} brilho={X ? 0.25 : 0.1} />
      ))}
      {ar > 0 ? (
        <Pontos
          n={26}
          cor="#a5f3fc"
          brilho={1.1}
          args={[0.045, 8, 6]}
          pos={(i) => [2.2 + rnd(i, 1) * 0.95, 0.9 + rnd(i, 2) * 0.9, (rnd(i, 3) - 0.5) * 1.7, ar * (0.8 + 0.4 * Math.sin(t * 8 + i))]}
        />
      ) : null}
      {/* sacos transbordando (palco A) */}
      {cheio
        ? [
            [3.15, 1.45, -0.55, 0],
            [3.35, 1.62, 0.1, 2],
            [3.2, 1.85, 0.62, 1],
            [3.45, 1.35, 0.55, 3],
            [3.0, 1.95, -0.1, 4],
            [3.4, 1.9, -0.5, 5],
            [4.0, 0.25, -0.5, 0],
            [4.45, 0.25, 0.25, 2],
            [3.95, 0.25, 0.75, 3],
          ].map(([x, y, z, c], i) => <Saco key={i} pos={[x, y, z]} esc={[1.05, 1, 1.05]} cor={CORES_SACO[c]} rot={i * 0.7} />)
        : null}
      {interno ? (
        <>
          <Compactado fill={fill} empurra={empurra} />
          {/* parede móvel (painel ejetor) com o cilindro telescópico */}
          <mesh position={[xe, 2.05, 0]}>
            <boxGeometry args={[0.12, 2.2, 1.95]} />
            <meshStandardMaterial color={LARANJA} emissive={LARANJA} emissiveIntensity={0.2 + 0.9 * ejGlow * (0.8 + 0.2 * Math.sin(t * 10))} roughness={0.4} />
          </mesh>
          {[0.13, 0.1, 0.07].map((r, i) => {
            const a = -1.85 + ((xe + 1.85) * i) / 3.2;
            return <Haste key={r} a={[a, 2.35]} b={[xe - 0.06, 2.35]} r={r} cor={i === 0 ? "#64748b" : "#94a3b8"} brilho={0.25 + 0.6 * ejGlow} />;
          })}
          {[-0.5, 0.5].map((z) => (
            <group key={z}>
              <Seta pos={[xe - 0.62, 1.7 + (z > 0 ? 0.7 : 0), z]} ang={-Math.PI / 2} k={segura * 1.1} cor="#fb923c" />
              <Seta pos={[2.35, 1.6 + (z > 0 ? 0.7 : 0), z]} ang={Math.PI / 2} k={prensa * 1.1} cor="#facc15" />
              <Seta pos={[xe - 0.15, 1.7 + (z > 0 ? 0.7 : 0), z]} ang={Math.PI / 2} k={recua * 1.2} cor="#4ade80" />
            </group>
          ))}
        </>
      ) : null}
      {/* chorume: poça no fundo, gotas descendo do lixo, pingos para a calha */}
      {chorume ? (
        <>
          {chorume.poca > 0 ? (
            <mesh position={[(xe + 2.0) / 2, 0.975, 0]}>
              <boxGeometry args={[Math.max(0.05, 2.0 - xe), 0.05, 1.9]} />
              <meshStandardMaterial color="#a3e635" emissive="#65a30d" emissiveIntensity={0.7} transparent opacity={0.8 * chorume.poca} depthWrite={false} />
            </mesh>
          ) : null}
          {chorume.gotas > 0 ? (
            <Pontos
              n={40}
              cor="#bef264"
              brilho={1}
              args={[0.04, 8, 6]}
              pos={(i) => {
                const f = frac(i * 0.37 + t * 1.3);
                return [xe + 0.25 + rnd(i, 1) * (1.8 - xe - 0.25), 2.7 - f * 1.7, (rnd(i, 2) - 0.5) * 1.6, chorume.gotas];
              }}
            />
          ) : null}
          {chorume.desce > 0 ? (
            <>
              <mesh position={[2.65, 0.8, 0]}>
                <boxGeometry args={[1.0, 0.06, 1.6]} />
                <meshStandardMaterial color="#a3e635" emissive="#65a30d" emissiveIntensity={0.7} transparent opacity={0.8 * chorume.desce} depthWrite={false} />
              </mesh>
              <Pontos
                n={16}
                cor="#bef264"
                brilho={1}
                args={[0.045, 8, 6]}
                pos={(i) => {
                  const f = frac(i * 0.29 + t * 1.6);
                  return [2.35 + rnd(i, 5) * 0.55, 0.74 - f * 0.22, (rnd(i, 6) - 0.5) * 0.6, chorume.desce];
                }}
              />
            </>
          ) : null}
        </>
      ) : null}
    </group>
  );
};

// ---- palco A: rua ----
const CASAS = ["#fde68a", "#fecaca", "#bfdbfe", "#bbf7d0", "#fed7aa", "#e9d5ff", "#fde68a", "#a5f3fc"];
export const Rua = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
      <planeGeometry args={[70, 14]} />
      <meshStandardMaterial color="#6b7280" roughness={0.95} />
    </mesh>
    {[...Array(12)].map((_, i) => (
      <mesh key={i} position={[-14 + i * 2.6, 0.01, -3.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.3, 0.12]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
    ))}
    <mesh position={[0, 0.075, 3.6]}>
      <boxGeometry args={[70, 0.15, 4.4]} />
      <meshStandardMaterial color="#d6d3d1" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.09, 1.42]}>
      <boxGeometry args={[70, 0.18, 0.12]} />
      <meshStandardMaterial color="#a8a29e" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.075, -6.6]}>
      <boxGeometry args={[70, 0.15, 2.4]} />
      <meshStandardMaterial color="#d6d3d1" roughness={0.9} />
    </mesh>
    {CASAS.map((cor, i) => {
      const x = -12 + i * 3.4;
      const h = 3.4 + (i % 3) * 0.7;
      return (
        <group key={i} position={[x, 0, -8.6]}>
          <mesh position={[0, h / 2, 0]}>
            <boxGeometry args={[3.2, h, 2]} />
            <meshStandardMaterial color={cor} roughness={0.8} />
          </mesh>
          <mesh position={[0, h + 0.05, 0]}>
            <boxGeometry args={[3.3, 0.12, 2.1]} />
            <meshStandardMaterial color="#9a3412" roughness={0.8} />
          </mesh>
          <mesh position={[-0.7, 1.0, 1.01]}>
            <planeGeometry args={[0.7, 1.9]} />
            <meshStandardMaterial color="#7c2d12" />
          </mesh>
          <mesh position={[0.7, h - 1.3, 1.01]}>
            <planeGeometry args={[0.9, 0.8]} />
            <meshStandardMaterial color="#1e3a8a" emissive="#1e3a8a" emissiveIntensity={0.15} />
          </mesh>
        </group>
      );
    })}
  </group>
);

// ---- palco C: três sacos soltos prensados até um terço da altura ----
export const Prensa = ({ t, k = 0, ar = 0 }) => {
  const hSolto = 0.85;
  const topo0 = 0.1 + 3 * hSolto;
  const topo = topo0 + (0.1 + hSolto - topo0) * k;
  const h = (topo - 0.1) / 3;
  return (
    <group position={[CP, 0, 0]}>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 40]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.9, 0.1, 1.5]} />
        <meshStandardMaterial color="#475569" metalness={0.4} roughness={0.4} />
        <Edges color={RAIO} threshold={20} />
      </mesh>
      {[0, 1, 2].map((j) => (
        <Saco key={j} pos={[(j === 1 ? 0.06 : -0.05) * (1 - k), 0.1 + h * (j + 0.5) - 0.02, 0]} esc={[1.55 + 0.25 * k, h / 0.5, 1.55 + 0.2 * k]} cor={CORES_SACO[[0, 1, 3][j]]} rot={(1 - k) * (j - 1) * 0.25} brilho={0.25} />
      ))}
      {ar > 0 ? (
        <Pontos n={16} cor="#a5f3fc" brilho={1.1} args={[0.05, 8, 6]} pos={(i) => [(rnd(i, 1) - 0.5) * 1.0, 0.25 + rnd(i, 2) * (topo - 0.35), (rnd(i, 3) - 0.5) * 0.8, ar * (0.8 + 0.4 * Math.sin(t * 8 + i))]} />
      ) : null}
      {/* placa da prensa e a haste */}
      <mesh position={[0, topo + 0.07, 0]}>
        <boxGeometry args={[1.5, 0.14, 1.3]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.3} emissive="#22d3ee" emissiveIntensity={0.2 + 0.6 * Math.sin(Math.PI * Math.min(1, k))} />
        <Edges color={RAIO} threshold={20} />
      </mesh>
      <mesh position={[0, topo + 0.14 + 2.5, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 5, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* contorno da altura antes da prensa */}
      {k > 0.05 ? (
        <mesh position={[0, (0.1 + topo0) / 2, 0]}>
          <boxGeometry args={[1.05, topo0 - 0.1, 1.05]} />
          <meshStandardMaterial color={RAIO} transparent opacity={0.08 * k} depthWrite={false} />
          <Edges color={RAIO} threshold={20} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---- palco D: aterro ----
export const Aterro = ({ t }) => (
  <group position={[CD, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -4]}>
      <planeGeometry args={[70, 30]} />
      <meshStandardMaterial color="#5b4630" roughness={1} />
    </mesh>
    {[
      [-7, -9, 3.5],
      [2, -12, 4.5],
      [10, -8, 3],
    ].map(([x, z, r], i) => (
      <group key={i} position={[x, 0, z]}>
        <mesh scale={[r, r * 0.35, r * 0.7]}>
          <sphereGeometry args={[1, 24, 14]} />
          <meshStandardMaterial color="#6b5a45" roughness={1} />
        </mesh>
        <Pontos n={40} cor={["#e5e7eb", "#2563eb", "#ef4444"][i]} brilho={0.3} args={[0.12, 6, 4]} pos={(j) => {
          const a = rnd(j, i + 1) * Math.PI * 2;
          const rr = Math.sqrt(rnd(j, i + 7)) * 0.9;
          return [Math.cos(a) * rr * r, r * 0.35 * Math.sqrt(Math.max(0, 1 - rr * rr)), Math.sin(a) * rr * r * 0.7, 1];
        }} />
      </group>
    ))}
    {[...Array(5)].map((_, i) => {
      const a = t * 0.6 + i * 1.3;
      return (
        <mesh key={i} position={[-2 + Math.cos(a) * (3 + i * 0.4), 6.5 + 0.4 * Math.sin(a * 2), -7 + Math.sin(a) * 2]} rotation={[0, 0, 0.4 * Math.sin(t * 8 + i)]}>
          <boxGeometry args={[0.5, 0.05, 0.12]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      );
    })}
  </group>
);
