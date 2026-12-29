# Stock files used in the Brand Kit

From Magnific (stock, not AI-made), on the owner's paid plan, 27 December 2026. The plan allows them in our own printed pieces and on our website, without a credit line. It does not allow passing the files on, or selling something where the stock picture is the main part, so the files themselves stay in `assets/stock/`, which is git-ignored.

To get one back: search its number on Magnific, download the SVG, set it to `viewBox="0 0 64 64"` with `fill="currentColor"`, then run `python3 tools/stock_icons.py <folder>`.

## Photo

| Used as | Title | Number | By |
|---|---|---|---|
| `shopfront-day.jpg`, `shopfront-evening.jpg` | Empty storefront window display with blank white background | 435124950 | gomaaabdo173 |

For the ads (51, 52), with example lettering drawn on them by `node tools/ads.js scenes`:

| Used as | Number | By |
|---|---|---|
| `ad-van-side` | 427559083 | brunonunesdp |
| `ad-van-doors` | 21631661 | rawpixel.com |
| `ad-office` | 426952024 | wahyu_t |
| `ad-brick` | 991881 | awesomecontent |
| `ad-hands` (not used yet) | 31639712 | magnific |

For the proofs (57), the same large van from four sides, from layered PSDs (`python3 -I tools/proof_vans.py <folder>`, see the top of that file). The nearside one is also the large van in the website's designer:

| Used as | Number | By |
|---|---|---|
| `van-offside.jpg` | 427084100 | halalgraphicstudio |
| `van-rear.jpg` | 427084103 | halalgraphicstudio |
| `van-nearside.jpg` | 427084105 | halalgraphicstudio |
| `van-front.jpg` | 427084102 | halalgraphicstudio |

The shop front: the wall and windows are repeated left and right so it fits wide pieces. The evening one has the display lights off.

## Small pictures

| Name | Title | Number | By |
|---|---|---|---|
| `blade` | Razor | 5701922 | bearicons |
| `bothsides` | Folding | 4867677 | Andrejs Kirma |
| `call` | Inbound | 4935806 | Vitaly Gorbachev |
| `check` | Tick mark | 3388538 | Pixel perfect |
| `clock` | Time | 18903100 | Stockes Design |
| `door` | Train door | 18457414 | andinur |
| `drill` | Hand drill | 4935442 | Vitaly Gorbachev |
| `film` | Overlay | 18573554 | RanuKumbolo.lab |
| `floor` | Mop | 7268674 | sbhgraphics |
| `fluid` | Detergent | 481065 | Magnific |
| `fragile` | Fragile | 4667107 | Magnific |
| `glass` | Window cleaning | 5025622 | Magnific |
| `glove` | Rubber gloves | 8596762 | cah nggunung |
| `hairdryer` | Hairdryer | 261309 | Smashicons |
| `hardhat` | Helmet | 4935752 | Vitaly Gorbachev |
| `heatgun` | Heat gun | 17542325 | iconsitee |
| `height` | Height | 800922 | Creative Stall Premium |
| `hinge` | Sticky note | 17794693 | Regina Anggraini |
| `iron` | Iron | 481056 | Magnific |
| `jetwash` | Hose | 1269278 | itim2101 |
| `kit` | Toolbox | 4935757 | Vitaly Gorbachev |
| `knife` | Cutter | 4935722 | Vitaly Gorbachev |
| `level` | Spirit level | 4935674 | Vitaly Gorbachev |
| `magnet` | Magnet | 5310807 | Andrean Prabowo |
| `marker` | Marker | 4935761 | Vitaly Gorbachev |
| `maskingtape` | Tape | 18685627 | POD Gladiator |
| `measure` | Measuring tape | 4935667 | Vitaly Gorbachev |
| `nfc` | Hp | 17699321 | mimumi |
| `nobend` | Delete map | 18685685 | atomicicon |
| `nobleach` | Not bleach | 481048 | Magnific |
| `nodry` | Not dry | 481040 | Magnific |
| `nofoot` | No step | 16624251 | UIUX Mall |
| `noknife` | No weapons | 4667026 | Magnific |
| `noscraper` | Razor + No weapons (combined by hand) | [5701922, 4667026] | bearicons + Magnific |
| `offcuts` | Scissor | 4643887 | Magnific |
| `peel` | Document | 4552873 | mpanicon |
| `phone` | QR code | 9641292 | IconMarketPK |
| `place` | Move | 4798830 | Mayor Icons |
| `press` | Touchpad | 8198221 | Mayor Icons |
| `roller` | Paint roller | 4935780 | Vitaly Gorbachev |
| `rope` | Rope | 8048987 | nawicon |
| `ruler` | Ruler | 18683748 | Candy Design |
| `screw` | Screw | 4935771 | Vitaly Gorbachev |
| `shirt` | Shirt | 481068 | Magnific |
| `shop` | Shop | 2134407 | Magnific |
| `sign` | Sign | 799833 | Creative Stall Premium |
| `solvent` | Flammable | 8412687 | Marz Gallery |
| `spray` | Spray bottle | 7320476 | Magnific |
| `squeegee` | Window cleaning | 6216968 | Fliqqer |
| `sticker` | Sticky note | 8270374 | SeyfDesigner |
| `swap` | Arrows | 18562149 | meaicon |
| `tape` | Duct tape | 17676718 | Mihimihi |
| `tapeoff` | Documents | 9583863 | Magnific |
| `thermometer` | Cold | 3093331 | Magnific |
| `tiles` | Tiles | 253004 | Smashicons |
| `tumble` | Tumble dry | 481057 | Magnific |
| `up` | Up arrow | 4667091 | Magnific |
| `van` | Van | 16256278 | Nur syifa fauziah |
| `wall` | Firewall | 4571560 | Iconjam |
| `wash` | Signs | 481033 | Magnific |
| `wind` | Wind | 3093291 | Magnific |
| `wipe` | Clean | 4689882 | Magnific |

## Pictures on the round box stickers

In 55. They go into `assets/stock/pictures.js` with `python3 tools/stock_pictures.py <folder with the SVGs, named by their number>`. The other pictures on those stickers are our own, drawn by `python3 tools/draw_pictures.py` (`assets/drawn.js`), or from the set above.

| Name | Title | Number | By |
|---|---|---|---|
| `van-signwriting` | Van | 9639488 | logisstudio |
| `van-kits` | Van | 17803325 | POD Gladiator |
| `fleet-branding` | Cargo truck | 16133238 | zero_wing |
| `website-decals` | Browser | 4904689 | Andrean Prabowo |
| `printed-logo` | Paint palette | 544188 | Magnific |
| `windscreen-banner` | Windshield | 1672787 | Magnific |
| `car-kits` | Car | 14183797 | Nur syifa fauziah |
| `pickup` | Pickup | 6643512 | kerismaker |
| `luton` | Delivery truck | 3988396 | Mehwish |
| `truck-cab` | Trailer | 5442357 | cah nggunung |
| `4x4` | Car | 3581963 | surang |
| `racing-stripes` | Car | 4568000 | Andrejs Kirma |
| `sun-strips` | Sun | 2163522 | Magnific |
| `fleet-numbers` | Hashtag | 16745627 | meaicon |
| `driving-school` | Steering wheel | 310733 | Magnific |
| `moped` | Scooter | 16923375 | Aranagraphics |
| `hows-my-driving` | Speedometer | 165622 | Magnific |
| `vehicle-check` | Checklist | 1770427 | SBTS2018 |
| `fuel-labels` | Nozzle | 4491298 | Magnific |
| `tyre-pressure` | Tire | 1723560 | deemakdaksina |
