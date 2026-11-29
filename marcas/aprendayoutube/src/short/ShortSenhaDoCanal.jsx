// Short "Senha do canal" (Aprenda YouTube, 29/11/2026 10:00). Mito vs. Realidade.
// Fatos: support.google.com/youtube/answer/9481328 (permissões são mais seguras que compartilhar a senha; Administrador
// cria, envia, publica e exclui conteúdo, gerencia permissões no Studio e não exclui o canal; Editor envia e publica,
// não exclui canal nem conteúdo publicado e não gerencia permissões; Editor (limitado) igual, sem dados de receita;
// Studio > Configurações > Permissões > Convidar, e-mail e função; convite expira em 30 dias; Remover acesso).
// Só peças da identidade do canal. Sem mascote, sem print, sem IA, sem imagem de personagem.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, Forma, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const SDC_FPS = 30;
const FPS = SDC_FPS;
const TAIL = 1.0;
const SLUG = "yt-short-2026-11-29-1000-senha-do-canal";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/Coding_at_Night.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const CINZA = "#8a7b84";

export const calculateSenhaDoCanalMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  const end = words[words.length - 1].end;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças ----------
const mola = (frame, em, cfg = { damping: 11, mass: 0.6 }) => (frame < em ? 0 : spring({ frame: frame - em, fps: FPS, config: cfg }));

const Badge = ({ n, titulo, em = 0 }) => {
  const frame = useCurrentFrame();
  const s = mola(frame, em, { damping: 12, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 300, display: "flex", alignItems: "center", gap: 28, transform: `translateX(${(1 - s) * -900}px)` }}>
      <Sfx name="pop" atFrame={em} />
      <div style={{ ...FONT, width: 130, height: 130, borderRadius: 65, background: AMARELO, color: MAGENTA, fontSize: 80, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
      <div style={{ ...FONT, fontSize: 70, color: BRANCO, textAlign: "left", textShadow: `0 6px 0 ${ESCURO}` }}>{titulo}</div>
    </div>
  );
};

const Cursor = ({ x, y, clique = false }) => (
  <svg width={70} height={84} viewBox="0 0 24 28" style={{ position: "absolute", left: x, top: y, transform: `scale(${clique ? 0.82 : 1})`, filter: `drop-shadow(0 4px 6px ${ESCURO})` }}>
    <path d="M2 2 L2 22 L7.5 17 L11 26 L14.5 24.5 L11 16 L19 16 Z" fill={BRANCO} stroke={MAGENTA} strokeWidth="1.6" />
  </svg>
);

const Carimbo = ({ em, children, cor = PLAY, y = 900, size = 120, rot = -8 }) => {
  const frame = useCurrentFrame();
  if (frame < em) return null;
  const s = interpolate(frame - em, [0, 6], [2.2, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: BRANCO, background: cor, padding: "10px 46px", borderRadius: 30, border: `8px solid ${BRANCO}` }}>{children}</div>
    </div>
  );
};

const PlayDispara = ({ em, x = 445, de = 1500 }) => {
  const frame = useCurrentFrame();
  const t = frame - em;
  if (t < 0 || t > 40) return null;
  const y = interpolate(t, [0, 40], [de, -300], { easing: (v) => v * v });
  return <Play size={190} style={{ position: "absolute", left: x, top: y, transform: `rotate(${t * 9}deg)` }} />;
};

const FormaEstoura = ({ em, y = 860, largura = 760, children }) => {
  const frame = useCurrentFrame();
  const t = frame - em;
  if (t < 0) return null;
  const s = interpolate(t, [0, 5, 12], [0.2, 1.25, 1], clamp);
  const tremor = Math.sin(t * 2.4) * interpolate(t, [0, 20], [14, 2], clamp);
  return <Forma largura={largura} style={{ position: "absolute", left: (1080 - largura) / 2 + tremor, top: y, transform: `scale(${s}) rotate(${tremor / 2}deg)` }}>{children}</Forma>;
};

const Treme = ({ em, ate = 9999, forca = 12, children, style = {} }) => {
  const frame = useCurrentFrame();
  const on = frame >= em && frame < ate;
  const dx = on ? Math.sin(frame * 2.3) * interpolate(frame, [em, em + 20], [forca, 3], clamp) : 0;
  return <div style={{ transform: `translateX(${dx}px) rotate(${dx / 4}deg)`, ...style }}>{children}</div>;
};


// quadro local de uma palavra (t em segundos globais, ini = início da cena)
const em = (t, ini) => F(t) - F(ini);

const CampoSenha = ({ pontos = 10, style = {} }) => (
  <div style={{ width: 760, padding: "30px 40px", borderRadius: 40, background: BRANCO, boxShadow: `0 24px 60px ${ESCURO}cc`, ...style }}>
    <div style={{ ...FONT, fontSize: 44, color: `${MAGENTA}aa`, textAlign: "left" }}>Senha do canal</div>
    <div style={{ ...FONT, marginTop: 14, height: 110, borderRadius: 24, background: `${MAGENTA}14`, color: MAGENTA, fontSize: 90, textAlign: "left", padding: "0 30px", lineHeight: "100px", letterSpacing: 6 }}>{"•".repeat(pontos)}</div>
  </div>
);

const Avatar = ({ size = 110, cor = PLAY }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill={cor} />
    <circle cx="50" cy="38" r="17" fill={BRANCO} />
    <path d="M18 86 C22 62 40 58 50 58 C60 58 78 62 82 86 C64 104 36 104 18 86 Z" fill={BRANCO} />
  </svg>
);

const MiniVideo = ({ w = 760, style = {}, titulo = "meu melhor vídeo" }) => (
  <div style={{ width: w, height: 130, borderRadius: 28, background: BRANCO, display: "flex", alignItems: "center", gap: 26, padding: "0 24px", boxSizing: "border-box", ...style }}>
    <div style={{ width: 150, height: 90, borderRadius: 16, background: MAGENTA, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Play size={54} /></div>
    <div style={{ ...FONT, fontSize: 44, color: MAGENTA, textAlign: "left" }}>{titulo}</div>
  </div>
);

const Linha = ({ quando, ok = true, children }) => {
  const frame = useCurrentFrame();
  const s = mola(frame, quando, { damping: 12 });
  return (
    <div style={{ height: 116, borderRadius: 30, background: BRANCO, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", transform: `translateX(${(1 - s) * 1200}px)` }}>
      <Sfx name={ok ? "pop" : "error"} atFrame={quando} />
      <div style={{ ...FONT, width: 74, height: 74, borderRadius: 37, background: ok ? colors.verde : PLAY, color: ok ? ESCURO : BRANCO, fontSize: 46, lineHeight: "74px", flexShrink: 0 }}>{ok ? "✓" : "✕"}</div>
      <div style={{ ...FONT, fontSize: 50, color: MAGENTA, textAlign: "left" }}>{children}</div>
    </div>
  );
};

const Lista = ({ y, children }) => <div style={{ position: "absolute", left: 90, right: 90, top: y, display: "flex", flexDirection: "column", gap: 24 }}>{children}</div>;

// ---------- cenas (frames locais) ----------
// C1 0 s: "PARA de mandar a senha do canal!" (senha 0,96)
const Cena1 = () => {
  const frame = useCurrentFrame();
  const punch = interpolate(frame, [0, 8], [1.05, 1], clamp);
  const voa = interpolate(frame, [8, 28], [0, 1], clamp);
  const trava = em(0.96, 0);
  const treme = frame >= trava ? Math.sin(frame * 2.3) * interpolate(frame, [trava, trava + 18], [18, 3], clamp) : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      <Sfx name="error" atFrame={0} />
      <Sfx name="whoosh" atFrame={0} />
      <Sfx name="error" atFrame={trava} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 280, display: "flex", justifyContent: "center", transform: `rotate(-4deg) scale(${interpolate(frame, [0, 7], [1.15, 1], clamp)})` }}>
        <div style={{ ...FONT, fontSize: 200, color: MAGENTA, background: AMARELO, padding: "0 50px", borderRadius: 50 }}>PARA!</div>
      </div>
      <div style={{ position: "absolute", left: 160 + treme, top: 640 + voa * 60 }}>
        <CampoSenha pontos={Math.min(10, 4 + Math.floor(frame / 3))} />
      </div>
      <div style={{ position: "absolute", left: 120, top: 990, display: "flex", alignItems: "center", gap: 26 }}>
        <Avatar size={130} />
        <div style={{ ...FONT, fontSize: 52, color: MAGENTA, background: BRANCO, borderRadius: 34, padding: "22px 34px" }}>{frame < trava ? "manda a senha aí" : "ENVIAR? ✕"}</div>
      </div>
      <PlayDispara em={4} x={830} />
      <Texto em={trava} y={1200} size={150} fundo={PLAY} rot={4}>a SENHA?!</Texto>
      {frame >= trava ? <AbsoluteFill style={{ background: AMARELO, opacity: interpolate(frame, [trava, trava + 6], [0.55, 0], clamp) }} /> : null}
    </AbsoluteFill>
  );
};

// C2 2,05 s: "Dá pra ter ajuda sem entregar ela. São três funções... e a primeira apaga vídeo!"
const C2 = 2.05;
const Cena2 = () => {
  const frame = useCurrentFrame();
  const tres = em(4.56, C2);
  const prim = em(5.92, C2);
  const apaga = em(6.48, C2);
  return (
    <AbsoluteFill>
      <Texto em={0} y={290} size={90}>Ajuda no canal</Texto>
      <Texto em={em(3.12, C2)} y={410} size={104} fundo={AMARELO} rot={-3}>sem senha</Texto>
      {frame < em(3.28, C2) ? (
        <div style={{ position: "absolute", left: 200, top: 700, display: "flex", gap: 40, alignItems: "center", transform: `scale(${mola(frame, 4)})` }}>
          <Avatar size={200} cor={AMARELO} />
          <div style={{ ...FONT, fontSize: 130, color: BRANCO }}>+</div>
          <div style={{ transform: `scale(${mola(frame, em(2.68, C2), { damping: 8 })})` }}><Avatar size={200} /></div>
        </div>
      ) : frame < tres ? (
        <>
          <div style={{ position: "absolute", left: 160, top: 690, transform: `scale(${mola(frame, em(3.28, C2))})` }}>
            <CampoSenha />
          </div>
          <Carimbo em={em(3.68, C2)} y={990} size={90} rot={-6}>fica com VOCÊ</Carimbo>
          <Sfx name="whoosh" atFrame={em(3.28, C2)} />
          <Sfx name="error" atFrame={em(3.68, C2)} />
        </>
      ) : (
        <div style={{ position: "absolute", left: 90, right: 90, top: 690, display: "flex", justifyContent: "space-between" }}>
          {[0, 1, 2].map((i) => {
            const um = i === 0 && frame >= prim;
            const tr = um && frame >= apaga ? Math.sin(frame * 2.2) * interpolate(frame, [apaga, apaga + 22], [16, 3], clamp) : 0;
            return (
              <div key={i} style={{ width: 260, height: 340, borderRadius: 36, background: um ? AMARELO : BRANCO, opacity: frame >= prim && !um ? 0.45 : 1, transform: `scale(${mola(frame, tres + i * 7) * (um ? 1.18 : 1)}) translateX(${tr}px) rotate(${tr / 3}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: `0 18px 40px ${ESCURO}` }}>
                <Sfx name="pop" atFrame={tres + i * 7} />
                <div style={{ ...FONT, fontSize: 150, color: MAGENTA }}>{i + 1}</div>
                <div style={{ ...FONT, fontSize: 38, color: MAGENTA }}>função</div>
              </div>
            );
          })}
        </div>
      )}
      <Sfx name="pop" atFrame={em(2.68, C2)} />
      <Sfx name="riser" atFrame={prim} />
      <Sfx name="error" atFrame={apaga} />
      <Texto em={apaga} y={1150} size={110} fundo={PLAY} rot={3}>apaga vídeo!</Texto>
    </AbsoluteFill>
  );
};

// C3 8,0 s: Administrador (Envia 10,24; publica 10,96; APAGA 11,84; libera 13,0)
const C3 = 8.0;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const apaga = em(11.84, C3);
  const libera = em(13.0, C3);
  const some = interpolate(frame, [apaga + 6, apaga + 18], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Badge n={1} titulo="Administrador" em={0} />
      {[0, 1, 2, 3].map((i) => (
        <div key={`g${i}`} style={{ position: "absolute", left: 90, right: 90, top: 480 + i * 140, height: 116, borderRadius: 30, border: `5px dashed ${BRANCO}88`, boxSizing: "border-box", opacity: interpolate(frame, [6 + i * 6, 12 + i * 6], [0, 1], clamp) }} />
      ))}
      <Texto em={em(9.24, C3)} saiEm={em(10.24, C3) - 4} y={640} size={84} fundo={AMARELO} rot={-3}>acesso total?</Texto>
      <Lista y={480}>
        <Linha quando={em(10.24, C3)}>Envia</Linha>
        <Linha quando={em(10.96, C3)}>Publica</Linha>
        <Linha quando={apaga}>APAGA conteúdo</Linha>
        <Linha quando={libera}>Libera acesso</Linha>
      </Lista>
      {frame < libera ? (
        <div style={{ position: "absolute", left: 160, top: 1110, transform: `translateX(${some * 1100}px) rotate(${some * 24}deg) scale(${mola(frame, 8)})`, opacity: 1 - some }}>
          <MiniVideo />
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", gap: 30 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ transform: `scale(${mola(frame, libera + 6 + i * 8)})` }}>
              <Sfx name="pop" atFrame={libera + 6 + i * 8} />
              <Avatar size={170} cor={i % 2 ? AMARELO : PLAY} />
            </div>
          ))}
        </div>
      )}
      <Sfx name="whoosh" atFrame={apaga + 6} />
    </AbsoluteFill>
  );
};

// C4 15,05 s: "Só não consegue excluir o canal." (excluir 15,92)
const Cena4 = () => {
  const frame = useCurrentFrame();
  const x = em(15.92, 15.05);
  return (
    <AbsoluteFill>
      <Texto em={0} y={300} size={90}>Só não consegue</Texto>
      <div style={{ position: "absolute", left: 290, top: 560, transform: `scale(${mola(frame, 2)})` }}>
        <Logo largura={500} coracao={false} />
      </div>
      <Treme em={x} forca={18} style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center" }}>
        <div style={{ ...FONT, fontSize: 70, color: CINZA, background: BRANCO, padding: "26px 50px", borderRadius: 50, transform: `scale(${mola(frame, 10)})` }}>🔒 Excluir canal</div>
      </Treme>
      <Sfx name="pop" atFrame={2} />
      <Sfx name="error" atFrame={x} />
      <Carimbo em={x + 8} y={760} size={120}>NÃO!</Carimbo>
    </AbsoluteFill>
  );
};

// C5 16,9 s: piada (freela 17,6; manopla 19,2; Thanos 19,92; estagiário 20,4)
const C5 = 16.9;
const Cena5 = () => {
  const frame = useCurrentFrame();
  const manopla = em(19.2, C5);
  const po = em(20.4, C5);
  return (
    <AbsoluteFill>
      <Texto em={0} y={290} size={84}>Freela de ontem</Texto>
      <Texto em={em(17.92, C5)} y={400} size={84} fundo={PLAY}>Administrador?</Texto>
      {frame < manopla ? (
        <div style={{ position: "absolute", left: 160, top: 650, width: 760, borderRadius: 40, background: BRANCO, padding: 40, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 34, transform: `scale(${mola(frame, 8)})` }}>
          <Avatar size={170} />
          <div style={{ ...FONT, fontSize: 52, color: MAGENTA, textAlign: "left" }}>freela_2026<br />entrou ontem</div>
        </div>
      ) : (
        <>
          {[0, 1, 2].map((i) => {
            const k = interpolate(frame, [po + i * 3, po + 16 + i * 3], [0, 1], clamp);
            return (
              <div key={i} style={{ position: "absolute", left: 160, top: 1050 + i * 140 - 40 }}>
                <div style={{ opacity: 1 - k, transform: `translateX(${k * 60}px)` }}><MiniVideo titulo={`vídeo ${i + 1}`} /></div>
                {k > 0 && k < 1 ? [...Array(28)].map((_, j) => (
                  <div key={j} style={{ position: "absolute", left: (j % 14) * 54 + k * (120 + (j % 5) * 60), top: (j < 14 ? 20 : 80) - k * (40 + (j % 7) * 22), width: 22, height: 22, borderRadius: 6, background: j % 3 ? BRANCO : AMARELO, opacity: 1 - k }} />
                )) : null}
              </div>
            );
          })}
          <FormaEstoura em={manopla} y={540} largura={520}>
            <div style={{ ...FONT, fontSize: 60, color: MAGENTA }}>manopla<br />do Thanos</div>
          </FormaEstoura>
        </>
      )}
      <Sfx name="pop" atFrame={8} />
      <Sfx name="ding" atFrame={manopla} />
      <Sfx name="whoosh" atFrame={po} />
    </AbsoluteFill>
  );
};

const Vagas = ({ y, n = 4 }) => {
  const frame = useCurrentFrame();
  return [...Array(n)].map((_, i) => (
    <div key={i} style={{ position: "absolute", left: 90, right: 90, top: y + i * 140, height: 116, borderRadius: 30, border: `5px dashed ${BRANCO}88`, boxSizing: "border-box", opacity: interpolate(frame, [6 + i * 6, 12 + i * 6], [0, 1], clamp) }} />
  ));
};

// C6 21,3 s: Editor (Sobe 23,28; publica 23,84; apaga 25,12; permissões 27,2)
const C6 = 21.3;
const Cena6 = () => (
  <AbsoluteFill>
    <Badge n={2} titulo="Editor" em={0} />
    <Vagas y={500} />
    <Texto em={em(22.4, C6)} saiEm={em(23.28, C6) - 4} y={660} size={90} fundo={AMARELO} rot={-3}>pode o quê?</Texto>
    <Lista y={500}>
      <Linha quando={em(23.28, C6)}>Sobe vídeo</Linha>
      <Linha quando={em(23.84, C6)}>Publica</Linha>
      <Linha quando={em(25.12, C6)} ok={false}>Apagar publicado</Linha>
      <Linha quando={em(26.68, C6)} ok={false}>Mexer nas permissões</Linha>
    </Lista>
    <EditorCartao />
  </AbsoluteFill>
);
const EditorCartao = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, transform: `scale(${mola(frame, 10)}) rotate(${Math.sin(frame / 8) * 2}deg)` }}>
      <Avatar size={190} cor={AMARELO} />
      <div style={{ ...FONT, fontSize: 62, color: MAGENTA, background: BRANCO, padding: "22px 40px", borderRadius: 40 }}>{frame < 117 ? "pode publicar" : "com limite"}</div>
    </div>
  );
};

// C7 28,1 s: Editor limitado (sem 32,28; ganha 33,2)
const C7 = 28.1;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const sem = em(32.28, C7);
  const fechado = frame >= sem;
  const igual = em(30.56, C7);
  return (
    <AbsoluteFill>
      <Badge n={3} titulo="Editor limitado" em={0} />
      <Texto em={igual} y={480} size={66} fundo={AMARELO} rot={-2}>igual ao Editor...</Texto>
      <div style={{ position: "absolute", left: 120, right: 120, top: 660, height: 520, borderRadius: 40, background: BRANCO, padding: 36, boxSizing: "border-box", transform: `scale(${mola(frame, 14)})` }}>
        <div style={{ ...FONT, fontSize: 52, color: MAGENTA, textAlign: "left" }}>Receita do canal</div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, height: 340, display: "flex", alignItems: "flex-end", gap: 22, filter: fechado ? "blur(16px)" : "none" }}>
          {[0.3, 0.45, 0.4, 0.65, 0.55, 0.85].map((v, i) => (
            <div key={i} style={{ flex: 1, height: 340 * v * mola(frame, 22 + i * 7, { damping: 14 }), borderRadius: 14, background: i === 5 ? PLAY : MAGENTA }} />
          ))}
        </div>
        {fechado ? <div style={{ position: "absolute", left: 0, right: 0, top: 190, ...FONT, fontSize: 200, transform: `scale(${mola(frame, sem, { damping: 9 })})` }}>🔒</div> : null}
      </div>
      <Sfx name="pop" atFrame={14} />
      <Sfx name="coin" atFrame={36} />
      <Sfx name="error" atFrame={sem} />
      <Carimbo em={em(32.88, C7)} y={1250} size={84} rot={-5}>sem ver a receita</Carimbo>
    </AbsoluteFill>
  );
};

// C8 33,7 s: passos (Studio 34,8; Configurações 35,44; Permissões 36,48; Convidar 37,36; e-mail 38,52; função 39,44)
const C8 = 33.7;
const PASSOS = [{ t: 34.8, n: "Studio" }, { t: 35.44, n: "Configurações" }, { t: 36.48, n: "Permissões" }, { t: 37.36, n: "Convidar" }];
const Cena8 = () => {
  const frame = useCurrentFrame();
  const atual = PASSOS.filter((p) => frame >= em(p.t, C8)).length - 1;
  const email = em(38.24, C8);
  const funcao = em(39.36, C8);
  const texto = "editor@email.com";
  const n = Math.floor(interpolate(frame, [email + 4, email + 24], [0, texto.length], clamp));
  return (
    <AbsoluteFill>
      <Texto em={0} y={290} size={90}>Pra convidar:</Texto>
      <div style={{ position: "absolute", left: 140, right: 140, top: 430 }}>
        {PASSOS.map((p, i) => {
          const ap = em(p.t, C8);
          const on = i === atual && frame < email;
          return (
            <div key={p.n} style={{ position: "absolute", left: 0, right: 0, top: i * 140, height: 116, borderRadius: 30, border: frame < ap ? `5px dashed ${BRANCO}88` : "none" }}>
              {frame >= ap ? (
                <div style={{ height: "100%", borderRadius: 30, background: on ? AMARELO : BRANCO, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", transform: `translateX(${(1 - mola(frame, ap, { damping: 12 })) * 1200}px) scale(${on ? 1.04 : 1})` }}>
                  <Sfx name="pop" atFrame={ap} />
                  <div style={{ ...FONT, width: 70, height: 70, borderRadius: 35, background: MAGENTA, color: BRANCO, fontSize: 42, lineHeight: "70px" }}>{i + 1}</div>
                  <div style={{ ...FONT, fontSize: 56, color: MAGENTA }}>{p.n}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {frame >= email ? (
        <div style={{ position: "absolute", left: 100, right: 100, top: 1010, borderRadius: 36, background: BRANCO, padding: 30, transform: `scale(${mola(frame, email)})` }}>
          <div style={{ ...FONT, fontSize: 50, color: MAGENTA, textAlign: "left", background: `${MAGENTA}14`, borderRadius: 20, padding: "16px 24px", minHeight: 56 }}>{texto.slice(0, n)}{frame % 16 < 8 ? "|" : ""}</div>
          <div style={{ ...FONT, marginTop: 22, fontSize: 50, color: MAGENTA, background: frame >= funcao ? AMARELO : `${MAGENTA}14`, borderRadius: 20, padding: "16px 24px", textAlign: "left" }}>Acesso: {frame >= funcao ? "Editor ▾" : "..."}</div>
        </div>
      ) : null}
      <Sfx name="whoosh" atFrame={email} />
      <Sfx name="ding" atFrame={funcao} />
    </AbsoluteFill>
  );
};

// C9 40,05 s: convite vence em 30 dias (trinta 41,2); freela sumiu (sumir 43,0; remove 44,6)
const C9 = 40.05;
const Cena9 = () => {
  const frame = useCurrentFrame();
  const trinta = em(41.2, C9);
  const sumir = em(42.32, C9);
  const remove = em(44.6, C9);
  const dia = Math.floor(interpolate(frame, [6, trinta], [0, 30], clamp));
  const sai = interpolate(frame, [remove + 5, remove + 18], [0, 1], clamp);
  if (frame < sumir) {
    return (
      <AbsoluteFill>
        <Texto em={0} y={290} size={90}>O convite vence</Texto>
        <div style={{ position: "absolute", left: 140, right: 140, top: 450, padding: 24, borderRadius: 34, background: BRANCO, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12, transform: `scale(${mola(frame, 2)})` }}>
          {[...Array(30)].map((_, i) => (
            <div key={i} style={{ height: 84, borderRadius: 14, background: i < dia ? PLAY : `${MAGENTA}22`, ...FONT, fontSize: 34, lineHeight: "84px", color: i < dia ? BRANCO : `${MAGENTA}88` }}>{i < dia ? "✕" : i + 1}</div>
          ))}
        </div>
        <Sfx name="riser" atFrame={6} />
        <FormaEstoura em={trinta} y={1010} largura={420}>
          <div style={{ ...FONT, fontSize: 80, color: MAGENTA }}>30 dias</div>
        </FormaEstoura>
        <Sfx name="ding" atFrame={trinta} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Texto em={sumir} y={290} size={90}>Freela sumiu?</Texto>
      <div style={{ position: "absolute", left: 100, right: 100, top: 560, borderRadius: 40, background: BRANCO, padding: 36, display: "flex", alignItems: "center", gap: 30, opacity: 1 - sai, transform: `translateX(${sai * 1100}px) rotate(${sai * 18}deg)` }}>
        <Avatar size={160} />
        <div style={{ ...FONT, fontSize: 52, color: MAGENTA, textAlign: "left" }}>freela_2026<br />Editor</div>
      </div>
      <div style={{ position: "absolute", left: 220, top: 920, width: 640, height: 140, borderRadius: 70, background: PLAY, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${mola(frame, em(43.68, C9)) * (frame >= remove && frame < remove + 6 ? 0.9 : 1)})` }}>
        <div style={{ ...FONT, fontSize: 60, color: BRANCO }}>Remover acesso</div>
      </div>
      <Cursor x={interpolate(frame, [em(43.68, C9), remove], [900, 690], clamp)} y={interpolate(frame, [em(43.68, C9), remove], [1300, 1000], clamp)} clique={frame >= remove && frame < remove + 6} />
      <Sfx name="pop" atFrame={em(43.68, C9)} />
      <Sfx name="whoosh" atFrame={remove + 5} />
      <Texto em={remove + 10} y={1180} size={90} fundo={AMARELO} rot={-3}>tchau!</Texto>
    </AbsoluteFill>
  );
};

// C10 45,55 s: CTA (quem 46,48; segue 48,56)
const C10 = 45.55;
const Cena10 = () => {
  const frame = useCurrentFrame();
  const texto = "No meu canal mexe…";
  const n = Math.floor(interpolate(frame, [6, 40], [0, texto.length], clamp));
  return (
    <AbsoluteFill>
      <Logo largura={560} style={{ position: "absolute", left: 260, top: 290, transform: `scale(${1 + 0.03 * Math.sin(frame / 6)})` }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 840, padding: "34px 36px", borderRadius: 36, background: BRANCO }}>
        <div style={{ ...FONT, fontSize: 40, color: `${MAGENTA}99`, textAlign: "left", marginBottom: 12 }}>Adicione um comentário…</div>
        <div style={{ ...FONT, fontSize: 58, color: MAGENTA, textAlign: "left", minHeight: 70 }}>{texto.slice(0, n)}{frame % 16 < 8 ? "|" : ""}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", justifyContent: "center", gap: 40 }}>
        {[{ q: em(46.72, C10), t: "SÓ EU", c: AMARELO }, { q: em(47.36, C10), t: "MAIS GENTE", c: PLAY }].map((b) => (
          <div key={b.t} style={{ ...FONT, fontSize: 60, padding: "22px 38px", borderRadius: 40, background: b.c, color: b.c === AMARELO ? MAGENTA : BRANCO, transform: `scale(${mola(frame, b.q, { damping: 9 })})` }}>
            <Sfx name="pop" atFrame={b.q} />
            {b.t}
          </div>
        ))}
      </div>
      <Texto em={em(48.4, C10)} y={1300} size={66} fundo={AMARELO} rot={-2}>Segue pra próxima cobaia!</Texto>
    </AbsoluteFill>
  );
};

// início de cada cena em segundos (tempos das palavras em audio/words.json)
const CENAS = [
  [0, Cena1], [C2, Cena2], [C3, Cena3], [15.05, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7], [C8, Cena8], [C9, Cena9], [C10, Cena10],
];

export const ShortSenhaDoCanal = ({ words = [] }) => {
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
        <Sequence from={F(5)} durationInFrames={F(C10) - F(5)}>
          <Logo largura={200} coracao={false} style={{ position: "absolute", left: 440, top: 70 }} />
        </Sequence>
        <LegendaCurta palavras={words} y={1500} />
      </FundoAY>
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSICA)} loop volume={MUSIC_VOLUME} />
    </AbsoluteFill>
  );
};

// Capa (still 1080x1920, zona segura y 285–1635): mesma promessa do gancho.
export const CapaSenhaDoCanal = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    <Texto em={-30} y={600} size={100}>Não mande a</Texto>
    <Texto em={-30} y={735} size={150} fundo={AMARELO} rot={-3}>SENHA!</Texto>
    <div style={{ position: "absolute", left: 160, top: 990 }}><CampoSenha /></div>
    <div style={{ position: "absolute", left: 460, top: 1240 }}><Avatar size={160} /></div>
    <Texto em={-30} y={1470} size={66}>3 funções do YouTube</Texto>
  </FundoAY>
);
