#!/usr/bin/env bash
# calendario-reels-phanterai.sh - monta o calendário de reels da PhanterAI da próxima semana (14 vagas: 07:00 e 12:00).
# Só planeja: grava as entradas em marcas/phanterai/calendario/reels.json (status "pendente"); quem produz é o reel-agendado.sh.
# Regra do Rod (30/11/2026): pelo menos 4 reels por semana que ENSINAM a fazer algo com IA (tipo "tutorial"), escolhidos
# entre tutoriais que já viralizaram.
#
#   scripts/calendario-reels-phanterai.sh --prompt     imprime o prompt (a rotina do OpenBot executa)
#   scripts/calendario-reels-phanterai.sh --dry-run    mostra o período e o prompt, sem gravar nada
#   DATA_INICIO=AAAA-MM-DD DIAS=7 FORCAR=1 scripts/calendario-reels-phanterai.sh --prompt
set -euo pipefail
[ "$(id -u)" != 0 ] || export HOME=/root
STUDIO="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
CAL="$STUDIO/marcas/phanterai/calendario/reels.json"
VAULT="$HOME/obsidian/brainiac/pauta/phanterai"
MODO="${1:---prompt}"
export CAL STUDIO VAULT MODO

python3 -I - <<'PY'
import json, os, sys
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

cal_path, studio, vault = os.environ["CAL"], os.environ["STUDIO"], os.environ["VAULT"]
modo = os.environ["MODO"]
cal = json.load(open(cal_path))
hoje = datetime.now(ZoneInfo("America/Sao_Paulo")).date()
ultima = max(date.fromisoformat(r["data"]) for r in cal["reels"])
dias = int(os.environ.get("DIAS", "7"))
inicio = date.fromisoformat(os.environ["DATA_INICIO"]) if os.environ.get("DATA_INICIO") else max(hoje + timedelta(days=1), ultima + timedelta(days=1))
fim = inicio + timedelta(days=dias - 1)
semana = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"]

if not os.environ.get("FORCAR") and not os.environ.get("DATA_INICIO") and ultima >= hoje + timedelta(days=6):
    print(f"O calendário já cobre até {ultima} (hoje é {hoje}); não há o que planejar agora.")
    sys.exit(0)

grade = []
d = inicio
while d <= fim:
    grade.append(f"- {d.isoformat()} ({semana[d.weekday()]}): 07:00 e 12:00")
    d += timedelta(days=1)
grade = "\n".join(grade)
vagas = dias * 2
dom = [x for x in (inicio + timedelta(days=i) for i in range(dias)) if x.weekday() == 6]
resumo = (f"- O domingo {dom[0].isoformat()} às 12:00 é o \"Resumo da semana no Universo da IA\" (tipo \"resumo\"), como nas semanas anteriores.\n" if dom else "")

prompt = f"""Você é a Piper e vai montar o CALENDÁRIO DE REELS da PhanterAI Creative (@phanteraicreative) do Rod, dono da Phanter AI, para {inicio.isoformat()} a {fim.isoformat()}. Português, direto. Rodada agendada: ninguém está acompanhando, não faça perguntas, decida e registre. Só planejamento: não crie roteiro, narração, imagem, vídeo e não publique nada.

Vagas ({vagas}, horário de Brasília):
{grade}

REGRA DO ROD (30/11/2026): pelo menos 4 reels da semana precisam ENSINAR as pessoas a fazer algo com IA (campo "tipo": "tutorial"). Em dias diferentes, misturando 07:00 e 12:00, nunca dois tutoriais em sequência no mesmo dia. O resto é notícia ou novidade verificada ("tipo": "noticia").
{resumo}
REGRA DO ROD (30/11/2026): para tudo que for de vídeo, use as skills yt-* em /root/.claude/skills/ (yt-plan para a forma da semana, yt-viral para os tutoriais virais, yt-script e yt-package nos títulos e ganchos, yt-seo na descrição). Leia o SKILL.md de cada uma e cite no fim quais usou. Rode python3 /root/.claude/skills/yt-package/title.py --title "..." em cada título e ajuste o que ele marcar.

1. DEDUP
Leia {cal_path} (títulos e slugs dos últimos 30 dias) e as pautas de {vault}/ dos últimos 7 dias (a pauta diária é a fonte das notícias; confira o que o arquivo marca com ⚠️ antes de usar). Não repita tema, ferramenta nem estrutura dos últimos reels.

2. TUTORIAIS VIRAIS (skill yt-viral, em /var/lib/openbot/.claude/skills/yt-viral/; só listagens públicas, sem login, sem vidIQ, sem API paga)
- Junte {vault}/canais.json e {studio}/marcas/phanterai/calendario/canais-tutoriais.json. Para cada canal, colete os vídeos recentes pelo feed https://www.youtube.com/feeds/videos.xml?channel_id=ID (título, views em media:statistics, URL, data; no mínimo 4 vídeos por canal). yt-dlp não está instalado; não tente instalar. Você pode acrescentar 5 a 10 canais de tutorial de IA (inglês ou português) ao canais-tutoriais.json, mas só depois de conferir o channel_id na página do canal e no título do feed.
- Monte collected.json e rode python3 /var/lib/openbot/.claude/skills/yt-viral/swipe.py collected.json --min 1.5. Das saídas, fique só com os que ENSINAM: título com "how to", "tutorial", "step by step", "build", "make", "create", "automate", "workflow", "guide", "full course", "free", "in N minutes", ou equivalente em português ("como", "passo a passo", "grátis", "do zero"). Ordene pelo múltiplo sobre a mediana do próprio canal, não por views brutas.
- Faça também pelo menos 3 buscas na web por tutoriais de IA que viralizaram na última semana (inglês e português; Instagram, YouTube e TikTok públicos, sem login).
- Escolha os tutoriais pelo tema e pelo formato. NÃO copie roteiro, texto, imagem nem a ordem dos passos de ninguém: o reel é nosso, feito na fonte primária.

3. REQUISITOS DE UM TUTORIAL (descarte o que não cumprir)
- Resultado concreto numa frase ("ao final você tem X pronto"). Cabe em 40 a 60 segundos: no máximo 5 passos mostrados.
- Cada passo conferido na fonte primária (documentação oficial, README do repositório, página do produto), e a ferramenta tem de existir e funcionar como dito. Diga no campo "custo" se é grátis, tem plano grátis ou é pago. Se não confirmar, troque o tema.
- Nada de promessa de ganho ("fature R$ X"), nada de "segredo", nada que dependa de conta de terceiros sem aviso.
- Acessível a iniciante: nada que exija programar, a não ser que o título diga.

4. NOTÍCIAS (as vagas que sobram)
Use a pauta diária e o que ela confirma em fonte primária; sinal de origem é só pista, nunca fonte. Todo número do título precisa ser conferido na fonte antes de narrar; se não der, a vaga vira tutorial ou outra notícia.

5. ENTREGA
a) Acrescente as {vagas} entradas ao fim de "reels" em {cal_path}, SEM mexer nas existentes e preservando o estilo do arquivo (indentação de 2 espaços, UTF-8, ensure_ascii=False). Cada entrada: data, hora, slug (reel-AAAA-MM-DD-HHMM-assunto-curto, minúsculas e hífen), titulo, promessa, sinal (o que originou e o múltiplo, se houver), referencia (URL), tipo ("tutorial", "noticia" ou "resumo"), status "pendente". Nos tutoriais acrescente ainda: ferramenta, custo, passos (lista curta, 3 a 5 itens, só o nome de cada passo) e fonte_primaria (URLs).
b) Releia o arquivo com json.load para confirmar que continua válido e que a semana tem pelo menos 4 entradas com "tipo": "tutorial".
c) Grave {studio}/marcas/phanterai/calendario/semana-{inicio.isoformat()}.md com uma tabela (dia, horário, tipo, tema, sinal) e uma frase sobre cada tutorial dizendo de qual tutorial viral veio o tema.
d) Não faça commit nem push. No chat, responda só com o caminho dos arquivos, a lista dos tutoriais e o que ficou com ⚠️.
"""
prompt = prompt.replace("/root/", os.environ["HOME"] + "/")
if modo == "--dry-run":
    print(f"== {inicio} a {fim} ({vagas} vagas) ==")
print("=== PROMPT ===")
print(prompt)
PY
