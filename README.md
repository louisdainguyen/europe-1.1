# Europe

A 3D open-world game in the browser. Explore Paris, Prague and Amsterdam on foot, by bike, car, tram, boat and metro, with weather, seasons, a 24-hour clock and a 20-mission story in each city.

It is a plain static site: no build step, no server code, no install.

## Put it on GitHub

1. Create an empty repository on github.com.
2. Upload the contents of this folder so that `index.html` is at the top level of the repository, or from a terminal in this folder:

```bash
git init
git add .
git commit -m "Europe"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

## Deploy on Vercel

1. On vercel.com choose **Add New > Project** and import the repository.
2. Framework Preset: **Other**. Leave Build Command and Output Directory empty.
3. Press **Deploy**. Every push to `main` deploys again.

## Install it as an app

Once the site is online (it needs https, which Vercel provides), anyone can install it from the link:

- **iPhone, iPad:** open in Safari, Share button, **Add to Home Screen**
- **Android:** open in Chrome, **Install as an app** on the title screen (or menu, **Install app**)
- **Mac:** Safari, **File > Add to Dock**. In Chrome or Edge, **Install as an app** on the title screen or the icon in the address bar
- **Windows:** Chrome or Edge, same as above

After the first visit it also opens offline (voices are kept for the parts you have played). If you add a new file to the game, add it to the list in `sw.js` too. The name and icon are in `manifest.webmanifest` and `icons/`.

## Run it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Controls

| Key | Action |
| --- | --- |
| W A S D or arrows | Move, steer |
| Drag, wheel | Look around, zoom |
| Shift / Space | Run / jump or brake |
| E | Whatever the prompt says |
| C | Sit down, stand up |
| P | Your phone: camera, messages, map, bank and more |
| G | Your pet: play, train, feed, walk |
| 1 2 3 | Walk, bike, car |
| V | First or third person |
| H | Hide everything on screen |
| M T J O | Map, time and weather, journal, settings |

On a phone there is a stick and buttons.

## Files

- `index.html`: page, interface and styles
- `js/world.js`, `cities.js`, `paris.js`, `parisdata.js`: maps and city generation
- `js/landmarks.js`, `parismarks.js`, `props.js`, `rooms.js`: buildings, monuments, objects and interiors
- `js/life.js`, `parisplay.js`: people, traffic, cruise and hotels
- `js/metronets.js`, `metro.js`: metro lines, stations and trains of the three cities
- `js/shops.js`: cafés, groceries, clothes shops and outfits
- `js/interiors.js`: city-style interiors, bakeries and the two supermarket chains
- `js/views.js`: towers and roof terraces
- `js/boats.js`: hire boats and river cruises
- `js/voices.js`, `voice/`: spoken lines, announcements and the sounds of trams, buses and metros
- `js/xmas.js`: winter decorations, markets and carols
- `js/phone.js`: the smartphone and its apps
- `js/petmodel.js`, `pets.js`: the animals, pet shops and your own pets
- `js/transit.js`: tram and bus interiors, line maps, sitting down
- `js/story.js`, `parisstory.js`, `quests.js`: missions, characters and the quest engine
- `js/sky.js`, `audio.js`, `core.js`, `game.js`: weather, sound, materials, camera and controls
- `lib/three.min.js`: three.js r160

Progress is saved in the browser (localStorage), so it stays on one device.

## Credits

- [three.js](https://threejs.org) (MIT, see `lib/three-LICENSE.txt`)
- Paris metro station positions: the `metro` dataset in [great_tables](https://github.com/posit-dev/great-tables)
- Paris arrondissement outlines: [click_that_hood](https://github.com/codeforgermany/click_that_hood)
- Voices: machine-generated with [Supertonic 3](https://github.com/supertone-inc/supertonic) (model under the OpenRAIL-M licence). No real person is speaking
- Fonts: Josefin Sans and Figtree (SIL Open Font License, see `fonts/`)
