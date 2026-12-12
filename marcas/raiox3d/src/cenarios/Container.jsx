// Container no mar (Raio-X 3D · EP09 "E quando um container cai do navio?").
// Palco A (x = 0): mar aberto, navio visto de frente para as portas, barquinho do Davi.
// Palco T (x = CT): trava (twistlock) ampliada entre dois containers.
// Palco B (x = CX): mar em corte, com o container boiando e enchendo de água.
// Palco C (x = CF): fundo do mar. Palco D (x = CD): carga de brinquedos. Palco E (x = CE): praia.
// Unidades arbitrárias, fora de escala.
import { Edges, RoundedBox } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export const CT = 30;
export const CX = 60;
export const CF = 100;
export const CD = 140;
export const CE = 190;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const suave = (u) => {
  const k = clamp01(u);
  return k * k * (3 - 2 * k);
};
export const rampa = (t, a, b) => suave((t - a) / (b - a));
const jit = (i, k) => {
  const s = Math.sin(i * 91.7 + k * 13.3) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

const CORES_CAIXA = ["#ef4444", "#f59e0b", "#14b8a6", "#3b82f6", "#e2e8f0", "#f97316", "#22c55e"];
export const COR_HEROI = "#f97316";
const PATO = "#facc15";

const Cor = ({ cor, brilho = 0, rough = 0.6 }) => (
  <meshStandardMaterial color={cor} roughness={rough} metalness={0.05} emissive={brilho > 0 ? cor : "#000000"} emissiveIntensity={brilho} />
);

// altura da onda; amp 1 = tempestade
export const onda = (x, z, t, amp) =>
  amp * (0.28 * Math.sin(x * 0.55 + t * 1.7) + 0.2 * Math.sin(z * 0.7 - t * 1.3 + x * 0.2) + 0.09 * Math.sin(x * 1.7 + z * 1.3 + t * 2.6));

// ---- superfície do mar em malha facetada ----
export const Mar = ({ t, amp = 1, cx = 0, cz = -4, lado = 60, cor = "#12619c", opac = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(lado, lado, 90, 90);
    g.rotateX(-Math.PI / 2);
    return g;
  }, [lado]);
  useLayoutEffect(() => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, onda(p.getX(i), p.getZ(i) + cz, t, amp));
    p.needsUpdate = true;
  }, [geo, t, amp, cz]);
  return (
    <mesh geometry={geo} position={[cx, 0, cz]}>
      <meshStandardMaterial key={opac < 1 ? "t" : "o"} color={cor} flatShading roughness={0.35} metalness={0.15} transparent={opac < 1} opacity={opac} />
    </mesh>
  );
};

// pontos repetidos (chuva, neve marinha, gotas): pos(i) => [x, y, z, escala]
const Pontos = ({ n, pos, cor, args = [0.05, 6, 5], brilho = 0.2, opac = 1, caixa = false }) => {
  const ref = useRef();
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      const [x, y, z, s = 1] = pos(i);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s));
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
      {caixa ? <boxGeometry args={args} /> : <sphereGeometry args={args} />}
      <meshStandardMaterial key={opac < 1 ? "t" : "o"} color={cor} emissive={cor} emissiveIntensity={brilho} transparent={opac < 1} opacity={opac} depthWrite={opac === 1} />
    </instancedMesh>
  );
};

export const Chuva = ({ t }) => (
  <Pontos n={260} cor="#9cc7ee" args={[0.018, 0.55, 0.018]} caixa brilho={0.3} opac={0.5} pos={(i) => [jit(i, 1) * 22, 11 - (((jit(i, 2) + 0.5) * 12 + t * 16) % 12), jit(i, 3) * 10 - 1]} />
);

// ---- container: comprido em x, portas em +x ----
// o three só recompila o material ao trocar "transparent" se ele for recriado: por isso o key
// raiox 0..1; nivel = altura da água dentro (0..1); aberto = portas; ar = brilho do ar
export const CAIXA = { L: 2.5, W: 1, H: 1.06 };
export const Container = ({ cor = COR_HEROI, raiox = 0, aberto = 0, lados = true, portas = true, carga = false, nivel = 0, ar = 0, fresta = 0, opacMin = 0.12 }) => {
  const { L, W, H } = CAIXA;
  const opac = 1 - (1 - opacMin) * raiox;
  const mat = <meshStandardMaterial key={raiox > 0 ? "t" : "o"} color={cor} roughness={0.55} metalness={0.2} transparent={raiox > 0} opacity={opac} depthWrite={raiox < 0.3} side={aberto > 0 ? THREE.DoubleSide : THREE.FrontSide} />;
  const e = 0.03;
  return (
    <group>
      {aberto > 0 ? (
        <>
          {[[0, H / 2, 0, L, e, W], [0, -H / 2, 0, L, e, W], [0, 0, W / 2, L, H, e], [0, 0, -W / 2, L, H, e], [-L / 2, 0, 0, e, H, W]].map(([x, y, z, a, b, c], i) => (
            <mesh key={i} position={[x, y, z]}>
              <boxGeometry args={[a, b, c]} />
              {mat}
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s} position={[L / 2, 0, (s * W) / 2]} rotation={[0, -s * aberto * 1.9, 0]}>
              <mesh position={[0, 0, (-s * W) / 4]}>
                <boxGeometry args={[0.04, H, W / 2]} />
                {mat}
              </mesh>
            </group>
          ))}
        </>
      ) : (
        <mesh renderOrder={3}>
          <boxGeometry args={[L, H, W]} />
          {mat}
          {raiox > 0.3 ? <Edges color="#a5e8ff" threshold={20} /> : null}
        </mesh>
      )}
      {/* ondulações da chapa */}
      {lados && raiox < 0.98
        ? [...Array(11)].map((_, i) =>
            [-1, 1].map((s) => (
              <mesh key={`${i}${s}`} position={[-L / 2 + 0.2 + i * 0.21, 0, s * (W / 2 + 0.012)]}>
                <boxGeometry args={[0.09, H * 0.86, 0.03]} />
                <meshStandardMaterial color={cor} roughness={0.5} metalness={0.2} transparent opacity={(1 - raiox) * 0.98} depthWrite={raiox < 0.3} />
              </mesh>
            )),
          )
        : null}
      {/* portas: duas folhas e barras de fechar */}
      {portas && aberto === 0 ? (
        <group position={[L / 2 + 0.012, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.012, H * 0.94, 0.025]} />
            <Cor cor={fresta > 0 ? "#38bdf8" : "#0f172a"} brilho={fresta * 1.4} />
          </mesh>
          {[-0.36, -0.14, 0.14, 0.36].map((z) => (
            <mesh key={z} position={[0.02, 0, z]}>
              <cylinderGeometry args={[0.017, 0.017, H * 0.9, 8]} />
              <Cor cor="#cbd5e1" rough={0.3} />
            </mesh>
          ))}
          {[-0.25, 0.25].map((z) => (
            <mesh key={z} position={[0.03, -0.08, z]}>
              <boxGeometry args={[0.03, 0.03, 0.2]} />
              <Cor cor="#e2e8f0" rough={0.3} />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* dentro: caixas de papelão, ar preso e água */}
      {carga
        ? [[-0.95, 0], [-0.5, 0], [-0.05, 0], [0.4, 0], [-0.72, 1], [-0.25, 1]].map(([x, a], i) => (
            <mesh key={i} position={[x, -H / 2 + 0.2 + a * 0.36 + 0.28 * nivel * (a ? 0.6 : 0.2), jit(i, 4) * 0.2]} rotation={[0, jit(i, 5) * 0.4, nivel * jit(i, 6) * 0.8]}>
              <boxGeometry args={[0.36, 0.34, 0.42]} />
              <Cor cor={i % 2 ? "#c08a52" : "#d6a467"} />
            </mesh>
          ))
        : null}
      {ar > 0 && nivel < 0.97 ? (
        <mesh position={[0, -H / 2 + H * (nivel + (1 - nivel) / 2), 0]} renderOrder={2}>
          <boxGeometry args={[L * 0.96, H * (1 - nivel) * 0.94, W * 0.94]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fde68a" emissiveIntensity={0.5 * ar} transparent opacity={0.3 * ar} depthWrite={false} />
        </mesh>
      ) : null}
      {nivel > 0.01 ? (
        <mesh position={[0, -H / 2 + (H * nivel) / 2, 0]} renderOrder={2}>
          <boxGeometry args={[L * 0.97, H * nivel * 0.97, W * 0.95]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.5} transparent opacity={0.6} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---- navio visto de trás: portas dos containers em +z ----
const COL = 5;
const LIN = 4;
const BAIAS = 2;
const CONVES = 1.5;
const localDe = (c, r, b) => [(c - 2) * 1.05, CONVES + (r + 0.5) * 1.1, 1.2 - b * 2.7];
export const NAVIO = [-1.2, 0, -5];

const girar = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// pose (no mundo) de um container que se solta no instante t0, com o navio inclinado em ang0
const queda = (loc, t, t0, ang0, i, vel) => {
  const [x0, y0] = girar(loc, ang0);
  const d = t - t0;
  const v = vel ?? 2.6 + 1.2 * (jit(i, 2) + 0.5);
  const dir = [Math.cos(ang0), Math.sin(ang0)];
  const x = x0 + dir[0] * v * d;
  let y = y0 + dir[1] * v * d - 4.6 * d * d;
  let giro = ang0 - d * (1.2 + jit(i, 3));
  // instante em que toca a água
  const B = dir[1] * v;
  const tAgua = (B + Math.sqrt(B * B + 4 * 4.6 * Math.max(0.01, y0))) / (2 * 4.6);
  if (d > tAgua) {
    const u = d - tAgua;
    giro = ang0 - tAgua * (1.2 + jit(i, 3)) - 0.25 * (1 - Math.exp(-u * 2));
    y = -0.9 * (1 - Math.exp(-u * 3)) - u * 0.5;
  }
  return { pos: [NAVIO[0] + x, y, NAVIO[2] + loc[2] + 0.3 * jit(i, 4) * d], rot: giro, splash: t0 + tAgua, xAgua: NAVIO[0] + x0 + dir[0] * v * tAgua };
};

export const Splash = ({ pos, d, tam = 1 }) => {
  if (d < 0 || d > 1.3) return null;
  return (
    <group position={pos}>
      <Pontos
        n={46}
        cor="#e0f2fe"
        args={[0.11 * tam, 7, 6]}
        brilho={0.5}
        pos={(i) => {
          const a = i * 2.4;
          const v = (1.1 + jit(i, 1) * 1.2) * tam;
          const y = (3.4 + jit(i, 2) * 3) * tam * d - 4.6 * d * d;
          return [Math.cos(a) * v * d, y, Math.sin(a) * v * d, y < -0.1 ? 0.001 : 1 + jit(i, 3)];
        }}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.28, 0]}>
        <ringGeometry args={[0.4 + d * 2.2 * tam, 0.55 + d * 2.6 * tam, 40]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.6 * (1 - d / 1.3)} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// soltos: função (c, r, b) => { t0, ang0 } ou null; raiox mostra as travas acesas
export const Navio = ({ t, ang = 0, raiox = 0, soltos = () => null, semTopo = false, radio = 0 }) => {
  const fixos = [];
  const caindo = [];
  for (let b = 0; b < BAIAS; b++)
    for (let r = 0; r < LIN; r++)
      for (let c = 0; c < COL; c++) {
        const i = b * 20 + r * 5 + c;
        const loc = localDe(c, r, b);
        const cor = CORES_CAIXA[(i * 3 + r) % CORES_CAIXA.length];
        const s = soltos(c, r, b);
        if (s && t >= s.t0) caindo.push({ i, cor: s.cor || cor, ...queda(loc, t, s.t0, s.ang0, i, s.vel) });
        else if (!(semTopo && r === 3 && c > 2)) fixos.push({ i, loc, cor: s?.cor || cor, b });
      }
  const casco = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.2, -2.4);
    s.lineTo(2.2, -2.4);
    s.lineTo(2.75, -0.6);
    s.lineTo(2.85, CONVES - 0.02);
    s.lineTo(-2.85, CONVES - 0.02);
    s.lineTo(-2.75, -0.6);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 14, bevelEnabled: false });
  }, []);
  return (
    <group>
      <group position={NAVIO} rotation={[0, 0, ang]}>
        <mesh geometry={casco} position={[0, 0, -11.4]}>
          <Cor cor="#7f1d1d" rough={0.7} />
        </mesh>
        <mesh position={[0, CONVES - 0.35, -4.4]}>
          <boxGeometry args={[5.78, 0.75, 14.1]} />
          <Cor cor="#1e3a5f" rough={0.7} />
        </mesh>
        {/* torre de comando ao fundo */}
        <mesh position={[0, 4.6, -5.6]}>
          <boxGeometry args={[3.6, 6.2, 1.4]} />
          <Cor cor="#e2e8f0" />
        </mesh>
        <mesh position={[0, 7.0, -4.88]}>
          <boxGeometry args={[4.6, 0.6, 0.1]} />
          <Cor cor="#fde68a" brilho={0.9} />
        </mesh>
        <mesh position={[0, 8.6, -5.4]}>
          <cylinderGeometry args={[0.06, 0.08, 1.8, 8]} />
          <Cor cor="#cbd5e1" />
        </mesh>
        <mesh position={[0, 9.6, -5.4]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <Cor cor="#ef4444" brilho={0.4 + 1.6 * radio} />
        </mesh>
        {fixos.map(({ i, loc, cor, b }) => (
          <group key={i} position={loc} rotation={[0, -Math.PI / 2, 0]}>
            <Container cor={cor} raiox={b === 0 ? raiox : 0} lados={false} portas={b === 0} />
          </group>
        ))}
        {/* travas nos cantos, entre um container e outro */}
        {raiox > 0
          ? fixos
              .filter(({ b }) => b === 0)
              .map(({ i, loc }) =>
                [-0.42, 0.42].map((dx) => (
                  <mesh key={`${i}${dx}`} position={[loc[0] + dx, loc[1] - 0.55, loc[2] + 1.2]}>
                    <boxGeometry args={[0.14, 0.14, 0.14]} />
                    <Cor cor={PATO} brilho={0.9 * raiox} />
                  </mesh>
                )),
              )
          : null}
      </group>
      {caindo.map(({ i, cor, pos, rot, splash, xAgua }) => (
        <group key={i}>
          <group position={pos} rotation={[0, 0, rot]}>
            <group rotation={[0, -Math.PI / 2, 0]}>
              <Container cor={cor} />
            </group>
          </group>
          <Splash pos={[xAgua, 0, pos[2] + 0.6]} d={t - splash} tam={1.35} />
        </group>
      ))}
    </group>
  );
};

// navio pequeno ao longe, de lado
export const NavioLonge = ({ alerta = 0 }) => (
  <group>
    <mesh position={[0, 0.25, 0]}>
      <boxGeometry args={[4.6, 0.9, 0.9]} />
      <Cor cor="#334155" />
    </mesh>
    <mesh position={[-1.7, 1.2, 0]}>
      <boxGeometry args={[0.7, 1.3, 0.7]} />
      <Cor cor="#e2e8f0" />
    </mesh>
    {[...Array(5)].map((_, i) => (
      <mesh key={i} position={[-0.9 + i * 0.66, 1.0, 0]}>
        <boxGeometry args={[0.6, 0.6 + 0.3 * (i % 2), 0.7]} />
        <Cor cor={CORES_CAIXA[i]} />
      </mesh>
    ))}
    <mesh position={[-1.7, 2.15, 0]}>
      <sphereGeometry args={[0.2, 14, 10]} />
      <Cor cor="#22c55e" brilho={0.3 + 2 * alerta} />
    </mesh>
  </group>
);

// ondas de rádio saindo da antena, viradas para a câmera
export const OndasRadio = ({ pos, d, n = 4, max = 9 }) =>
  d < 0 ? null : (
    <group position={pos}>
      {[...Array(n)].map((_, i) => {
        const u = d * 0.75 - i * 0.28;
        if (u < 0) return null;
        const k = u % 1.12;
        return (
          <mesh key={i}>
            <torusGeometry args={[0.3 + k * max, 0.05, 8, 64]} />
            <meshBasicMaterial color="#fde047" transparent opacity={Math.max(0, 0.9 * (1 - k))} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );

// ---- barquinho do Davi ----
export const Barco = () => {
  const casco = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.1, -0.9);
    s.lineTo(1.1, -0.9);
    s.quadraticCurveTo(1.15, 0.7, 0, 1.7);
    s.quadraticCurveTo(-1.15, 0.7, -1.1, -0.9);
    return new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 });
  }, []);
  return (
    <group>
      <mesh geometry={casco} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.5, 0]}>
        <Cor cor="#f8fafc" />
      </mesh>
      <mesh geometry={casco} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.58, 0]} scale={[1.04, 1.04, 0.2]}>
        <Cor cor="#ef4444" />
      </mesh>
    </group>
  );
};

// ---- brinquedos de banho ----
export const Pato = ({ cor = PATO }) => (
  <group>
    <mesh scale={[1, 0.75, 1.25]}>
      <sphereGeometry args={[0.3, 24, 18]} />
      <Cor cor={cor} rough={0.35} />
    </mesh>
    <mesh position={[0, 0.1, -0.36]} rotation={[-0.7, 0, 0]}>
      <coneGeometry args={[0.12, 0.28, 14]} />
      <Cor cor={cor} rough={0.35} />
    </mesh>
    <mesh position={[0, 0.34, 0.2]}>
      <sphereGeometry args={[0.2, 24, 18]} />
      <Cor cor={cor} rough={0.35} />
    </mesh>
    <mesh position={[0, 0.31, 0.42]} scale={[1.2, 0.5, 1]}>
      <sphereGeometry args={[0.09, 14, 10]} />
      <Cor cor="#f97316" rough={0.35} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0.1 * s, 0.41, 0.35]}>
        <sphereGeometry args={[0.034, 10, 8]} />
        <Cor cor="#111827" />
      </mesh>
    ))}
  </group>
);

const TIPOS = [PATO, "#ef4444", "#22c55e", "#3b82f6"]; // pato, castor, sapo, tartaruga
// muitos brinquedos: pos(i) => [x, y, z, giro, escala]
const Brinquedos = ({ n, pos }) => {
  const corpo = useRef();
  const cabeca = useRef();
  const bico = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const filho = new THREE.Object3D();
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const [x, y, z, g = 0, s = 1] = pos(i);
      const tipo = i % 4;
      o.position.set(x, y, z);
      o.rotation.set(0, g, 0);
      o.scale.setScalar(s);
      o.updateMatrix();
      const poe = (ref, p, e) => {
        filho.position.set(...p);
        filho.scale.set(...e);
        filho.updateMatrix();
        ref.current.setMatrixAt(i, m.multiplyMatrices(o.matrix, filho.matrix));
      };
      poe(corpo, [0, 0, 0], tipo === 3 ? [0.34, 0.2, 0.36] : [0.28, 0.22, 0.36]);
      poe(cabeca, tipo === 3 ? [0, 0.05, 0.38] : [0, 0.28, 0.17], tipo === 3 ? [0.13, 0.13, 0.13] : [0.19, 0.19, 0.19]);
      poe(bico, [0, 0.26, 0.38], tipo === 0 ? [0.11, 0.05, 0.1] : [0.001, 0.001, 0.001]);
      c.set(TIPOS[tipo]);
      corpo.current.setColorAt(i, c);
      cabeca.current.setColorAt(i, c);
    }
    for (const r of [corpo, cabeca, bico]) {
      r.current.instanceMatrix.needsUpdate = true;
      if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;
    }
  });
  return (
    <>
      {[corpo, cabeca].map((r, k) => (
        <instancedMesh key={k} ref={r} args={[undefined, undefined, n]} frustumCulled={false}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </instancedMesh>
      ))}
      <instancedMesh ref={bico} args={[undefined, undefined, n]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <Cor cor="#f97316" />
      </instancedMesh>
    </>
  );
};

// ---- PALCO T: duas travas ampliadas, entre o container de cima e o de baixo ----
const TL = 3.1;
const TH = 1.7;
const BlocoT = ({ cor }) => (
  <group>
    {/* parede do fundo, com as ondulações da chapa */}
    <mesh position={[0, 0, -0.8]}>
      <boxGeometry args={[TL, TH, 0.06]} />
      <Cor cor={cor} rough={0.5} />
    </mesh>
    {[...Array(9)].map((_, i) => (
      <mesh key={i} position={[-TL / 2 + 0.23 + i * 0.33, 0, -0.74]}>
        <boxGeometry args={[0.15, TH * 0.82, 0.07]} />
        <Cor cor={cor} rough={0.4} />
      </mesh>
    ))}
    {/* frente transparente */}
    <mesh renderOrder={4}>
      <boxGeometry args={[TL, TH, 1.6]} />
      <meshStandardMaterial color={cor} transparent opacity={0.16} depthWrite={false} />
      <Edges color="#a5e8ff" threshold={20} />
    </mesh>
  </group>
);
const Canto = ({ pos }) => (
  <mesh position={pos} renderOrder={5}>
    <boxGeometry args={[0.72, 0.46, 0.72]} />
    <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.4} transparent opacity={0.22} depthWrite={false} />
    <Edges color="#f1f5f9" threshold={20} />
  </mesh>
);
export const TravaT = ({ t, cede, quebra }) => {
  const treme = cede > 0.3 && quebra === 0 ? 0.02 * Math.sin(t * 70) * cede : 0;
  const cor = cede > 0.5 || quebra > 0 ? "#ef4444" : PATO;
  const meia = (s) => (
    <group scale={[1, s, 1]}>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.3, 16]} />
        <Cor cor={cor} brilho={0.7} />
      </mesh>
      <mesh position={[0, 0.36, 0]} scale={[1.35, 0.62, 0.8]}>
        <sphereGeometry args={[0.2, 20, 14]} />
        <Cor cor={cor} brilho={0.7} />
      </mesh>
    </group>
  );
  const xs = [-1.05, 1.05];
  return (
    <group position={[CT, 0, 0]} rotation={[0, 0, -0.3]}>
      <group position={[treme + 1.15 * quebra, TH / 2 + 0.06 + 0.1 * cede + 0.45 * quebra, 0]} rotation={[0, 0, -0.3 * quebra]}>
        <BlocoT cor="#f97316" />
        {xs.map((x) => (
          <group key={x} position={[x, -TH / 2 - 0.06, 0]}>
            <Canto pos={[0, 0.29, 0]} />
            {meia(1)}
          </group>
        ))}
      </group>
      <group position={[0, -TH / 2 - 0.06, 0]}>
        <BlocoT cor="#3b82f6" />
        {xs.map((x) => (
          <group key={x} position={[x, TH / 2 + 0.06, 0]}>
            <Canto pos={[0, -0.29, 0]} />
            {meia(-1)}
            <mesh>
              <boxGeometry args={[0.6, 0.1, 0.6]} />
              <Cor cor={cor} brilho={0.6} />
            </mesh>
          </group>
        ))}
      </group>
      {quebra > 0 && quebra < 1
        ? xs.map((x) => <Pontos key={x} n={22} cor="#fde047" args={[0.05, 6, 5]} brilho={1.5} pos={(i) => [x + Math.cos(i * 2.4) * quebra * (0.9 + jit(i, 1)), 0.1 + Math.sin(i * 2.4) * quebra * 0.8, 0.6 + jit(i, 3) * quebra, 1 - quebra * 0.7]} />)
        : null}
    </group>
  );
};

// ---- água em corte ----
const gradiente = (w, h, cima, baixo) => {
  const g = new THREE.PlaneGeometry(w, h, 1, 12);
  const a = new THREE.Color(cima);
  const b = new THREE.Color(baixo);
  const cores = [];
  for (let i = 0; i < g.attributes.position.count; i++) {
    const c = a.clone().lerp(b, Math.min(1, (0.5 - g.attributes.position.getY(i) / h) * 1.4));
    cores.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
  return g;
};

const AguaCorte = ({ t, dia }) => {
  const fundo = useMemo(() => gradiente(50, 24, "#1b83bd", "#08204a"), []);
  const frente = useMemo(() => new THREE.PlaneGeometry(24, 24, 80, 1), []);
  const fio = useMemo(() => new THREE.PlaneGeometry(24, 0.07, 80, 1), []);
  useLayoutEffect(() => {
    const p = frente.attributes.position;
    const f = fio.attributes.position;
    for (let i = 0; i <= 80; i++) {
      const y = onda(p.getX(i), 0, t, 0.35);
      p.setY(i, 12 + y);
      f.setY(i, y + 0.035);
      f.setY(i + 81, y - 0.035);
    }
    p.needsUpdate = true;
    f.needsUpdate = true;
  }, [frente, fio, t]);
  return (
    <group position={[CX, 0, 0]}>
      {/* céu: clareia e escurece com os dias */}
      <mesh position={[0, 11.8, -5.2]}>
        <planeGeometry args={[50, 24]} />
        <meshBasicMaterial color={new THREE.Color("#132349").lerp(new THREE.Color("#5fa8dc"), dia)} fog={false} />
      </mesh>
      <mesh geometry={fundo} position={[0, -12, -5]}>
        <meshBasicMaterial vertexColors fog={false} />
      </mesh>
      <mesh geometry={frente} position={[0, -12, 1.1]} renderOrder={6}>
        <meshBasicMaterial color="#2aa5dc" transparent opacity={0.17} depthWrite={false} />
      </mesh>
      <mesh geometry={fio} position={[0, 0, 1.12]} renderOrder={7}>
        <meshBasicMaterial color="#e0f7ff" transparent opacity={0.95} />
      </mesh>
    </group>
  );
};

// s: { y, giro, raiox, nivel, ar, entra, fresta, outros (instante), dia }
export const CorteB = ({ t, s }) => (
  <group>
    <AguaCorte t={t} dia={s.dia} />
    {/* os que afundam logo */}
    {s.outros === null
      ? null
      : [[-1.75, -0.5, 0, 0.35], [1.55, -2.6, 0.22, -0.3], [-1.2, -3.2, 0.5, 0.5], [2.1, -1.4, 0.75, 0.25]].map(([x, z, atraso, g], i) => {
          const d = t - s.outros - atraso;
          if (d < 0) return null;
          const cai = 4 - 9 * d;
          const tA = 4 / 9;
          const y = d < tA ? cai : -(d - tA) * 2.9;
          return (
            <group key={i}>
              <group position={[CX + x, y, z]} rotation={[0.2 * g, g * 2, g * (1 + Math.min(d, 2))]} scale={0.78}>
                <Container cor={CORES_CAIXA[i + 1]} raiox={0} />
              </group>
              <Splash pos={[CX + x, 0, z]} d={d - tA} tam={0.7} />
              {d > tA ? <Pontos n={14} cor="#d7f3ff" args={[0.06, 8, 6]} brilho={0.5} opac={0.8} pos={(k) => [CX + x + jit(k, i) * 1.3, Math.min(-0.1, y + 0.5 + ((k * 0.13 + d * 1.5) % 1.6)), z + jit(k, i + 3), 0.7 + jit(k, 5)]} /> : null}
            </group>
          );
        })}
    <group position={[CX, s.y + onda(0, 0, t, 0.35) * Math.max(0, 1 + s.y / 2), 0]} rotation={[0.1, -0.42, s.giro]} scale={1.2}>
      <Container cor={COR_HEROI} raiox={s.raiox} carga nivel={s.nivel} ar={s.ar} fresta={s.entra} opacMin={0.16} />
      {/* água entrando pela fresta das portas */}
      {s.entra > 0 ? (
        <Pontos
          n={70}
          cor="#7dd3fc"
          args={[0.035, 7, 6]}
          brilho={1}
          pos={(i) => {
            const u = (t * 1.1 + i * 0.137) % 1;
            const y = jit(i, 1) * 0.7;
            return [2.1 - u * 1.45, y - 0.5 * Math.max(0, u - 0.55) ** 1.5, jit(i, 2) * (0.5 - 0.45 * Math.min(1, u * 1.6)) + 0.02, s.entra];
          }}
        />
      ) : null}
      {/* ar escapando */}
      {s.entra > 0 ? <Pontos n={26} cor="#e6f8ff" args={[0.055, 8, 6]} brilho={0.6} opac={0.85} pos={(i) => {
            const y = 0.3 + ((t * 0.9 + i * 0.09) % 1) * 2.4;
            // a bolha some quando chega à superfície
            const some = s.y + 1.2 * y - 0.5 < -0.08 ? 1 : 0.001;
            return [1.22 + jit(i, 5) * 0.16, y, jit(i, 6) * 0.5, some * s.entra * (0.5 + jit(i, 7) + 0.4)];
          }} /> : null}
    </group>
  </group>
);

// ---- PALCO C: fundo do mar ----
const CHAO = -0.95;
const relevo = (x, z) => 0.12 * Math.sin(x * 0.9 + z * 0.5) + 0.1 * Math.sin(z * 1.4 - x * 0.4);

const Verme = ({ pos, k, t, i }) => (
  <group position={pos} scale={k} rotation={[0.25 * jit(i, 1), 0, 0.5 * jit(i, 2) + 0.08 * Math.sin(t * 2 + i)]}>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.035, 0.045, 0.42, 8]} />
      <Cor cor="#f1f5f9" />
    </mesh>
    <mesh position={[0, 0.46, 0]} scale={[1, 1.5, 1]}>
      <sphereGeometry args={[0.06, 12, 8]} />
      <Cor cor="#fb3b5c" brilho={0.5} />
    </mesh>
  </group>
);
const Caracol = ({ pos, k, giro }) => (
  <group position={pos} scale={k} rotation={[0, giro, 0]}>
    <mesh position={[0, 0.1, 0]} rotation={[0, 0, 1.15]}>
      <coneGeometry args={[0.13, 0.34, 14]} />
      <Cor cor="#f0c48a" brilho={0.15} />
    </mesh>
    <mesh position={[0.05, 0.02, 0]} scale={[1.6, 0.4, 0.8]}>
      <sphereGeometry args={[0.1, 12, 8]} />
      <Cor cor="#c4785a" />
    </mesh>
  </group>
);
const Vieira = ({ pos, k, giro }) => (
  <group position={pos} scale={k} rotation={[0.2, giro, 0]}>
    <mesh scale={[1, 1, 0.35]}>
      <sphereGeometry args={[0.17, 12, 8]} />
      <meshStandardMaterial color="#fda4af" flatShading emissive="#fda4af" emissiveIntensity={0.15} />
    </mesh>
  </group>
);
const Caranguejo = ({ pos, k, t }) => (
  <group position={[pos[0] + 0.12 * Math.sin(t * 2), pos[1], pos[2]]} scale={k}>
    <mesh position={[0, 0.14, 0]} scale={[1.4, 0.6, 1]}>
      <sphereGeometry args={[0.2, 18, 12]} />
      <Cor cor="#fb923c" brilho={0.25} />
    </mesh>
    {[-1, 1].map((s) =>
      [0, 1, 2].map((j) => (
        <mesh key={`${s}${j}`} position={[s * 0.34, 0.08, -0.12 + j * 0.12]} rotation={[0, 0, s * (1 + 0.15 * Math.sin(t * 12 + j))]}>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
          <Cor cor="#fb923c" brilho={0.25} />
        </mesh>
      )),
    )}
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh position={[s * 0.32, 0.24, 0.2]}>
          <sphereGeometry args={[0.085, 12, 8]} />
          <Cor cor="#ef4444" brilho={0.3} />
        </mesh>
        <mesh position={[s * 0.08, 0.3, 0.14]}>
          <sphereGeometry args={[0.04, 10, 8]} />
          <Cor cor="#f8fafc" />
        </mesh>
        <mesh position={[s * 0.08, 0.3, 0.175]}>
          <sphereGeometry args={[0.02, 8, 6]} />
          <Cor cor="#0f172a" />
        </mesh>
      </group>
    ))}
  </group>
);
const Peixe = ({ pos, k, t, dir = 1, i = 0 }) => (
  <group position={pos} scale={[k * dir, k, k]} rotation={[0, 0.12 * Math.sin(t * 5 + i), 0]}>
    <mesh scale={[1.6, 0.95, 0.5]}>
      <sphereGeometry args={[0.22, 20, 14]} />
      <Cor cor="#f87171" brilho={0.25} />
    </mesh>
    <mesh position={[-0.42, 0, 0]} rotation={[0, 0.5 * Math.sin(t * 9 + i), -Math.PI / 2]} scale={[1, 1, 0.3]}>
      <coneGeometry args={[0.17, 0.24, 10]} />
      <Cor cor="#fca5a5" brilho={0.25} />
    </mesh>
    <mesh position={[0, 0.22, 0]} scale={[1.5, 0.7, 0.25]}>
      <coneGeometry args={[0.11, 0.2, 8]} />
      <Cor cor="#fca5a5" brilho={0.25} />
    </mesh>
    <mesh position={[0.22, 0.05, 0.085]}>
      <sphereGeometry args={[0.045, 12, 8]} />
      <Cor cor="#f8fafc" />
    </mesh>
    <mesh position={[0.235, 0.05, 0.12]}>
      <sphereGeometry args={[0.022, 8, 6]} />
      <Cor cor="#0f172a" />
    </mesh>
  </group>
);

// robô submarino com farol
const Robo = ({ pos }) => (
  <group position={pos}>
    <RoundedBox args={[0.95, 0.34, 0.6]} radius={0.08} position={[0, 0.2, 0]}>
      <Cor cor={PATO} />
    </RoundedBox>
    <mesh position={[0, -0.1, 0]}>
      <boxGeometry args={[0.85, 0.3, 0.5]} />
      <Cor cor="#334155" />
    </mesh>
    <mesh position={[0.46, -0.08, 0]}>
      <sphereGeometry args={[0.11, 14, 10]} />
      <Cor cor="#fffbeb" brilho={2} />
    </mesh>
    <mesh position={[1.75, -0.7, 0]} rotation={[0, 0, Math.PI / 2 - 0.45]}>
      <coneGeometry args={[0.95, 2.9, 28, 1, true]} />
      <meshBasicMaterial color="#fef3c7" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 4.3, 0]}>
      <cylinderGeometry args={[0.018, 0.018, 8, 6]} />
      <Cor cor="#facc15" />
    </mesh>
  </group>
);

// vida: (i) => 0..1 de cada bicho; robo: posição x relativa (null = fora)
export const FundoC = ({ t, vida, robo }) => {
  const chao = useMemo(() => {
    const g = new THREE.PlaneGeometry(40, 24, 70, 44);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, relevo(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const H = CAIXA.H * 1.35;
  const topo = H / 2;
  return (
    <group position={[CF, 0, 0]}>
      <mesh geometry={chao} position={[0, CHAO, -4]}>
        <meshStandardMaterial color="#51617a" flatShading roughness={1} />
      </mesh>
      <Pontos n={120} cor="#bcd7ee" args={[0.02, 6, 5]} brilho={0.5} opac={0.7} pos={(i) => [jit(i, 1) * 9, 9 - (((jit(i, 2) + 0.5) * 11 + t * 0.35) % 11), jit(i, 3) * 6, 1]} />
      <group position={[0, -0.22, 0]} rotation={[0, -0.5, 0.07]}>
        <group scale={1.35}>
          <Container cor={COR_HEROI} />
        </group>
        {/* bichos presos no container */}
        {[-1.35, -1.05, -0.8, 0.1, 0.32, 1.5].map((x, i) => (
          <Verme key={i} i={i} t={t} pos={[x, topo, 0.35 + jit(i, 8) * 0.4]} k={vida(i * 0.5) * 1.25} />
        ))}
        <Caracol pos={[-0.35, topo, 0.45]} k={vida(1.5) * 1.35} giro={0.5} />
        <Caranguejo t={t} pos={[0.92, topo - 0.02, 0.45]} k={vida(2.6) * 1.0} />
        {[[-0.95, 0.15], [-0.1, -0.2], [0.55, 0.25], [1.25, -0.1]].map(([x, y], i) => (
          <Vieira key={i} pos={[x, y, 0.75]} k={vida(2 + i * 0.6) * 1.15} giro={jit(i, 2)} />
        ))}
      </group>
      <Caracol pos={[-0.9, CHAO + 0.12, 1.9]} k={vida(2.4) * 1.5} giro={0.2} />
      <Peixe t={t} i={1} pos={[-1.1 + 0.35 * Math.sin(t * 0.9), 1.35, 0.6]} k={vida(2.8) * 1.2} />
      <Peixe t={t} i={4} dir={-1} pos={[0.95 - 0.3 * Math.sin(t * 0.8), 1.5, -0.3]} k={vida(4) * 0.85} />
      {robo === null ? null : (
        <>
          <Robo pos={[robo, 1.75 + 0.06 * Math.sin(t * 2), 0.7]} />
          <pointLight position={[robo + 1.4, 1.2, 1.6]} intensity={9} distance={5} color="#fef3c7" />
        </>
      )}
    </group>
  );
};

// ---- PALCO D: a carga de brinquedos se espalha ----
export const CargaD = ({ t, d }) => (
  <group position={[CD, 0, 0]}>
    <Mar t={t} amp={0.4} cz={0} lado={44} cor="#1676b5" />
    <group position={[-1.5, 0.12 + onda(-1.5, -3, t, 0.4), -3.4]} rotation={[0.08, -0.75, 0.1]} scale={1.35}>
      <Container cor="#3b82f6" aberto={rampa(d, 0, 0.5)} />
    </group>
    <Brinquedos
      n={240}
      pos={(i) => {
        const t0 = 0.25 + i * 0.0125;
        const u = d - t0;
        if (u < 0) return [-1.4, -3, -3.4, 0, 0.001];
        const a = 0.95 + jit(i, 1) * 1.9;
        const alvo = 1.2 + 8 * Math.sqrt(jit(i, 2) + 0.5);
        const r = alvo * (1 - Math.exp(-u * 1.5)) + u * 0.12;
        const x = -0.4 + Math.cos(a) * r;
        const z = -2.4 + Math.sin(a) * r;
        const pulo = Math.max(0, 1.1 * Math.sin(Math.min(1, u / 0.6) * Math.PI));
        return [x, onda(x, z, t, 0.4) + 0.12 + pulo, z, jit(i, 3) * 6 + u * 0.5 * jit(i, 4), 1 + 0.3 * jit(i, 5)];
      }}
    />
  </group>
);

// ---- PALCO E: praia com montanhas nevadas ----
const Pinheiro = ({ pos, s = 1 }) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.1, 0.12, 0.6, 8]} />
      <Cor cor="#5b3a24" />
    </mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, 0.9 + i * 0.5, 0]}>
        <coneGeometry args={[0.75 - i * 0.18, 0.95, 8]} />
        <meshStandardMaterial color={i === 2 ? "#dbeafe" : "#1f6b4a"} flatShading />
      </mesh>
    ))}
  </group>
);
const praiaY = (z) => 0.5 - (z + 3) * 0.17;
export const PraiaE = ({ t, d }) => {
  const mare = 0.35 * Math.sin(t * 1.6);
  return (
    <group position={[CE, 0, 0]}>
      <mesh position={[0, 8, -22]}>
        <planeGeometry args={[70, 40]} />
        <meshBasicMaterial color="#7db7e0" fog={false} />
      </mesh>
      {[[-6, -15, 7.5, 5], [0.5, -17, 10, 6.2], [7, -15, 8, 5.4], [-11, -16, 9, 6]].map(([x, z, h, r], i) => (
        <group key={i} position={[x, h / 2 - 0.6, z]}>
          <mesh>
            <coneGeometry args={[r, h, 7]} />
            <meshStandardMaterial color="#4a6690" flatShading fog={false} />
          </mesh>
          <mesh position={[0, h * 0.302, 0]}>
            <coneGeometry args={[r * 0.415, h * 0.4, 7]} />
            <meshStandardMaterial color="#f8fafc" flatShading fog={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, praiaY(-1) - 0.02, -1]} rotation={[-Math.PI / 2 + Math.atan(0.17), 0, 0]}>
        <planeGeometry args={[40, 16]} />
        <meshStandardMaterial color="#b9a184" roughness={1} />
      </mesh>
      {[[-3.6, 1.3], [-2.4, 1], [3.1, 1.25], [4.2, 0.95], [1.9, 0.8], [-4.8, 1.1]].map(([x, s], i) => (
        <Pinheiro key={i} pos={[x, praiaY(-6.5) - 0.1, -6.5 - (i % 2)]} s={s * 1.2} />
      ))}
      {/* água subindo e descendo na areia */}
      <mesh position={[0, 0.02 + 0.06 * Math.sin(t * 1.6), 6.4 - mare]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 13, 1, 1]} />
        <meshStandardMaterial color="#1676b5" transparent opacity={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.05 + 0.06 * Math.sin(t * 1.6), -0.1 - mare]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 0.16]} />
        <meshBasicMaterial color="#f0f9ff" />
      </mesh>
      <Brinquedos
        n={34}
        pos={(i) => {
          const k = rampa(d, -0.4 + i * 0.03, 0.8 + i * 0.03);
          const x = jit(i, 1) * 5.6;
          const zf = -2.6 + (jit(i, 2) + 0.5) * 3.2;
          const z = zf + (1 - k) * 2.5;
          return [x, Math.max(praiaY(z), 0.05) + 0.17, z, jit(i, 3) * 6, 0.9];
        }}
      />
      <group position={[0.35, praiaY(0.4) + 0.3, 0.4]} rotation={[0, 0.35, 0.06 * Math.sin(t * 3)]} scale={1.5}>
        <Pato />
      </group>
    </group>
  );
};

// ---- o pacote do Davi, de óculos de mergulho ----
export const Pacote = () => (
  <group>
    <mesh>
      <boxGeometry args={[1.1, 0.85, 0.8]} />
      <Cor cor="#d19a5b" />
    </mesh>
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[0.2, 0.86, 0.81]} />
      <Cor cor="#f2d29b" />
    </mesh>
    {/* óculos de mergulho */}
    <mesh position={[0, 0.12, 0.02]}>
      <boxGeometry args={[1.14, 0.1, 0.82]} />
      <Cor cor="#0f172a" />
    </mesh>
    <RoundedBox args={[0.84, 0.38, 0.14]} radius={0.06} position={[0, 0.12, 0.45]}>
      <Cor cor="#22d3ee" />
    </RoundedBox>
    {[-0.2, 0.2].map((x) => (
      <group key={x} position={[x, 0.12, 0.53]}>
        <mesh scale={[1, 1, 0.4]}>
          <sphereGeometry args={[0.135, 18, 14]} />
          <Cor cor="#f8fafc" />
        </mesh>
        <mesh position={[0.02, -0.01, 0.05]}>
          <sphereGeometry args={[0.06, 12, 10]} />
          <Cor cor="#0f172a" />
        </mesh>
      </group>
    ))}
    {/* snorkel */}
    <mesh position={[0.64, 0.42, 0.2]}>
      <cylinderGeometry args={[0.05, 0.05, 0.95, 12]} />
      <Cor cor="#f97316" brilho={0.2} />
    </mesh>
    <mesh position={[0.64, 0.9, 0.2]}>
      <cylinderGeometry args={[0.065, 0.065, 0.12, 12]} />
      <Cor cor="#facc15" />
    </mesh>
  </group>
);
