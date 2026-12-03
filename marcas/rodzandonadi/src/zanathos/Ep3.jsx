import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import palavras from "../../../../public/rodzandonadi/episodes/zanathos-ep3/audio/words.json";
import { C, CONTINENTE, blob, f, smooth } from "./world";
import { MapaZanathos } from "./Mapa";
import { BordaAfricana, CZD, DG, Estrelas, FundoCanal, Papel } from "./Zanathos";
import { Figura, K, Legendas, Meme, Pic, Ponto, chunksDe } from "./cap1/base";
import { CRD, CRG, CSP, RD, RG, SP, poliAte, str } from "./cap1/partes";

const FPS = 30;
const WORDS = palavras.words;
const FIM = palavras.fim;
export const EP3_FRAMES = f(FIM + 3.4);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const easeIO = Easing.inOut(Easing.cubic);
const SOM = (n) => staticFile(`rodzandonadi/episodes/zanathos-cap1/audio/som/${n}.mp3`);
const S = (i) => WORDS[i].s;
const win = (t, a, b, d = 0.25) => interpolate(t, [a, a + d, b - d, b], [0, 1, 1, 0], cl);
const ramp = (t, a, d, e = easeIO) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: e });
const pulse = (t, a, d) => interpolate(t, [a, a + d * 0.2, a + d], [0, 1, 0], cl);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const rnd = (s) => random(`ep3-${s}`);

/* âncoras nas palavras da narração (índice em words.json) */
const T = {
  claude: S(2), branco: S(17), ele: S(18), cresce: S(22), assim: S(24),
  entao: S(25), imbali1: S(31), sete1: S(35),
  imbali2: S(37), verde: S(41), ozare: S(43), bateu: S(44), sua: S(50), acordou: S(52), crescer: S(59),
  raiz: S(60), folha: S(61), cipo: S(62), lugar: S(66), nao2: S(67), licenca: S(69),
  mas: S(70), ted: S(71), mapa: S(76), braco: S(80), mediu: S(81), riscou: S(84), quadrinho: S(86), aqui: S(90),
  imbali3: S(91), cresceu: S(92), linha: S(96), ofensa: S(100), medidor: S(104), medir: S(109),
  do: S(111), guard: S(116), mitos: S(119), eloko: S(122), curupira: S(132), quem: S(139), perdido: S(145),
  esse: S(146), zanathos: S(152), imbali4: S(155), proximo: S(157), okhu: S(159), regua: S(166), segue: S(167),
};
const CARD = T.proximo - 0.1;
const CHUNKS = chunksDe(WORDS);
const camMapa = (cam) => `translate(${540 - cam.x * cam.s} ${cam.sy - cam.y * cam.s}) scale(${cam.s})`;

const Chip = ({ t, itens, top = 268, claro = false }) => {
  let atual = null;
  let ini = 0;
  for (const [ct, txt] of itens) if (t >= ct) { atual = txt; ini = ct; }
  if (!atual) return null;
  const p = interpolate(t, [ini, ini + 0.25], [0, 1], { ...cl, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: "absolute", top, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `translateY(${(1 - p) * -20}px) scale(${0.9 + p * 0.1})`, opacity: p, padding: "14px 34px", borderRadius: 12, background: claro ? "rgba(43,29,20,0.92)" : `${C.canalRoxo}ee`, border: `3px solid ${C.canalAmarelo}`, color: C.canalAmarelo, fontFamily: CZD, fontWeight: 900, fontSize: 44, letterSpacing: 2, boxShadow: "0 10px 30px rgba(0,0,0,0.45)", whiteSpace: "nowrap" }}>{atual}</div>
    </div>
  );
};

/* ---------- vegetação ---------- */
const FOLHA = "M0,0 C12,-16 34,-14 44,0 C34,14 12,16 0,0 Z";
const mkVine = (seed, x0, y0, ang, len, steps = 10, curl = 0.45, bias = 0) => {
  const pts = [[x0, y0]];
  let a = ang;
  let x = x0;
  let y = y0;
  for (let i = 0; i < steps; i++) {
    a += (rnd(`${seed}a${i}`) - 0.5) * curl * 2 + bias;
    x += (Math.cos(a) * len) / steps;
    y += (Math.sin(a) * len) / steps;
    pts.push([x, y]);
  }
  return pts;
};
const Vine = ({ pts, p, w = 8, cor = K.verde, folhas = 0, fp = 1, folhaS = 1, folhaCor = K.verde }) => {
  if (p <= 0) return null;
  const n = pts.length - 1;
  return (
    <g>
      <path d={smooth(pts, false)} pathLength={1} fill="none" stroke={cor} strokeWidth={w} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {Array.from({ length: folhas }, (_, i) => {
        const k = Math.max(1, Math.floor(((i + 1) / (folhas + 1)) * n));
        const [x, y] = pts[k];
        const [x2, y2] = pts[Math.min(k + 1, n)];
        const vis = clamp01(p * n - k) * fp;
        if (vis <= 0) return null;
        const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI + (i % 2 ? 58 : -58);
        return <path key={i} d={FOLHA} transform={`translate(${x} ${y}) rotate(${ang}) scale(${(0.4 + 0.6 * vis) * folhaS})`} fill={folhaCor} opacity={vis} stroke="#1c4a2c" strokeWidth={2} />;
      })}
    </g>
  );
};

const GROUND = 1190;
const TRONCO = [[540, GROUND], [550, GROUND - 130], [528, GROUND - 260], [548, GROUND - 390], [532, GROUND - 500], [540, GROUND - 610]];
const RAIZES = Array.from({ length: 8 }, (_, i) => mkVine(`raiz${i}`, 540 + (i - 3.5) * 8, GROUND + 6, Math.PI / 2 + (i - 3.5) * 0.28, 250 + rnd(`rl${i}`) * 200, 7, 0.3));
const GALHOS = Array.from({ length: 10 }, (_, i) => {
  const lado = i % 2 ? 1 : -1;
  const k = 1 + Math.floor(i / 2);
  const [bx, by] = TRONCO[Math.min(k, TRONCO.length - 1)];
  return mkVine(`galho${i}`, bx, by, -Math.PI / 2 + lado * (0.75 + rnd(`ga${i}`) * 0.5), 260 + rnd(`gl${i}`) * 180, 8, 0.35);
});
const CIPOS = Array.from({ length: 7 }, (_, i) => {
  const lado = i % 2 ? 1 : -1;
  return mkVine(`cipo${i}`, 540 + lado * 20, GROUND - 20, -Math.PI / 2 + lado * (0.5 + i * 0.16), 780 + rnd(`cl${i}`) * 360, 14, 0.4, lado * 0.09);
});
const BORDAS = Array.from({ length: 8 }, (_, i) => {
  const x = 40 + (i / 7) * 1000;
  return mkVine(`borda${i}`, x, 1780, -Math.PI / 2 + (rnd(`ba${i}`) - 0.5) * 0.9, 760 + rnd(`bl${i}`) * 320, 12, 0.45, (i % 2 ? 1 : -1) * 0.07);
});

const Floresta = ({ g, frame }) => {
  const sway = Math.sin(frame / 34) * 0.7;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="glowF" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <g opacity={0.9 * clamp01(g.cipo + g.espalha)}>
        {BORDAS.map((v, i) => <Vine key={i} pts={v} p={clamp01(g.espalha * 1.3 - i * 0.06)} w={7} cor="#5fbf86" folhas={5} fp={g.espalha} folhaS={0.9} folhaCor="#4fa36b" />)}
      </g>
      <path d={`M0,${GROUND} Q270,${GROUND - 16} 540,${GROUND} T1080,${GROUND}`} fill="none" stroke="#2f6b43" strokeWidth={6} opacity={0.9} />
      <g filter="url(#glowF)">
        {RAIZES.map((v, i) => <Vine key={i} pts={v} p={clamp01(g.raiz * 1.5 - i * 0.07)} w={9 - (i % 3)} cor="#9b6f45" />)}
      </g>
      <g transform={`rotate(${sway} 540 ${GROUND})`} filter="url(#glowF)">
        <Vine pts={TRONCO} p={g.tronco} w={26} cor="#5d8a3e" />
        <Vine pts={TRONCO} p={g.tronco} w={8} cor="#a6e08a" />
        {GALHOS.map((v, i) => <Vine key={i} pts={v} p={clamp01((g.tronco - 0.28 - i * 0.045) / 0.45)} w={12 - i * 0.6} cor="#5d8a3e" folhas={5} fp={g.folha} folhaS={1.25} />)}
        {CIPOS.map((v, i) => <Vine key={i} pts={v} p={clamp01(g.cipo * 1.25 - i * 0.05)} w={7} cor="#7ED9A0" folhas={6} fp={g.cipo} folhaS={0.8} folhaCor="#6dcf94" />)}
      </g>
    </svg>
  );
};
const gCheio = { tronco: 1, raiz: 1, folha: 1, cipo: 1, espalha: 1 };

/* mapa regrado de TED Tage (igual ao do Ep. 2) */
const MapaRegrado = ({ tinta = "#2B1D14" }) => {
  const sp = poliAte(SP, CSP, 1);
  const rg = poliAte(RG, CRG, 1);
  const rd = poliAte(RD, CRD, 1);
  return (
    <g>
      <polyline points={str(sp.pts)} fill="none" stroke={tinta} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={str(rg.pts)} fill="none" stroke={tinta} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={str(rd.pts)} fill="none" stroke={tinta} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={540} cy={960} r={300} fill={C.ouro} opacity={0.3} />
      <Ponto x={540} y={960} r={22} cor={C.ouro} brilho={2} />
    </g>
  );
};

/* ---------- A: gancho ---------- */
const MSG1 = "Claude, o que acontece se uma floresta nascer num mapa sem espaço em branco?";
const MSG2 = "Ela cresce mesmo assim.";
const CenaA = ({ t, frame, capa = false }) => {
  const { fps } = useVideoConfig();
  const op = win(t, -1, T.entao + 0.1, 0.3);
  if (op <= 0) return null;
  const imp = interpolate(frame, [0, 8], [1.15, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const zoom = 1 + 0.07 * ramp(t, 0, 9, Easing.linear);
  const ent = spring({ frame: frame - 2, fps, config: { damping: 16 } });
  const verde = capa ? 1 : ramp(t, T.cresce - 0.1, 1.5);
  const respondendo = t >= T.ele - 0.5;
  const nChars = Math.floor(interpolate(t, [0.1, T.branco + 0.1], [0, MSG1.length], cl));
  const fr2 = frame - f(T.ele);
  const s2 = spring({ frame: fr2, fps, config: { damping: 14, stiffness: 160 } });
  const digitando = t >= T.ele - 0.45 && fr2 < 0;
  const flor = capa ? { tronco: 1, raiz: 0, folha: 1, cipo: 1, espalha: 1 } : { tronco: 0, raiz: 0, folha: 1, cipo: 0, espalha: verde };
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})` }}>
        <Papel op={1} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><MapaRegrado /></svg>
        <BordaAfricana op={1} frame={frame} />
      </div>
      <AbsoluteFill style={{ background: "rgba(14,4,22,0.34)" }} />
      {capa ? <Floresta g={flor} frame={frame} /> : null}
      <div style={{ position: "absolute", top: capa ? 250 : 230, left: 50, right: 50, textAlign: "center", transform: capa ? "none" : `scale(${imp})`, fontFamily: DG, lineHeight: 0.92 }}>
        <div style={{ display: "inline-block", padding: "26px 40px 34px", borderRadius: 28, background: "rgba(31,5,38,0.94)", border: `4px solid ${C.canalAmarelo}`, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: capa ? 110 : 92, fontWeight: 800, color: C.canalCinza }}>{capa ? "Passou" : "Uma floresta nasceu"}</div>
          <div style={{ fontSize: capa ? 190 : 100, fontWeight: 900, color: C.canalAmarelo, whiteSpace: "nowrap", textShadow: `0 0 40px ${C.canalAmarelo}66` }}>{capa ? "da linha." : "onde não tinha espaço."}</div>
          {capa ? <div style={{ fontSize: 52, fontWeight: 800, color: C.canalCinza, marginTop: 14 }}>Ep. 3 · Zanathos</div> : null}
        </div>
      </div>
      {capa ? null : (
        <div style={{ position: "absolute", left: 70, right: 70, top: 640, height: 640, borderRadius: 36, background: "#2a0f33", border: `3px solid ${C.canalRoxo}`, boxShadow: "0 30px 80px rgba(0,0,0,0.5)", transform: `translateY(${(1 - ent) * 140}px) scale(${0.9 + ent * 0.1})`, opacity: ent, overflow: "hidden", fontFamily: DG }}>
          <div style={{ height: 90, display: "flex", alignItems: "center", gap: 18, padding: "0 34px", borderBottom: `2px solid ${C.canalRoxo}`, color: C.canalCinza, fontSize: 38, fontWeight: 800 }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: C.canalAmarelo }} />Claude
            <div style={{ marginLeft: "auto", fontSize: 28, fontWeight: 700, opacity: 0.6 }}>worldbuilding</div>
          </div>
          <div style={{ padding: 30, display: "flex", flexDirection: "column", gap: 24, justifyContent: "flex-end", height: 550, boxSizing: "border-box" }}>
            <div style={{ alignSelf: "flex-end", maxWidth: "90%" }}>
              <div style={{ padding: "20px 28px", borderRadius: 28, background: C.canalAmarelo, color: C.canalRoxoEscuro, fontSize: 44, fontWeight: 700, lineHeight: 1.08 }}>{MSG1.slice(0, nChars)}</div>
            </div>
            {respondendo ? (
              <div style={{ alignSelf: "flex-start", maxWidth: "86%", transform: `scale(${digitando ? 1 : 0.85 + s2 * 0.15})`, opacity: digitando ? 1 : s2 }}>
                <div style={{ padding: "20px 28px", borderRadius: 28, background: "#f3ecf5", color: C.canalRoxoEscuro, fontSize: 48, fontWeight: 800, lineHeight: 1.08 }}>
                  {digitando ? <span style={{ letterSpacing: 6 }}>{"•••".slice(0, 1 + (Math.floor(frame / 5) % 3))}</span> : MSG2}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
      {verde > 0 && !capa ? <Floresta g={flor} frame={frame} /> : null}
    </AbsoluteFill>
  );
};

/* ---------- B1: vai atrás de Imbali ---------- */
const CenaB1 = ({ t, frame }) => {
  const a = T.entao - 0.25;
  const b = T.imbali2 - 0.1;
  const op = win(t, a, b, 0.3);
  if (op <= 0) return null;
  const p = ramp(t, a, b - a + 0.4, Easing.inOut(Easing.quad));
  const cam = { x: 540 + (330 - 540) * p, y: 1000 + (770 - 1000) * p, s: 1.15 + 1.1 * p, sy: 960 };
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <Papel op={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={camMapa(cam)}><MapaZanathos t={28.4} frame={frame} /></g>
        <g opacity={pulse(t, T.imbali1, 2.4)}><circle cx={540} cy={960} r={330} fill={C.mata} opacity={0.3} style={{ filter: "blur(30px)" }} /></g>
      </svg>
      <BordaAfricana op={1} frame={frame} />
      <Chip t={t} claro itens={[[a + 0.3, "ATRÁS DE IMBALI"], [T.imbali1 - 0.05, "IMBALI · MATA-MÃE"], [T.sete1 - 0.1, "A PRIMEIRA DOS SETE"]]} />
    </AbsoluteFill>
  );
};

/* ---------- B2: a vida verde ---------- */
const CenaB2 = ({ t, frame }) => {
  const a = T.imbali2 - 0.35;
  const b = T.mas - 0.1;
  const op = win(t, a, b, 0.3);
  if (op <= 0) return null;
  const g = {
    tronco: ramp(t, T.crescer - 0.15, 1.4),
    raiz: ramp(t, T.raiz - 0.1, 1.0),
    folha: ramp(t, T.folha - 0.1, 0.9),
    cipo: ramp(t, T.cipo - 0.1, 1.8),
    espalha: ramp(t, T.lugar - 0.1, 2.4),
  };
  const beats = Array.from({ length: 7 }, (_, k) => T.bateu + 0.05 + k * 0.23);
  const semente = ramp(t, T.verde - 0.4, 0.6) * (1 - g.tronco);
  const broto = ramp(t, T.acordou, 0.8);
  const luz = pulse(t, T.sua, 1.2);
  return (
    <AbsoluteFill style={{ opacity: op, background: `radial-gradient(ellipse 85% 55% at 50% 66%, #0f2f1c 0%, #07130c 55%, ${C.fundo} 100%)` }}>
      <Estrelas frame={frame} op={0.5} />
      <Floresta g={g} frame={frame} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {beats.map((x, k) => {
          const age = t - x;
          if (age < 0 || age > 1.4) return null;
          return <circle key={k} cx={540} cy={420} r={age * 760 + 20} fill="none" stroke={C.ouro} strokeWidth={Math.max(2, 12 - age * 8)} opacity={(1 - age / 1.4) * 0.8} />;
        })}
        {t > T.ozare - 0.1 && t < T.crescer ? <circle cx={540} cy={420} r={70 + 8 * Math.sin(frame / 6)} fill={C.ouro} opacity={0.25 * ramp(t, T.ozare - 0.1, 0.5)} style={{ filter: "blur(10px)" }} /> : null}
        {semente > 0 ? <Ponto x={540} y={GROUND - 22 - broto * 26} r={16 + luz * 14 + Math.sin(frame / 9) * 2} cor={K.verde} brilho={1 + luz * 1.6} op={semente} /> : null}
        {broto > 0 && g.tronco < 1 ? <path d={`M540,${GROUND} C540,${GROUND - 20 * broto} 540,${GROUND - 46 * broto} 548,${GROUND - 70 * broto}`} fill="none" stroke="#a6e08a" strokeWidth={8} strokeLinecap="round" opacity={1 - g.tronco} /> : null}
        {luz > 0 ? <circle cx={540} cy={GROUND - 20} r={40 + (1 - luz) * 260} fill="none" stroke={K.verde} strokeWidth={6} opacity={luz * 0.8} /> : null}
      </svg>
      <Chip t={t} itens={[[a + 0.1, "IMBALI · A VIDA VERDE"], [T.ozare, "OZARÉ BATE SETE VEZES"], [T.sua, "ELA OUVE A SUA"], [T.crescer, "CRESCER"], [T.raiz, "RAIZ"], [T.folha, "FOLHA"], [T.cipo, "CIPÓ"], [T.lugar - 0.2, "SEM PEDIR LUGAR"], [T.nao2, "SEM PEDIR LICENÇA"]]} />
    </AbsoluteFill>
  );
};

/* ---------- C: o quadradinho ---------- */
const Regua = ({ x, y, w = 360, r = 0, op = 1, quebra = 0 }) => {
  const meio = w / 2;
  const peca = (ini, fim, rot, dx) => (
    <g transform={`translate(${dx} ${Math.abs(rot) * 4}) rotate(${rot} ${(ini + fim) / 2} 0)`}>
      <rect x={ini} y={-26} width={fim - ini} height={52} fill="#E8C46A" stroke="#2B1D14" strokeWidth={4} />
      {Array.from({ length: Math.floor((fim - ini) / 24) }, (_, i) => <path key={i} d={`M${ini + 12 + i * 24},-26 L${ini + 12 + i * 24},${i % 2 ? -8 : 6}`} stroke="#2B1D14" strokeWidth={3} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} opacity={op}>
      {quebra > 0 ? <>{peca(-meio, -6, -22 * quebra, -30 * quebra)}{peca(6, meio, 26 * quebra, 30 * quebra)}</> : peca(-meio, meio, 0, 0)}
    </g>
  );
};
const CELA = [226, 760];
const VINES_C = [
  mkVine("c1", CELA[0], CELA[1], -Math.PI * 0.15, 900, 12, 0.35),
  mkVine("c2", CELA[0], CELA[1], Math.PI * 0.2, 900, 12, 0.35),
  mkVine("c3", CELA[0], CELA[1], -Math.PI * 0.45, 700, 10, 0.4),
  mkVine("c4", CELA[0], CELA[1], Math.PI * 0.45, 800, 10, 0.4),
  mkVine("c5", CELA[0], CELA[1], Math.PI * 0.02, 1000, 12, 0.3),
  mkVine("c6", CELA[0], CELA[1], -Math.PI * 0.3, 1000, 12, 0.3),
  mkVine("c7", CELA[0], CELA[1], Math.PI * 0.32, 950, 12, 0.3),
];
const CenaC = ({ t, frame }) => {
  const a = T.mas - 0.25;
  const b = T.do - 0.05;
  const op = win(t, a, b, 0.3);
  if (op <= 0) return null;
  const k = t - T.mas;
  const chega = ramp(t, T.mas, T.braco - T.mas + 0.2, Easing.out(Easing.quad));
  const figX = -120 + chega * 340;
  const passo = Math.max(0, k) * 0.9;
  const sai = ramp(t, T.mediu - 0.2, 0.6);
  const mapaP = ramp(t, T.mediu - 0.1, 0.9, Easing.out(Easing.back(1.4)));
  const mapaS = 0.8 * mapaP;
  const quad = ramp(t, T.riscou, 1.1);
  const aqui = ramp(t, T.aqui - 0.05, 0.3, Easing.out(Easing.back(3)));
  const verde = ramp(t, T.imbali3, 1.6);
  const rach = ramp(t, T.linha, 0.5);
  const sh = pulse(t, T.ofensa - 0.05, 0.9) * 12;
  const reguaMede = ramp(t, T.mediu, 0.9);
  const reguaTenta = ramp(t, T.medidor, 1.2);
  const quebra = ramp(t, T.medir - 0.35, 0.4, Easing.out(Easing.back(2)));
  const tinta = "#2B1D14";
  const [cx, cy] = CELA;
  return (
    <AbsoluteFill style={{ opacity: op, transform: `translate(${Math.sin(frame * 2.1) * sh}px, ${Math.cos(frame * 2.7) * sh}px)` }}>
      <Papel op={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g opacity={1 - sai}>
          <Figura x={figX} y={760} s={0.9} pose="andando" draw={1} passo={passo} frame={frame} cor={tinta} />
          <g transform={`translate(${figX + 60} ${690 + Math.abs(Math.sin(passo * 6.283)) * 3})`}>
            <rect x={-46} y={-46} width={92} height={92} rx={8} fill="#E9D9B6" stroke={tinta} strokeWidth={5} />
            <path d="M-34,0 L34,0 M-34,-24 L34,-24 M-34,24 L34,24 M0,-34 L0,34" stroke={tinta} strokeWidth={3} />
            <circle r={8} fill={C.ouro} />
          </g>
        </g>
        <g transform={`translate(540 960) scale(${mapaS}) translate(-540 -960)`} opacity={mapaP}>
          <MapaRegrado />
          {quad > 0 ? (
            <g>
              <rect x={cx - 130} y={cy - 160} width={260} height={320} fill="none" stroke={C.ouro} strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - quad} style={{ filter: `drop-shadow(0 0 12px ${C.ouro})` }} />
              {[...Array(7)].map((_, i) => <path key={i} d={`M${cx - 130 + i * 43},${cy + 160} l0,${i % 2 ? -26 : -40}`} stroke={C.ouro} strokeWidth={5} opacity={quad} />)}
            </g>
          ) : null}
          {aqui > 0 && verde < 0.25 ? <text x={cx} y={cy + 20} textAnchor="middle" fontFamily={CZD} fontWeight={900} fontSize={82} fill={tinta} opacity={aqui} transform={`rotate(${-6 + (1 - aqui) * 20} ${cx} ${cy})`}>AQUI</text> : null}
          {verde > 0 ? <circle cx={cx} cy={cy} r={60 + verde * 760} fill={C.mata} opacity={0.38 * verde} style={{ filter: "blur(28px)" }} /> : null}
          {VINES_C.map((v, i) => <Vine key={i} pts={v} p={clamp01(verde * 1.25 - i * 0.04)} w={14} cor="#3F7F4A" folhas={7} fp={verde} folhaS={1.25} />)}
          {rach > 0 ? <rect x={cx - 130} y={cy - 160} width={260} height={320} fill="none" stroke={C.violeta} strokeWidth={10} opacity={rach * (1 - ramp(t, T.ofensa + 1.2, 0.8))} style={{ filter: `drop-shadow(0 0 16px ${C.violeta})` }} /> : null}
          <g opacity={1 - ramp(t, T.medidor + 1.6, 0.4)}>
            {reguaMede > 0 && t < T.riscou ? <Regua x={cx - 130 + reguaMede * 260} y={cy - 200} w={300} r={90} /> : null}
          </g>
        </g>
        {t > T.medidor - 0.1 ? <Regua x={600} y={500} w={420} r={-4 + Math.sin(frame * 1.7) * 2 * (1 - quebra)} op={ramp(t, T.medidor - 0.1, 0.3) * (1 - ramp(t, T.medir + 1.0, 0.4))} quebra={quebra} /> : null}
        {t > T.medidor + 0.4 && t < T.medir - 0.2 ? <text x={760} y={430 + Math.sin(frame / 3) * 6} fontFamily={CZD} fontWeight={900} fontSize={110} fill={tinta} opacity={0.85}>?</text> : null}
      </svg>
      <BordaAfricana op={1} frame={frame} />
      <Chip t={t} claro itens={[[a + 0.1, "TED TAGE CHEGA COM O MAPA"], [T.mediu, "ELE MEDE A FLORESTA"], [T.riscou, "RISCA O QUADRADINHO"], [T.aqui, "AQUI."], [T.imbali3, "IMBALI CRESCE"], [T.linha - 0.1, "POR CIMA DA LINHA"], [T.ofensa - 0.1, "A PRIMEIRA OFENSA"], [T.medidor, "A RÉGUA NÃO ALCANÇA"]]} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, #fff 0%, ${C.mata} 55%, transparent 85%)`, opacity: pulse(t, T.ofensa - 0.1, 0.5) * 0.8 }} />
    </AbsoluteFill>
  );
};

/* ---------- D: guardiões ---------- */
const ST = { fill: "none", stroke: "#bff0cf", strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" };
const Eloko = ({ frame }) => {
  const sw = Math.sin(frame / 5) * 12;
  return (
    <g>
      <circle cx={0} cy={-58} r={22} {...ST} />
      <path d="M0,-36 L0,34 M0,-20 L-34,6 M0,-20 L36,2 M0,34 L-22,86 M0,34 L22,86" {...ST} />
      {Array.from({ length: 11 }, (_, i) => {
        const y = -26 + i * 8;
        const dx = 12 + (i % 3) * 6;
        return <path key={i} d={`M${i % 2 ? dx : -dx},${y} l${i % 2 ? 22 : -22},${-16 - (i % 3) * 5}`} stroke="#8ed46f" strokeWidth={4} strokeLinecap="round" fill="none" />;
      })}
      {[-14, -4, 8, 18].map((x, i) => <path key={i} d={`M${x},-80 l${x / 2},-22`} stroke="#8ed46f" strokeWidth={4} strokeLinecap="round" />)}
      <g transform={`translate(38 -4) rotate(${sw} 0 -10)`}>
        <path d="M0,-12 L0,6" {...ST} strokeWidth={3} />
        <path d="M-16,30 Q-16,6 0,6 Q16,6 16,30 Z" fill={C.canalAmarelo} stroke="#8a5a1a" strokeWidth={3} />
        <circle cx={0} cy={34} r={4} fill="#8a5a1a" />
      </g>
    </g>
  );
};
const Curupira = ({ frame }) => {
  const f1 = 1 + Math.sin(frame / 3) * 0.12;
  return (
    <g>
      <g transform={`translate(0 -90) scale(${f1})`}>
        <path d="M-26,0 C-34,-34 -12,-44 -6,-70 C0,-48 14,-56 14,-80 C30,-52 38,-30 26,0 Z" fill={K.brasa} opacity={0.9} />
        <path d="M-12,0 C-14,-18 -2,-24 0,-42 C8,-24 16,-16 12,0 Z" fill={C.canalAmarelo} />
      </g>
      <circle cx={0} cy={-62} r={22} {...ST} />
      <path d="M0,-40 L0,32 M0,-24 L-32,4 M0,-24 L32,4 M0,32 L-20,84 M0,32 L20,84" {...ST} />
      <path d="M-20,84 L-20,100 L-52,100 M20,84 L20,100 L-12,100" {...ST} stroke="#FF9A5A" />
      <path d="M58,60 L96,60 M82,46 L98,60 L82,74" fill="none" stroke={C.canalAmarelo} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-70,126 l-10,-10 M-56,126 l-10,-10 M-8,126 l-10,-10 M6,126 l-10,-10" stroke="#FF9A5A" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};
const Medalhao = ({ children }) => (
  <svg width={210} height={210} viewBox="-120 -140 240 280"><circle cx={0} cy={0} r={108} fill="#07130c" stroke={C.canalAmarelo} strokeWidth={3} strokeDasharray="6 6" /><g transform="scale(0.8) translate(0 8)">{children}</g></svg>
);
const GUARDS = [
  { t: T.eloko - 0.15, fim: T.curupira - 0.2, mito: "Eloko · Congo", nome: "Eloko", desc: "Sino de capim no corpo de mato", fig: Eloko },
  { t: T.curupira - 0.15, fim: T.quem - 0.1, mito: "Curupira · Tupi", nome: "Curupira", desc: "Cabelo de fogo e pés pra trás", fig: Curupira },
];
const CartaoGuardiao = ({ t, frame }) => {
  const { fps } = useVideoConfig();
  const atual = [...GUARDS].reverse().find((x) => t >= x.t);
  if (!atual || t > atual.fim) return null;
  const s = spring({ frame: frame - f(atual.t), fps, config: { damping: 15, stiffness: 140 } });
  const sai = interpolate(t, [atual.fim - 0.15, atual.fim], [0, 1], cl);
  const Fig = atual.fig;
  return (
    <>
      <div style={{ position: "absolute", left: 60, right: 60, top: 300, height: 300, transform: `translateX(${(1 - s) * 900 - sai * 900}px)`, display: "flex", alignItems: "center", gap: 26, padding: "0 28px", borderRadius: 26, background: "rgba(20,10,28,0.93)", border: `3px solid ${C.ouro}`, boxShadow: "0 20px 60px rgba(0,0,0,0.55)" }}>
        <div style={{ transform: `rotate(${(1 - s) * -40}deg)` }}><Medalhao><Fig frame={frame} /></Medalhao></div>
        <div style={{ flex: 1, fontFamily: DG, color: C.canalCinza }}>
          <div style={{ fontSize: 38, fontWeight: 800, opacity: 0.85 }}>{atual.mito}</div>
          <div style={{ fontFamily: CZD, fontSize: 70, fontWeight: 900, color: C.canalAmarelo, lineHeight: 1.05 }}>{atual.nome}</div>
          <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.05, marginTop: 6 }}>{atual.desc}</div>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: (1 - sai) * Math.min(1, s) }}>
        <g transform={`translate(540 ${960 + (1 - s) * 80}) scale(2.3)`} style={{ filter: `drop-shadow(0 0 18px ${C.canalAmarelo}88)` }}><Fig frame={frame} /></g>
      </svg>
    </>
  );
};
const PERDIDO = Array.from({ length: 70 }, (_, i) => {
  const a = i * 0.34;
  const r = 40 + i * 5.2 + Math.sin(i * 0.9) * 22;
  return [540 + Math.cos(a) * r * 1.15, 1010 + Math.sin(a) * r * 0.9];
});
const CenaD = ({ t, frame }) => {
  const a = T.do - 0.2;
  const b = T.esse - 0.05;
  const op = win(t, a, b, 0.3);
  if (op <= 0) return null;
  const pd = ramp(t, T.quem + 0.15, T.perdido + 0.9 - T.quem, Easing.linear);
  const n = Math.max(2, Math.floor(pd * (PERDIDO.length - 1)));
  const ponta = PERDIDO[n];
  return (
    <AbsoluteFill style={{ opacity: op, background: `radial-gradient(ellipse 85% 55% at 50% 60%, #123a22 0%, #07130c 60%, ${C.fundo} 100%)` }}>
      <Estrelas frame={frame} op={0.45} />
      <Floresta g={gCheio} frame={frame} />
      <AbsoluteFill style={{ background: "rgba(5,12,8,0.45)" }} />
      <CartaoGuardiao t={t} frame={frame} />
      {t > T.quem - 0.1 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <polyline points={str(PERDIDO.slice(0, n + 1).map((p) => [p[0].toFixed(0), p[1].toFixed(0)]))} fill="none" stroke={C.canalAmarelo} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${C.canalAmarelo})` }} />
          <Ponto x={ponta[0]} y={ponta[1]} r={14} cor={C.canalAmarelo} brilho={1.5} />
          <text x={540} y={1010} textAnchor="middle" fontFamily={CZD} fontWeight={900} fontSize={150} fill={C.canalAmarelo} opacity={ramp(t, T.perdido, 0.4) * 0.9} style={{ filter: "drop-shadow(0 0 20px #000)" }}>?</text>
        </svg>
      ) : null}
      {t < T.eloko - 0.2 ? <Chip t={t} itens={[[a + 0.1, "GUARDIÕES DA MATA"], [T.mitos, "MITOS REAIS"]]} /> : null}
      {t >= T.quem - 0.1 ? <Chip t={t} itens={[[T.quem - 0.1, "SEM LICENÇA, SAI PERDIDO"]]} /> : null}
    </AbsoluteFill>
  );
};

/* ---------- E: o mapa depois de Imbali ---------- */
const MATA = blob(330, 768, 205, 135, "mata", 0.14, 12);
const VINES_E = [
  mkVine("e1", 330, 768, -Math.PI * 0.05, 700, 10, 0.3),
  mkVine("e2", 330, 768, Math.PI * 0.3, 760, 10, 0.3),
  mkVine("e3", 330, 768, Math.PI * 0.55, 700, 10, 0.3),
  mkVine("e4", 330, 768, -Math.PI * 0.4, 600, 10, 0.3),
  mkVine("e5", 330, 768, Math.PI * 0.12, 900, 12, 0.3),
];
const CenaE = ({ t, frame }) => {
  const a = T.esse - 0.2;
  const b = CARD + 0.35;
  const op = win(t, a, b, 0.35);
  if (op <= 0) return null;
  const p = ramp(t, a, T.imbali4 - a + 0.9, Easing.inOut(Easing.quad));
  const cam = { x: 330 + (540 - 330) * p, y: 770 + (1000 - 770) * p, s: 2.1 - 1.1 * p, sy: 960 };
  const verde = ramp(t, T.esse + 0.1, 2.2);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <Papel op={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={camMapa(cam)}>
          <MapaZanathos t={61.2} frame={frame} />
          <path d={MATA} fill={C.mata} opacity={0.5 * verde} />
          {VINES_E.map((v, i) => <Vine key={i} pts={v} p={clamp01(verde * 1.2 - i * 0.05)} w={10} cor="#3F7F4A" folhas={6} fp={verde} folhaS={1.1} />)}
        </g>
      </svg>
      <BordaAfricana op={1} frame={frame} />
      <Chip t={t} claro itens={[[T.esse + 0.05, "ZANATHOS · DEPOIS DE IMBALI"]]} />
    </AbsoluteFill>
  );
};

const Card = ({ t, frame }) => {
  const { fps } = useVideoConfig();
  const op = interpolate(t, [CARD, CARD + 0.3], [0, 1], cl);
  if (op <= 0) return null;
  const s = spring({ frame: frame - f(CARD), fps, config: { damping: 14 } });
  const s2 = spring({ frame: frame - f(CARD + 0.3), fps, config: { damping: 12 } });
  const s3 = spring({ frame: frame - f(T.okhu - 0.1), fps, config: { damping: 12 } });
  const s4 = spring({ frame: frame - f(T.segue - 0.1), fps, config: { damping: 12 } });
  const onda = (y, amp, ph, o) => {
    const pts = Array.from({ length: 28 }, (_, i) => `${i * 40},${y + Math.sin(i * 0.7 + frame / 9 + ph) * amp}`).join(" ");
    return <polyline points={pts} fill="none" stroke={K.agua} strokeWidth={6} opacity={o} strokeLinecap="round" strokeLinejoin="round" />;
  };
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <FundoCanal frame={frame} op={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={CONTINENTE} fill="none" stroke={C.canalAmarelo} strokeWidth={4} opacity={0.18} transform="translate(540 1000) scale(0.9) translate(-540 -1130)" />
        <g opacity={s3}>{onda(1490, 22, 0, 0.9)}{onda(1540, 26, 1.7, 0.6)}{onda(1590, 30, 3.1, 0.35)}</g>
      </svg>
      <div style={{ position: "absolute", top: 300, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: DG }}>
        <div style={{ fontFamily: CZD, fontSize: 62, fontWeight: 900, color: C.canalCinza, letterSpacing: 6, opacity: s }}>ZANATHOS</div>
        <div style={{ fontSize: 170, fontWeight: 900, color: C.canalAmarelo, lineHeight: 0.95, transform: `scale(${s2})`, textShadow: `0 0 40px ${C.canalAmarelo}55` }}>Ep. 4</div>
        <div style={{ fontSize: 76, fontWeight: 900, color: "#fff", transform: `scale(${s2})` }}>em breve</div>
        <div style={{ marginTop: 26, fontSize: 56, fontWeight: 800, color: K.agua, opacity: s3, transform: `translateY(${(1 - s3) * 30}px)`, textAlign: "center", lineHeight: 1 }}>Okhu, e o mar que<br />não aceitou régua</div>
        <div style={{ marginTop: 60, padding: "18px 44px", borderRadius: 999, background: C.canalAmarelo, color: C.canalRoxoEscuro, fontSize: 58, fontWeight: 900, transform: `scale(${s4 * (1 + 0.04 * Math.sin(frame / 4))})`, opacity: s4 }}>Segue @rodzandonadi</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- áudio ---------- */
const proxPalavra = (t) => {
  let d = 9;
  for (const w of WORDS) { if (t >= w.s && t <= w.e) return 0; d = Math.min(d, Math.abs(t - w.s), Math.abs(t - w.e)); }
  return d;
};
const Trilha = () => {
  const { durationInFrames } = useVideoConfig();
  const vol = (fr) => {
    const t = fr / FPS;
    const duck = interpolate(proxPalavra(t), [0.12, 0.45], [0.11, 0.24], cl);
    return duck * interpolate(fr, [0, 6, durationInFrames - 30, durationInFrames - 1], [0, 1, 1, 0], cl);
  };
  return <Audio src={staticFile("rodzandonadi/episodes/zanathos-ep1/audio/trilha.mp3")} volume={vol} />;
};

const POP = staticFile("sfx/pop.mp3");
const WH = staticFile("sfx/whoosh.mp3");
const DING = staticFile("sfx/ding.mp3");
const ESTRONDO = staticFile("rodzandonadi/episodes/zanathos-ep1/audio/sfx-estrondo.mp3");
const SFX = [
  { t: 0, src: WH, v: 0.6 },
  { t: 0.1, src: POP, v: 0.35 },
  { t: T.ele - 0.05, src: POP, v: 0.4 },
  { t: T.cresce, src: SOM("vento"), v: 0.5 },
  { t: T.entao - 0.3, src: WH, v: 0.5 },
  { t: T.imbali1, src: DING, v: 0.4 },
  { t: T.imbali2 - 0.3, src: WH, v: 0.4 },
  { t: T.verde, src: SOM("pulso"), v: 0.5 },
  ...Array.from({ length: 7 }, (_, k) => ({ t: T.bateu + 0.05 + k * 0.23 - 0.03, src: SOM("batida"), v: 0.8 })),
  { t: T.sua, src: SOM("tom1"), v: 0.5 },
  { t: T.sua + 0.05, src: POP, v: 0.4 },
  { t: T.acordou, src: SOM("clarao"), v: 0.35 },
  { t: T.crescer, src: SOM("vento"), v: 0.7 },
  { t: T.crescer - 0.1, src: WH, v: 0.45 },
  { t: T.raiz, src: SOM("oco"), v: 0.35 },
  { t: T.folha, src: POP, v: 0.45 },
  { t: T.cipo, src: SOM("tom4"), v: 0.5 },
  { t: T.lugar, src: SOM("tom5"), v: 0.45 },
  { t: T.nao2, src: SOM("tom6"), v: 0.45 },
  { t: T.mas - 0.2, src: WH, v: 0.5 },
  { t: T.mediu, src: SOM("clique"), v: 0.7 },
  { t: T.riscou, src: SOM("mar1"), v: 0.55 },
  { t: T.aqui, src: POP, v: 0.6 },
  { t: T.imbali3, src: SOM("vento"), v: 0.6 },
  { t: T.linha, src: SOM("tom7"), v: 0.55 },
  { t: T.ofensa - 0.05, src: ESTRONDO, v: 0.9 },
  { t: T.medir - 0.35, src: SOM("clique-seco"), v: 0.9 },
  { t: T.do - 0.25, src: WH, v: 0.5 },
  { t: T.eloko, src: DING, v: 0.5 },
  { t: T.curupira, src: DING, v: 0.5 },
  { t: T.quem, src: SOM("oco"), v: 0.45 },
  { t: T.esse - 0.25, src: WH, v: 0.5 },
  { t: T.zanathos, src: DING, v: 0.3 },
  { t: CARD, src: WH, v: 0.5 },
  { t: T.okhu, src: SOM("mar5"), v: 0.4 },
];

const MEMES = (t) => [
  <Meme key="a" t={t} ini={T.sua - 0.15} fim={T.sua + 1.7} topo="Imbali ouvindo a sua batida:" base="Era comigo!">{Pic.eracomigo}</Meme>,
  <Meme key="b" t={t} ini={T.medidor + 1.0} fim={T.medir + 0.6} topo="TED Tage medindo a floresta:" base="Pedido de demissão">{Pic.regua}</Meme>,
];

export const ZanathosEp3 = ({ capa = false }) => {
  const fr0 = useCurrentFrame();
  const frame = capa ? f(8.4) : fr0;
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: C.fundo, overflow: "hidden" }}>
      <CenaA t={t} frame={frame} capa={capa} />
      {capa ? null : <CenaB1 t={t} frame={frame} />}
      {capa ? null : <CenaB2 t={t} frame={frame} />}
      {capa ? null : <CenaC t={t} frame={frame} />}
      {capa ? null : <CenaD t={t} frame={frame} />}
      {capa ? null : <CenaE t={t} frame={frame} />}
      {capa ? null : <Card t={t} frame={frame} />}
      {capa ? null : MEMES(t)}
      {capa ? null : <Legendas t={t} chunks={CHUNKS} fim={FIM} top={1300} corAtiva={C.canalAmarelo} corBase="#fff" />}
      {capa ? null : <Audio src={staticFile("rodzandonadi/episodes/zanathos-ep3/audio/narracao.mp3")} volume={1} />}
      {capa ? null : <Trilha />}
      {capa ? null : SFX.map((s, i) => (
        <Sequence key={i} from={f(s.t)} layout="none"><Audio src={s.src} volume={s.v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
