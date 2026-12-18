// Casa na árvore em corte de maquete (Raio-X 3D · EP36).
// Tronco principal em x = 0, segundo tronco em x = 7,2. Duas vigas no eixo X apoiadas em:
//   - um parafuso grosso (TAB) em cada face do tronco principal (ponta fixa);
//   - um trilho no segundo tronco, onde a viga desliza (ponta solta).
// Mãos-francesas devolvem a força ao tronco; o piso tem uma folga em volta do tronco.
// sway1/sway2 = deslocamento do topo de cada tronco (vento); a casa acompanha o tronco principal.
import { Edges, Line } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

export const CASA = {
  H: 13,
  x2: 7.2,
  H2: 11,
  viga: 5.25, // centro da viga
  zViga: 1.15,
  piso: 5.55,
  tab: 4.9,
  davi: [3.3, 5.68, 0.35],
};
const C = CASA;
const AZUL_RX = "#38bdf8";
const AMARELO = "#facc15";
const VERMELHO = "#ef4444";
const MADEIRA = "#b7834f";
const CASCA = "#7a4a2b";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const desvio = (y, sway, H = C.H) => sway * Math.pow(clamp(y / H, 0, 1.3), 2);
const raio = (y, grow = 0) => 1.05 - 0.5 * clamp(y / C.H) + grow;

const geoTronco = ({ H, base, topo, sway, grow = 0, pinchY, pinch = 0 }) => {
  const g = new THREE.CylinderGeometry(1, 1, H, 36, 60, false);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + H / 2;
    let r = base + (topo - base) * (y / H) + grow;
    if (pinch > 0) r *= 1 - 0.3 * pinch * Math.exp(-Math.pow((y - pinchY) / 0.2, 2));
    p.setXYZ(i, p.getX(i) * r + desvio(y, sway, H), y, p.getZ(i) * r);
  }
  g.computeVertexNormals();
  return g;
};

// Peça de madeira/aço: opaca no normal; vidro com borda azul no raio-X; acende em amarelo com a carga.
const Peca = ({ args, position, rx, luz = 0, cor = MADEIRA, rotation, quaternion, alerta = 0 }) => {
  const vidro = rx > 0.5;
  return (
    <mesh key={vidro ? "v" : "o"} position={position} rotation={rotation} quaternion={quaternion}>
      <boxGeometry args={args} />
      <meshStandardMaterial
        color={alerta > 0.5 ? VERMELHO : vidro ? "#8a6a52" : cor}
        emissive={alerta > 0.5 ? VERMELHO : AMARELO}
        emissiveIntensity={alerta > 0.5 ? 0.9 : 0.75 * luz}
        roughness={0.85}
        transparent={vidro}
        opacity={vidro ? 0.34 + 0.34 * Math.max(luz, alerta) : 1}
        depthWrite={!vidro}
      />
      {vidro && <Edges color={alerta > 0.5 ? VERMELHO : luz > 0.4 ? AMARELO : AZUL_RX} threshold={15} />}
    </mesh>
  );
};

// barra entre dois pontos (mão-francesa)
const Barra = ({ a, b, esp = 0.24, ...resto }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.clone().normalize());
  return <Peca args={[dir.length(), esp, esp]} position={va.add(vb).multiplyScalar(0.5).toArray()} quaternion={q} {...resto} />;
};

const Tronco = ({ x, H, base, topo, sway, rx, grow = 0, pinchY, pinch = 0 }) => {
  const geo = useMemo(() => geoTronco({ H, base, topo, sway, grow, pinchY, pinch }), [H, base, topo, sway, grow, pinchY, pinch]);
  useEffect(() => () => geo.dispose(), [geo]);
  const vidro = rx > 0.5;
  const linhas = [0.15, 0.9, 1.7, 2.45, 3.3, 4.1, 4.85, 5.6].map((ang) =>
    Array.from({ length: 27 }, (_, i) => {
      const y = (i / 26) * H;
      let r = base + (topo - base) * (y / H) + grow;
      if (pinch > 0) r *= 1 - 0.3 * pinch * Math.exp(-Math.pow((y - pinchY) / 0.2, 2));
      return [Math.cos(ang) * r + desvio(y, sway, H), y, Math.sin(ang) * r];
    }),
  );
  return (
    <group position={[x, 0, 0]}>
      <mesh key={vidro ? "v" : "o"} geometry={geo}>
        <meshStandardMaterial
          color={vidro ? "#a0714f" : CASCA}
          roughness={0.95}
          transparent={vidro}
          opacity={vidro ? 0.28 : 1}
          depthWrite={!vidro}
          side={vidro ? THREE.DoubleSide : THREE.FrontSide}
          flatShading={!vidro}
        />
      </mesh>
      {vidro && linhas.map((pts, i) => <Line key={i} points={pts} color={AZUL_RX} lineWidth={2} transparent opacity={0.75} />)}
      {/* cerne */}
      {vidro && Array.from({ length: 22 }, (_, i) => {
        const y = 0.3 + (i / 22) * (H - 0.6);
        return (
          <mesh key={i} position={[desvio(y, sway, H), y, 0]}>
            <cylinderGeometry args={[0.16, 0.18, H / 22 + 0.02, 10]} />
            <meshStandardMaterial color="#d97706" transparent opacity={0.28} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const FOLHAS = [
  [0, 0, 0, 2.5], [-2.3, -0.9, 0.2, 1.7], [2.3, -0.5, -0.4, 1.8], [-1, 1.5, -0.3, 1.8], [1.3, 1.4, 0.3, 1.6], [0.2, -0.6, -1.5, 1.9],
];
const Copa = ({ x, y, sway, H, escala = 1, doente = 0, t }) => (
  <group position={[x + desvio(y, sway, H), y, 0]} scale={escala}>
    {FOLHAS.map(([fx, fy, fz, r], i) => (
      <mesh key={i} position={[fx + 0.08 * sway * Math.sin(t * 5 + i), fy, fz - 0.6]} rotation={[0.4 * i, 0.7 * i, 0]}>
        <icosahedronGeometry args={[r, 1]} />
        <meshStandardMaterial color={new THREE.Color(i % 2 ? "#2f9e57" : "#46b86b").lerp(new THREE.Color("#c9a227"), doente)} roughness={0.9} flatShading />
      </mesh>
    ))}
  </group>
);

// parafuso grosso de aço (TAB): rosca dentro do cerne, colar na casca e suporte da viga
const Parafuso = ({ s, off, rx, luz }) => {
  const r = raio(C.tab);
  const aco = <meshStandardMaterial color="#dbe4f0" metalness={0.55} roughness={0.3} emissive={AMARELO} emissiveIntensity={0.85 * luz} />;
  return (
    <group position={[off, C.tab, 0]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
      <mesh position={[0, 0, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 1.45, 18]} />
        {aco}
      </mesh>
      {[0.14, 0.27, 0.4, 0.53].map((z) => (
        <mesh key={z} position={[0, 0, z]}>
          <torusGeometry args={[0.19, 0.04, 8, 20]} />
          {aco}
        </mesh>
      ))}
      <mesh position={[0, 0, r - 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.3, 24]} />
        {aco}
      </mesh>
      <mesh position={[0, 0.14, C.zViga]}>
        <boxGeometry args={[0.7, 0.1, 0.42]} />
        {aco}
      </mesh>
      {rx > 0.5 && (
        <mesh position={[0, 0, r - 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.32, 24]} />
          <meshBasicMaterial color={AZUL_RX} wireframe transparent opacity={0.25} />
        </mesh>
      )}
    </group>
  );
};

const Seta = ({ position, rotation, cor = AMARELO, tam = 1 }) => (
  <group position={position} rotation={rotation} scale={tam}>
    <mesh position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.11, 0.11, 0.7, 12]} />
      <meshBasicMaterial color={cor} toneMapped={false} />
    </mesh>
    <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.3, 0.45, 16]} />
      <meshBasicMaterial color={cor} toneMapped={false} />
    </mesh>
  </group>
);

// bolinhas que percorrem um caminho (carga ou seiva)
const Pulsos = ({ pontos, t, n = 4, vel = 0.7, cor = AMARELO, r = 0.13 }) => {
  const curva = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.05);
  return Array.from({ length: n }, (_, i) => {
    const u = (t * vel + i / n) % 1;
    return (
      <mesh key={i} position={curva.getPointAt(u).toArray()}>
        <sphereGeometry args={[r, 12, 10]} />
        <meshBasicMaterial color={cor} toneMapped={false} />
      </mesh>
    );
  });
};

const Vento = ({ t, forca }) => (
  <group>
    {Array.from({ length: 16 }, (_, i) => {
      const y = 2.5 + ((i * 2.37) % 11);
      const z = -2.5 + ((i * 1.7) % 6);
      const x = -10 + ((i * 3.9 + t * (11 + (i % 4) * 2)) % 24);
      return (
        <mesh key={i} position={[x, y + 0.25 * Math.sin(x * 0.7 + i), z]}>
          <boxGeometry args={[1.2 + (i % 3) * 0.5, 0.045, 0.045]} />
          <meshBasicMaterial color="#e0f2fe" transparent opacity={0.55 * forca} depthWrite={false} />
        </mesh>
      );
    })}
    {Array.from({ length: 12 }, (_, i) => {
      const x = -9 + ((i * 2.9 + t * (7 + (i % 3))) % 22);
      return (
        <mesh key={`f${i}`} position={[x, 3 + ((i * 3.1) % 9) + 0.5 * Math.sin(t * 4 + i), 2 + (i % 3) * 0.5]} rotation={[t * 5 + i, t * 3, i]} visible={forca > 0.35}>
          <circleGeometry args={[0.14, 6]} />
          <meshStandardMaterial color="#7ccf6b" side={THREE.DoubleSide} />
        </mesh>
      );
    })}
  </group>
);

// faces: "rx" raio-X · corda 0..1 · grow = engorda do tronco · seiva = mostra o caminho do açúcar
// presa 0..1 = as duas pontas presas (viga quebra) · luzTab/luzMao/luzViga = destaque · folgaHl = folga do piso
export const CasaNaArvore = ({
  t, rx = 0, sway1 = 0, sway2 = 0, vento = 0.5, corda = 0, grow = 0, seiva = 0, doente = 0, presa = 0,
  luzTab = 0, luzMao = 0, luzViga = 0, folgaHl = 0, peso = 0, deslize = 0, madeira = 0, children,
}) => {
  const off = desvio(C.viga, sway1);
  const off2 = desvio(C.viga, sway2, C.H2);
  const dx2 = C.x2 + off2 - off; // posição do 2º tronco em relação à casa
  const pinchY = 3.95;
  const aperto = corda > 0.5 ? clamp(grow / 0.3) : 0;
  const rCorda = raio(pinchY) * 1.04;
  return (
    <group>
      {/* chão */}
      <mesh position={[3, -0.45, -1]}>
        <cylinderGeometry args={[11, 10.4, 0.9, 40]} />
        <meshStandardMaterial color="#2c6e49" roughness={1} />
      </mesh>
      <mesh position={[3, -1.6, -1]}>
        <cylinderGeometry args={[10.4, 8, 1.6, 40]} />
        <meshStandardMaterial color="#5b3a28" roughness={1} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.4) * 1.2, 0.05, Math.sin(i * 1.4) * 1.2]} rotation={[0, -i * 1.4, Math.PI / 2 - 0.18]}>
          <coneGeometry args={[0.3, 2.2, 10]} />
          <meshStandardMaterial color={CASCA} roughness={1} />
        </mesh>
      ))}

      <Tronco x={0} H={C.H} base={1.05} topo={0.55} sway={sway1} rx={rx} grow={grow} pinchY={pinchY} pinch={aperto} />
      <Tronco x={C.x2} H={C.H2} base={0.68} topo={0.36} sway={sway2} rx={rx} />
      <Copa x={0} y={13.3} sway={sway1} H={C.H} doente={doente} t={t} />
      <Copa x={C.x2} y={11.2} sway={sway2} H={C.H2} escala={0.62} t={t} />

      {/* corda apertando o tronco */}
      {corda > 0.02 && (
        <group position={[desvio(pinchY, sway1), pinchY, 0]}>
          {[-0.17, 0, 0.17].map((dy, i) => (
            <mesh key={dy} position={[0, dy, 0]} rotation={[Math.PI / 2, 0, i]} visible={corda > i * 0.3}>
              <torusGeometry args={[rCorda, 0.1, 10, 56]} />
              <meshStandardMaterial color="#e8b878" emissive={VERMELHO} emissiveIntensity={0.9 * aperto} roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0.35, -0.55, rCorda]} rotation={[0, 0, 0.5]} visible={corda > 0.9}>
            <cylinderGeometry args={[0.08, 0.08, 1, 8]} />
            <meshStandardMaterial color="#e8b878" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* seiva: açúcar das folhas descendo por baixo da casca; a corda corta o caminho */}
      {seiva > 0.5 && [0.75, 1.57, 2.4].map((ang, k) => {
        const ponto = (y) => [Math.cos(ang) * (raio(y, grow) + 0.07) + desvio(y, sway1), y, Math.sin(ang) * (raio(y, grow) + 0.07)];
        const corta = aperto > 0.35;
        const fim = corta ? pinchY + 0.4 : 0.4;
        return (
          <group key={ang}>
            <Pulsos pontos={[10, 8, 6, fim].map(ponto)} t={t + k * 0.13} n={6} vel={0.35} cor={corta ? "#fb7185" : "#86efac"} r={0.11} />
          </group>
        );
      })}

      {/* casa: acompanha o tronco principal */}
      <group position={[off, 0, 0]}>
        {[1, -1].map((s) => (
          <group key={s}>
            {presa > 0.5 ? (
              // as duas pontas presas: a viga racha no meio
              <>
                <Barra a={[-3, C.viga, s * C.zViga]} b={[4.3, C.viga - 0.45, s * C.zViga]} esp={0.3} rx={rx} alerta={1} />
                <Barra a={[4.55, C.viga - 0.15, s * C.zViga]} b={[dx2 + 0.8, C.viga, s * C.zViga]} esp={0.3} rx={rx} alerta={1} />
              </>
            ) : (
              <Peca args={[11.2, 0.3, 0.26]} position={[2.6, C.viga, s * C.zViga]} rx={rx} luz={luzViga} />
            )}
            {/* mãos-francesas */}
            <Barra a={[0.45, 2.75, s * 0.95]} b={[3.15, 5.06, s * C.zViga]} rx={rx} luz={luzMao} />
            <Barra a={[-0.45, 2.75, s * 0.95]} b={[-2.55, 5.06, s * C.zViga]} rx={rx} luz={luzMao} />
          </group>
        ))}
        {[0.95, -0.95].map((x) => <Peca key={x} args={[0.3, 0.6, 2.2]} position={[x * 0.8, 2.6, 0]} rx={rx} luz={luzMao} />)}

        {/* piso com folga quadrada em volta do tronco */}
        <Peca args={[1.75, 0.2, 3.3]} position={[-2.125, C.piso, -0.1]} rx={rx} />
        <Peca args={[4.95, 0.2, 3.3]} position={[3.725, C.piso, -0.1]} rx={rx} />
        <Peca args={[2.5, 0.2, 0.4]} position={[0, C.piso, 1.35]} rx={rx} />
        <Peca args={[2.5, 0.2, 0.6]} position={[0, C.piso, -1.45]} rx={rx} />
        {folgaHl > 0.02 && (
          <group position={[0, C.piso + 0.13, 0]}>
            {[[0, 1.15, 2.5, 0.09], [0, -1.15, 2.5, 0.09], [1.25, 0, 0.09, 2.39], [-1.25, 0, 0.09, 2.39]].map(([x, z, w, d], i) => (
              <mesh key={i} position={[x, 0, z]}>
                <boxGeometry args={[w, 0.08, d]} />
                <meshBasicMaterial color={AMARELO} transparent opacity={folgaHl} toneMapped={false} />
              </mesh>
            ))}
          </group>
        )}

        {/* cabana */}
        <Peca args={[4.4, 3, 0.16]} position={[3.75, 7.15, -1.55]} rx={rx} cor="#c8905a" />
        <Peca args={[0.16, 3, 1.7]} position={[5.9, 7.15, -0.75]} rx={rx} cor="#b57d4a" />
        {[1.7, 5.8].map((x) => <Peca key={x} args={[0.18, 3, 0.18]} position={[x, 7.15, 0.05]} rx={rx} cor="#8d5a34" />)}
        <Peca args={[2.75, 0.18, 2.5]} position={[2.6, 9.15, -0.7]} rotation={[0, 0, 0.42]} rx={rx} cor="#c2410c" />
        <Peca args={[2.75, 0.18, 2.5]} position={[5, 9.15, -0.7]} rotation={[0, 0, -0.42]} rx={rx} cor="#c2410c" />
        <mesh position={[4.6, 7.4, -1.44]}>
          <planeGeometry args={[1.1, 1]} />
          <meshBasicMaterial color="#fde68a" transparent opacity={rx > 0.5 ? 0.25 : 1} depthWrite={rx <= 0.5} toneMapped={false} />
        </mesh>
        {/* guarda-corpo */}
        {[-2.9, -1.9, 1.5, 2.6, 4.8, 6.1].map((x) => <Peca key={x} args={[0.12, 0.95, 0.12]} position={[x, 6.1, 1.45]} rx={rx} />)}
        <Peca args={[1.1, 0.12, 0.14]} position={[-2.4, 6.6, 1.45]} rx={rx} />
        <Peca args={[4.7, 0.12, 0.14]} position={[3.8, 6.6, 1.45]} rx={rx} />

        {children}
      </group>

      {/* parafusos no tronco principal */}
      {[1, -1].map((s) => <Parafuso key={s} s={s} off={desvio(C.tab, sway1)} rx={rx} luz={luzTab} />)}

      {/* trilho no 2º tronco: a viga desliza por cima */}
      <group position={[C.x2 + off2, 0, 0]}>
        <mesh position={[0, 4.93, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 2.7, 16]} />
          <meshStandardMaterial color="#dbe4f0" metalness={0.55} roughness={0.3} emissive={AMARELO} emissiveIntensity={0.8 * deslize} />
        </mesh>
        {[1, -1].map((s) => (
          <group key={s} position={[0, 0, s * C.zViga]}>
            {[[0, 5.04, 0, 1.1, 0.1, 0.46], [0, 5.24, 0.23, 1.1, 0.34, 0.07], [0, 5.24, -0.23, 1.1, 0.34, 0.07]].map(([x, y, z, w, h, d], i) => (
              <mesh key={i} position={[x, y, z]}>
                <boxGeometry args={[w, h, d]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.3} emissive={presa > 0.5 ? VERMELHO : AMARELO} emissiveIntensity={presa > 0.5 ? 0.9 : 0.8 * deslize} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* setas do vai e vem sobre o trilho */}
      {deslize > 0.5 && [1, -1].map((s) => (
        <Seta key={s} position={[C.x2 + off2 + s * (1.15 + 0.2 * Math.sin(t * 8)), 6.0, 1.5]} rotation={[0, 0, (s * Math.PI) / 2]} cor={AZUL_RX} tam={1.1} />
      ))}

      {/* peso apertando para baixo */}
      {peso > 0.02 && [-2, 2.4, 4.8].map((x, i) => (
        <Seta key={x} position={[x + off, 4.2 - 0.25 * Math.abs(Math.sin(t * 4 + i)), 1.6]} tam={1.3 * peso} />
      ))}
      {/* caminho da carga: viga, mão-francesa, tronco, chão */}
      {luzMao > 0.5 && [1, -1].map((s) => (
        <Pulsos key={s} pontos={[[s * 3 + off, 5.25, 1.4], [s * 0.55 + off, 2.85, 1.15], [s * 0.4 + desvio(2, sway1), 2, 1.1], [s * 0.45, 0.2, 1.2]]} t={t} n={5} vel={0.6} r={0.15} />
      ))}
      {luzTab > 0.5 && (
        <Pulsos pontos={[[2.2 + off, 5.25, 1.45], [off, 5.2, 1.4], [off, C.tab, 1.1], [desvio(C.tab, sway1), C.tab, 0.15]]} t={t} n={5} vel={0.8} />
      )}
      {/* madeira fechando em volta do colar */}
      {madeira > 0.02 && (
        <mesh position={[desvio(C.tab, sway1), C.tab, raio(C.tab) - 0.02 + 0.1 * madeira]}>
          <torusGeometry args={[0.42, 0.05 + 0.1 * madeira, 12, 32]} />
          <meshStandardMaterial color="#c2854f" roughness={0.9} />
        </mesh>
      )}

      <Vento t={t} forca={vento} />
    </group>
  );
};
