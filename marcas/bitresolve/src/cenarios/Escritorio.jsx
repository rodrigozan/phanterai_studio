import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import { CORES, MASSINHA } from "../tema";

const rand = (seed) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const Predios = () => {
  const predios = useMemo(() => {
    const lista = [];
    let x = -7;
    let i = 0;
    while (x < 7) {
      const w = 0.9 + rand(i) * 1.1;
      const h = 2.5 + rand(i + 50) * 4;
      const janelas = [];
      for (let cx = 0; cx < Math.floor(w / 0.32); cx++) {
        for (let cy = 0; cy < Math.floor(h / 0.42); cy++) {
          const k = i * 100 + cx * 10 + cy;
          if (rand(k) > 0.62) janelas.push([cx, cy, rand(k + 7) > 0.7]);
        }
      }
      lista.push({ x: x + w / 2, w, h, janelas, z: -5.5 - rand(i + 9) * 1.5 });
      x += w + 0.15;
      i++;
    }
    return lista;
  }, []);
  return (
    <group>
      {predios.map((p, i) => (
        <group key={i} position={[p.x, p.h / 2 - 0.5, p.z]}>
          <mesh>
            <boxGeometry args={[p.w, p.h, 0.4]} />
            <meshStandardMaterial color={CORES.predio} roughness={1} />
          </mesh>
          {p.janelas.map(([cx, cy, fria], j) => (
            <mesh key={j} position={[-p.w / 2 + 0.22 + cx * 0.32, -p.h / 2 + 0.3 + cy * 0.42, 0.21]}>
              <planeGeometry args={[0.16, 0.2]} />
              <meshBasicMaterial color={fria ? CORES.janelaFria : CORES.janelaAcesa} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

const Chuva = ({ frame }) => {
  const gotas = useMemo(() => Array.from({ length: 60 }, (_, i) => [rand(i + 300) * 10 - 5, rand(i + 400) * 8, rand(i + 500)]), []);
  return (
    <group position={[0, 0, -3.2]}>
      {gotas.map(([x, y0, v], i) => {
        const y = 7 - ((y0 + frame * (0.12 + v * 0.06)) % 8);
        return (
          <mesh key={i} position={[x, y, 0]} rotation={[0, 0, 0.25]}>
            <planeGeometry args={[0.012, 0.35]} />
            <meshBasicMaterial color="#8aa0e8" transparent opacity={0.35} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Cadeira = ({ giro = 0, faixa = true }) => (
  <group rotation={[0, giro, 0]}>
    <RoundedBox args={[1.25, 0.16, 1.05]} radius={0.07} smoothness={4} position={[0, 0.48, 0.05]}>
      <meshStandardMaterial color={CORES.cadeira} roughness={0.55} />
    </RoundedBox>
    <RoundedBox args={[1.35, 1.9, 0.2]} radius={0.18} smoothness={5} position={[0, 1.45, -0.48]} rotation={[-0.08, 0, 0]}>
      <meshStandardMaterial color={CORES.cadeira} roughness={0.55} />
    </RoundedBox>
    {[-1, 1].map((s) => (
      <RoundedBox key={s} args={[0.14, 0.12, 0.8]} radius={0.05} smoothness={3} position={[0.68 * s, 0.85, 0.05]}>
        <meshStandardMaterial color={CORES.cadeira} roughness={0.55} />
      </RoundedBox>
    ))}
    {faixa ? (
      <mesh
        position={[0, 1.08 - (Number(faixa) - 1) * 0.35, -0.12]}
        rotation={[Math.PI / 2 + (Number(faixa) - 1) * 0.35, 0, 0]}
        scale={[Number(faixa), 0.82 * Number(faixa), 1]}
      >
        <torusGeometry args={[0.62, 0.055, 12, 48]} />
        <meshStandardMaterial color={CORES.faixa} roughness={0.5} />
      </mesh>
    ) : null}
    <mesh position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.06, 0.06, 0.4, 16]} />
      <meshStandardMaterial color="#2a2a30" metalness={0.6} roughness={0.3} />
    </mesh>
  </group>
);

const Monitor = ({ brilho = 1 }) => (
  <group position={[-1.75, 1.3, 1.45]} rotation={[0, 0.55, 0]}>
    <RoundedBox args={[1.3, 0.85, 0.08]} radius={0.04} smoothness={3}>
      <meshStandardMaterial color="#101014" roughness={0.4} />
    </RoundedBox>
    <mesh position={[0, 0, 0.045]}>
      <planeGeometry args={[1.2, 0.75]} />
      <meshBasicMaterial color="#e9e6ff" toneMapped={false} />
    </mesh>
    {[0.22, 0.08, -0.06, -0.2].map((y, i) => (
      <mesh key={i} position={[-0.12 + (i % 2) * 0.05, y, 0.05]}>
        <planeGeometry args={[0.8 - i * 0.12, 0.06]} />
        <meshBasicMaterial color={i === 0 ? "#7c5cf0" : "#b7b1dd"} toneMapped={false} />
      </mesh>
    ))}
    <pointLight position={[0, 0, 0.6]} intensity={1.6 * brilho} distance={3} color="#c9c2ff" />
  </group>
);

export const Escritorio = ({ frame = 0 }) => (
  <group>
    <mesh position={[0, 3, -7.5]}>
      <planeGeometry args={[30, 16]} />
      <meshBasicMaterial color={CORES.ceu} />
    </mesh>
    <Predios />
    <Chuva frame={frame} />
    <group position={[0, 0, -2.6]}>
      {[-2.4, 2.4].map((x) => (
        <mesh key={x} position={[x, 2.5, 0]}>
          <boxGeometry args={[0.35, 6, 0.3]} />
          <meshStandardMaterial color="#0c0d24" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[8, 0.2, 0.3]} />
        <meshStandardMaterial color="#0c0d24" roughness={0.9} />
      </mesh>
    </group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#1b1a3a" roughness={0.9} />
    </mesh>
    <RoundedBox args={[6, 0.18, 1.4]} radius={0.06} smoothness={3} position={[0, 0.78, 1.7]}>
      <meshStandardMaterial color={CORES.mesa} {...MASSINHA} />
    </RoundedBox>
    <Monitor />
  </group>
);
