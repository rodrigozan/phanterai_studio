# Gera a planilha real (xlsx) e as telas (HTML) do calendário. Uso: /tmp/xl-venv/bin/python gerar.py
import datetime, html, json
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from posts import POSTS

SEM = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"]
CORF = {"Reels": "#7C3AED", "Carrossel": "#F2B705", "Foto": "#16A34A", "Stories": "#06B6D4"}
LINHAS = []
for i, (fmt, ideia, leg, tags) in enumerate(POSTS):
    d = datetime.date(2027, 1, 1) + datetime.timedelta(days=i)
    LINHAS.append((d.strftime("%d/%m"), SEM[d.weekday()], fmt, ideia, leg, tags))

# ---- xlsx real ----
wb = Workbook(); ws = wb.active; ws.title = "Janeiro"
ws["A1"] = "Studio Lia Nails · Calendário de posts · Janeiro 2027"
ws["A1"].font = Font(size=16, bold=True, color="B83280")
ws.merge_cells("A1:F1")
cab = ["Dia", "Semana", "Formato", "Ideia do post", "Legenda pronta", "Hashtags"]
fill = PatternFill("solid", fgColor="217346")
borda = Side(style="thin", color="D0D0D0")
for c, t in enumerate(cab, 1):
    x = ws.cell(row=2, column=c, value=t); x.font = Font(bold=True, color="FFFFFF"); x.fill = fill
    x.alignment = Alignment(vertical="center")
for r, l in enumerate(LINHAS, 3):
    for c, v in enumerate(l, 1):
        x = ws.cell(row=r, column=c, value=v)
        x.alignment = Alignment(wrap_text=True, vertical="top")
        x.border = Border(bottom=borda)
for col, w in zip("ABCDEF", [8, 10, 12, 40, 70, 48]): ws.column_dimensions[col].width = w
ws.freeze_panes = "A3"
wb.save("calendario-janeiro.xlsx")
json.dump(LINHAS, open("linhas.json", "w"), ensure_ascii=False, indent=1)

# ---- tela da planilha (1600x900) ----
def tela(linhas, nome):
    larg = [92, 104, 132, 392, 560, 320]
    rows = ""
    for n, (dia, sem, fmt, ideia, leg, tags) in enumerate(linhas):
        rows += f"""<tr><td class=rn>{n+3}</td><td>{dia}</td><td>{sem}</td><td><b class=f style="background:{CORF[fmt]};color:{'#140B2E' if fmt in ('Carrossel','Foto','Stories') else '#fff'}">{fmt}</b></td><td>{html.escape(ideia)}</td><td>{html.escape(leg)}</td><td class=tg>{html.escape(tags)}</td></tr>"""
    cols = "".join(f"<col style='width:{w}px'>" for w in [50] + larg)
    letras = "".join(f"<th style='width:{w}px'>{l}</th>" for w, l in zip(larg, "ABCDEF"))
    return f"""<!doctype html><meta charset=utf-8><style>
*{{box-sizing:border-box}}body{{margin:0;width:1600px;height:900px;font-family:'Liberation Sans',Arial,sans-serif;background:#fff;color:#1b1b1b;position:relative;overflow:hidden}}
.top{{height:64px;background:#217346;color:#fff;font-size:26px;font-weight:700;padding:16px 24px}}
.fx{{height:44px;border-bottom:1px solid #ddd;font-size:19px;padding:10px 14px;display:flex;gap:18px;align-items:center}}.fx span{{border:1px solid #ccc;padding:3px 16px;font-weight:700}}
table{{border-collapse:collapse;table-layout:fixed;width:{50+sum(larg)}px}}th{{background:#f3f3f3;font-weight:400;font-size:17px;height:32px;border:1px solid #ddd;color:#555}}
td{{border:1px solid #ddd;font-size:18px;padding:5px 9px;height:63px;vertical-align:top;line-height:1.28;overflow:hidden}}td.rn{{background:#f3f3f3;color:#555;text-align:center;font-size:16px}}
tr.h td{{background:#217346;color:#fff;font-weight:700;height:50px;font-size:21px;vertical-align:middle}}tr.t td{{height:48px;font-size:25px;font-weight:700;color:#B83280;vertical-align:middle;border:none}}
.f{{display:inline-block;padding:2px 12px;border-radius:12px;font-size:17px}}.tg{{font-size:15px;color:#2b5aa8;word-break:break-word}}
.tab{{position:absolute;left:0;right:0;bottom:0;height:46px;background:#f3f3f3;border-top:1px solid #ddd}}.tab b{{position:absolute;left:60px;top:0;height:46px;padding:11px 26px;color:#217346;font-size:21px;background:#fff;border-bottom:4px solid #217346}}
</style><body><div class=top>calendario-janeiro.xlsx</div><div class=fx><span>E3</span>Legenda pronta</div>
<table><colgroup>{cols}</colgroup><tr><th></th>{letras}</tr>
<tr class=t><td class=rn style="border:1px solid #ddd">1</td><td colspan=6>Studio Lia Nails · Calendário de posts · Janeiro 2027</td></tr>
<tr class=h><td class=rn style="background:#f3f3f3;color:#555;font-size:16px;font-weight:400">2</td><td>Dia</td><td>Semana</td><td>Formato</td><td>Ideia do post</td><td>Legenda pronta</td><td>Hashtags</td></tr>{rows}</table>
<div class=tab><b>Janeiro</b></div></body>"""
open("tela-planilha.html", "w").write(tela(LINHAS[:10], "planilha"))

# ---- calendário 16:9 (abertura e capa) ----
dias = ""
for i, l in enumerate(LINHAS):
    fmt = l[2]; cor = CORF[fmt]
    off = 4  # 01/01/2027 = sexta -> coluna 5 (segunda = 1)
    dias += f"<div class=c style='grid-column:{(i + 4) % 7 + 1};background:{cor};color:{'#fff' if fmt=='Reels' else '#140B2E'}'><i>{i+1}</i><b>{fmt}</b></div>"
heads = "".join(f"<div class=hd>{s}</div>" for s in ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"])
open("tela-calendario.html", "w").write(f"""<!doctype html><meta charset=utf-8><style>
*{{box-sizing:border-box}}body{{margin:0;width:1920px;height:1080px;background:#3D2F4B;font-family:'Liberation Sans',Arial,sans-serif;overflow:hidden;position:relative}}
.card{{position:absolute;left:700px;top:250px;width:1060px;height:780px;background:#fff;border-radius:22px;padding:26px 30px;transform:rotate(2.2deg);box-shadow:0 40px 90px #0009}}
h1{{margin:0 0 14px;font-size:44px;color:#B83280;font-family:Georgia,serif;font-style:italic}}h1 small{{font:600 22px 'Liberation Sans';color:#8a7d6f;letter-spacing:4px;margin-left:16px}}
.g{{display:grid;grid-template-columns:repeat(7,1fr);gap:9px}}.hd{{font-size:20px;color:#8a7d6f;text-align:center;font-weight:700}}
.c{{border-radius:12px;height:104px;padding:8px 10px;display:flex;flex-direction:column;justify-content:space-between}}.c i{{font-style:normal;font-weight:700;font-size:24px}}.c b{{font-size:21px}}
</style><body><div class=card><h1>Janeiro 2027<small>STUDIO LIA NAILS</small></h1><div class=g>{heads}{dias}</div></div></body>""")
