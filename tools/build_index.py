# Regenera maps/concelhos.js (lista de mapas de concelhos disponíveis) e a linha do README.
import json, os, re, glob
DISTRICTS = {  # código CAOP: (nome, slug, preposição)
  '01': ('Aveiro', 'aveiro', 'de'), '02': ('Beja', 'beja', 'de'), '03': ('Braga', 'braga', 'de'),
  '04': ('Bragança', 'braganca', 'de'), '05': ('Castelo Branco', 'castelo-branco', 'de'),
  '06': ('Coimbra', 'coimbra', 'de'), '07': ('Évora', 'evora', 'de'), '08': ('Faro', 'faro', 'de'),
  '09': ('Guarda', 'guarda', 'da'), '10': ('Leiria', 'leiria', 'de'), '11': ('Lisboa', 'lisboa', 'de'),
  '12': ('Portalegre', 'portalegre', 'de'), '13': ('Porto', 'porto', 'do'), '14': ('Santarém', 'santarem', 'de'),
  '15': ('Setúbal', 'setubal', 'de'), '16': ('Viana do Castelo', 'viana-do-castelo', 'de'),
  '17': ('Vila Real', 'vila-real', 'de'), '18': ('Viseu', 'viseu', 'de'),
}
AUTONOMOUS = [('Açores', 'acores', 'da Região Autónoma dos Açores'), ('Madeira', 'madeira', 'da Região Autónoma da Madeira')]
import unicodedata
def n3slug(name):
    return 'n3-' + unicodedata.normalize('NFD', name).encode('ascii', 'ignore').decode().lower().replace(' ', '-')
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
items = []
for code, (name, slug, prep) in DISTRICTS.items():
    f = os.path.join(root, 'maps', slug + '-concelhos.js')
    if not os.path.exists(f): continue
    n = open(f).read().count('"id":')
    items.append({'key': slug + '-concelhos', 'district': name, 'prep': prep, 'count': n, 'label': f'do distrito {prep} {name}', 'group': 'Distritos'})
import unicodedata
items.sort(key=lambda x: unicodedata.normalize('NFD', x['district']).encode('ascii', 'ignore').decode())
for name, slug, label in AUTONOMOUS:  # regiões autónomas depois dos distritos
    f = os.path.join(root, 'maps', slug + '-concelhos.js')
    if not os.path.exists(f): continue
    n = open(f).read().count('"id":')
    items.append({'key': slug + '-concelhos', 'district': name, 'count': n, 'label': label, 'ra': True, 'group': 'Regiões autónomas'})
# Concelhos por NUTS III (2024), continente
n3 = {}
for v in json.load(open(os.path.join(root, 'tools', 'concelhos_nuts3_2024.json'))).values(): n3[v['nuts3']] = v['nome']
n3items = []
for nid, name in n3.items():
    slug = n3slug(name)
    f = os.path.join(root, 'maps', slug + '.js')
    if not os.path.exists(f): continue
    n = open(f).read().count('"id":')
    n3items.append({'key': slug, 'district': name, 'count': n, 'label': f'da sub-região {name}', 'group': 'NUTS III', 'nuts': nid})
n3items.sort(key=lambda x: unicodedata.normalize('NFD', x['district']).encode('ascii', 'ignore').decode())
open(os.path.join(root, 'maps', 'concelhos.js'), 'w').write(
    '// Gerado por tools/build_index.py — mapas de concelhos disponíveis (carregados a pedido)\n'
    'window.CONCELHOS = ' + json.dumps(items + n3items, ensure_ascii=False) + ';\n')
readme = os.path.join(root, 'README.md'); s = open(readme).read()
total = sum(i['count'] for i in items)
nd = sum(1 for i in items if not i.get('ra')); nra = len(items) - nd
row = f"| **Concelhos** | {nd} distritos" + (f" e {nra} regiões autónomas" if nra else '') + f", {total} concelhos: " + ', '.join(f"{i['district']} ({i['count']})" for i in items) + ' |'
s = re.sub(r'^\| \*\*Concelhos\*\*[^\n]*\|$', row, s, flags=re.M)
if n3items:
    row3 = f"| **Concelhos por NUTS III** | {len(n3items)} sub-regiões do continente: " + ', '.join(f"{i['district']} ({i['count']})" for i in n3items) + ' |'
    if '**Concelhos por NUTS III**' in s: s = re.sub(r'^\| \*\*Concelhos por NUTS III\*\*[^\n]*\|$', row3, s, flags=re.M)
    else: s = s.replace(row, row + '\n' + row3)
open(readme, 'w').write(s)
print(len(items), total)
