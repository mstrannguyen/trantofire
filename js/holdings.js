/* Home page: what is inside the two indexes.

   One pie each for the S&P 500 and the Nasdaq-100: the seven biggest
   companies, then everyone else in one slice. The same seven lead both, in
   the same order, so each company keeps one colour in both pies. A line runs
   from each slice to its name and its share, so nothing is told by colour
   alone.

   THE NUMBERS ARE HELD IN THIS FILE: each company's share of the index in
   percent, from the holdings of SPY and QQQ, the funds that track the two.
   Alphabet has two kinds of share in both and they are added together.
   To bring them up to date, change AS and the two lists here, then the words
   and the two tables in index.html that quote the same day (search the page
   for that date). If the seven are no longer the same in both, or not in this
   order, give a company its own colour and keep it wherever it lands.

   The colours are the owner's choice (31 Dec 2026): the yellow and the four
   blues of a picture he sent, with the site's own two oranges and teal. Next
   to each other they were checked for the common kinds of colour blindness in
   this order round the pie, and none is the site's gain green or loss red. The
   lines to the names are grey, because the pale blues are too faint for a line.
   Drawn at the width it is shown at, through chartkit.js. */
(function () {
  "use strict";

  var CK = window.TTF_CHART;
  if (!CK) return;

  var AS = "30 December 2026";
  var COLOUR = { "Apple": "#2F5FEE", "Microsoft": "#54C1E8", "Nvidia": "#F2641A", "Alphabet": "#BEE7F6",
                 "Amazon": "#F08A24", "Broadcom": "#B0C2F8", "Meta": "#0891B2" };
  var REST = "#FFCC00", LINE = "#A99E92";

  var INDEX = {
    spx: { name: "S&P 500", companies: 500,
      top: [["Apple", 7.81], ["Microsoft", 5.37], ["Nvidia", 5.29], ["Alphabet", 4.75], ["Amazon", 4.22], ["Broadcom", 2.97], ["Meta", 2.50]],
      rest: "The seven biggest are " },
    ndx: { name: "Nasdaq-100", companies: 100,
      top: [["Apple", 7.55], ["Microsoft", 5.19], ["Nvidia", 5.11], ["Alphabet", 4.92], ["Amazon", 4.48], ["Broadcom", 4.29], ["Meta", 3.61]],
      rest: "The same seven are " }
  };

  function round1(v) { return Math.round(v * 10 + 1e-6) / 10; }
  function pct(v) { return round1(v).toFixed(1) + "%"; }
  function dollars(v) { return "$" + String(Math.round(v * 100 + 1e-6)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  function paint(host, read, X) {
    var sum = X.top.reduce(function (t, c) { return t + c[1]; }, 0);
    var others = X.companies - X.top.length;
    // the slices, clockwise from the top: the seven, then everyone else
    var parts = X.top.map(function (c) { return { name: c[0], v: c[1], say: pct(c[1]), fill: COLOUR[c[0]] }; });
    parts.push({ name: others + " others", v: 100 - sum, say: (100 - round1(sum)).toFixed(1) + "%", fill: REST, others: true });

    function rest() { if (read) read.textContent = X.rest + pct(sum) + " of it"; }

    CK.fit(host, 560, function (W) {
      var small = W < 400, R = small ? Math.min(74, Math.round(W * 0.225)) : 112;
      var fs = small ? 13.5 : 15.5, step = small ? 21 : 27, gap = small ? 30 : 46, valueAt = small ? 104 : 126;
      var H = Math.max(2 * R + 12, X.top.length * step + 8), group = 2 * R + gap + valueAt, x0 = Math.max(2, (W - group) / 2);
      var cx = x0 + R, cy = H / 2, nameX = cx + R + gap;
      var el = CK.el;
      var s = CK.svg(host, W, H, X.name + ", " + AS + ": " + parts.map(function (p) { return p.name + " " + p.say; }).join(", ") + ".");

      function at(a, r) { return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }
      var a0 = 0, groups = [];
      parts.forEach(function (p, i) {
        var a1 = a0 + p.v / 100 * 2 * Math.PI, mid = (a0 + a1) / 2, A = at(a0, R), B = at(a1, R);
        var g = el("g", {});
        s.appendChild(g);
        g.appendChild(el("path", { d: "M" + cx.toFixed(1) + "," + cy.toFixed(1) + " L" + A[0].toFixed(2) + "," + A[1].toFixed(2) +
          " A" + R + "," + R + " 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + B[0].toFixed(2) + "," + B[1].toFixed(2) + " Z",
          fill: p.fill, stroke: CK.K.card, "stroke-width": "2", "stroke-linejoin": "round" }));
        if (p.others) {
          var tx = cx - R * 0.42, ty = cy + R * 0.24;
          CK.text(s, tx, ty, p.name, { "text-anchor": "middle", "font-size": small ? "13" : "15.5", fill: CK.K.ink, "pointer-events": "none" });
          CK.text(s, tx, ty + (small ? 17 : 21), p.say, { "text-anchor": "middle", "font-size": small ? "13.5" : "16.5", "font-weight": "600", fill: CK.K.ink, "pointer-events": "none" });
        } else {
          var y = Math.max(step / 2 + 2, cy - (X.top.length - 1) / 2 * step - R * 0.1) + i * step, E = at(mid, R + 1), F = at(mid, R + (small ? 6 : 9));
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
          if (read) read.textContent = (p.others ? "The other " + others : p.name) + ": " + dollars(p.v) + " of every $10,000";
        }
        function hide() { groups.forEach(function (o) { o.removeAttribute("opacity"); }); rest(); }
      });
    });
    rest();
  }

  function start() {
    [["spx", "in-spx"], ["ndx", "in-ndx"]].forEach(function (p) {
      var host = document.getElementById(p[1]);
      if (host) paint(host, document.getElementById(p[1] + "-read"), INDEX[p[0]]);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
