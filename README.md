# A Kepta world as static files

**Deploy this folder as-is to GitHub Pages** (or any static file host). Nothing else needs to run: no app server,
no build step.

| File | What |
|---|---|
| `index.html` | the world: three.js, how each item is decided and **used**, and **Enter VR** (needs https and a VR device). A figure holds the handheld by its `grip`, wears the wearable by `attach` and carries the prop by `handle`; one keepsake is on display; a stand-in is set down nearby, never held or worn. **Fire a dart** (in VR: squeeze) shows only for a verified held item with a `muzzle`. Only a verified item renders as itself; anything else admitted is the kit's stand-in (`standInMesh`: a faint glass box at the item's size); a refused item is not there; nothing is written in the scene. Click or tap an item (or **Inspect next item**, or a controller's trigger in VR) to see its badge, and **More** (or the badge itself) for the rest; the same item again closes it. **Bring your own item** opens a public item file from your device: it is checked like any other item, never uploaded, and gone when you reload. `?debug=1` shows the decisions and reasons |
| `scenery.js` | the world's own models, built in code: the courtyard, the figure, the bell and the places for items. Nothing about Kepta is in it |
| `tokens.js` | the Kepta site's look (colours, type, radii): the pocket's shared token file, copied as-is by `node scripts/build-pages.mjs`. The page and its badges take their colours from it |
| `kit.js` | the kit's bundle (loader, policy, checker, three.js), copied by `node scripts/build-pages.mjs` |
| `world.json` | which mint to ask. `"mint": null`: none, so nothing is verified and every admitted item is a stand-in, set down: the figure's head and hands are empty. Set a mint (and serve the folder from an origin that mint lists) and the items it issued render as themselves |
| `policy.json` | what this world admits: every kind except `card` (refused by kind, on purpose), tag `toy` admitted, everything else refused; an unverified item is a placeholder (the stand-in). Firing is mapped to this world's `foam-dart` |
| `items.json` | the item files to show, from `samples/` |
| `samples/` | public GLBs only (no credential, no claim link). Their sources and licences (CC0): the kit's `samples/SOURCES.md` |

The badge is informational: what the file says about itself, whether it is verified and by which mint, using the
mint's own name (or only "Unverified"). Items are used, not exhibited. This page uses more of them than one world needs, to
show every use; a real world should use one or two. The holder's pocket and receipt are what count. A world cannot tell who holds an item.

Check it headless from the kit folder: `node scripts/pages-check.mjs` (serves this folder on 127.0.0.1:8733), or
`node scripts/pages-check.mjs --url <its address> --mint reachable --verified` once it is deployed with a mint.
