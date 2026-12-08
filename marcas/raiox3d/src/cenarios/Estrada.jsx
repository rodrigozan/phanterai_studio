// Estrada e pista circular em raio-X (Raio-X 3D · EP02, engarrafamento fantasma).
// Carro aponta para -Z. raiox: 0 = normal, 1 = lataria transparente (motoristas, rodas e discos de freio à mostra).
import { Edges, RoundedBox } from "@react-three/drei";
import { DaviSentado } from "../../../bitresolve/src/personagens/Davi";

const CORES_CARROS = ["#e11d48", "#2563eb", "#16a34a", "#eab308", "#7c3aed", "#0891b2", "#db2777", "#65a30d", "#ea580c", "#475569"];
const CORES_ROUPA = ["#334155", "#9a3412", "#1e3a8a", "#065f46", "#6b21a8", "#854d0e"];
const PELES = ["#c98b68", "#8d5a3b", "#e0b48f", "#a0694a"];
export const COR_DAVI = "#f97316";

const Lataria = ({ cor, raiox, args, position, radius = 0.18 }) => (
  <RoundedBox args={args} radius={radius} smoothness={2} position={position}>
    <meshStandardMaterial
      color={raiox > 0.5 ? "#38bdf8" : cor}
      emissive={raiox > 0.5 ? "#0ea5e9" : "#000000"}
      emissiveIntensity={0.25 * raiox}
      roughness={0.45}
      metalness={0.25}
      transparent={raiox > 0.01}
      opacity={1 - 0.8 * raiox}
      depthWrite={raiox < 0.3}
    />
    {raiox > 0.05 ? <Edges color="#bae6fd" transparent opacity={0.9 * raiox} /> : null}
  </RoundedBox>
);

// freio: 0..1 (intensidade da freada), vel: 0..1 (fração da velocidade de cruzeiro)
export const Carro = ({ cor, raiox = 0, freio = 0, rodas = 0, vel = 1, davi = null, motorista = 0, destaque = null, escala = 1, barra = true }) => (
  <group scale={escala}>
    <Lataria cor={cor} raiox={raiox} args={[2.0, 0.78, 4.4]} position={[0, 0.8, 0]} />
    {/* cabine de vidro */}
    <RoundedBox args={[1.78, 0.72, 2.3]} radius={0.16} smoothness={2} position={[0, 1.52, 0.25]}>
      <meshStandardMaterial color="#a5d8ff" roughness={0.1} metalness={0.2} transparent opacity={0.28} depthWrite={false} />
    </RoundedBox>
    <Lataria cor={cor} raiox={raiox} args={[1.8, 0.1, 2.0]} position={[0, 1.9, 0.3]} radius={0.04} />
    {/* rodas e discos de freio */}
    {[-1, 1].map((sx) =>
      [-1.4, 1.4].map((z) => (
        <group key={`${sx}${z}`} position={[0.95 * sx, 0.4, z]} rotation={[-rodas, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 20]} />
            <meshStandardMaterial color="#111318" roughness={0.9} transparent={raiox > 0.01} opacity={1 - 0.55 * raiox} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0.04 * sx, 0, 0]}>
            <cylinderGeometry args={[0.27, 0.27, 0.34, 16]} />
            <meshStandardMaterial
              color={freio > 0.05 ? "#ff3b1f" : "#9aa3b5"}
              emissive="#ff3b1f"
              emissiveIntensity={freio * 2.2}
              metalness={0.6}
              roughness={0.4}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.18 * sx, 0.2, 0]}>
            <boxGeometry args={[0.04, 0.08, 0.3]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
        </group>
      )),
    )}
    {/* luzes de freio e faróis */}
    {[-1, 1].map((sx) => (
      <group key={sx}>
        <mesh position={[0.68 * sx, 0.95, 2.2]}>
          <boxGeometry args={[0.46, 0.2, 0.06]} />
          <meshStandardMaterial color="#7f1d1d" emissive="#ff1a1a" emissiveIntensity={0.35 + 3.5 * Math.min(1, freio * 2)} toneMapped={false} />
        </mesh>
        <mesh position={[0.66 * sx, 0.9, -2.2]}>
          <boxGeometry args={[0.42, 0.18, 0.06]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>
    ))}
    {/* motorista */}
    {davi ? (
      <group position={[-0.42, 0.74, 0.55]} rotation={[0, Math.PI, 0]} scale={0.42}>
        <DaviSentado {...davi} />
      </group>
    ) : (
      <group position={[-0.42, 0.9, 0.55]}>
        <mesh scale={[1, 1.15, 0.8]}>
          <capsuleGeometry args={[0.2, 0.3, 6, 12]} />
          <meshStandardMaterial color={CORES_ROUPA[motorista % CORES_ROUPA.length]} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshStandardMaterial color={PELES[motorista % PELES.length]} roughness={0.8} />
        </mesh>
      </group>
    )}
    {/* barra de velocidade (só no raio-X) */}
    {barra && raiox > 0.05 ? (
      <group position={[0, 2.7, 0.2]}>
        <mesh>
          <boxGeometry args={[2.1, 0.12, 0.5]} />
          <meshBasicMaterial color="#0b1024" transparent opacity={0.6 * raiox} />
        </mesh>
        <mesh position={[-1.0 + vel, 0.04, 0]}>
          <boxGeometry args={[Math.max(0.04, 2 * vel), 0.14, 0.42]} />
          <meshBasicMaterial color={`hsl(${Math.round(120 * vel)}, 85%, 52%)`} transparent opacity={raiox} toneMapped={false} />
        </mesh>
      </group>
    ) : null}
    {destaque ? (
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.6, 3.0, 40]} />
        <meshBasicMaterial color={destaque} transparent opacity={0.85} toneMapped={false} />
      </mesh>
    ) : null}
  </group>
);

export const corCarro = (i) => CORES_CARROS[(i + 20) % CORES_CARROS.length];

const ARVORES = Array.from({ length: 46 }, (_, k) => {
  const s = Math.sin(k * 12.9898) * 43758.5453;
  const r = s - Math.floor(s);
  return { z: 120 - k * 12 - r * 6, x: (k % 2 ? 1 : -1) * (8 + r * 8), h: 2.2 + r * 2.4 };
});

// estrada reta de uma faixa ao longo de Z; onda: { de, ate, intensidade } em x (z = -x)
export const Estrada = ({ raiox = 0, onda = null, t = 0 }) => {
  const grade = raiox > 0.05;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -150]}>
        <planeGeometry args={[400, 600]} />
        <meshStandardMaterial color={grade ? "#0d1a2e" : "#1f3b2a"} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -150]}>
        <planeGeometry args={[6, 600]} />
        <meshStandardMaterial color={grade ? "#141c36" : "#2b2f3f"} roughness={0.95} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[2.8 * s, 0.01, -150]}>
          <planeGeometry args={[0.16, 600]} />
          <meshBasicMaterial color={grade ? "#38bdf8" : "#e5e7eb"} />
        </mesh>
      ))}
      {/* marcos na beira da pista (dão a noção de movimento) */}
      {Array.from({ length: 50 }, (_, k) => (
        <group key={k} position={[3.6, 0, 120 - k * 10]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.14, 0.9, 0.14]} />
            <meshStandardMaterial color="#e5e7eb" />
          </mesh>
          <mesh position={[0, 0.78, 0.08]}>
            <boxGeometry args={[0.12, 0.14, 0.02]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
      {ARVORES.map((a, k) => (
        <group key={k} position={[a.x, 0, a.z]}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.16, 0.2, 1.2, 8]} />
            <meshStandardMaterial color="#5b3a24" />
          </mesh>
          <mesh position={[0, 1.2 + a.h / 2, 0]}>
            <coneGeometry args={[1.1, a.h, 10]} />
            <meshStandardMaterial color={grade ? "#1e3a5f" : "#2f6b3a"} roughness={0.9} transparent={grade} opacity={grade ? 0.55 : 1} />
          </mesh>
        </group>
      ))}
      {/* grade de raio-X no chão */}
      {grade
        ? Array.from({ length: 60 }, (_, k) => (
            <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 120 - k * 10]}>
              <planeGeometry args={[40, 0.05]} />
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.28 * raiox} />
            </mesh>
          ))
        : null}
      {/* a onda: trecho vermelho onde os carros estão quase parados */}
      {onda && raiox > 0.05 ? (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -(onda.de + onda.ate) / 2]}>
            <planeGeometry args={[5.6, onda.ate - onda.de]} />
            <meshBasicMaterial color="#ef4444" transparent opacity={raiox * (0.35 + 0.15 * Math.sin(t * 8)) * onda.intensidade} toneMapped={false} depthWrite={false} />
          </mesh>
          {/* setas apontando para trás (+Z), andando junto com a onda */}
          {[0, 1, 2].map((k) => {
            const z = -onda.ate + ((k + ((t * 1.5) % 1)) / 3) * (onda.ate - onda.de);
            return (
              <mesh key={k} position={[4.6, 0.6, z]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.6, 1.4, 3]} />
                <meshBasicMaterial color="#f87171" transparent opacity={raiox * onda.intensidade} toneMapped={false} />
              </mesh>
            );
          })}
        </group>
      ) : null}
    </group>
  );
};

// pista circular: arco vermelho da onda em [centro - largura, centro + largura] (rad)
export const PistaAnel = ({ raio, onda = 0, centro = 0, t = 0 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
      <circleGeometry args={[raio + 40, 64]} />
      <meshStandardMaterial color="#0d1a2e" roughness={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[raio - 2.6, raio + 2.6, 128]} />
      <meshStandardMaterial color="#141c36" roughness={0.95} />
    </mesh>
    {[-2.5, 2.5].map((d) => (
      <mesh key={d} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[raio + d - 0.08, raio + d + 0.08, 128]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
    ))}
    {Array.from({ length: 12 }, (_, k) => (
      <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[4 + k * 5, 4.06 + k * 5, 96]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} />
      </mesh>
    ))}
    {onda > 0.02 ? (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[raio - 2.4, raio + 2.4, 48, 1, centro - 0.55, 1.1]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={onda * (0.4 + 0.15 * Math.sin(t * 8))} toneMapped={false} depthWrite={false} />
      </mesh>
    ) : null}
  </group>
);
