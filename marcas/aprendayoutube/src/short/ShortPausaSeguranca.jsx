// Short "Canal travou 24 h? É proteção" (Aprenda YouTube, 01/12/2026 10:00). Estrutura: linha do tempo (o relógio de 24 h
// do começo ao fim da pausa) com bifurcação no fim (conta segura x invasão confirmada).
// Fatos: support.google.com/youtube/answer/17366810 (pausa temporária de recursos durante análise de segurança; canal
// fica no ar e vídeos públicos, mas alguns recentes podem virar privados; ninguém pode enviar/atualizar vídeos e Shorts,
// mudar de Privado para Não listado/Público, iniciar live, criar playlists ou adicionar vídeos, enviar miniaturas
// personalizadas; análise geralmente em até 24 horas; conta segura: limites removidos na hora; invasão confirmada:
// limites continuam e chega e-mail com instruções para proteger a Conta do Google, limpar mudanças e falar com o suporte;
// "medida proativa"; confira o e-mail do dono do canal e sem ação imediata na versão en). Só peças da identidade do canal.
// Sem mascote, print, IA, personagem ou crédito na tela.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, Forma, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const PSG_FPS = 30;
const FPS = PSG_FPS;
const TAIL = 0.9;
const SLUG = "yt-short-2026-12-01-1000-canal-pausa-seguranca";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/Code_and_Coffe.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const VERDE = colors.verde;
const CINZA = "#B9A3B0";

export const calculatePausaSegurancaMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  const end = words[words.length - 1].end;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças ----------
const mola = (frame, q, cfg = { damping: 11, mass: 0.6 }) => (frame < q ? 0 : spring({ frame: frame - q, fps: FPS, config: cfg }));
const em = (t, ini) => F(t) - F(ini);

const Carimbo = ({ em: q, children, cor = PLAY, y = 900, size = 120, rot = -8, txt = BRANCO }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = interpolate(frame - q, [0, 6], [2.2, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "10px 46px", borderRadius: 30, border: `8px solid ${BRANCO}`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

const Flash = ({ em: q, cor = AMARELO, forca = 0.55 }) => {
  const frame = useCurrentFrame();
  if (frame < q || frame > q + 8) return null;
  return <AbsoluteFill style={{ background: cor, opacity: interpolate(frame, [q, q + 6], [forca, 0], clamp) }} />;
};

const PlayDispara = ({ em: q, x = 445, de = 1500 }) => {
  const frame = useCurrentFrame();
  const t = frame - q;
  if (t < 0 || t > 40) return null;
  const y = interpolate(t, [0, 40], [de, -300], { easing: (v) => v * v });
  return <Play size={190} style={{ position: "absolute", left: x, top: y, transform: `rotate(${t * 9}deg)` }} />;
};

const Treme = ({ em: q, forca = 12, children, style = {} }) => {
  const frame = useCurrentFrame();
  const dx = frame >= q ? Math.sin(frame * 2.3) * interpolate(frame, [q, q + 20], [forca, 3], clamp) : 0;
  return <div style={{ transform: `translateX(${dx}px) rotate(${dx / 4}deg)`, ...style }}>{children}</div>;
};

const Pilula = ({ children, cor = AMARELO, txt = MAGENTA, em: q = 0, y = 300, size = 60 }) => {
  const frame = useCurrentFrame();
  const s = mola(frame, q, { damping: 10 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "12px 44px", borderRadius: 60, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

// ---------- ícones (todos desenhados aqui, nada de print) ----------
const Cadeado = ({ size = 120, cor = MAGENTA, aberto = false, style = {} }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 40 48" style={style}>
    <path d={aberto ? "M11 20 V10 a9 9 0 0 1 18 0 V13" : "M11 21 V14 a9 9 0 0 1 18 0 V21"} stroke={cor} strokeWidth="5" fill="none" strokeLinecap="round" transform={aberto ? "translate(6 -6) rotate(24 29 13)" : ""} />
    <rect x="5" y="21" width="30" height="24" rx="6" fill={cor} />
    <circle cx="20" cy="31" r="3.4" fill={BRANCO} />
    <rect x="18.4" y="32" width="3.2" height="7" rx="1.6" fill={BRANCO} />
  </svg>
);

const Escudo = ({ size = 260, cor = AMARELO, check = MAGENTA, style = {} }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 40 46" style={style}>
    <path d="M20 2 L36 8 V22 C36 33 29 40 20 44 C11 40 4 33 4 22 V8 Z" fill={cor} stroke={BRANCO} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M12 23 L18 29 L29 16" stroke={check} strokeWidth="4.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Relogio = ({ size = 360, graus = 0, ponteiro = MAGENTA, style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <circle cx="50" cy="50" r="46" fill={BRANCO} stroke={AMARELO} strokeWidth="6" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x="48.6" y="9" width="2.8" height="6" rx="1.4" fill={MAGENTA} transform={`rotate(${i * 30} 50 50)`} />)}
    <rect x="48" y="20" width="4.4" height="32" rx="2.2" fill={ponteiro} transform={`rotate(${graus} 50 50)`} />
    <rect x="49" y="30" width="3" height="22" rx="1.5" fill={PLAY} transform={`rotate(${graus / 12} 50 50)`} />
    <circle cx="50" cy="50" r="5" fill={AMARELO} />
  </svg>
);

const Envelope = ({ size = 360, aberto = false }) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 60 46">
    <rect x="3" y="12" width="54" height="31" rx="5" fill={BRANCO} stroke={AMARELO} strokeWidth="2.4" />
    <path d={aberto ? "M3 14 L30 3 L57 14" : "M4 14 L30 31 L56 14"} fill={aberto ? AMARELO : "none"} stroke={MAGENTA} strokeWidth="2.6" strokeLinejoin="round" />
  </svg>
);

const Ic = {
  upload: () => <svg width={120} height={120} viewBox="0 0 40 40"><rect x="5" y="26" width="30" height="8" rx="3" fill={MAGENTA} /><path d="M20 4 L31 16 H24 V26 H16 V16 H9 Z" fill={MAGENTA} /></svg>,
  live: () => <svg width={120} height={120} viewBox="0 0 40 40"><circle cx="20" cy="20" r="5" fill={PLAY} /><path d="M11 11 A12 12 0 0 0 11 29 M29 11 A12 12 0 0 1 29 29" stroke={MAGENTA} strokeWidth="3.4" fill="none" strokeLinecap="round" /><path d="M5 6 A19 19 0 0 0 5 34 M35 6 A19 19 0 0 1 35 34" stroke={MAGENTA} strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>,
  playlist: () => <svg width={120} height={120} viewBox="0 0 40 40"><rect x="3" y="7" width="22" height="4.4" rx="2" fill={MAGENTA} /><rect x="3" y="16" width="22" height="4.4" rx="2" fill={MAGENTA} /><rect x="3" y="25" width="14" height="4.4" rx="2" fill={MAGENTA} /><path d="M26 18 L37 25 L26 32 Z" fill={PLAY} /></svg>,
  miniatura: () => <svg width={120} height={120} viewBox="0 0 40 40"><rect x="3" y="7" width="34" height="26" rx="5" fill={MAGENTA} /><circle cx="13" cy="16" r="4" fill={AMARELO} /><path d="M5 31 L16 21 L23 27 L29 20 L36 29 V31 Z" fill={BRANCO} /></svg>,
  privado: ({ pub }) => <svg width={150} height={120} viewBox="0 0 50 40"><rect x="3" y="12" width="44" height="18" rx="9" fill={pub ? VERDE : CINZA} /><circle cx={pub ? 38 : 12} cy="21" r="7" fill={BRANCO} /></svg>,
};

// Cartão "recurso pausado": entra pela lateral, cadeado bate em cima e o cartão apaga.
const Recurso = ({ x, y, em: q, lockEm, icone, children, w = 450, h = 290 }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.6 });
  const travado = frame >= lockEm;
  const k = mola(frame, lockEm, { damping: 7, mass: 0.5 });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 40, background: BRANCO, boxShadow: `0 16px 40px ${ESCURO}aa`, transform: `scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * -8}deg)`, opacity: Math.min(1, s * 1.4) * (travado ? 0.9 : 1), border: travado ? `10px solid ${PLAY}` : "10px solid transparent", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
      <Sfx name="pop" atFrame={q} />
      <div style={{ opacity: travado ? 0.45 : 1 }}>{icone}</div>
      <div style={{ ...FONT, fontSize: 46, color: travado ? CINZA : MAGENTA, opacity: travado ? 0.8 : 1 }}>{children}</div>
      {travado ? (
        <div style={{ position: "absolute", right: -22, top: -34, transform: `scale(${0.2 + 0.8 * k}) rotate(${(1 - k) * 30}deg)`, background: PLAY, borderRadius: 40, padding: "14px 22px", border: `7px solid ${BRANCO}` }}>
          <Cadeado size={74} cor={BRANCO} />
        </div>
      ) : null}
    </div>
  );
};

const Porta = ({ x, y, em: q, cor, rotulo, rot = 0 }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 8, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 360, transform: `scale(${s}) rotate(${rot * s}deg)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Sfx name="ding" atFrame={q} />
      <svg width={300} height={440} viewBox="0 0 60 88" style={{ filter: `drop-shadow(0 14px 0 ${ESCURO})` }}>
        <path d="M5 86 V28 A25 25 0 0 1 55 28 V86 Z" fill={cor} stroke={BRANCO} strokeWidth="3" />
        <circle cx="45" cy="55" r="3.6" fill={BRANCO} />
        <text x="30" y="52" textAnchor="middle" fontSize="26" fontWeight="800" fill={BRANCO} fontFamily="sans-serif">?</text>
      </svg>
      <div style={{ ...FONT, fontSize: 54, color: BRANCO, textShadow: `0 5px 0 ${ESCURO}` }}>{rotulo}</div>
    </div>
  );
};

// ---------- cenas ----------
// C1 0 s: "Seu canal travou por 24 horas?! Calma! É proteção... e o relógio tem DUAS saídas!"
// (24 1,28; Calma 2,72; proteção 3,68; relógio 4,92; DUAS 5,6; saídas 6,0)
const Cena1 = () => {
  const frame = useCurrentFrame();
  const h24 = em(1.28, 0);
  const calma = em(2.72, 0);
  const prot = em(3.52, 0);
  const duas = em(5.6, 0);
  const portas = em(4.92, 0);
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 8], [1.15, 1], clamp)})` }}>
      <Sfx name="whoosh" atFrame={0} />
      <Sfx name="error" atFrame={0} />
      {frame < portas ? (
        <Treme em={0} forca={16} style={{ position: "absolute", left: 70, right: 70, top: 980 }}>
          <div style={{ borderRadius: 50, background: BRANCO, overflow: "hidden", boxShadow: `0 24px 60px ${ESCURO}aa`, border: frame >= prot ? `12px solid ${AMARELO}` : "12px solid transparent" }}>
            <div style={{ ...FONT, fontSize: 50, color: BRANCO, background: PLAY, padding: "20px 30px", textAlign: "left" }}>⚠ canal em revisão de segurança</div>
            <div style={{ padding: "36px 34px", display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ ...FONT, fontSize: 78, color: CINZA, background: `${MAGENTA}14`, borderRadius: 30, padding: "24px 40px", flex: 1, position: "relative" }}>
                Enviar vídeo
                <div style={{ position: "absolute", right: -20, top: -34, transform: `rotate(${frame % 12 < 6 ? 8 : -8}deg)` }}><Cadeado size={110} cor={PLAY} /></div>
              </div>
            </div>
          </div>
        </Treme>
      ) : null}
      {frame < calma ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 270, display: "flex", justifyContent: "center", transform: `rotate(${Math.sin(frame / 3) * 3}deg)` }}>
          <Relogio size={440} graus={frame * 22} />
        </div>
      ) : null}
      <Texto em={h24} saiEm={calma - 2} y={690} size={200} fundo={AMARELO} rot={-4}>24 h</Texto>
      <Sfx name="pop" atFrame={h24} />
      <PlayDispara em={0} x={800} />
      <Texto em={calma} saiEm={prot - 2} y={420} size={210} fundo={PLAY} rot={3}>CALMA!</Texto>
      <Sfx name="riser" atFrame={calma} />
      <Flash em={calma} cor={PLAY} forca={0.4} />
      {frame >= prot && frame < portas ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, prot, { damping: 8, mass: 0.6 })})` }}>
          <Escudo size={420} />
        </div>
      ) : null}
      <Sfx name="ding" atFrame={prot} />
      <Flash em={prot} />
      <Texto em={prot + 8} saiEm={portas - 2} y={800} size={130} fundo={AMARELO} rot={-3}>É PROTEÇÃO</Texto>
      {frame >= portas ? (
        <>
          <Porta x={110} y={560} em={portas} cor={PLAY} rotulo="saída A" rot={-4} />
          <Porta x={610} y={560} em={duas} cor={MAGENTA} rotulo="saída B" rot={4} />
          <Texto em={duas} y={330} size={130} fundo={AMARELO} rot={-3}>DUAS saídas!</Texto>
          <Flash em={duas} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C2 7,04 s: "Detectou atividade não autorizada? O YouTube pausa recursos do canal!"
// (atividade 7,56; não 8,16; autorizada 8,44; YouTube 9,52; pausa 10,0; recursos 10,4; canal 11,08)
const C2 = 7.04;
const Cena2 = () => {
  const frame = useCurrentFrame();
  const ativ = em(7.56, C2);
  const nao = em(8.16, C2);
  const aut = em(8.44, C2);
  const pausa = em(10.0, C2);
  const rec = em(10.4, C2);
  const canal = em(11.08, C2);
  const lx = interpolate(frame, [0, 20, 40, 60, 80], [100, 760, 200, 700, 500], clamp);
  const ly = interpolate(frame, [0, 20, 40, 60, 80], [640, 760, 880, 940, 780], clamp);
  return (
    <AbsoluteFill>
      {frame < pausa - 4 ? (
        <>
          <div style={{ position: "absolute", left: 110, right: 110, top: 520, borderRadius: 44, background: BRANCO, padding: "26px 34px", boxShadow: `0 24px 60px ${ESCURO}aa`, transform: `scale(${mola(frame, 0, { damping: 12 })})` }}>
            <div style={{ ...FONT, fontSize: 40, color: CINZA, textAlign: "left" }}>acessos ao canal</div>
            {[0, 1, 2].map((i) => {
              const suspeito = i === 1;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 22, padding: "14px 18px", borderRadius: 26, background: suspeito && frame >= nao ? `${PLAY}22` : `${MAGENTA}10`, border: suspeito && frame >= nao ? `5px solid ${PLAY}` : "5px solid transparent" }}>
                  <div style={{ width: 78, height: 78, borderRadius: 39, background: suspeito && frame >= nao ? PLAY : AMARELO, display: "flex", alignItems: "center", justifyContent: "center", ...FONT, fontSize: 50, color: BRANCO }}>{suspeito && frame >= nao ? "?" : ""}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ height: 24, borderRadius: 12, background: `${MAGENTA}33`, width: "70%" }} />
                    <div style={{ height: 20, borderRadius: 10, background: `${MAGENTA}1c`, width: "46%", marginTop: 12 }} />
                  </div>
                </div>
              );
            })}
          </div>
          <svg width={200} height={200} viewBox="0 0 40 40" style={{ position: "absolute", left: lx, top: ly, filter: `drop-shadow(0 8px 0 ${ESCURO})` }}>
            <circle cx="16" cy="16" r="10" fill={`${AMARELO}55`} stroke={AMARELO} strokeWidth="4" />
            <path d="M24 24 L36 36" stroke={AMARELO} strokeWidth="5" strokeLinecap="round" />
          </svg>
          <Texto em={ativ} saiEm={aut - 2} y={290} size={96} fundo={AMARELO} rot={-3}>atividade...</Texto>
          <Sfx name="pop" atFrame={ativ} />
          <Carimbo em={aut} y={290} size={92} rot={-5}>NÃO AUTORIZADA?</Carimbo>
          <Sfx name="error" atFrame={aut} />
          <Flash em={aut} cor={PLAY} forca={0.4} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, pausa - 4, { damping: 7, mass: 0.5 })})` }}>
            <div style={{ width: 430, height: 430, borderRadius: 215, background: BRANCO, border: `18px solid ${AMARELO}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 40, boxShadow: `0 24px 60px ${ESCURO}aa` }}>
              <div style={{ width: 60, height: 190, borderRadius: 14, background: MAGENTA }} />
              <div style={{ width: 60, height: 190, borderRadius: 14, background: MAGENTA }} />
            </div>
          </div>
          <Sfx name="whoosh" atFrame={pausa - 4} />
          <Texto em={pausa} y={880} size={140} fundo={PLAY} rot={-3}>PAUSA</Texto>
          <Sfx name="error" atFrame={pausa} />
          <Flash em={pausa} />
          {frame >= rec ? (
            <div style={{ position: "absolute", left: 70, right: 70, top: 1090, display: "flex", justifyContent: "space-between" }}>
              {[Ic.upload(), Ic.live(), Ic.playlist(), Ic.miniatura()].map((ic, i) => {
                const q = rec + i * 5;
                return frame >= q ? (
                  <div key={i} style={{ width: 200, height: 200, borderRadius: 36, background: BRANCO, display: "flex", alignItems: "center", justifyContent: "center", opacity: frame >= canal ? 0.45 : 1, transform: `scale(${mola(frame, q, { damping: 8, mass: 0.5 })}) scale(0.8)` }}>{ic}</div>
                ) : <div key={i} style={{ width: 200 }} />;
              })}
            </div>
          ) : null}
          <Sfx name="pop" atFrame={rec} />
          {frame >= canal ? <div style={{ position: "absolute", left: 0, right: 0, top: 1070, display: "flex", justifyContent: "center" }}><div style={{ transform: `scale(${mola(frame, canal, { damping: 8 })})` }}><Cadeado size={150} cor={PLAY} /></div></div> : null}
          <Sfx name="error" atFrame={canal} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C3 11,76 s: "Ninguém sobe nem atualiza vídeo ou Short, faz live, cria playlist, troca miniatura ou torna privado em
// público! Nem VOCÊ, o dono! Canal selado, igual vilão de anime!"
// (sobe 12,2; Short 13,84; live 14,72; playlist 15,44; miniatura 16,48; privado 17,68; público 18,24; VOCÊ 19,2; selado 21,12)
const C3 = 11.76;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const você = em(19.04, C3);
  const selo = em(20.8, C3);
  const anime = em(22.0, C3);
  const toggle = frame >= em(18.24, C3);
  const x1 = 70;
  const x2 = 560;
  const tape = interpolate(frame, [selo, selo + 10], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={250} size={54}>o que trava</Pilula>
      <Recurso x={x1} y={380} em={em(12.2, C3)} lockEm={em(13.84, C3)} icone={Ic.upload()}>vídeo e Short</Recurso>
      <Recurso x={x2} y={380} em={em(14.6, C3)} lockEm={em(15.0, C3)} icone={Ic.live()}>live</Recurso>
      <Recurso x={x1} y={700} em={em(15.4, C3)} lockEm={em(15.9, C3)} icone={Ic.playlist()}>playlist</Recurso>
      <Recurso x={x2} y={700} em={em(16.44, C3)} lockEm={em(17.0, C3)} icone={Ic.miniatura()}>miniatura</Recurso>
      <Recurso x={x1} y={1020} em={em(17.64, C3)} lockEm={em(18.5, C3)} icone={Ic.privado({ pub: toggle })}>{toggle ? "público" : "privado"}</Recurso>
      {frame >= você ? (
        <div style={{ position: "absolute", left: x2, top: 1020, width: 450, height: 290, borderRadius: 40, background: AMARELO, boxShadow: `0 16px 40px ${ESCURO}aa`, transform: `scale(${mola(frame, você, { damping: 7, mass: 0.5 })}) rotate(${Math.sin(frame / 2) * 2}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, border: `10px solid ${PLAY}`, boxSizing: "border-box" }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: MAGENTA, position: "relative" }}>
            <div style={{ position: "absolute", left: 30, top: 20, width: 60, height: 60, borderRadius: 30, background: AMARELO }} />
            <div style={{ position: "absolute", left: 18, top: 78, width: 84, height: 40, borderRadius: "40px 40px 0 0", background: AMARELO }} />
          </div>
          <div style={{ ...FONT, fontSize: 54, color: MAGENTA }}>VOCÊ, o dono</div>
          <div style={{ position: "absolute", right: -22, top: -34, background: PLAY, borderRadius: 40, padding: "14px 22px", border: `7px solid ${BRANCO}` }}><Cadeado size={74} cor={BRANCO} /></div>
        </div>
      ) : null}
      <Sfx name="error" atFrame={você} />
      <Flash em={você} cor={PLAY} forca={0.4} />
      <Sfx name="pop" atFrame={em(12.2, C3)} />
      {frame >= selo ? (
        <div style={{ position: "absolute", left: -200, top: 760, width: 1480, height: 150, background: AMARELO, transform: `rotate(-14deg) translateX(${(1 - tape) * -1500}px)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 14px 0 ${ESCURO}`, borderTop: `14px dashed ${MAGENTA}`, borderBottom: `14px dashed ${MAGENTA}`, boxSizing: "border-box" }}>
          <div style={{ ...FONT, fontSize: 100, color: MAGENTA, whiteSpace: "nowrap", letterSpacing: 6 }}>CANAL SELADO · CANAL SELADO</div>
        </div>
      ) : null}
      <Sfx name="whoosh" atFrame={selo} />
      <Sfx name="coin" atFrame={selo + 8} />
      <Texto em={anime} y={1350} size={70} fundo={PLAY} rot={2} color={BRANCO} style={{ whiteSpace: "nowrap" }}>igual vilão de anime</Texto>
    </AbsoluteFill>
  );
};

// C4 23,36 s: "O canal fica no ar, com vídeos públicos. Mas alguns recentes podem virar privados!"
// (canal 23,52; ar 24,16; públicos 24,88; Mas 25,68; recentes 26,4; privados 27,52)
const C4 = 23.36;
const Cena4 = () => {
  const frame = useCurrentFrame();
  const ar = em(24.0, C4);
  const mas = em(25.68, C4);
  const rec = em(26.4, C4);
  const priv = em(27.52, C4);
  const thumbs = [
    { x: 70, y: 470, recente: true }, { x: 560, y: 470, recente: true },
    { x: 70, y: 770 }, { x: 560, y: 770 },
    { x: 70, y: 1070 }, { x: 560, y: 1070 },
  ];
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} cor={VERDE} txt={ESCURO} size={64}>● canal no ar</Pilula>
      {thumbs.map((t, i) => {
        const q = 3 + i * 3;
        const s = mola(frame, q, { damping: 11 });
        const vira = t.recente && frame >= priv;
        const mira = t.recente && frame >= rec && frame < priv;
        return (
          <div key={i} style={{ position: "absolute", left: t.x, top: t.y, width: 450, height: 250, borderRadius: 36, background: vira ? "#6c4a5e" : BRANCO, border: mira ? `10px solid ${AMARELO}` : "10px solid transparent", boxSizing: "border-box", boxShadow: `0 16px 40px ${ESCURO}aa`, transform: `scale(${s}) rotate(${mira ? Math.sin(frame * 2) * 2 : 0}deg)`, display: "flex", alignItems: "center", justifyContent: "center", opacity: vira ? 0.8 : 1 }}>
            <svg width={130} height={130} viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill={vira ? CINZA : PLAY} /><path d="M15 11 L29 20 L15 29 Z" fill={BRANCO} /></svg>
            {frame >= ar ? <div style={{ position: "absolute", left: 16, top: 14, width: 24, height: 24, borderRadius: 12, background: vira ? CINZA : VERDE }} /> : null}
            {t.recente && frame >= rec && !vira ? <div style={{ ...FONT, position: "absolute", right: 14, top: 12, fontSize: 36, color: MAGENTA, background: AMARELO, borderRadius: 18, padding: "2px 16px" }}>recente</div> : null}
            {vira ? <div style={{ position: "absolute", right: -16, top: -26, background: PLAY, borderRadius: 30, padding: "10px 16px", border: `6px solid ${BRANCO}` }}><Cadeado size={56} cor={BRANCO} /></div> : null}
            {vira ? <div style={{ ...FONT, position: "absolute", bottom: 12, fontSize: 40, color: BRANCO }}>privado</div> : null}
          </div>
        );
      })}
      <Sfx name="pop" atFrame={ar} />
      <Texto em={mas} y={1400} size={92} fundo={AMARELO} rot={-3}>MAS...</Texto>
      <Sfx name="riser" atFrame={mas} />
      <Flash em={mas} cor={PLAY} forca={0.35} />
      <Sfx name="error" atFrame={priv} />
      <Flash em={priv} cor={PLAY} forca={0.35} />
    </AbsoluteFill>
  );
};

// C5 28,56 s: "O relógio? Geralmente até 24 horas! Sem ação imediata... só olhe o e-mail do dono do canal."
// (relógio 28,64; Geralmente 29,44; 24 30,32; horas 30,96; Sem 31,68; ação 31,96; só 33,0; e-mail 33,48; dono 33,92)
const C5 = 28.56;
const Cena5 = () => {
  const frame = useCurrentFrame();
  const ger = em(29.44, C5);
  const fim = em(31.2, C5);
  const sem = em(31.68, C5);
  const mail = em(33.0, C5);
  const dono = em(33.92, C5);
  const horas = Math.round(interpolate(frame, [ger, fim], [0, 24], clamp));
  const graus = interpolate(frame, [0, ger, fim], [0, 40, 340], clamp);
  return (
    <AbsoluteFill>
      {frame < mail ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 0, { damping: 9 })}) rotate(${Math.sin(frame / 4) * 2}deg)` }}>
            <Relogio size={470} graus={graus} />
          </div>
          <Pilula em={ger} y={820} size={64}>geralmente</Pilula>
          <Sfx name="pop" atFrame={ger} />
          {frame >= ger ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, ger, { damping: 8 })})` }}>
              <div style={{ ...FONT, fontSize: 200, color: MAGENTA, background: AMARELO, borderRadius: 50, padding: "6px 50px" }}>{horas} h</div>
            </div>
          ) : null}
          <Sfx name="ding" atFrame={fim} />
          {frame >= sem ? (
            <div style={{ position: "absolute", left: 100, right: 100, top: 1230, borderRadius: 40, background: BRANCO, padding: "18px 30px", display: "flex", alignItems: "center", justifyContent: "space-between", transform: `scale(${mola(frame, sem, { damping: 9 })})`, boxShadow: `0 20px 50px ${ESCURO}aa` }}>
              <div style={{ ...FONT, fontSize: 48, color: MAGENTA, textAlign: "left" }}>ação imediata</div>
              <div style={{ ...FONT, fontSize: 110, color: PLAY }}>0</div>
            </div>
          ) : null}
          <Sfx name="pop" atFrame={sem} />
          <Flash em={sem} forca={0.35} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center", transform: `translateY(${(1 - mola(frame, mail, { damping: 10 })) * 700}px) rotate(${Math.sin(frame / 3) * 3}deg)` }}>
            <div style={{ position: "relative" }}>
              <Envelope size={620} aberto={frame >= dono} />
              <div style={{ ...FONT, position: "absolute", right: -30, top: -50, fontSize: 70, color: BRANCO, background: PLAY, borderRadius: 50, padding: "4px 30px", border: `7px solid ${BRANCO}`, transform: `scale(${1 + Math.sin(frame / 3) * 0.08})` }}>1</div>
            </div>
          </div>
          <Sfx name="whoosh" atFrame={mail} />
          <Sfx name="ding" atFrame={mail + 6} />
          <Flash em={mail} />
          <Texto em={dono} y={1010} size={78} fundo={AMARELO} rot={-3}>e-mail do dono</Texto>
          <Sfx name="pop" atFrame={dono} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C6 34,96 s: "Conta segura? Os limites caem NA HORA!" (segura 35,2; limites 36,24; caem 36,64; NA 36,96; HORA 37,12)
const C6 = 34.96;
const Cena6 = () => {
  const frame = useCurrentFrame();
  const seg = em(35.2, C6);
  const lim = em(36.24, C6);
  const caem = em(36.64, C6);
  const hora = em(36.96, C6);
  const queda = Math.max(0, frame - caem);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} cor={VERDE} txt={ESCURO} size={64}>conta segura</Pilula>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 2, { damping: 8, mass: 0.6 })})` }}>
        <Escudo size={400} cor={VERDE} check={BRANCO} />
      </div>
      <Sfx name="ding" atFrame={seg} />
      <Flash em={seg} cor={VERDE} forca={0.3} />
      {frame >= lim ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", transform: `rotate(${frame < caem ? Math.sin(frame * 2) * 6 : 0}deg)` }}>
          <Cadeado size={220} cor={PLAY} aberto={frame >= caem} />
        </div>
      ) : null}
      {frame >= caem ? [0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: "absolute", left: 220 + i * 150, top: 1010 + queda * queda * 1.2 * (0.6 + (i % 3) * 0.3), width: 70, height: 26, borderRadius: 13, background: AMARELO, transform: `rotate(${queda * (i % 2 ? 9 : -9)}deg)`, opacity: interpolate(queda, [0, 24], [1, 0], clamp) }} />
      )) : null}
      <Sfx name="coin" atFrame={caem} />
      <Texto em={hora} y={1190} size={150} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>NA HORA!</Texto>
      <Flash em={hora} />
      <PlayDispara em={hora} x={820} />
    </AbsoluteFill>
  );
};

// C7 37,84 s: "Invasão confirmada? Os limites ficam, e chega um e-mail: proteja a conta do Google, limpe o que mexeram e
// chame o suporte." (confirmada 38,36; limites 39,12; ficam 39,76; e-mail 40,68; proteja 41,48; limpe 43,08; chame 44,16)
const C7 = 37.84;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const conf = em(38.36, C7);
  const ficam = em(39.76, C7);
  const mail = em(40.68, C7);
  const p1 = em(41.48, C7);
  const p2 = em(43.08, C7);
  const p3 = em(44.16, C7);
  const passos = [["proteger a Conta do Google", p1], ["limpar o que mexeram", p2], ["chamar o suporte", p3]];
  return (
    <AbsoluteFill>
      {frame < mail ? (
        <>
          <Treme em={conf} forca={18} style={{ position: "absolute", left: 120, right: 120, top: 400 }}>
            <div style={{ borderRadius: 44, background: PLAY, padding: "38px 30px", border: `10px solid ${BRANCO}`, boxShadow: `0 24px 60px ${ESCURO}aa`, transform: `scale(${mola(frame, 0, { damping: 9 })})` }}>
              <div style={{ ...FONT, fontSize: 64, color: BRANCO }}>⚠ invasão</div>
              <div style={{ ...FONT, fontSize: 96, color: BRANCO }}>confirmada?</div>
            </div>
          </Treme>
          <Sfx name="error" atFrame={0} />
          <Carimbo em={conf} y={880} size={86} rot={-6}>CONFIRMOU</Carimbo>
          <Sfx name="riser" atFrame={conf} />
          <Flash em={conf} cor={PLAY} forca={0.4} />
          {frame >= em(39.12, C7) ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, em(39.12, C7), { damping: 8 })})` }}>
              <Cadeado size={200} cor={AMARELO} />
            </div>
          ) : null}
          <Texto em={ficam} y={1380} size={76} fundo={AMARELO} rot={-3}>os limites FICAM</Texto>
          <Sfx name="pop" atFrame={ficam} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 280, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, mail, { damping: 8 })})` }}>
            <Envelope size={330} aberto />
          </div>
          <Sfx name="whoosh" atFrame={mail} />
          <Flash em={mail} />
          <div style={{ position: "absolute", left: 80, right: 80, top: 640, borderRadius: 44, background: BRANCO, padding: "26px 34px", boxShadow: `0 24px 60px ${ESCURO}aa` }}>
            <div style={{ ...FONT, fontSize: 40, color: CINZA, textAlign: "left", marginBottom: 8 }}>o e-mail traz o passo a passo</div>
            {passos.map(([t, q], i) => frame >= q - 6 ? (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 18, padding: "18px 20px", borderRadius: 28, background: `${MAGENTA}10`, transform: `translateX(${(1 - mola(frame, q - 6, { damping: 12 })) * 900}px)` }}>
                <div style={{ width: 70, height: 70, borderRadius: 20, border: `7px solid ${MAGENTA}`, background: frame >= q + 14 ? VERDE : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {frame >= q + 14 ? <svg width={46} height={46} viewBox="0 0 40 40"><path d="M7 21 L16 30 L33 10" stroke={BRANCO} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
                </div>
                <div style={{ ...FONT, fontSize: 52, color: MAGENTA, textAlign: "left" }}>{t}</div>
                <Sfx name="pop" atFrame={q - 6} />
                <Sfx name="ding" atFrame={q + 14} />
              </div>
            ) : null)}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// C8 45,36 s: "Travou? Respira! É medida proativa pra proteger seu canal." (Travou 45,36; Respira 46,16; medida 47,36;
// proativa 47,68; proteger 48,48; canal 49,2)
const C8 = 45.36;
const Cena8 = () => {
  const frame = useCurrentFrame();
  const resp = em(46.16, C8);
  const proa = em(47.36, C8);
  const prot = em(48.48, C8);
  const fase = frame >= resp && frame < proa ? Math.sin((frame - resp) / 7) : 0;
  return (
    <AbsoluteFill>
      {frame < proa ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 480, display: "flex", justifyContent: "center", transform: `scale(${1 + fase * 0.16})` }}>
            {frame >= resp ? [0, 1].map((i) => <div key={i} style={{ position: "absolute", top: 40 - i * 60 - fase * 40, width: 340 + i * 120 + fase * 70, height: 340 + i * 120 + fase * 70, borderRadius: "50%", border: `8px solid ${AMARELO}`, opacity: 0.6 - i * 0.25 }} />) : null}
            <Treme em={0} forca={frame < resp ? 14 : 0}><Play size={340} /></Treme>
          </div>
          <Texto em={2} saiEm={resp - 2} y={1000} size={150} fundo={PLAY} rot={-3} color={BRANCO}>TRAVOU?</Texto>
          <Sfx name="error" atFrame={0} />
          <Texto em={resp} y={1000} size={150} fundo={AMARELO} rot={3}>respira...</Texto>
          <Sfx name="ding" atFrame={resp} />
          <Flash em={resp} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative", width: 720, height: 560, transform: `scale(${mola(frame, proa, { damping: 8 })})` }}>
              <Forma largura={700} style={{ position: "absolute", left: 10, top: 90 }}><div style={{ ...FONT, fontSize: 70, color: MAGENTA }}>seu canal</div></Forma>
              {frame >= prot ? (
                <div style={{ position: "absolute", left: 160, top: -30, transform: `scale(${mola(frame, prot, { damping: 7, mass: 0.6 })})` }}><Escudo size={400} /></div>
              ) : null}
            </div>
          </div>
          <Sfx name="pop" atFrame={proa} />
          <Texto em={proa} y={1100} size={116} fundo={AMARELO} rot={-3}>medida PROATIVA</Texto>
          <Flash em={proa} />
          <Sfx name="ding" atFrame={prot} />
          <Flash em={prot} cor={VERDE} forca={0.3} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C9 49,92 s: "Manda pra quem entra em pânico com aviso do Studio!" (quem 50,32; pânico 50,92; aviso 51,44; Studio 52,08)
const C9 = 49.92;
const Cena9 = () => {
  const frame = useCurrentFrame();
  const quem = em(50.32, C9);
  const pan = em(50.92, C9);
  const aviso = em(51.44, C9);
  const voo = interpolate(frame, [4, quem + 8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 0)})` }}>
        <Logo largura={540} />
      </div>
      <svg width={170} height={140} viewBox="0 0 40 34" style={{ position: "absolute", left: interpolate(voo, [0, 1], [60, 700]), top: interpolate(voo, [0, 1], [1180, 920]) - Math.sin(voo * Math.PI) * 120, transform: `rotate(${interpolate(voo, [0, 1], [-10, -24])}deg)`, opacity: frame < quem + 12 ? 1 : 0 }}>
        <path d="M2 17 L38 2 L28 32 L20 21 Z" fill={AMARELO} stroke={BRANCO} strokeWidth="2" strokeLinejoin="round" />
      </svg>
      {frame >= quem ? (
        <div style={{ position: "absolute", left: 640, top: 840, transform: `scale(${mola(frame, quem, { damping: 8 })}) translateX(${frame >= pan ? Math.sin(frame * 2.6) * 8 : 0}px)` }}>
          <div style={{ width: 240, height: 240, borderRadius: 120, background: AMARELO, position: "relative", boxShadow: `0 16px 0 ${ESCURO}` }}>
            <div style={{ position: "absolute", left: 52, top: 80, width: frame >= pan ? 48 : 34, height: frame >= pan ? 58 : 34, borderRadius: 30, background: BRANCO, border: `6px solid ${MAGENTA}`, boxSizing: "border-box" }} />
            <div style={{ position: "absolute", right: 52, top: 80, width: frame >= pan ? 48 : 34, height: frame >= pan ? 58 : 34, borderRadius: 30, background: BRANCO, border: `6px solid ${MAGENTA}`, boxSizing: "border-box" }} />
            <div style={{ position: "absolute", left: 90, top: frame >= pan ? 160 : 168, width: 60, height: frame >= pan ? 44 : 14, borderRadius: 30, background: MAGENTA }} />
          </div>
        </div>
      ) : null}
      <Sfx name="pop" atFrame={quem} />
      {frame >= pan ? <div style={{ ...FONT, position: "absolute", left: 800, top: 780, fontSize: 90, color: PLAY, transform: `rotate(${Math.sin(frame) * 8}deg)` }}>!!!</div> : null}
      <Sfx name="error" atFrame={pan} />
      {frame >= aviso ? (
        <Treme em={aviso} forca={14} style={{ position: "absolute", left: 80, top: 1160, width: 520 }}>
          <div style={{ borderRadius: 34, background: BRANCO, padding: "18px 24px", boxShadow: `0 16px 40px ${ESCURO}aa`, transform: `scale(${mola(frame, aviso, { damping: 8 })})` }}>
            <div style={{ ...FONT, fontSize: 40, color: PLAY, textAlign: "left" }}>⚠ aviso do Studio</div>
            <div style={{ height: 18, borderRadius: 9, background: `${MAGENTA}33`, marginTop: 12 }} />
          </div>
        </Treme>
      ) : null}
      <Sfx name="ding" atFrame={aviso} />
      <Texto em={quem + 6} y={730} size={80} fundo={AMARELO} rot={-3}>manda pra quem...</Texto>
    </AbsoluteFill>
  );
};

const CENAS = [
  [0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7], [C8, Cena8], [C9, Cena9],
];

export const ShortPausaSeguranca = ({ words = [] }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <FundoAY>
        {CENAS.map(([ini, C], i) => {
          const from = F(ini);
          const ate = i + 1 < CENAS.length ? F(CENAS[i + 1][0]) : durationInFrames;
          return (
            <Sequence key={i} from={from} durationInFrames={ate - from}>
              {i === 0 ? <C /> : <CenaInterna><C /></CenaInterna>}
            </Sequence>
          );
        })}
        <Sequence from={F(5)} durationInFrames={F(C9) - F(5)}>
          <Logo largura={200} coracao={false} style={{ position: "absolute", left: 440, top: 60 }} />
        </Sequence>
        <LegendaCurta palavras={words} y={1500} />
      </FundoAY>
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSICA)} loop volume={MUSIC_VOLUME} />
    </AbsoluteFill>
  );
};

// Capa (still 1080x1920, zona segura y 285–1635): promessa do gancho com a palavra de tensão e o número.
export const CapaPausaSeguranca = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 620, display: "flex", justifyContent: "center", transform: "rotate(-6deg)" }}>
      <Cadeado size={300} cor={AMARELO} />
    </div>
    <Texto em={-30} y={1000} size={140} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>TRANCADO?!</Texto>
    <Texto em={-30} y={1240} size={84} fundo={PLAY} rot={2} color={BRANCO} style={{ whiteSpace: "nowrap" }}>relógio de 24 h</Texto>
  </FundoAY>
);
