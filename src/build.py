# Build the WeChat promo preview page: src/article_source.md -> index.html (media in ./media).
# Isolated from the project page (harness_2/web_1127): no shared assets, no links either way.
# Usage: python3 -I src/build.py
import html, os, re

W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
md = open(f'{W}/src/article_source.md', encoding='utf-8').read()
MEDIA = set(os.listdir(f'{W}/media'))
MISSING = []


def inline(s):
    s = html.escape(s, quote=False).replace('\\*', '*')
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(https?://[^\s<）]+)', r'<a href="\1" target="_blank" rel="noopener">\1</a>', s)
    return s


MRE = re.compile(r'^【(视频|图|GIF)】\s*([^\s（(]+\.(?:mp4|png|jpg|gif))\s*(?:[（(](.*)[）)])?\s*$')


def media(kind, f, note, cap):
    if f not in MEDIA:
        MISSING.append(f)
    label = {'视频': '视频', '图': '图片', 'GIF': 'GIF'}[kind]
    tag = f'<div class="mtag"><span>{label}</span>{html.escape(f)}{" · " + html.escape(note) if note else ""}</div>'
    if kind == '视频':
        pst = f'media/posters/{f[:-4]}.jpg'
        el = f'<video controls playsinline preload="metadata" poster="{html.escape(pst)}" src="media/{html.escape(f)}"></video>'
    else:
        el = f'<img loading="lazy" src="media/{html.escape(f)}" alt="{html.escape(cap or f)}">'
    c = f'<figcaption>{inline(cap)}</figcaption>' if cap else ''
    return f'<figure class="m m-{"v" if kind == "视频" else "i"}">{tag}{el}{c}</figure>'


def body(lines):
    out, i = [], 0
    while i < len(lines):
        l = lines[i]
        if not l.strip():
            i += 1; continue
        m = MRE.match(l.strip())
        if m:
            cap = None
            if i + 1 < len(lines) and lines[i + 1].startswith('> '):
                cap = lines[i + 1][2:].strip(); i += 1
            out.append(media(*m.groups(), cap)); i += 1; continue
        if l.startswith('### '):
            h = l[4:].strip(); mm = re.match(r'(\d+)\s+(.*)', h)
            out.append(f'<h2><b>{mm.group(1)}</b>{inline(mm.group(2))}</h2>' if mm else f'<h2>{inline(h)}</h2>'); i += 1; continue
        if l.strip() == '---':
            out.append('<hr>'); i += 1; continue
        if l.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                if not re.match(r'^\|[\s\-|:]+\|$', lines[i]):
                    rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')])
                i += 1
            t = '<tr>' + ''.join(f'<th>{inline(c)}</th>' for c in rows[0]) + '</tr>'
            t += ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows[1:])
            out.append(f'<div class="tw"><table>{t}</table></div>'); continue
        if re.match(r'^(\s*)([-*]|\d+\.) ', l):
            stack, html_l = [], []
            while i < len(lines) and re.match(r'^(\s*)([-*]|\d+\.) ', lines[i]):
                mm = re.match(r'^(\s*)([-*]|\d+\.) (.*)', lines[i]); d = len(mm.group(1)) // 2
                tg = 'ol' if mm.group(2)[0].isdigit() else 'ul'
                while len(stack) > d + 1:
                    html_l.append(f'</li></{stack.pop()}>')
                if len(stack) == d + 1:
                    html_l.append('</li>')
                else:
                    stack.append(tg); html_l.append(f'<{tg}>')
                html_l.append(f'<li>{inline(mm.group(3))}'); i += 1
            while stack:
                html_l.append(f'</li></{stack.pop()}>')
            out.append(''.join(html_l)); continue
        if l.startswith('> '):
            q = []
            while i < len(lines) and lines[i].startswith('> '):
                q.append(inline(lines[i][2:])); i += 1
            out.append('<blockquote>' + '<br>'.join(q) + '</blockquote>'); continue
        cls = ' class="tagline"' if l.startswith('**Harness². ') else ''
        out.append(f'<p{cls}>{inline(l.strip())}</p>'); i += 1
    return '\n'.join(out)


# split: preamble notes / "## 标题" info block / "## 正文" article
parts = re.split(r'^## ', md, flags=re.M)
pre = parts[0].splitlines()
sec = {p.split('\n', 1)[0].strip(): p.split('\n', 1)[1] for p in parts[1:]}
info = next(v for k, v in sec.items() if k.startswith('标题')).splitlines()
art = sec['正文'].splitlines()

notes = [inline(l[2:]) for l in pre if l.startswith('> ') and '目录：' not in l]  # local paths stay out of the page
title = next(l.strip() for l in info if l.strip() and not l.startswith(('**', '>', '---')))
summ = next(re.sub(r'^\*\*摘要栏.*?\*\*\s*', '', l) for l in info if l.startswith('**摘要栏'))
cover = next(l for l in info if l.startswith('**封面'))
cover_f = re.search(r'(\S+?\.(?:png|jpg))', cover).group(1)
nchar = len(summ)

title_card = f'<p class="summ"><strong>{inline(title)}</strong></p><div class="cnt">已选定第一版 · {len(title)} 字</div>'
article = body(art)

page = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{html.escape(title)} · 公众号宣传稿预览</title>
<style>
:root {{ --bg:#eef0f3; --paper:#fff; --ink:#1f2329; --ink2:#55606c; --ink3:#8a939d; --line:#e3e6ea; --acc:#e2702f; --acc-bg:#fdf1ea; --tag:#2f6fdf; --tag-bg:#eaf1fd; --bar:#1b1f26; --barink:#f2f4f7; }}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{ --bg:#0f1115; --paper:#191c21; --ink:#e6e8eb; --ink2:#a9b0b9; --ink3:#7b838d; --line:#2b3038; --acc:#f08a4b; --acc-bg:#2b1e16; --tag:#7aa7f5; --tag-bg:#1a2436; --bar:#0a0c0f; }} }}
:root[data-theme="dark"] {{ --bg:#0f1115; --paper:#191c21; --ink:#e6e8eb; --ink2:#a9b0b9; --ink3:#7b838d; --line:#2b3038; --acc:#f08a4b; --acc-bg:#2b1e16; --tag:#7aa7f5; --tag-bg:#1a2436; --bar:#0a0c0f; }}
* {{ box-sizing:border-box; }}
html {{ -webkit-text-size-adjust:100%; }}
body {{ margin:0; background:var(--bg); color:var(--ink); font:16px/1.75 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif; }}
.bar {{ position:sticky; top:0; z-index:10; background:var(--bar); color:var(--barink); padding:10px 16px; display:flex; flex-wrap:wrap; gap:8px 16px; align-items:center; font-size:13px; line-height:1.5; }}
.bar .badge {{ background:var(--acc); color:#fff; font-weight:700; border-radius:6px; padding:2px 8px; white-space:nowrap; }}
.bar .iso {{ opacity:.85; flex:1 1 320px; }}
.bar .ctl {{ display:flex; gap:6px; flex-wrap:wrap; }}
.bar button {{ font:inherit; color:var(--barink); background:transparent; border:1px solid rgba(255,255,255,.28); border-radius:6px; padding:3px 10px; cursor:pointer; }}
.bar button[aria-pressed="true"] {{ background:rgba(255,255,255,.16); border-color:rgba(255,255,255,.6); }}
.wrap {{ max-width:1180px; margin:0 auto; padding:24px 16px 80px; display:grid; grid-template-columns:minmax(0,340px) minmax(0,1fr); gap:28px; align-items:start; }}
@media (max-width:900px) {{ .wrap {{ grid-template-columns:minmax(0,1fr); }} }}
.side {{ position:sticky; top:64px; display:flex; flex-direction:column; gap:16px; }}
@media (max-width:900px) {{ .side {{ position:static; }} }}
.card {{ background:var(--paper); border:1px solid var(--line); border-radius:12px; padding:16px; }}
.card h3 {{ margin:0 0 10px; font-size:13px; letter-spacing:.06em; color:var(--ink3); font-weight:600; }}
.summ {{ font-size:14px; line-height:1.7; margin:0; }}
.cnt {{ font-size:12px; color:var(--ink3); margin-top:6px; }}
.cnt.bad {{ color:#d23f31; font-weight:700; }}
.cover img {{ width:100%; border-radius:8px; display:block; aspect-ratio:2.35/1; object-fit:cover; }}
.cover p {{ font-size:12px; color:var(--ink3); margin:6px 0 0; }}
.notes {{ font-size:12px; color:var(--ink2); line-height:1.6; margin:0; padding-left:16px; word-break:break-all; }}
.phone {{ margin:0 auto; width:100%; transition:max-width .25s; }}
.phone.narrow {{ max-width:414px; }}
.phone.wide {{ max-width:720px; }}
.paper {{ background:var(--paper); border:1px solid var(--line); border-radius:14px; padding:26px 20px 40px; }}
.phone.narrow .paper {{ border-radius:28px; padding:28px 16px 40px; box-shadow:0 0 0 8px var(--bar), 0 18px 40px rgba(0,0,0,.18); }}
.art-title {{ font-size:22px; line-height:1.4; font-weight:700; margin:0 0 10px; }}
.byline {{ font-size:14px; color:var(--ink3); margin-bottom:22px; }}
.byline span {{ color:var(--tag); margin-right:10px; }}
.paper p {{ margin:0 0 16px; text-align:justify; letter-spacing:.02em; }}
.paper strong {{ color:var(--acc); }}
.paper h2 {{ font-size:18px; line-height:1.4; margin:34px 0 16px; padding-bottom:8px; border-bottom:2px solid var(--acc); display:flex; gap:10px; align-items:baseline; }}
.paper h2 b {{ color:#fff; background:var(--acc); border-radius:6px; padding:0 7px; font-size:15px; }}
.paper ul, .paper ol {{ margin:0 0 16px; padding-left:22px; }}
.paper li {{ margin:4px 0; }}
.paper li > ul, .paper li > ol {{ margin:4px 0 0; }}
.paper hr {{ border:0; height:1px; background:var(--line); margin:28px 0; }}
.paper blockquote {{ margin:0 0 16px; padding:10px 14px; border-left:3px solid var(--acc); background:var(--acc-bg); color:var(--ink2); font-size:14px; border-radius:0 8px 8px 0; }}
.paper code {{ font-family:"SFMono-Regular",Menlo,Consolas,monospace; font-size:.88em; background:var(--bg); border-radius:4px; padding:1px 4px; }}
.paper a {{ color:var(--tag); word-break:break-all; }}
.tw {{ overflow-x:auto; margin:0 0 18px; }}
.paper table {{ border-collapse:collapse; width:100%; font-size:14px; line-height:1.5; }}
.paper th, .paper td {{ border:1px solid var(--line); padding:7px 8px; text-align:center; }}
.paper th {{ background:var(--bg); font-weight:600; }}
.paper td:first-child, .paper th:first-child {{ text-align:left; }}
figure.m {{ margin:0 0 18px; }}
figure.m video, figure.m img {{ display:block; width:100%; height:auto; border-radius:6px; background:#000; }}
figure.m img {{ background:transparent; }}
figure.m figcaption {{ font-size:13px; color:var(--ink3); text-align:center; margin-top:6px; line-height:1.55; }}
.mtag {{ font-size:12px; line-height:1.5; color:var(--tag); background:var(--tag-bg); border-radius:6px; padding:3px 8px; margin-bottom:6px; word-break:break-all; }}
.mtag span {{ font-weight:700; margin-right:6px; }}
body.clean .mtag {{ display:none; }}
.tagline {{ text-align:center !important; font-size:17px; }}
.foot {{ text-align:center; font-size:12px; color:var(--ink3); margin-top:18px; }}
.warn {{ background:#fdecea; color:#b3261e; border-radius:8px; padding:8px 12px; font-size:13px; }}
</style>
</head>
<body>
<div class="bar" role="banner">
  <span class="badge">宣传稿预览</span>
  <span class="iso">公众号推文审稿页 · 与项目主页隔离：独立仓库/目录、无相互链接、noindex，勿部署到项目网站</span>
  <span class="ctl">
    <button type="button" data-w="narrow" aria-pressed="true">手机宽度</button>
    <button type="button" data-w="wide" aria-pressed="false">宽屏</button>
    <button type="button" id="tg" aria-pressed="true">素材标注</button>
  </span>
</div>
<div class="wrap">
  <aside class="side">
    {f'<div class="warn">缺少素材：{"、".join(MISSING)}</div>' if MISSING else ''}
    <div class="card"><h3>标题</h3>{title_card}</div>
    <div class="card"><h3>摘要栏</h3><p class="summ">{inline(summ)}</p><div class="cnt{" bad" if nchar > 120 else ""}">{nchar} / 120 字</div></div>
    <div class="card cover"><h3>封面</h3><img src="media/{cover_f}" alt="封面"><p>{inline(re.sub(r"^\*\*封面：\*\*\s*", "", cover))}</p></div>
    <div class="card"><h3>排版说明</h3><ul class="notes">{"".join(f"<li>{n}</li>" for n in notes)}</ul></div>
  </aside>
  <main class="phone narrow" id="phone">
    <article class="paper">
      <h1 class="art-title">{inline(title)}</h1>
      <div class="byline"><span>Harness²</span>2026-12-02</div>
{article}
    </article>
    <div class="foot">由 src/article_source.md 生成（python3 src/build.py）· 素材取自 Harness2_公众号宣传包_1202</div>
  </main>
</div>
<script>
const ph = document.getElementById('phone');
document.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => {{
  ph.className = 'phone ' + b.dataset.w;
  document.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x === b));
}}));
const tg = document.getElementById('tg');
tg.addEventListener('click', () => {{ const on = tg.getAttribute('aria-pressed') !== 'true'; tg.setAttribute('aria-pressed', on); document.body.classList.toggle('clean', !on); }});
document.addEventListener('play', e => document.querySelectorAll('video').forEach(v => {{ if (v !== e.target) v.pause(); }}), true);
</script>
</body>
</html>
'''
open(f'{W}/index.html', 'w', encoding='utf-8').write(page)
used = set(x for x in re.findall(r'media/([^"]+)"', page) if not x.startswith('posters/'))
print('written index.html; media used', len(used), 'missing', MISSING, 'unused', sorted(MEDIA - used), 'summary chars', nchar)
