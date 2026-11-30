# Uso: build_rivers.py <ne_10m_rivers_lake_centerlines.geojson> <ne_10m_rivers_europe.geojson> <ne_50m_admin_0_countries.geojson> [saida.js]
# Gera maps/rivers.js com o traçado dos rios do jogo "Rios de Portugal", já projetado
# nas coordenadas do mapa (viewBox 400x600, igual a maps/distritos.js).
# Fontes: Natural Earth 1:10m (domínio público) — rivers_lake_centerlines e rivers_europe.
# Os rios que o Natural Earth não traz (Lima, Cávado, Ave, Vouga, Lis) usam traçados manuais.
# Cada rio é cortado ao território português (com uma pequena margem, para manter os troços
# de fronteira do Minho, Douro, Tejo e Guadiana) e simplificado (Douglas-Peucker).
import json, math, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ne_main, ne_eu, ne_countries = sys.argv[1:4]
out = sys.argv[4] if len(sys.argv) > 4 else os.path.join(ROOT, 'maps', 'rivers.js')

K = math.cos(math.radians(39.56))
S = min(268 / (3.4 * K), 580 / 5.22)
OX = 125 + (268 - 3.4 * K * S) / 2
OY = 10 + (580 - 5.22 * S) / 2
def project(lon, lat): return (OX + (lon + 9.55) * K * S, OY + (42.17 - lat) * S)

# id, nome, nomes no Natural Earth (ou None = traçado manual), rótulo (lon, lat), curiosidade
RIVERS = [
  ('minho', 'Minho', {'Minho', 'Mio'}, (-8.55, 42.06), 'Forma a fronteira entre Portugal e Espanha e desagua junto a Caminha.'),
  ('lima', 'Lima', None, (-8.58, 41.77), 'Nasce na Galiza e desagua em Viana do Castelo.'),
  ('cavado', 'Cávado', None, (-8.45, 41.58), 'Nasce na Serra do Larouco e desagua em Esposende.'),
  ('ave', 'Ave', None, (-8.45, 41.36), 'Nasce na Serra da Cabreira e desagua em Vila do Conde.'),
  ('douro', 'Douro', {'Duero'}, (-7.55, 41.16), 'Atravessa o norte de Portugal e desagua entre o Porto e Vila Nova de Gaia.'),
  ('vouga', 'Vouga', None, (-8.30, 40.72), 'Nasce na Serra da Lapa e desagua na Ria de Aveiro.'),
  ('mondego', 'Mondego', {'Mondego'}, (-8.50, 40.18), 'É o maior rio inteiramente português: nasce na Serra da Estrela e desagua na Figueira da Foz.'),
  ('lis', 'Lis', None, (-8.86, 39.80), 'Passa por Leiria e desagua no Atlântico junto à Praia da Vieira.'),
  ('zezere', 'Zêzere', {'Zêzere'}, (-7.95, 39.85), 'Nasce na Serra da Estrela e é um dos principais afluentes do Tejo.'),
  ('tejo', 'Tejo', {'Tajo', 'Tejo'}, (-8.40, 39.25), 'É o maior rio da Península Ibérica e desagua no estuário de Lisboa.'),
  ('sado', 'Sado', {'Sado'}, (-8.50, 38.40), 'Corre para norte, ao contrário da maioria dos rios portugueses, e desagua no estuário de Setúbal.'),
  ('guadiana', 'Guadiana', {'Guadiana'}, (-7.47, 37.90), 'Percorre o sudeste de Portugal junto à fronteira com Espanha e desagua em Vila Real de Santo António.'),
]

MANUAL = {
  'lima': [(-8.84, 41.69), (-8.75, 41.71), (-8.66, 41.74), (-8.58, 41.77), (-8.50, 41.79), (-8.42, 41.81), (-8.33, 41.83), (-8.24, 41.86), (-8.16, 41.90)],
  'cavado': [(-8.78, 41.53), (-8.70, 41.53), (-8.62, 41.53), (-8.52, 41.55), (-8.43, 41.57), (-8.35, 41.62), (-8.27, 41.65), (-8.19, 41.67), (-8.10, 41.70), (-8.00, 41.75), (-7.90, 41.77), (-7.80, 41.80), (-7.72, 41.86)],
  'ave': [(-8.75, 41.34), (-8.68, 41.33), (-8.60, 41.34), (-8.53, 41.34), (-8.46, 41.35), (-8.39, 41.39), (-8.31, 41.41), (-8.24, 41.45), (-8.16, 41.50), (-8.08, 41.55), (-8.03, 41.60)],
  'vouga': [(-8.66, 40.68), (-8.58, 40.68), (-8.50, 40.69), (-8.43, 40.71), (-8.36, 40.73), (-8.27, 40.71), (-8.19, 40.74), (-8.10, 40.76), (-8.00, 40.77), (-7.90, 40.80), (-7.80, 40.83), (-7.70, 40.86), (-7.62, 40.88)],
  'lis': [(-8.98, 39.88), (-8.94, 39.85), (-8.90, 39.82), (-8.86, 39.79), (-8.82, 39.76), (-8.80, 39.74), (-8.77, 39.71), (-8.74, 39.69)],
}

# O Natural Earth termina alguns rios antes da foz (os estuários são polígonos):
# estes pontos prolongam o troço cuja ponta está mais perto do primeiro ponto.
EXTEND = {
  'minho': [(-8.82, 41.92), (-8.87, 41.87)],
  'douro': [(-8.68, 41.14)],
  'mondego': [(-8.87, 40.14)],
  'tejo': [(-8.82, 39.06), (-8.92, 39.00), (-8.99, 38.95), (-9.03, 38.88), (-9.06, 38.78), (-9.13, 38.70), (-9.25, 38.68)],
  'sado': [(-8.70, 38.47), (-8.80, 38.49), (-8.92, 38.48)],
}

# Contorno de Portugal continental a partir de maps/distritos.js (já projetado).
dist = open(os.path.join(ROOT, 'maps', 'distritos.js')).read()
data = json.loads(dist[dist.index('{', dist.index('["distritos"] = ')):].rstrip().rstrip(';'))
rings = []
for r in data['regions']:
    if r['id'] in ('açores', 'madeira'): continue
    for sub in re.findall(r'M[^MZ]*', r['d']):
        pts = [tuple(map(float, p.split(','))) for p in re.findall(r'-?[\d.]+,-?[\d.]+', sub)]
        if len(pts) > 2: rings.append(pts)

def inside(x, y):
    c = False
    for ring in rings:
        for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c

def seg_dist(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy or 1)))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)

def near(p, tol=4.5):
    if inside(*p): return True
    return any(seg_dist(p, a, b) <= tol for ring in rings for a, b in zip(ring, ring[1:] + ring[:1]))

def dp(pts, eps):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]
    imax, dmax = 0, 0
    for i in range(1, len(pts) - 1):
        d = seg_dist(pts[i], a, b)
        if d > dmax: imax, dmax = i, d
    if dmax > eps: return dp(pts[:imax + 1], eps)[:-1] + dp(pts[imax:], eps)
    return [a, b]

def lines(path, names):
    res = []
    for f in json.load(open(path))['features']:
        g = f['geometry']
        if not g or f['properties'].get('name') not in names: continue
        for line in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
            if any(-9.6 < lon < -6.1 and 36.9 < lat < 42.2 for lon, lat in line): res.append(line)
    return res

def clip(line):
    runs, cur = [], []
    for lon, lat in line:
        p = project(lon, lat)
        if near(p): cur.append(p)
        elif cur: runs.append(cur); cur = []
    if cur: runs.append(cur)
    return [r for r in runs if len(r) > 1]

out_rivers = []
for rid, name, ne_names, label, tip in RIVERS:
    if ne_names:
        src = lines(ne_main, ne_names) + lines(ne_eu, ne_names)
        # O rivers_europe repete rios do ficheiro principal; fica a versão mais detalhada.
        runs = [r for line in src for r in clip(line)]
    else:
        runs = [[project(*p) for p in MANUAL[rid]]]
    if rid in EXTEND:
        ext = [project(*p) for p in EXTEND[rid]]
        d = lambda q: math.hypot(q[0] - ext[0][0], q[1] - ext[0][1])
        run = min(runs, key=lambda r: min(d(r[0]), d(r[-1])))
        if d(run[0]) < d(run[-1]): run.reverse()
        run.extend(ext)
    runs = [dp(r, 0.45) for r in runs]
    lx, ly = project(*label)
    sx, sy = min((p for r in runs for p in r), key=lambda p: math.hypot(p[0] - lx, p[1] - ly))
    out_rivers.append({'id': rid, 'name': name, 'tip': tip, 'label': [round(sx, 1), round(sy, 1)],
                       'lines': [[v for p in r for v in (round(p[0], 1), round(p[1], 1))] for r in runs]})
    print(f'{name:9s} {len(runs)} troço(s), {sum(len(r) for r in runs)} pontos')

# Espanha (Natural Earth 1:50m), para os rios de fronteira não parecerem estar no mar.
def clip_rect(poly, x0=-150, y0=-250, x1=550, y1=850):
    for inside_fn, inter in (
        (lambda p: p[0] >= x0, lambda a, b: (x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / (b[0] - a[0]))),
        (lambda p: p[0] <= x1, lambda a, b: (x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0]))),
        (lambda p: p[1] >= y0, lambda a, b: (a[0] + (b[0] - a[0]) * (y0 - a[1]) / (b[1] - a[1]), y0)),
        (lambda p: p[1] <= y1, lambda a, b: (a[0] + (b[0] - a[0]) * (y1 - a[1]) / (b[1] - a[1]), y1))):
        res = []
        for i, b in enumerate(poly):
            a = poly[i - 1]
            if inside_fn(b):
                if not inside_fn(a): res.append(inter(a, b))
                res.append(b)
            elif inside_fn(a): res.append(inter(a, b))
        poly = res
        if not poly: break
    return poly

spain = ''
for f in json.load(open(ne_countries))['features']:
    if f['properties'].get('ADM0_A3') != 'ESP': continue
    g = f['geometry']
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        ring = clip_rect([project(*c) for c in poly[0]])
        if len(ring) < 3: continue
        ring = dp(ring + [ring[0]], 0.5)[:-1]
        if len(ring) > 2: spain += 'M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in ring) + 'Z'

with open(out, 'w') as f:
    f.write('// Gerado por tools/build_rivers.py — fonte: Natural Earth 1:10m (domínio público) e traçados manuais\n')
    f.write('window.SPAIN = ' + json.dumps(spain) + ';\n')
    f.write('window.RIVERS = ' + json.dumps(out_rivers, ensure_ascii=False, separators=(',', ':')) + ';\n')
