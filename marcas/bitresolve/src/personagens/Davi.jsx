import { useMemo } from "react";
import { CORES, MASSINHA } from "../tema";

const Massa = ({ color, ...rest }) => <meshStandardMaterial color={color} {...MASSINHA} {...rest} />;

const pontosCabelo = () => {
  const pts = [];
  const n = 70;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 1.25;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (y < -0.05 && z > 0.15) continue;
    if (y < 0.28 && z > 0.55) continue;
    pts.push([x, y, z, 0.17 + ((i * 37) % 7) * 0.012]);
  }
  return pts;
};

const Olho = ({ x, olhar = [0, 0], arregalado = 1 }) => (
  <group position={[x, 0.12, 0.47]}>
    <mesh scale={[1, arregalado, 0.7]}>
      <sphereGeometry args={[0.14, 32, 24]} />
      <meshStandardMaterial color="#f4f1ea" roughness={0.35} />
    </mesh>
    <mesh position={[0.06 * olhar[0], 0.05 * olhar[1], 0.095]}>
      <sphereGeometry args={[0.055, 24, 16]} />
      <meshStandardMaterial color="#111" roughness={0.3} />
    </mesh>
    <mesh position={[0.06 * olhar[0] + 0.02, 0.05 * olhar[1] + 0.025, 0.14]}>
      <sphereGeometry args={[0.014, 12, 8]} />
      <meshBasicMaterial color="#fff" />
    </mesh>
  </group>
);

export const DaviCabeca = ({ boca = 0.5, sobrancelha = 0.3, olhar = [0, 0], arregalado = 1.1 }) => {
  const cabelo = useMemo(pontosCabelo, []);
  return (
    <group>
      <mesh scale={[1, 1.02, 0.92]}>
        <sphereGeometry args={[0.55, 48, 40]} />
        <Massa color={CORES.pele} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.53 * s, 0.02, 0]} scale={[0.5, 1, 0.8]}>
          <sphereGeometry args={[0.12, 20, 16]} />
          <Massa color={CORES.peleSombra} />
        </mesh>
      ))}
      <group position={[0, 0.2, -0.04]} scale={[0.66, 0.5, 0.62]}>
        {cabelo.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1.35, 1, 1.35]}>
            <sphereGeometry args={[r * 1.45, 18, 14]} />
            <Massa color={CORES.cabelo} />
          </mesh>
        ))}
      </group>
      <Olho x={-0.19} olhar={olhar} arregalado={arregalado} />
      <Olho x={0.19} olhar={olhar} arregalado={arregalado} />
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[0.2 * s, 0.33 + sobrancelha * 0.05, 0.5]}
          rotation={[0, 0, s * (0.1 + sobrancelha * 0.25)]}
        >
          <boxGeometry args={[0.2, 0.045, 0.04]} />
          <Massa color={CORES.cabelo} />
        </mesh>
      ))}
      <mesh position={[0, -0.02, 0.55]} scale={[0.85, 1.1, 0.9]}>
        <sphereGeometry args={[0.1, 24, 18]} />
        <Massa color={CORES.peleSombra} />
      </mesh>
      <group position={[0, -0.25, 0.46]}>
        <mesh scale={[0.15, 0.04 + boca * 0.1, 0.06]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#3a0d0d" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.012 + boca * 0.055, 0.04]}>
          <boxGeometry args={[0.15, 0.035, 0.02]} />
          <meshStandardMaterial color="#f1ede4" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

const PostIts = ({ quantos }) =>
  [
    [-0.18, 0.36, 0.42, 0.25],
    [0.14, 0.4, 0.43, -0.3],
    [0.02, 0.5, 0.36, 0.1],
  ]
    .slice(0, quantos)
    .map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z + 0.08]} rotation={[-0.35, 0, r]}>
        <boxGeometry args={[0.2, 0.2, 0.012]} />
        <meshStandardMaterial color={["#fde047", "#f9a8d4", "#86efac"][i]} roughness={0.8} />
      </mesh>
    ));

export const DaviSentado = ({ boca, sobrancelha, olhar, arregalado, inclinaCabeca = 0, bracos = 0, perna = 0, postIts = 0 }) => (
  <group>
    <group position={[0, 1.02, 0]}>
      <mesh scale={[1, 1.1, 0.8]}>
        <capsuleGeometry args={[0.36, 0.42, 8, 24]} />
        <Massa color={CORES.camisa} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[0.42 * s, 0.25, 0.02]} rotation={[0.25 + bracos * 0.6, 0, s * (0.18 + bracos * 0.3)]}>
          <mesh position={[0, -0.28, 0]}>
            <capsuleGeometry args={[0.11, 0.42, 6, 16]} />
            <Massa color={CORES.camisa} />
          </mesh>
          <mesh position={[0, -0.6, 0.02]}>
            <sphereGeometry args={[0.11, 20, 16]} />
            <Massa color={CORES.pele} />
          </mesh>
        </group>
      ))}
    </group>
    <group position={[0, 1.9, 0.02]} rotation={[inclinaCabeca * 0.4, 0, inclinaCabeca]}>
      <DaviCabeca boca={boca} sobrancelha={sobrancelha} olhar={olhar} arregalado={arregalado} />
      <PostIts quantos={postIts} />
    </group>
    {[-1, 1].map((s) => (
      <group key={s} position={[0, 0.6, 0.1]} rotation={[s > 0 ? -perna * 1.1 : 0, 0, 0]}>
        <group position={[0, -0.6, -0.1]}>
        <mesh position={[0.18 * s, 0.6, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.14, 0.42, 6, 16]} />
          <Massa color={CORES.calca} />
        </mesh>
        <mesh position={[0.18 * s, 0.32, 0.62]}>
          <capsuleGeometry args={[0.12, 0.36, 6, 16]} />
          <Massa color={CORES.calca} />
        </mesh>
        <mesh position={[0.18 * s, 0.07, 0.7]} scale={[1, 0.65, 1.5]}>
          <sphereGeometry args={[0.14, 20, 14]} />
          <Massa color={CORES.tenis} />
        </mesh>
        </group>
      </group>
    ))}
  </group>
);
