// Panela de pressão (Raio-X 3D · EP26 "Como a panela de pressão não explode?").
// Palco A (x = 0): cozinha, fogão aceso, panela chiando, Davi ao lado.
// Palco B (x = CB): panela grande em raio-X (água, feijão, bolhas, vapor, pressão).
// Palco C (x = CP): corte ampliado da tampa: pino (peso sobre o furinho) e válvula de segurança.
// Palco E (x = CE): panela de perto, alças e trava da tampa; também o selo.
// Unidades arbitrárias, fora de escala.
import { Edges } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";

export const CB = 40;
export const CP = 80;
export const CE = 120;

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
const frac = (v) => v - Math.floor(v);

const ACO = "#cbd5e1";
const PRETO = "#1f2937";
const RAIO = "#67e8f9";

// pontos repetidos: pos(i) => [x, y, z, escala]
// o three só recompila o material ao trocar "transparent" se ele for recriado: por isso o key
export const Pontos = ({ n, pos, cor, args = [0.05, 8, 6], brilho = 0.2, opac = 1 }) => {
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
      <sphereGeometry args={args} />
      <meshStandardMaterial key={opac < 1 ? "t" : "o"} color={cor} emissive={cor} emissiveIntensity={brilho} transparent={opac < 1} opacity={opac} depthWrite={opac === 1} />
    </instancedMesh>
  );
};

// jato de vapor saindo de um ponto, para cima (forca 0..1)
export const Jato = ({ t, pos, forca = 1, n = 46, altura = 1.6, abre = 0.45, tam = 0.13, vel = 1.7, dir = [0, 1, 0] }) => {
  if (forca <= 0.01) return null;
  return (
    <Pontos
      n={n}
      cor="#f8fafc"
      brilho={0.35}
      opac={0.5}
      args={[1, 10, 8]}
      pos={(i) => {
        const f = frac(i * 0.137 + t * vel);
        const d = f * altura * (0.4 + 0.6 * forca);
        const lado = jit(i, 1) * abre * f * 2;
        const fundo = jit(i, 2) * abre * f * 1.4;
        return [pos[0] + dir[0] * d + lado * (1 - Math.abs(dir[0])), pos[1] + dir[1] * d + lado * Math.abs(dir[0]) * 0.6, pos[2] + fundo, (0.25 + f) * tam * forca * (1 - 0.6 * f * f)];
      }}
    />
  );
};

// ---- a panela (base em y = 0, alça comprida em +x) ----
export const PR = 0.8;
export const PH = 0.95;
export const Panela = ({
  t,
  raiox = 0,
  nivel = 0.6,
  ferve = 0,
  vapor = 0,
  pressao = 0,
  pinoSobe = 0,
  jato = 0,
  tremor = 0,
  tampaGiro = 0,
  trava = 0,
  selo = 0,
  linha = null,
  brilhoTampa = 0,
  espuma = 0,
  valvula = 0,
}) => {
  const opac = 1 - 0.82 * raiox;
  const corpo = (cor = ACO, rough = 0.28, metal = 0.65) => (
    <meshStandardMaterial key={raiox > 0 ? "t" : "o"} color={cor} roughness={rough} metalness={metal} transparent={raiox > 0} opacity={opac} depthWrite={raiox < 0.3} side={THREE.DoubleSide} />
  );
  const sacode = tremor * 0.012 * Math.sin(t * 61);
  const topoAgua = 0.03 + nivel * PH * 0.94;
  return (
    <group>
      {/* corpo */}
      <mesh position={[0, PH / 2, 0]} renderOrder={3}>
        <cylinderGeometry args={[PR, PR * 0.97, PH, 48, 1, true]} />
        {corpo()}
        {raiox > 0.25 ? <Edges color={RAIO} threshold={20} /> : null}
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[PR * 0.97, 48]} />
        {corpo("#94a3b8")}
      </mesh>
      <mesh position={[0, PH, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[PR, 0.025, 8, 48]} />
        {corpo()}
      </mesh>
      {/* alças do corpo */}
      <mesh position={[PR + 0.42, PH - 0.1, 0]}>
        <boxGeometry args={[0.85, 0.1, 0.17]} />
        {corpo(PRETO, 0.6, 0.1)}
      </mesh>
      <mesh position={[-PR - 0.12, PH - 0.12, 0]}>
        <boxGeometry args={[0.26, 0.08, 0.22]} />
        {corpo(PRETO, 0.6, 0.1)}
      </mesh>
      {/* trava: pino vermelho que sobe e prende a alça da tampa */}
      {trava > 0 ? (
        <mesh position={[PR + 0.3, PH - 0.02 + 0.07 * trava, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.2, 12]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.4 + 0.8 * trava * (0.6 + 0.4 * Math.sin(t * 14))} />
        </mesh>
      ) : null}
      {/* selo: etiqueta vazia que pisca */}
      {selo > 0 ? (
        <group position={[0, PH * 0.5, PR + 0.01]}>
          <mesh>
            <planeGeometry args={[0.5, 0.34]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
          {[[0, 0.17, 0.52, 0.03], [0, -0.17, 0.52, 0.03], [0.25, 0, 0.03, 0.36], [-0.25, 0, 0.03, 0.36]].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0.005]}>
              <planeGeometry args={[w, h]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={selo * (0.4 + 0.6 * (Math.sin(t * 9) > 0 ? 1 : 0))} />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* tampa */}
      <group position={[sacode, PH, 0]} rotation={[0, tampaGiro, 0]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[PR * 0.86, PR * 1.02, 0.09, 48]} />
          {corpo(ACO, 0.25, 0.7)}
          {raiox > 0.25 ? <Edges color={RAIO} threshold={20} /> : null}
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[PR * 0.42, PR * 0.86, 0.05, 48]} />
          {corpo(ACO, 0.25, 0.7)}
        </mesh>
        {brilhoTampa > 0 ? (
          <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[PR * 1.02, 0.035, 8, 48]} />
            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={brilhoTampa} />
          </mesh>
        ) : null}
        <mesh position={[PR + 0.34, 0.09, 0]}>
          <boxGeometry args={[0.85, 0.08, 0.15]} />
          {corpo(PRETO, 0.6, 0.1)}
        </mesh>
        {/* válvula de segurança (borracha vermelha) */}
        <mesh position={[-0.36, 0.13, 0.18]}>
          <cylinderGeometry args={[0.055, 0.06, 0.05, 16]} />
          <meshStandardMaterial color="#dc2626" roughness={0.7} emissive="#dc2626" emissiveIntensity={valvula} />
        </mesh>
        {/* pino: tubinho e peso */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.16, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
        </mesh>
        <group position={[0, 0.28 + 0.06 * pinoSobe + tremor * 0.012 * Math.abs(Math.sin(t * 37)), 0]} rotation={[0, 0, tremor * 0.08 * Math.sin(t * 23)]}>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.065, 0.08, 0.1, 20]} />
            <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.045, 16, 12]} />
            <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.3} />
          </mesh>
        </group>
      </group>
      <Jato t={t} pos={[0, PH + 0.34, 0]} forca={jato} altura={1.5} abre={0.22} tam={0.12} />
      {/* por dentro (raio-X) */}
      {raiox > 0.02 ? (
        <>
          <mesh position={[0, topoAgua / 2 + 0.01, 0]}>
            <cylinderGeometry args={[PR * 0.95, PR * 0.93, topoAgua, 40]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} transparent opacity={0.5 * raiox} depthWrite={false} />
          </mesh>
          <Pontos
            n={36}
            cor="#a16207"
            brilho={0.15}
            args={[0.07, 10, 8]}
            pos={(i) => {
              const a = i * 2.4;
              const r = (0.15 + (jit(i, 1) + 0.5) * 0.55) * PR;
              const sobe = ferve * 0.08 * Math.sin(t * 6 + i);
              return [Math.cos(a) * r, 0.07 + (i % 3) * 0.1 + sobe + espuma * (jit(i, 3) + 0.5) * nivel * PH * 0.8, Math.sin(a) * r, 1];
            }}
          />
          {ferve > 0 ? (
            <Pontos
              n={40}
              cor="#e0f2fe"
              brilho={0.5}
              opac={0.85}
              args={[0.035, 8, 6]}
              pos={(i) => {
                const f = frac(i * 0.173 + t * (0.5 + 0.9 * ferve));
                const a = i * 1.7;
                const r = (jit(i, 4) + 0.5) * PR * 0.8;
                return [Math.cos(a) * r, 0.05 + f * (topoAgua - 0.05), Math.sin(a) * r, (0.5 + f) * ferve];
              }}
            />
          ) : null}
          {espuma > 0 ? (
            <Pontos
              n={50}
              cor="#fef3c7"
              brilho={0.3}
              opac={0.9}
              args={[0.07, 8, 6]}
              pos={(i) => {
                const a = i * 2.1;
                const r = (jit(i, 5) + 0.5) * PR * 0.85;
                return [Math.cos(a) * r, topoAgua + 0.03 + (jit(i, 6) + 0.5) * 0.12 + 0.02 * Math.sin(t * 9 + i), Math.sin(a) * r, espuma];
              }}
            />
          ) : null}
          {vapor > 0 ? (
            <Pontos
              n={60}
              cor="#f1f5f9"
              brilho={0.45}
              opac={0.55}
              args={[0.05, 8, 6]}
              pos={(i) => {
                const a = i * 2.3 + t * (0.8 + pressao * 3) * (i % 2 ? 1 : -1);
                const r = (jit(i, 7) + 0.5) * PR * 0.85;
                const y = topoAgua + 0.04 + (jit(i, 8) + 0.5) * Math.max(0.05, PH - topoAgua - 0.02) + 0.03 * Math.sin(t * (7 + pressao * 9) + i);
                return [Math.cos(a) * r, Math.min(PH + 0.05, y), Math.sin(a) * r, vapor * (0.8 + 0.5 * pressao)];
              }}
            />
          ) : null}
          {pressao > 0
            ? [...Array(10)].map((_, i) => {
                const topo = i >= 7;
                const a = (i / 7) * Math.PI * 2 + 0.3;
                const y = topo ? PH - 0.1 : topoAgua + (PH - topoAgua) * 0.5;
                const pos = topo ? [(i - 8) * 0.35, y, 0.1] : [Math.cos(a) * PR * 0.72, y, Math.sin(a) * PR * 0.72];
                const pulsa = 1 + 0.12 * Math.sin(t * 10 + i);
                return (
                  <group key={i} position={pos} rotation={topo ? [0, 0, 0] : [0, -a, -Math.PI / 2]} scale={pressao * pulsa}>
                    <mesh position={[0, 0.06, 0]}>
                      <cylinderGeometry args={[0.025, 0.025, 0.12, 8]} />
                      <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.7} />
                    </mesh>
                    <mesh position={[0, 0.15, 0]}>
                      <coneGeometry args={[0.06, 0.09, 12]} />
                      <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.7} />
                    </mesh>
                  </group>
                );
              })
            : null}
          {linha ? (
            <mesh position={[0, linha.y * PH, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[PR * 1.005, 0.018, 8, 64]} />
              <meshStandardMaterial color={linha.cor} emissive={linha.cor} emissiveIntensity={0.9} />
            </mesh>
          ) : null}
        </>
      ) : null}
    </group>
  );
};

// ---- chama do fogão (fogo 0..1) ----
export const Chama = ({ t, pos, fogo = 1, raio = 0.5 }) => (
  <group position={pos}>
    {[...Array(14)].map((_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const h = (0.12 + 0.22 * fogo) * (1 + 0.18 * Math.sin(t * 19 + i * 1.7));
      return (
        <group key={i} position={[Math.cos(a) * raio, h / 2, Math.sin(a) * raio]} rotation={[Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]}>
          <mesh>
            <coneGeometry args={[0.05, h, 8]} />
            <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={1.4} transparent opacity={0.85} depthWrite={false} />
          </mesh>
          <mesh position={[0, h * 0.25, 0]}>
            <coneGeometry args={[0.022, h * 0.45, 6]} />
            <meshStandardMaterial color="#fdba74" emissive="#f97316" emissiveIntensity={1.2} />
          </mesh>
        </group>
      );
    })}
  </group>
);

// ---- palco A: cozinha ----
export const FOGAO = [0.6, 0, 0];
export const Cozinha = ({ t, fogo = 1, botao = 0 }) => (
  <group>
    {/* parede, azulejos e chão */}
    <mesh position={[0, 3, -1.3]}>
      <planeGeometry args={[30, 10]} />
      <meshStandardMaterial color="#f5e1bd" roughness={0.9} />
    </mesh>
    {[...Array(15)].map((_, i) =>
      [...Array(4)].map((__, j) => (
        <mesh key={`${i}-${j}`} position={[-5 + i * 0.6, 1.5 + j * 0.42, -1.28]}>
          <planeGeometry args={[0.56, 0.38]} />
          <meshStandardMaterial color={(i + j) % 2 ? "#cdeee8" : "#e6f7f3"} roughness={0.4} />
        </mesh>
      )),
    )}
    <mesh position={[0, 0, 2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[30, 10]} />
      <meshStandardMaterial color="#b7794a" roughness={0.85} />
    </mesh>
    {/* armário alto */}
    <mesh position={[0.6, 3.75, -0.95]}>
      <boxGeometry args={[4.2, 1.1, 0.7]} />
      <meshStandardMaterial color="#2a9d8f" roughness={0.6} />
    </mesh>
    {/* bancada à direita */}
    <mesh position={[2.9, 0.58, -0.1]}>
      <boxGeometry args={[2, 1.16, 1.4]} />
      <meshStandardMaterial color="#2a9d8f" roughness={0.6} />
    </mesh>
    <mesh position={[2.9, 1.19, -0.1]}>
      <boxGeometry args={[2.04, 0.07, 1.46]} />
      <meshStandardMaterial color="#e7c9a0" roughness={0.7} />
    </mesh>
    {/* fogão */}
    <group position={FOGAO}>
      <mesh position={[0, 0.6, -0.1]}>
        <boxGeometry args={[2.6, 1.2, 1.4]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.215, -0.1]}>
        <boxGeometry args={[2.6, 0.03, 1.4]} />
        <meshStandardMaterial color="#111827" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.5, 0.61]}>
        <boxGeometry args={[2.1, 0.7, 0.02]} />
        <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.3} />
      </mesh>
      {[-0.85, -0.3, 0.3, 0.85].map((x, i) => (
        <group key={x} position={[x, 1.02, 0.61]} rotation={[Math.PI / 2, i === 2 ? -botao : 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.09, 0.07, 20]} />
            <meshStandardMaterial color={i === 2 ? "#f97316" : "#475569"} roughness={0.5} emissive={i === 2 ? "#f97316" : "#000000"} emissiveIntensity={i === 2 ? 0.2 : 0} />
          </mesh>
          <mesh position={[0, -0.045, 0.05]}>
            <boxGeometry args={[0.03, 0.03, 0.1]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>
      ))}
      {/* grelha e queimador da frente */}
      {[-0.45, 0.45].map((d) => (
        <mesh key={d} position={[0, 1.27, 0.1 + d * 0.9]}>
          <boxGeometry args={[1.2, 0.04, 0.05]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      <mesh position={[0, 1.245, 0.1]}>
        <cylinderGeometry args={[0.22, 0.25, 0.05, 24]} />
        <meshStandardMaterial color="#374151" metalness={0.5} />
      </mesh>
      <Chama t={t} pos={[0, 1.25, 0.1]} fogo={fogo} raio={0.5} />
    </group>
  </group>
);

// ---- palco C: corte ampliado da tampa ----
// pino em x = CP; válvula de segurança em x = CP + VX
export const VX = 2.6;
export const TampaZoom = ({ t, pressao = 0.4, quente = 0, destaquePeso = 0, destaqueFuro = 0, sobe = 0, escapa = 0, entope = -1, sujo = 0, limpo = 0, valvula = 0, pula = -1 }) => {
  const corGas = quente > 0.5 ? "#fb923c" : "#e0f2fe";
  const topoTubo = 1.05;
  const alturaPeso = topoTubo + 0.45 * sobe;
  const pulou = pula >= 0 ? pula : 0;
  const voo = pulou > 0 ? 1 - (1 - Math.min(1, pulou / 0.9)) ** 2 : 0;
  const yTampao = 0.32 + 2.2 * voo;
  const entupiu = entope >= 0;
  const yBolo = entupiu ? -0.4 + 1.05 * suave(entope / 0.35) : 0;
  const manchas = sujo * (1 - limpo);
  return (
    <group position={[CP, 0, 0]}>
      {/* chapa da tampa em corte */}
      <mesh position={[1.1, 0, 0]} renderOrder={3}>
        <boxGeometry args={[7, 0.36, 2.4]} />
        <meshStandardMaterial color={ACO} metalness={0.5} roughness={0.35} transparent opacity={0.4} depthWrite={false} />
        <Edges color={RAIO} threshold={20} />
      </mesh>
      {/* câmara de vapor embaixo */}
      <Pontos
        n={80}
        cor={corGas}
        brilho={0.5 + quente * 0.6}
        opac={0.7}
        args={[0.07, 8, 6]}
        pos={(i) => {
          const amp = 0.04 + 0.22 * pressao;
          const v = 5 + 9 * pressao;
          return [-2.2 + (jit(i, 1) + 0.5) * 6.6 + amp * Math.sin(t * v + i * 1.3), -0.35 - (jit(i, 2) + 0.5) * 1.9 + amp * Math.sin(t * v * 1.2 + i), (jit(i, 3) + 0.5) * 1.6 - 0.8, 1];
        }}
      />
      {/* setas da pressão empurrando a tampa */}
      {[-1.6, -0.7, 0.8, 1.7, 3.4].map((x, i) => {
        const k = (0.4 + 0.9 * pressao) * (1 + 0.1 * Math.sin(t * 10 + i));
        return (
          <group key={x} position={[x, -0.75, 0.5]} scale={k}>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.24, 8]} />
              <meshStandardMaterial color={quente > 0.5 ? "#f87171" : "#facc15"} emissive={quente > 0.5 ? "#ef4444" : "#facc15"} emissiveIntensity={0.7} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <coneGeometry args={[0.1, 0.14, 12]} />
              <meshStandardMaterial color={quente > 0.5 ? "#f87171" : "#facc15"} emissive={quente > 0.5 ? "#ef4444" : "#facc15"} emissiveIntensity={0.7} />
            </mesh>
          </group>
        );
      })}
      {/* tubinho do pino, com o furinho por dentro */}
      <mesh position={[0, 0.62, 0]} renderOrder={4}>
        <cylinderGeometry args={[0.22, 0.22, 0.86, 28, 1, true]} />
        <meshStandardMaterial color={ACO} metalness={0.5} roughness={0.35} transparent opacity={0.35} depthWrite={false} side={THREE.DoubleSide} />
        <Edges color={RAIO} threshold={20} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 1.2, 16]} />
        <meshStandardMaterial color="#0ea5e9" emissive="#22d3ee" emissiveIntensity={0.35 + 1.4 * destaqueFuro} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      {/* vapor subindo pelo furinho (para quando entope) */}
      {!entupiu || entope < 0.3 ? (
        <Pontos
          n={14}
          cor="#f1f5f9"
          brilho={0.6}
          opac={0.85}
          args={[0.045, 8, 6]}
          pos={(i) => {
            const f = frac(i / 14 + t * (0.6 + 1.6 * pressao));
            return [0.02 * Math.sin(i * 3 + t * 9), -0.2 + f * (topoTubo + 0.2), 0, 1];
          }}
        />
      ) : null}
      {/* casca de feijão entupindo */}
      {entupiu ? (
        <mesh position={[0, yBolo, 0]} scale={[0.1, 0.07, 0.1]} rotation={[0.3, 0, 0.4]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color="#7c2d12" roughness={0.9} emissive="#7c2d12" emissiveIntensity={0.25} />
        </mesh>
      ) : null}
      {/* peso */}
      <group position={[0, alturaPeso, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.48, 0.55, 0.6, 32]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} emissive="#facc15" emissiveIntensity={0.35 * destaquePeso} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <sphereGeometry args={[0.24, 20, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} emissive="#facc15" emissiveIntensity={0.35 * destaquePeso} />
        </mesh>
        {manchas > 0
          ? [...Array(9)].map((_, i) => (
              <mesh key={i} position={[Math.cos(i * 0.7 - 0.8) * 0.53, 0.08 + (i % 3) * 0.18, Math.sin(i * 0.7 - 0.8) * 0.53]} scale={[0.17, 0.11, 0.07]} rotation={[0, -(i * 0.7 - 0.8), 0]}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color="#a0662b" roughness={1} transparent opacity={manchas} depthWrite={false} />
              </mesh>
            ))
          : null}
      </group>
      {manchas > 0
        ? [...Array(5)].map((_, i) => (
            <mesh key={i} position={[0.21 * Math.cos(i * 1.1), 0.35 + i * 0.13, 0.21 * Math.sin(i * 1.1) + 0.02]} scale={[0.09, 0.07, 0.05]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color="#a0662b" roughness={1} transparent opacity={manchas} depthWrite={false} />
            </mesh>
          ))
        : null}
      {limpo > 0 && limpo < 1 ? (
        <Pontos n={12} cor="#fef08a" brilho={1.2} args={[0.05, 8, 6]} pos={(i) => [Math.cos(i * 0.52 + t * 3) * (0.7 + 0.2 * limpo), 0.6 + (i % 4) * 0.35, Math.sin(i * 0.52 + t * 3) * 0.7, (1 - limpo) * 1.4]} />
      ) : null}
      {/* vapor escapando por baixo do peso */}
      {[-1, 1].map((s) => (
        <Jato key={s} t={t} pos={[s * 0.3, topoTubo + 0.05, 0]} forca={escapa} dir={[s, 0.3, 0]} altura={1.6} abre={0.4} tam={0.3} vel={2.2} n={40} />
      ))}
      {/* válvula de segurança: tampão de borracha */}
      <group position={[VX, 0, 0]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.4, 24, 1, true]} />
          <meshStandardMaterial color="#0f172a" side={THREE.DoubleSide} />
        </mesh>
        <group position={[1.1 * voo, yTampao, 0.3 * voo]} rotation={[voo * 2.4, 0, -voo * 2.0]}>
          <mesh>
            <cylinderGeometry args={[0.25, 0.22, 0.42, 24]} />
            <meshStandardMaterial color="#dc2626" roughness={0.75} emissive="#ef4444" emissiveIntensity={0.15 + 0.7 * valvula} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.08, 24]} />
            <meshStandardMaterial color="#dc2626" roughness={0.75} emissive="#ef4444" emissiveIntensity={0.15 + 0.7 * valvula} />
          </mesh>
        </group>
        <Jato t={t} pos={[0, 0.25, 0]} forca={pula >= 0 ? Math.min(1, pula / 0.25) : 0} altura={3} abre={0.3} tam={0.32} vel={2} n={60} />
      </group>
    </group>
  );
};
