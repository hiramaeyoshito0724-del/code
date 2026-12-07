# -*- coding: utf-8 -*-
"""新作問題集 PDF ジェネレータ: 問題データ -> HTML -> (Chromium) -> PDF"""
import html, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

CSS = r"""
@page { size: A4; margin: 17mm 15mm 16mm 15mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body {
  font-family: "IPAGothic", "IPAPGothic", sans-serif;
  font-size: 9.6pt; line-height: 1.62; color: #111; margin: 0;
}
code, pre, .mono { font-family: "DejaVu Sans Mono", "IPAGothic", monospace; }
h1.book { font-size: 20pt; text-align: center; margin: 0 0 2mm; letter-spacing: .04em; }
h1.book + .sub { text-align: center; font-size: 11pt; color: #444; margin-bottom: 8mm; }
h2.kai {
  font-size: 15pt; margin: 0 0 5mm; padding: 2.5mm 0 2.5mm 4mm;
  border-left: 5px solid #1f4e79; background: #eef3f9; page-break-before: always;
}
h2.kai .sub { font-size: 10pt; color: #1f4e79; font-weight: normal; margin-left: 3mm; }
h3.sec { font-size: 11.5pt; margin: 6mm 0 2mm; border-bottom: 1.6px solid #1f4e79; padding-bottom: 1mm; }
h3.q {
  font-size: 12.5pt; margin: 0 0 3mm; padding: 2mm 3mm; background: #1f4e79; color: #fff;
  page-break-before: always; page-break-after: avoid;
}
h3.q.nobreak { page-break-before: auto; }
h4 { font-size: 10.4pt; margin: 4mm 0 1.5mm; color: #1f4e79; page-break-after: avoid; }
p { margin: 0 0 2mm; text-align: justify; }
ul, ol { margin: 0 0 2mm; padding-left: 6mm; }
li { margin-bottom: .8mm; }
.u { text-decoration: underline; text-underline-offset: 2px; }
.kw { font-family: "DejaVu Sans Mono","IPAGothic",monospace; background: #f2f2f2; padding: 0 1px; border-radius: 2px; }
.note { background: #fffbe6; border: 1px solid #e8d98a; padding: 2.2mm 3mm; margin: 2mm 0; font-size: 9.2pt; }
.algo { background: #f5f7fa; border: 1px solid #c9d4e2; padding: 2.2mm 3mm; margin: 2mm 0; }
pre.code {
  font-size: 8.5pt; line-height: 1.42; background: #fbfbfb; border: 1px solid #ccc;
  padding: 2mm 2mm 2mm 0; margin: 1.5mm 0 3mm; white-space: pre; overflow-x: hidden;
  page-break-inside: avoid;
}
pre.code.long { page-break-inside: auto; }
pre.code .ln { display: inline-block; width: 7mm; text-align: right; color: #999; margin-right: 2.5mm;
               border-right: 1px solid #ddd; padding-right: 1.5mm; }
pre.code .cm { color: #0a7a3c; }
pre.code .fill { background: #fff2b2; }
table.ex { width: 100%; border-collapse: collapse; margin: 1.5mm 0 3mm; page-break-inside: avoid; }
table.ex th { font-size: 9pt; text-align: left; font-weight: bold; padding: 0 0 1mm 0; width: 50%; }
table.ex td { vertical-align: top; width: 50%; padding: 0 1.5mm 0 0; }
table.ex td:last-child { padding: 0 0 0 1.5mm; }
pre.io { font-size: 8.4pt; line-height: 1.38; border: 1px solid #999; padding: 1.5mm 2mm;
         margin: 0; white-space: pre-wrap; word-break: break-all; min-height: 8mm; background: #fff; }
.cap { font-size: 8.4pt; color: #555; margin: .5mm 0 2mm; }
.step { margin: 0 0 2.5mm; }
.step > .lbl { display: inline-block; background: #1f4e79; color: #fff; font-size: 8.6pt;
               padding: 0.3mm 2mm; border-radius: 2px; margin-right: 2mm; font-weight: bold; }
.toc { font-size: 9.4pt; }
.toc td { padding: .7mm 2mm .7mm 0; vertical-align: top; }
.toc td.n { white-space: nowrap; color: #1f4e79; font-weight: bold; width: 18mm; }
.ans { border-left: 4px solid #2e7d32; padding-left: 3mm; }
h4.ans-h { color: #2e7d32; }
"""

def esc(s):
    return html.escape(s, quote=False)

def code_block(src, mark=None, long=False):
    """行番号つきコードブロック。mark: ハイライトする行番号 set"""
    mark = mark or set()
    out = []
    for i, line in enumerate(src.rstrip("\n").split("\n"), 1):
        e = esc(line)
        # コメントを緑に
        if "/*" in e and "*/" in e:
            a = e.index("/*"); b = e.index("*/") + 2
            e = e[:a] + '<span class="cm">' + e[a:b] + "</span>" + e[b:]
        cls = ' class="fill"' if i in mark else ""
        out.append('<span class="ln">%d</span><span%s>%s</span>' % (i, cls, e))
    return '<pre class="code%s">%s</pre>' % (" long" if long else "", "\n".join(out))

def plain_block(src, long=False):
    return '<pre class="code%s">%s</pre>' % (" long" if long else "", esc(src.rstrip("\n")))

def run_prog(prog, inp):
    p = os.path.join(ROOT, prog)
    r = subprocess.run([p], input=inp, capture_output=True, text=True, timeout=60)
    if r.returncode != 0:
        raise RuntimeError("%s returned %d" % (prog, r.returncode))
    return r.stdout

def examples_table(prog, items):
    """items: [(入力文字列, 注釈 or None), ...] 出力は実際に実行して得る"""
    rows = []
    for inp, cap in items:
        out = run_prog(prog, inp)
        rows.append(
            '<table class="ex"><tr><th>入力例</th><th>出力例</th></tr>'
            '<tr><td><pre class="io">%s</pre></td><td><pre class="io">%s</pre></td></tr></table>'
            % (esc(inp.rstrip("\n")) or "&nbsp;", esc(out.rstrip("\n")) or "&nbsp;")
            + (('<p class="cap">%s</p>' % cap) if cap else "")
        )
    return "\n".join(rows)

def read_src(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return f.read()

def build(parts, out_html, out_pdf):
    doc = ('<!doctype html><html lang="ja"><head><meta charset="utf-8">'
           '<title>情報領域演習第三 新作問題集</title><style>%s</style></head><body>%s</body></html>'
           % (CSS, "\n".join(parts)))
    with open(out_html, "w", encoding="utf-8") as f:
        f.write(doc)
    js = r"""
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://%s', { waitUntil: 'load' });
  await p.pdf({ path: '%s', format: 'A4', printBackground: true,
                displayHeaderFooter: true,
                headerTemplate: '<div style="font-size:7pt;width:100%%;padding:0 15mm;color:#666;font-family:sans-serif;">情報領域演習第三　新作問題集（誘導つき）</div>',
                footerTemplate: '<div style="font-size:7pt;width:100%%;text-align:center;color:#666;font-family:sans-serif;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
                margin: { top: '17mm', bottom: '14mm', left: '15mm', right: '15mm' } });
  await b.close();
})();
""" % (out_html, out_pdf)
    jsf = out_html + ".js"
    with open(jsf, "w") as f:
        f.write(js)
    subprocess.run(["node", jsf], check=True, cwd="/home/user/code")
    print("PDF:", out_pdf, os.path.getsize(out_pdf), "bytes")
