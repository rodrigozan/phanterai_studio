// Short "1 vídeo longo vira 2 Shorts de graça" (Aprenda YouTube, 03/12/2026 17:00). Estrutura: demonstração única, resultado primeiro (Clipsmith).
// Fonte: README do repositório AbdulSamad94/clipsmith (03/12/2026) + teste próprio desta rodada (arquivo local, 4 núcleos, sem GPU).
// Mídia real: prints (Playwright) do GitHub e da interface local do Clipsmith, quadros dos clipes gerados e vídeos verticais do Pexels. Sem mascote, sem IA.
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const CSM_FPS = 30;
const FPS = CSM_FPS;
const TAIL = 1.6;
const SLUG = "yt-short-2026-12-03-1700-clipsmith-de-graca";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/Coding_at_Night.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const VERDE = colors.verde;
const em = (t, ini) => F(t) - F(ini);
const mola = (frame, q, cfg = { damping: 11, mass: 0.6 }) => (frame < q ? 0 : spring({ frame: frame - q, fps: FPS, config: cfg }));
const milhar = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const suave = (v) => 1 - Math.pow(1 - v, 3);

export const calculateClipsmithMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  const end = words[words.length - 1].end;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças ----------
const Flash = ({ em: q, cor = AMARELO, forca = 0.55 }) => {
  const frame = useCurrentFrame();
  if (frame < q || frame > q + 8) return null;
  return <AbsoluteFill style={{ background: cor, opacity: interpolate(frame, [q, q + 6], [forca, 0], clamp) }} />;
};

const Treme = ({ em: q, forca = 12, children, style = {} }) => {
  const frame = useCurrentFrame();
  const dx = frame >= q ? Math.sin(frame * 2.3) * interpolate(frame, [q, q + 20], [forca, 3], clamp) : 0;
  return <div style={{ transform: `translateX(${dx}px) rotate(${dx / 4}deg)`, ...style }}>{children}</div>;
};

const PlayDispara = ({ em: q, x = 445, de = 1500 }) => {
  const frame = useCurrentFrame();
  const t = frame - q;
  if (t < 0 || t > 40) return null;
  const y = interpolate(t, [0, 40], [de, -300], { easing: (v) => v * v });
  return <Play size={190} style={{ position: "absolute", left: x, top: y, transform: `rotate(${t * 9}deg)` }} />;
};

const Pilula = ({ children, cor = AMARELO, txt = MAGENTA, em: q = 0, y = 300, size = 60, rot = 0, saiEm }) => {
  const frame = useCurrentFrame();
  if (saiEm != null && frame > saiEm) return null;
  const s = mola(frame, q, { damping: 10 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "12px 44px", borderRadius: 60, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

const Carimbo = ({ em: q, children, cor = PLAY, y = 900, size = 120, rot = -8, txt = BRANCO, saiEm }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = interpolate(frame - q, [0, 6], [2.2, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "10px 46px", borderRadius: 30, border: `8px solid ${BRANCO}`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

// Print real (PNG do Playwright) num cartão branco; `ate` = escala final do zoom (origem `org`), `dur` frames até chegar nela.
const Print = ({ src, em: q = 0, saiEm, x = 90, y = 380, w = 900, rot = 0, ate = 1.08, org = "50% 50%", dur = 60, borda = AMARELO, h, centrar }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.7 });
  const sai = saiEm != null ? interpolate(frame, [saiEm - 6, saiEm], [1, 0], clamp) : 1;
  const pz = suave(interpolate(frame - q, [0, dur], [0, 1], clamp));
  const z = 1 + (ate - 1) * pz;
  const tr = centrar ? `translate(${(0.5 - centrar[0]) * (w - 20) * pz}px, ${(0.5 - centrar[1]) * (h || 380) * pz}px) ` : "";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translateY(${(1 - s) * 500}px) scale(${(0.7 + 0.3 * s) * sai}) rotate(${rot * s}deg)`, opacity: Math.min(1, s * 1.5) * sai, borderRadius: 30, overflow: "hidden", border: `10px solid ${borda}`, background: BRANCO, boxShadow: `0 24px 60px ${ESCURO}cc`, boxSizing: "border-box" }}>
      <Img src={f(`prints/${src}`)} style={{ width: "100%", display: "block", transform: `${tr}scale(${z})`, transformOrigin: org }} />
    </div>
  );
};

// Clipe (mudo) num quadro arredondado.
const Clipe = ({ src, em: q = 0, saiEm, x = 90, y = 960, w = 900, h = 480, de = 0, rot = 0, pos = "50% 50%" }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.7 });
  const sai = saiEm != null ? interpolate(frame, [saiEm - 6, saiEm], [1, 0], clamp) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 40, overflow: "hidden", border: `10px solid ${BRANCO}`, boxSizing: "border-box", transform: `scale(${(0.6 + 0.4 * s) * sai}) rotate(${rot * s}deg)`, opacity: Math.min(1, s * 1.5) * sai, boxShadow: `0 20px 50px ${ESCURO}cc`, background: ESCURO }}>
      <OffthreadVideo src={f(`clipes/${src}`)} muted startFrom={de} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
    </div>
  );
};

const Chip = ({ children, em: q = 0, x, y, cor = BRANCO, txt = MAGENTA, size = 46, rot = 0, borda, saiEm }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 9, mass: 0.5 });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "8px 26px", borderRadius: 40, border: borda ? `6px solid ${borda}` : "none", whiteSpace: "nowrap", display: "inline-block", boxShadow: `0 8px 0 ${ESCURO}88` }}>{children}</div>
    </div>
  );
};

const Marca = ({ size = 70, cor = VERDE }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="19" fill={cor} />
    <path d="M11 21 L18 28 L30 12" stroke={BRANCO} strokeWidth="5.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Xis = ({ size = 110, cor = PLAY }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="19" fill={BRANCO} stroke={cor} strokeWidth="2.4" />
    <path d="M11 11 L29 29 M29 11 L11 29" stroke={cor} strokeWidth="5.4" strokeLinecap="round" />
  </svg>
);

const Raio = ({ size = 200 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M24 2 L8 23 H18 L14 38 L32 15 H22 Z" fill={AMARELO} stroke={BRANCO} strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

// Bandeira do Brasil desenhada (verde, losango amarelo, círculo azul).
const Bandeira = ({ w = 300 }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 100 70" style={{ borderRadius: 14, boxShadow: `0 10px 0 ${ESCURO}88` }}>
    <rect width="100" height="70" fill="#1BA148" />
    <path d="M50 8 L92 35 L50 62 L8 35 Z" fill="#FFD400" />
    <circle cx="50" cy="35" r="15" fill="#1D3F94" />
    <path d="M36 32 Q50 27 64 38" stroke={BRANCO} strokeWidth="2.4" fill="none" />
  </svg>
);

// Barra do gráfico semanal: cresce com mola, contador sobe junto.
const Barra = ({ em: q, x, base = 1430, alt, valor, cor = AMARELO, rotulo, rank, w = 250, txtRank = MAGENTA }) => {
  const frame = useCurrentFrame();
  if (frame < q) return (
    <div style={{ position: "absolute", left: x - w / 2, top: base + 8, width: w, textAlign: "center", ...FONT, fontSize: 40, color: BRANCO, opacity: 0.55 }}>{rotulo}</div>
  );
  const g = suave(interpolate(frame - q, [0, 22], [0, 1], clamp));
  const h = alt * g;
  return (
    <>
      <div style={{ position: "absolute", left: x - w / 2, top: base - h, width: w, height: h, background: cor, borderRadius: "26px 26px 0 0", boxShadow: `0 10px 0 ${ESCURO}66` }}>
        <div style={{ ...FONT, fontSize: 58, color: txtRank, paddingTop: 14, opacity: g > 0.6 ? 1 : 0 }}>{rank}</div>
      </div>
      <div style={{ position: "absolute", left: x - w / 2 - 60, top: base - h - 76, width: w + 120, textAlign: "center", ...FONT, fontSize: 56, color: BRANCO, textShadow: `0 5px 0 ${ESCURO}` }}>{milhar(valor * g)}</div>
      <div style={{ position: "absolute", left: x - w / 2, top: base + 8, width: w, textAlign: "center", ...FONT, fontSize: 40, color: BRANCO }}>{rotulo}</div>
    </>
  );
};

// ---------- cenas (tempos em segundos do áudio já tratado) ----------

// ---------- peças novas ----------
// Cartão de terminal recriado (comando real do README), digita com cursor.
const Terminal = ({ linhas, em: q = 0, y = 520, x = 70, w = 940, size = 50, saiEm, digita = 0.9 }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.7 });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5), borderRadius: 34, overflow: "hidden", border: `10px solid ${BRANCO}`, boxSizing: "border-box", boxShadow: `0 24px 60px ${ESCURO}cc`, background: "#14101a" }}>
      <div style={{ display: "flex", gap: 14, padding: "16px 24px", background: "#2a2233" }}>
        {[PLAY, AMARELO, VERDE].map((c, i) => <div key={i} style={{ width: 26, height: 26, borderRadius: 13, background: c }} />)}
      </div>
      <div style={{ padding: "26px 30px 34px", fontFamily: "monospace", fontWeight: 700, wordBreak: "break-all", fontSize: size, color: "#f2f2f2", textAlign: "left", lineHeight: 1.45 }}>
        {linhas.map((l, i) => {
          const ini = q + Math.round(i * digita * FPS);
          const n = Math.max(0, Math.min(l.length, Math.floor((frame - ini) * 1.6)));
          return <div key={i}><span style={{ color: VERDE }}>$ </span>{l.slice(0, n)}{n < l.length && frame >= ini ? <span style={{ background: BRANCO }}>&nbsp;</span> : null}</div>;
        })}
      </div>
    </div>
  );
};

// Número do passo em círculo amarelo.
const Passo = ({ n, em: q = 0, x = 60, y = 300, size = 170 }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 8, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size / 2, background: AMARELO, border: `8px solid ${BRANCO}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...FONT, fontSize: size * 0.68, color: MAGENTA, transform: `scale(${s}) rotate(${-8 * s}deg)`, boxShadow: `0 10px 0 ${ESCURO}88` }}>{n}</div>
  );
};

// Cartão de clipe vertical (quadro real gerado pelo Clipsmith).
const CartaoClipe = ({ src, em: q = 0, x = 100, y = 700, w = 420, rot = -4, nota, notaEm = 0, saiEm }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 9, mass: 0.6 });
  const bob = Math.sin((frame + x) / 9) * 9;
  const sn = mola(frame, notaEm, { damping: 7, mass: 0.5 });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateY(${(1 - s) * 600 + bob}px) scale(${0.7 + 0.3 * s}) rotate(${rot * s}deg)`, borderRadius: 34, overflow: "hidden", border: `10px solid ${AMARELO}`, boxSizing: "border-box", boxShadow: `0 24px 60px ${ESCURO}cc`, background: ESCURO }}>
      <Img src={f(`prints/${src}`)} style={{ width: "100%", display: "block" }} />
      {nota && frame >= notaEm ? <div style={{ position: "absolute", right: 14, top: 14, ...FONT, fontSize: 64, color: MAGENTA, background: AMARELO, borderRadius: 30, padding: "2px 24px", transform: `scale(${sn})` }}>{nota}</div> : null}
    </div>
  );
};

// Contador que sobe de 0 até `ate` (segundos) com mola, formatado m:ss.
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

// ---------- cenas (tempos em segundos do áudio já tratado) ----------
const C2 = 8.77, C3 = 15.19, C4 = 19.27, C5 = 22.39, C6 = 27.96, C7 = 34.27, C8 = 43.42, C9 = 52.27;

// C1 0 s: "Quinze dólares por mês pra cortar Shorts? Este é de graça! Eu rodei aqui e saíram dois Shorts. Fica até o fim: o modelo errou um título!"
const Cena1 = () => {
  const frame = useCurrentFrame();
  const s0 = interpolate(frame, [0, 8], [1.18, 1], clamp);
  const tremor = frame < F(1.8) ? Math.sin(frame * 2.9) * interpolate(frame, [0, 24], [10, 3], clamp) : 0;
  const graca = F(2.62);
  return (
    <AbsoluteFill>
      <Sfx name="whoosh" atFrame={0} />
      <Sfx name="riser" atFrame={0} />
      {frame < graca ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", transform: `scale(${s0 * (1 + 0.025 * Math.sin(frame / 3))}) translateX(${tremor}px) rotate(${tremor / 3}deg)` }}>
            <div style={{ ...FONT, fontSize: 190, color: MAGENTA, background: AMARELO, padding: "0 44px", borderRadius: 64, boxShadow: `0 18px 0 ${ESCURO}`, whiteSpace: "nowrap" }}>US$ 15<span style={{ fontSize: 90 }}>/mês</span></div>
          </div>
          <Pilula em={F(0.7)} y={580} size={50} cor={BRANCO} rot={-2}>OpusClip, segundo o README</Pilula>
          <Sfx name="pop" atFrame={F(0.7)} />
          {frame < F(1.3) ? <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", transform: `rotate(${Math.sin(frame / 4) * 12}deg) scale(${1 + 0.06 * Math.sin(frame / 2)})` }}><Play size={300} /></div> : null}
        </>
      ) : (
        <>
          <Flash em={graca} forca={0.5} />
          <Sfx name="coin" atFrame={graca} />
          <Carimbo em={graca} y={330} size={190} rot={-5} cor={VERDE}>R$ 0</Carimbo>
          <Pilula em={F(3.05)} y={600} size={60} cor={AMARELO} rot={2} saiEm={F(7.3)}>de graça!</Pilula>
        </>
      )}
      <CartaoClipe src="clip_01.jpg" em={F(1.3)} x={90} y={800} w={400} rot={-5} nota="88" notaEm={F(4.77)} />
      <CartaoClipe src="clip_02.jpg" em={F(1.6)} x={570} y={780} w={400} rot={5} nota="85" notaEm={F(5.31)} />
      <Sfx name="whoosh" atFrame={F(1.3)} />
      <Sfx name="pop" atFrame={F(1.6)} />
      <Sfx name="pop" atFrame={F(4.77)} />
      <Sfx name="pop" atFrame={F(5.31)} />
      <Flash em={F(1.85)} forca={0.3} />
      {frame >= F(6.19) && frame < F(7.38) ? <Chip em={F(6.19)} x={260} y={705} size={58} cor={AMARELO} txt={MAGENTA} rot={-3}>fica até o fim</Chip> : null}
      {frame >= F(6.19) ? <Sfx name="whoosh" atFrame={F(6.19)} /> : null}
      {frame >= F(7.38) ? (
        <>
          <Carimbo em={F(7.38)} y={680} size={90} rot={-4} cor={PLAY}>título errado?</Carimbo>
          <Sfx name="error" atFrame={F(7.38)} />
          <Treme em={F(7.38)} forca={8} style={{ position: "absolute", left: 870, top: 560 }}><Xis size={120} /></Treme>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C2 8,77 s: "É o Clipsmith, código aberto, licença MIT. Precisa de Python, ffmpeg e Ollama."
const Cena2 = () => {
  const frame = useCurrentFrame();
  const mit = em(11.38, C2), pre = em(12.19, C2);
  return (
    <AbsoluteFill>
      <Print src="gh-topo.png" em={0} saiEm={pre - 4} x={60} y={440} w={960} rot={-2} ate={1.06} org="50% 50%" dur={90} />
      <Sfx name="pop" atFrame={4} />
      <Chip em={em(9.0, C2)} x={90} y={330} size={54} cor={AMARELO} txt={MAGENTA} rot={-3}>Clipsmith</Chip>
      <Chip em={em(9.88, C2)} x={620} y={330} size={50} cor={BRANCO} txt={MAGENTA} rot={3}>código aberto</Chip>
      <Sfx name="pop" atFrame={em(9.88, C2)} />
      {frame >= mit ? (
        <>
          <Carimbo em={mit} y={1120} size={100} rot={-6} cor={VERDE}>licença MIT</Carimbo>
          <Sfx name="ding" atFrame={mit} />
        </>
      ) : null}
      {frame >= pre ? (
        <>
          <Pilula em={pre} y={430} size={64} cor={AMARELO}>Antes, instale:</Pilula>
          <Sfx name="whoosh" atFrame={pre} />
          {[["Python", em(12.73, C2)], ["ffmpeg", em(13.35, C2)], ["Ollama", em(14.42, C2)]].map(([t, q], i) => (
            <div key={t}>
              <Chip em={q} x={190} y={640 + i * 180} size={84} cor={BRANCO} txt={MAGENTA} rot={i % 2 ? 2 : -2}>{t}</Chip>
              <Sfx name="pop" atFrame={q} />
            </div>
          ))}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C3 15,19 s: Passo 1, ollama pull (modelo ~3,3 GB, uma vez só)
const Cena3 = () => {
  const frame = useCurrentFrame();
  const gb = suave(interpolate(frame, [em(17.35, C3), em(18.7, C3)], [0, 1], clamp)) * 3.3;
  return (
    <AbsoluteFill>
      <Passo n={1} em={0} />
      <Texto em={4} y={320} size={68} lado={250} style={{ whiteSpace: "nowrap" }}>baixe o modelo</Texto>
      <Terminal em={em(16.11, C3)} y={560} size={54} linhas={["ollama pull qwen3.5:4b"]} />
      <Sfx name="pop" atFrame={em(16.11, C3)} />
      {frame >= em(17.35, C3) ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, em(17.35, C3), { damping: 9 })})` }}>
            <div style={{ ...FONT, fontSize: 170, color: MAGENTA, background: AMARELO, padding: "0 50px", borderRadius: 60, boxShadow: `0 14px 0 ${ESCURO}`, whiteSpace: "nowrap" }}>{gb.toFixed(1).replace(".", ",")} GB</div>
          </div>
          <Sfx name="coin" atFrame={em(17.35, C3)} />
        </>
      ) : null}
      <Pilula em={em(18.35, C3)} y={1190} size={56} cor={BRANCO} rot={-2}>uma vez só</Pilula>
      <Sfx name="ding" atFrame={em(18.5, C3)} />
    </AbsoluteFill>
  );
};

// C4 19,27 s: Passo 2, clone e setup
const Cena4 = () => (
  <AbsoluteFill>
    <Passo n={2} em={0} />
    <Texto em={4} y={320} size={68} lado={250} style={{ whiteSpace: "nowrap" }}>clone e setup</Texto>
    <Terminal em={em(20.27, C4)} y={560} size={38} digita={0.8} linhas={["git clone https://github.com/AbdulSamad94/clipsmith.git", "cd clipsmith", "./setup.sh"]} />
    <Sfx name="pop" atFrame={em(20.27, C4)} />
    <Sfx name="pop" atFrame={em(21.65, C4)} />
    <Chip em={em(21.65, C4)} x={270} y={1050} size={62} cor={AMARELO} txt={MAGENTA} rot={-3}>macOS / Linux</Chip>
    <Chip em={em(21.9, C4)} x={250} y={1190} size={54} cor={BRANCO} txt={MAGENTA} rot={2}>Windows: setup.bat</Chip>
  </AbsoluteFill>
);

// C5 22,39 s: Passo 3, run + navegador, sem chave de API e sem GPU
const Cena5 = () => {
  const frame = useCurrentFrame();
  const nav = em(24.31, C5), sem = em(25.42, C5), gpu = em(26.65, C5);
  return (
    <AbsoluteFill>
      <Passo n={3} em={0} />
      <Texto em={4} y={320} size={68} lado={250} style={{ whiteSpace: "nowrap" }}>rode o run</Texto>
      <Terminal em={em(23.31, C5)} y={520} size={54} linhas={["./run.sh"]} saiEm={nav + 4} />
      <Sfx name="pop" atFrame={em(23.31, C5)} />
      {frame >= nav ? (
        <>
          <Print src="ui-topo.png" em={nav} x={50} y={470} w={980} rot={-1.5} ate={1.1} org="50% 8%" dur={80} />
          <Chip em={nav + 4} x={60} y={1085} size={40} cor={BRANCO} txt={MAGENTA} rot={-2}>127.0.0.1:8765</Chip>
          <Sfx name="whoosh" atFrame={nav} />
        </>
      ) : null}
      {frame >= sem ? (
        <>
          <Carimbo em={sem} y={1190} size={80} rot={-5} cor={VERDE}>sem chave de API</Carimbo>
          <Sfx name="ding" atFrame={sem} />
        </>
      ) : null}
      {frame >= gpu ? (
        <>
          <Carimbo em={gpu} y={1390} size={80} rot={4} cor={VERDE}>sem placa de vídeo</Carimbo>
          <Sfx name="ding" atFrame={gpu} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C6 27,96 s: Passos 4 e 5, colar link/arquivo, Get clips, baixar
const Cena6 = () => {
  const frame = useCurrentFrame();
  const cinco = em(32.23, C6);
  return (
    <AbsoluteFill>
      {frame < cinco ? (
        <>
          <Passo n={4} em={0} />
          <Texto em={4} y={320} size={64} lado={250} style={{ whiteSpace: "nowrap" }}>link ou arquivo</Texto>
          <Print src="ui-topo.png" em={em(28.96, C6)} saiEm={cinco - 3} x={50} y={470} w={980} rot={-2} ate={1.45} org="50% 38%" dur={90} />
          <Sfx name="pop" atFrame={em(28.96, C6)} />
          <Carimbo em={em(31.27, C6)} y={1130} size={110} rot={-5} cor={PLAY} saiEm={cinco - 3}>Get clips</Carimbo>
          <Sfx name="coin" atFrame={em(31.27, C6)} />
        </>
      ) : (
        <>
          <Passo n={5} em={cinco} />
          <Texto em={cinco + 4} y={320} size={68} lado={250} style={{ whiteSpace: "nowrap" }}>baixe</Texto>
          <Print src="ui-clip2.png" em={em(33.15, C6)} x={40} y={560} w={1000} rot={1.5} ate={1.5} org="25% 90%" dur={60} />
          <Sfx name="whoosh" atFrame={em(33.15, C6)} />
          <Carimbo em={em(33.69, C6)} y={1000} size={96} rot={-4} cor={VERDE}>Download</Carimbo>
          <Sfx name="ding" atFrame={em(33.69, C6)} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C7 34,27 s: o teste (6:31 de vídeo, 8:28 de espera, 2 clipes, 4 núcleos); o repositório promete 10 min para 12
const Cena7 = () => {
  const frame = useCurrentFrame();
  const t1 = em(35.15, C7), t2 = em(38.27, C7), repo = em(40.54, C7);
  const a = suave(interpolate(frame, [t1, t1 + 30], [0, 1], clamp)) * 391;
  const b = suave(interpolate(frame, [t2, t2 + 36], [0, 1], clamp)) * 508;
  return (
    <AbsoluteFill>
      <Sfx name="riser" atFrame={0} />
      {frame < repo ? (
        <>
          <Clipe src="espera-laptop.mp4" em={0} x={140} y={300} w={800} h={430} />
          <Pilula em={em(34.38, C7)} y={760} size={58} cor={BRANCO} rot={-2}>no meu teste</Pilula>
          <Sfx name="pop" atFrame={em(34.38, C7)} />
          {frame >= t1 ? (
            <div style={{ position: "absolute", left: 40, right: 40, top: 900, display: "flex", justifyContent: "center", gap: 30, transform: `scale(${mola(frame, t1, { damping: 9 })})` }}>
              <div style={{ ...FONT, fontSize: 40, color: BRANCO }}>vídeo meu<div style={{ fontSize: 112, color: MAGENTA, background: BRANCO, borderRadius: 40, padding: "0 34px", marginTop: 8 }}>{mmss(a)}</div></div>
              {frame >= t2 ? <div style={{ ...FONT, fontSize: 40, color: BRANCO, alignSelf: "center" }}>vira</div> : null}
              {frame >= t2 ? <div style={{ ...FONT, fontSize: 40, color: BRANCO, transform: `scale(${mola(frame, t2, { damping: 9 })})` }}>2 clipes em<div style={{ fontSize: 112, color: MAGENTA, background: AMARELO, borderRadius: 40, padding: "0 34px", marginTop: 8 }}>{mmss(b)}</div></div> : null}
            </div>
          ) : null}
          <Sfx name="coin" atFrame={t1} />
          <Sfx name="ding" atFrame={t2 + 36} />
          <Chip em={em(39.54, C7)} x={260} y={1230} size={56} cor={AMARELO} txt={MAGENTA} rot={-3}>4 núcleos, sem GPU</Chip>
          <Sfx name="pop" atFrame={em(39.54, C7)} />
        </>
      ) : (
        <>
          <Print src="gh-tempo.png" em={repo} x={50} y={540} w={980} rot={-1.5} ate={1.1} org="50% 50%" dur={80} />
          <Sfx name="whoosh" atFrame={repo} />
          <Pilula em={repo + 2} y={360} size={56} cor={AMARELO}>o repositório diz</Pilula>
          <Carimbo em={em(41.46, C7)} y={900} size={96} rot={-4} cor={PLAY}>10 min p/ 12</Carimbo>
          <Sfx name="pop" atFrame={em(41.46, C7)} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C8 43,42 s: o erro do modelo (média x mediana), confira, só vídeo seu, link do YouTube não testado
const Cena8 = () => {
  const frame = useCurrentFrame();
  const confira = em(47.58, C8), nt = em(50.54, C8);
  return (
    <AbsoluteFill>
      <Sfx name="error" atFrame={0} />
      <Pilula em={2} y={330} size={84} cor={PLAY} txt={BRANCO} rot={-3}>olha o erro!</Pilula>
      <Print src="ui-clip2.png" em={em(43.88, C8)} saiEm={nt - 3} x={30} y={540} w={1020} rot={1} ate={2.4} org="49% 24%" dur={70} borda={PLAY} />
      <Sfx name="whoosh" atFrame={em(43.88, C8)} />
      {frame >= em(45.73, C8) ? (
        <>
          {frame < confira ? <div style={{ position: "absolute", left: 400, top: 576, width: 260, height: 96, borderRadius: 48, border: `8px solid ${PLAY}`, boxSizing: "border-box", transform: `scale(${mola(frame, em(45.73, C8), { damping: 8 })})` }} /> : null}
          <Carimbo em={em(45.73, C8)} y={1000} size={96} rot={-5} cor={PLAY} saiEm={confira - 3}>média? ✗</Carimbo>
          <Sfx name="error" atFrame={em(45.73, C8)} />
        </>
      ) : null}
      {frame >= em(46.65, C8) ? (
        <>
          <Carimbo em={em(46.65, C8)} y={1190} size={96} rot={3} cor={VERDE} saiEm={confira - 3}>mediana ✓</Carimbo>
          <Sfx name="ding" atFrame={em(46.65, C8)} />
        </>
      ) : null}
      {frame >= confira && frame < nt ? (
        <>
          <Texto em={confira} y={400} size={110} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>CONFIRA</Texto>
          <Sfx name="pop" atFrame={confira} />
          <Chip em={em(49.04, C8)} x={110} y={760} size={62} cor={BRANCO} txt={MAGENTA} rot={2}>corte só vídeo seu</Chip>
          <Sfx name="pop" atFrame={em(49.04, C8)} />
          <Chip em={em(48.15, C8)} x={190} y={950} size={58} cor={AMARELO} txt={MAGENTA} rot={-2}>antes de postar</Chip>
        </>
      ) : null}
      {frame >= nt ? (
        <>
          <Texto em={nt} y={420} size={90} fundo={PLAY} color={BRANCO} rot={-3} style={{ whiteSpace: "nowrap", color: BRANCO }}>NÃO TESTEI</Texto>
          <Sfx name="error" atFrame={nt} />
          <Pilula em={nt + 10} y={700} size={64} cor={BRANCO}>o link do YouTube</Pilula>
          <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center", opacity: interpolate(frame, [nt + 20, nt + 28], [0, 1], clamp) }}><Play size={260} /></div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C9 52,27 s: Hora de morphar!, salva o vídeo, pergunta
const Cena9 = () => {
  const frame = useCurrentFrame();
  const salva = em(53.31, C9), qual = em(55.42, C9);
  return (
    <AbsoluteFill>
      <Clipe src="comemora.mp4" em={0} x={140} y={300} w={800} h={560} de={20} />
      <Sfx name="coin" atFrame={0} />
      <Texto em={em(52.46, C9)} y={920} size={86} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>HORA DE MORPHAR!</Texto>
      <Sfx name="ding" atFrame={em(52.46, C9)} />
      <Flash em={em(52.46, C9)} forca={0.4} />
      {frame >= salva ? (
        <>
          <Carimbo em={salva} y={1130} size={84} rot={3} cor={PLAY}>SALVA O VÍDEO</Carimbo>
          <Sfx name="pop" atFrame={salva} />
        </>
      ) : null}
      {frame >= qual ? (
        <>
          <Chip em={qual} x={90} y={1260} size={42} cor={BRANCO} txt={MAGENTA} rot={-2}>qual vídeo seu você cortaria primeiro?</Chip>
          <Sfx name="pop" atFrame={qual} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const CENAS = [[0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7], [C8, Cena8], [C9, Cena9]];

export const ShortClipsmithDeGraca = ({ words = [] }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <FundoAY>
        {CENAS.map(([ini, C], i) => {
          const from = F(ini);
          const ate = i + 1 < CENAS.length ? F(CENAS[i + 1][0]) : durationInFrames;
          return (
            <Sequence key={i} from={from} durationInFrames={ate - from}>
              {i === 0 ? <C /> : <CenaInterna><AbsoluteFill style={{ transform: "translateY(90px)" }}><C /></AbsoluteFill></CenaInterna>}
            </Sequence>
          );
        })}
        <Sequence from={F(7)} durationInFrames={durationInFrames - F(7)}>
          <Logo largura={170} coracao={false} style={{ position: "absolute", left: 455, top: 60 }} />
        </Sequence>
        <LegendaCurta palavras={words} y={1500} />
      </FundoAY>
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSICA)} loop volume={MUSIC_VOLUME} />
    </AbsoluteFill>
  );
};

// Capa (still 1080x1920, zona segura y 285–1635): dois clipes verticais reais + "R$ 0".
export const CapaClipsmithDeGraca = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    <div style={{ position: "absolute", left: 70, top: 640, width: 440, transform: "rotate(-6deg)", borderRadius: 34, overflow: "hidden", border: `10px solid ${AMARELO}`, boxSizing: "border-box", boxShadow: `0 20px 50px ${ESCURO}cc` }}><Img src={f("prints/clip_01.jpg")} style={{ width: "100%", display: "block" }} /></div>
    <div style={{ position: "absolute", left: 560, top: 700, width: 440, transform: "rotate(6deg)", borderRadius: 34, overflow: "hidden", border: `10px solid ${BRANCO}`, boxSizing: "border-box", boxShadow: `0 20px 50px ${ESCURO}cc` }}><Img src={f("prints/clip_02.jpg")} style={{ width: "100%", display: "block" }} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center", transform: "rotate(-3deg)" }}>
      <div style={{ ...FONT, fontSize: 250, color: MAGENTA, background: AMARELO, padding: "0 60px", borderRadius: 70, boxShadow: `0 16px 0 ${ESCURO}`, border: `8px solid ${BRANCO}`, whiteSpace: "nowrap" }}>R$ 0</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1440, display: "flex", justifyContent: "center", transform: "rotate(2deg)" }}>
      <div style={{ ...FONT, fontSize: 90, color: BRANCO, background: PLAY, padding: "0 46px", borderRadius: 50, border: `8px solid ${BRANCO}`, whiteSpace: "nowrap" }}>OFFLINE</div>
    </div>
  </FundoAY>
);
