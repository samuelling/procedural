# The measured data in the 200 kB rung (Yosemite Valley)

`source/data/d200.bin` (157 kB, appended to the script inside `200kb/index.html`) is packed by `source/tools/enc200.mjs`.
Places are metres east and south of 37.7378° N, 119.5915° W.

- **Heights of the valley, every 4 m (13.9 × 6.4 km): USGS 3D Elevation Program lidar**, 1 m digital elevation models of
  the Yosemite project (US government work, public domain), averaged to 4 m; holes filled from the next. Stored with a
  root-mean-square error of 1.6 m.
- **Heights of the country around, every 64 m (34 × 21.5 km): USGS 3DEP 1/3 arc-second DEM**, tile n38w120 (public domain).
- **Trees: High Resolution Canopy Height Maps** by the World Resources Institute and Meta (Tolan et al. 2024, *Remote
  Sensing of Environment* 300, 113888; CC BY 4.0), about 1 m cells. From it: the share of ground under trees (16 m cells in
  the valley, 64 m outside), how tall they stand (128 m), and 23,700 single trees below 1,450 m, each a local top at
  least 8 m high, one to a 4 m cell. The kind of each tree is not measured: it is chosen by height, water, slope and
  which way the slope faces.
- **Streams:** 29, traced by letting rain run down the 3DEP heights (`source/data/flow.c`, `streams.py`). Their widths follow
  from the land they drain, and their flow through the year is drawn after the Merced's usual year. Horsetail Fall is
  placed by hand: it is too small for the map of streams.
- **Stars:** the 700 brightest of the HYG database v3.8 (David Nash, astronexus.com; CC BY-SA 4.0, so this table is shared
  under the same terms). The Sun and Moon are computed for the date.
- **The ice ages** are drawn from their published outlines, not measured: the Tioga glacier's snout at Bridalveil Meadow
  about 20,000 years ago; the older, deeper Sherwin ice about a million years ago, over Glacier Point and below the tops of
  Half Dome, El Capitan and Sentinel Dome (N. K. Huber, *The Geologic Story of Yosemite National Park*, USGS Bulletin
  1595, 1987). Its surface is smooth where the real one was not known.

What is invented: everything finer than the maps, the undergrowth, stones and logs, where each animal is.

# The measured data in the 2 MB rung (the Earth)

`source/data/d2000.bin` (1.85 MB, the end of `2mb/index.html`) is packed by `source/tools/enc2000.mjs` from arrays that the
scripts in `source/earth-data/` make. Every map goes through the same wavelet and coder; errors are root mean square.

- **Heights and sea floor:** ETOPO 2022, 60 arc-second ice-surface version (NOAA National Centers for Environmental Information,
  public domain): every 10' for the whole Earth, every 2.5' for the land, where it is off by about 57 m in high country.
- **48 places, every 40 to 80 m, 12 to 34 km across:** Copernicus DEM GLO-30. *Produced using Copernicus WorldDEM-30
  (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA;
  all rights reserved.* Off by 2 to 5 m. It measures the tops of trees and roofs; under eight cities the houses were taken
  off again by a filter. The 96 **lakes** in these places are read from the same heights, where every lake is perfectly flat.
- **What covers the ground:** ESA WorldCover 2021 v200 (c) ESA WorldCover project / contains modified Copernicus Sentinel data (2021)
  processed by the ESA WorldCover consortium, CC BY 4.0: the share of trees and water in cells of 5', of towns, fields,
  shrubs, bare ground, ice and marsh in cells of 10'.
- **Climate:** CRU CL 2.0 (New, Lister, Hulme and Makin 2002, *Climate Research* 21), means of 1961 to 1990: warmth and rain by the
  month, kept as a mean, a swing and a season every half degree. Antarctica is not in it; its climate is a rough guess.
- **Towns:** GeoNames (geonames.org), CC BY 4.0: 6,556 towns, their countries and how many people they have. Where the
  middles of about 135 cities stand and how tall they run was set by hand.
- **Rivers:** Natural Earth 10 m rivers (public domain): the courses of 97 great rivers. How much water they carry and its
  colour are from general knowledge, rounded.
- **City lights:** NASA Black Marble 2016 (public domain), cells of 10'.
- **Stars:** 10,526 from the HYG database v3.8 (David Nash, astronexus.com), CC BY-SA 4.0; this table is shared under the same terms.
- **Other worlds:** the Moon from LOLA (NASA LRO), Mars from MOLA (NASA MGS), every quarter degree; Venus from Magellan and
  Mercury from MESSENGER, every degree. All NASA, public domain.
- **Planets and the Moon in the sky** are computed for the date from their orbits. The two Voyagers stand about where they are at
  the end of 2026, 173 and 145 times as far from the Sun as the Earth is.

From general knowledge and field guides, and approximate: which plants and animals belong to which region and in what
shares, how much warmth each bears, the counts under Life, the outlines and heights of the seas of sand, the 13 ages, and
the one-line facts. Invented: everything finer than the maps, streets and houses, single trees, animals and boulders, weather,
the surfaces of the outer moons, the belts of asteroids and ice, the cloud of comets, stars beyond the catalogue, all
galaxies but the nearest nine, everything smaller than a hand, the wormhole.

# The measured data in the 20 MB rung (the Earth, house by house)

`20mb/world.bin` (19,995,227 bytes) holds the program and all data. The scripts that fetch and pack them are in `source/earth20/`
(`e/` for the whole Earth, `pl/` for the places). Errors are root mean square.

- **Houses, streets, paths, railways, bridges, waters and names** in the 134 places: **(c) OpenStreetMap contributors, Overture Maps
  Foundation**, release 2026-12-16.0 ([sources and licences](https://docs.overturemaps.org/attribution)). Overture's buildings also draw on
  Esri Community Maps, Microsoft and Google Open Buildings. These data are under the
  [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/), and so is the database made from them here: the pieces of
  `world.bin` whose names begin with `p_`. Taken over: outlines (to half a metre), heights (to a metre), the shape and height of roofs and
  colours where they are noted, 8,690 street names, 10,064 other names, 37,572 km of ways. Where no height is noted, it is
  guessed from the building's use, its size and its neighbours. Some 2,160 heights cannot be true (many were estimated from
  pictures taken from above, which gives towers a third of their own; a few car parks were 140 m tall): there the number of floors decides.
- **Heights of the 134 places**, kept every 8 m (22 of them every 12 m, four every 20 to 48 m), four nested squares, each next one
  twice as wide and as coarse: **(c) [Mapterhorn](https://mapterhorn.com/attribution)**, which puts together the open surveys of many
  countries (its page names them all, with their licences) over Copernicus DEM GLO-30 (credit above). For 79 places it has a national
  survey finer than 30 m. For the other 55, among them Everest, Patagonia, Rio, Istanbul and Hong Kong, it has only the
  worldwide model with a point every 30 m, and the finer cells are drawn smoothly through those points. The packing puts
  the heights off by about 3 m in the innermost square and 8 m in the outermost.
  Changed by hand: summits that the radar had cut off were raised to the height the map gives them (round Fitz Roy, the
  Torres del Paine, South Georgia, Everest, K2 and Annapurna), and 14 sea stacks were put back that it had missed (the Twelve
  Apostles, Moher, Bartolome), where the satellites' map of water shows land. The rain ponds between the dunes of Lençóis Maranhenses, which
  come and go, were filled in where the ground is hollow.
- **How strongly ridges and ravines cut the land:** measured on 28,948 tiles of the same Mapterhorn map (relief between about 0.6 and 2 km).
  One number for every third of a degree is kept (48 kB), not the tiles.
- **Woods in the places:** Canopy Height Maps, version 2, by the World Resources Institute and Meta (Brandt et al. 2026,
  [arXiv:2603.06382](https://arxiv.org/abs/2603.06382)), CC BY 4.0: how much of the ground is under trees, and how tall they are. Which kinds
  they are is chosen by region and climate.
- **Land heights of the whole Earth every 1' (1.85 km), the sea floor every 4' (every 2' where it is shallow):** ETOPO 2022, 30
  arc-second ice-surface version (NOAA, public domain). In the Alps the land is off by about 45 m when compared with the map every
  30 arc-seconds; the rules make up what lies between.
- **What covers the ground, every 1' (and about every 16 m in the places):** ESA WorldCover 2021 v200 (credit above), CC BY 4.0: shares of trees,
  fields, bare ground, shrubs, towns, ice, marsh and water.
- **Towns:** GeoNames (geonames.org), CC BY 4.0: 54,838 towns in 238 lands, picked so that every stretch of land has its own.
- **Levels of eleven waters below the sea** (the Caspian, the Dead Sea, Lake Tiberias, the Salton Sea, Assal, Enriquillo and others): published figures, rounded, set by hand.
- Climate, city lights, the 97 great rivers, stars, the Moon and the planets: as in the 2 MB rung.

From general knowledge, set by hand: the measures of the Eiffel Tower, of eight bridges and of Sydney's opera house (published ones,
rounded), and the manner in which each part of the world builds. Invented: walls, windows, doors, gardens, cars, people, street lamps;
every house and street outside the measured places; all that is finer than the maps, as in the 2 MB rung.

# The measured data in the 200 MB rung (the seventh day)

`200mb/world.bin` (21,626,981 bytes) is made like that of the 20 MB rung, from the same sources, with 14 more places (149 in all). Beside it lie
pictures, WebP files that are fetched when they are needed. The scripts are in `source/earth200/` (`sat/`, `mats.py`, `leaves.py`).

- **Colours of the land** (`x/<place>.webp`: four squares of 1,024 points, 4 to 32 km across at most places; the root of the share of light given back):
  **ESA WorldCover 2021 Sentinel-2 composite** ((c) ESA WorldCover project / contains modified Copernicus Sentinel data (2021) processed by
  ESA WorldCover consortium, CC BY 4.0); in the high mountains and the north, where a year's middle picture shows winter shade,
  **[Sentinel-2 cloudless 2016](https://s2maps.eu) by EOX IT Services GmbH** (contains modified Copernicus Sentinel data 2016, CC BY 4.0).
- **Air photos** (the inner two of those squares, and `x/<place>_n.webp`, a point for every metre or two at 56 places), brought to the satellite's
  colours, with the light and shade of the slopes partly taken out: USGS The National Map, imagery (USA, public domain); (c) swisstopo, SWISSIMAGE;
  IGN France, BD ORTHO (Licence Ouverte 2.0); PNOA (c) Instituto Geográfico Nacional de España (CC BY 4.0); PDOK/Beeldmateriaal, Luchtfoto
  (the Netherlands, CC BY 4.0); Geospatial Information Authority of Japan (GSI), seamless photo; basemap.at (Austria, CC BY 4.0).
- **Finer relief** (`x/<place>_r.webp`, 63 places, every 2 to 12 m; `x/<place>_w.webp`, all places, every 16 m at most of them): what
  **(c) [Mapterhorn](https://mapterhorn.com/attribution)**'s heights add to the coarser ones in `world.bin`.
- **The bare ground of seven cities** where the worldwide radar model takes roofs for ground, so that streets ran up and down: **Hong Kong** from the 5 m Digital Terrain Model of the
  **Lands Department, (c) The Government of the Hong Kong Special Administrative Region**, through [DATA.GOV.HK](https://data.gov.hk), with flyovers and blocks taken off; **Singapore, Dubai, Rio de Janeiro, Cape Town,
  Giza and Istanbul** below some 25 m from **DeltaDTM v1.1** (Pronk et al. 2024, *Scientific Data* 11, 273; CC BY 4.0), and above that from the lowest of the radar's heights round about.
- **Waters under the ground** (the Fleet under London, the streams of Barcelona, the tunnels of Niagara's power stations) are left out where the source notes that they run in a tunnel for more than 60 m.
- **Roofs.** Their shape is noted for few houses. For the others it follows from the outline: every edge of the roof moves inwards at the same pace, and where they meet are hips, ridges
  and valleys (the outline's straight skeleton); a wall shared with a neighbour carries a gable. Deep old blocks get an inner court by a rule, because the outlines kept here have lost theirs: in the
  source about a third of the houses over 1,000 m2 have one in Paris, Rome, Florence, Venice and Prague, and a tenth in Amsterdam and Edinburgh. Which house has one here is made up, and so are the chimneys.
- **Scanned surfaces** (`m/`): [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com), both CC0. Poly Haven: gray_rocks, dry_ground_rocks,
  cliff_side, snow_02, pine_bark, japanese_cedar_bark, bark_willow_02, jolcham_oak_bark_01, chinese_hackberry_bark, palm_tree_bark, white_stucco_02, red_brick_03, large_sandstone_blocks_01, concrete_wall_008,
  clay_roof_tiles_02, roof_slates_02, asphalt_02, concrete_pavement, and the twigs of fir_sapling_medium, pine_sapling_medium and fern_02.
  ambientCG: Ground023, Ground042, Grass004, Moss001, Rock020, Rock023, Rock026, Bark001, Bark002, Bark004, Bark006, Bark009, and leaf sets 001, 002, 010, 011, 013, 014, 016, 018, 019, 022, 023, 024, 029 and 030.

- **Shops** (`x/<place>_s.bin`, 139,755 of them in 75 towns): where each stands, its trade and its name, from the places of **Overture Maps Foundation**, release
  2026-12-16.0 ([sources and licences](https://docs.overturemaps.org/attribution): CDLA Permissive 2.0, in part Apache 2.0). Left out: whatever is closed, has no front on
  a street, or bears a person's name. Each was set to the nearest wall that faces the street of its address. Streets further out get shops by rule, with a word for the trade in the country's language.
- **How many people and cars**: not stored, but reckoned from counts. People on foot after the walking model of New York by Sevtsuk and others (MIT, 2026), which gives for the
  evening peak 1,697 people an hour on a piece of pavement in Midtown and 220 to 660 in most other quarters; here it follows from the floor space about a street, its shops, its kind and the hour,
  and, away from New York, from a rough factor for each city that is a guess; some famous shopping streets have a number of their own, about as rough. Cars after the usual daily traffic of each kind of road (US Federal Highway Administration).
- **People** (`x/p_*.bin`, `m/p_*.webp`) and how they move (`x/p_move.bin`): 40 figures and 18 movements of the [Microsoft Rocketbox avatar library](https://github.com/microsoft/Microsoft-Rocketbox)
  (Gonzalez-Franco et al. 2020, *Frontiers in Virtual Reality* 1, 561558), brought to fewer triangles and smaller pictures; some of their clothes are dyed as they walk. MIT License:

  > Copyright (c) 2020 Microsoft
  >
  > Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without
  > restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
  > Software is furnished to do so, subject to the following conditions:
  >
  > The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
  >
  > THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
  > NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
  > OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

- **Cars** (`x/cars.bin`, `m/cars.webp`): hatchback, prius_hybrid and pickup from the [Gazebo model library](https://github.com/osrf/gazebo_models) of the Open Source Robotics Foundation
  (models by Nate Koenig, Ian Chen and others, (c) 2012 Nathan Koenig, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)). Changed: painted in many colours, fewer triangles at a distance, smaller pictures, a badge painted over.
  Vans, buses and motorbikes are made by rule.
- **Rooms behind the windows** (`m/rooms.webp`): 16 panoramas from [Poly Haven](https://polyhaven.com), CC0: Comfy Café, Decor Shop, Gym 01, Brown Photostudio 02 and Photo Studio Loft Hall by Sergej Majboroda; Cowboy Town Saloon and Gear Store by Dimitrios Savva and Jarod Guest; Bush Restaurant, Poly Haven Studio, Hotel Room, Lythwood Room and Anniversary Lounge by Greg Zaal; Warm Restaurant by Greg Zaal and Jarod Guest; Phone Shop by Philip Modin; Witsand Woolshop by Jenelle van Heerden; St. Fagans Interior by Morgan Evans.

Away from the 149 places the land is coloured by the rules of the 20 MB rung, on scanned ground.

# The data in language/

- `earth.bin`: the heights every 10' and the six climate maps, byte for byte as they lie in the 2 MB page.
- `matterhorn.bin`: 26 x 26 km round the Matterhorn, every 45 m, off by 0.4 m, from Copernicus DEM GLO-30 (credit above). The
  2 MB page holds the same square in 35,686 bytes, off by 4 m.
- The pictures of Boston, of the streets of Paris and of Watertown Square show the 20 MB rung: (c) OpenStreetMap contributors, Overture Maps
  Foundation.
- The two pictures of the Eiger show the 200 MB rung: (c) swisstopo, Mapterhorn.

# The other rungs

The 0.2, 2 and 20 kB rungs hold no measured data. The first ladder's data are described in
[`opus-5.5/DATA.md`](opus-5.5/DATA.md).
