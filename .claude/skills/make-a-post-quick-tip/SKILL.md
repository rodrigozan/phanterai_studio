---
name: make-a-post-quick-tip
description: Cria o post de imagem única "dica rápida" da PhanterAI (@phanteraicreative) - gancho de identificação, 3 itens para copiar, fecho que convida a testar, panterinha - mostra ao Rod e publica no Instagram pela API do Phantertools quando ele mandar. Use quando o Rod pedir "quick tip", "post de dica", "post único", "um post que gere engajamento/comentários" ou "make a post".
---

# Post quick tip (PhanterAI)

Uma imagem 1080x1350 que **ajuda** quem lê. Nasceu em 29/11/2026; referência publicada:
https://www.instagram.com/p/DgVAtAOltCA/ (`exemplo.json` desta pasta).

## Regras (fechadas com o Rod)

- **Ajudar, nunca cutucar.** Proibido culpar, ironizar, julgar ou rir do leitor. A versão "Você salvou 47
  ferramentas e não usou nenhuma / Você não volta mesmo" foi reprovada: ofensiva, daria unfollow.
- "Gancho que gera conflito" ou "provocação" = a pessoa se reconhece numa frustração sem levar a culpa
  ("Você capricha no pedido. A IA responde no genérico.").
- **Todo o valor na arte.** Quase ninguém lê legenda; ela nunca completa o sentido do post.
- Sem pergunta e sem "comente", "salve" ou "siga". O fecho é uma frase que dá vontade de testar.
- Só tema de IA. O que for para copiar tem que funcionar de verdade; sem número ou promessa inventada.
- Não prometer viralização nem volume de comentários. Dica útil puxa mais salvamento e compartilhamento.

## Estrutura

1. Gancho em 2 linhas (a 2ª termina no destaque rosa em itálico).
2. Uma linha dizendo o que fazer com os itens.
3. Exatamente 3 cartões: rótulo curto (pra que serve) + texto copiável em até 2 linhas de ~36 caracteres.
4. Fecho em 3 linhas, a última com destaque.
5. Panterinha (pose de `public/phanterai/pantera/`, nunca espelhada), variando em relação ao post anterior.

Legenda: 1 ou 2 frases e até 5 hashtags.

## Passos

Rodar tudo a partir de `/var/lib/openbot/OpenBot/Shared/repos/phanterai_studio`.

1. Criar `marcas/phanterai/posts/<AAAA-MM-DD>-<slug>/` com `post.json` (copiar `exemplo.json`) e `legenda.md`.
2. Renderizar (venv uma vez só: `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`, nesta pasta):
   `.claude/skills/make-a-post-quick-tip/.venv/bin/python .claude/skills/make-a-post-quick-tip/render.py marcas/phanterai/posts/<pasta>`
   Saída: `out/phanterai/posts/<pasta>/post.png`.
3. Abrir a imagem e conferir: nada cortado ou sobreposto, acentos certos.
4. **Mostrar ao Rod e esperar.** Tentar SendUserFile; se não entregar, dizer isso, dar o caminho e
   transcrever o texto da arte e a legenda (ele aprova os dois).
5. Só quando ele mandar publicar:
   `node .claude/skills/make-a-post-quick-tip/publicar.mjs marcas/phanterai/posts/<pasta>`
   Publica na hora no @phanteraicreative. Se já houver `publicacao.json`, o script se recusa a repetir;
   se falhar no meio, ver o status do `postId` antes de apagar o arquivo.
6. Commit + push (SSH, `main`) da pasta do post e nota no vault `/root/obsidian/brainiac/projetos/`.
   Informar o permalink.
