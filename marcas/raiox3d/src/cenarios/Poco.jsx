// Poço de elevador em corte (raio-X): trilhos, cabos, máquina, limitador de velocidade,
// freio de segurança (cunhas) e amortecedor no fosso. Unidades em metros.
import { RoundedBox } from "@react-three/drei";

export const POCO = {
  fundo: -1.6,
  topo: 17.4,
  andares: [0, 3.6, 7.2, 10.8, 14.4],
  trilhoX: 1.45,
  govX: 1.05, // descida do cabo do limitador (preso na alavanca da cabine)
  govR: 0.3,
  govY: 16.0,
  govZ: 0.75,
  polia: 16.6,
  tetoCabine: 3.1,
};

const CABOS_X = [-0.32, -0.16, 0, 0.16, 0.32];

const Destaque = ({ ativo, t, cor = "#facc15", base = "#000000" }) => (
  <meshStandardMaterial
    color={ativo ? cor : base === "#000000" ? "#9aa3b5" : base}
    emissive={ativo ? cor : "#000000"}
    emissiveIntensity={ativo ? 0.6 + 0.4 * Math.abs(Math.sin(t * 6)) : 0}
    roughness={0.45}
    metalness={0.6}
  />
);

const Cilindro = ({ de, ate, x, z, r = 0.025, children }) => {
  const h = Math.max(0.001, ate - de);
  return (
    <mesh position={[x, de + h / 2, z]}>
      <cylinderGeometry args={[r, r, h, 10]} />
      {children}
    </mesh>
  );
};

const Paredes = ({ raiox }) => {
  const opac = 1 - 0.78 * raiox;
  const altura = POCO.topo - POCO.fundo;
  const meio = (POCO.topo + POCO.fundo) / 2;
  return (
    <group>
      <mesh position={[0, meio, -1.4]}>
        <boxGeometry args={[3.6, altura, 0.1]} />
        <meshStandardMaterial color="#2a3050" roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[1.8 * s, meio, 0]}>
          <boxGeometry args={[0.1, altura, 2.8]} />
          <meshStandardMaterial color="#3b4466" roughness={0.9} transparent opacity={opac} depthWrite={opac > 0.9} />
        </mesh>
      ))}
      {/* faixas de raio-X na parede do fundo */}
      {Array.from({ length: 19 }, (_, i) => (
        <mesh key={i} position={[0, POCO.fundo + i, -1.34]}>
          <boxGeometry args={[3.5, 0.015, 0.01]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.15 + 0.35 * raiox} toneMapped={false} />
        </mesh>
      ))}
      {/* lajes dos andares (prédio em corte) */}
      {POCO.andares.map((y) =>
        [-1, 1].map((s) => (
          <group key={`${y}${s}`}>
            <mesh position={[4.1 * s, y - 0.15, 0]}>
              <boxGeometry args={[4.5, 0.3, 4]} />
              <meshStandardMaterial color="#4a5378" roughness={0.85} />
            </mesh>
            <mesh position={[2.3 * s, y + 1.2, 1.2]}>
              <boxGeometry args={[0.08, 2.4, 0.08]} />
              <meshStandardMaterial color="#64748b" roughness={0.6} />
            </mesh>
          </group>
        )),
      )}
      {/* laje da casa de máquinas e do fosso */}
      <mesh position={[0, POCO.topo + 0.15, -0.2]}>
        <boxGeometry args={[12.5, 0.3, 4]} />
        <meshStandardMaterial color="#4a5378" roughness={0.85} />
      </mesh>
      <mesh position={[0, POCO.fundo - 0.15, 0]}>
        <boxGeometry args={[12.5, 0.3, 4]} />
        <meshStandardMaterial color="#353c5c" roughness={0.9} />
      </mesh>
    </group>
  );
};

const Trilhos = ({ ativo, t }) =>
  [-1, 1].map((s) => (
    <group key={s} position={[POCO.trilhoX * s, 0, 0]}>
      <mesh position={[0, (POCO.topo + POCO.fundo) / 2, 0]}>
        <boxGeometry args={[0.12, POCO.topo - POCO.fundo, 0.2]} />
        <Destaque ativo={ativo} t={t} cor="#fb923c" base="#8b93a7" />
      </mesh>
    </group>
  ));

const Maquina = ({ angulo }) => (
  <group position={[0, POCO.polia, -0.55]}>
    <mesh rotation={[angulo, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.55, 0.55, 0.9, 32]} />
      <meshStandardMaterial color="#6b7280" metalness={0.7} roughness={0.35} />
    </mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} rotation={[angulo + (i * Math.PI) / 3, 0, 0]}>
        <boxGeometry args={[0.92, 1.0, 0.08]} />
        <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
      </mesh>
    ))}
    <RoundedBox args={[0.9, 0.7, 0.8]} radius={0.06} smoothness={2} position={[0.95, 0.1, 0]}>
      <meshStandardMaterial color="#1d4ed8" metalness={0.3} roughness={0.5} />
    </RoundedBox>
  </group>
);

// cabos de tração: os que arrebentam viram pontas soltas balançando
// destaque: true/false para todos, ou lista de índices acesos (ex. [2])
const Cabos = ({ yCabine, rompidos, t, tCabos, destaque }) => {
  const baixo = yCabine + POCO.tetoCabine;
  return CABOS_X.map((x, i) => {
    const r = rompidos[i];
    if (r == null) {
      return (
        <Cilindro key={i} de={baixo} ate={POCO.polia} x={x} z={0} r={0.03}>
          <Destaque ativo={Array.isArray(destaque) ? destaque.includes(i) : destaque} t={t} />
        </Cilindro>
      );
    }
    const desde = Math.max(0, (tCabos ?? t) - r);
    const balanco = Math.sin(desde * 9 + i) * 0.35 * Math.exp(-desde * 0.8);
    const yRompe = 10.6 + i * 0.37;
    return (
      <group key={i}>
        <group position={[x, POCO.polia, 0]} rotation={[0, 0, balanco]}>
          <Cilindro de={yRompe - POCO.polia} ate={0} x={0} z={0} r={0.03}>
            <meshStandardMaterial color="#9aa3b5" metalness={0.6} roughness={0.45} />
          </Cilindro>
        </group>
        <group position={[x, baixo, 0]} rotation={[0, 0, -balanco * 0.7]}>
          <Cilindro de={0} ate={0.55} x={0} z={0} r={0.03}>
            <meshStandardMaterial color="#9aa3b5" metalness={0.6} roughness={0.45} />
          </Cilindro>
        </group>
      </group>
    );
  });
};

// limitador de velocidade: polia no topo + cabo fechado que desce até a polia tensora do fosso
const Limitador = ({ yCabine, angulo, trava, ativo, t }) => {
  const xC = POCO.govX + POCO.govR;
  const yTensora = POCO.fundo + 0.5;
  return (
    <group>
      <group position={[xC, POCO.govY, POCO.govZ]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[POCO.govR, POCO.govR, 0.1, 28]} />
          <meshStandardMaterial
            color={trava > 0.5 ? "#ef4444" : ativo ? "#facc15" : "#9ca3af"}
            emissive={trava > 0.5 ? "#ef4444" : ativo ? "#facc15" : "#000"}
            emissiveIntensity={ativo || trava > 0.5 ? 0.5 + 0.4 * Math.abs(Math.sin(t * 6)) : 0}
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 0, 0.06]} rotation={[0, 0, angulo + (i * Math.PI) / 3]}>
            <boxGeometry args={[POCO.govR * 1.9, 0.05, 0.03]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>
        ))}
        {/* contrapesos centrífugos que abrem com a velocidade */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, 0, 0.09]} rotation={[0, 0, angulo]}>
            <mesh position={[s * (0.1 + 0.08 * trava), 0, 0]}>
              <sphereGeometry args={[0.055, 16, 12]} />
              <meshStandardMaterial color="#f97316" />
            </mesh>
          </mesh>
        ))}
        {/* lingueta de trava */}
        <group position={[POCO.govR + 0.12, POCO.govR + 0.05, 0.08]} rotation={[0, 0, -0.9 * trava]}>
          <mesh position={[-0.12, 0, 0]}>
            <boxGeometry args={[0.26, 0.05, 0.05]} />
            <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={trava} />
          </mesh>
        </group>
        <mesh position={[0, -0.05, -0.15]}>
          <boxGeometry args={[0.8, 0.8, 0.12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
      {/* cabo do limitador */}
      <Cilindro de={yCabine + 3.0} ate={POCO.govY} x={POCO.govX} z={POCO.govZ} r={0.018}>
        <meshStandardMaterial color={ativo ? "#facc15" : "#cbd5e1"} emissive={ativo ? "#facc15" : "#000"} emissiveIntensity={ativo ? 0.5 : 0} />
      </Cilindro>
      <Cilindro de={yTensora} ate={yCabine} x={POCO.govX} z={POCO.govZ} r={0.018}>
        <meshStandardMaterial color={ativo ? "#facc15" : "#cbd5e1"} emissive={ativo ? "#facc15" : "#000"} emissiveIntensity={ativo ? 0.5 : 0} />
      </Cilindro>
      <Cilindro de={yTensora} ate={POCO.govY} x={POCO.govX + 2 * POCO.govR} z={POCO.govZ} r={0.018}>
        <meshStandardMaterial color={ativo ? "#facc15" : "#cbd5e1"} emissive={ativo ? "#facc15" : "#000"} emissiveIntensity={ativo ? 0.5 : 0} />
      </Cilindro>
      <mesh position={[xC, yTensora, POCO.govZ]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[POCO.govR, POCO.govR, 0.1, 24]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
};

const Amortecedor = ({ ativo, t }) => (
  <group position={[0, POCO.fundo, 0]}>
    <mesh position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.32, 0.38, 0.5, 24]} />
      <Destaque ativo={ativo} t={t} cor="#22d3ee" base="#475569" />
    </mesh>
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={i} position={[0, 0.6 + i * 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.035, 10, 28]} />
        <Destaque ativo={ativo} t={t} cor="#22d3ee" base="#94a3b8" />
      </mesh>
    ))}
    <mesh position={[0, 1.36, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.08, 24]} />
      <Destaque ativo={ativo} t={t} cor="#22d3ee" base="#475569" />
    </mesh>
  </group>
);

// cabine aberta na frente (corte); o boneco entra como children
export const Cabine = ({ y, luz = 1, cunhas = 0, destaqueCunhas, t, children }) => (
  <group position={[0, y, 0]}>
    <RoundedBox args={[2.6, 0.16, 2.1]} radius={0.03} smoothness={2} position={[0, 0.0, 0]}>
      <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.5} />
    </RoundedBox>
    <RoundedBox args={[2.6, 0.12, 2.1]} radius={0.03} smoothness={2} position={[0, 2.95, 0]}>
      <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.5} />
    </RoundedBox>
    <mesh position={[0, 1.48, -1.0]}>
      <boxGeometry args={[2.6, 2.9, 0.08]} />
      <meshStandardMaterial color="#c7b299" roughness={0.7} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[1.27 * s, 1.48, 0]}>
        <boxGeometry args={[0.07, 2.9, 2.1]} />
        <meshStandardMaterial color="#b9a487" roughness={0.7} transparent opacity={0.55} depthWrite={false} />
      </mesh>
    ))}
    {/* corrimão e painel de botões */}
    <mesh position={[0, 1.0, -0.92]}>
      <boxGeometry args={[2.2, 0.05, 0.05]} />
      <meshStandardMaterial color="#e5e7eb" metalness={0.8} roughness={0.2} />
    </mesh>
    <mesh position={[1.2, 1.5, 0.55]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[0.25, 0.6]} />
      <meshStandardMaterial color="#111827" />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[1.18, 1.32 + i * 0.12, 0.55]}>
        <sphereGeometry args={[0.03, 10, 8]} />
        <meshBasicMaterial color={i === 2 ? "#fbbf24" : "#e5e7eb"} toneMapped={false} />
      </mesh>
    ))}
    {/* lâmpada do teto */}
    <mesh position={[0, 2.86, 0]}>
      <boxGeometry args={[1.2, 0.04, 0.4]} />
      <meshBasicMaterial color={luz > 0.5 ? "#fff7d6" : "#555"} toneMapped={false} />
    </mesh>
    <pointLight position={[0, 2.5, 0.2]} intensity={5 * luz} distance={4.5} color="#ffe8c2" />
    {/* travessa superior e alavanca do freio */}
    <mesh position={[0, POCO.tetoCabine - 0.05, 0]}>
      <boxGeometry args={[2.9, 0.14, 0.2]} />
      <meshStandardMaterial color="#334155" metalness={0.5} />
    </mesh>
    <mesh position={[POCO.govX, 3.03, POCO.govZ]} rotation={[0, 0, -0.5 * cunhas]}>
      <boxGeometry args={[0.35, 0.06, 0.06]} />
      <meshStandardMaterial color={destaqueCunhas ? "#fb923c" : "#94a3b8"} />
    </mesh>
    {/* freio de segurança: cunhas junto aos trilhos, embaixo da cabine */}
    {[-1, 1].map((s) => (
      <group key={s} position={[POCO.trilhoX * s, -0.05, 0]}>
        <mesh>
          <boxGeometry args={[0.36, 0.34, 0.38]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
        </mesh>
        {[-1, 1].map((z) => (
          <mesh key={z} position={[0, 0.05 + 0.1 * cunhas, 0.15 * z]} rotation={[0.25 * z, 0, 0]}>
            <boxGeometry args={[0.16, 0.22, 0.07]} />
            <meshStandardMaterial
              color={destaqueCunhas ? "#fb923c" : "#94a3b8"}
              emissive={destaqueCunhas ? "#fb923c" : "#000"}
              emissiveIntensity={destaqueCunhas ? 0.5 + 0.5 * Math.abs(Math.sin(t * 7)) : 0}
              metalness={0.7}
            />
          </mesh>
        ))}
      </group>
    ))}
    {children}
  </group>
);

const Faiscas = ({ y, t, forca }) => {
  if (forca <= 0) return null;
  const f = Math.floor(t * 30);
  return [-1, 1].flatMap((s) =>
    Array.from({ length: 14 }, (_, i) => {
      const k = ((f * 13 + i * 29 + (s > 0 ? 7 : 0)) % 97) / 97;
      const k2 = ((f * 7 + i * 41) % 89) / 89;
      return (
        <mesh key={`${s}${i}`} position={[POCO.trilhoX * s + (k - 0.5) * 0.5 * s, y + 0.15 + k2 * 0.9, (k2 - 0.5) * 0.5]}>
          <sphereGeometry args={[0.025 + 0.02 * k, 6, 6]} />
          <meshBasicMaterial color={k > 0.5 ? "#fde047" : "#fb923c"} toneMapped={false} transparent opacity={forca} />
        </mesh>
      );
    }),
  );
};

// tCabos (opcional): relógio só das pontas soltas dos cabos (permite congelar o balanço); cabosAtivos: índices acesos
export const Poco = ({ yCabine, rompidos, angMaquina, angGov, trava, cunhas, faiscas, destaque, raiox, luz, t, tCabos, cabosAtivos, children }) => (
  <group>
    <Paredes raiox={raiox} />
    <Trilhos ativo={destaque === "cunhas" || destaque === "trilho"} t={t} />
    <Maquina angulo={angMaquina} />
    <Cabos yCabine={yCabine} rompidos={rompidos} t={t} tCabos={tCabos} destaque={cabosAtivos || destaque === "cabos"} />
    <Limitador yCabine={yCabine} angulo={angGov} trava={trava} ativo={destaque === "gov"} t={t} />
    <Amortecedor ativo={destaque === "amortecedor"} t={t} />
    <Cabine y={yCabine} luz={luz} cunhas={cunhas} destaqueCunhas={destaque === "cunhas"} t={t}>
      {children}
    </Cabine>
    <Faiscas y={yCabine} t={t} forca={faiscas} />
  </group>
);
