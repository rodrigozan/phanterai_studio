#!/usr/bin/env python3
"""Migra os artigos do blog de youtube-<id> para o slug amigável (só depois do deploy do backend com legacySlugs).

  python3 -I scripts/blog-migrar-slugs.py            simula (não altera nada)
  python3 -I scripts/blog-migrar-slugs.py --apply    grava slug + legacySlugs no blog, fixa slug.txt e relinka a descrição

O endereço antigo continua abrindo o artigo (alias). Idempotente: artigos que já têm slug amigável são pulados.
"""
import importlib.util
import json
import sqlite3
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('blog', HERE / 'blog-youtube.py')
blog = importlib.util.module_from_spec(spec)
spec.loader.exec_module(blog)
APPLY = '--apply' in sys.argv


def main():
    config = json.loads(blog.CONFIG.read_text())
    base = config.get('blog_api_url', config['blog_url']).rstrip('/')
    token = None
    db = blog.connect()
    for row in db.execute("SELECT id, post_id FROM jobs WHERE post_id IS NOT NULL ORDER BY rowid").fetchall():
        vid = row['id']
        legacy = blog.legacy_slug(vid)
        if blog.slug_for(vid) != legacy:
            print(f'{vid}: já amigável ({blog.slug_for(vid)})')
            continue
        post = blog.find_post(base, legacy)
        if not post:
            if token is None:
                token = blog.request_json(base + '/api/auth/login', 'POST',
                                          {'email': config['blog_email'], 'password': config['blog_password']})['token']
            post = blog.find_admin_post(base, legacy, token)
        if not post:
            print(f'{vid}: post não encontrado; pulo')
            continue
        candidate = blog.slugify(post['title'])
        print(f"{vid}: {legacy} -> {candidate}  [{post.get('status')}]")
        if not APPLY:
            continue
        if token is None:
            token = blog.request_json(base + '/api/auth/login', 'POST',
                                      {'email': config['blog_email'], 'password': config['blog_password']})['token']
        slug = blog.ensure_friendly_slug(vid, post['title'], base, token)
        if slug == legacy:
            print(f'  {vid}: sem slug amigável possível; mantido')
            continue
        blog.request_json(base + '/api/admin/posts?id=' + post['_id'], 'PUT',
                          {'slug': slug, 'legacySlugs': sorted(set(post.get('legacySlugs') or []) | {legacy})}, token)
        confirmed = blog.find_post(base, slug) if post.get('status') == 'published' else blog.find_admin_post(base, slug, token)
        old = blog.find_post(base, legacy) if post.get('status') == 'published' else blog.find_admin_post(base, legacy, token)
        if not confirmed or not old or old.get('_id') != confirmed.get('_id'):
            print(f'  {vid}: ATENÇÃO, alias não confirmado; NÃO relinko a descrição')
            continue
        db.execute('UPDATE jobs SET article_url=? WHERE id=?', (blog.article_url(vid, config), vid))
        db.commit()
        print(f'  {vid}: ok, alias confirmado')
    if APPLY:
        blog.link_descriptions(db, config)


if __name__ == '__main__':
    main()
