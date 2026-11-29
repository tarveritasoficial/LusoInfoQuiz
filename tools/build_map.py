# Uso: build_map.py <geojson> <tipo: ne|nuts|caop:<código distrito>> <-> <chave> <título> <saida.js> [ilhas-natural-earth.geojson]
# caop-ra gera os concelhos dos Açores ou da Madeira (CAOP geograficas/Açores|Madeira), com os
#   grupos de ilhas dos Açores em caixas separadas para as ilhas não ficarem minúsculas.
# caop-n3:PT111 gera os concelhos da NUTS III indicada (2024), segundo tools/concelhos_nuts3_2024.json.
# caop:11 gera os concelhos do distrito 11 (Lisboa) a partir de ContinenteConcelhos.geojson (CAOP, EPSG:4258),
# enquadrados para ocupar todo o mapa.
# O 7.º argumento (opcional) substitui os Açores e a Madeira pelos contornos do Natural Earth:
# o Nuts2json corta o arquipélago dos Açores (só traz São Miguel e Santa Maria).
import json, math, sys, os
src, kind, nlen, key, title, out = sys.argv[1:7]
islands_src = sys.argv[7] if len(sys.argv) > 7 else None
d = json.load(open(src))
N3MAP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'concelhos_nuts3_2024.json'))) if kind.startswith('caop-n3:') else {}
IS_CONC = kind.startswith('caop:') or kind.startswith('caop-n3:')

SHORT = {
  'Área Metropolitana do Porto': 'AM Porto', 'Beiras e Serra da Estrela': 'Beiras e S. Estrela',
  'Terras de Trás-os-Montes': 'Trás-os-Montes', 'Alto Tâmega e Barroso': 'Alto Tâmega',
  'Viseu Dão Lafões': 'Viseu Dão Lafões', 'Oeste e Vale do Tejo': 'Oeste e V. Tejo',
  'Península de Setúbal': 'Pen. Setúbal', 'Região de Coimbra': 'R. Coimbra', 'Região de Leiria': 'R. Leiria',
  'Região de Aveiro': 'R. Aveiro', 'Alentejo Litoral': 'Alentejo Litoral',
  'Sobral de Monte Agraço': 'Sobral M. Agraço', 'Vila Franca de Xira': 'V. F. Xira',
}

SMALL_WORDS = {'de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o'}
def title_pt(s):
    def word(w, first):
        parts = w.split('-')
        return '-'.join(x if (i or not first) and x in SMALL_WORDS else x.capitalize() for i, x in enumerate(parts))
    return ' '.join(word(w, i == 0) for i, w in enumerate(s.lower().split()))

feats = []
for f in d['features']:
    p = f['properties']
    if kind == 'caop-ra':
        name = (p.get('MUNICIPIO') or p.get('Municipio')).strip()
        if name.isupper(): name = title_pt(name)
        name = name.replace(' de S. ', ' de São ')
        feats.append((name, f['geometry'], p.get('Dico') or p.get('DICO')))
        continue
    if kind.startswith('caop-n3:'):
        if N3MAP[p['DICO']]['nuts3'] != kind[8:]: continue
        name = title_pt(p['Concelho'])
    elif kind.startswith('caop:'):
        if not p['DICO'].startswith(kind[5:]): continue
        name = title_pt(p['Concelho'])
    elif kind == 'ne':
        if p.get('adm0_a3') != 'PRT': continue
        name = p['name']
    else:
        if not p['id'].startswith('PT'): continue
        name = p['na']
    if kind.startswith('caop'): pass
    elif 'Açores' in name or name == 'Azores': name = 'Açores'
    elif 'Madeira' in name: name = 'Madeira'
    name = name.replace(' (PT)', '')
    feats.append((name, f['geometry'], None))

if islands_src:
    isl = {f['properties']['name']: f['geometry'] for f in json.load(open(islands_src))['features']
           if f['properties'].get('adm0_a3') == 'PRT' and f['properties']['name'] in ('Azores', 'Madeira')}
    swap = {'Açores': isl['Azores'], 'Madeira': isl['Madeira']}
    feats = [(n, swap.get(n, g), c) for n, g, c in feats]

def polys(g): return [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']

def dp(pts, eps):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy)
    imax, dmax = 0, 0
    for i in range(1, len(pts)-1):
        q = pts[i]
        dd = abs(dy*q[0]-dx*q[1]+b[0]*a[1]-b[1]*a[0])/L if L > 1e-9 else math.hypot(q[0]-a[0], q[1]-a[1])
        if dd > dmax: imax, dmax = i, dd
    if dmax > eps: return dp(pts[:imax+1], eps)[:-1] + dp(pts[imax:], eps)
    return [a, b]

def proj_factory(lon0, lat0, lon1, lat1, x0, y0, w, h):
    k = math.cos(math.radians((lat0+lat1)/2))
    s = min(w/((lon1-lon0)*k), h/(lat1-lat0))
    ox = x0 + (w - (lon1-lon0)*k*s)/2; oy = y0 + (h - (lat1-lat0)*s)/2
    return lambda lon, lat: (ox + (lon-lon0)*k*s, oy + (lat1-lat)*s)

main = proj_factory(-9.55, 36.95, -6.15, 42.17, 125, 10, 268, 580)
if IS_CONC:
    allc = [c for _, g, _ in feats for poly in polys(g) for c in poly[0]]
    lons = [c[0] for c in allc]; lats = [c[1] for c in allc]
    main = proj_factory(min(lons), min(lats), max(lons), max(lats), 10, 10, 380, 580)
az = proj_factory(-31.35, 36.9, -24.95, 39.8, 8, 40, 116, 100)
md = proj_factory(-17.35, 32.35, -16.2, 33.15, 22, 205, 88, 80)

# Painéis: (prefixos de código, caixa x, y, w, h, rótulo)
PANELS = {
  'acores': [(('48', '49'), 10, 30, 150, 180, 'Grupo Ocidental'),
             (('43', '44', '45', '46', '47'), 10, 238, 380, 200, 'Grupo Central'),
             (('42',), 10, 466, 280, 124, 'São Miguel'),
             (('41',), 296, 466, 94, 124, 'Sta. Maria')],
  'madeira': [(('32',), 240, 40, 150, 150, None),
              (('31',), 10, 220, 380, 300, None)],
}
# Ilhas Selvagens (lat < 32.3) e Desertas (a sudeste da Madeira) ficam de fora: desabitadas e afastadas.
def keep_ring(ring):
    lo = [q[0] for q in ring]; la = [q[1] for q in ring]
    return min(la) > 32.3 and not (min(lo) > -16.62 and max(la) < 32.6)
decor = []
ra_proj = {}
if kind == 'caop-ra':
    which = 'acores' if any(c.startswith('4') for _, _, c in feats) else 'madeira'
    for prefixes, x, y, w, h, label in PANELS[which]:
        pts = [q for n, g, c in feats if c[:2] in prefixes for poly in polys(g) if keep_ring(poly[0]) for q in poly[0]]
        lons = [q[0] for q in pts]; lats = [q[1] for q in pts]
        P = proj_factory(min(lons), min(lats), max(lons), max(lats), x + 12, y + 12, w - 24, h - 24)
        for pr in prefixes: ra_proj[pr] = P
        if label:
            xs, ys = zip(*[P(*q) for q in pts])
            decor.append({'x': round(min(xs) - 12, 1), 'y': round(min(ys) - 12, 1), 'w': round(max(xs) - min(xs) + 24, 1),
                          'h': round(max(ys) - min(ys) + 24, 1), 'label': label})

def area_centroid(pts):
    A = cx = cy = 0
    for i in range(len(pts)):
        x0, y0 = pts[i]; x1, y1 = pts[(i+1) % len(pts)]
        c = x0*y1 - x1*y0; A += c; cx += (x0+x1)*c; cy += (y0+y1)*c
    if abs(A) < 1e-9: return 0, pts[0]
    return abs(A)/2, (cx/(3*A), cy/(3*A))

def inside(pt, ring):
    x, y = pt; c = False
    for i in range(len(ring)):
        x0, y0 = ring[i]; x1, y1 = ring[i-1]
        if (y0 > y) != (y1 > y) and x < (x1-x0)*(y-y0)/(y1-y0)+x0: c = not c
    return c

def label_point(ring):
    a, c = area_centroid(ring)
    if inside(c, ring): return c
    # procura na horizontal do centróide o segmento interior mais largo
    xs = []
    for i in range(len(ring)):
        x0, y0 = ring[i]; x1, y1 = ring[i-1]
        if (y0 > c[1]) != (y1 > c[1]): xs.append((x1-x0)*(c[1]-y0)/(y1-y0)+x0)
    xs.sort()
    best = max(((xs[i+1]-xs[i], (xs[i]+xs[i+1])/2) for i in range(0, len(xs)-1, 2)), default=(0, c[0]))
    return (best[1], c[1])

regions = []
for name, g, code in feats:
    if kind == 'caop-ra': P, filt = ra_proj[code[:2]], keep_ring
    elif name == 'Açores': P, filt = az, None
    elif name == 'Madeira': P, filt = md, (lambda ring: min(q[1] for q in ring) > 32.3)
    else: P, filt = main, None
    parts, biggest = [], (0, None)
    for poly in polys(g):
        if filt and not filt(poly[0]): continue
        for ri, ring in enumerate(poly):
            pts = dp([P(*q) for q in ring], 0.35)
            if len(pts) < 3: continue
            if ri == 0:
                a, _ = area_centroid(pts)
                if a > biggest[0]: biggest = (a, pts)
            parts.append('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z')
    lx, ly = label_point(biggest[1])
    r = {'id': name.lower().replace(' ', '-'), 'name': name, 'd': ''.join(parts), 'lx': round(lx, 1), 'ly': round(ly, 1)}
    if name in SHORT and SHORT[name] != name: r['short'] = SHORT[name]
    elif kind.startswith('caop') and len(name) > 15:
        # "Vila Nova de Gaia" -> "V. N. Gaia": iniciais exceto a última palavra
        w = [x for x in name.split() if x not in SMALL_WORDS]
        if len(w) > 1: r['short'] = ' '.join(x[0] + '.' for x in w[:-1]) + ' ' + w[-1]
    regions.append(r)

import unicodedata
regions.sort(key=lambda r: unicodedata.normalize('NFD', r['name']).encode('ascii', 'ignore').decode().lower())
meta = {'title': title, 'viewBox': '0 0 400 600', 'regions': regions}
if decor: meta['decor'] = decor
src_note = 'Natural Earth (domínio público)' if kind == 'ne' else 'CAOP, Direção-Geral do Território, via nmota/caop_GeoJSON' if kind.startswith('caop') else 'Eurostat GISCO NUTS 2024 via eurostat/Nuts2json (© EuroGeographics)'
js = f'// Gerado por tools/build_map.py — fonte: {src_note}\n'
js += 'window.LEVELS = window.LEVELS || {};\n'
js += f'window.LEVELS[{json.dumps(key)}] = ' + json.dumps(meta, ensure_ascii=False) + ';\n'
open(out, 'w').write(js)
print(key, len(regions), len(js))
