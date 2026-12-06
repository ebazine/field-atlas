# Field Atlas

Convoy trip planner, served with GitHub Pages at https://ebazine.github.io/field-atlas/

The app uses the Firebase project `field-trip-ce509` (Anonymous sign-in + Realtime Database).
Its public web configuration is built into `index.html` (`BUILT_IN_CONFIG`), because GitHub Pages
does not provide Firebase Hosting's `/__/firebase/init.json`. These values are not secret; access
is controlled by the Realtime Database rules, which are deployed through Firebase, not from this repository.

Maps use OpenStreetMap (no API key): map tiles from tile.openstreetmap.org via Leaflet 1.9.4
(bundled in `leaflet/`, BSD-2 licence), driving routes from OSRM (routing.openstreetmap.de, with
router.project-osrm.org as a backup), and place lookups from Nominatim and Overpass. These are free
community services: keep the attribution visible and keep traffic light.
