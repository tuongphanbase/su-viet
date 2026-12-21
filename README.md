# Sử Việt — Lịch sử Việt Nam tương tác

An interactive timeline of Vietnamese history, from the Hồng Bàng / Văn Lang
period onward: dynasties, rulers, capitals, and notes on which dates are
traditional rather than archaeologically confirmed.

Plain HTML, CSS and JavaScript with no build step:

- `index.html`: the page
- `app.js`: the timeline data and interactions
- `style.css`: styles
- `basemap.js`: the map's background under the historical territories. By
  default it shows satellite imagery,
  [Sentinel-2 cloudless](https://s2maps.eu) by EOX (Copernicus Sentinel data
  2020), with NASA Blue Marble as a second choice; neither needs an API key.
  The **Vệ tinh** button switches to a drawn map (land, sea, lakes, rivers),
  which is also what shows offline or when the imagery cannot load. Vietnam's
  modern land borders are drawn dashed in both.
- `geo-data.js`: the geography `basemap.js` draws, generated from
  [Natural Earth](https://www.naturalearthdata.com/) (public domain) by
  `tools/build-geo.py` (`pip install shapely`, then `python tools/build-geo.py`)
- `quiz.js`: the history quiz (10 random questions per round); add a new kind of question by adding an entry to `KINDS`

## Features

- Year slider and search over the timeline of Vietnamese history, with an
  interactive historical map, rulers, capitals and key events per period.
- People profiles (story, life, relations, places, contemporaries, sources).
- **History quiz** (“Trắc nghiệm”): 10 random questions per round about
  capitals, rulers, state names, start years, events, which period came
  first, and the historical figures of each period. Questions are generated from the same period data as the timeline,
  so they always match it. Each answer explains the period and links back to
  it on the timeline; the result screen lists what to review, and the best
  score is remembered. Keys 1–4 pick an answer.

- **Richer eras and people** (`history-details.js`): every period has a dated
  timeline (the "Sự kiện" tab and the end of each story) and its own text on
  politics, economy, culture and war. Twenty key figures get a longer story
  and a dated life, and 22 more figures are added (Lữ Gia, Sĩ Nhiếp, Tô Hiến
  Thành, Chu Văn An, Nguyễn Bỉnh Khiêm, Lê Quý Đôn, Nguyễn Du, Võ Thị Sáu…).
  To add more, edit only `history-details.js`; `history-extend.js` shows it.

## How the territories are drawn

- From the 15th century on, southern territories cover the coastal plains up to the foot of the Central
  Highlands (`FOOTHILLS` in `app.js`), not latitude bands of today's map: Kon Tum, Gia Lai, Đắk Lắk and
  Lâm Đồng were not ruled directly by Đại Việt or the Nguyễn before the French period.
- Đàng Trong grows by its dated steps (1611, 1653, 1697–1698, 1757), with the middle Mekong delta
  shown as settled step by step between 1698 and 1757 and Hà Tiên as a Mạc vassal from 1708.
- The Tây Sơn years change with the main turning points (Lê–Trịnh in Thuận Hóa until 1786, Gia Định
  1788, Diên Khánh 1793, Quy Nhơn 1799, Phú Xuân 1801).
- In the French period Thanh Hóa and the highlands belong to Trung Kỳ and Tây Ninh to Nam Kỳ.
- Each area is named on the map itself; the legend still lists them all.
- Shapes made with `vn()` are clipped to today's outline as well as to land, so their edges may run
  into neighbouring countries in the data.

Map controls: drag to move; **+ / −**, double-click (Shift + double-click to zoom out), Ctrl + scroll
or a two-finger pinch to zoom; **⌂** returns to the period's view. With the map focused, the arrow
keys move it, **+**/**−** zoom and **0** returns to the period's view.

## Tests

`node tests/quiz.test.js` builds 200 quizzes and checks every question:
the marked answer really is that period's fact, options are distinct, and
no question repeats within a round.
`node tests/history-details.test.js` checks the extra era and people data
(every era covered, ids unique, relations point to real people).
`node tests/territories.test.js` checks that every period's layers exist and that known places
(Quy Nhơn, Pleiku, Đà Lạt, Sài Gòn, Châu Đốc, Thanh Hóa, Tây Ninh…) fall on the right side of each border.
`node tests/basemap.test.js` decodes `geo-data.js` and checks that every
point lies inside its box and that Vietnam's land borders are there.

## Viewing it

Open `index.html` in a browser, or publish it with GitHub Pages
(Settings -> Pages -> Source: `main` branch, `/` root).

## Install on a phone and use offline

Sử Việt can be installed as an app and works without a network once it has
been opened online.

1. Open https://tuongphanbase.github.io/su-viet/ on the phone and let
   the page load fully.
2. Install it:
   - **Android (Chrome, Edge, Samsung Internet):** menu ⋮ -> *Install app*
     (or *Add to Home screen*).
   - **iPhone / iPad (Safari):** Share button -> *Add to Home Screen*.
3. Start it from the home-screen icon (the 史 seal). It opens full screen.

The timeline, map, people profiles and quiz then work offline. Links to
outside sources (Wikipedia, museum pages…) still need a connection.
Updates arrive by themselves: whenever the phone is online, the app loads the
newest version and keeps that copy for offline use.

How it works: `manifest.webmanifest` describes the app and its icons
(`icons/`, `favicon.ico`), and the service worker `sw.js` keeps a copy of the
page, scripts and styles. When you add, rename or remove one of those files,
update the lists in `sw.js` and bump `CACHE_VERSION`. Service workers only run
over https or on localhost, so test offline mode through a local server
(`python3 -m http.server`, then http://localhost:8000/), not by opening the
file directly.
