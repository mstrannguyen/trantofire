/* The five funds together: the pie on Home, and the pie, the chart and the
   year-by-year table on Strategy.

   HELD IN THIS FILE: the monthly amounts in the first pie, the shares in the
   second, and the two series of the chart. They are one finished sum on past
   prices, from 3 June 2019 to 30 December 2026, so nothing here needs a
   monthly update. The words, the table and the captions on Strategy quote the
   same sum. Search strategy/index.html for "30 December 2026" and change them
   together if it is ever run again.

   THE SUM: US$800 on the first trading day of every month. SSO and QLD get
   US$250 each and follow the tiers, with the rest of their cash earning what
   Treasury bills paid. SCHD, GDE and DBMF get US$100 each, all of it spent.
   Nothing is ever sold. The other line is US$400 each in SSO and QLD by the
   same tiers. Fractions of a share, dividends back into the fund that paid
   them, no brokerage, currency or tax. SSO, QLD, SCHD and DBMF are their own
   adjusted prices. GDE from April 2022 is set to its published monthly
   returns. Before that it is rebuilt from SPY and GLD, 90% of each day's move
   in both, less T-bill interest on the gold, its 0.20% fee and 0.97% a year,
   the figure that makes the same sum land on the real fund's result since.

   The year-by-year table is worked out from Yahoo's monthly history when the
   page loads, as Home's is (js/years.js). Nothing in it is stored. */
(function () {
  "use strict";

  var CK = window.TTF_CHART;
  if (!CK) return;
  var el = CK.el, K = CK.K;

  var COLOUR = { SSO: "#2F5FEE", QLD: "#F2641A", SCHD: "#0891B2", GDE: "#FFCC00", DBMF: "#B0C2F8", cash: "#A99E92" };
  var LINE = "#A99E92";

  var MONTHLY = { all: 800, parts: [["SSO", 250], ["QLD", 250], ["SCHD", 100], ["GDE", 100], ["DBMF", 100]] };
  var GROWN = { all: 157650, parts: [["SSO", 49903], ["QLD", 57314], ["SCHD", 15315], ["GDE", 20958], ["DBMF", 12303], ["cash", 1857]] };

  // the value at the end of each month, June 2019 to December 2026
  var FIVE = [
    836,1650,2463,3290,4186,5129,6134,7027,7204,6889,9261,10781,12134,14309,16953,16391,
    16513,19900,22164,22704,23917,25890,28876,29906,32118,34201,36731,34502,39348,40244,42960,39227,
    38118,41361,36003,36044,32537,37798,36015,32022,35686,38831,35899,40434,39827,43650,44953,47655,
    52921,56596,55597,52179,51367,59414,64631,66733,72718,76985,72968,79599,85974,86543,89093,93117,
    92429,100763,98668,103496,101033,92626,91893,102749,112474,116694,121060,131787,139916,140026,140312,147196,
    147446,134006,160592,180327,174845,166482,178278,180429,169764,157150,157650];
  var TWO = [
    824,1632,2396,3237,4153,5146,6175,7082,7188,6568,9340,11137,12775,15170,18619,17646,
    17452,21816,24360,24958,26175,28229,31955,32449,35893,38425,41845,38482,44812,46121,49003,43191,
    40702,44410,35890,35777,30425,37934,35046,28997,33124,37227,32554,38640,37966,43462,44902,49148,
    56023,60537,58956,53938,52114,63298,70237,72931,80886,84647,78004,87235,96164,95439,98503,103203,
    101546,113067,111028,116254,111803,97627,96356,111629,124849,130799,134543,146901,157465,154764,153728,157685,
    152622,137952,175955,205324,201803,186566,199369,205642,188623,171967,174519];

  function money(v) { return "US$" + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function pct(v) { return (Math.round(v * 1000) / 10).toFixed(1) + "%"; }

  /* ---------- a pie with each fund's name beside its slice ---------- */
  function pie(host, read, X, rest, say, hover, label) {
    if (!host) return;
    function calm() { if (read) read.textContent = rest; }
    CK.fit(host, 560, function (W) {
      var small = W < 400, R = small ? Math.min(78, Math.round(W * 0.25)) : 118, H = 2 * R + (small ? 74 : 86);
      var cx = W / 2, cy = H / 2, a0 = 0, groups = [];
      var s = CK.svg(host, W, H, label + ": " + X.parts.map(function (p) { return (p[0] === "cash" ? "cash in SGOV" : p[0]) + " " + say(p[1]); }).join(", ") + ".");
      function at(a, r) { return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }
      X.parts.forEach(function (p) {
        var a1 = a0 + p[1] / X.all * 2 * Math.PI, mid = (a0 + a1) / 2, A = at(a0, R), B = at(a1, R);
        var g = el("g", {});
        s.appendChild(g);
        g.appendChild(el("path", { d: "M" + cx.toFixed(1) + "," + cy.toFixed(1) + " L" + A[0].toFixed(2) + "," + A[1].toFixed(2) +
          " A" + R + "," + R + " 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + B[0].toFixed(2) + "," + B[1].toFixed(2) + " Z",
          fill: COLOUR[p[0]], stroke: K.card, "stroke-width": "2", "stroke-linejoin": "round" }));
        var side = Math.sin(mid), foot = Math.cos(mid) < -0.9, crown = Math.cos(mid) > 0.97;
        var E = at(mid, R + 1), F = at(mid, R + (crown ? 14 : 8)), L = at(mid, R + (crown ? 18 : 13));
        g.appendChild(el("path", { d: "M" + E[0].toFixed(1) + "," + E[1].toFixed(1) + " L" + F[0].toFixed(1) + "," + F[1].toFixed(1), fill: "none", stroke: LINE, "stroke-width": "1.2" }));
        var anchor = foot || crown ? "middle" : side > 0 ? "start" : "end";
        var y = foot ? L[1] + 13 : crown ? L[1] - 17 : L[1] - 1 - 14 * Math.max(0, Math.cos(mid) - 0.3);
        var t1 = CK.text(s, L[0], y, p[0] === "cash" ? "SGOV" : p[0], { "text-anchor": anchor, "font-size": small ? "13.5" : "15.5", "font-weight": "600", fill: K.ink });
        var t2 = CK.text(s, L[0], y + (small ? 15 : 17), say(p[1]), { "text-anchor": anchor, "font-size": small ? "12.5" : "14", fill: K.greyText });
        g.appendChild(t1); g.appendChild(t2);
        groups.push(g);
        a0 = a1;
        g.addEventListener("pointerenter", show); g.addEventListener("pointerdown", show); g.addEventListener("pointerleave", hide);
        function show() { groups.forEach(function (o) { o.setAttribute("opacity", o === g ? "1" : ".32"); }); if (read) read.textContent = hover(p); }
        function hide() { groups.forEach(function (o) { o.removeAttribute("opacity"); }); calm(); }
      });
    });
    calm();
  }

  /* ---------- the chart ---------- */
  function month(i) { var m = 5 + i, d = new Date(2019 + Math.floor(m / 12), m % 12, 1); return d.toLocaleDateString("en-AU", { month: "long", year: "numeric" }); }
  function chart(host, read) {
    if (!host) return;
    var n = FIVE.length, put = FIVE.map(function (v, i) { return 800 * (i + 1); });
    var rest = "US$72,800 put in by 30 December 2026 was " + money(FIVE[n - 1]) + " in the five funds and " + money(TWO[n - 1]) + " in SSO and QLD alone";
    function calm() { if (read) read.textContent = rest; }
    CK.fit(host, 880, function (W, narrow) {
      var H = narrow ? 330 : 400, L = narrow ? 44 : 62, R = narrow ? 92 : 148, T = 20, B = 44, top = 225000;
      var x = function (i) { return L + (W - L - R) * i / (n - 1); }, y = function (v) { return T + (H - T - B) * (1 - v / top); };
      var s = CK.svg(host, W, H, rest);
      CK.band(s, x(30), x(40) - x(30), T, H - B, K.ink, 0.1);           // the end of 2021 to October 2022
      CK.text(s, (x(30) + x(40)) / 2, T + 14, narrow ? "2022" : "2022\u2019s fall", { "text-anchor": "middle", "font-size": "12", fill: K.greyText });
      for (var v = 0; v <= 200000; v += 50000) {
        s.appendChild(el("line", { x1: L, y1: y(v), x2: W - R, y2: y(v), stroke: K.ink, "stroke-opacity": v ? ".07" : ".3" }));
        CK.text(s, L - 8, y(v) + 4, "$" + (v ? v / 1000 + "k" : "0"), { "text-anchor": "end" });
      }
      var made = [];
      for (var i = 0; i < n; i++) if ((5 + i) % 12 === 0) made.push(CK.text(s, x(i), H - 16, String(2019 + (5 + i) / 12), { "text-anchor": "middle" }));
      CK.thin(made, 8);
      var ends = [];
      [[put, K.grey, "", "1.8", "put in"], [TWO, K.blue, "6 4", "2.2", "SSO and QLD alone"], [FIVE, K.orange, "", "2.8", "the five funds"]].forEach(function (q) {
        var pts = q[0].map(function (v, i) { return [x(i), y(v)]; });
        if (q[4] === "the five funds") CK.area(s, pts, H - B, q[1], 0.12);
        s.appendChild(el("path", { d: pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "), fill: "none", stroke: q[1],
          "stroke-width": q[3], "stroke-dasharray": q[2], "stroke-linejoin": "round", "stroke-linecap": "round" }));
        CK.mark(s, pts[n - 1][0], pts[n - 1][1], q[1], 3.5);
        ends.push({ y: pts[n - 1][1], h: 34, name: q[4], v: q[0][n - 1], colour: q[1] === K.grey ? K.greyText : CK.txt(q[1]) });
      });
      CK.spread(ends, T, H - B + 10, 2);
      ends.forEach(function (e) {
        CK.text(s, W - R + 11, e.y - 1, "$" + String(e.v).replace(/\B(?=(\d{3})+(?!\d))/g, ","), { "font-size": narrow ? "13" : "15", "font-weight": "700", fill: e.colour });
        CK.text(s, W - R + 11, e.y + 13, narrow ? e.name.replace(" and ", ", ").replace("the ", "").replace(" alone", "") : e.name, { "font-size": narrow ? "11.5" : "12.5", fill: e.colour });
      });
      // the month under the pointer, read out beside the chart's name
      var rule = el("line", { x1: 0, x2: 0, y1: T, y2: H - B, stroke: K.ink, "stroke-opacity": ".35", "stroke-dasharray": "2 3", visibility: "hidden" });
      s.appendChild(rule);
      s.onpointermove = s.onpointerdown = function (ev) {
        var b = s.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round(((ev.clientX - b.left) * W / b.width - L) / (W - L - R) * (n - 1))));
        rule.setAttribute("x1", x(i)); rule.setAttribute("x2", x(i)); rule.setAttribute("visibility", "visible");
        if (read) read.textContent = month(i) + ": " + money(FIVE[i]) + " in the five funds, " + money(TWO[i]) + " in SSO and QLD alone, " + money(put[i]) + " put in";
      };
      s.onpointerleave = function () { rule.setAttribute("visibility", "hidden"); calm(); };
    });
    calm();
  }

  /* ---------- year by year, live ---------- */
  var FUNDS = ["SSO", "QLD", "SCHD", "GDE", "DBMF"], FROM = 2020;
  function sign(v) { var n = Math.round(v * 1000) / 10; return (n > 0 ? "+" : n < 0 ? "\u2212" : "") + Math.abs(n).toFixed(1) + "%"; }
  function sound(s, from) {                                       // no month missing from the first one used, and no wild one
    var ks = Object.keys(s.total).sort().filter(function (k) { return k >= from; });
    for (var i = 1; i < ks.length; i++) {
      var a = ks[i - 1], b = ks[i], gap = (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5) - +a.slice(5)), r = s.total[b] / s.total[a];
      if (gap !== 1 || r > 1.75 || r < 1 / 1.75) return false;
    }
    return ks.length > 1;
  }
  function years() {
    var out = document.getElementById("mx-years"), state = document.getElementById("mx-state");
    if (!out || !state) return;
    var fail = function () { state.textContent = "Yahoo Finance did not send a full price history for all five funds just now, so there is no table to show. Loading the page again usually brings it."; state.hidden = false; };
    if (!window.TTF_LIVE || !window.TTF_LIVE.series) return fail();
    Promise.all(FUNDS.map(function (f) { return window.TTF_LIVE.series(f); })).then(function (got) {
      if (!got.every(function (g, i) { return g && sound(g, g.oldest > "2019-12" ? g.oldest : "2019-12"); })) return fail();
      var newest = got.map(function (g) { return g.newest; }).sort()[0], last = +newest.slice(0, 4), rows = "";
      for (var y = FROM; y <= last; y++) {
        rows += "<tr><td>" + y + (y === last ? '<span class="ix-sub">so far</span>' : "") + "</td>" + got.map(function (g) {
          var a = g.total[(y - 1) + "-12"], b = g.total[y === last ? newest : y + "-12"];
          if (!(a > 0) || !(b > 0)) return '<td class="none">\u2014</td>';
          return '<td class="' + CK.heat((b / a - 1) * 100) + '">' + sign(b / a - 1) + "</td>";
        }).join("") + "</tr>";
      }
      out.innerHTML = '<div class="table-scroll"><table class="annual heat"><caption>In US dollars, with dividends put back in. GDE began in March 2022, so 2023 is its first full year.</caption><thead><tr><th>Year</th>' +
        FUNDS.map(function (f) { return "<th>" + f + "</th>"; }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table></div>" + CK.heatKey;
      state.hidden = true;
    }).catch(fail);
  }

  function start() {
    var $ = function (id) { return document.getElementById(id); };
    pie($("mx-pie"), $("mx-pie-read"), MONTHLY, "US$800 a month, split five ways", money,
      function (p) { return p[0] + ": " + money(p[1]) + " of every US$800"; }, "US$800 a month");
    pie($("mx-now"), $("mx-now-read"), GROWN, money(GROWN.all) + " on 30 December 2026", function (v) { return pct(v / GROWN.all); },
      function (p) { return (p[0] === "cash" ? "SSO\u2019s and QLD\u2019s cash in SGOV" : p[0]) + ": " + money(p[1]) + " of " + money(GROWN.all); }, "What the five funds had grown into");
    chart($("mx-chart"), $("mx-chart-read"));
    years();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
