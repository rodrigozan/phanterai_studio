// Ponte rodoviária em viga de concreto, em corte de maquete (Raio-X 3D · EP35).
// A ponte segue o eixo X (caminhão vai para +X). Pilares em x = ±7,5; encontros em x = ±22.
// Do alto para baixo: pavimento e tabuleiro (laje), 3 vigas com aço embaixo, aparelhos de apoio de borracha,
// travessa e pilar, bloco e estacas, solo e rocha. O rio corre em Z entre x = -5 e 5.
// nivel (0..5): quanto do caminho da carga já acendeu (1 tabuleiro, 2 vigas, 3 apoio e pilar, 4 bloco e estacas, 5 solo/rocha).
import { Edges } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

export const PONTE = {
  pilar: 7.5,
  topo: 6.95, // pavimento
  deckBase: 6.45,
  vigaBase: 5.15,
  apoioBase: 4.9,
  capa: 4.3,
  bloco: -1.6,
  rocha: -8,
  ponta: -10.4,
  davi: [12, 0, 4],
};
const P = PONTE;
const AZUL_RX = "#38bdf8";
const AMARELO = "#facc15";
const AGUA = "#1d6fd6";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rampa = (nivel, k) => clamp(nivel - (k - 1));

// fundo (y) até onde a carga já desceu, conforme o nível
export const fundoDaCarga = (nivel) => {
  const xs = [0, 1, 2, 3, 4, 5];
  const ys = [P.topo, P.deckBase, P.vigaBase, 0, P.bloco, P.ponta];
  const n = clamp(nivel, 0, 5);
  const i = Math.min(Math.floor(n), 4);
  return ys[i] + (ys[i + 1] - ys[i]) * (n - xs[i]);
};

// Peça de concreto: opaca no normal; vidro com borda azul no raio-X; acende em amarelo com a carga.
const Peca = ({ args, position, raiox, luz = 0, cor = "#9aa1ad", rotation }) => {
  const vidro = raiox > 0.5;
  return (
    <mesh key={vidro ? "v" : "o"} position={position} rotation={rotation}>
      <boxGeometry args={args} />
      <meshStandardMaterial
        color={vidro ? "#5b7bb5" : cor}
        emissive={AMARELO}
        emissiveIntensity={0.7 * luz}
        roughness={0.85}
        transparent={vidro}
        opacity={vidro ? 0.16 + 0.22 * luz : 1}
        depthWrite={!vidro}
      />
      {vidro && <Edges color={luz > 0.4 ? AMARELO : AZUL_RX} threshold={15} />}
    </mesh>
  );
};

const Roda = ({ x, z, giro }) => (
  <group position={[x, 0.55, z]} rotation={[0, 0, giro]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.55, 0.55, 0.5, 20]} />
      <meshStandardMaterial color="#111318" roughness={0.9} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.28, 0.28, 0.54, 12]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
    </mesh>
    <mesh position={[0.4, 0, 0]}>
      <boxGeometry args={[0.1, 0.1, 0.56]} />
      <meshStandardMaterial color="#f8fafc" />
    </mesh>
  </group>
);

// Caminhão cegonha simples, virado para +X. folga > 0 desenha o "caminhão de cálculo" (x1,35) em verde.
export const Caminhao = ({ x, folga = 0 }) => {
  const giro = -x / 0.55;
  return (
    <group position={[x, P.topo, 0]}>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[9.4, 0.4, 2.4]} />
        <meshStandardMaterial color="#1f2937" roughness={0.8} />
      </mesh>
      <mesh position={[4.1, 2.25, 0]}>
        <boxGeometry args={[2.2, 2.3, 2.4]} />
        <meshStandardMaterial color="#dc2626" roughness={0.6} />
      </mesh>
      <mesh position={[5.05, 2.55, 0]}>
        <boxGeometry args={[0.1, 1.0, 2.0]} />
        <meshStandardMaterial color="#a5d8ff" roughness={0.1} transparent opacity={0.6} />
      </mesh>
      <mesh position={[-1.0, 2.55, 0]}>
        <boxGeometry args={[6.4, 2.8, 2.5]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
      </mesh>
      <mesh position={[-1.0, 2.55, 1.26]}>
        <boxGeometry args={[5.6, 0.5, 0.02]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      {[4.1, -1.2, -2.6].map((rx) => [-1.2, 1.2].map((rz) => <Roda key={`${rx}${rz}`} x={rx} z={rz} giro={giro} />))}
      {folga > 0.01 && (
        <mesh position={[0.6, 2.7, 0]} scale={[1, 1, 1]}>
          <boxGeometry args={[9.4 * (1 + 0.35 * folga), 4.6 * (1 + 0.35 * folga), 2.5 * (1 + 0.35 * folga)]} />
          <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={0.5} transparent opacity={0.18} depthWrite={false} />
          <Edges color="#86efac" threshold={15} />
        </mesh>
      )}
    </group>
  );
};

const Pulsos = ({ t, nivel, caminhaoX }) => {
  const fundo = fundoDaCarga(nivel);
  const topo = P.topo;
  const verticais = [];
  if (nivel > 0.05) {
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.55 + i / 7) % 1;
      const y = topo - u * (topo - P.ponta);
      if (y >= fundo) verticais.push(y);
    }
  }
  const horizontais = [];
  if (nivel > 1.3) {
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.6 + i / 5) % 1;
      horizontais.push(caminhaoX + (P.pilar - caminhaoX) * u);
    }
  }
  const brilho = <meshStandardMaterial color={AMARELO} emissive={AMARELO} emissiveIntensity={3} toneMapped={false} />;
  return (
    <group>
      {verticais.map((y, i) => (
        <mesh key={`v${i}`} position={[P.pilar, y, 0]}>
          <sphereGeometry args={[0.26, 14, 10]} />
          {brilho}
        </mesh>
      ))}
      {horizontais.map((x, i) => (
        <mesh key={`h${i}`} position={[x, 5.8, 0]}>
          <sphereGeometry args={[0.2, 12, 8]} />
          {brilho}
        </mesh>
      ))}
    </group>
  );
};

const Cenario = ({ raiox, nivel, caminhaoX, folga, t }) => {
  const dek = rampa(nivel, 1);
  const vig = rampa(nivel, 2);
  const pil = rampa(nivel, 3);
  const est = rampa(nivel, 4);
  const solo = rampa(nivel, 5);
  const vidro = raiox > 0.5;
  const aco = useMemo(() => [-2, 0, 2], []);
  return (
    <group>
      {/* terreno: solo dos dois lados e rocha embaixo (transparentes no raio-X) */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh key={vidro ? "sv" : "so"} position={[s * 32.5, -4, 0]}>
            <boxGeometry args={[55, 8, 22]} />
            <meshStandardMaterial color={vidro ? "#8a6a48" : "#173326"} emissive={AMARELO} emissiveIntensity={0.15 * solo} roughness={1} transparent={vidro} opacity={vidro ? 0.22 : 1} depthWrite={!vidro} />
            {vidro && <Edges color="#c7a47a" threshold={15} />}
          </mesh>
          <mesh position={[s * 32.5, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[55, 22]} />
            <meshStandardMaterial color="#1d4a33" roughness={1} transparent opacity={vidro ? 0.25 : 1} depthWrite={!vidro} />
          </mesh>
        </group>
      ))}
      <mesh key={vidro ? "rv" : "ro"} position={[0, -11, 0]}>
        <boxGeometry args={[120, 6, 22]} />
        <meshStandardMaterial color={vidro ? "#7b8798" : "#4b5563"} emissive={AMARELO} emissiveIntensity={0.5 * solo} roughness={1} transparent={vidro} opacity={vidro ? 0.28 + 0.2 * solo : 1} depthWrite={!vidro} />
        {vidro && <Edges color={solo > 0.4 ? AMARELO : "#cbd5e1"} threshold={15} />}
      </mesh>
      <mesh position={[0, -4, 0]}>
        <boxGeometry args={[10, 8, 22]} />
        <meshStandardMaterial color={vidro ? "#8a6a48" : "#3b2a1c"} roughness={1} transparent={vidro} opacity={vidro ? 0.2 : 1} depthWrite={!vidro} />
      </mesh>
      {/* rio */}
      <mesh position={[0, -0.9, 0]}>
        <boxGeometry args={[10, 1.8, 22]} />
        <meshStandardMaterial color={AGUA} emissive="#0b2a5c" emissiveIntensity={0.5} roughness={0.15} transparent opacity={0.8} depthWrite={false} />
      </mesh>
      {/* morros ao fundo */}
      {[[-30, -16, 9], [-8, -19, 12], [18, -17, 10], [40, -15, 8]].map(([x, z, h], i) => (
        <mesh key={i} position={[x, h / 2 - 0.5, z]}>
          <coneGeometry args={[9, h, 6]} />
          <meshStandardMaterial color="#1a2e24" roughness={1} flatShading />
        </mesh>
      ))}

      {/* encontros */}
      {[-1, 1].map((s) => (
        <Peca key={s} args={[3, 5.2, 7]} position={[s * 23.5, 2.6, 0]} raiox={raiox} luz={0} />
      ))}

      {/* pilares, travessa, bloco e estacas */}
      {[-1, 1].map((s) => {
        const px = s * P.pilar;
        const ativo = s > 0;
        const lp = ativo ? pil : 0;
        const le = ativo ? est : 0;
        return (
          <group key={s}>
            <mesh key={vidro ? "pv" : "po"} position={[px, P.capa / 2, 0]}>
              <cylinderGeometry args={[0.8, 0.9, P.capa, 24]} />
              <meshStandardMaterial color={vidro ? "#5b7bb5" : "#a3a8b4"} emissive={AMARELO} emissiveIntensity={0.7 * lp} roughness={0.85} transparent={vidro} opacity={vidro ? 0.16 + 0.22 * lp : 1} depthWrite={!vidro} />
              {vidro && <Edges color={lp > 0.4 ? AMARELO : AZUL_RX} threshold={15} />}
            </mesh>
            <Peca args={[2.4, 0.6, 6]} position={[px, P.capa + 0.3, 0]} raiox={raiox} luz={lp} />
            <Peca args={[3.4, 1.6, 4.2]} position={[px, P.bloco / 2 - 0.0, 0]} raiox={raiox} luz={le} />
            {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => (
              <mesh key={`${a}${b}`} position={[px + a * 1.1, (P.bloco + P.ponta) / 2, b * 1.4]}>
                <cylinderGeometry args={[0.34, 0.34, P.bloco - P.ponta, 14]} />
                <meshStandardMaterial color={vidro ? "#7a8bb0" : "#8d939f"} emissive={AMARELO} emissiveIntensity={0.9 * le} roughness={0.8} transparent={vidro} opacity={vidro ? 0.35 + 0.35 * le : 1} />
              </mesh>
            ))}
            {/* aparelhos de apoio de borracha, um por viga */}
            {aco.map((z) => (
              <mesh key={z} position={[px, P.apoioBase + 0.125, z]}>
                <boxGeometry args={[0.8, 0.25, 0.8]} />
                <meshStandardMaterial color="#17181c" emissive={AMARELO} emissiveIntensity={1.4 * lp} roughness={0.95} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* vigas e aço */}
      {aco.map((z) => (
        <group key={z}>
          <Peca args={[44, P.deckBase - P.vigaBase, 0.7]} position={[0, (P.deckBase + P.vigaBase) / 2, z]} raiox={raiox} luz={vig} />
          {raiox > 0.5 &&
            [-0.18, 0.18].map((dz) => (
              <mesh key={dz} position={[0, P.vigaBase + 0.25, z + dz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.07, 0.07, 43.6, 8]} />
                <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={0.4 + 1.6 * vig} toneMapped={false} />
              </mesh>
            ))}
        </group>
      ))}

      {/* tabuleiro e pavimento */}
      <Peca args={[44, P.topo - 0.1 - P.deckBase, 7]} position={[0, (P.deckBase + P.topo - 0.1) / 2, 0]} raiox={raiox} luz={dek} />
      <mesh position={[0, P.topo - 0.05, 0]}>
        <boxGeometry args={[44, 0.1, 6.6]} />
        <meshStandardMaterial color="#2a2d36" roughness={0.9} />
      </mesh>
      {[-3, 3].map((z) => (
        <mesh key={z} position={[0, P.topo + 0.4, z * 1.1]}>
          <boxGeometry args={[44, 0.8, 0.3]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
        </mesh>
      ))}
      {/* faixa central tracejada */}
      {Array.from({ length: 11 }).map((_, i) => (
        <mesh key={i} position={[-20 + i * 4, P.topo + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2, 0.15]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      ))}

      <Caminhao x={caminhaoX} folga={folga} />
      <Pulsos t={t} nivel={nivel} caminhaoX={caminhaoX} />
    </group>
  );
};

export const Ponte = ({ raiox = 0, nivel = 0, caminhaoX = 0, folga = 0, t = 0, children }) => (
  <group>
    <Cenario raiox={raiox} nivel={nivel} caminhaoX={caminhaoX} folga={folga} t={t} />
    {children}
  </group>
);
