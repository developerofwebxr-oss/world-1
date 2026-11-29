# A Kepta world as static files

**Deploy this folder as-is to GitHub Pages** (or any static file host). Nothing else needs to run: no app server,
no build step.

| File | What |
|---|---|
| `index.html` | the world: three.js, the items on stands, **Enter VR** (needs https and a VR device). Only a verified item renders as itself; anything else admitted is a plain stand-in; a refused item is not there; nothing is written in the scene. Click or tap an item (or **Inspect next item**, or a controller's trigger in VR) to see its badge; again to close it. `?debug=1` shows the decisions and reasons |
| `kit.js` | the kit's bundle (loader, policy, checker, three.js), copied by `node scripts/build-pages.mjs` |
| `world.json` | which mint to ask. `"mint": null`: none, so nothing is verified and every admitted item is the stand-in. Set a mint (and serve the folder from an origin that mint lists) and the items it issued render as themselves |
| `policy.json` | what this world admits: every kind except `card` (refused by kind, on purpose), tag `toy` admitted, everything else refused; an unverified item is a placeholder (the stand-in) |
| `items.json` | the item files to show, from `samples/` |
| `samples/` | public GLBs only (no credential, no claim link). Their sources and licences (CC0): the kit's `samples/SOURCES.md` |

The badge is informational: it says who verified the item (or only "Unverified") and what the file says about
itself. The holder's pocket and receipt are what count. A world cannot tell who holds an item.

Check it headless from the kit folder: `node scripts/pages-check.mjs` (serves this folder on 127.0.0.1:8733), or
`node scripts/pages-check.mjs --url <its address> --mint reachable --verified` once it is deployed with a mint.
