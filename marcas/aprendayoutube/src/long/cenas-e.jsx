// Cenas de vídeo de ranking (ex.: "10 nichos para ganhar dinheiro no YouTube em 2027"), criadas em 01/12/2026.
// Tudo vem do roteiro.json; os tempos `em` são frames locais (long-timeline.js resolve `ao: "palavra"`).
//   ranking-nicho   n, nome, bg (Pexels), url, telas[{ ao, tipo: "print"|"clipe", arq, w, h, z, vx, vy, url, rotulo, destaques[{ ao, x, y, w, h }] }],
//                   cards[{ ao, t, sub, cor }], pilula{ ao, txt }
//                   Janela de navegador à direita com prints reais (coordenadas x/y/vx/vy em pixels do PRÓPRIO print) ou clipe mudo de
//                   página; cartões com os números à esquerda; fundo de vídeo/foto do Pexels escurecido.
//   pergunta-final  l1, l2, nichos[], bg, pilula{ ao, txt }   (pergunta ao público; sem pedido de like ou inscrição)
import { AbsoluteFill, Img, Loop, OffthreadVideo, interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { FONT, clamp, pasta, FundoMarca, Fundo, Faiscas169, Pop, Desliza, Glitch, Cartao, Navegador } from "./base";

const AZUL = "#5FB3FF";
const JANELA = { x: 930, y: 120, w: 900, h: 650 };
const BARRA = 76;

const Pilula = ({ children, fundo = colors.amarelo, size = 50, rot = 0 }) => (
  <div style={{ ...FONT, fontSize: size, color: fundo === "#fff" || fundo === colors.amarelo ? "#720144" : "#fff", background: fundo, padding: "10px 38px", borderRadius: 60, transform: `rotate(${rot}deg)`, boxShadow: "0 12px 40px rgba(0,0,0,0.45)", display: "inline-block" }}>{children}</div>
);

const TelaJanela = ({ slug, t, frame }) => {
  const cw = JANELA.w;
  const ch = JANELA.h - BARRA;
  if (t.tipo === "clipe") {
    return (
      <>
        <Loop durationInFrames={t.frames ?? 120}>
          <OffthreadVideo src={pasta(slug, t.arq)} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        </Loop>
        {t.rotulo ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "16px 24px", background: "linear-gradient(0deg, #000000d0, #00000000)", ...FONT, textAlign: "left", fontSize: 40, color: "#fff" }}>{t.rotulo}</div>
        ) : null}
      </>
    );
  }
  const z = t.z ?? 1;
  const k = (cw / t.w) * z;
  const vx = t.vx ?? 0;
  const vy = t.vy ?? 0;
  const dest = [...(t.destaques ?? [])].reverse().find((d) => frame >= d.em);
  return (
    <>
      <Img src={pasta(slug, `prints/${t.arq}`)} style={{ position: "absolute", left: -vx * k, top: -vy * k, width: t.w * k }} />
      {dest ? (
        <div style={{ position: "absolute", left: (dest.x - vx) * k - 8, top: (dest.y - vy) * k - 8, width: dest.w * k + 16, height: dest.h * k + 16, borderRadius: 12, border: `6px solid ${colors.amarelo}`, boxShadow: `0 0 28px ${colors.amarelo}aa`, opacity: interpolate(frame - dest.em, [0, 8], [0, 1], clamp) }} />
      ) : null}
    </>
  );
};

export const RankingNicho = ({ slug, d, dur }) => {
  const frame = useCurrentFrame();
  const telas = d.telas ?? [];
  const tela = [...telas].reverse().find((t) => frame >= (t.em ?? 0)) ?? telas[0];
  const kb = interpolate(frame, [0, dur], [1, 1.025], clamp);
  const cards = d.cards ?? [];
  return (
    <>
      {d.bg ? <Fundo slug={slug} src={d.bg} dur={d.bgDur} escurecer={0.8} /> : <FundoMarca />}
      <Faiscas169 n={8} />
      <Pop em={1} sfx="coin" style={{ position: "absolute", left: 70, top: 44 }}>
        <div style={{ background: colors.amarelo, borderRadius: 40, padding: "8px 44px 0", boxShadow: "0 16px 50px rgba(0,0,0,0.5)", transform: "rotate(-3deg)" }}>
          <div style={{ ...FONT, fontSize: 44, color: "#720144", lineHeight: 1 }}>Nº</div>
          <div style={{ ...FONT, fontSize: 170, color: "#720144", lineHeight: 0.92 }}>{d.n}</div>
        </div>
      </Pop>
      <Desliza em={8} de="esq" style={{ position: "absolute", left: 370, top: 70, width: 520 }}>
        <div style={{ ...FONT, textAlign: "left", fontSize: d.nome.length > 18 ? 60 : d.nome.length > 10 ? 68 : 80, color: "#fff", lineHeight: 1.02, WebkitTextStroke: "3px #4E002F", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)" }}>{d.nome}</div>
      </Desliza>
      <div style={{ position: "absolute", left: 70, top: 330, display: "flex", flexDirection: "column", gap: 16 }}>
        {cards.map((c, i) => (
          <Desliza key={i} em={c.em} de="esq">
            <Cartao em={c.em} titulo={c.t} sub={c.sub} cor={c.cor === "azul" ? AZUL : c.cor ?? colors.amarelo} w={780} h={132} size={62} sfx="pop" />
          </Desliza>
        ))}
      </div>
      {d.pilula ? (
        <Pop em={d.pilula.em} sfx="coin" style={{ position: "absolute", left: 930, top: 800 }}>
          <Pilula rot={-1.5} size={44}>{d.pilula.txt}</Pilula>
        </Pop>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${kb})` }}>
        <Navegador x={JANELA.x} y={JANELA.y} w={JANELA.w} h={JANELA.h} url={tela?.url ?? d.url} em={3}>
          {tela ? (
            <div key={tela.em} style={{ position: "absolute", inset: 0, opacity: interpolate(frame - (tela.em ?? 0), [0, 10], [0, 1], clamp) }}>
              <TelaJanela slug={slug} t={tela} frame={frame} />
            </div>
          ) : null}
        </Navegador>
      </div>
    </>
  );
};

export const PerguntaFinal = ({ slug, d }) => {
  const nichos = d.nichos ?? [];
  return (
    <>
      {d.bg ? <Fundo slug={slug} src={d.bg} dur={d.bgDur} escurecer={0.78} /> : <FundoMarca />}
      <Faiscas169 n={26} />
      <div style={{ position: "absolute", left: 0, top: 60 }}><Glitch size={136}>{d.l1}</Glitch></div>
      <div style={{ position: "absolute", left: 0, top: 220 }}><Glitch size={136} cor={colors.amarelo}>{d.l2}</Glitch></div>
      <div style={{ position: "absolute", left: 120, top: 460, width: 1680, display: "flex", flexWrap: "wrap", gap: 22, justifyContent: "center" }}>
        {nichos.map((n, i) => (
          <Pop key={i} em={n.em ?? 20 + i * 6} sfx="pop">
            <div style={{ ...FONT, fontSize: 48, color: "#fff", background: "linear-gradient(135deg, #9A015C, #720144)", border: `4px solid ${i % 2 ? colors.amarelo : "#fff"}`, borderRadius: 40, padding: "12px 34px", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>{n.nome ?? n}</div>
          </Pop>
        ))}
      </div>
      {d.pilula ? (
        <Pop em={d.pilula.em} sfx="coin" style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center" }}>
          <Pilula rot={-1} size={56}>{d.pilula.txt}</Pilula>
        </Pop>
      ) : null}
    </>
  );
};
