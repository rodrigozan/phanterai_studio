import { RoundedBox } from "@react-three/drei";
import { CORES, MASSINHA } from "../tema";

const Massa = ({ color, ...rest }) => <meshStandardMaterial color={color} {...MASSINHA} {...rest} />;

export const Bit = ({ piscar = 0, olhar = [0, 0], bracoDireito = 0, bracoEsquerdo = 0, inclina = 0, brilho = 1 }) => (
  <group rotation={[0, 0, inclina]}>
    <RoundedBox args={[0.9, 1.0, 0.7]} radius={0.28} smoothness={6} position={[0, 0.95, 0]}>
      <Massa color={CORES.bitCorpo} />
    </RoundedBox>
    <mesh position={[0, 1.0, 0.36]}>
      <circleGeometry args={[0.13, 32]} />
      <meshStandardMaterial color={CORES.bitDetalhe} emissive={CORES.bitDetalhe} emissiveIntensity={0.6 * brilho} />
    </mesh>
    <group position={[0, 1.95, 0]}>
      <RoundedBox args={[1.05, 0.82, 0.8]} radius={0.3} smoothness={6}>
        <Massa color={CORES.bitCorpo} />
      </RoundedBox>
      <RoundedBox args={[0.84, 0.56, 0.1]} radius={0.12} smoothness={4} position={[0, 0, 0.37]}>
        <meshStandardMaterial color={CORES.bitTela} roughness={0.25} metalness={0.1} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.19 * s + olhar[0] * 0.05, 0.03 + olhar[1] * 0.04, 0.43]} scale={[1, Math.max(0.08, 1 - piscar), 1]}>
          <capsuleGeometry args={[0.055, 0.1, 6, 16]} />
          <meshStandardMaterial color={CORES.bitOlho} emissive={CORES.bitOlho} emissiveIntensity={1.6 * brilho} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.55 * s, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.08, 24]} />
          <Massa color={CORES.bitDetalhe} />
        </mesh>
      ))}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.22, 12]} />
        <Massa color={CORES.bitDetalhe} />
      </mesh>
      <mesh position={[0, 0.64, 0]}>
        <sphereGeometry args={[0.07, 20, 16]} />
        <meshStandardMaterial color={CORES.bitDetalhe} emissive={CORES.bitDetalhe} emissiveIntensity={0.8 * brilho} />
      </mesh>
    </group>
    {[
      [-1, bracoEsquerdo],
      [1, bracoDireito],
    ].map(([s, b]) => (
      <group key={s} position={[0.5 * s, 1.22, 0]} rotation={[-b * 1.3, 0, s * (0.35 - b * 0.2)]}>
        <mesh position={[0, -0.3, 0]}>
          <capsuleGeometry args={[0.1, 0.42, 6, 16]} />
          <Massa color={CORES.bitCorpo} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <sphereGeometry args={[0.12, 20, 16]} />
          <Massa color={CORES.bitDetalhe} />
        </mesh>
      </group>
    ))}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0.22 * s, 0.25, 0]}>
        <capsuleGeometry args={[0.12, 0.25, 6, 16]} />
        <Massa color={CORES.bitCorpo} />
      </mesh>
    ))}
  </group>
);
