# Field Atlas

Trip planner, convoy app and driving view for field travel in Rwanda, served with GitHub Pages at https://ebazine.github.io/field-atlas/

The app uses the Firebase project `field-trip-ce509` (Anonymous sign-in + Realtime Database).
Its public web configuration is built into `index.html` (`BUILT_IN_CONFIG`), because GitHub Pages
does not provide Firebase Hosting's `/__/firebase/init.json`. These values are not secret; access
is controlled by the Realtime Database rules, which are deployed through Firebase, not from this repository.

Maps use OpenStreetMap (no API key): map tiles from tile.openstreetmap.org via Leaflet 1.9.4
(bundled in `leaflet/`, BSD-2 licence), driving routes from OSRM (routing.openstreetmap.de, with
router.project-osrm.org as a backup), and place lookups from Nominatim and Overpass. These are free
community services: keep the attribution visible and keep traffic light.

## What is in it

- **Trip**: stops with suggestions, departure and stay times, arrival times, daylight warning, saved trips, share link with QR code, GPX, two-page security sheet (route map with backup roads, daylight and weather, up to three medical contacts, police and fuel, partners and local contacts, risks, clearance), checklist, fuel estimate.
- **Places**: fuel, care, police, food and more along the route. "Offline" stores care, police and fuel for the trip.
- **Turn by turn**: every turn to the destination before you leave, with a step-through on the map and a live list of the turns left while driving.
- **Drive**: turn guidance with the turn after next and lane advice (exact lanes where OpenStreetMap has them, otherwise a general rule), find ahead, skip a stop, speed warning, drive log with CSV export.
- **Convoy** and **Road**: live positions, chat, break vote, road reports, SOS to the convoy.
- **Car and icon**: eight vehicle types with colours, equipment and a door number, and a personal icon (face, animal, symbol or initials), shown on the map, in the chat and in the control room.
- **Contact window**: tap a person's icon to call or write by phone, WhatsApp, SMS, Signal or Telegram. Numbers come from the driver and passenger fields; ordinary links (`tel:`, `https://wa.me/`), no accounts or keys.
- **Map**: four map types, 3D map with hills and buildings, fly along the route, height profile with long steep descents, borders of districts and sectors (also names the sector of any spot, without signal), measuring of distances and areas, saved spots.
- **Swiping while driving**: swipe a road warning or message away, and swipe the direction sign to look at the turns after this one. The current turn stays on the sign as a button.
- **Day and night**: the colours follow sunrise and sunset where the phone is (Kigali if the position is not known), or can be kept light or dark.
- **Control room**: a security officer or manager follows several convoys on one map, gets alerts (SOS, no contact, missed check-in, long stop, driving in the dark), sends messages, check-in requests and meeting points, and keeps a log with CSV export. Each convoy has its own letter and colour; open one convoy, filter or search all cars, or show all convoys on a full-width board.

## Car pictures

The choices travel as about 20 characters at the end of the car's passenger field, for example ` [look:11200KV.fcbaaaaaac]`, so the
database rules did not have to change. Nothing is sent until someone chooses a picture. Drawings are SVG made in `index.html`.

## Map sources

3D: MapLibre GL JS 5 (`vendor/`, BSD-3), loaded only when opened. Its map data is from OpenFreeMap (OpenMapTiles, OpenStreetMap) and heights from the
Terrain Tiles open data set on AWS. Map types: OpenStreetMap, HOT style by OSM France, OpenTopoMap (CC-BY-SA), Sentinel-2 cloudless 2020 by
EOX (CC BY-NC-SA 4.0, non-commercial use only). `data/rwanda.json`: sectors and districts, National Institute of Statistics of Rwanda 2012
through geoBoundaries, CC BY 4.0, simplified.

## How the control room works

It joins each convoy with the normal invitation and writes a car record whose make is `Control room`; the app shows such records
as control rooms, not cars. Requests and answers are ordinary chat messages ending in a tag such as ` [ctl:ask:k3f9:all]`, so the
database rules did not have to change. This also means that anyone who has a convoy's invitation can act as its control room.
Real roles with sign-in would need new database rules. The log and settings stay in the browser of the control room.

## Data and storage

Trips, contacts, the drive log and stored places stay in the browser (`localStorage`). A shared trip link carries the trip
in the part after `#`, which is not sent to the server. The service worker keeps the page itself and up to about 2,500 map
tiles that have already been viewed. It never downloads tiles ahead of time, because OpenStreetMap's tile policy forbids it.
When you release a change to `index.html`, raise the number in `cacheName` in `field-atlas-sw.js`.

Third-party files: Leaflet (BSD-2), Overpass font (SIL OFL 1.1, `fonts/LICENSE`), qrcode-generator (MIT). Town positions in the
suggestions come from GeoNames (CC BY 4.0). Weather on the security sheet comes from Open-Meteo (CC BY 4.0).
