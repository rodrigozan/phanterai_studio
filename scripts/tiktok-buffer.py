#!/usr/bin/env python3
"""Agenda no TikTok da PhanterAI Creative (via Buffer) o reel já agendado no Instagram.

Regra do Rod (24/11/2026): o reel das 12:00 de terça e quinta também sai no TikTok, às 18:00 de Brasília (21:00Z).

  python3 -I scripts/tiktok-buffer.py --slug SLUG --video caminho/reel.mp4 --ig-post-id ID --title "Título" --at 2026-11-24T21:00:00Z --cover-ms 3750

Passos: sobe o vídeo no phantertools (/media, só para ter URL pública), monta a legenda a partir do post do Instagram
(sem fontes/palavras-chave, com as hashtags) e cria o post no Buffer (createPost, automatic, customScheduled).
Idempotente: o recibo out/phanterai/tiktok/<slug>.json impede um segundo envio. Imprime JSON; nunca imprime chaves.
"""
import argparse, json, re, subprocess, sys, time, urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHANNEL = '6b05dc838541f09ecb8ea609'  # Buffer: TikTok phanteraicreative
API = 'http://127.0.0.1:3930/api'
PUBLIC = 'https://api.phantertools.com'


def env_value(name):
    for line in (ROOT / '.env').read_text().splitlines():
        if line.startswith(name + '='):
            return line.split('=', 1)[1].strip().strip('"\'')
    raise SystemExit(f'{name} ausente no .env do studio')


def operator(path, body=None, method='GET', headers=None):
    key = Path('/root/.config/phantertools/operator.key').read_text().strip()
    req = urllib.request.Request(API + path, data=body, method=method, headers={'Authorization': 'Bearer ' + key, **(headers or {})})
    return json.load(urllib.request.urlopen(req, timeout=300))


def gql(query, variables):
    req = urllib.request.Request('https://api.buffer.com', data=json.dumps({'query': query, 'variables': variables}).encode(),
                                 headers={'Authorization': 'Bearer ' + env_value('BUFFER_API_KEY'), 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=60))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--slug', required=True); ap.add_argument('--video', required=True)
    ap.add_argument('--ig-post-id', required=True); ap.add_argument('--title', required=True); ap.add_argument('--at', required=True)
    ap.add_argument('--cover-ms', type=int, default=3000, help='quadro da capa em ms (TikTok não aceita imagem; só escolhe um quadro do vídeo)')
    a = ap.parse_args()
    due = datetime.fromisoformat(a.at.replace('Z', '+00:00'))
    if (due - datetime.now(timezone.utc)).total_seconds() < 300:
        raise SystemExit('Horário do TikTok precisa estar a pelo menos 5 minutos no futuro')
    receipt = ROOT / 'out/phanterai/tiktok' / f'{a.slug}.json'
    if receipt.exists():
        print(receipt.read_text()); return
    caption = operator('/posts/' + a.ig_post_id)['caption']
    body = caption.split('Palavras-chave:')[0].rstrip()
    tags = re.findall(r'#\w+', caption.split('Palavras-chave:')[1]) if 'Palavras-chave:' in caption else []
    text = (body + ('\n\n' + ' '.join(tags) if tags else ''))[:2200]
    # URL pública do vídeo (o Buffer baixa o arquivo).
    boundary = 'tt' + str(int(time.time()))
    video = Path(a.video).read_bytes()
    form = (f'--{boundary}\r\nContent-Disposition: form-data; name="files"; filename="{Path(a.video).name}"\r\nContent-Type: video/mp4\r\n\r\n').encode() \
        + video + f'\r\n--{boundary}--\r\n'.encode()
    media = operator('/media', form, 'POST', {'Content-Type': f'multipart/form-data; boundary={boundary}'})[0]
    for _ in range(40):
        state = operator('/media?ids=' + media['id'])[0]
        if state['conversionStatus'] in ('done', 'not_needed'):
            break
        if state['conversionStatus'] == 'failed':
            raise SystemExit('Conversão do vídeo falhou no phantertools')
        time.sleep(6)
    url = PUBLIC + state['url']
    query = '''mutation($i: CreatePostInput!){ createPost(input:$i){ __typename ... on PostActionSuccess { post { id status dueAt } }
      ... on InvalidInputError { message } ... on UnexpectedError { message } ... on LimitReachedError { message }
      ... on UnauthorizedError { message } ... on NotFoundError { message } ... on RestProxyError { message } } }'''
    res = gql(query, {'i': {'channelId': CHANNEL, 'text': text, 'schedulingType': 'automatic', 'mode': 'customScheduled',
                            'dueAt': due.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
                            'assets': [{'video': {'url': url, 'metadata': {'thumbnailOffset': a.cover_ms}}}], 'metadata': {'tiktok': {'title': a.title[:90]}}}})
    out = (res.get('data') or {}).get('createPost') or {}
    if out.get('__typename') != 'PostActionSuccess':
        print(json.dumps({'status': 'nao_publicado', 'erro': res}, ensure_ascii=False)); sys.exit(1)
    result = {'status': 'agendado', 'slug': a.slug, 'buffer_post_id': out['post']['id'], 'dueAt': out['post']['dueAt'],
              'video_url': url, 'cover_ms': a.cover_ms, 'media_id': media['id']}
    receipt.parent.mkdir(parents=True, exist_ok=True)
    receipt.write_text(json.dumps(result, ensure_ascii=False, indent=2))
    print(json.dumps(result, ensure_ascii=False))


main()
