#!/usr/bin/env bash
# pauta-phanterai.sh - Pauta diária do PhanterAI Creative (@phanteraicreative): IA para criar conteúdo e gerir pequeno negócio, público leigo (foco reescrito em 03/12/2026). Só pesquisa: grava no vault Obsidian.
# Conta do outro Claude (CLAUDE_CONFIG_DIR=/root/.claude-dev), como reel-agendado.sh e video-longo-phanteraicreative.sh.
# Roda todo dia às 07:11 BRT (10:11 UTC) e gera a pauta do DIA SEGUINTE.
#   scripts/pauta-phanterai.sh [--dry-run]     DATA_USO=AAAA-MM-DD simula outro dia
set -euo pipefail
[ "$(id -u)" != 0 ] || export HOME=/root
export PATH="$HOME/.local/bin:/root/.nvm/versions/node/v22.23.3/bin:/usr/local/bin:/usr/bin:/bin"
export CLAUDE_CONFIG_DIR="$HOME/.claude-dev"
STUDIO="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
VAULT="$HOME/obsidian/brainiac/pauta/phanterai"
LOGDIR="$STUDIO/out/phanterai/agendador-pauta"
DATA_USO="${DATA_USO:-$(TZ=America/Sao_Paulo date -d tomorrow +%F)}"
SAIDA="$VAULT/$DATA_USO.md"
LOG="$LOGDIR/phanterai-$DATA_USO.log"
mkdir -p "$LOGDIR" "$VAULT"
log() { echo "[$(TZ=America/Sao_Paulo date '+%F %T')] $*" | tee -a "$LOG"; }
pronta() { [ -s "$SAIDA" ] && [ "$(wc -c <"$SAIDA")" -gt 3000 ]; }

PROMPT="Você está gerando a PAUTA DIÁRIA do PhanterAI Creative (@phanteraicreative: Instagram e YouTube) do Rod, dono da Phanter AI. Português, direto, chamando-o de Rod. Rodada agendada: ninguém está acompanhando, não faça perguntas, decida e registre. A pauta serve para a produção de $DATA_USO (AMANHÃ). Só pesquisa: não crie roteiro, imagem, áudio, vídeo, nem publique. Não use a ferramenta/MCP do vidIQ. Não chame APIs pagas.

0. FOCO DO CANAL (regra do Rod, vale acima de tudo; reescrita em 03/12/2026)
- TEMA: IA para CRIAR CONTEÚDO (posts, textos, roteiros, imagens, vídeos, carrosséis) e para GERIR PEQUENO NEGÓCIO (atendimento, orçamento, proposta, planilha, agenda, vendas, rotina), usando o Claude no navegador (claude.ai) e o Claude Code dentro do Claude Desktop.
- PÚBLICO: pessoa comum, dono de pequeno negócio ou criador de conteúdo, SEM terminal e SEM comando para digitar. O resultado tem que aparecer na tela (um post pronto, uma planilha, um orçamento, uma resposta de cliente).
- FILTRO DE ENTRADA (todo item passa por estas 4 perguntas; reprovou em qualquer uma, NÃO entra na pauta, nem como item fraco):
  a) Ajuda a criar conteúdo ou a gerir um pequeno negócio?
  b) Uma pessoa comum faz isso só com Claude (claude.ai ou Claude Desktop) ou com outra ferramenta de uso simples e grátis, sem terminal, sem instalar nada técnico e sem digitar comando?
  c) Dá para mostrar o antes e o depois na tela, com um resultado real?
  d) Resolve uma dor que esse público tem hoje (tempo, custo, retrabalho, cliente esperando)?
- NÃO ENTRAM (mesmo que sejam notícia grande ou viralizem): investimento, aquisição, rodada, IPO, regulação, criptografia e segurança de desenvolvedor, benchmarks, boatos e vazamentos de modelo, changelog de ferramenta de código (Claude Code no terminal, Codex, Gemini CLI, OpenCode, Cursor), MCP técnico, infraestrutura (OpenRouter, Vercel, Supabase), frameworks de agente para programador, comandos de terminal, API e SDK. Se uma notícia dessas tiver uma versão que o público usa sem terminal (por exemplo, um recurso novo do Claude Desktop), o item é essa versão, escrita para o leigo.
- O score de 1 a 5 mede o ENCAIXE no foco (peso maior) e a força do tema (viral, dor real, novidade). Item que não encaixa não ganha score: é descartado.

1. DEDUP
Leia as pautas dos últimos 7 dias em $VAULT/ e o índice 'Já usados' do CLAUDE.md dessa pasta (30 dias para skills e repositórios). Não repita nada, a não ser que haja fato novo que mude o item.

2. O QUE ESTÁ FUNCIONANDO (skill yt-viral, obrigatória, antes de qualquer outra busca)
- Leia a lista de canais em $VAULT/canais.json (o Rod pode editar). REVISE a lista no começo: tire os canais de notícia de IA, de programação e de ferramenta de código (ex.: Fireship, AI Explained, AICodeKing, Cole Medin, AI Jason, Wes Roth, Matthew Berman, WorldofAI, David Ondrej, All About AI) a menos que o Rod os tenha mantido de propósito; mantenha os que falam de IA para negócios e criação de conteúdo (ex.: The AI Advantage, Nate Herk, Greg Isenberg, Matt Wolfe) e complete até 10 a 15 canais, gringos E brasileiros, de IA aplicada a pequeno negócio, atendimento, marketing, criação de conteúdo e uso do Claude por pessoas comuns. Para achar os canais novos, busque na web por temas como 'Claude para pequenos negócios', 'IA para criar conteúdo', 'como usar o Claude no dia a dia'. Confira o channel_id de cada um na página do canal antes de gravar e registre a data em 'nota'.
- Para cada canal, colete os vídeos recentes pelo feed https://www.youtube.com/feeds/videos.xml?channel_id=ID (título, views em media:statistics, URL, data). Mínimo de 4 vídeos por canal. yt-dlp NÃO está instalado; não tente instalar. Só listagens públicas.
- Monte collected.json no formato da skill e rode python3 /root/.claude-dev/skills/yt-viral/swipe.py collected.json --min 2.0.
- Do resultado, traga os 5 melhores POR MÚLTIPLO sobre a mediana do próprio canal, mas só entre os que passam no filtro de entrada (seção 0). Para cada um: a fórmula do título, a estrutura em comum e como o PhanterAI faz a versão dele esta semana, em linguagem de leigo. Diga que a fórmula é leitura do TÍTULO, não prova do motivo do sucesso. Se o vencedor for fora do foco, descarte e passe ao próximo. Aproveite principalmente FORMATOS que funcionam (lista numerada, 'pedi X e veio pronto', antes e depois), que servem a qualquer tema do canal.
- Estes vencedores indicam tema e formato. Não copie roteiro, texto nem imagem; só o padrão.

3. O QUE O PÚBLICO PRECISA (WebSearch, WebFetch só nos finalistas; janela de 7 dias para dores e usos, 24-48h para novidades; verifique na web todo número, data, nome e versão; nunca use conhecimento próprio para fatos)
- Novidades oficiais do Claude para quem NÃO programa: claude.ai e Claude Desktop (Projects, Artifacts, criação de arquivos como planilha, PDF e apresentação, conectores, pesquisa, memória, voz, aba Code do Desktop, skills que se instalam pedindo ao Claude), planos, limite de uso e preço do plano grátis e do Pro. Fonte oficial primeiro (support.claude.com, claude.com, anthropic.com/news).
- Casos de uso para pequeno negócio: orçamento, proposta, contrato simples, atendimento e respostas a clientes, WhatsApp/Instagram, planilha de vendas e de estoque, agenda, cobrança, cardápio, catálogo, rotina do dono.
- Casos de uso para criação de conteúdo: calendário de posts, legendas, carrossel, roteiro de vídeo, título e descrição, imagem, voz, vídeo curto, reaproveitar um conteúdo em vários formatos.
- Perguntas reais do público: o que as pessoas perguntam ('como faço X com o Claude', 'o Claude grátis dá conta de Y') em comentários de vídeos, fóruns e buscas.
- Ferramentas simples e grátis ou baratas que substituem software pago, só as que uma pessoa comum usa sem terminal.
- Se a busca não achar fonte oficial para um fato, marque ⚠️ e diga o que falta confirmar.

4. SKILLS E MODELOS DE PEDIDO (pauta principal, é o que mais engaja)
Skills e repositórios só entram se uma pessoa comum consegue usar PEDINDO AO CLAUDE no Desktop (sem terminal, sem comando). Se exige terminal, descarte. Procure: 5 de criação de conteúdo (incluindo o fluxo de geração), 5 de gestão de pequeno negócio e 5 substitutos grátis de software pago que o público usa sem instalar nada técnico. Sem repetir nos últimos 30 dias. Cada um vira um item (o que faz, para quem serve, o que mostrar na tela). Não há categoria de ADS: anúncio só entra se for algo simples para o pequeno negócio (por exemplo, texto de anúncio pedido ao Claude).

5. ENTREGA
a) 12 a 16 itens de pauta, pelo menos 3 vindos do yt-viral (formato e tema), TODOS aprovados no filtro de entrada. Cada item: titulo (promessa para o leigo, com resultado ou número), fato_central (verificado), fonte_url, formato (reel, post_unico, carrossel, short, video_longo; vídeo curto é o mesmo arquivo no Instagram e no YouTube), gancho, o_que_mostrar (a tela e o resultado que o público vai ver; URLs para print via Playwright), por_que_serve_ao_canal (uma frase ligando o item ao tema e ao público), score 1-5.
b) Os 3 primeiros itens da pauta são OS 3 MAIS FORTES PARA O CANAL, em ordem de encaixe e força, e todos passam no filtro. Notícia de empresa, de segurança ou de ferramenta de código nunca ocupa o topo.
c) Uma ação sugerida para o Rod testar ou aplicar.
d) Uma linha final com os itens que você DESCARTOU por falta de encaixe (título e motivo), para o Rod enxergar o corte.
e) Fontes: [Título](URL) de tudo citado.
Se não houver novidade em um tema, não invente. Não cite o nome 'ACTI'.

Salve em $SAIDA. Salve collected.json e a saída do swipe.py na mesma pasta como $DATA_USO-yt-viral.json. Salve a lista de canais revisada em $VAULT/canais.json. Atualize o índice 'Já usados' do CLAUDE.md da pasta com os itens e repositórios novos. No chat, responda só com o caminho e os 3 melhores itens."

PROMPT="${PROMPT//\/root\/phanterai_studio/$STUDIO}"
PROMPT="${PROMPT//\/root\//$HOME/}"
if [ "${1:-}" = "--dry-run" ]; then echo "== $DATA_USO -> $SAIDA =="; echo "$PROMPT"; exit 0; fi
if pronta; then log "pauta de $DATA_USO já existe ($SAIDA); não refaço"; exit 0; fi
if [ "${1:-}" = "--prompt" ]; then printf '=== PROMPT ===\n%s\n' "$PROMPT"; exit 0; fi
MAX=2
for T in $(seq 1 $MAX); do
  log "iniciando pauta $DATA_USO, tentativa $T/$MAX"
  P="$PROMPT"; [ "$T" -gt 1 ] && P="$PROMPT

ATENÇÃO: tentativa $T de $MAX. A anterior não gravou a pauta (ver $LOG). Reaproveite o que já foi coletado e termine."
  set +e; cd "$STUDIO"; timeout 40m "$STUDIO/scripts/claude-roteado.sh" claude-dev "$P" antigravity >>"$LOG" 2>&1; RC=$?; set -e
  log "claude terminou com código $RC (tentativa $T)"
  if pronta; then log "pauta $DATA_USO ok ($(wc -c <"$SAIDA") bytes)"; exit 0; fi
done
log "pauta $DATA_USO NÃO foi gravada depois de $MAX tentativas"; exit 1
