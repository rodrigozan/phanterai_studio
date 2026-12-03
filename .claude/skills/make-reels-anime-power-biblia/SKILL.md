---
name: make-reels-anime-power-biblia
description: Cria, renderiza, valida e agenda um Reels vertical do Anime Power Bíblia (história do Novo Testamento em anime shonen cel-shaded, cerca de 60 s, sem narrador, cerca de 20 cenas com câmera animada no ffmpeg, cartelas curtas, trilha instrumental, acabamento Shotcraft) no Instagram @animepowerbiblia e no YouTube Anime Power Biblia. Use quando o Rod pedir "reels do anime bíblico", "vídeo do Anime Power Bíblia", "make reels anime power bíblia" ou uma história bíblica em anime.
---

# Make Reels Anime Power Bíblia

Um executor só faz tudo, na ordem abaixo. Origem: fluxo `anime-power-biblia` do phanterclaw (não alterar o phanterclaw; dele só se roda o Shotcraft).

## Onde ficam as coisas (studio: `/var/lib/openbot/OpenBot/Shared/repos/phanterai_studio`)

- Marca: `marcas/anime-power-biblia/` (`marca.json`, `PROMPTS.md`, `scripts/`).
- Rodada: `out/anime-power-biblia/rotina/<AAAA-MM-DD-HHMM>/` (tudo do vídeo fica aqui).
- Trilha: `public/anime-power-biblia/music/Daniel.mp3` (exclusiva desta marca).
- Temas usados: `/root/obsidian/brainiac/conhecimento/wiki/anime-power-biblia-temas.md`.
- Modelo de formato: `out/anime-power-biblia/daniel-loes.mp4` (olhar os quadros com ffmpeg antes).
- Contas: Instagram `@animepowerbiblia`; YouTube `UCSSTh2ZUHq_lsYhz2t4MyPA` (pt-BR).

## Regras

- Só o que o texto bíblico diz, com livro, capítulo e versículo. Número ou detalhe que o texto não traz pode ser licença visual, nunca texto na tela, legenda ou descrição.
- Não repetir fato, nem o mesmo episódio com outro título.
- Sem narrador. Música instrumental, sem voz.
- Imagem é paga: `--dry-run` antes, gerar uma vez, regerar só a cena ruim. Nenhuma chamada de teste.
- Chaves só por ambiente/`.env` (o script lê sozinho). Nunca imprimir nem commitar.
- Nunca refazer, apagar ou republicar o que já foi publicado ou agendado.
- Sem aprovação com ressalvas: achou erro, corrige e valida de novo antes de agendar.
- Um render por vez no servidor.

## 1. Pesquisa e tema

Ler o registro de temas. Levantar 3 ideias (Evangelhos, Atos, cartas, Apocalipse; alternar com as últimas), com imagem forte e virada clara. Conferir a referência pelo texto bíblico; sem captura de tela nem pasta de evidências. Escolher uma e gravar `pesquisa.md`. Se o Rod deu o tema, usar o dele.

## 2. Roteiro (`roteiro.md`)

- 9:16, cerca de 60 s, 18 a 22 cenas de 2,5 a 3,5 s.
- Gancho nos 3 primeiros segundos (até 8 palavras; skill `hook-writer`).
- Cartela: até 2 linhas de 28 caracteres.
- Pico de tensão com 2 ou 3 cenas seguidas sem texto, depois a virada.
- Fecho em loop com convite curto para seguir @animepowerbiblia.
- Por cena: número, duração, prompt (inglês), cartela, movimento, `fx`, transição.
- Pelo menos 8 movimentos diferentes, nunca o mesmo em cenas seguidas: `zoom-in zoom-out pan-left pan-right pan-up pan-down drift shake pulse sway dolly`.
- `fx` alternados: `bloom flicker flash shake-hit desat grain vignette`. A virada leva `flash`.
- Transições variadas: `fade fadeblack dissolve wipeleft wiperight slideup slidedown circleopen zoomin radial pixelize`.

## 3. Imagens

Estilo e fichas: copiar **exatamente** de `marcas/anime-power-biblia/PROMPTS.md` (estilo fixo + ficha completa de cada personagem presente + descrição da cena). Gerar de novo a referência de todo personagem, inclusive Jesus; nunca usar a `jesus-ref` antiga nem o estilo "cinematic".

`cenas.json` na pasta da rodada:

```json
{ "estilo": "<estilo fixo>",
  "fichas": [{ "nome": "Jesus", "descricao": "Jesus: shonen anime character design, ... cel-shaded with thick black outlines." }],
  "cenas": [{ "n": 1, "personagens": ["Jesus"], "prompt": "Medium close-up of ..." }] }
```

```bash
cd /var/lib/openbot/OpenBot/Shared/repos/phanterai_studio
R=out/anime-power-biblia/rotina/<AAAA-MM-DD-HHMM>
node marcas/anime-power-biblia/scripts/gen-scenes.mjs $R/cenas.json --out $R --dry-run
node marcas/anime-power-biblia/scripts/gen-scenes.mjs $R/cenas.json --out $R
```

Saída: `ficha-<nome>.png` e `cena-NN.png`; arquivo existente é pulado (para refazer, apague só ele). Montar prancha de contato e **olhar**: regerar o que mudar rosto, roupa ou estilo, ou tiver texto, mão ou rosto deformado. Falhou 3 vezes: reescrever o prompt; nada de foto de banco.

Alternativa na GPU (só se o Rod pedir): `/root/phanterclaw/scripts/anime-reel/gen-images-gpu.mjs`, mesmo `cenas.json`, 8 a 12 min, limite R$ 5/dia e R$ 100/mês; se der erro, não repetir em loop.

## 4. Corte

Trilha: `public/anime-power-biblia/music/Daniel.mp3` (Suno é pago: só se o Rod pedir).

`storyboard.json` (caminhos absolutos):

```json
{ "out": "<rodada>/corte.mp4", "music": "/var/lib/openbot/OpenBot/Shared/repos/phanterai_studio/public/anime-power-biblia/music/Daniel.mp3",
  "scenes": [{ "image": "<rodada>/cena-01.png", "dur": 3.4, "effect": "zoom-in", "text": "linha 1\nlinha 2", "fx": ["flash"], "transition": "fade" }] }
```

Cada transição come 0,7 s: a soma dos `dur` precisa ser a duração final + 0,7 × (cenas − 1).

```bash
node marcas/anime-power-biblia/scripts/render.mjs $R/storyboard.json
```

## 5. Acabamento Shotcraft (obrigatório)

Ler `/root/phanterclaw/skills/videos-shotcraft/SKILL.md`. Não sobrescreve `final.mp4` nem manifesto existentes.

```bash
node /root/phanterclaw/scripts/shotcraft/finish.mjs --dir /var/lib/openbot/OpenBot/Shared/repos/phanterai_studio/$R --base corte.mp4 --look anime --storyboard storyboard.json --kicker "<TÍTULO CURTO>" --sub "<REFERÊNCIA>"
node /root/phanterclaw/scripts/shotcraft/check.mjs /var/lib/openbot/OpenBot/Shared/repos/phanterai_studio/$R
```

Falhou: não publicar e não contornar.

## 6. Textos

- `instagram-legenda.md`: gancho, 2 ou 3 linhas, referência bíblica, 3 a 5 hashtags.
- `youtube-metadata.json`: título até 85 caracteres sem `< >`, `description` com a referência e `#Shorts`, `tags` (até 500 caracteres), 3 `searchTerms`, `thumbnailBrief`. Skills `yt-seo` e `yt-package`; sem vidIQ.

## 7. Validação (`validacao.md`)

Abrir os arquivos de verdade e anotar os valores medidos:

- 1080x1920, 50 a 75 s, cerca de 20 cenas, com áudio sem estourar (`volumedetect`).
- Mesmos personagens e estilo do começo ao fim; sem texto ilegível, mão ou rosto deformado.
- Movimentos e transições variados; cartela legível e dentro da tela.
- Texto na tela, legenda e metadados batem com a referência.
- Tema não repetido.
- Prancha `shotcraft-qc/prancha-corte-x-final.jpg` conferida.

Só **APROVADO** ou **REPROVADO** (com a lista). Reprovado volta à etapa que errou.

## 8. Agendar

Pedido de "criar o reels" inclui agendar; publicar na hora só se o Rod mandar. Horários da marca (Brasília): 07:30, 13:00, 19:00, 23:00; usar o próximo livre, com mais de 15 min de antecedência.

API `http://127.0.0.1:3930/api`, `Authorization: Bearer` com a chave de `/root/.config/phantertools/operator.key` (não imprimir).

1. Instagram: `accountId` em `GET /instagram/accounts` (username `animepowerbiblia`); `POST /media` com `final.mp4`, esperar a conversão; `POST /posts` (`type: reel`, `status: scheduled`, `scheduledAt` ISO com `-03:00`, legenda). Conferir `GET /posts/:id`.
2. YouTube: `POST /youtube/upload` (`videoDir` = `final.mp4`, `channelId`, título, descrição, tags, `status: private`, `publishAt` igual). Conferir `GET /youtube/publications`.

Se a API recusar o caminho ou a conta, mostrar o erro real. **Não repetir o POST** (duplica); seguir com o outro canal.

## 9. Fechar

- Acrescentar o tema no registro de temas (data, fonte, referência, título, status, caminho).
- Gravar `projetos/publicacao-anime-power-biblia-<data>.md` no vault: título, referência, horário, ids, status por canal, caminho do `final.mp4`.
- Commit + push do vault e do que for código no studio (por nome de arquivo).
- Responder ao Rod: tema e referência, veredito, horário, ids/links e o que falhou.
