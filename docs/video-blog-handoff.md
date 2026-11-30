# Vídeo agendado → artigo agendado (blog PhanterAI)

**Regra do Rod (30/11/2026):** todo vídeo (longo, Short, reel) dos canais **Aprenda YouTube** e **PhanterAI Creative** gera um artigo, **agendado no mesmo horário do vídeo**. Não há cron nem consulta ao YouTube: quem acaba de agendar o vídeo já tem o ID e o `publishAt`, e é isso que entra no blog.

Divisão: **claude-dev** escreve os artigos do **PhanterAI Creative** (`--canal phanterai`); o **outro Claude** escreve os do **Aprenda YouTube** (`--canal aprenda`).

## Fluxo (logo depois do upload agendado)

1. **Escolher 1 a 2 seções** (`<h2>`) e o que cada uma transmite. Cada artigo leva 1 a 2 fotos que refletem a ideia da seção (não decoração genérica).
2. **Escrever** `out/phanterai/blog/<VIDEO_ID>/article.json` (`scripts/blog-article.schema.json`):
   - `title`, `excerpt` (≤ 240), `content` (HTML: p, h2–h4, listas, strong, em, a, pre, code, blockquote, tabela), `tags`;
   - ≥ 500 palavras, passo a passo organizado, link `https://www.youtube.com/watch?v=<id>` e todos os links da descrição do vídeo;
   - `imagens`: 1 a 2 itens `{secao, busca, alt}`. `secao` = índice do `<h2>` (de 0); `busca` = termos do Pexels **em inglês**, concretos e sobre a ideia da seção ("person checking a checklist on a laptop", não "technology"); `alt` = descrição em português ligada ao conteúdo da seção. **Não ponha `<img>`/`<figure>` no HTML.**
3. **Agendar o artigo:**
   ```sh
   python3 -I scripts/blog-agendar.py VIDEO_ID --publish-at 2026-12-01T15:16:00Z --canal phanterai|aprenda \
       --descricao-arquivo descricao.txt --episodio public/<marca>/episodes/<pasta>
   ```
   `--publish-at` é o **mesmo** `publishAt` enviado ao YouTube (com fuso).

## O que o script faz

- Valida o artigo (500 palavras, link do vídeo, passo a passo, links da descrição, 1 a 2 imagens em seções existentes).
- Busca no Pexels a foto de cada `busca` (paisagem, ≥ 1200 px, sem repetir foto já usada no blog), cria `<figure>` com crédito depois do 1º parágrafo da seção; a 1ª foto vira a capa.
- Cria o post no blog com `status: scheduled`, `publishAt` = horário do vídeo e `youtubeVideoId` = ID do vídeo (é daí que sai o embed "Assista ao vídeo"). Slug amigável derivado do título.
- Põe no começo da descrição do YouTube `Passo a passo e links deste vídeo:` + link do artigo (verifica título, tags, visibilidade e horário depois da alteração).
- Grava os recibos em `out/phanterai/blog/<VIDEO_ID>/` e, com `--episodio`, `blog-publication.json` e `blog-link.txt` na pasta do episódio. Saída em JSON: `url`, `status`, `post_id`, `publishAt`, `description_linked`.
- Rodar de novo é seguro: se o artigo já existe, só reconcilia status e horário (não reescreve o texto). Se o horário do vídeo mudar, rode de novo com o novo `--publish-at`.

Códigos de saída: `0` tudo certo; `3` artigo agendado mas o link na descrição falhou (registre `blog_pendente`; rode de novo para tentar a descrição); outro valor: nada foi criado (leia a mensagem).

## Como o blog publica

O blog (API no VPS) trata `scheduled` com `publishAt` vencido como público em todas as consultas (lista, artigo, autor, categorias, contador) e um passo a cada minuto passa o status para `published`. Antes do horário o artigo só aparece no painel como **Agendado**. O mesmo instante vale para o vídeo (YouTube) e o artigo; o embed funciona assim que o vídeo estreia. Se o vídeo for reagendado, rode o script de novo com o novo horário.

Configuração privada: `/root/.config/phanterai-blog/config.json` (`desativado: false`, `link_descriptions_enabled: true`) e `PX_API_KEY` no `.env` do Studio. Nenhuma credencial vai para o git.

Testes: `python3 -I scripts/test_blog_agendar.py` e `node scripts/test-blog-youtube-description.cjs`.
