# TizenTube (fixes)

TizenTube 1.15.2 by Reis Can (https://github.com/reisxd/TizenTube, GPL-3.0) with five changes to `dist/userScript-N.js` (renamed on each change so jsDelivr serves it fresh). `dist/service.js` is unchanged.

## 1. Video previews on every tile (upstream reisxd/TizenTube#752)
Previews only worked for the first ~5 tiles in a row. A row ships its first tiles; the rest arrive as a `horizontalListContinuation` while scrolling, and TizenTube never ran `addPreviews` on those. Now `addPreviews` also runs on `horizontalListContinuation.items` and `gridContinuation.items` (source: `mods/features/adblock.js`).

## 2. 16:9 high-quality thumbnails
"High Quality Thumbnails" swapped tiles to `sddefault.jpg` (640x480, 4:3 with baked-in black bars), which looks squished in 16:9 tiles such as search results. Now uses `hq720.jpg` (1280x720, 16:9). Availability matches `sddefault` (only very old uploads lack both).

## 3. Voice and keyboard search
YouTube only shows its mic on devices it can stream audio from, which TizenBrew can't (upstream #317, #740). On the search screen, press Up from the top row of the letter keyboard: the search bar lights up with a mic. Press OK and Samsung's own keyboard opens; hold the remote's mic button and speak (or type), then Done. Back or Down returns to YouTube's keyboard. The code is `voice.js`, prepended to `dist/userScript-N.js` (renamed on each change so jsDelivr serves it fresh) so a failure elsewhere can't stop it.

## 4. Old videos keep their thumbnails
`hq720.jpg` doesn't exist for old uploads (YouTube returns a 120x90 grey placeholder). `thumbfix.js` tests each hq720 thumbnail once and points missing ones at `hqdefault.jpg`, which every video has.

## 5. Back out of YouTube returns to Home Screen
On YouTube's home with the left menu selected, Back switches to the Home Screen module (`gh/cammoar/homescreen`) when it's added in TizenBrew, instead of leaving (`backhome.js`).

Install in TizenBrew: add module `gh/CamMoar/tizentube-fixes`.
