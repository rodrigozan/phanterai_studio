// Registro dos tipos de cena do vídeo longo: roteiro.json -> cenas[].tipo -> componente.
// Tipo novo: crie o componente em cenas-a/b/c/d.jsx e registre aqui.
import * as A from "./cenas-a";
import * as B from "./cenas-b";
import * as C from "./cenas-c";
import * as D from "./cenas-d";
import * as E from "./cenas-e";
import { Sequence } from "remotion";
import { Cena, PanteraCtx } from "./base";

export const CENAS = {
  gancho: A.Gancho,
  "o-que-faz": A.OQueFaz,
  promessa: A.Promessa,
  "terminal-conceito": A.TerminalConceito,
  "diagrama-cerebro": A.DiagramaCerebro,
  "diagrama-troca": A.DiagramaTroca,
  "aviso-honesto": A.AvisoHonesto,
  "escolha-cerebro": A.EscolhaCerebro,
  "terminal-ou-desktop": A.TerminalOuDesktop,
  "o-que-criar": A.OQueCriar,
  cta: A.Cta,
  "cta-final": A.Cta,
  "plano-tres-passos": A.PlanoTresPassos,
  requisitos: A.Requisitos,
  "navegador-url": B.NavegadorUrl,
  "navegador-download": B.NavegadorDownload,
  "instalador-windows": B.InstaladorWindows,
  "instalador-mac": B.InstaladorMac,
  "instalador-linux": B.InstaladorLinux,
  "terminal-versao-ollama": B.TerminalVersaoOllama,
  "terminais-claude": B.TerminaisClaude,
  "terminal-versao-claude": B.TerminalVersaoClaude,
  "terminal-pull": B.TerminalPull,
  "modelo-menor": B.ModeloMenor,
  "terminal-launch": B.TerminalLaunch,
  "claude-aberto": B.ClaudeAberto,
  "claude-teste": B.ClaudeTeste,
  "resultado-pagina": B.ResultadoPagina,
  "comandos-uteis": B.ComandosUteis,
  "dica-prompt": B.DicaPrompt,
  "plano-b-intro": B.PlanoBIntro,
  "navegador-openrouter": B.NavegadorOpenRouter,
  "terminal-env": B.TerminalEnv,
  "terminal-free": B.TerminalFree,
  limites: B.Limites,
  "voltar-ao-normal": B.VoltarAoNormal,
  resumo: B.Resumo,
  // genéricas (tudo vem do roteiro.json)
  "gancho-video": C.GanchoVideo,
  cartoes: C.Cartoes,
  fluxo: C.Fluxo,
  "navegador-print": C.NavegadorPrint,
  "instalador-assistente": C.InstaladorAssistente,
  terminal: C.Terminal,
  "claude-pedido": C.ClaudePedido,
  "studio-preview": C.StudioPreview,
  "cta-proximo": C.CtaProximo,
  // Claude Desktop + programa conectado (cenas-d.jsx)
  "desktop-conectores": D.DesktopConectores,
  "desktop-pedido": D.DesktopPedido,
  "blender-janela": D.BlenderJanela,
  "instalador-sistemas": D.InstaladorSistemas,
  // imagem de IA, capturas reais e peças genéricas (cenas-e.jsx)
  "imagem-ia": E.ImagemIA,
  versus: E.Versus,
  captura: E.Captura,
  formula: E.Formula,
  "titulo-grande": E.TituloGrande,
  passos: E.Passos,
  "cta-comenta": E.CtaComenta,
  sequencia: Sequencia,
};

// Cena composta: várias peças em sequência dentro da MESMA fala (a narração é um arquivo só).
//   dados.partes[{ tipo, inicio: { ao: "palavra" } (a 1ª começa em 0), dados, pose, pantera }]
// Os `em` de cada peça são frames da cena inteira; aqui são deslocados para o início da peça.
const desloca = (o, d) => {
  if (Array.isArray(o)) return o.map((x) => desloca(x, d));
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === "em" && typeof v === "number" ? v - d : desloca(v, d)]));
  return o;
};
function Sequencia({ slug, d, dur }) {
  const partes = d.partes;
  return (
    <>
      {partes.map((p, i) => {
        const de = i === 0 ? 0 : p.inicio.em;
        const ate = i + 1 < partes.length ? partes[i + 1].inicio.em : dur;
        const Comp = CENAS[p.tipo];
        if (!Comp) throw new Error(`tipo de peça "${p.tipo}" não existe em long/cenas.jsx`);
        return (
          <Sequence key={i} from={de} durationInFrames={Math.max(1, ate - de)}>
            <PanteraCtx.Provider value={p.pantera !== false}>
              <Cena whoosh={i > 0} flash={i > 0}>
                <Comp slug={slug} d={desloca(p.dados ?? {}, de)} pose={p.pose} dur={Math.max(1, ate - de)} />
              </Cena>
            </PanteraCtx.Provider>
          </Sequence>
        );
      })}
    </>
  );
}
