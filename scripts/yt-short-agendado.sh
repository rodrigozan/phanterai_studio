#!/usr/bin/env bash
# yt-short-agendado.sh - Shorts do Aprenda YouTube: o MESMO vídeo vai para o YouTube e para o Instagram @aprendayoutube (regra do Rod, 25/11/2026). Regra de tema do Rod, 23/11/2026:
# todo conteúdo do canal é sobre crescer no YouTube e gerenciar canais (IA como aliada, mas abrangendo tudo de crescimento).
# Dois Shorts por dia, 10:00 e 17:00 de Brasília. Tema escolhido pelo Claude, sem calendário.
#   scripts/yt-short-agendado.sh 10:00 [--dry-run]     DATA=AAAA-MM-DD simula outro dia
set -euo pipefail
[ "$(id -u)" != 0 ] || export HOME=/root
export PATH="$HOME/.local/bin:/root/.nvm/versions/node/v22.23.3/bin:/usr/local/bin:/usr/bin:/bin"
STUDIO="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
export MARCA=aprendayoutube   # projeto próprio do canal: marcas/, public/ e out/aprendayoutube
LOGDIR="$STUDIO/out/$MARCA/agendador-yt-shorts"
REELDIR="$STUDIO/out/phanterai/agendador"   # lock de render COMUM às marcas (dois renders juntos estouram a memória)
HORA="${1:?informe o horário, ex.: 10:00}"
DRY="${2:-}"
DATA="${DATA:-$(TZ=America/Sao_Paulo date +%F)}"
case "$HORA" in 10:00|17:00) ;; *) echo "$HORA fora da grade (só 10:00 e 17:00)"; exit 0;; esac
mkdir -p "$LOGDIR"
ID="$DATA-${HORA/:/}"; LOG="$LOGDIR/$ID.log"; FEITO="$LOGDIR/$ID.json"
PUBLISH_AT="$(date -u -d "$DATA $HORA -03:00" +%Y-%m-%dT%H:%M:%SZ)"
ok() { [ -e "$FEITO" ] && python3 -I -c 'import json,sys; sys.exit(0 if json.load(open(sys.argv[1])).get("status") in ("agendado","publicado") else 1)' "$FEITO" 2>/dev/null; }
log() { echo "[$(TZ=America/Sao_Paulo date '+%F %T')] $*" | tee -a "$LOG"; }

AGENDA="$STUDIO/marcas/aprendayoutube/calendario/agenda.json"
PLANO="$(python3 -I - "$AGENDA" "$DATA" "$HORA" "short" <<'PY' 2>/dev/null || true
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

PROMPT="Rodada agendada de Short do canal Aprenda YouTube. Ninguém está acompanhando: não faça perguntas, decida e registre.

Use a skill make-reels-aprendayoutube (formato vertical, voz do Rod, motion graphics, legendas curtas, gancho forte nos 5 primeiros segundos) para criar, renderizar e agendar UM Short.

Short de hoje
- Publicação: $DATA às $HORA de Brasília (UTC-3) = publishAt $PUBLISH_AT, private + publishAt, canal Aprenda YouTube
- Slug: yt-short-$ID-<tema-curto>
$PLANO

Regras desta rodada
TEMA VIRAL, NÃO DOCUMENTAÇÃO (regra do Rod, 01/12/2026, vale acima de qualquer regra de 'documentação' antiga): o vídeo tem de trazer visitantes que ENGAJAM, assistem até o fim e se inscrevem. Tema = curiosidade e o que está viralizando (outlier do yt-viral, pergunta que desperta curiosidade, resultado concreto, comparação, número que surpreende, tutorial que a pessoa quer copiar). A página de ajuda, o blog e as políticas do YouTube servem SÓ para conferir o fato e para o print; nunca são o tema, e o vídeo nunca soa como leitura de documentação. Se o tema planejado veio de documentação (origem 'documentacao'), reescreva-o como curiosidade ou troque por um outlier do yt-viral de hoje, e registre a troca. MÍDIA OBRIGATÓRIA (regra do Rod, 01/12/2026): o Short NÃO pode ser só motion do Remotion; use prints reais e fotos ou vídeos do Pexels em pelo menos 3 momentos. Todo site ou serviço citado na fala aparece com PRINT real da página (Playwright, com zoom no número ou botão citado) na palavra falada; todo canal citado aparece com a página do canal rolando em clipe MUDO de 4 s e/ou a miniatura oficial do vídeo; use fotos e vídeos do Pexels (API em .env, 'node scripts/long-broll.js <slug>' com broll.json: videos, fotos, prints, paginas, miniaturas) onde a fala é sobre pessoas e emoção. NUNCA use o áudio de um vídeo de terceiros e nunca mais de 5 s de um vídeo do canal; nada de clipe de vídeo de canal com som (para não levar strike). O player do YouTube bloqueia a gravação a partir do servidor (pedido anti-bot): NÃO tente contornar; use a gravação da página ('node scripts/long-clipe-canal.mjs pagina <url> 4 <saida.mp4>'), a miniatura ou um clipe mudo que o Rod tenha mandado em clipes/. Leia os números DOS PRINTS do dia (vidIQ e similares mudam todo dia), cite como 'segundo <fonte>' e NÃO comente se a fonte é empresa, amostra ou interesse comercial. Confira os prints em contact sheet (banner de cookies, página de erro e 'data is refreshing' = trocar). 
SKILLS yt- (regra do Rod, 30/11/2026): tudo que for de vídeo passa pelas skills yt-* em $HOME/.claude/skills/; leia o SKILL.md de cada uma antes de usar. (a) yt-script: escreva 3 ganchos e rode python3 $HOME/.claude/skills/yt-script/hookscore.py --hook 'frase' em cada um; fique com o de maior nota e reescreva se o veredito for WEAK. (b) yt-package: rode python3 $HOME/.claude/skills/yt-package/title.py --title 'título' --thumb 'texto da capa' e corrija o que ele marcar (60 caracteres no desktop, 40 no celular, capa sem repetir o título, até 3 palavras). (c) yt-seo: descrição, tags e a frase que a pessoa digita. (d) se o tema planejado tiver derivado_do_longo, use yt-shorts sobre o roteiro e a transcrição desse longo. (e) se houver export de retenção do Studio, yt-retention. (f) grave no JSON de resultado as notas do hookscore e do title.py e a lista das skills yt- usadas.
PROJETO (27/11/2026): este canal tem projeto próprio em $STUDIO/marcas/aprendayoutube, public/aprendayoutube e out/aprendayoutube, com a identidade do banner do canal (magenta, forma amarela, play). NUNCA use código, mídia, mascote ou cores de marcas/phanterai ou public/phanterai. Todo script de episódio roda com MARCA=aprendayoutube (já exportada).
1. DESTINO (regra do Rod, 25/11/2026): o MESMO vídeo, criado uma vez, vai para o YouTube (canal Aprenda YouTube) E para o Instagram @aprendayoutube, no mesmo horário. NUNCA publique em @phanteraicreative nem em outra conta do Instagram: o @phanteraicreative é só de conteúdo de IA, feito por outro agendador. Veja o passo 7b.
2. TEMA (regra do Rod, 23/11/2026): só CRESCER NO YOUTUBE e GERENCIAR CANAIS DO YOUTUBE (com IA como aliada, mas abrangendo tudo de crescimento no YouTube, não só IA: nicho, título e capa, roteiro, retenção, SEO, Shorts, algoritmo, métricas, rotina e automação do canal, monetização). Pesquise os melhores temas nos MELHORES e MAIS FAMOSOS canais do nicho, de preferência gringos (skills yt-*, ex.: yt-viral e yt-shorts, sem vidIQ). O que originou o tema é só pista: não copie roteiro, texto nem imagem. Confira em $STUDIO/out/$MARCA/agendador-yt-shorts/ e nos Shorts já publicados do canal que o tema não se repete.
IDENTIDADE (obrigatória, definida pelo Rod em 23/11/2026): leia $STUDIO/marcas/aprendayoutube/identidade/tom-e-editorial.md e $STUDIO/marcas/aprendayoutube/identidade/visual.md ANTES de escolher o tema e escrever. Tom do Cobaia Honesto, PRA FRENTE e com energia, narração em frases curtas com exclamações e a moldura da conquista pequena, mais HUMOR LEVE com piadas e memes de heróis, animes, desenhos e Power Rangers só na fala, no texto animado e nas peças da marca (sem mascote), sem usar cena ou áudio protegido (veja as seções Tom e energia e Humor e memes do arquivo) (leve, bem-humorado, autoironia, sem pose de guru), título curto com contraste, quadro fixo (Garimpo da Semana ou Mito vs. Realidade; Teste na Prática só com os números reais de $STUDIO/marcas/aprendayoutube/dados-canal-2026-11-22.md, nunca invente nem arredonde resultado). Isso vale acima das regras de duração e tom da skill: longo de 5 a 7 min, Short de 30 a 50 s. Sobre a regra do público leigo/Claude Desktop: aplique só quando o vídeo usar uma ferramenta.
3. Confira cada fato e número em fonte primária (documentação oficial do YouTube, Creator Insider, dados do próprio canal). Se não confirmar, NÃO gere narração, NÃO renderize e NÃO publique: grave o motivo e encerre.
4. Siga a Direção visual da skill: interface recriada em motion graphics, algo mudando a cada 0,5 a 1 s, legendas de 1 a 3 palavras, 2 ou 3 reações com as peças da marca (forma amarela, play, caixa amarela; sem mascote), 40 a 60 s, sem print, sem imagem/vídeo de IA, sem crédito escrito no vídeo. Roteiro com a ESTRUTURA PESQUISADA para este tema (regra do Rod, 29/11/2026: todos os reels saíam em \"X itens, o último é o melhor\" e isso é lido como conteúdo em lote). Siga a seção \"Estrutura do roteiro\" da skill: analise 5 a 10 vídeos de referência do assunto, proponha 2 ou 3 estruturas, escolha a que serve ao conteúdo, grave o bloco \`estrutura\` em data/scenes.json e NÃO repita a estrutura dos 5 últimos Shorts do canal (confira os scenes.json recentes em public/aprendayoutube/episodes/shorts-reels-tiktok; os anteriores a 29/11 contam como lista). Lista numerada só se o conteúdo for mesmo uma lista de itens independentes (no máximo 1 a cada 4 reels), nunca com \"o último é o melhor\". Varie também a fórmula do gancho e a forma do CTA. Narração ElevenLabs uma única vez (eleven_v4, stability 0.5, sem style/speed). Música aleatória conforme a skill.
5. Se faltar menos de 10 minutos para $PUBLISH_AT (ou já tiver passado), agende para 15 minutos depois do momento atual.
6. Nunca refaça nem republique o que já foi publicado ou agendado; confira na API do canal antes.
7. Depois do upload, capa e descrição (padrão: tags/keywords, 'Você também pode gostar de:', 5 hashtags no fim). ARTIGO NO BLOG (regra do Rod, 30/11/2026: todo video gera um artigo, agendado no MESMO horario do video; sem cron e sem consultar o YouTube). Logo depois do upload agendado, com o ID do video e o publishAt que voce enviou ao YouTube: (1) ESCOLHA 1 a 2 secoes do artigo (titulos h2) e o que cada uma transmite; (2) escreva out/phanterai/blog/<VIDEO_ID>/article.json no schema scripts/blog-article.schema.json (minimo 500 palavras, passo a passo, link do video, todos os links da descricao, nada inventado) COM o campo imagens: 1 a 2 fotos, cada uma ligada a uma secao h2 (secao = indice do h2 a partir de 0), com busca (termos do Pexels em ingles, concretos, sobre a ideia daquela secao; nunca genericos como technology) e alt (descricao em portugues ligada ao conteudo da secao); NAO ponha img/figure no HTML, o script insere; (3) rode: python3 -I scripts/blog-agendar.py <VIDEO_ID> --publish-at <o mesmo publishAt enviado ao YouTube, com fuso> --canal aprenda --descricao-arquivo <arquivo com a descricao do video> --episodio <pasta do episodio>. Ele cria o artigo agendado no mesmo horario (o proprio blog publica na hora do video), com o embed do video e o link do artigo no comeco da descricao. Registre blog_url, blog_status e description_linked no resultado. Se falhar (codigo diferente de 0), preserve o video e registre blog_pendente com o motivo; nao reenvie o video.
7b. INSTAGRAM @aprendayoutube (mesmo vídeo do YouTube, não renderize outro). Autentique na API do phantertools (http://127.0.0.1:3930/api) com Authorization: Bearer <conteúdo de /root/.config/phantertools/operator.key> e liste GET /instagram/accounts. Use SOMENTE a conta com username \"aprendayoutube\" e status \"connected\". Se ela não existir ou não estiver conectada, NÃO use nenhuma outra conta: pule o Instagram, grave instagram_status \"nao_publicado\" com o motivo (\"conta @aprendayoutube nao conectada\") e siga; o YouTube não depende disso. Se existir: POST /media (vídeo), espere conversionStatus pronto, POST /media (capa JPEG), POST /posts com type reel, status scheduled, scheduledAt = $PUBLISH_AT, a mesma legenda do YouTube com as 5 hashtags no fim, seoTitle, seoKeywords e coverMediaId (fluxo da skill make-reels-phanterai, passo Publicar). Antes de criar, confira em GET /posts que este slug ainda não foi agendado nessa conta (não repita). Se faltar menos de 5 minutos para o horário, agende 6 minutos depois do momento atual, e o YouTube no mesmo instante.
8. Grave $FEITO com: slug, titulo_final, fontes, horario_agendado, id e link do YouTube, instagram_status (\"agendado\", \"publicado\" ou \"nao_publicado\" com o motivo), instagram_post_id e \"status\" (\"agendado\", \"publicado\" ou \"nao_publicado\" com o motivo; o status geral depende só do YouTube), mesmo em caso de falha."

PROMPT="${PROMPT//\/root\/phanterai_studio/$STUDIO}"
PROMPT="${PROMPT//\/root\//$HOME/}"
if [ "$DRY" = "--dry-run" ]; then echo "== $ID =="; echo "$PROMPT"; exit 0; fi
if ok; then log "short $ID já agendado/publicado; não refaço"; exit 0; fi
if [ "$DRY" = "--prompt" ]; then printf '=== PROMPT ===\n%s\n' "$PROMPT"; exit 0; fi
mkdir -p "$REELDIR"; exec 9>"$REELDIR/.lock"
if ! flock -w 18000 9; then log "outro render ainda rodando depois de 5h; desisti de $ID"; exit 1; fi
MAX=3; cd "$STUDIO"
for T in $(seq 1 $MAX); do
  log "iniciando $ID, tentativa $T/$MAX"
  P="$PROMPT"
  [ "$T" -gt 1 ] && P="$PROMPT

ATENÇÃO: tentativa $T de $MAX. A anterior falhou (ver $LOG e $FEITO.tentativa$((T-1))). Reaproveite o que existe, corrija a causa e termine. Se já estiver agendado no YouTube, não suba outro: só grave o resultado."
  set +e; timeout 40m "$STUDIO/scripts/claude-roteado.sh" claude "$P" >>"$LOG" 2>&1; RC=$?; set -e
  log "claude terminou com código $RC (tentativa $T)"
  [ -e "$FEITO" ] || printf '{"slug": "%s", "status": "nao_publicado", "motivo": "o Claude encerrou (codigo %s) sem gravar resultado; ver %s"}\n' "$ID" "$RC" "$LOG" >"$FEITO"
  if ok; then log "short $ID ok"; exit 0; fi
  [ "$T" -lt "$MAX" ] && mv -f "$FEITO" "$FEITO.tentativa$T"
done
log "short $ID NÃO foi agendado depois de $MAX tentativas"; exit 1
