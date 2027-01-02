/* Renders the Progress page from js/data.js via the engine. No network calls. */
(function () {
  "use strict";
  var E = window.TTF_ENGINE, cfg = window.TTF, usd = E.usd, pct = E.pct, ddPct = E.ddPct;
  var $ = function (id) { return document.getElementById(id); };
  function show(id) { var e = $(id); if (e) e.classList.remove("hidden"); }
  function hide(id) { var e = $(id); if (e) e.classList.add("hidden"); }

  /* ---------- svg helpers ----------
     The colours, and the helpers that keep a chart's words readable, are in
     js/chartkit.js and shared with the other charts on the site. Every chart
     here is drawn at the width it is shown at (CK.fit), with narrower gutters
     on a phone, so the labels keep the size they are set in. */
  var CK = window.TTF_CHART, K = CK.K, el = CK.el;
  function pathFrom(pts) {
    return pts.map(function (p, i) {
      return (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1);
    }).join(" ");
  }
  /* Label every month when they fit, and step by 2, 3, 4, 6 or 12 when they
     do not. The year is printed only when it changes, which keeps each label
     short enough to fit many more of them. */
  function xLabels(s, months, x, H, n) {
    if (!n) return;

    var made = [];
    function put(i, anchor, text) {
      made.push(CK.text(s, x(i), H - 16, text, { "text-anchor": anchor }));
    }

    if (n === 1) { put(0, "middle", months[0]); return; }

    /* Quarterly, then half-yearly, then yearly. Monthly labels crowd and the
       year-bearing ones overlap their neighbour. */
    var per  = Math.abs(x(n - 1) - x(0)) / (n - 1);   // pixels per month
    var step = 12;
    [3, 6, 12].some(function (k) {
      if (per * k >= 52) { step = k; return true; }
      return false;
    });
    if (n <= 4 && per >= 52) step = 1;

    var shown = [];
    for (var i = 0; i < n; i += step) shown.push(i);
    if (shown[shown.length - 1] !== n - 1) {
      // always end on the newest month, dropping the one before it if they
      // would sit on top of each other
      if ((n - 1 - shown[shown.length - 1]) * per < 40) shown.pop();
      shown.push(n - 1);
    }

    var lastYear = "";
    shown.forEach(function (i, k) {
      var parts = String(months[i]).split(" ");
      var mon = parts[0], yr = parts[1] || "";
      var text = (yr && yr !== lastYear) ? mon + " " + yr : mon;
      lastYear = yr || lastYear;
      put(i, i === 0 ? "start" : (i === n - 1 ? "end" : "middle"), text);
    });
    CK.thin(made, 8);   // measured, in case two still touch at this width
  }

  /* Price, the high-water mark, the tier thresholds, and every buy.

     Sky blue is the price and dark blue the record high. The tiers run from green at Baseline through
     amber and orange to red at Crash, the same colours as the legend under
     the chart and the bands on the drawdown chart. */
  function drawPriceChart(host, rows) {
    var n = rows.length;
    if (!n) { CK.clear(host); return; }

    var TIER = [
      { at: 0.60, colour: K.h3, label: "\u221260% \u00b7 100%" },
      { at: 0.40, colour: K.h2, label: "\u221240% \u00b7 67%" },
      { at: 0.20, colour: K.h1, label: "\u221220% \u00b7 33%" }
    ];
    /* Colour and size both carry the tier. Size is the useful half: a bigger
       triangle is a bigger share of the pile going in, so the markers grow as
       the price falls without anyone needing to read the legend. */
    var MARK = {
      "Baseline": { c: K.up, r: 5.0 },
      "Dip":      { c: K.h1, r: 6.5 },
      "Deep dip": { c: K.h2, r: 8.0 },
      "Crash":    { c: K.h3, r: 9.5 }
    };

    var lo = Infinity, hi = 0;
    rows.forEach(function (d) {
      lo = Math.min(lo, d.price, d.high * 0.40);
      hi = Math.max(hi, d.price, d.high);
    });
    var pad = (hi - lo) * 0.10 || 1;
    lo = Math.max(0, lo - pad); hi = hi + pad;

    CK.fit(host, 880, function (W, narrow) {
      var H = narrow ? 330 : 380, L = narrow ? 40 : 58, R = narrow ? 78 : 118, T = 20, B = 46;
      var x = function (i) { return n < 2 ? (L + W - R) / 2 : L + (W - L - R) * (i / (n - 1)); };
      var y = function (v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); };
      var s = CK.svg(host, W, H, "The price, its record high, the three tier boundaries and every buy");

      for (var g = 0; g <= 4; g++) {
        var gv = lo + (hi - lo) * g / 4, gy = y(gv);
        s.appendChild(el("line", { x1: L, y1: gy, x2: W - R, y2: gy,
          stroke: K.ink, "stroke-opacity": g === 0 ? ".22" : ".07" }));
        CK.text(s, L - (narrow ? 7 : 10), gy + 4, usd(gv, 0), { "text-anchor": "end" });
      }

      /* The high-water mark only ever rises, and each tier boundary is a fixed
         fraction of it, so all four step together.

         One month is still a line. Without the n === 1 case the path is a bare
         moveto, which SVG draws as nothing, so the record high and all three
         tier boundaries vanished and the chart came up empty with only the
         right-hand labels floating beside it. A flat line across the plot is
         what those levels actually did that month. */
      function step(values) {
        if (n === 1) {
          var only = y(values[0]);
          return "M" + L + "," + only + " L" + (W - R) + "," + only;
        }
        var d = "";
        for (var i = 0; i < n; i++) {
          var px = x(i), py = y(values[i]);
          if (i === 0) { d = "M" + px + "," + py; }
          else { d += " L" + px + "," + y(values[i - 1]) + " L" + px + "," + py; }
        }
        return d;
      }

      /* Everything printed down the right-hand side is collected first and
         placed together, so a tier label can never sit under a price box, and
         the two boxes move apart when the price is at its record. */
      var side = [];

      TIER.forEach(function (tier) {
        var vals = rows.map(function (d) { return d.high * (1 - tier.at); });
        s.appendChild(el("path", { d: step(vals), fill: "none", stroke: tier.colour,
          "stroke-width": "1.5", "stroke-opacity": ".9", "stroke-dasharray": "5 4" }));
        side.push({ y: y(vals[n - 1]), h: 14, text: tier.label, colour: tier.colour });
      });
      s.appendChild(el("path", { d: step(rows.map(function (d) { return d.high; })),
        fill: "none", stroke: K.navy, "stroke-width": "2" }));

      var pts = rows.map(function (d, i) { return [x(i), y(d.price)]; });
      if (n > 1) {
        CK.area(s, pts, H - B, K.sky, 0.16);
        s.appendChild(el("path", { d: pathFrom(pts), fill: "none", stroke: K.sky,
          "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" }));
      } else {
        // no line to draw yet, so the price gets a dot, same as the other charts
        s.appendChild(el("circle", { cx: pts[0][0], cy: pts[0][1], r: "5",
          fill: K.sky, stroke: K.card, "stroke-width": "1.5" }));
      }

      rows.forEach(function (d, i) {
        if (!(d.bought > 0)) return;
        var m = MARK[d.tier.label] || MARK.Baseline;
        var px = x(i), py = y(d.price) + 11 + m.r;
        s.appendChild(el("path", {
          d: "M" + px + "," + (py - m.r * 1.25) + " L" + (px + m.r) + "," + (py + m.r * 0.55) +
             " L" + (px - m.r) + "," + (py + m.r * 0.55) + " Z",
          fill: m.c, stroke: K.card, "stroke-width": "1"
        }));
      });

      var last = rows[n - 1];
      side.push({ y: y(last.high),  h: 22, boxed: K.navy, ink: "#FFFFFF", text: usd(last.high, 2) });
      side.push({ y: y(last.price), h: 22, boxed: K.sky,  ink: K.ink, text: usd(last.price, 2) });
      CK.spread(side, T - 6, H - B + 12, 2);

      var bx = W - R + (narrow ? 10 : 12), bw = narrow ? 66 : 84;
      side.forEach(function (it) {
        if (it.boxed) {
          s.appendChild(el("rect", { x: bx, y: it.y - 11, width: bw, height: 22, rx: "4", fill: it.boxed }));
          CK.text(s, bx + bw / 2, it.y + 4, it.text,
            { "text-anchor": "middle", "font-size": narrow ? "12" : "12.5", "font-weight": "600", fill: it.ink });
        } else {
          CK.text(s, bx, it.y + 4, it.text,
            { "font-size": "11", "font-weight": "600", fill: CK.txt(it.colour) });
        }
      });

      xLabels(s, rows.map(function (d) { return d.label; }), x, H, n);
    });
  }

  /* What the fund did with the money actually in it.

     The cash reserve is excluded from both sides. It is not the fund, it earns
     a different return, and leaving it in drags the figure toward zero while
     it sits waiting, which tells you about the schedule rather than about the
     fund. The line is dollars, because dollars are what compounds. The
     percentage rides along at the points worth naming.

     A second axis was the obvious way to show both and the wrong one: the
     amount invested grows every month, so a percentage axis fixed to today's
     cost basis would misread every earlier point on the chart. */
  function drawValueChart(host, rows, label) {
    var n = rows.length;
    if (!n) { CK.clear(host); return; }

    var cost = rows.map(function (d) { return d.shares * d.avgCost; });
    var pl   = rows.map(function (d, i) { return d.etfValue - cost[i]; });

    var top = Math.max.apply(null, pl.concat([0]));
    var bot = Math.min.apply(null, pl.concat([0]));
    var hi = top, lo = bot;
    var pad = (hi - lo) * 0.16 || 1;
    hi += pad * (n < 3 ? 2.2 : 1); lo -= pad;   // headroom for the callouts

    CK.fit(host, 880, function (W, narrow) {
      var H = narrow ? 330 : 360, L = narrow ? 52 : 74, R = narrow ? 14 : 20, T = 34, B = 48;
      var x = function (i) { return n < 2 ? (L + W - R) / 2 : L + (W - L - R) * (i / (n - 1)); };
      var y = function (v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); };
      var s = CK.svg(host, W, H, "Value of the shares less what they cost, month by month"), z = y(0);

      var tk = E.ticks(lo, hi, 4);
      tk.values.forEach(function (gv) {
        var gy = y(gv);
        if (gv !== 0) s.appendChild(el("line", { x1: L, y1: gy, x2: W - R, y2: gy, stroke: K.ink, "stroke-opacity": ".07" }));
        CK.text(s, L - (narrow ? 7 : 10), gy + 4, usd(gv, tk.step < 1 ? 2 : 0), { "text-anchor": "end" });
      });

      /* The wash between the line and break even, strongest where the line is
         furthest from it and fading out at the break-even line itself. */
      var pts = pl.map(function (v, i) { return [x(i), y(v)]; });
      var yTop = y(top), yBot = y(bot);
      if (yBot - yTop > 0.5) {
        var zo = (z - yTop) / (yBot - yTop);
        var fill = CK.wash(s, K.sky, yTop, yBot,
          [[0, top > 0 ? 0.30 : 0.02], [zo, 0.02], [1, bot < 0 ? 0.30 : 0.02]]);
        s.appendChild(el("path", { d: pathFrom(pts) + " L" + x(n - 1) + "," + z + " L" + x(0) + "," + z + " Z",
          fill: fill }));
      }
      s.appendChild(el("line", { x1: L, y1: z, x2: W - R, y2: z, stroke: K.ink,
        "stroke-opacity": ".5", "stroke-width": "1.4" }));
      if (n > 1) {
        s.appendChild(el("path", { d: pathFrom(pts), fill: "none", stroke: K.sky,
          "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" }));
      }
      function argmin(a) { var b = 0; for (var i = 1; i < a.length; i++) if (a[i] < a[b]) b = i; return b; }
      function argmax(a) { var b = 0; for (var i = 1; i < a.length; i++) if (a[i] > a[b]) b = i; return b; }
      var marks = [{ i: n - 1, below: pl[n - 1] < 0 }], lowI = argmin(pl), highI = argmax(pl);
      if (pl[lowI] < 0 && lowI !== n - 1) marks.push({ i: lowI, below: true });
      if (pl[highI] > 0 && highI !== n - 1) marks.push({ i: highI, below: false });

      /* The newest month is labelled first and always is. Each label goes on
         its own side of the line (under a loss, over a gain) unless the line
         itself runs through that place and the other side is clear. The best
         and the worst month are left as a dot when both sides are taken: a
         label printed over another one tells nobody anything. */
      var taken = [];
      function clash(b) { return taken.some(function (p) { return CK.overlap(b, p); }); }
      marks.forEach(function (m, k) {
        var i = m.i, cx = x(i), cy = y(pl[i]);
        /* The site's gain and loss colours. This used the Baseline and Crash
           tier colours, which mean something else on the price chart above. */
        var sc  = E.signClass(pl[i], 2);
        var col = sc === "pos" ? K.gain : sc === "neg" ? K.loss : K.grey;
        s.appendChild(el("circle", { cx: cx, cy: cy, r: "4.5", fill: col, stroke: K.card, "stroke-width": "1.5" }));
        var anchor = n === 1 ? "middle" : (i === 0 ? "start" : (i === n - 1 ? "end" : "middle"));

        /* Two lines of label, clear of the marker in both directions. On a
           phone the fund's name is left off: the heading over the chart has
           it, and the full line is wider than the plot. */
        function put(below) {
          var ty = below ? cy + 26 : cy - 34;
          var t1 = CK.text(s, cx, ty, E.signedUsd(pl[i], 2),
            { "text-anchor": anchor, "font-size": "15", "font-weight": "700", fill: col });
          var t2 = CK.text(s, cx, ty + 16,
            (cost[i] > 0 ? E.signedPct(pl[i] / cost[i]) : "\u2014") + " on money invested" +
              (narrow ? "" : " in " + (label || "the funds")),
            { "text-anchor": anchor, "font-size": "12.5", fill: col });
          CK.keepIn([t1, t2], narrow ? L + 2 : 4, W - 4);
          var b = CK.bounds([t1, t2]);
          // it may hang under the plot, as far as the dates along the foot
          var bad = !b ? 0 : (clash(b) ? 4 : 0) + (b.y < 2 || b.y + b.height > H - 29 ? 4 : 0) +
                             (CK.crosses(b, [pts]) ? 1 : 0);
          return { t: [t1, t2], b: b, bad: bad };
        }
        function drop(c) { c.t.forEach(function (t) { s.removeChild(t); }); }
        var pick = put(m.below);
        if (pick.bad) {
          var other = put(!m.below);
          if (other.bad < pick.bad) { drop(pick); pick = other; } else { drop(other); }
        }
        if (pick.bad >= 4 && k > 0) { drop(pick); return; }   // the dot stays, unlabelled
        if (pick.b) taken.push(pick.b);
        CK.plate(s, pick.t, 2);
      });

      // after the line and its callouts, and placed clear of both
      CK.caption(s, "break even", z, L, W - R, [pts], taken, { fill: "#6B6358" });

      xLabels(s, rows.map(function (d) { return d.label; }), x, H, n);
    });
  }

  /* Both returns on one axis.

     The dollar gain behind these two is nearly the same figure. What differs
     is what it is divided by: the money actually spent on shares, or every
     dollar contributed including the cash still waiting. Early on the ladder
     leaves most of the money in cash, so the second line sits close to flat
     while the first swings, and they converge as the reserve gets spent.

     Both series are percentages, so they share one axis. A dual axis here
     would mislead, because the two denominators grow at different rates.

     Sky blue is the money in the fund, as on the charts above it, and orange is
     the measure it is set against. */
  var RET_INVESTED = K.sky, RET_TOTAL = K.orange;

  function drawReturnChart(host, rows) {
    var n = rows.length;
    if (!host) return;
    if (!n) { CK.clear(host); return; }

    var inv = [], tot = [];
    rows.forEach(function (d) {
      var cost = d.shares * d.avgCost;
      inv.push(cost > 0 ? (d.etfValue - cost) / cost : 0);
      tot.push(d.moneyIn > 0 ? (d.portfolio - d.moneyIn) / d.moneyIn : 0);
    });

    var all = inv.concat(tot).concat([0]);
    var hi = Math.max.apply(null, all), lo = Math.min.apply(null, all);
    var pad = (hi - lo) * 0.18 || 0.02;
    hi += pad; lo -= pad;

    CK.fit(host, 880, function (W, narrow) {
      var H = narrow ? 320 : 360, L = narrow ? 44 : 62, R = narrow ? 108 : 150, T = 26, B = 48;
      var x = function (i) { return n < 2 ? (L + W - R) / 2 : L + (W - L - R) * (i / (n - 1)); };
      var y = function (v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); };
      var s = CK.svg(host, W, H, "Return on money invested and return on money in, month by month");

      var tk = E.ticks(lo, hi, 4);
      tk.values.forEach(function (gv) {
        var gy = y(gv);
        if (gv !== 0) s.appendChild(el("line", { x1: L, y1: gy, x2: W - R, y2: gy,
          stroke: K.ink, "stroke-opacity": ".07" }));
        CK.text(s, L - (narrow ? 7 : 10), gy + 4, pct(gv, tk.step < 0.01 ? 1 : 0), { "text-anchor": "end" });
      });

      var z = y(0);
      s.appendChild(el("line", { x1: L, y1: z, x2: W - R, y2: z,
        stroke: K.ink, "stroke-opacity": ".5", "stroke-width": "1.4" }));
      var ends = [], drawn = [];
      [[tot, RET_TOTAL, "on money in"], [inv, RET_INVESTED, "on money invested"]]
        .forEach(function (line) {
          var vals = line[0], col = line[1];
          var pts = vals.map(function (v, i) { return [x(i), y(v)]; });
          drawn.push(pts);
          if (n > 1) {
            s.appendChild(el("path", { d: pathFrom(pts), fill: "none", stroke: col,
              "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round" }));
          }
          var cx = pts[n - 1][0], cy = pts[n - 1][1];
          s.appendChild(el("circle", { cx: cx, cy: cy, r: "4.5", fill: col,
            stroke: K.card, "stroke-width": "1.5" }));
          ends.push({ y: cy + 3, h: 36, colour: CK.txt(col), name: line[2],
                      text: E.signedPct(vals[n - 1]) });
        });
      CK.caption(s, "break even", z, L, W - R, drawn, null, { fill: "#6B6358" });

      /* Two months of similar returns put the end labels on top of each other.
         Both are placed only after both positions are known, and moved apart
         until the pair clears. */
      CK.spread(ends, T, H - B + 8, 2);

      ends.forEach(function (e) {
        CK.text(s, W - R + (narrow ? 9 : 12), e.y - 4, e.text,
          { "font-size": narrow ? "15" : "16", "font-weight": "700", fill: e.colour });
        CK.text(s, W - R + (narrow ? 9 : 12), e.y + 12, e.name,
          { "font-size": narrow ? "11.5" : "12", fill: e.colour });
      });

      xLabels(s, rows.map(function (d) { return d.label; }), x, H, n);
    });
  }

  /* How far under its record high the fund was at each buy. The three bands
     are the tiers, in the colours the price chart gives them. */
  function drawDrawdownChart(host, months, dds) {
    var n = months.length;
    var floor = Math.min(-0.70, Math.min.apply(null, dds.concat([0])) - 0.05);

    CK.fit(host, 880, function (W, narrow) {
      var H = narrow ? 270 : 300, L = narrow ? 42 : 52, R = narrow ? 12 : 18, T = 18, B = 44;
      var x = function (i) { return n < 2 ? (L + W - R) / 2 : L + (W - L - R) * (i / (n - 1)); };
      var y = function (v) { return T + (H - T - B) * (v / floor); };
      var s = CK.svg(host, W, H, "Drawdown from the record high at each buy, against the three tiers");
      [[-0.20, -0.40, K.h1, ".13"], [-0.40, -0.60, K.h2, ".16"], [-0.60, floor, K.h3, ".19"]]
        .forEach(function (b) {
          var y1 = y(b[0]), y2 = y(b[1]);
          s.appendChild(el("rect", { x: L, y: y1, width: W - L - R, height: Math.max(0, y2 - y1), fill: b[2], "fill-opacity": b[3] }));
        });
      [[0, K.ink], [-0.20, K.h1], [-0.40, K.h2], [-0.60, K.h3]].forEach(function (v) {
        var gy = y(v[0]);
        s.appendChild(el("line", { x1: L, y1: gy, x2: W - R, y2: gy, stroke: v[1],
          "stroke-opacity": v[0] === 0 ? ".25" : ".75", "stroke-dasharray": v[0] === 0 ? "" : "4 4" }));
        CK.text(s, L - (narrow ? 7 : 10), gy + 4, (v[0] * 100) + "%", { "text-anchor": "end" });
      });
      var pts = dds.map(function (v, i) { return [x(i), y(v)]; });
      if (n > 1) {
        s.appendChild(el("path", { d: pathFrom(pts), fill: "none", stroke: K.sky, "stroke-width": "2.6", "stroke-linecap": "round", "stroke-linejoin": "round" }));
      } else if (n === 1) {
        s.appendChild(el("circle", { cx: x(0), cy: y(dds[0]), r: "6", fill: K.sky }));
      }
      xLabels(s, months, x, H, n);
    });
  }

  /* ---------- render one sleeve ----------

     The page holds one set of ids and re-renders them when the tab changes,
     rather than carrying two of everything. renderToken exists because the
     live price arrives from the network: without it a slow reply for the tab
     you just left would land on the tab you just opened. */
  var renderToken = 0;

  /* The headline profit line, carrying both returns the way the home page
     does. The profit figure above it includes the interest the cash reserve
     has earned and is measured against every dollar put in, while the cards
     and charts further down measure the shares alone against the money spent
     on them. Without both on the same line the page shows two profits for one
     fund and says nothing about why. Percentages are rounded once and the sign
     taken from the rounded figure, so nothing prints as minus zero. */
  /* Profit to the cent, built from its parts: the gain on the shares, the
     interest on the cash and the dividends, each rounded to the cent and then added. Rounded
     to whole dollars, a $26.43 gain and $6.47 of interest showed as $26 and $6
     beside a total of $33, which a reader adding them up would not get. */
  function cents(v) { return Math.round((v || 0) * 100) / 100; }
  function plShown(etfValue, cost, interest, divs) { return cents(etfValue - cost) + cents(interest) + cents(divs); }

  /* What the note under the log promises: the fund-fee estimate and the
     interest, for whichever fund or funds are on screen. */
  function paintCosts(mgmt, interest, divs) {
    var el = $("srcnote-figs");
    if (!el) return;
    el.textContent = "So far: fund management fees, already inside the prices above, have cost an estimated " +
      usd(mgmt || 0, 2) + ", interest on the cash has added " + usd(interest || 0, 2) +
      ", and dividends have added " + usd(divs || 0, 2) + " after the US tax.";
  }

  /* "including $12.97 interest and $0.86 in dividends", or whichever there is. */
  function extras(interest, divs) {
    var l = [];
    if (cents(interest) > 0) l.push(usd(interest, 2) + " interest");
    if (cents(divs) > 0) l.push(usd(divs, 2) + " in dividends");
    return l.length ? ", including " + l.join(" and ") : "";
  }

  /* "$8,000 put in, less $2,739 taken out", or nothing when none was. */
  function inLine(moneyIn, out) {
    return out > 0.005 ? usd(moneyIn + out) + " put in, less " + usd(out) + " taken out" : "";
  }

  function plLine(moneyIn, pl, interest, etfValue, cost, divs) {
    var first = E.signedPct(moneyIn ? pl / moneyIn : 0) + " on money in";
    first += extras(interest, divs);
    if (!(cost > 0)) return first;
    return first + " \u00b7 " + E.signedPct((etfValue - cost) / cost) + " on money invested";
  }

  function paintTier(row) {
    var pill = $("tier");
    if (!pill) return;
    if (row.tier && row.tier.every) {
      pill.textContent = "Every month \u00b7 all of its cash";
      pill.className = "tierpill t0";
      return;
    }
    if (row.highKnown) {
      pill.textContent = row.tier.label + " \u00b7 spend " + pct(row.deployPct || row.tier.pct, 0) +
        (row.live ? " \u00b7 live" : "");
      pill.className = "tierpill t" + row.tier.n;
    } else {
      pill.textContent = "Tier unknown until the record high loads";
      pill.className = "tierpill";
    }
  }

  /* Tier tally: how many months the ladder has spent on each rung.

     The ladder comes from the engine rather than being written out again here,
     so a change to the rules cannot leave this table describing the old ones.
     Rows with no record high are skipped: without one the engine reads no
     drawdown at all, which would file every month under Baseline and make the
     ladder look untested when it is only unmeasured. */
  function paintTally(history, what) {
    var body = $("tally-rows");
    if (!body) return;
    var head = $("tally-h");
    if (head) head.textContent = "Months at each tier" + (what ? " \u00b7 " + what : "");

    var known = history.filter(function (d) { return d.highKnown && !d.tier.every; });   // SCHD, GLDM and DBMF have no tiers
    var count = {}, worst = {};
    known.forEach(function (d) {
      var k = d.tier.label;
      count[k] = (count[k] || 0) + 1;
      if (worst[k] === undefined || d.drawdown < worst[k]) worst[k] = d.drawdown;
    });

    var ladder = (E.TIERS || []).slice().reverse();   // Baseline first, Crash last
    body.innerHTML = ladder.map(function (t) {
      var n = count[t.label] || 0;
      return "<tr>" +
        '<td><span class="sig s' + t.n + '">' + t.label + "</span></td>" +
        '<td' + (n ? "" : ' class="none"') + ">" + n + "</td>" +
        "<td>" + pct(t.pct, 0) + "</td>" +
        '<td' + (n ? "" : ' class="none"') + ">" +
          (n ? ddPct(worst[t.label]) : "\u2014") + "</td>" +
        "</tr>";
    }).join("");

    var wrap = $("tally-wrap");
    if (wrap) wrap.classList.toggle("hidden", known.length === 0);
  }

  /* ---------- the dividends ----------

     One line per payment, newest first: what the shares held were paid, what
     the US kept, what went into the cash and which buy counted it. */
  function divNote(d) {
    return d.dividends > 0 ? '<br><span class="sub-note">' + usd(d.dividends, 2) + " of it dividends</span>" : "";
  }
  function day(iso) {
    var p = String(iso).split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
  }
  function paintDivs(runs) {
    var box = $("divs"), body = $("div-rows");
    if (!box || !body) return;
    var list = [];
    runs.forEach(function (r) {
      (r.hist.payments || []).forEach(function (p) { list.push({ sym: r.sym, p: p }); });
    });
    box.classList.toggle("hidden", !list.length);
    if (!list.length) return;
    list.sort(function (a, b) { return a.p.paid === b.p.paid ? (a.sym < b.sym ? -1 : 1) : a.p.paid < b.p.paid ? 1 : -1; });

    var gross = 0, tax = 0, net = 0, wait = 0;
    body.innerHTML = list.map(function (x) {
      var p = x.p;
      gross += p.gross; tax += p.tax; net += p.net; if (!p.into) wait += p.net;
      return "<tr>" +
        '<td class="mth">' + x.sym + '<br><span class="sub-note">' + day(p.paid) + "</span></td>" +
        "<td>$" + p.per.toFixed(4) + '<br><span class="sub-note">\u00d7 ' + p.shares + " share" + (p.shares === 1 ? "" : "s") + "</span></td>" +
        "<td>" + usd(p.gross, 2) + "</td>" +
        "<td>" + (p.tax > 0 ? "\u2212" : "") + usd(p.tax, 2) + "</td>" +
        "<td>" + usd(p.net, 2) + "</td>" +
        "<td>" + (p.into ? E.monthLabel(p.into) + " buy" : "next buy") + "</td></tr>";
    }).join("");
    $("div-total").innerHTML = "<tr><td>Total</td><td></td><td>" + usd(gross, 2) + "</td><td>" + (cents(tax) > 0 ? "\u2212" : "") + usd(tax, 2) +
      "</td><td>" + usd(net, 2) + "</td><td></td></tr>";

    var who = runs.length > 1 ? "The funds have" : runs[0].sym + " has";
    $("div-line").textContent = who + " paid " + usd(gross, 2) + " so far. The US took " + usd(tax, 2) + " in tax, which left " + usd(net, 2) + " to reinvest. " + (cents(wait) > 0
        ? (cents(net - wait) > 0 ? usd(net - wait, 2) + " of that has gone towards a monthly buy and " + usd(wait, 2) + " is waiting for the next one." : "It's waiting for the next buy.")
        : "It has all gone towards a monthly buy.");
  }

  /* ---------- in Australian dollars ----------

     What went in, each month's money at the rate on the day of its buy, beside
     what the holding is worth at today's rate. The difference is split in two:
     what the funds, the interest and the dividends made, at today's rate, and
     the rest, which is the exchange rate. Whole dollars, and the parts are
     taken from the rounded figures so they add up as printed.

     parts: [{ rows, each, v }], a fund each: its log, its monthly amount and
     its value today. A month with no date uses the rate on the 1st, as its
     dividends do, so both funds get the same rate. Hidden until every rate is
     there. */
  // a month's money, less any cash taken out after its buy, at the same day's rate
  function netIn(r, each) { return (isFinite(r.contribution) ? Number(r.contribution) : each) - (isFinite(r.out) ? Number(r.out) : 0); }
  function audSum(parts, fx) {
    var put = 0, usdIn = 0, worth = 0, ok = true;
    parts.forEach(function (p) {
      p.rows.forEach(function (r) {
        var usd = netIn(r, p.each);
        var rate = fx.on(r.date || r.month + "-01");
        if (!(rate > 0)) { ok = false; return; }
        put += usd / rate; usdIn += usd;
      });
      worth += p.v.portfolio;
      if (Math.abs(p.v.moneyIn - p.rows.reduce(function (t, r) { return t + netIn(r, p.each); }, 0)) > 0.005) ok = false;
    });
    if (!ok || !(put > 0)) return null;
    var a = Math.round(put), b = Math.round(worth / fx.now), funds = Math.round((worth - usdIn) / fx.now);
    return { put: a, worth: b, diff: b - a, funds: funds, rate: b - a - funds, now: fx.now };
  }
  function audHide() { var box = $("aud"); if (box) box.classList.add("hidden"); }
  function paintAud(parts, token) {
    var box = $("aud");
    if (!box) return;
    audHide();
    if (!window.TTF_LIVE || !window.TTF_LIVE.aud) return;
    window.TTF_LIVE.aud().then(function (fx) {
      if (!fx || token !== renderToken) return;            // no rate, or a later tab click wins
      var s = audSum(parts, fx);
      if (!s) return;
      var A = function (n) { return "A$" + Math.abs(n).toLocaleString("en-US"); };
      var S = function (n) { return (n > 0 ? "+" : n < 0 ? "\u2212" : "") + A(n); };
      $("aud-in").textContent = A(s.put);
      $("aud-now").textContent = A(s.worth);
      $("aud-pl").textContent = S(s.diff);
      $("aud-pl").className = s.diff > 0 ? "pos" : s.diff < 0 ? "neg" : "";
      $("aud-note").textContent = "Each month's money is at the exchange rate on the day of the buy" + (parts.some(function (p) { return p.rows.some(function (r) { return !r.date; }); }) ? " (August and September 2026 are at the rate on the 1st)" : "") + ", and today's value is at US$" + fx.now.toFixed(4) +
        " to the Australian dollar. " + (parts.some(function (p) { return p.rows.some(function (r) { return r.out > 0; }); }) ? "The cash I took out comes off at the rate on the day of that month's buy. " : "") + (parts.length > 1 ? "The funds are " : "The fund is ") + (s.funds < 0 ? "down " : "up ") + A(s.funds) +
        ", with the interest and dividends counted, and the exchange rate has " + (s.rate < 0 ? "taken off " : "added ") + A(s.rate) + ". Conversion fees are left out.";
      box.classList.remove("hidden");
    });
  }

  /* "From high" and "Tier", for one buy. A fund with no tiers has neither. */
  function tierCells(d) {
    if (d.tier.every) return "<td>\u2014</td><td>Every month</td>";
    return "<td>" + (d.highKnown ? ddPct(d.drawdown) : "\u2014") + "</td>" +
      (d.highKnown ? '<td><span class="sig s' + d.tier.n + '">' + d.tier.label + "</span></td>" : "<td>\u2014</td>");
  }
  function names(list) { return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1]; }

  /* The drawdown and tier columns depend on the record high, which arrives
     from the network after the first paint. The table is rebuilt rather than
     patched in place so both layers go through the same code. */
  function outNote(d) {
    return d.takenOut > 0 ? '<br><span class="sub-note">after ' + usd(d.takenOut) + " taken out</span>" : "";
  }
  /* What is left, in words. With cash taken out it is said, or the sum wouldn't add up. */
  function leftOver(reserve, out) {
    return (out > 0 ? "I took " + usd(out) + " of the rest out later that month, and " : "") + usd(reserve) + " goes into next month.";
  }
  function logRows(history) {
    var html = "";
    for (var k = history.length - 1; k >= 0; k--) {
      var d = history[k];
      html += "<tr>" +
        '<td class="mth">' + d.label +
          (d.note ? '<br><span style="font-family:var(--body);font-size:12.5px;color:var(--muted)">' + d.note + "</span>" : "") + "</td>" +
        // the price the buy was sized on, and what was paid when the fill differed
        "<td>" + usd(d.price, 2) +
          (Math.abs(d.fill - d.price) >= 0.005 ? '<br><span class="sub-note">paid ' + usd(d.fill, 2) + "</span>" : "") + "</td>" +
        tierCells(d) +
        "<td>" + pct(d.deployPct, 0) + "</td>" +
        "<td>" + usd(d.available) + divNote(d) + "</td>" +
        "<td>" + usd(d.spent) + "</td>" +
        "<td>" + d.bought + (d.deviated ? '<span class="dev" title="The rules said ' + d.ruleBought + '">\u2260</span>' : "") + "</td>" +
        "<td>" + d.shares + "</td>" +
        "<td>" + usd(d.avgCost, 2) + "</td>" +
        "<td>" + usd(d.reserve) + outNote(d) + "</td>" +
        "<td>" + usd(d.portfolio) + "</td>" +
        "<td>" + usd(d.moneyIn) + "</td>" +
        '<td class="' + E.signClass(d.ret, 1, true) + '">' + E.signedPct(d.ret) + "</td>" +
        "</tr>";
    }
    return html;
  }

  /* The latest buy, in plain language. The drawdown in it is only printed
     once the record high is known: before that the engine measures against
     the highest logged price, which reads too shallow, so the line leaves
     the reason out and is painted again when withHighs() comes back. */
  function paintLatest(last, sym) {
    var deviationNote = last.deviated
      ? " <b>The rules said " + last.ruleBought + " share" + (last.ruleBought === 1 ? "" : "s") +
        "; I bought " + last.bought + ".</b>" + (last.note ? " " + last.note + "." : "")
      : "";
    if (last.tier.every) {
      $("r-line").innerHTML = (last.bought > 0
        ? "Bought <b>" + last.bought + " share" + (last.bought === 1 ? "" : "s") + "</b> at " + usd(last.fill, 2) + ", spending <b>" + usd(last.spent) + "</b> of the " + usd(last.available) + " available. " + usd(last.reserve) + " was left over and goes into next month."
        : "No shares bought this month. " + usd(last.available) + " wasn't enough for a whole share at " + usd(last.price, 2) + ", so it all goes into next month.") + deviationNote;
      return;
    }
    var why = last.highKnown ? ", because " + sym + " was " + ddPct(last.drawdown) + " below its high" : "";
    $("r-line").innerHTML = last.bought > 0
      ? "Bought <b>" + last.bought + " share" + (last.bought === 1 ? "" : "s") + "</b> at " + usd(last.fill, 2) +
        ", spending <b>" + usd(last.spent) + "</b>, " + pct(last.deployPct, 0) + " of the " + usd(last.available) +
        " available" + why + ". " + leftOver(last.reserve, last.takenOut) + deviationNote
      : "No shares bought this month. " + usd(last.available) + " was available and the rules said to spend " +
        pct(last.deployPct, 0) + ", which wasn't enough for a whole share at " + usd(last.price, 2) + ". It all goes into next month." + deviationNote;
  }

  function renderSleeve(sleeve) {
    document.getElementById("data").setAttribute("data-sym", sleeve.sym);
    var grid = $("r-grid"); if (grid) grid.classList.remove("hidden");
    var pill0 = $("tier"); if (pill0) pill0.classList.remove("hidden");
    // cleared rather than left carrying the combined view's wording; the live
    // block below rewrites it, and an empty line beats a wrong one if it cannot
    var stamp0 = document.getElementById("p-live");
    if (stamp0) stamp0.textContent = "";
    /* ---------- render ---------- */
    var history = E.run(sleeve.rows || [], sleeve);
    hide("loading");
    audHide();

    if (!history.length) {
      var wait = $("empty-line");
      if (wait) wait.textContent = sleeve.EVERY ? "The first buy of " + sleeve.sym + " goes up in January 2027." : "The first row goes up in August 2026.";
      ++renderToken;                                 // a slow reply for the tab before must not bring the page back
      show("empty"); hide("data"); return;
    }

    var last = history[history.length - 1];

    // the latest buy, in plain language
    $("r-month").textContent   = last.label;
    $("r-price").textContent   = usd(last.fill, 2);
    $("r-spend").textContent   = usd(last.spent);
    $("r-shares").textContent  = last.bought;
    $("r-reserve").textContent = usd(last.reserve);
    paintLatest(last, sleeve.sym);

    $("asof").textContent = last.label;

    paintTier(last);

    // today's standing: the last buy, and any dividend paid since
    var now = E.standing(history);
    $("s-value").firstChild.nodeValue = usd(now.portfolio);
    $("s-in").firstChild.nodeValue    = usd(last.moneyIn);
    $("s-in-sub").textContent         = inLine(last.moneyIn, last.takenOutTotal) || "contributions to date";
    var plEl = $("s-pl");
    var shownL = plShown(last.etfValue, last.shares * last.avgCost, last.interestTotal, now.dividendTotal);
    plEl.firstChild.nodeValue = E.signedUsd(shownL, 2);
    plEl.className = E.signClass(shownL, 2);
    paintCosts(last.mgmtTotal, last.interestTotal, now.dividendTotal);
    $("s-pl-sub").textContent = plLine(last.moneyIn, now.pl, last.interestTotal,
                                       last.etfValue, last.shares * last.avgCost, now.dividendTotal);
    var ladder = !sleeve.EVERY;                      // SCHD, GLDM and DBMF have no tiers, so no fall to measure
    $("s-dd").firstChild.nodeValue    = ladder && last.highKnown ? ddPct(last.drawdown) : "\u2014";
    $("s-dd-sub").textContent         = !ladder ? "not used for this fund" : last.highKnown
      ? "record high " + usd(last.high, 2)
      : "waiting on the record high from Yahoo Finance";
    $("s-sh").firstChild.nodeValue    = last.shares.toLocaleString("en-US");
    $("s-avg").firstChild.nodeValue   = usd(last.avgCost, 2);
    $("s-cash").firstChild.nodeValue  = usd(now.reserve);
    if (!ladder) $("s-cash-sub").textContent = "left over for next month";
    $("s-alloc").firstChild.nodeValue = Math.round(now.pctEtf * 100) + "% / " + Math.round(now.pctCash * 100) + "%";
    var allocSub = $("s-alloc-sub");
    if (allocSub) allocSub.textContent = "fund / cash \u00b7 never sold to rebalance";

    hide("block-return");
    CK.clear($("chart3"));

    var lgPrice = $("lg-price");
    if (lgPrice) lgPrice.textContent = sleeve.sym + " price";
    var hValue = $("h-value");
    if (hValue) hValue.textContent = "What " + sleeve.sym + " has done with the money in it";

    var months = history.map(function (d) { return d.label; });

    /* Both of these draw the record high. Without one the step would sit on
       the price line and the drawdown would be a flat zero, which reads as a
       fund that has never been down rather than as a figure the page does not
       have yet. */
    if (ladder && last.highKnown) {
      show("block-price"); show("block-drawdown");
      drawPriceChart($("chart0"), history);
      drawDrawdownChart($("chart2"), months, history.map(function (d) { return -Math.abs(d.drawdown); }));
    } else {
      hide("block-price"); hide("block-drawdown");
      CK.clear($("chart0")); CK.clear($("chart2"));
    }
    drawValueChart($("chart1"), history, sleeve.sym);

    $("rows").innerHTML = logRows(history);
    paintDivs([{ sym: sleeve.sym, hist: history }]);
    paintTally(history, sleeve.sym);

    show("data");

    // ---- upgrade the valuation to a live market price if available ----
    if (window.TTF_LIVE) {
      var token = ++renderToken;
      Promise.all([
        window.TTF_LIVE.quoteFor(sleeve.sym),
        window.TTF_LIVE.withHighs ? window.TTF_LIVE.withHighs(sleeve) : null
      ]).then(function (got) {
        var live = got[0], withH = got[1];
        if (token !== renderToken) return;            // a later tab click wins

        /* Feed down. The high on screen is the last one Yahoo gave, kept in
           this browser, so the drawdown and the tier still stand. Only the
           valuation is stale, and it is the last logged price either way. */
        if (!live) {
          var kept = sleeve.HIGH_WATER_MARK_KEPT;
          var st = document.getElementById("p-live");
          if (st && kept) {
            st.textContent = "Yahoo Finance did not answer. The record high of " +
              usd(kept.ath, 2) + " is the last one it gave, saved in this browser on " +
              new Date(kept.savedAt).toLocaleDateString("en-AU",
                { day: "numeric", month: "short", year: "numeric" }) +
              ". Everything else is the last logged price.";
          }
          return;
        }

        /* Each month measured against the record high as it stood on that buy
           day, from withHighs(). Today's record only reaches today's figures,
           through revalue. If the history could not be fetched, today's record
           stands in for every month, which is what the site did before. */
        var hist = history;
        if (withH && withH.rows) {
          hist = E.run(withH.rows, withH);
        } else if (live.ath > 0) {
          var lifted = {};
          for (var ck in sleeve) lifted[ck] = sleeve[ck];
          lifted.HIGH_WATER_MARK = live.ath;
          hist = E.run(sleeve.rows || [], lifted);
        }

        var r = E.revalue(hist, live.price, live.ath);
        if (!r) return;
        paintAud([{ rows: (withH && withH.rows) || sleeve.rows || [], each: sleeve.CONTRIBUTION, v: r }], token);

        /* The first paint ran without a record high, so the tier pill and the
           drawdown and tier columns were left blank. Now there is one. */
        if (r.highKnown) {
          paintTier(hist[hist.length - 1]);
          paintLatest(hist[hist.length - 1], sleeve.sym);
          $("rows").innerHTML = logRows(hist);
          paintDivs([{ sym: sleeve.sym, hist: hist }]);
          paintTally(hist, sleeve.sym);
        }

        // the chart's last point should agree with the cards above it
        // the last point moves to the live price, so the chart agrees with the cards
        var points = hist.slice();
        var lastRow = {};
        for (var k in points[points.length - 1]) lastRow[k] = points[points.length - 1][k];
        lastRow.etfValue = r.etfValue;
        points[points.length - 1] = lastRow;
        drawValueChart($("chart1"), points, sleeve.sym);
        if (ladder && r.highKnown) {
          show("block-price"); show("block-drawdown");
          drawPriceChart($("chart0"), points);
          drawDrawdownChart($("chart2"), points.map(function (d) { return d.label; }),
            points.map(function (d) { return -Math.abs(d.drawdown); }));
        }

        // only the "what is it worth now" figures move; the log stays as bought
        $("s-value").firstChild.nodeValue = usd(r.portfolio);
        var plEl = $("s-pl");
        var shownR = plShown(r.etfValue, r.shares * r.avgCost, r.interestTotal, r.dividendTotal);
        plEl.firstChild.nodeValue = E.signedUsd(shownR, 2);
        plEl.className = E.signClass(shownR, 2);
        paintCosts(r.mgmtTotal, r.interestTotal, r.dividendTotal);
        $("s-pl-sub").textContent = plLine(r.moneyIn, r.pl, r.interestTotal,
                                           r.etfValue, r.shares * r.avgCost, r.dividendTotal);
        /* The cards here are valued at the live price, so the pill is the tier
           at that price too. Left on the last buy's tier it could sit beside a
           drawdown from a different rung. */
        if (r.highKnown) paintTier({ highKnown: true, tier: r.tier, live: true });
        $("s-dd").firstChild.nodeValue = ladder && r.highKnown ? ddPct(r.drawdown) : "\u2014";
        $("s-dd-sub").textContent = !ladder ? "not used for this fund" : r.highKnown
          ? "record high " + usd(r.high, 2)
          : "waiting on the record high from Yahoo Finance";
        $("s-alloc").firstChild.nodeValue =
          Math.round(r.pctEtf * 100) + "% / " + Math.round(r.pctCash * 100) + "%";

        // prepend a live "Today" row so the table reconciles with the summary above
        var rowsEl = $("rows");
        if (rowsEl && !document.getElementById("today-row")) {
          var tr = document.createElement("tr");
          tr.id = "today-row";
          tr.className = "today";
          tr.innerHTML =
            '<td class="mth">Today<br><span class="sub-note">live price</span></td>' +
            "<td>" + usd(r.price, 2) + "</td>" +
            (ladder ? "<td>" + ddPct(r.drawdown) + "</td>" +
            '<td><span class="sig s' + r.tier.n + '">' + r.tier.label + "</span></td>"
              : "<td>\u2014</td><td>Every month</td>") +
            "<td>" + pct(r.tier.pct, 0) + "</td>" +
            "<td>\u2014</td><td>\u2014</td><td>\u2014</td>" +
            "<td>" + r.shares + "</td>" +
            "<td>" + usd(r.avgCost, 2) + "</td>" +
            "<td>" + usd(r.reserve) + (r.late > 0 ? '<br><span class="sub-note">' + usd(r.late, 2) + " of it a new dividend</span>" : "") + "</td>" +
            "<td>" + usd(r.portfolio) + "</td>" +
            "<td>" + usd(r.moneyIn) + "</td>" +
            '<td class="' + E.signClass(r.ret, 1, true) + '">' + E.signedPct(r.ret) + "</td>";
          rowsEl.insertBefore(tr, rowsEl.firstChild);
        }

        var stamp = document.getElementById("p-live");
        if (stamp) {
          stamp.textContent = "Valued at the live " + sleeve.sym + " price of " + usd(r.price, 2) +
            " from " + live.source +
            (live.asOf ? ", " + window.TTF_LIVE.asOfLabel(live.asOf) + " Sydney time" : "") +
            ". The table below shows the price logged at each buy.";
        }
      });
    }
  }
  /* ---------- the combined view ----------

     Shares, average cost and drawdown belong to one fund, so they are not
     summed here. Money is: two sleeves, two reserves, one total. The value
     chart adds the profit on both, which is why it needs each sleeve's own
     shares and average cost carried into the merged row. */
  /* ---------- the combined view ----------

     Shares, average cost and drawdown belong to one fund, so they are not
     summed. Money is: two sleeves, two reserves, one total.

     Two things this has to get right. The totals are revalued at each fund's
     live price, the same as the single-fund tabs do, or Both sits at the last
     logged prices and quietly disagrees with every other figure on the site.
     And a month that one sleeve has not logged carries that sleeve's previous
     position forward rather than dropping it, which would otherwise wipe a
     whole fund out of any month it happened to skip. */

  function mergeHistories(runs) {
    var labels = {};
    runs.forEach(function (r) {
      r.hist.forEach(function (d) { labels[d.month] = d.label; });
    });
    var keys = Object.keys(labels).sort();
    var at = runs.map(function () { return -1; });

    return keys.map(function (k) {
      var m = { month: k, label: labels[k], etfValue: 0, reserve: 0,
                portfolio: 0, moneyIn: 0, cost: 0 };
      runs.forEach(function (r, i) {
        while (at[i] + 1 < r.hist.length && r.hist[at[i] + 1].month <= k) at[i]++;
        if (at[i] < 0) return;                  // this sleeve had not started yet
        var d = r.hist[at[i]];
        m.etfValue  += d.etfValue;
        m.reserve   += d.reserve;
        m.portfolio += d.portfolio;
        m.moneyIn   += d.moneyIn;
        m.cost      += d.shares * d.avgCost;
      });
      m.shares = 1; m.avgCost = m.cost;         // so shares * avgCost is the cost basis
      return m;
    });
  }

  function paintBoth(runs) {
    var merged = mergeHistories(runs);

    /* The fund tabs move their chart's last point to today's price so it
       agrees with the figures at the top of the page. This tab used to stop
       at the last buy, so its headline was valued today while both charts
       under it were valued at the October fills, and the two "on money
       invested" figures disagreed. Same fix here: once live prices are in,
       the last point carries them. Money in, cost and reserve do not move with
       the market, so only the two values change. */
    if (merged.length) {
      var lastM = {}, src = merged[merged.length - 1];
      for (var key in src) lastM[key] = src[key];
      lastM.etfValue = 0; lastM.portfolio = 0;
      runs.forEach(function (r) {
        var v = r.live || E.standing(r.hist);
        lastM.etfValue  += v.etfValue;
        lastM.portfolio += v.portfolio;
      });
      merged[merged.length - 1] = lastM;
    }
    var value = 0, moneyIn = 0, out = 0, reserve = 0, etfValue = 0, interest = 0, divs = 0, cost = 0;

    runs.forEach(function (r) {
      var v = r.live || E.standing(r.hist);
      value    += v.portfolio;
      moneyIn  += v.moneyIn;
      out      += v.takenOutTotal || 0;
      reserve  += v.reserve;
      etfValue += v.etfValue;
      interest += v.interestTotal || 0;
      divs     += v.dividendTotal || 0;
      cost     += (v.shares || 0) * (v.avgCost || 0);
    });

    var pl = value - moneyIn;
    var etfShare = value > 0 ? etfValue / value : 0;

    $("s-value").firstChild.nodeValue = usd(value);
    $("s-value-sub").textContent = runs.length === 1
      ? "one fund logged so far" : "across " + runs.length + " funds";
    $("s-in").firstChild.nodeValue = usd(moneyIn);
    $("s-in-sub").textContent = inLine(moneyIn, out) || usd(runs.reduce(function (a, r) {
      return a + r.sl.CONTRIBUTION; }, 0)) + " a month, " + names(runs.map(function (r) {
      return r.sl.sym; }));

    var plEl = $("s-pl");
    var mgmt = 0;
    runs.forEach(function (r) { var v = r.live || r.hist[r.hist.length - 1]; mgmt += v.mgmtTotal || 0; });
    var shownB = plShown(etfValue, cost, interest, divs);
    plEl.firstChild.nodeValue = E.signedUsd(shownB, 2);
    plEl.className = E.signClass(shownB, 2);
    paintCosts(mgmt, interest, divs);
    paintDivs(runs.map(function (r) { return { sym: r.sl.sym, hist: r.hist }; }));
    $("s-pl-sub").textContent = plLine(moneyIn, pl, interest, etfValue, cost, divs);

    $("s-cash").firstChild.nodeValue = usd(reserve);
    $("s-cash-sub").textContent = "mostly in SGOV";
    $("s-alloc").firstChild.nodeValue =
      Math.round(etfShare * 100) + "% / " + Math.round((1 - etfShare) * 100) + "%";
    $("s-alloc-sub").textContent = "funds / cash";

    ["dd", "sh", "avg"].forEach(function (k) {
      var e = $("s-" + k);
      if (e && e.firstChild) e.firstChild.nodeValue = "\u2014";
      var sub = $("s-" + k + "-sub");
      if (sub) sub.textContent = "per fund, use the tabs";
      if (e) e.className = "";
    });

    var hValue = $("h-value");
    if (hValue) hValue.textContent = "What the funds have done with the money in them";
    drawValueChart($("chart1"), merged, "all the funds");

    /* Only on Both. Per fund the cash reserve is one of two, so dividing that
       fund's gain by its own share of the money in answers a question nobody
       asked. Across the whole position it is the return. */
    show("block-return");
    drawReturnChart($("chart3"), merged);

    /* A price line and a drawdown line belong to one fund. Two funds at two
       prices against two record highs cannot share either axis, so both blocks
       come off the page here rather than standing empty above their captions. */
    hide("block-price");
    hide("block-drawdown");
    ["chart0", "chart2"].forEach(function (id) { CK.clear($(id)); });
  }

  /* The receipt is one fund's buy. Under Both it becomes a sentence per fund,
     and the four-figure grid is hidden: a price paid and a share count belong
     to a single ticker and cannot be added together. The tier pill goes too,
     for the same reason. */
  function receiptBoth(runs) {
    var latest = "", label = "";
    runs.forEach(function (r) {
      var d = r.hist[r.hist.length - 1];
      if (d.month > latest) { latest = d.month; label = d.label; }
    });

    var bought = [], spent = 0, reserve = 0, available = 0, out = 0, notes = [];
    runs.forEach(function (r) {
      var d = r.hist[r.hist.length - 1];
      spent += d.spent; reserve += d.reserve; available += d.available; out += d.takenOut;
      bought.push(d.bought > 0
        ? "<b>" + d.bought + " " + r.sl.sym + "</b> at " + usd(d.fill, 2)
        : "<b>no " + r.sl.sym + "</b>");
      if (d.month !== latest) {
        notes.push(r.sl.sym + " has not been logged since " + d.label + ".");
      }
      if (d.deviated) {
        notes.push("The rules said " + d.ruleBought + " " + r.sl.sym + " share" +
          (d.ruleBought === 1 ? "" : "s") + "; I bought " + d.bought + ".");
      }
    });

    $("r-month").textContent = label;
    $("r-line").innerHTML =
      "Bought " + names(bought) + ", spending <b>" + usd(spent) + "</b> of the " +
      usd(available) + " available across the funds. " + leftOver(reserve, out) +
      (notes.length ? " <b>" + notes.join(" ") + "</b>" : "");

    var grid = $("r-grid"); if (grid) grid.classList.add("hidden");
    var pill = $("tier");   if (pill) pill.classList.add("hidden");
    $("asof").textContent = label;
  }

  function stampBoth(runs, isLive) {
    var stamp = document.getElementById("p-live");
    if (!stamp) return;
    if (!isLive) {
      stamp.textContent = "Every fund at its last logged price.";
      return;
    }
    var asOf = null;
    runs.forEach(function (r) { if (!asOf && r.asOf) asOf = r.asOf; });
    stamp.textContent = "Every fund at its live price" +
      (asOf && window.TTF_LIVE.asOfLabel
        ? ", " + window.TTF_LIVE.asOfLabel(asOf) + " Sydney time" : "") +
      ". Open a fund's tab for its month-by-month log.";
  }

  function renderBoth(sleeves) {
    var runs = sleeves.map(function (sl) {
      return { sl: sl, hist: E.run(sl.rows || [], sl), live: null, asOf: null };
    }).filter(function (r) { return r.hist.length; });

    if (!runs.length) { show("empty"); hide("data"); return; }
    document.getElementById("data").setAttribute("data-sym", "BOTH");

    audHide();
    paintBoth(runs);
    receiptBoth(runs);
    sleeveRows(runs);
    stampBoth(runs, false);
    hide("loading"); show("data");

    if (!window.TTF_LIVE || !window.TTF_LIVE.quoteFor) return;
    var token = ++renderToken;

    Promise.all(runs.map(function (r) {
      return Promise.all([
        window.TTF_LIVE.quoteFor(r.sl.sym),
        window.TTF_LIVE.withHighs ? window.TTF_LIVE.withHighs(r.sl) : null
      ]).then(function (got) {
        var q = got[0], withH = got[1];
        if (!q) return r;
        // each month against its own record high, as on the fund tabs
        if (withH && withH.rows) {
          r.hist = E.run(withH.rows, withH);
        } else if (q.ath > 0) {
          var lifted = {};
          for (var k in r.sl) lifted[k] = r.sl[k];
          lifted.HIGH_WATER_MARK = q.ath;
          r.hist = E.run(r.sl.rows || [], lifted);
        }
        r.live = E.revalue(r.hist, q.price, q.ath);
        r.rows = (withH && withH.rows) || r.sl.rows || [];
        r.asOf = q.asOf;
        return r;
      }).catch(function () { return r; });
    })).then(function () {
      if (token !== renderToken) return;        // a later tab click wins
      paintBoth(runs);
      receiptBoth(runs);
      sleeveRows(runs);
      stampBoth(runs, true);
      if (runs.every(function (r) { return r.live; }))
        paintAud(runs.map(function (r) { return { rows: r.rows, each: r.sl.CONTRIBUTION, v: r.live }; }), token);
    });
  }

  /* One row per sleeve rather than the month-by-month log, which only makes
     sense against a single price. */
  function sleeveRows(runs) {
    $("rows").innerHTML = runs.map(function (r) {
      var d = r.hist[r.hist.length - 1];
      return "<tr>" +
        '<td class="mth">' + r.sl.sym + "<br><span class=\"sub-note\">" + d.label + "</span></td>" +
        "<td>" + usd(d.fill, 2) + "</td>" +
        tierCells(d) +
        "<td>" + pct(d.tier.pct, 0) + "</td>" +
        "<td>" + usd(d.available) + divNote(d) + "</td>" +
        "<td>" + usd(d.spent) + "</td>" +
        "<td>" + d.bought + "</td>" +
        "<td>" + d.shares + "</td>" +
        "<td>" + usd(d.avgCost, 2) + "</td>" +
        "<td>" + usd(d.reserve) + "</td>" +
        "<td>" + usd(d.portfolio) + "</td>" +
        "<td>" + usd(d.moneyIn) + "</td>" +
        '<td class="' + E.signClass(d.ret, 1, true) + '">' + E.signedPct(d.ret) + "</td>" +
        "</tr>";
    }).join("");

    /* Both funds pooled. A month where QLD was on Deep dip and SSO on Dip
       counts once under each, because the ladder ran separately on each. */
    var all = [];
    runs.forEach(function (r) { all = all.concat(r.hist); });
    paintTally(all, "QLD and SSO");
  }

  /* ---------- tabs ---------- */
  var sleeves = (cfg.SLEEVES || []).map(function (s) { return cfg.sleeve(s.sym); })
                  .filter(function (s) { return s; });

  /* Both rewrites the small print under five of the tiles. A fund's own tab
     puts the page's wording back, or it goes on saying "across 2 funds". */
  var SUBS = {};
  ["value", "in", "cash", "sh", "avg"].forEach(function (k) {
    var e = $("s-" + k + "-sub");
    if (e) SUBS[k] = e.textContent;
  });
  function ownSubs() {
    for (var k in SUBS) $("s-" + k + "-sub").textContent = SUBS[k];
  }

  function draw(which) {
    hide("empty");
    if (which === "BOTH") renderBoth(sleeves);
    else {
      var one = sleeves.filter(function (s) { return s.sym === which; })[0];
      if (one) { ownSubs(); renderSleeve(one); }
    }
    /* Each fund gets its own comparison, against the pair named in its sleeve:
       QLD against QQQ and TQQQ, SSO against VOO and UPRO. There is nothing
       sensible to compare on the combined tab, since the schedules run on
       different indexes, and SCHD, GLDM and DBMF have no fund with another
       multiple beside them, so it is hidden on all four. */
    var bench = document.getElementById("bench");
    var against = sleeves.filter(function (s) { return s.sym === which && (s.bench || []).length; })[0];
    if (!against) {
      if (window.TTF_BENCH && window.TTF_BENCH.cancel) window.TTF_BENCH.cancel();
      if (bench) bench.classList.add("hidden");
    } else if (window.TTF_BENCH && window.TTF_BENCH.render) {
      window.TTF_BENCH.render(against);
    }

    var tabs = document.querySelectorAll("#sleeve-tabs button");
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute("data-sym") === which;
      tabs[i].className = on ? "on" : "";
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
    }
  }

  var host = document.getElementById("sleeve-tabs");
  if (host) {
    host.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (b && b.getAttribute("data-sym")) draw(b.getAttribute("data-sym"));
    });
  }
  draw(sleeves.length ? sleeves[0].sym : "QLD");
})();
