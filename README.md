# A Kepta world (static files)

A world as plain static files: `index.html` (three.js, the items on stands, the decision and reasons for each,
**Enter VR** on https with a VR device), `kit.js` (the Kepta host kit's bundle), `world.json` (which mint to ask),
`policy.json` (what this world admits), `items.json` and `samples/` (public item files only: no credential, no
claim link). Nothing needs to run beside it; deploy the folder as-is.

The world asks the mint named in `world.json` whether each item was issued and not burned. Policy: keepsake and
prop admit, vehicle placeholder, handheld refuse, everything else refuse; an item the mint does not vouch for is
shown as a placeholder and labelled UNVERIFIED. Test items only: they have no value.
