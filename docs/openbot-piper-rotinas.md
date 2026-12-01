# Rotinas da Piper (OpenBot): Aprenda YouTube e PhanterAI

Dona única: Piper. Nenhum outro agente cria, roda ou edita estas rotinas, nem usa as chaves delas.

## Como criar

Crie as 10 rotinas abaixo com `create_routine`, fuso `America/Sao_Paulo`, **desativadas**. Se uma já existir com o mesmo nome, atualize em vez de duplicar. Só ative quando o Rod mandar: o cron antigo (Hermes) precisa ser pausado antes, senão o vídeo sai duas vezes.

| Nome | Quando (Brasília) | Comando |
|---|---|---|
| pauta-aprendayoutube | todo dia 07:01 | `bash scripts/pauta-aprendayoutube.sh --prompt` |
| pauta-phanterai | todo dia 07:11 | `bash scripts/pauta-phanterai.sh --prompt` |
| reel-phanterai-07h | todo dia 03:00 | `bash scripts/reel-agendado.sh 07:00 --prompt` |
| reel-phanterai-12h | todo dia 03:30 | `bash scripts/reel-agendado.sh 12:00 --prompt` |
| short-aprenda-10h | todo dia 04:00 | `bash scripts/yt-short-agendado.sh 10:00 --prompt` |
| short-aprenda-17h | todo dia 04:30 | `bash scripts/yt-short-agendado.sh 17:00 --prompt` |
| longo-aprenda | domingo, terça e quinta 23:00 | `bash scripts/video-longo-agendado.sh --prompt` |
| longo-phanteraicreative | segunda e quarta 23:00 | `bash scripts/video-longo-phanteraicreative.sh --prompt` |
| calendario-reels-phanterai | domingo 20:00 | `bash scripts/calendario-reels-phanterai.sh --prompt` |
| calendario-aprendayoutube | domingo 19:00 | `bash scripts/calendario-aprendayoutube.sh --prompt` |

## Instrução de cada rotina

Use este texto, trocando `<COMANDO>` pelo comando da tabela:

> Entre em /var/lib/openbot/OpenBot/Shared/repos/phanterai_studio, rode `git pull --ff-only` e depois `<COMANDO>`.
> Se a saída não tiver a linha `=== PROMPT ===`, não há o que fazer: informe a mensagem do script e encerre sem produzir nada.
> Se tiver, execute você mesma, do começo ao fim, tudo que vem depois dessa linha. As skills citadas estão em /var/lib/openbot/.claude/skills/. Não passe a tarefa a outro agente e não faça perguntas.
> Onde o texto disser /root, use /var/lib/openbot. Nunca imprima chaves.
> Grave o arquivo de resultado que o texto pede, mesmo em falha, e então reporte a falha da rotina.
> Um render por vez. Nunca republique o que já foi publicado ou agendado.

## Teste antes de ativar

Rode uma vez só a pauta de depois de amanhã (só pesquisa, não publica nem gasta crédito):
`DATA_USO=AAAA-MM-DD bash scripts/pauta-phanterai.sh --prompt`

## Estado conhecido

- 30/11/2026, 23h: os 8 jobs do Hermes foram PAUSADOS a pedido do Rod. As 9 rotinas da Piper já estavam ativas no OpenBot: a produção passa a ser dela. Voltar ao Hermes: `hermes cron resume <id>`.
- Resultados e pautas da Piper ainda NÃO voltam sozinhos para o root: `scripts/openbot-voltar.sh` está pronto, mas sem teste e sem cron. Até lá, o relatório matinal e o vault não enxergam o que ela produzir.
- Calendário e tutoriais (30/11/2026): `calendario-reels-phanterai` planeja a semana seguinte (14 vagas, 07:00 e 12:00) e grava em `reels.json`, com pelo menos 4 reels `"tipo": "tutorial"` por semana, escolhidos entre tutoriais virais (yt-viral sobre `canais.json` do vault + `marcas/phanterai/calendario/canais-tutoriais.json` + buscas na web). O `reel-agendado.sh` lê o `tipo` e, nos tutoriais, acrescenta ao prompt as regras de passo a passo conferido na fonte primária. Se o calendário já cobre os próximos 6 dias, o script informa e não gera prompt. Ele não faz commit nem push.
- Calendário do Aprenda YouTube (30/11/2026): `marcas/aprendayoutube/calendario/agenda.json` guarda o tema planejado de cada Short (10:00 e 17:00) e de cada longo (12:16, chave = dia da publicação). `yt-short-agendado.sh` e `video-longo-agendado.sh` leem o arquivo e passam o tema ao Claude como ponto de partida; sem entrada para a data, funcionam como antes (tema pela pauta do dia). A rotina `calendario-aprendayoutube` (domingo 19:00) gera a agenda da semana seguinte, com documentação em ~40% e o resto viral e tutorial.
- Skills yt-* (regra do Rod, 30/11/2026): tudo que for de vídeo, em qualquer marca, passa pelas skills `yt-*` de `~/.claude/skills/` (yt-plan, yt-viral, yt-script, yt-package, yt-shorts, yt-seo, yt-chapters, yt-retention, yt-audit, yt-edit, yt-comment). Os planejadores e os prompts de Short, longo e reel já pedem isso.
- Aprenda YouTube, mudança de rumo (01/12/2026): tema viral e de curiosidade; documentação só confere fato (a regra de 40% de 30/11 foi revogada). Vídeos nunca só de Remotion: prints reais, página de canal rolando em clipe mudo (`scripts/long-clipe-canal.mjs pagina`), miniaturas oficiais e Pexels via `scripts/long-broll.js` (chaves `prints`, `paginas`, `miniaturas`, `videos`, `fotos`). O player do YouTube bloqueia a gravação a partir do servidor (anti-bot); não contornar.
