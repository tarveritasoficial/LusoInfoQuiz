# Atribui cada concelho do continente à sua NUTS III (2024) testando um ponto interior do concelho
# contra os polígonos NUTS III do Eurostat. Gera tools/concelhos_nuts3_2024.json.
# Uso: assign_nuts3.py ContinenteConcelhos.geojson nutsrg_3.json
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
conc = json.load(open(sys.argv[1])); nuts = json.load(open(sys.argv[2]))

def polys(g): return [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
def inside(pt, ring):
    x, y = pt; c = False
    for i in range(len(ring)):
        x0, y0 = ring[i]; x1, y1 = ring[i-1]
        if (y0 > y) != (y1 > y) and x < (x1-x0)*(y-y0)/(y1-y0)+x0: c = not c
    return c
def in_geom(pt, g): return any(inside(pt, p[0]) and not any(inside(pt, h) for h in p[1:]) for p in polys(g))
def area(r): return abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r))))/2

def interior_points(g, n=9):
    """Grelha de pontos dentro do maior polígono (votação contra a generalização do Eurostat)."""
    ring = max((p[0] for p in polys(g)), key=area)
    xs = [q[0] for q in ring]; ys = [q[1] for q in ring]
    pts = []
    for i in range(1, n):
        for j in range(1, n):
            p = (min(xs) + (max(xs)-min(xs))*i/n, min(ys) + (max(ys)-min(ys))*j/n)
            if inside(p, ring): pts.append(p)
    return pts

n3 = [(f['properties']['id'], f['properties']['na'], f['geometry']) for f in nuts['features']
      if f['properties']['id'].startswith('PT1')]
out = {}
for f in conc['features']:
    p = f['properties']; votes = {}
    for pt in interior_points(f['geometry']):
        for nid, na, g in n3:
            if in_geom(pt, g): votes[nid] = votes.get(nid, 0) + 1; break
    best = max(votes, key=votes.get)
    na = next(na for nid, na, g in n3 if nid == best)
    share = votes[best] / sum(votes.values())
    out[p['DICO']] = {'concelho': p['Concelho'], 'nuts3': best, 'nome': na, 'antiga': p['NUTIII_DSG']}
    if share < 0.8: print('incerto', p['Concelho'], votes)
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'concelhos_nuts3_2024.json'), 'w'), ensure_ascii=False, indent=0, sort_keys=True)
from collections import Counter
print(len(out), 'concelhos')
for (nid, na), c in sorted(Counter((v['nuts3'], v['nome']) for v in out.values()).items()): print(nid, na, c)
print('--- diferenças em relação à NUTS III antiga (CAOP):')
for v in out.values():
    if v['nome'].upper() != v['antiga'].upper(): print(f"  {v['concelho']}: {v['antiga']} -> {v['nome']}")
