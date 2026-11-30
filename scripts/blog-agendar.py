#!/usr/bin/env python3
"""Cria o artigo de um vídeo no momento em que o vídeo é agendado, no mesmo horário do vídeo.

Sem cron e sem consultar o YouTube: o ID do vídeo e o horário vêm de quem acabou de agendar (o retorno do
POST /youtube/upload). O artigo entra no blog como `scheduled` com `publishAt` = horário do vídeo e
`youtubeVideoId` = ID do vídeo (é daí que o blog monta o embed). O próprio blog o publica no horário.

  python3 -I scripts/blog-agendar.py VIDEO_ID --publish-at 2026-12-01T15:16:00Z --canal phanterai|aprenda \
      [--article out/phanterai/blog/VIDEO_ID/article.json] [--descricao-arquivo ARQ] [--episodio PASTA] [--sem-descricao]

Entrada: article.json (blog-article.schema.json): title, excerpt, content (HTML), tags e `imagens` (1 a 2 fotos,
cada uma ligada a uma seção <h2> e ao que ela transmite). As fotos são buscadas no Pexels aqui.
Configuração privada: ~/.config/phanterai-blog/config.json e PX_API_KEY no .env do Studio. Nada de credencial no git.
"""
import argparse
from html.parser import HTMLParser
import json
import math
import os
from pathlib import Path
import re
import subprocess
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from urllib.parse import urlsplit
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'out/phanterai/blog'
CONFIG = Path(os.environ.get('PHANTERAI_BLOG_CONFIG', str(Path.home() / '.config/phanterai-blog/config.json')))
CANAIS = {'aprenda': 'UCYHsuiYTaYCV_bfuyvW86Kw', 'phanterai': 'UCOpUYDXKoiQcfypbFD0CNjw'}
BLOG_DATA = Path.home() / 'phanterai/scripts/data'  # fotos já usadas nos artigos publicados
STOPWORDS = {'a', 'o', 'as', 'os', 'e', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'com', 'por', 'para', 'um', 'uma', 'que', 'ou', 'ao'}


def atomic_json(path, value):
    tmp = Path(str(path) + '.tmp')
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')
    tmp.replace(path)


def parse_date(value):
    parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    if parsed.tzinfo is None:
        raise ValueError('Horário deve incluir fuso (ex.: 2026-12-01T15:16:00Z)')
    return parsed


def legacy_slug(video_id):
    return 'youtube-' + video_id.lower()


def slugify(title, limit=70):
    text = unicodedata.normalize('NFKD', title.lower())
    text = ''.join(c for c in text if not unicodedata.combining(c))
    words = re.findall(r'[a-z0-9]+', text)
    slug = ''
    for word in words:
        candidate = word if not slug else slug + '-' + word
        if len(candidate) > limit:
            break
        slug = candidate
    parts = slug.split('-')
    if len(words) > len(parts):
        while len(parts) > 3 and parts[-1] in STOPWORDS:
            parts.pop()
    return '-'.join(parts)


# ---------------------------------------------------------------- validação do artigo

class Content(HTMLParser):
    ALLOWED = {'p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'em', 'a',
               'pre', 'code', 'blockquote', 'br', 'table', 'thead', 'tbody', 'tr', 'th', 'td'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.words, self.links, self.text = [], [], []

    def handle_starttag(self, tag, attrs):
        if tag not in self.ALLOWED:
            raise ValueError('HTML não permitido: ' + tag + ' (as imagens entram por "imagens", não no HTML)')
        for key, value in attrs:
            if key not in ('href', 'title') or (key == 'href' and not value.startswith('https://')):
                raise ValueError('Atributo HTML não permitido')
            if key == 'href':
                self.links.append(value)

    def handle_data(self, text):
        self.text.append(text)
        self.words.extend(re.findall(r'\b[\w]+(?:[-’\'][\w]+)*\b', text))


def validate(article, video_id):
    if not all(isinstance(article.get(k), str) and article[k].strip() for k in ('title', 'excerpt', 'content')):
        raise ValueError('Artigo sem título, resumo ou corpo')
    if len(article['excerpt']) > 240:
        raise ValueError('Resumo acima de 240 caracteres')
    parser = Content()
    parser.feed(article['content'])
    if len(parser.words) < 500:
        raise ValueError(f'Artigo abaixo de 500 palavras: {len(parser.words)}')
    if f'https://www.youtube.com/watch?v={video_id}' not in parser.links:
        raise ValueError('Artigo sem link do vídeo de origem')
    if not isinstance(article.get('tags'), list) or not all(isinstance(t, str) for t in article['tags']):
        raise ValueError('Tags inválidas')
    if not re.search(r'<ol\b|<h[23][^>]*>[^<]*(?:passo|etapa|\b\d+[.)])', article['content'], re.I):
        raise ValueError('Artigo sem passo a passo organizado')
    validate_imagens(article)
    return len(parser.words)


def validate_imagens(article):
    imagens = article.get('imagens')
    secoes = len(re.findall(r'<h2[\s>]', article['content']))
    if not isinstance(imagens, list) or not 1 <= len(imagens) <= 2:
        raise ValueError('"imagens" deve ter 1 ou 2 fotos, cada uma refletindo o que a seção transmite')
    usadas = set()
    for img in imagens:
        if not isinstance(img, dict) or not all(isinstance(img.get(k), str) and img[k].strip() for k in ('busca', 'alt')):
            raise ValueError('Cada imagem precisa de "busca" (termos do Pexels) e "alt" (descrição)')
        if not isinstance(img.get('secao'), int) or isinstance(img['secao'], bool) or not 0 <= img['secao'] < secoes:
            raise ValueError(f'Imagem aponta para uma seção <h2> inexistente (o artigo tem {secoes})')
        if img['secao'] in usadas:
            raise ValueError('Duas imagens na mesma seção')
        usadas.add(img['secao'])


def validate_descricao(article, descricao):
    parser = Content()
    parser.feed(article['content'])
    for raw in re.findall(r'https://[^\s<>"\']+', descricao):
        url = raw.rstrip('.,;:)')
        host = urlsplit(url).hostname or ''
        if host in ('youtube.com', 'www.youtube.com', 'youtu.be', 'phanterai.com', 'www.phanterai.com'):
            continue
        if host.endswith('pexels.com') or host.endswith('kaboompics.com'):
            continue
        if url not in parser.links and url not in ''.join(parser.text):
            raise ValueError('Link da descrição do vídeo ausente no artigo: ' + url)


# ---------------------------------------------------------------- imagens (Pexels)

def esc(text):
    return str(text).replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')


def figure(photo, secao, alt):
    return (f'<figure data-pexels-secao="{photo["id"]}" style="margin:1.5rem 0"><img src="{photo["large"]}" alt="{esc(alt)}" '
            f'loading="lazy" style="width:100%;max-height:380px;object-fit:cover;border-radius:12px" />'
            f'<figcaption style="font-size:0.8rem;opacity:0.7;margin-top:0.5rem">Foto: '
            f'<a href="{photo["photographer_url"]}" target="_blank" rel="noopener noreferrer">{esc(photo["photographer"])}</a> / '
            f'<a href="{photo["url"]}" target="_blank" rel="noopener noreferrer">Pexels</a></figcaption></figure>\n')


def insert_figures(html, picks):
    """Cada foto entra depois do 1º parágrafo da seção <h2> indicada; da última seção para a primeira, para os índices não mudarem."""
    for secao, photo, alt in sorted(picks, key=lambda p: p[0], reverse=True):
        h2s = list(re.finditer(r'<h2[^>]*>.*?</h2>', html, re.S))
        h = h2s[secao]
        start = h.end()
        end = h2s[secao + 1].start() if secao + 1 < len(h2s) else len(html)
        p_end = html.find('</p>', start)
        at = p_end + 4 if 0 <= p_end < end else start
        html = html[:at] + '\n' + figure(photo, secao, alt) + html[at:]
    return html


def px_key():
    for line in (ROOT / '.env').read_text().splitlines():
        m = re.match(r'\s*(?:export\s+)?PX_API_KEY\s*=\s*(.*?)\s*$', line)
        if m:
            return m.group(1).strip('"\'')
    raise RuntimeError('PX_API_KEY não está no .env do Studio')


def ids_estaticos():
    ids = set()
    for name in ('pexels-picks.json', 'pexels-sections.json'):
        try:
            raw = json.loads((BLOG_DATA / name).read_text())
        except (OSError, ValueError):
            continue
        for value in raw.values():
            for ph in value if isinstance(value, list) else [value]:
                if isinstance(ph, dict) and ph.get('id'):
                    ids.add(int(ph['id']))
    return ids


def ids_ja_usados():
    try:
        return ids_estaticos() | set(json.loads((OUT / 'pexels-usadas.json').read_text()))
    except (OSError, ValueError):
        return ids_estaticos()


def buscar_foto(busca, evitar):
    url = 'https://api.pexels.com/v1/search?' + urllib.parse.urlencode({'query': busca, 'orientation': 'landscape', 'per_page': 20})
    req = urllib.request.Request(url, headers={'Authorization': px_key(), 'User-Agent': 'phanterai-blog'})
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.load(response)
    except urllib.error.HTTPError as error:
        raise RuntimeError(f'Pexels HTTP {error.code}') from None
    for ph in data.get('photos', []):
        if ph['id'] in evitar or ph.get('width', 0) < 1200:
            continue
        return {'id': ph['id'], 'large': ph['src']['large2x'].split('?')[0] + '?auto=compress&cs=tinysrgb&w=1200',
                'url': ph['url'], 'photographer': ph['photographer'], 'photographer_url': ph['photographer_url']}
    raise ValueError(f'Pexels sem foto utilizável para "{busca}"; use outra busca (termos em inglês, mais concretos)')


def resolver_imagens(article):
    evitar = ids_ja_usados()
    picks = []
    for img in article['imagens']:
        photo = buscar_foto(img['busca'], evitar)
        evitar.add(photo['id'])
        picks.append((img['secao'], photo, img['alt']))
    OUT.mkdir(parents=True, exist_ok=True)
    atomic_json(OUT / 'pexels-usadas.json', sorted(evitar - ids_estaticos()))
    return picks


# ---------------------------------------------------------------- blog

def request_json(url, method='GET', payload=None, token=None):
    headers = {'Accept': 'application/json', 'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    req = urllib.request.Request(url, data=json.dumps(payload).encode() if payload is not None else None,
                                 method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=45) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        raise RuntimeError(f'Blog HTTP {error.code}: {method} {url}') from None  # nunca incluir o corpo da resposta


def find_admin_post(base, slug, token):
    posts = request_json(base + '/api/admin/posts?slug=' + urllib.parse.quote(slug), token=token)
    if not isinstance(posts, list) or len(posts) > 1:
        raise ValueError('Resposta administrativa inesperada para o artigo')
    return posts[0] if posts else None


def slug_do_video(video_id, title, base, token):
    """Slug amigável derivado do título, fixado uma vez (slug.txt); colisão com outro vídeo ganha sufixo do ID."""
    path = OUT / video_id / 'slug.txt'
    try:
        fixed = path.read_text().strip()
        if re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', fixed):
            return fixed
    except OSError:
        pass
    candidate = slugify(title)
    if len(candidate) < 3:
        return legacy_slug(video_id)
    suffix = video_id.lower().replace('_', '').replace('-', '')
    for size in (0, 4, 8, 11):
        trial = candidate if not size else f'{candidate[:70 - size - 1].rstrip("-")}-{suffix[:size]}'
        taken = find_admin_post(base, trial, token)
        if not taken or taken.get('youtubeVideoId') == video_id:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(trial + '\n')
            return trial
    return legacy_slug(video_id)


def agendar(video_id, publish_at, article, config, descricao):
    base = config.get('blog_api_url', config['blog_url']).rstrip('/')
    when = parse_date(publish_at)
    words = validate(article, video_id)
    if descricao:
        validate_descricao(article, descricao)
    login = request_json(base + '/api/auth/login', 'POST', {'email': config['blog_email'], 'password': config['blog_password']})
    token = login['token']
    status = 'scheduled' if when > datetime.now(timezone.utc) else 'published'
    slug = slug_do_video(video_id, article['title'], base, token)
    existing = find_admin_post(base, slug, token)
    if existing:
        if existing.get('youtubeVideoId') not in (None, video_id):
            raise ValueError('O slug reservado pertence a outro vídeo')
        # Reexecução ou mudança de horário: só metadados, preserva edições humanas no texto.
        if existing.get('status') != status or parse_date(existing['publishAt']) != when:
            request_json(base + '/api/admin/posts?id=' + existing['_id'], 'PUT', {'status': status, 'publishAt': when.isoformat()}, token)
        post_id = existing['_id']
    else:
        picks = resolver_imagens(article)
        category = config.get('category_id')
        if not category:
            raise ValueError('Configure category_id no config do blog')
        legacy = legacy_slug(video_id)
        payload = {'title': article['title'], 'excerpt': article['excerpt'], 'tags': article['tags'],
                   'content': insert_figures(article['content'], picks), 'slug': slug,
                   'legacySlugs': [legacy] if slug != legacy else [], 'category': category, 'author': 'Rod Zandonadi',
                   'youtubeVideoId': video_id, 'status': status, 'publishAt': when.isoformat(), 'featured': False,
                   'coverImage': picks[0][1]['large'], 'readTime': math.ceil(words / 200)}
        post_id = request_json(base + '/api/admin/posts', 'POST', payload, token)['_id']
    confirmed = find_admin_post(base, slug, token)
    if not confirmed or confirmed.get('youtubeVideoId') != video_id or parse_date(confirmed['publishAt']) != when:
        raise RuntimeError('Artigo enviado, mas a confirmação diverge; reconsulte antes de repetir')
    return {'url': config['blog_url'].rstrip('/') + '/blog/' + slug, 'post_id': post_id, 'status': confirmed['status'],
            'publishAt': when.isoformat()}


def vincular_descricao(video_id, url, canal):
    folder = OUT / video_id
    result = subprocess.run(['node', str(ROOT / 'scripts/blog-youtube-description.cjs'), video_id, url, str(folder)],
                            capture_output=True, text=True, timeout=120, env={**os.environ, 'BLOG_CHANNEL_ID': CANAIS[canal]})
    if result.returncode:
        raise RuntimeError(result.stderr[-500:])
    proof = json.loads(result.stdout)
    if proof.get('verified') is not True or proof.get('url') != url or proof.get('video_id') != video_id:
        raise ValueError('Confirmação da descrição inválida')
    atomic_json(folder / 'description-link.json', proof)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video_id')
    ap.add_argument('--publish-at', required=True, help='horário do vídeo (o mesmo enviado ao YouTube), com fuso')
    ap.add_argument('--canal', required=True, choices=sorted(CANAIS))
    ap.add_argument('--article')
    ap.add_argument('--descricao-arquivo')
    ap.add_argument('--episodio')
    ap.add_argument('--sem-descricao', action='store_true')
    args = ap.parse_args()
    if not re.fullmatch(r'[A-Za-z0-9_-]{11}', args.video_id):
        raise SystemExit('ID do YouTube inválido')
    config = json.loads(CONFIG.read_text())
    if config.get('desativado'):
        print(json.dumps({'status': 'desativado'}))
        return
    article_path = Path(args.article) if args.article else OUT / args.video_id / 'article.json'
    article = json.loads(article_path.read_text())
    descricao = Path(args.descricao_arquivo).read_text() if args.descricao_arquivo else ''
    receipt = agendar(args.video_id, args.publish_at, article, config, descricao)
    receipt['description_linked'] = False
    folder = OUT / args.video_id
    folder.mkdir(parents=True, exist_ok=True)
    erro = None
    if not args.sem_descricao and config.get('link_descriptions_enabled'):
        try:
            vincular_descricao(args.video_id, receipt['url'], args.canal)
            receipt['description_linked'] = True
        except Exception as error:  # o artigo e o vídeo ficam; só a descrição fica pendente
            erro = str(error)[:500]
            receipt['description_error'] = erro
    data = {'youtube_id': args.video_id, **receipt, 'updated_at': datetime.now(timezone.utc).isoformat()}
    atomic_json(folder / 'publication.json', data)
    (folder / 'blog-link.txt').write_text(receipt['url'] + '\n')
    if args.episodio:
        atomic_json(Path(args.episodio) / 'blog-publication.json', data)
        (Path(args.episodio) / 'blog-link.txt').write_text(receipt['url'] + '\n')
    print(json.dumps(receipt, ensure_ascii=False))
    if erro:
        raise SystemExit(3)


if __name__ == '__main__':
    main()
