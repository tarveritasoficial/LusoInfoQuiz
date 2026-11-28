# ViriatoHeritage

Jogo mobile para aprender o mapa de Portugal: aparece o nome de um dos **18 distritos** ou das **2 regiões autónomas** (Açores e Madeira) e tens de tocar no sítio certo até os encontrar todos.

**Jogar:** https://tarveritasoficial.github.io/ViriatoHeritage/

## Modos

| Modo | Regras |
|------|--------|
| **Clássico** | 3 tentativas por região. Ao errar, vês o nome da região onde tocaste. Depois de 3 erros, a região certa é revelada (a laranja). |
| **Difícil** | 1 tentativa por região e sem dizer onde tocaste. |
| **Explorar** | Sem tempo nem erros: toca em qualquer região para ver o nome. |

No fim recebes 1 a 3 estrelas, o tempo, a precisão e a lista das regiões a rever. O recorde de cada modo fica guardado no telemóvel.

## Funcionalidades

- Pensado para telemóvel (vertical), mas também funciona em tablet e computador
- Pode ser instalado como app (PWA): no telemóvel, abre o link e escolhe "Adicionar ao ecrã principal"
- Funciona offline depois da primeira visita
- Sons e vibração (o som pode ser desligado)
- Os Açores e a Madeira aparecem em caixas à parte, e a caixa inteira conta como toque, porque as ilhas são pequenas

## Estrutura

```
index.html            ecrãs (início, jogo, fim)
style.css             estilos
game.js               lógica do jogo
regions.js            contornos SVG das 20 regiões (gerados)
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

Cada push para `main` publica o site através do workflow `Deploy GitHub Pages`.
Se o primeiro deploy falhar, vai a **Settings → Pages** e, em *Build and deployment → Source*, escolhe **GitHub Actions**. Depois volta a correr o workflow em **Actions**.

## Dados do mapa

Contornos dos distritos de [Natural Earth](https://www.naturalearthdata.com/) (`ne_10m_admin_1_states_provinces`, domínio público), projetados e simplificados para SVG.
