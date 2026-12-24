/* ============================================================
   VECTOR EDGE - START FROM YOUR TRADE
   Eight starting points for the van designer: a van, a design, its colours, what goes on it and an example list of services.
   The tiles above step 1 (ve-vd2.js) use them. The page /pages/van-trades shows the same eight as links, kept in its own
   settings (templates/page.van-trades.json): "#v=" + base64 of what V.tradeStart(t) gives. "start" in it tells the designer to
   put it onto what the customer typed before; every other #v= link opens as the whole design it is.
   Name, phone and website are on but empty, and "asked" keeps their example words on the van, so the customer sees where theirs go.
   Four services on the medium vans: few enough to be read from the road, on the blank panel behind the sliding door.
   No scheme logos and no claims in here: those are the customer's own to add.
   Pictures: ve-van-trades.svg, the eight in one row in this order; bigger ones for the page: ve-van-trade-<k>.svg.
   ============================================================ */
(function (V) {
  V.VD2_TRADES = [
    { k: 'electrician', n: 'Electrician', veh: 'large-van', design: 'tail-slashes', line: 'Electrical contractors',
      list: 'Rewires\nFuse boards\nLighting\nEV chargers\nTesting\nRepairs' },
    { k: 'plumber', n: 'Plumber', veh: 'medium-panel', design: 'call-box', picks: { letter: 'Dark Blue', accent: 'Blue', graphic: 'Blue' }, line: 'Plumbing & heating',
      list: 'Leaks\nBathrooms\nRadiators\nDrains' },
    { k: 'gardener', n: 'Gardener', veh: 'medium-panel', design: 'accent-bar', picks: { letter: 'Dark Green', accent: 'Lime Green', graphic: 'Lime Green' }, line: 'Garden care & landscaping',
      list: 'Lawns\nHedges\nFencing\nPatios' },
    { k: 'cleaner', n: 'Cleaner', veh: 'small-van', design: 'dot-fade', line: 'Home & office cleaning',
      list: 'Regular cleans\nDeep cleans\nEnd of tenancy\nCarpets\nOvens\nWindows' },
    { k: 'dog-walker', n: 'Dog walker', veh: 'small-van', design: 'mascot-badge', picks: { accent: 'Violet', graphic: 'Violet' }, line: 'Dog walking & grooming',
      list: 'Dog walking\nGrooming\nPuppy visits\nPet sitting' },
    { k: 'mechanic', n: 'Mobile mechanic', veh: 'medium-panel', design: 'headline-bar', line: 'Mobile mechanic',
      list: 'Servicing\nDiagnostics\nBrakes\nBreakdowns' },
    { k: 'valeter', n: 'Valeter', veh: 'medium-panel', design: 'neon', line: 'Mobile valeting & detailing', bare: true,
      list: 'Full valet\nMachine polish\nCeramic coating\nInterior deep clean' },
    { k: 'kitchen-sprayer', n: 'Kitchen sprayer', veh: 'large-van', design: 'script', picks: { letter: 'Black', accent: 'Gold', graphic: 'Gold', graphic2: 'Black' }, line: 'Kitchen & furniture spraying',
      list: 'Kitchen doors\nWardrobes\nFront doors\nuPVC windows\nShop fronts' }
  ];
  /* bare: no mark in the logo's place until they upload their own */
  V.tradeStart = function (t) {
    function ask() { return { on: true, v: '', asked: true }; }
    return { start: t.k, veh: t.veh, design: t.design, picks: t.picks || {}, E: { logo: { on: !t.bare }, name: ask(), services: { on: true, v: t.line }, list: { on: true, v: t.list }, phone: ask(), web: ask() } };
  };
})(window.VED4 = window.VED4 || {});
