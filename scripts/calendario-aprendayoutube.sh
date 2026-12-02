#!/usr/bin/env bash
# calendario-aprendayoutube.sh - planeja a semana seguinte do Aprenda YouTube (@aprendayoutube): 2 Shorts por dia (10:00 e 17:00)
# e 1 vídeo longo às 12:16 de segunda, quarta e sexta. Só planeja: grava marcas/aprendayoutube/calendario/agenda.json
# (as rodadas yt-short-agendado.sh e video-longo-agendado.sh leem de lá).
# Regra do Rod (01/12/2026): temas virais e de curiosidade; documentação só confere fato (nunca é o tema). Antes (30/11) eram ~40% de documentação.
# Tudo que for de vídeo passa pelas skills yt-* (yt-plan, yt-viral, yt-script, yt-package, yt-shorts, yt-seo).
#
#   scripts/calendario-aprendayoutube.sh --prompt     imprime o prompt (a rotina do OpenBot executa)
#   scripts/calendario-aprendayoutube.sh --dry-run    mostra o período e o prompt
#   DATA_INICIO=AAAA-MM-DD DIAS=7 FORCAR=1 scripts/calendario-aprendayoutube.sh --prompt
set -euo pipefail
[ "$(id -u)" != 0 ] || export HOME=/root
STUDIO="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
AGENDA="$STUDIO/marcas/aprendayoutube/calendario/agenda.json"
VAULT="$HOME/obsidian/brainiac/pauta/aprendayoutube"
SKILLS="$HOME/.claude/skills"
MODO="${1:---prompt}"
export AGENDA STUDIO VAULT SKILLS MODO

python3 -I - <<'PY'
import json, math, os, sys
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

agenda, studio, vault, skills = (os.environ[k] for k in ("AGENDA", "STUDIO", "VAULT", "SKILLS"))
modo = os.environ["MODO"]
ag = json.load(open(agenda, encoding="utf-8"))
hoje = datetime.now(ZoneInfo("America/Sao_Paulo")).date()
ultima = max(date.fromisoformat(i["data"]) for i in ag["itens"])
dias = int(os.environ.get("DIAS", "7"))
inicio = date.fromisoformat(os.environ["DATA_INICIO"]) if os.environ.get("DATA_INICIO") else max(hoje + timedelta(days=1), ultima + timedelta(days=1))
fim = inicio + timedelta(days=dias - 1)
if not os.environ.get("FORCAR") and not os.environ.get("DATA_INICIO") and ultima >= hoje + timedelta(days=6):
    print(f"A agenda do Aprenda YouTube já cobre até {ultima} (hoje é {hoje}); não há o que planejar agora.")
    sys.exit(0)

nome = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"]
linhas, n_short, n_longo = [], 0, 0
d = inicio
while d <= fim:
    partes = ["Short 10:00", "Short 17:00"]
    n_short += 2
    if d.weekday() in (0, 2, 4):  # publicação de longo: segunda, quarta e sexta, às 12:16
        partes.insert(1, "LONGO 12:16 (criado na véspera às 23:00)")
        n_longo += 1
    linhas.append(f"- {d.isoformat()} ({nome[d.weekday()]}): " + ", ".join(partes))
    d += timedelta(days=1)
grade = "\n".join(linhas)
total = n_short + n_longo
viral_min = max(round(0.5 * total), 3)
tut_min = max(round(0.4 * total), 6)
tut_longo_min = 1 if n_longo else 0

prompt = f"""Você é a Piper e vai montar a AGENDA do canal Aprenda YouTube (@aprendayoutube, YouTube e Instagram) do Rod, da Phanter AI, para {inicio.isoformat()} a {fim.isoformat()}. Português, direto. Rodada agendada: ninguém está acompanhando, não faça perguntas, decida e registre. Só planejamento: não crie roteiro, narração, imagem, vídeo e não publique nada.

REGRA DO ROD (30/11/2026): para tudo que for de vídeo, use as skills yt-* em {skills}/: yt-plan, yt-viral, yt-script, yt-package, yt-shorts, yt-seo (e yt-audit, yt-retention, yt-chapters, yt-edit e yt-comment quando o assunto pedir). Leia o SKILL.md de cada uma antes de usar e cite no fim quais usou.

Vagas ({total}, horário de Brasília): {n_short} Shorts e {n_longo} longos.
{grade}

TEMA do canal (regra do Rod, 23/11/2026): só CRESCER NO YOUTUBE e GERENCIAR CANAIS DO YOUTUBE, com IA como aliada. Leia {studio}/marcas/aprendayoutube/identidade/tom-e-editorial.md (a voz do Cobaia Honesto; o arquivo ~/.claude/youtube/voice.md que a yt-plan pede não existe, e este faz o papel dele) e {studio}/marcas/aprendayoutube/dados-canal-2026-11-22.md (a ÚNICA fonte de número do canal do Rod; nunca invente resultado nem número).

MISTURA OBRIGATÓRIA DA SEMANA (regra do Rod, 01/12/2026, substitui a de 30/11: "não dá para ficar postando vídeo de documentação, é chato e não traz views ou inscritos"). O tema de TODA vaga é viral ou de curiosidade; documentação (Help Center, blog, política do YouTube) só entra como fonte para conferir o fato e fazer print, NUNCA como tema. Dê a cada vaga um campo "origem":
- viral: o tema vem de um outlier medido pelo yt-viral ou de algo que viralizou, reescrito no tom do canal, com um gancho que desperta curiosidade. Pelo menos {viral_min} de {total}.
- tutorial: vídeo que ENSINA A FAZER algo, com passo a passo prático que o canal executa e testa (ferramenta, script, método, recurso do Studio) e que a pessoa quer copiar. REGRA DO ROD (02/12/2026): tutoriais entram na agenda. Pelo menos {tut_min} de {total} vagas, com pelo menos 1 Short de tutorial POR DIA e pelo menos {tut_longo_min} LONGO de tutorial na semana. Título em formato "como fazer" (ex.: "Faça X em 3 passos"), promessa com o resultado, lista "passos" (máx. 5 no Short, 8 no longo) e "custo" (grátis, plano grátis ou pago, conforme a fonte). Um item de tutorial também pode ser viral (outlier "how to") e vale nas duas contas.
- curiosidade: pergunta, comparação ou número que surpreende, com dado de duas fontes (ex.: "qual nicho paga mais em 2027", "quanto paga 1 milhão de views"). O que sobrar.
- ferramenta e dados: repositório ou ferramenta nova, ou dado de terceiro verificável, só se render curiosidade.
Não use "documentacao" como origem. Se um tema só se sustenta como leitura de política ou de página de ajuda, ele não entra.
Mídia de cada item (campo "midia"): liste os prints (URLs das páginas citadas), as páginas de canal a gravar rolando (4 s, mudas), as miniaturas e as buscas do Pexels, para que a rodada de produção rode `long-broll.js`. Nada de vídeo só de animação.

COMO PESQUISAR (só listagens públicas, sem login, sem vidIQ, sem API paga)
1. DEDUP: leia {studio}/marcas/aprendayoutube/calendario/backlog.md (temas adiados que valem reaproveitar) e {agenda} (últimos 30 dias de títulos), as pautas de {vault}/ dos últimos 7 dias e o que já saiu em {studio}/out/aprendayoutube/agendador-yt-shorts/*.json e agendador-longos/*.json. Não repita tema, quadro nem estrutura dos últimos 5.
2. yt-viral (obrigatório): leia {vault}/canais.json, colete os vídeos recentes pelo feed https://www.youtube.com/feeds/videos.xml?channel_id=ID (mínimo de 4 por canal; yt-dlp não está instalado), monte collected.json e rode python3 {skills}/yt-viral/swipe.py collected.json --min 2.0. Dos outliers saem os temas "viral" e boa parte dos "tutorial" (títulos "how to", "como", passo a passo). O múltiplo sobre a mediana do próprio canal é o sinal, e a fórmula é leitura do TÍTULO, não prova do motivo. Troque no canais.json os canais que voltarem vazios (confira o channel_id antes).
3. Novidades do YouTube dos últimos 7 dias (web e Creator Insider): confirme cada fato em fonte primária. Fonte primária só vale para os itens "documentacao".
4. Tutoriais: prefira os que o canal consegue executar de verdade com uma skill ou script do estúdio (yt-viral/swipe.py, yt-script/hookscore.py, yt-package/title.py, yt-retention/retention.py, yt-chapters/chapters.py, yt-edit/deadair.py) ou com um recurso do Studio que você confirmou na página oficial.

FORMA DA SEMANA (yt-plan, adaptada à cadência do Rod): cada longo é a âncora da semana. Até 3 Shorts por semana podem ser CORTES ou ganchos do longo da semana (yt-shorts): marque "derivado_do_longo": "AAAA-MM-DD" (data do longo) e só use se o longo daquele dia já existir na hora do Short. Os demais Shorts nascem de tema próprio. O "Teste na Prática" só usa número do arquivo dados-canal-2026-11-22.md ou de números que o Rod tiver fornecido depois; sem número novo, não crie esse quadro.

CADA ITEM (yt-script, yt-package): título de trabalho de até 60 caracteres (40 se o assunto couber) com número, nome ou data quando existir; rode python3 {skills}/yt-package/title.py --title "..." e ajuste o que ele marcar. Escreva a promessa em uma frase, 2 a 4 fatos a conferir, as fontes, o sinal que originou o tema, a ressalva (⚠️ para o que só foi visto em notícia, repositório ou título de vídeo) e as skills yt-* que a rodada deve usar. O gancho falado e sua nota (hookscore.py) ficam para a rodada de produção.

ENTREGA
a) Acrescente os {total} itens ao fim de "itens" em {agenda}, SEM mexer nos existentes, preservando o estilo (indentação de 2 espaços, UTF-8, ensure_ascii=False). Campos de cada item: data, hora (Short "10:00" ou "17:00"; longo "12:16" na data de PUBLICAÇÃO), formato ("short" ou "longo"), quadro, titulo, promessa, fatos (lista), fontes (lista), sinal, observacao, origem, skills (lista de yt-*), yt_check (titulo_caracteres e title_py_score; não grave nota de hookscore do título, porque ela mede a frase falada) e, se for o caso, derivado_do_longo.
b) Releia o arquivo com json.load e confirme: {total} novos itens, todas as datas e horas da grade, a conta das origens dentro da regra.
c) Grave {studio}/marcas/aprendayoutube/calendario/youtube-semana-{inicio.isoformat()}.md com tabela de longos, tabela de Shorts, a conta das origens, o que ficou de fora e as skills yt-* usadas.
d) Não faça commit nem push. No chat, responda só com os arquivos, a conta das origens e o que ficou com ⚠️.
"""
prompt = prompt.replace("/root/", os.environ.get("HOME", "/root") + "/")
if modo == "--dry-run":
    print(f"== {inicio} a {fim} ({n_short} Shorts, {n_longo} longos) ==")
print("=== PROMPT ===")
print(prompt)
PY
