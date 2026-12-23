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

# The data in language/

- `earth.bin`: the heights every 10' and the six climate maps, byte for byte as they lie in the 2 MB page.
- `matterhorn.bin`: 26 x 26 km round the Matterhorn, every 45 m, off by 0.4 m, from Copernicus DEM GLO-30 (credit above). The
  2 MB page holds the same square in 35,767 bytes, off by 4 m.

# The other rungs

The 0.2, 2 and 20 kB rungs hold no measured data. The first ladder's data are described in
[`opus-5.5/DATA.md`](opus-5.5/DATA.md).
