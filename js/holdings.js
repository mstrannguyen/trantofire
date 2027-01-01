/* Home page: what the five funds and the waiting cash hold.

   One pie a fund. SSO's and QLD's are the index each follows: the seven biggest
   companies, then everyone else in one slice. The same seven lead both, in the
   same order, so each company keeps one colour in both. SCHD's is its own seven
   biggest, none of them the same companies. GLDM's is one slice, all of it gold,
   DBMF's is the size of its bets, and SGOV's is one slice of Treasury bills. A line runs from each slice to
   its name and its share, so nothing is told by colour alone.

   THE NUMBERS ARE HELD IN THIS FILE, in percent.
   - SSO, QLD: the holdings of SPY and QQQ, the funds that track the two
     indexes. Alphabet has two kinds of share in both, added together here.
   - SCHD: its own list. It is rebalanced every three months, so the order moves.
   - GLDM: gold bars, all of it. It doesn't need updating.
   - SGOV: Treasury bills, 99.5% of it on 30 December 2026 and the rest in a cash
     fund, so it says over 99%. It doesn't need updating.
   - DBMF: every futures contract's size in dollars, a rise or a fall counted the
     same, as a share of them all. It changes every week.
   To bring them up to date, change the lists and the days here, then the words,
   the days and the table in index.html. If SSO's seven and QLD's are no longer
   the same, give a company its own colour and keep it wherever it lands.

   The colours (the owner's choice, 1 Jan 2027): yellow for the biggest slice,
   then dark blue, sky blue and coral from the top, then teal, brick, green and
   brown, so no two slices in a pie are the same. Every slice also has a line to
   its name. Side by side they were checked for the common kinds of colour
   blindness, and none is the site's gain green or loss red. No purple. The lines to the names are grey.
   Drawn at the width it is shown at, through chartkit.js. */
(function () {
  "use strict";

  var CK = window.TTF_CHART;
  if (!CK) return;

  var SET = ["#2B3975", "#54C1E8", "#EC9880", "#138D90", "#C9502F", "#7DB43C", "#6B4423"];
  var REST = "#FFCC00", LINE = "#A99E92";

  /* top: the slices with a line to their name. last: the yellow one, named on
     the pie itself. tip: what touching a slice says, when it isn't the dollars
     in every $10,000. */
  var FUND = {
    "in-spx": { name: "S&P 500, 30 December 2026", last: "493 others",
      top: [["Apple", 7.81], ["Microsoft", 5.37], ["Nvidia", 5.29], ["Alphabet", 4.75], ["Amazon", 4.22], ["Broadcom", 2.97], ["Meta", 2.50]] },
    "in-ndx": { name: "Nasdaq-100, 30 December 2026", last: "93 others",
      top: [["Apple", 7.55], ["Microsoft", 5.19], ["Nvidia", 5.11], ["Alphabet", 4.92], ["Amazon", 4.48], ["Broadcom", 4.29], ["Meta", 3.61]] },
    "in-schd": { name: "SCHD, 26 December 2026", last: "91 others", wide: true,
      top: [["Texas Instruments", 4.33], ["Verizon", 4.33], ["Abbott", 4.11], ["Procter & Gamble", 4.10], ["Qualcomm", 4.09], ["Coca-Cola", 4.05], ["Amgen", 4.02]] },
    "in-gldm": { name: "GLDM", last: "Gold", lastSay: "100%", lastTip: "Gold bars, kept in a vault", top: [] },
    "in-dbmf": { name: "DBMF's bets by size, 23 December 2026", last: "US bonds", lastTip: "Betting US government bonds fall", wide: true,
      // the small ones first, so every slice with a line is on the side the names are on
      top: [["Gold and oil", 4.5, "", "Betting gold falls and oil rises"], ["Shares", 6.8, "", "Emerging markets up, Europe, Japan and Australia down"],
            ["Japanese yen", 10.9, "", "Betting the yen rises"], ["Euro", 32.3, "", "Betting the euro falls"]] },
    "in-sgov": { name: "SGOV", last: "US Treasury bills", lastSay: "Over 99%", lastTip: "Short loans to the US government, paid back within three months", top: [] }
  };

  function round1(v) { return Math.round(v * 10 + 1e-6) / 10; }
  function pct(v) { return round1(v).toFixed(1) + "%"; }
  function dollars(v) { return "$" + String(Math.round(v * 100 + 1e-6)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  function paint(host, read, X) {
    var sum = X.top.reduce(function (t, c) { return t + c[1]; }, 0);
    var said = read ? read.textContent : "";
    // the slices, clockwise from the top: the named ones, then the yellow one
    var parts = X.top.map(function (c, i) { return { name: c[0], v: c[1], say: c[2] || pct(c[1]), tip: c[3], fill: SET[i] }; });
    parts.push({ name: X.last, v: 100 - sum, say: X.lastSay || (100 - round1(sum)).toFixed(1) + "%", tip: X.lastTip, fill: REST, others: true });

    function rest() { if (read) read.textContent = said; }

    CK.fit(host, 560, function (W) {
      var small = W < 400, R = small ? Math.min(X.wide ? 62 : 74, Math.round(W * (X.wide ? 0.19 : 0.225))) : X.wide ? 104 : 112;
      var fs = small ? 13.5 : 15.5, step = small ? 21 : 27, gap = small ? 30 : 46, valueAt = X.wide ? (small ? 144 : 172) : small ? 104 : 126, solo = !X.top.length;   // solo: GLDM's and SGOV's, one slice and no names beside it
      var H = Math.max(small ? 2 * R + 12 : 236, 7 * step + 8), group = solo ? 2 * R : 2 * R + gap + valueAt, x0 = Math.max(2, (W - group) / 2);
      var cx = x0 + R, cy = H / 2, nameX = cx + R + gap;
      var el = CK.el;
      var s = CK.svg(host, W, H, X.name + ": " + parts.map(function (p) { return p.name + " " + p.say; }).join(", ") + ".");

      function at(a, r) { return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }
      var a0 = 0, groups = [];
      parts.forEach(function (p, i) {
        var a1 = a0 + p.v / 100 * 2 * Math.PI, mid = (a0 + a1) / 2, A = at(a0, R), B = at(a1, R);
        var g = el("g", {});
        s.appendChild(g);
        if (solo) g.appendChild(el("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: R, fill: p.fill }));
        else g.appendChild(el("path", { d: "M" + cx.toFixed(1) + "," + cy.toFixed(1) + " L" + A[0].toFixed(2) + "," + A[1].toFixed(2) +
          " A" + R + "," + R + " 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + B[0].toFixed(2) + "," + B[1].toFixed(2) + " Z",
          fill: p.fill, stroke: CK.K.card, "stroke-width": "2", "stroke-linejoin": "round" }));
        if (p.others) {
          // on the wide yellow slice a little under the middle; on one of half or less, in the middle of it
          var half = p.v < 50.5, tx = solo ? cx : half ? cx + R * (small ? 0.48 : 0.54) * Math.sin(mid) : cx - R * 0.42, ty = solo ? cy - 3 : half ? cy - R * (small ? 0.48 : 0.54) * Math.cos(mid) - 4 : cy + R * 0.24;
          CK.text(s, tx, ty, p.name, { "text-anchor": "middle", "font-size": small ? "13" : "15.5", fill: CK.K.ink, "pointer-events": "none" });
          CK.text(s, tx, ty + (small ? 17 : 21), p.say, { "text-anchor": "middle", "font-size": small ? "13.5" : "16.5", "font-weight": "600", fill: CK.K.ink, "pointer-events": "none" });
        } else {
          var y = (X.top.length > 1 && X.top.length < 7 ? cy - R * 0.86 : Math.max(step / 2 + 2, cy - (X.top.length - 1) / 2 * step - R * 0.1)) + i * step, E = at(mid, R + 1), F = at(mid, R + (small ? 6 : 9));
          g.appendChild(el("path", { d: "M" + E[0].toFixed(1) + "," + E[1].toFixed(1) + " L" + F[0].toFixed(1) + "," + F[1].toFixed(1) +
            " L" + (nameX - (small ? 12 : 16)) + "," + y.toFixed(1) + " L" + (nameX - 6) + "," + y.toFixed(1),
            fill: "none", stroke: LINE, "stroke-width": "1.2", "stroke-linejoin": "round" }));
          var t = CK.text(s, nameX, y + fs * 0.32, p.name, { "font-size": fs, fill: CK.K.ink });
          var v = CK.text(s, nameX + valueAt, y + fs * 0.32, p.say, { "font-size": fs, "font-weight": "600", "text-anchor": "end", fill: CK.K.ink });
          g.appendChild(t); g.appendChild(v);
          g.appendChild(el("rect", { x: nameX - 8, y: (y - step / 2).toFixed(1), width: valueAt + 10, height: step, fill: "#fff", "fill-opacity": "0" }));
        }
        groups.push(g);
        a0 = a1;
        g.addEventListener("pointerenter", show); g.addEventListener("pointerdown", show); g.addEventListener("pointerleave", hide);
        function show() {
          groups.forEach(function (o) { o.setAttribute("opacity", o === g ? "1" : ".32"); });
          if (read) read.textContent = p.tip || (p.others ? "The other " + p.name.replace(" others", "") : p.name) + ": " + dollars(p.v) + " of every $10,000";
        }
        function hide() { groups.forEach(function (o) { o.removeAttribute("opacity"); }); rest(); }
      });
    });
    rest();
  }

  function start() {
    Object.keys(FUND).forEach(function (id) {
      var host = document.getElementById(id);
      if (host) paint(host, document.getElementById(id + "-read"), FUND[id]);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
