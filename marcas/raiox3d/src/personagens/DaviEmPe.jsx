// Davi em pé (mesmo boneco de massinha do Bit Resolve, reaproveitando a cabeça).
import { CORES, MASSINHA } from "../../../bitresolve/src/tema";
import { DaviCabeca } from "../../../bitresolve/src/personagens/Davi";

const Massa = ({ color }) => <meshStandardMaterial color={color} {...MASSINHA} />;

// bracos: 0 = soltos, 1 = para cima (pânico); cruzado: 0..1 braços cruzados no peito
export const DaviEmPe = ({ boca, sobrancelha, olhar, arregalado, bracos = 0, cruzado = 0, inclinaCabeca = 0 }) => (
  <group>
    <group position={[0, 1.38, 0]}>
      <mesh scale={[1, 1.1, 0.8]}>
        <capsuleGeometry args={[0.36, 0.42, 8, 24]} />
        <Massa color={CORES.camisa} />
      </mesh>
      {[-1, 1].map((s) => {
        const sobe = bracos * (1 - cruzado);
        return (
          <group
            key={s}
            position={[0.42 * s, 0.25, 0.02]}
            rotation={[-cruzado * 1.3, 0, s * (0.15 + sobe * 2.5) - s * cruzado * 0.9]}
          >
            <mesh position={[0, -0.28, 0]}>
              <capsuleGeometry args={[0.11, 0.42, 6, 16]} />
              <Massa color={CORES.camisa} />
            </mesh>
            <mesh position={[0, -0.6, 0.02]}>
              <sphereGeometry args={[0.11, 20, 16]} />
              <Massa color={CORES.pele} />
            </mesh>
          </group>
        );
      })}
    </group>
    <group position={[0, 2.26, 0.02]} rotation={[inclinaCabeca * 0.4, 0, inclinaCabeca]}>
      <DaviCabeca boca={boca} sobrancelha={sobrancelha} olhar={olhar} arregalado={arregalado} />
    </group>
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh position={[0.18 * s, 0.62, 0]}>
          <capsuleGeometry args={[0.14, 0.5, 6, 16]} />
          <Massa color={CORES.calca} />
        </mesh>
        <mesh position={[0.18 * s, 0.1, 0.08]} scale={[1, 0.65, 1.5]}>
          <sphereGeometry args={[0.14, 20, 14]} />
          <Massa color={CORES.tenis} />
        </mesh>
      </group>
    ))}
  </group>
);
