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

# The other rungs

The 0.2, 2 and 20 kB rungs hold no measured data. The 2 MB rung is still the first ladder's; its data are described in
[`opus-5.5/DATA.md`](opus-5.5/DATA.md).
