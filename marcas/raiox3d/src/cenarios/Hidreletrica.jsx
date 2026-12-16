// Usina hidrelétrica à noite, em corte de maquete (Raio-X 3D · EP34).
// O rio corre em +X (montante em x < -3). A barragem atravessa o rio (z -4..4),
// a casa de força fica no pé da barragem (x 2..7), a linha de transmissão segue
// pela margem de trás (z -7) até a subestação e a cidade (x 20..34, z -11..-24).
// O Davi fica na margem da frente (z ~5), de costas para o rio e a cidade.
import { Edges } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

export const HIDRO = {
  nivel: 8, // nível da represa
  crista: 10, // topo da barragem
  turbina: [4.5, 1.2, 0],
  gerador: [4.5, 3.4, 0],
  trafo: [8.5, 0, -5.6],
  torres: [10.5, 15.5, 20.5],
  sub: [23, 0, -9.5],
  davi: [27, 0, 5],
};

const AZUL_RX = "#38bdf8";
const AGUA = "#1d6fd6";
const ENERGIA = "#facc15";

const rndSeq = (seed) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

// caminho da água: entrada da tomada d'água, conduto forçado, turbina, tubo de sucção e rio
const CAMINHO_AGUA = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-7, 6.3, 0),
  new THREE.Vector3(-3.2, 6.1, 0),
  new THREE.Vector3(-0.6, 4.3, 0),
  new THREE.Vector3(2.4, 1.7, 0),
  new THREE.Vector3(4.5, 1.2, 0),
  new THREE.Vector3(5.8, 0.6, 0),
  new THREE.Vector3(8, 0.45, 0),
  new THREE.Vector3(11, 0.4, 0),
]);
const CONDUTO = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3.2, 6.1, 0),
  new THREE.Vector3(-0.6, 4.3, 0),
  new THREE.Vector3(2.4, 1.7, 0),
  new THREE.Vector3(3.9, 1.25, 0),
]);
const SUCCAO = new THREE.CatmullRomCurve3([
  new THREE.Vector3(4.5, 0.9, 0),
  new THREE.Vector3(5.6, 0.55, 0),
  new THREE.Vector3(7.2, 0.5, 0),
]);

// caminho da energia: gerador, transformador, torres, subestação, cidade
const PONTOS_ENERGIA = [
  [4.5, 3.6, 0],
  [4.5, 5.6, 0],
  [8.5, 2.4, -5.6],
  [10.5, 7.6, -7],
  [15.5, 7.6, -7],
  [20.5, 7.6, -7],
  [23, 2.4, -9.5],
  [27, 3, -15],
].map((p) => new THREE.Vector3(...p));
const pontoEnergia = (u) => {
  const n = PONTOS_ENERGIA.length - 1;
  const x = Math.min(Math.max(u, 0), 0.9999) * n;
  const i = Math.floor(x);
  return PONTOS_ENERGIA[i].clone().lerp(PONTOS_ENERGIA[i + 1], x - i);
};

const Paredao = ({ raiox }) => {
  const forma = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3, 0);
    s.lineTo(-3, HIDRO.crista);
    s.lineTo(-1.2, HIDRO.crista);
    s.lineTo(2.2, 0);
    s.lineTo(-3, 0);
    return s;
  }, []);
  const vidro = raiox > 0.5;
  return (
    <mesh key={vidro ? "dam-v" : "dam-o"} position={[0, 0, -4.5]}>
      <extrudeGeometry args={[forma, { depth: 9, bevelEnabled: false }]} />
      <meshStandardMaterial color={vidro ? "#5b7bb5" : "#8a8f9c"} roughness={0.85} transparent={vidro} opacity={vidro ? 0.16 : 1} depthWrite={!vidro} />
      {vidro && <Edges color={AZUL_RX} threshold={15} />}
    </mesh>
  );
};

const Represa = ({ raiox }) => (
  <group>
    <mesh position={[-13, HIDRO.nivel / 2, 0]}>
      <boxGeometry args={[20, HIDRO.nivel, 9]} />
      <meshStandardMaterial color={AGUA} transparent opacity={raiox > 0.5 ? 0.35 : 0.8} roughness={0.2} metalness={0.1} depthWrite={false} />
    </mesh>
    {/* reflexo da lua no lago */}
    <mesh position={[-11, HIDRO.nivel + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 9]} />
      <meshStandardMaterial color="#3b82f6" emissive="#1e3a8a" emissiveIntensity={0.4} transparent opacity={0.6} depthWrite={false} />
    </mesh>
  </group>
);

const Terreno = () => (
  <group>
    <mesh position={[20, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[120, 80]} />
      <meshStandardMaterial color="#13261c" roughness={1} />
    </mesh>
    {/* rio a jusante */}
    <mesh position={[30, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[56, 6]} />
      <meshStandardMaterial color={AGUA} emissive="#0b2a5c" emissiveIntensity={0.5} roughness={0.15} transparent opacity={0.9} />
    </mesh>
    {/* margens montanhosas atrás da represa */}
    {[[-14, -10, 7], [-6, -12, 9], [-20, -9, 6]].map(([x, z, h], i) => (
      <mesh key={i} position={[x, h / 2 - 0.5, z]}>
        <coneGeometry args={[7, h, 6]} />
        <meshStandardMaterial color="#1a2e24" roughness={1} flatShading />
      </mesh>
    ))}
  </group>
);

const CasaDeForca = ({ raiox, giro, fluxo, gerando }) => {
  const vidro = raiox > 0.5;
  const ima = [];
  for (let k = 0; k < 8; k++) ima.push(k);
  return (
    <group>
      {/* paredes da casa de força */}
      <mesh key={vidro ? "ph-v" : "ph-o"} position={[4.6, 2.6, 0]}>
        <boxGeometry args={[5, 5.2, 6]} />
        <meshStandardMaterial color={vidro ? "#5b7bb5" : "#b8bcc6"} roughness={0.8} transparent={vidro} opacity={vidro ? 0.12 : 1} depthWrite={!vidro} />
        {vidro && <Edges color={AZUL_RX} threshold={15} />}
      </mesh>
      {!vidro && [-1.4, 0, 1.4].map((x) => (
        <mesh key={x} position={[4.6 + x, 3.6, 3.01]}>
          <planeGeometry args={[0.8, 1.2]} />
          <meshBasicMaterial color="#fde68a" toneMapped={false} />
        </mesh>
      ))}
      {/* conduto forçado */}
      <mesh>
        <tubeGeometry args={[CONDUTO, 48, 0.55, 16, false]} />
        <meshStandardMaterial color={vidro ? "#e2e8f0" : "#d4d4d8"} roughness={0.4} transparent={vidro} opacity={vidro ? 0.45 : 1} depthWrite={!vidro} emissive={vidro ? "#0ea5e9" : "#000"} emissiveIntensity={vidro ? 0.25 : 0} />
      </mesh>
      <mesh>
        <tubeGeometry args={[SUCCAO, 24, 0.45, 12, false]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.5} transparent opacity={vidro ? 0.4 : 1} depthWrite={!vidro} />
      </mesh>
      {/* turbina: roda de pás */}
      <group position={HIDRO.turbina} rotation={[0, giro, 0]}>
        <mesh>
          <cylinderGeometry args={[0.32, 0.38, 0.5, 20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} emissive="#92400e" emissiveIntensity={vidro ? 0.5 : 0} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
          <mesh key={k} rotation={[0, (k / 9) * Math.PI * 2, 0]} position={[Math.cos((k / 9) * Math.PI * 2) * 0.62, 0, -Math.sin((k / 9) * Math.PI * 2) * 0.62]}>
            <boxGeometry args={[0.62, 0.42, 0.07]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.6} roughness={0.3} emissive="#b45309" emissiveIntensity={vidro ? 0.6 : 0} />
          </mesh>
        ))}
      </group>
      {/* eixo */}
      <mesh position={[4.5, 2.3, 0]} rotation={[0, giro, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 2.2, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* gerador: estator com bobinas de cobre e rotor com ímãs */}
      <group position={HIDRO.gerador}>
        <mesh>
          <cylinderGeometry args={[1.35, 1.35, 0.9, 32, 1, true]} />
          <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} side={THREE.DoubleSide} transparent opacity={vidro ? 0.35 : 1} depthWrite={!vidro} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => {
          const a = (k / 12) * Math.PI * 2;
          return (
            <mesh key={k} position={[Math.cos(a) * 1.12, 0, Math.sin(a) * 1.12]} rotation={[0, -a, 0]}>
              <torusGeometry args={[0.2, 0.07, 8, 16]} />
              <meshStandardMaterial color="#c2742f" metalness={0.7} roughness={0.3} emissive={ENERGIA} emissiveIntensity={gerando * (0.6 + 0.4 * Math.sin(giro * 4 + k))} />
            </mesh>
          );
        })}
        <group rotation={[0, giro, 0]}>
          <mesh>
            <cylinderGeometry args={[0.7, 0.7, 0.75, 24]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
          </mesh>
          {ima.map((k) => {
            const a = (k / 8) * Math.PI * 2;
            return (
              <mesh key={k} position={[Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78]} rotation={[0, -a, 0]}>
                <boxGeometry args={[0.18, 0.6, 0.32]} />
                <meshStandardMaterial color={k % 2 ? "#ef4444" : "#3b82f6"} emissive={k % 2 ? "#7f1d1d" : "#1e3a8a"} emissiveIntensity={0.6} />
              </mesh>
            );
          })}
        </group>
        <pointLight intensity={gerando * 6} distance={4} color={ENERGIA} />
      </group>
      {/* gotas de água correndo pelo caminho */}
      {fluxo > 0 && [...Array(26)].map((_, i) => {
        const u = (fluxo + i / 26) % 1;
        const p = CAMINHO_AGUA.getPointAt(u);
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.2, 10, 8]} />
            <meshBasicMaterial color="#7dd3fc" toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const Torre = ({ x }) => (
  <group position={[x, 0, -7]}>
    <mesh position={[0, 3.6, 0]}>
      <cylinderGeometry args={[0.18, 0.9, 7.2, 4]} />
      <meshStandardMaterial color="#6b7280" metalness={0.5} roughness={0.5} wireframe />
    </mesh>
    <mesh position={[0, 7.4, 0]}>
      <boxGeometry args={[0.15, 0.15, 3.2]} />
      <meshStandardMaterial color="#9ca3af" metalness={0.5} roughness={0.5} />
    </mesh>
    <mesh position={[0, 6.4, 0]}>
      <boxGeometry args={[0.15, 0.15, 2.2]} />
      <meshStandardMaterial color="#9ca3af" metalness={0.5} roughness={0.5} />
    </mesh>
  </group>
);

const Cabo = ({ a, b, cor, brilho }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const meio = va.clone().add(vb).multiplyScalar(0.5);
  const dir = vb.clone().sub(va);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <mesh position={meio} quaternion={q}>
      <cylinderGeometry args={[0.04, 0.04, dir.length(), 6]} />
      <meshStandardMaterial color={cor} emissive={ENERGIA} emissiveIntensity={brilho} />
    </mesh>
  );
};

const Linha = ({ brilho, pulso }) => {
  const xs = HIDRO.torres;
  const cabos = [];
  for (const dz of [-1.5, 0, 1.5]) {
    cabos.push([[8.5, 2.4, -5.6], [xs[0], 7.35, -7 + dz]]);
    for (let i = 0; i < xs.length - 1; i++) cabos.push([[xs[i], 7.35, -7 + dz], [xs[i + 1], 7.35, -7 + dz]]);
    cabos.push([[xs[xs.length - 1], 7.35, -7 + dz], [23, 2.4, -9.5]]);
  }
  return (
    <group>
      {xs.map((x) => <Torre key={x} x={x} />)}
      {cabos.map(([a, b], i) => <Cabo key={i} a={a} b={b} cor="#9ca3af" brilho={brilho} />)}
      {/* transformador elevador */}
      <group position={HIDRO.trafo}>
        <mesh position={[0, 1, 0]}>
          <boxGeometry args={[1.8, 2, 1.6]} />
          <meshStandardMaterial color="#6b7280" metalness={0.4} roughness={0.5} emissive={ENERGIA} emissiveIntensity={brilho * 0.3} />
        </mesh>
        {[-0.5, 0, 0.5].map((x) => (
          <mesh key={x} position={[x, 2.35, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 0.7, 8]} />
            <meshStandardMaterial color="#e5e7eb" />
          </mesh>
        ))}
      </group>
      {/* subestação perto da cidade */}
      <group position={HIDRO.sub}>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[2.2, 1.8, 1.8]} />
          <meshStandardMaterial color="#4b5563" metalness={0.4} roughness={0.5} emissive={ENERGIA} emissiveIntensity={brilho * 0.3} />
        </mesh>
      </group>
      {pulso !== null && [0, 0.33, 0.66].map((o) => {
        const p = pontoEnergia((pulso + o) % 1);
        return (
          <mesh key={o} position={p}>
            <sphereGeometry args={[0.32, 12, 10]} />
            <meshBasicMaterial color={ENERGIA} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const PREDIOS = (() => {
  const r = rndSeq(11);
  const out = [];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++) {
      const h = 3 + r() * 9;
      out.push({ x: 18.5 + i * 3.1 + r() * 0.6, z: -12 - j * 4.2, h, w: 2 + r() * 0.6, ordem: r() });
    }
  return out;
})();
const JANELAS = (() => {
  const r = rndSeq(5);
  return PREDIOS.map((p) => {
    const js = [];
    for (let a = 0; a < Math.floor(p.h / 1.4); a++)
      for (let c = 0; c < 2; c++) if (r() > 0.3) js.push([(c - 0.5) * p.w * 0.45, 0.9 + a * 1.4]);
    return js;
  });
})();

const Cidade = ({ luz }) => (
  <group>
    {PREDIOS.map((p, i) => {
      const acesa = luz >= 1 ? 1 : Math.min(Math.max((luz - p.ordem * 0.7) / 0.3, 0), 1);
      return (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h / 2, 0]}>
            <boxGeometry args={[p.w, p.h, 2.4]} />
            <meshStandardMaterial color="#1b2340" roughness={0.9} />
          </mesh>
          {JANELAS[i].map(([x, y], k) => (
            <mesh key={k} position={[x, y, 1.21]}>
              <planeGeometry args={[0.5, 0.7]} />
              <meshBasicMaterial color={acesa > 0.5 ? "#fde68a" : "#273152"} toneMapped={false} />
            </mesh>
          ))}
        </group>
      );
    })}
  </group>
);

const Estrelas = () => {
  const pts = useMemo(() => {
    const r = rndSeq(3);
    return [...Array(70)].map(() => [-30 + r() * 90, 14 + r() * 30, -40 - r() * 10]);
  }, []);
  return pts.map((p, i) => (
    <mesh key={i} position={p}>
      <sphereGeometry args={[0.09, 6, 4]} />
      <meshBasicMaterial color="#e0e7ff" />
    </mesh>
  ));
};

// raiox: 0 = visão normal, 1 = corte de raio-X. giro: ângulo da turbina (rad).
// fluxo: fase das gotas de água (0 = parado). gerando: brilho das bobinas (0..1).
// pulso: fase dos pulsos de energia (null = sem pulso). linha: brilho dos cabos. luz: luz da cidade (0..1).
export const Hidreletrica = ({ raiox = 0, giro = 0, fluxo = 0, gerando = 0, pulso = null, linha = 0, luz = 1, children }) => (
  <group>
    <color attach="background" args={["#0e1530"]} />
    <fog attach="fog" args={["#0e1530", 40, 110]} />
    <Estrelas />
    <mesh position={[-10, 26, -45]}>
      <sphereGeometry args={[2.2, 24, 16]} />
      <meshBasicMaterial color="#fef3c7" />
    </mesh>
    <Terreno />
    <Represa raiox={raiox} />
    <Paredao raiox={raiox} />
    <CasaDeForca raiox={raiox} giro={giro} fluxo={fluxo} gerando={gerando} />
    <Linha brilho={linha} pulso={pulso} />
    <Cidade luz={luz} />
    {children}
  </group>
);
