# LusoInfoQuiz 🇵🇹

**Explore Portugal. Learn its geography. Test your knowledge.**

LusoInfoQuiz is a collection of interactive map-based quizzes about Portugal. Find regions, municipalities, rivers, mountains, waterfalls, geological features, military bases, dams and castles by selecting their locations on the map.

**[▶ Play LusoInfoQuiz](https://tarveritasoficial.github.io/LusoInfoQuiz/)**

[Source code](https://github.com/tarveritasoficial/LusoInfoQuiz)

## Play the challenges

| Chapter | Challenge | Direct link |
|---|---|---|
| Territory & Regions | Districts, NUTS regions and municipalities | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/#mapa) |
| Natural Geography | Rivers | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/rivers-map.html) |
| Natural Geography | Mountains and peaks | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/peaks-map.html) |
| Natural Geography | Waterfalls | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/waterfalls-map.html) |
| Geology | Geological map | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/geology-map.html) |
| Geology | Geosites | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/geosites-map.html) |
| Human Infrastructure | Army bases | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/bases-army-map.html) |
| Human Infrastructure | Navy bases | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/bases-navy-map.html) |
| Human Infrastructure | Air Force bases | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/bases-air-map.html) |
| Human Infrastructure | Dams and reservoirs | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/barragens-map.html) |
| History & Heritage | Castles | [Play](https://tarveritasoficial.github.io/LusoInfoQuiz/castles-map.html) |

## How to play

1. Choose a chapter and a map challenge.
2. Read the name of the region or place requested.
3. Tap or click its location on the map.
4. Complete the map and review your result.

The games are designed for touch screens, with layouts that also work on tablets and desktop browsers.

## Game modes

| Mode | How it works |
|---|---|
| **Classic** | Three attempts per location. After an incorrect answer, the game identifies the area you selected. After three mistakes, the correct location is revealed. |
| **Hard** | One attempt per location, without revealing the area selected after a mistake. |
| **Explore** | No timer or mistakes. Select locations freely to discover their names. |

At the end of a challenge, the game can show a result of one to three stars, completion time, accuracy and locations to review. Records are stored locally in the browser for each mode.

The rivers challenge includes 12 rivers: Minho, Lima, Cávado, Ave, Douro, Vouga, Mondego, Lis, Zêzere, Tagus, Sado and Guadiana. It detects the river nearest to the selected point, so you do not need to tap precisely on a narrow river line.

## Map coverage

The regional quizzes cover Portugal's administrative geography:

- **Districts:** 18 mainland districts and the two autonomous regions.
- **NUTS I:** mainland Portugal, the Azores and Madeira.
- **NUTS II:** nine regions.
- **NUTS III:** the current regional subdivisions represented by the project.
- **Municipalities:** all 308 Portuguese municipalities.

The NUTS geography follows the 2024 classification (Commission Regulation (EU) 2023/674).

## Features

- Mobile-first, portrait-friendly interface.
- Touch and mouse controls.
- Installable as a **Progressive Web App (PWA)**.
- Offline support after the required files have been cached on the first visit.
- Optional sound and vibration feedback.
- Separate map insets for the Azores and Madeira, making small island areas easier to select.
- Local records for each game mode.

### Install on Android

1. Open the [game website](https://tarveritasoficial.github.io/LusoInfoQuiz/) in Chrome.
2. Open Chrome's menu.
3. Choose **Install app** or **Add to Home screen**, if offered.
4. Launch LusoInfoQuiz from the home screen.

Installation options can vary by browser and device.

## Run locally

The project uses plain HTML, CSS and JavaScript and does not require a build step.

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Project structure

| File / directory | Purpose |
|---|---|
| `index.html`, `style.css`, `game.js` | Main menu, interface and game logic |
| `games.js` | Game registry, chapters, menu links and records |
| `quiz-core.js`, `quiz.css` | Shared map-quiz engine and styles |
| `*-map.html`, `*-map.js` | Individual map challenges |
| `maps/` | Generated map geometry and challenge data |
| `tools/build_map.py` | Map generation from GeoJSON |
| `tools/build_rivers.py` | River map generation |
| `sw.js` | Service worker and offline caching |
| `manifest.webmanifest` | PWA metadata |
| `.github/workflows/pages.yml` | GitHub Pages deployment workflow |

## Data sources and attribution

The project combines open geographic data with manually prepared or edited map features:

- **District boundaries:** Natural Earth administrative boundaries (public domain).
- **Municipal boundaries:** CAOP data from Portugal's Directorate-General for Territory, including the GeoJSON source documented in the repository.
- **NUTS boundaries:** Eurostat GISCO NUTS 2024 data. Administrative boundary attribution may include © EuroGeographics.
- **Rivers:** Natural Earth river datasets, with selected river courses manually prepared where needed.

Consult the source scripts and data files for the exact inputs used to generate each map. Check the original providers' terms and attribution requirements before redistributing source datasets.

## Regenerate map assets

Example commands documented by the project:

```bash
python3 tools/build_rivers.py ne_10m_rivers_lake_centerlines.geojson ne_10m_rivers_europe.geojson ne_50m_admin_0_countries.geojson
```

A map can be regenerated with `tools/build_map.py`; see the script's arguments and existing project examples.

## Add a new challenge

1. Create a new challenge HTML page and its JavaScript module, following an existing map challenge.
2. Implement the drawing, hit-detection and marking functions expected by the shared quiz engine.
3. Register the challenge in `GAMES` in `games.js` and assign it to a chapter.
4. Add its required assets to the service-worker cache list and the deployment workflow where applicable.
5. Test the challenge on mobile and desktop, including offline behaviour after the first successful load.

## Deployment

The site is published with **GitHub Pages**:

[https://tarveritasoficial.github.io/LusoInfoQuiz/](https://tarveritasoficial.github.io/LusoInfoQuiz/)

Push changes to `main` to trigger the **Deploy GitHub Pages** workflow. If the first deployment has not been configured, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.

---

Made to make discovering Portugal's geography interactive, accessible and fun.
