/* My Story: SSO and QLD beside the middle Sydney house, year by year, in
   Australian dollars.

   The figures are typed in, because a finished year does not change and no
   feed has Sydney house prices. Each January add one line to YEARS:

     [year, house, SSO, QLD]   all in per cent

     house  the change in Sydney's median house price from one December
            quarter to the next, as first published. ABS, House Price Indexes:
            Eight Capital Cities (6416.0), established houses, for 2010 to
            2012; Domain's House Price Report from 2013. Domain's December
            report comes out late in January
     SSO    the fund's adjusted close on the year's last trading day, turned
     QLD    into Australian dollars at that day's rate, over the same for the
            year before. Two decimals, so the balances come out right

   Everything else on the page is worked out from these lines, the words
   under the table included. */
(function () {
  "use strict";

  var YEARS = [
    [2010,   7.4,  12.15,  21.07],
    [2011,  -2.7,  -2.77,   0.20],
    [2012,   4.2,  27.86,  31.52],
    [2013,  15.1,  98.60, 112.17],
    [2014,  14.1,  36.82,  49.96],
    [2015,  14.8,  11.00,  28.90],
    [2016,  10.7,  22.11,  10.80],
    [2017,   4.0,  33.99,  58.11],
    [2018,  -9.9,  -5.51,   1.45],
    [2019,   6.8,  64.46,  82.81],
    [2020,   6.7,  10.66,  72.00],
    [2021,  33.1,  70.30,  64.05],
    [2022, -10.9, -34.62, -57.70],
    [2023,  10.6,  45.36, 115.80],
    [2024,   3.2,  57.47,  56.74],
    [2025,   6.4,  17.18,  21.05]
  ];
  var START = 10000;
  var CK = window.TTF_CHART;

  function pct(v) {
    var n = Math.round(v * 10 + (v > 0 ? 1e-7 : -1e-7)) / 10;
    return (n > 0 ? "+" : n < 0 ? "\u2212" : "") + Math.abs(n).toFixed(1) + "%";
  }
  function shade(v) {
    var a = Math.abs(v), step = a < 10 ? 1 : a < 25 ? 2 : a < 50 ? 3 : 4;
    return Math.round(v * 10) === 0 ? "" : (v > 0 ? "u" : "d") + step;
  }
  function commas(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function near(v) {                                      // in the words: to the nearest thousand, or 1.04 million
    return v >= 999500 ? "A$" + (v / 1e6).toFixed(2) + " million" : "A$" + commas(Math.round(v / 1000) * 1000);
  }
  function short(v) { return v >= 999500 ? "A$" + (v / 1e6).toFixed(2) + "M" : "A$" + Math.round(v / 1000) + "k"; }

  var first = YEARS[0][0] - 1, last = YEARS[YEARS.length - 1][0];
  var grow = [1, 2, 3].map(function (c) {
    var m = START;
    return [[first, START]].concat(YEARS.map(function (r) { m = m * (1 + r[c] / 100); return [r[0], m]; }));
  });
  var end = grow.map(function (g) { return g[g.length - 1][1]; });

  function paint(host) {
    var LINES = [
      { name: "House", pts: grow[0], c: CK.K.blue,   dash: "2 4", w: "2.4" },
      { name: "SSO",   pts: grow[1], c: CK.K.orange, dash: "7 4", w: "2.2" },
      { name: "QLD",   pts: grow[2], c: CK.K.orange, dash: "",    w: "2.6" }
    ];
    CK.fit(host, 900, function (W, narrow) {
      var H = narrow ? 330 : 420, L = narrow ? 48 : 70, R = narrow ? 92 : 118, T = 20, B = 44, lo = 8000, hi = 1500000;
      while (end.some(function (v) { return v > hi; })) hi *= 2;
      var lg = function (v) { return Math.log(v) / Math.LN10; };
      var xf = function (x) { return L + (W - L - R) * (x - first) / (last - first); };
      var yf = function (v) { return T + (H - T - B) * (1 - (lg(v) - lg(lo)) / (lg(hi) - lg(lo))); };
      var s = CK.svg(host, W, H, "A$10,000 from the end of " + first + " to the end of " + last + " in a Sydney house's price, SSO and QLD, log scale");
      [10000, 100000, 1000000].forEach(function (v) {
        s.appendChild(CK.el("line", { x1: L, y1: yf(v), x2: W - R, y2: yf(v), stroke: CK.K.ink, "stroke-opacity": ".10" }));
        CK.text(s, L - (narrow ? 7 : 12), yf(v) + 4, v >= 1e6 ? "A$1M" : "A$" + v / 1000 + "k", { "text-anchor": "end" });
      });
      var ticks = [first, first + 4, first + 8, first + 12, last].filter(function (y, i, a) { return y <= last && a.indexOf(y) === i; });
      CK.thin(ticks.map(function (y) {
        return CK.text(s, xf(y), H - 14, String(y), { "text-anchor": y === first ? "start" : y === last ? "end" : "middle" });
      }), 8);
      CK.area(s, LINES[2].pts.map(function (q) { return [xf(q[0]), yf(q[1])]; }), H - B, CK.K.orange, 0.1);
      LINES.forEach(function (p) {
        s.appendChild(CK.el("path", { d: p.pts.map(function (q, i) { return (i ? "L" : "M") + xf(q[0]).toFixed(1) + "," + yf(q[1]).toFixed(1); }).join(" "),
          fill: "none", stroke: p.c, "stroke-width": p.w, "stroke-linejoin": "round", "stroke-linecap": "round", "stroke-dasharray": p.dash }));
      });
      LINES.forEach(function (p) { var q = p.pts[p.pts.length - 1]; CK.mark(s, xf(q[0]), yf(q[1]), p.c, 3.5); });
      s.appendChild(CK.el("circle", { cx: xf(first), cy: yf(START), r: "4", fill: CK.K.ink, stroke: CK.K.card, "stroke-width": "1.5" }));
      var ends = LINES.map(function (p) { var q = p.pts[p.pts.length - 1]; return { t: p.name + " " + short(q[1]), y: yf(q[1]), h: 18, c: CK.txt(p.c) }; });
      CK.spread(ends, T + 4, H - B, 6);
      ends.forEach(function (e) { CK.text(s, W - R + (narrow ? 8 : 12), e.y + 4, e.t, { "font-size": "12.5", "font-weight": "600", fill: e.c }); });
    });
  }

  function table() {
    var n = YEARS.length, foot = function (label, cell) { return "<tr><td>" + label + "</td><td>" + cell(0) + "</td><td>" + cell(1) + "</td><td>" + cell(2) + "</td></tr>"; };
    return '<table class="compare heat"><caption>The change in each calendar year, in Australian dollars.</caption>' +
      "<thead><tr><th>Year</th><th>Sydney house</th><th>SSO</th><th>QLD</th></tr></thead><tbody>" +
      YEARS.map(function (r) {
        return "<tr><td>" + r[0] + "</td>" + [1, 2, 3].map(function (c) { return '<td class="' + shade(r[c]) + '">' + pct(r[c]) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody><tfoot>" +
      foot("A year on average", function (i) { return pct((Math.pow(end[i] / START, 1 / n) - 1) * 100); }) +
      foot("A$10,000 became", function (i) { return "A$" + commas(end[i]); }) +
      foot("Worst year", function (i) { return pct(Math.min.apply(null, YEARS.map(function (r) { return r[i + 1]; }))); }) + "</tfoot></table>";
  }

  function start() {
    var host = document.getElementById("hs-chart"), out = document.getElementById("hs-table"), say = document.getElementById("hs-words");
    if (!host || !out || !say) return;
    var ahead = [2, 3].map(function (c) { return YEARS.filter(function (r) { return r[c] > r[1]; }).length; });
    out.innerHTML = table();
    say.textContent = "SSO did better than the house in " + ahead[0] + " of the " + YEARS.length + " years and QLD in " + ahead[1] + ". A$10,000 at the end of " + first +
      " would have become about " + near(end[0]) + " if it moved with Sydney house prices, " + near(end[1]) + " in SSO and " + near(end[2]) + " in QLD.";
    if (CK) paint(host);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
