import base64, re, sys
html_path, photos = sys.argv[1], sys.argv[2]
b = lambda f: 'data:image/jpeg;base64,' + base64.b64encode(open(f'{photos}/{f}.jpg','rb').read()).decode()
h = open(html_path, encoding='utf-8').read()
start = h.index('const phCache = {};')
end = h.index("return phCache[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);\n}", start)
end = h.index('}', end + 80) + 1
new = f"""const phCache = {{}};
// Real photos (Pexels 5591460 and 27376258, Pexels licence). The F24 readout and the asset sticker are drawn on top.
const PH_JPG = {{display: '{b('display')}', drum: '{b('drum')}'}};
function phSrc(kind, tag) {{
  const k = kind + tag; if (phCache[k]) return phCache[k];
  const sticker = (x, y) => `<g><rect x="${{x + 1}}" y="${{y + 2}}" width="104" height="26" rx="3" fill="#0000002e"/><rect x="${{x}}" y="${{y}}" width="104" height="26" rx="3" fill="#fefa7c" stroke="#27292b" stroke-width="1.5"/><text x="${{x + 52}}" y="${{y + 18}}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="14" fill="#27292b">${{tag}}</text></g>`;
  const lcd = kind === 'display' ? `<rect x="150" y="54" width="50" height="26" rx="2" fill="#16191d"/><text x="197" y="75" text-anchor="end" font-family="'Courier New',monospace" font-weight="700" font-size="22" letter-spacing="1" fill="#6fd0ff" style="filter:drop-shadow(0 0 2px #2aa8ff)">F24</text>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><image href="${{PH_JPG[kind]}}" width="320" height="240" preserveAspectRatio="xMidYMid slice"/>${{lcd}}${{kind === 'display' ? sticker(10, 10) : sticker(10, 204)}}</svg>`;
  return phCache[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}}"""
h = h[:start] + new + h[end:]
open(html_path, 'w', encoding='utf-8').write(h)
print(len(h))
