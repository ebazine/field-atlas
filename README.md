# Field Atlas

Convoy trip planner, served with GitHub Pages at https://ebazine.github.io/field-atlas/

The app uses the Firebase project `field-trip-ce509` (Anonymous sign-in + Realtime Database).
Its public web configuration is built into `index.html` (`BUILT_IN_CONFIG`), because GitHub Pages
does not provide Firebase Hosting's `/__/firebase/init.json`. These values are not secret; access
is controlled by the Realtime Database rules, which are deployed through Firebase, not from this repository.
