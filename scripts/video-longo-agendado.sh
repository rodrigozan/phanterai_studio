#!/usr/bin/env bash
# video-longo-agendado.sh - disparado pelo cron dom/ter/qui às 23:00 de Brasília (02:00 UTC do dia seguinte), no dia anterior à publicação (seg/qua/sex).
# Aciona o Claude Code para rodar a skill make-long-videos-aprenda-youtube do começo ao fim, direto em 1080p (sem rascunho),
# e subir o vídeo agendado (private + publishAt) para o dia seguinte às 12:16 de Brasília (15:16 UTC).
#
#   scripts/video-longo-agendado.sh             cria o vídeo longo que publica amanhã (Brasília)
#   scripts/video-longo-agendado.sh --dry-run   só mostra o prompt (não chama o Claude)
#   DATA=2026-11-20 scripts/video-longo-agendado.sh --dry-run
set -euo pipefail

[ "$(id -u)" != 0 ] || export HOME=/root
export PATH="$HOME/.local/bin:/root/.nvm/versions/node/v22.23.3/bin:/usr/local/bin:/usr/bin:/bin"
STUDIO="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
export MARCA=aprendayoutube   # projeto próprio do canal: marcas/, public/ e out/aprendayoutube
LOGDIR="$STUDIO/out/$MARCA/agendador-longos"
REELDIR="$STUDIO/out/phanterai/agendador"   # lock de render COMUM às marcas (dois renders juntos estouram a memória)
DRY="${1:-}"
DATA="${DATA:-$(TZ=America/Sao_Paulo date -d tomorrow +%F)}"   # DATA = dia da publicação
HORA_BRT="12:16"
PUBLISH_AT="$(date -u -d "$DATA $HORA_BRT -03:00" +%Y-%m-%dT%H:%M:%SZ)"

mkdir -p "$LOGDIR" "$REELDIR"
LOG="$LOGDIR/$DATA.log"
FEITO="$LOGDIR/$DATA.json"
ok() { [ -e "$FEITO" ] && python3 -I -c 'import json,sys; sys.exit(0 if json.load(open(sys.argv[1])).get("status") in ("agendado","publicado") else 1)' "$FEITO" 2>/dev/null; }
log() { echo "[$(TZ=America/Sao_Paulo date '+%F %T')] $*" | tee -a "$LOG"; }

AGENDA="$STUDIO/marcas/aprendayoutube/calendario/agenda.json"
PLANO="$(python3 -I - "$AGENDA" "$DATA" "$HORA_BRT" "longo" <<'PY' 2>/dev/null || true
import json, sys
try:
    ag = json.load(open(sys.argv[1], encoding="utf-8"))
except Exception:
    sys.exit(0)
for i in ag.get("itens", []):
    if i["data"] == sys.argv[2] and i["hora"] == sys.argv[3] and i["formato"] == sys.argv[4]:
        print("Tema planejado no calendário da semana (ponto de partida; se a pauta do dia trouxer fato mais novo sobre o MESMO assunto, use-o; se o tema não se confirmar em fonte primária, troque por outro tema do núcleo e registre o motivo)")
        print("- Quadro: " + i["quadro"])
        print("- Título de trabalho: " + i["titulo"])
        print("- Promessa: " + i["promessa"])
        print("- Fatos a conferir na fonte: " + " | ".join(i["fatos"]))
        print("- Fontes: " + ", ".join(i["fontes"]))
        print("- Sinal: " + i["sinal"])
        print("- Origem do tema: " + i.get("origem", ""))
        if i.get("origem") == "tutorial":
            print("- TUTORIAL (regra do Rod, 02/12/2026: tutoriais entram na agenda; vídeo que ENSINA A FAZER algo): o vídeo mostra o resultado pronto logo no início e depois os passos, no máximo %s, cada um com o que clicar ou digitar, em prints reais e cartões recriados. Confira CADA passo na página oficial ou no README, na versão de hoje, e execute o que for executável (skill ou script do estúdio). Se um passo não existir ou funcionar diferente, corrija o roteiro; se o tutorial não se sustentar, troque por outro tutorial do núcleo e registre o motivo. Diga se a ferramenta é grátis, tem plano grátis ou é paga. Termine com o resultado de novo e o pedido de salvar o vídeo." % ("5" if sys.argv[4] == "short" else "8"))
        if str(i.get("origem","")).startswith("documentacao"):
            print("- ATENÇÃO: este tema veio de documentação. O Rod quer tema viral e de curiosidade: reescreva como curiosidade ou troque por um outlier do yt-viral de hoje (pauta do dia), usando a página só para conferir o fato.")
        print("- Skills yt- previstas: " + ", ".join(i.get("skills", [])))
        if i.get("derivado_do_longo"):
            print("- Corte/gancho do longo de " + i["derivado_do_longo"] + ": use yt-shorts sobre o roteiro e a transcrição desse longo")
        if i.get("observacao"):
            print("- Ressalva da planejadora: " + i["observacao"])
        break
PY
)"

PROMPT="Rodada agendada do vídeo longo do canal Aprenda YouTube. Ninguém está acompanhando: não faça perguntas, não espere aprovação de ninguém, decida e registre.

Use a skill make-long-videos-aprenda-youtube e siga o fluxo dela do começo ao fim para criar, renderizar e agendar UM vídeo longo.

Vídeo desta rodada (criado hoje às 23h, publicado no dia seguinte)
- Data de publicação (Brasília): $DATA
- Publicação: $DATA às $HORA_BRT de Brasília (UTC-3) = publishAt $PUBLISH_AT (sempre private + publishAt, canal Aprenda YouTube)
- Slug: $DATA-<tema-curto>
$PLANO

Regras desta rodada (valem acima do que a skill diz sobre pedir aprovação)
TEMA VIRAL, NÃO DOCUMENTAÇÃO (regra do Rod, 01/12/2026, vale acima de qualquer regra de 'documentação' antiga): o vídeo tem de trazer visitantes que ENGAJAM, assistem até o fim e se inscrevem. Tema = curiosidade e o que está viralizando (outlier do yt-viral, pergunta que desperta curiosidade, resultado concreto, comparação, número que surpreende, tutorial que a pessoa quer copiar). A página de ajuda, o blog e as políticas do YouTube servem SÓ para conferir o fato e para o print; nunca são o tema, e o vídeo nunca soa como leitura de documentação. Se o tema planejado veio de documentação (origem 'documentacao'), reescreva-o como curiosidade ou troque por um outlier do yt-viral de hoje, e registre a troca. MÍDIA OBRIGATÓRIA (regra do Rod, 01/12/2026): o vídeo NÃO pode ser só motion do Remotion. Todo site ou serviço citado na fala aparece com PRINT real da página (Playwright, com zoom no número ou botão citado) na palavra falada; todo canal citado aparece com a página do canal rolando em clipe MUDO de 4 s e/ou a miniatura oficial do vídeo; use fotos e vídeos do Pexels (API em .env, 'node scripts/long-broll.js <slug>' com broll.json: videos, fotos, prints, paginas, miniaturas) onde a fala é sobre pessoas e emoção. NUNCA use o áudio de um vídeo de terceiros e nunca mais de 5 s de um vídeo do canal; nada de clipe de vídeo de canal com som (para não levar strike). O player do YouTube bloqueia a gravação a partir do servidor (pedido anti-bot): NÃO tente contornar; use a gravação da página ('node scripts/long-clipe-canal.mjs pagina <url> 4 <saida.mp4>'), a miniatura ou um clipe mudo que o Rod tenha mandado em clipes/. Leia os números DOS PRINTS do dia (vidIQ e similares mudam todo dia), cite como 'segundo <fonte>' e NÃO comente se a fonte é empresa, amostra ou interesse comercial. Confira os prints em contact sheet (banner de cookies, página de erro e 'data is refreshing' = trocar). 
SKILLS yt- (regra do Rod, 30/11/2026): tudo que for de vídeo passa pelas skills yt-* em $HOME/.claude/skills/; leia o SKILL.md de cada uma antes de usar. (a) yt-script: escreva 3 ganchos e rode python3 $HOME/.claude/skills/yt-script/hookscore.py --hook 'frase' em cada um; fique com o de maior nota e reescreva se o veredito for WEAK. (b) yt-package: rode python3 $HOME/.claude/skills/yt-package/title.py --title 'título' --thumb 'texto da capa' e corrija o que ele marcar (60 caracteres no desktop, 40 no celular, capa sem repetir o título, até 3 palavras). (c) yt-seo: descrição, tags e a frase que a pessoa digita. (d) yt-chapters: capítulos a partir da transcrição, validados pelas regras do YouTube (python3 $HOME/.claude/skills/yt-chapters/chapters.py transcript.srt). Se for o caso, yt-plan para ligar este longo aos Shorts da semana, e yt-shorts para sugerir os cortes. (e) se houver export de retenção do Studio, yt-retention. (f) grave no JSON de resultado as notas do hookscore e do title.py e a lista das skills yt- usadas.
PROJETO (27/11/2026): este canal tem projeto próprio em $STUDIO/marcas/aprendayoutube, public/aprendayoutube e out/aprendayoutube, com a identidade do banner do canal (magenta, forma amarela, play). NUNCA use código, mídia, mascote ou cores de marcas/phanterai ou public/phanterai. Todo script de episódio roda com MARCA=aprendayoutube (já exportada).
1. Tema (regra do Rod, 23/11/2026): TODO vídeo do canal Aprenda YouTube é sobre CRESCER NO YOUTUBE e GERENCIAR CANAIS DO YOUTUBE (com inteligência artificial como aliada, mas o assunto abrange tudo que é crescimento no YouTube, não só IA: ideia e nicho, título e capa, roteiro e retenção, SEO, Shorts, algoritmo, análise de métricas, rotina e automação do canal, monetização). Escolha você mesmo, sem esperar aprovação. Pesquise os melhores temas nos MELHORES e MAIS FAMOSOS canais do nicho de YouTube, de preferência gringos (passo 1 da skill, sem vidIQ, usando as skills yt-*, ex.: yt-viral), escolha o melhor candidato e confira em $STUDIO/public/aprendayoutube/episodes/long-videos/ e nos longos antigos de $STUDIO/public/phanterai/episodes/long-videos/ que o tema ainda não foi feito. Nunca repita tema. Tema de IA genérico sem relação com crescer ou gerenciar canal NÃO entra neste canal.
IDENTIDADE (obrigatória, definida pelo Rod em 23/11/2026): leia $STUDIO/marcas/aprendayoutube/identidade/tom-e-editorial.md e $STUDIO/marcas/aprendayoutube/identidade/visual.md ANTES de escolher o tema e escrever. Tom do Cobaia Honesto, PRA FRENTE e com energia, narração em frases curtas com exclamações e a moldura da conquista pequena, mais HUMOR LEVE com piadas e memes de heróis, animes, desenhos e Power Rangers só na fala, no texto animado e nas peças da marca (sem mascote), sem usar cena ou áudio protegido (veja as seções Tom e energia e Humor e memes do arquivo) (leve, bem-humorado, autoironia, sem pose de guru), título curto com contraste, quadro fixo (Garimpo da Semana ou Mito vs. Realidade; Teste na Prática só com os números reais de $STUDIO/marcas/aprendayoutube/dados-canal-2026-11-22.md, nunca invente nem arredonde resultado). Isso vale acima das regras de duração e tom da skill: longo de 5 a 7 min, Short de 30 a 50 s. Sobre a regra do público leigo/Claude Desktop: aplique só quando o vídeo usar uma ferramenta.
2. Valide o método na fonte oficial ANTES de escrever (passo 2 da skill). Se não der para confirmar em fonte primária, NÃO gere narração, NÃO renderize e NÃO publique: grave o motivo no arquivo de resultado e encerre.
3. NÃO faça rascunho. Pule o passo 11 (render a 0,5 e envio ao Rod). Depois dos stills conferidos e corrigidos, vá direto para a versão final em 1080p (passo 13), capa, pacote e upload agendado.
CAPAS (regra do Rod, 27/11/2026): siga $STUDIO/docs/capas.md à risca: pesquise thumbs virais do nicho e do tema com scripts/capa-pesquisa.py (método yt-viral) e OLHE as folhas, escreva capas.json com 3 ideias diferentes (uma delas livre, desenhada do zero para este vídeo), rode node scripts/long-capa.mjs <slug> out/aprendayoutube/long-videos/<slug>/capa.jpg --canal=aprenda, confira capa-folha.jpg e commite marcas/aprendayoutube/capas-historico.json e a capa livre. Suba a capa A (a ideia mais forte, nunca um modelo fixo). Envie as 3 para o WhatsApp do Rod com node scripts/enviar-whats.mjs \"Capas do vídeo <título>: A, B e C. Responda a letra\" capa-a.jpg capa-b.jpg capa-c.jpg. Se o Rod responder a letra, troque com yt-upload.mjs thumb. Vídeo para público leigo: Claude Desktop, sem terminal (ver regras inegociáveis da skill).
4. Siga todas as regras de tom, visual, áudio e sincronismo da skill (passos 3 a 10 e 12). Gaste crédito de voz uma vez só, depois de fechar o texto.
5. Se na hora de subir faltar menos de 10 minutos para $PUBLISH_AT (ou já tiver passado), agende para 15 minutos depois do momento atual.
6. Nunca refaça nem republique o que já foi publicado ou agendado. Antes de subir, confira na API do canal se o slug/título já existe.
7. Memória do servidor: render sempre com a concorrência padrão do long-render.mjs, nunca rode dois renders ao mesmo tempo.
8. Depois de agendar, confira na API e faça commit + push do código novo por nome de arquivo (nunca mídia nem renders).
ARTIGO NO BLOG (regra do Rod, 30/11/2026: todo video gera um artigo, agendado no MESMO horario do video; sem cron e sem consultar o YouTube). Logo depois do upload agendado, com o ID do video e o publishAt que voce enviou ao YouTube: (1) ESCOLHA 1 a 2 secoes do artigo (titulos h2) e o que cada uma transmite; (2) escreva out/phanterai/blog/<VIDEO_ID>/article.json no schema scripts/blog-article.schema.json (minimo 500 palavras, passo a passo, link do video, todos os links da descricao, nada inventado) COM o campo imagens: 1 a 2 fotos, cada uma ligada a uma secao h2 (secao = indice do h2 a partir de 0), com busca (termos do Pexels em ingles, concretos, sobre a ideia daquela secao; nunca genericos como technology) e alt (descricao em portugues ligada ao conteudo da secao); NAO ponha img/figure no HTML, o script insere; (3) rode: python3 -I scripts/blog-agendar.py <VIDEO_ID> --publish-at <o mesmo publishAt enviado ao YouTube, com fuso> --canal aprenda --descricao-arquivo <arquivo com a descricao do video> --episodio <pasta do episodio>. Ele cria o artigo agendado no mesmo horario (o proprio blog publica na hora do video), com o embed do video e o link do artigo no comeco da descricao. Registre blog_url, blog_status e description_linked no resultado. Se falhar (codigo diferente de 0), preserve o video e registre blog_pendente com o motivo; nao reenvie o video.
9. Ao terminar, grave $FEITO com: slug, titulo_final, fontes (urls), horario_agendado, id e link do YouTube, e \"status\" (\"agendado\", \"publicado\" ou \"nao_publicado\" com o motivo). Grave esse arquivo mesmo em caso de falha."

PROMPT="${PROMPT//\/root\/phanterai_studio/$STUDIO}"
PROMPT="${PROMPT//\/root\//$HOME/}"
if [ "$DRY" = "--dry-run" ]; then
  echo "== $DATA =="; echo "$PROMPT"; exit 0
fi

if ok; then log "vídeo longo de $DATA já agendado/publicado ($FEITO); não refaço"; exit 0; fi
if [ "$DRY" = "--prompt" ]; then printf '=== PROMPT ===\n%s\n' "$PROMPT"; exit 0; fi

# Compartilha o lock dos reels: render pesado e reels não rodam juntos (3 processos já estouraram a memória).
exec 9>"$REELDIR/.lock"
if ! flock -w 3600 9; then log "outro render ainda rodando depois de 60 min; desisti de $DATA"; exit 1; fi

MAX=2   # tentativas seguidas, de até 2h cada
cd "$STUDIO"
RC=1
for T in $(seq 1 $MAX); do
  log "iniciando vídeo longo $DATA, tentativa $T/$MAX (publishAt $PUBLISH_AT)"
  P="$PROMPT"
  if [ "$T" -gt 1 ]; then P="$PROMPT

ATENÇÃO: esta é a tentativa $T de $MAX. A anterior falhou (ver $LOG e $FEITO.tentativa$((T-1))). Reaproveite o que já existe na pasta do episódio (roteiro, voz, prints), corrija a causa da falha e termine o processo. Se o vídeo deste dia já estiver agendado no YouTube, não suba outro: só grave o resultado."; fi
  set +e
  timeout 2h "$STUDIO/scripts/claude-roteado.sh" claude "$P" >>"$LOG" 2>&1
  RC=$?
  set -e
  log "claude terminou com código $RC (tentativa $T)"
  if [ ! -e "$FEITO" ]; then
    printf '{"slug": "%s", "status": "nao_publicado", "motivo": "o Claude encerrou (codigo %s) sem gravar resultado; ver %s"}\n' "$DATA" "$RC" "$LOG" >"$FEITO"
  fi
  if ok; then log "vídeo longo $DATA ok"; exit 0; fi
  [ "$T" -lt "$MAX" ] && mv -f "$FEITO" "$FEITO.tentativa$T"
done
log "vídeo longo $DATA NÃO foi agendado depois de $MAX tentativas"
exit 1
