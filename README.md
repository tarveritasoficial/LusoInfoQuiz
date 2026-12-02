# LusoInfoQuiz

Jogos mobile para aprender o mapa de Portugal: aparece o nome de uma região (ou de um rio) e tens de tocar no sítio certo até os encontrar todos.

## 🎮 Jogar online

👉 **[tarveritasoficial.github.io/LusoInfoQuiz](https://tarveritasoficial.github.io/LusoInfoQuiz/)**

| Capítulo | Jogo | Link |
|----------|------|------|
| Território e Regiões | Mapa de Portugal (distritos, NUTS, concelhos) | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/#mapa) |
| Geografia Natural | Rios | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/rivers-map.html) |
| Geografia Natural | Serras e picos | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/peaks-map.html) |
| Geografia Natural | Cascatas | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/waterfalls-map.html) |
| Geologia | Mapa geológico | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/geology-map.html) |
| Geologia | Geossítios | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/geosites-map.html) |
| Infraestruturas Humanas | Instalações militares | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/bases-map.html) |
| Infraestruturas Humanas | Barragens e albufeiras | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/barragens-map.html) |
| História e Património | Castelos | [Jogar](https://tarveritasoficial.github.io/LusoInfoQuiz/castles-map.html) |

Funciona no telemóvel, tablet e computador, e pode ser instalado como app.

## Mapas

| Mapa | Regiões |
|------|---------|
| **Distritos** | 18 distritos + 2 regiões autónomas (Açores e Madeira) |
| **NUTS I** | 3 regiões: Continente, Açores, Madeira |
| **NUTS II** | 9 regiões: Norte, Centro, Oeste e Vale do Tejo, Grande Lisboa, Península de Setúbal, Alentejo, Algarve, Açores, Madeira |
| **NUTS III** | 26 sub-regiões, de Alto Minho ao Algarve, mais Açores e Madeira |
| **Concelhos** | 18 distritos e 2 regiões autónomas, 308 concelhos: Aveiro (19), Beja (14), Braga (14), Bragança (12), Castelo Branco (11), Coimbra (17), Évora (14), Faro (16), Guarda (14), Leiria (16), Lisboa (16), Portalegre (15), Porto (18), Santarém (21), Setúbal (13), Viana do Castelo (10), Vila Real (14), Viseu (24), Açores (19), Madeira (11) |
| **Concelhos por NUTS III** | 24 sub-regiões do continente: Alentejo Central (14), Alentejo Litoral (5), Algarve (16), Alto Alentejo (15), Alto Minho (10), Alto Tâmega e Barroso (6), Área Metropolitana do Porto (17), Ave (8), Baixo Alentejo (13), Beira Baixa (8), Beiras e Serra da Estrela (15), Cávado (6), Douro (19), Grande Lisboa (9), Lezíria do Tejo (11), Médio Tejo (11), Oeste (12), Península de Setúbal (9), Região de Aveiro (11), Região de Coimbra (19), Região de Leiria (10), Tâmega e Sousa (11), Terras de Trás-os-Montes (9), Viseu Dão Lafões (14) |

As NUTS seguem a divisão de 2024 (Regulamento (UE) 2023/674 da Comissão).

### Rios de Portugal (`rivers-map.html`)

Encontra 12 rios no mapa: Minho, Lima, Cávado, Ave, Douro, Vouga, Mondego, Lis, Zêzere, Tejo, Sado e Guadiana. Conta o rio mais próximo do toque, por isso não é preciso acertar exatamente na linha. Tem os mesmos modos (Clássico, Difícil, Explorar) e guarda o recorde de cada modo.

## Modos

| Modo | Regras |
|------|--------|
| **Clássico** | 3 tentativas por região. Ao errar, vês o nome da região onde tocaste. Depois de 3 erros, a região certa é revelada (a laranja). |
| **Difícil** | 1 tentativa por região e sem dizer onde tocaste. |
| **Explorar** | Sem tempo nem erros: toca em qualquer região para ver o nome. |

No fim recebes 1 a 3 estrelas, o tempo, a precisão e a lista das regiões a rever. O recorde de cada modo fica guardado no telemóvel.

## Funcionalidades

- Nos quizzes de pontos podes jogar 10 perguntas, 15 ou 20, ou todas, com um recorde para cada duração
- Um toque entre marcadores muito juntos aproxima o mapa em vez de contar um erro
- O menu mostra as estrelas conquistadas em cada capítulo

- Pensado para telemóvel (vertical), mas também funciona em tablet e computador
- Pode ser instalado como app (PWA): no telemóvel, abre o link e escolhe "Adicionar ao ecrã principal"
- Funciona offline depois da primeira visita
- Sons e vibração (o som pode ser desligado)
- Os Açores e a Madeira aparecem em caixas à parte, e a caixa inteira conta como toque, porque as ilhas são pequenas

## Estrutura

```
index.html            ecrãs (menu por capítulos, mapa, jogo, fim)
style.css             estilos
game.js               lógica do jogo
castles-map.html/.js  jogo dos castelos (idem)
maps/castles.js       37 castelos (coordenadas e curiosidades)
games.js              registo dos jogos (menu, recordes, ligações)
quiz-core.js/quiz.css motor e estilos comuns dos quizzes de mapa
rivers-map.html/.js   jogo dos rios (só desenho e deteção do toque)
maps/rivers.js        traçado dos rios (gerado por tools/build_rivers.py)
maps/*.js             contornos SVG de cada mapa (gerados)
tools/build_map.py    gera os ficheiros de maps/ a partir de GeoJSON
sw.js                 service worker (offline)
manifest.webmanifest  instalação como app
.github/workflows/pages.yml  publicação automática no GitHub Pages
```

Não precisa de build: é HTML, CSS e JavaScript simples. Para testar localmente:

```
python3 -m http.server 8000
# abrir http://localhost:8000
```

## GitHub Pages

O site está publicado em **https://tarveritasoficial.github.io/LusoInfoQuiz/**.

Cada push para `main` publica o site através do workflow `Deploy GitHub Pages`.
Se o primeiro deploy falhar, vai a **Settings → Pages** e, em *Build and deployment → Source*, escolhe **GitHub Actions**. Depois volta a correr o workflow em **Actions**.

## Dados do mapa

- Distritos: [Natural Earth](https://www.naturalearthdata.com/) (`ne_10m_admin_1_states_provinces`, domínio público).
- Concelhos: [CAOP](https://www.dgterritorio.gov.pt/cartografia/cartografia-tematica/caop), Direção-Geral do Território, via [nmota/caop_GeoJSON](https://github.com/nmota/caop_GeoJSON) (ficheiro `geograficas/ContinenteConcelhos.geojson`; gerar com `caop:11`).
- NUTS: Eurostat GISCO, NUTS 2024 a 1:3 milhões, via [eurostat/Nuts2json](https://github.com/eurostat/Nuts2json) (© EuroGeographics para os limites administrativos). Os Açores e a Madeira usam sempre o contorno do Natural Earth, porque o Nuts2json não traz o arquipélago dos Açores completo.

- Rios: Natural Earth 1:10m (`ne_10m_rivers_lake_centerlines` e `ne_10m_rivers_europe`, domínio público), cortados ao território português; Lima, Cávado, Ave, Vouga e Lis usam traçados manuais (não existem no Natural Earth).

Para regenerar os rios:

```
python3 tools/build_rivers.py ne_10m_rivers_lake_centerlines.geojson ne_10m_rivers_europe.geojson ne_50m_admin_0_countries.geojson
```

Para regenerar um mapa:

```
python3 tools/build_map.py nutsrg_1.json nuts - nuts1 "NUTS I" maps/nuts1.js ne_10m_admin_1_states_provinces.geojson
```

## Adicionar um jogo

1. Cria `novo-map.html` (copia `castles-map.html`) e `novo-map.js` com `draw`, `hit`, `mark` e `isMarked` (ver `castles-map.js`).
2. Acrescenta uma entrada a `GAMES` em `games.js` (com o `chapter`; os capítulos estão em `CHAPTERS`): o menu, os recordes e as ligações "Mais desafios" atualizam-se sozinhos.
3. Junta os ficheiros novos ao `sw.js` e ao `cp` de `.github/workflows/pages.yml`.
