#!/usr/bin/env python3
"""relatorio-diario-whats.py - relatório diário (06:00 de Brasília) dos vídeos das duas marcas, por WhatsApp.

Lê os JSONs de resultado das rodadas (reels e Shorts, longos do Aprenda YouTube e do PhanterAI Creative), diz o que
foi agendado, o que falhou ou ainda não rodou, e lista os links do YouTube. Envia pela API do Bailey (wa-gateway)
do VPS. O número do destino NÃO fica no repositório: vem da variável WA_DEST.

    WA_DEST=55DDDNUMERO python3 scripts/relatorio-diario-whats.py
    python3 scripts/relatorio-diario-whats.py --dry-run      só imprime a mensagem (não precisa de token nem de destino)
    DATA=AAAA-MM-DD python3 scripts/relatorio-diario-whats.py --dry-run

Token e URL: $HOME/phanterclaw/.env (BAILEY_API_TOKEN, BAILEY_API_URL; padrão http://127.0.0.1:3100). Nunca imprime o token.
Saída: 0 enviado (ou dry-run); 2 faltou configuração; 3 WhatsApp desconectado; 1 falha no envio.
"""
import json, os, sys, time, urllib.request, urllib.error
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

STUDIO = os.path.abspath(os.path.join(os.path.dirname(os.path.realpath(__file__)), ".."))
OUT = os.path.join(STUDIO, "out")
OK = ("agendado", "publicado")
SEMANA = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]


def ler(p):
    try:
        return json.load(open(p, encoding="utf-8"))
    except Exception:
        return None


def link_yt(r):
    y = r.get("youtube") if isinstance(r.get("youtube"), dict) else {}
    return y.get("link") or r.get("link_youtube") or r.get("youtube_link") or (
        f"https://youtube.com/watch?v={r['youtube_id']}" if r.get("youtube_id") else None)


def link_ig(r):
    i = r.get("instagram") if isinstance(r.get("instagram"), dict) else {}
    return i.get("link") or r.get("link_instagram")


def recente(p, minutos=25):
    try:
        return time.time() - os.path.getmtime(p) < minutos * 60
    except Exception:
        return False


def item(rotulo, resultado, log, previsto, titulo_plano=""):
    """Devolve (estado, linhas, link_youtube). estado: ok | falha | andamento | sem"""
    r = ler(resultado) if resultado else None
    if r is None:
        if log and recente(log):
            return "andamento", [f"🔄 {rotulo}: ainda em produção. {titulo_plano}".strip()], None
        return "sem", [f"⏳ {rotulo}: sem resultado (não rodou ou não terminou). Previsto: {previsto}. {titulo_plano}".strip()], None
    st = r.get("status", "?")
    titulo = r.get("titulo_final") or r.get("titulo") or r.get("slug", "?")
    if st not in OK:
        motivo = str(r.get("motivo") or r.get("tentativa2") or r.get("observacoes") or "")[:260]
        return "falha", [f"❌ {rotulo}: NÃO agendado ({st}). {titulo}", f"   Motivo: {motivo}" if motivo else "   (sem motivo registrado)"], None
    quando = str(r.get("horario_agendado") or previsto)[:16].replace("T", " ")
    l = [f"✅ {rotulo}: {titulo}", f"   🕒 {quando}"]
    yt, ig = link_yt(r), link_ig(r)
    if yt:
        l.append(f"   ▶️ {yt}")
    else:
        l.append("   ⚠️ sem link do YouTube no resultado")
    if ig:
        l.append(f"   📸 {ig}")
    if r.get("blog_url"):
        l.append(f"   📝 {r['blog_url']}")
    extra = r.get("youtube_status") or (r.get("youtube") or {}).get("status") if isinstance(r.get("youtube"), dict) else r.get("youtube_status")
    if extra and extra not in OK + ("private", "scheduled"):
        l.append(f"   ⚠️ YouTube: {extra}")
    return "ok", l, yt


def dia(data):
    """Itens esperados de um dia: lista de (rotulo, resultado, log, previsto, titulo_plano)."""
    dt = datetime.strptime(data, "%Y-%m-%d")
    dow = dt.weekday()
    itens = []
    cal = ler(f"{STUDIO}/marcas/phanterai/calendario/reels.json") or {"reels": []}
    por_hora = {x["hora"]: x for x in cal["reels"] if x["data"] == data}
    for h in ("07:00", "12:00"):
        x = por_hora.get(h)
        base = f"{OUT}/phanterai/agendador/{data}-{h.replace(':', '')}"
        plano = f"Plano: {x['titulo']}" if x else "Sem reel no calendário."
        if x is None and not os.path.exists(base + ".json"):
            continue  # sem reel planejado para este horário: não é falha
        itens.append((f"PhanterAI reel {h}", base + ".json", base + ".log", f"{data} {h}", plano))
    ag = ler(f"{STUDIO}/marcas/aprendayoutube/calendario/agenda.json") or {"itens": []}
    for h in ("10:00", "17:00"):
        x = next((i for i in ag["itens"] if i["data"] == data and i["hora"] == h and i["formato"] == "short"), None)
        base = f"{OUT}/aprendayoutube/agendador-yt-shorts/{data}-{h.replace(':', '')}"
        itens.append((f"Aprenda Short {h}", base + ".json", base + ".log", f"{data} {h}", f"Plano: {x['titulo']}" if x else ""))
    if dow in (0, 2, 4):
        x = next((i for i in ag["itens"] if i["data"] == data and i["formato"] == "longo"), None)
        base = f"{OUT}/aprendayoutube/agendador-longos/{data}"
        itens.append(("Aprenda vídeo longo 12:16", base + ".json", base + ".log", f"{data} 12:16", f"Plano: {x['titulo']}" if x else ""))
    if dow in (1, 3):
        base = f"{OUT}/phanterai/agendador-longos-phanteraicreative/{data}"
        itens.append(("PhanterAI vídeo longo 12:16", base + ".json", base + ".log", f"{data} 12:16", ""))
    return itens


def montar(data):
    hoje = [item(*i) for i in dia(data)]
    ontem_data = (datetime.strptime(data, "%Y-%m-%d") - timedelta(days=1)).strftime("%Y-%m-%d")
    ontem = [(i[0], item(*i)) for i in dia(ontem_data)]
    certos = sum(1 for e, _, _ in hoje if e == "ok")
    ruins = [x for x in hoje if x[0] in ("falha", "sem")]
    andamento = [x for x in hoje if x[0] == "andamento"]
    dt = datetime.strptime(data, "%Y-%m-%d")
    cab = [f"Bom dia! Relatório de {SEMANA[dt.weekday()]} {dt.strftime('%d/%m/%Y')}"]
    if not ruins and not andamento:
        cab.append(f"Tudo certo: {certos} de {len(hoje)} vídeos de hoje estão agendados.")
    else:
        cab.append(f"Agendados: {certos} de {len(hoje)}. Com problema: {len(ruins)}. Em produção: {len(andamento)}.")
    corpo = []
    certos_l = [x for x in hoje if x[0] == "ok"]
    if certos_l:
        corpo += ["", "O QUE DEU CERTO"] + [l for _, ls, _ in certos_l for l in ls]
    if ruins:
        corpo += ["", "O QUE NÃO DEU CERTO OU AINDA NÃO TEM RESULTADO"] + [l for _, ls, _ in ruins for l in ls]
    if andamento:
        corpo += ["", "AINDA EM PRODUÇÃO"] + [l for _, ls, _ in andamento for l in ls]
    pend_ontem = [(rot, r) for rot, r in ontem if r[0] in ("falha", "sem")]
    if pend_ontem:
        corpo += ["", f"PENDÊNCIAS DE ONTEM ({ontem_data[8:]}/{ontem_data[5:7]})"] + [l for _, r in pend_ontem for l in r[1]]
    links = [(rot, y) for (rot, _), (_, _, y) in zip([(i[0], 0) for i in dia(data)], hoje) if y]
    if links:
        corpo += ["", "LINKS AGENDADOS NO YOUTUBE"] + [f"- {rot}: {y}" for rot, y in links]
    return "\n".join(cab + corpo)


def config():
    env = {}
    p = os.path.join(os.path.expanduser("~"), "phanterclaw", ".env")
    try:
        for l in open(p, encoding="utf-8"):
            if "=" in l and not l.lstrip().startswith("#"):
                k, v = l.strip().split("=", 1)
                env[k] = v.strip().strip('"').strip("'")
    except Exception:
        pass
    return env.get("BAILEY_API_URL") or "http://127.0.0.1:3100", env.get("BAILEY_API_TOKEN")


def main():
    data = os.environ.get("DATA") or datetime.now(ZoneInfo("America/Sao_Paulo")).strftime("%Y-%m-%d")
    msg = montar(data)
    if "--dry-run" in sys.argv:
        print(msg)
        return 0
    dest = "".join(c for c in os.environ.get("WA_DEST", "") if c.isdigit())
    url, token = config()
    if not dest or not token:
        print("faltou WA_DEST ou o token do Bailey em ~/phanterclaw/.env", file=sys.stderr)
        return 2
    try:
        req = urllib.request.Request(f"{url}/status", headers={"Authorization": f"Bearer {token}"})
        st = json.load(urllib.request.urlopen(req, timeout=15))
        if st.get("state") == "closed":
            print("WhatsApp desconectado no gateway (state=closed): é preciso reparear o aparelho.", file=sys.stderr)
            return 3
    except Exception as e:
        print(f"não consegui consultar o gateway: {type(e).__name__}", file=sys.stderr)
        return 1
    partes = [msg[i:i + 3800] for i in range(0, len(msg), 3800)]
    for p in partes:
        for t in range(1, 4):
            try:
                req = urllib.request.Request(f"{url}/messages", json.dumps({"to": dest, "text": p}).encode(),
                                             {"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
                urllib.request.urlopen(req, timeout=30)
                print("parte enviada")
                break
            except Exception as e:
                print(f"tentativa {t} falhou: {type(e).__name__}", file=sys.stderr)
                if t == 3:
                    return 1
                time.sleep(120)
    return 0


if __name__ == "__main__":
    sys.exit(main())
