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
- **Control room**: a security officer or manager follows several convoys on one map, gets alerts (SOS, no contact, missed check-in, long stop, driving in the dark), sends messages, check-in requests and meeting points, and keeps a log with CSV export. Each convoy has its own letter and colour; open one convoy, filter or search all cars, or show all convoys on a full-width board.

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
