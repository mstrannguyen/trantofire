/* Home page, "How it works": the ladder on both funds, every month since
   they began.

   Two charts, SSO and QLD. Each starts with nothing and puts the month's
   contribution into the fund on the first trading day of every month, from
   July 2006 (the first full month either fund traded) to the month the page
   is opened in, spent by the ladder. Orange is what the holding was worth at
   each month's end, shares and reserve together. Blue is the money put in.

   NOTHING IS HELD IN THIS FILE. The prices are Yahoo Finance's monthly
   history for each fund, read through TTF_LIVE.series on every load: each
   month's last close and each month's highest price, on today's share count.
   The right-hand end is the latest price Yahoo has, so the charts run to
   today without anyone editing them. If the history does not arrive, or
   arrives with a hole or a price that cannot be right, nothing is drawn and
   the page says so. There is no stored copy to fall back on.

   THE RULES ARE NOT WRITTEN HERE. The share of the cash comes from
   TTF_ENGINE.tierFor, the same function the Progress page runs, and the
   contribution comes from js/config.js.

   The arithmetic is the same as the two charts of 2022 above it on the page
   (js/dips.js). Each buy is sized and filled at the last close before it,
   which is the close of the month before. That close is measured against the
   highest price the fund had traded up to then. Fractions of a share are
   allowed. Distributions, interest on the reserve, brokerage, currency and
   tax are left out.

   The page prints figures these charts work out: the two captions, the
   table under the charts and the three paragraphs after it. They are built
   here, so they always belong to the prices that were read. The month of the
   first buy and the monthly amount in the paragraph above the charts are set
   here too.

   Orange is the fund, as everywhere on the site. Blue is what it is measured
   against. The strip along the foot of each chart is the rung each month's
   buy was on, in the tier colours. Pure SVG through js/chartkit.js, drawn at
   the width it is shown at. Moving a pointer or a finger across a chart reads
   out the month under it. */
(function () {
  "use strict";

  var CK = window.TTF_CHART, E = window.TTF_ENGINE, LIVE = window.TTF_LIVE, CFG = window.TTF;
  var FUNDS = [["SSO", "sn-sso"], ["QLD", "sn-qld"]];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var LOSS = "#A33220";
  var RUNGS = ["Near the high", "−20%", "−40%", "−60%"];

  function commas(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function usd(v) { return "US$" + commas(v); }
  function short(v) {
    if (v >= 1e6) return "$" + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "m";
    if (v >= 1000) return "$" + Math.round(v / 1000) + "k";
    return "$" + Math.round(v);
  }
  function pct1(r) { return (Math.abs(r) * 100).toFixed(1) + "%"; }
  function times(r) { return r >= 10 ? r.toFixed(0) : r.toFixed(1); }
  function monthName(key, brief) {
    var m = MONTHS[+key.slice(5, 7) - 1];
    return (brief ? m.slice(0, 3) : m) + " " + key.slice(0, 4);
  }
  function nextKey(key) {
    var y = +key.slice(0, 4), m = +key.slice(5, 7) + 1;
    if (m > 12) { m = 1; y++; }
    return y + "-" + ("0" + m).slice(-2);
  }
  function tag(name, cls, html) {
    var e = document.createElement(name);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* The months both funds have, oldest first, or null if either history has
     a hole or a price that cannot be right. A month-end close more than half
     again above both its neighbours, or below both by as much, is a bad print
     and not a market move: across both funds' real history the widest such
     gap is about 1.3 times. */
  function monthsOf(a, b) {
    var keys = Object.keys(a.months).filter(function (k) { return b.months[k] > 0 && a.months[k] > 0; }).sort();
    if (keys.length < 13) return null;
    for (var i = 1; i < keys.length; i++) if (keys[i] !== nextKey(keys[i - 1])) return null;
    var bad = [a, b].some(function (s) {
      for (var n = 1; n < keys.length - 1; n++) {
        var c = s.months[keys[n]], p = s.months[keys[n - 1]], q = s.months[keys[n + 1]];
        if ((c > p * 1.5 && c > q * 1.5) || (c < p / 1.5 && c < q / 1.5)) return true;
      }
      return false;
    });
    return bad ? null : keys;
  }

  /* One fund, month by month. keys[0] is the month the fund began: its close
     sizes the first buy, on the first trading day of keys[1]. */
  function run(s, keys, monthly) {
    var rows = [], high = 0, cash = 0, shares = 0, plain = 0, put = 0;
    for (var i = 1; i < keys.length; i++) {
      var prev = keys[i - 1], price = s.months[prev];
      high = Math.max(high, s.highs[prev] || 0, price);
      var tier = E.tierFor(price / high - 1);
      cash += monthly; put += monthly;
      var spend = cash * tier.pct;
      shares += spend / price; cash -= spend;
      plain += monthly / price;
      var close = s.months[keys[i]];
      rows.push({ key: keys[i], tier: tier.n, put: put, shares: shares, cash: cash,
                  value: shares * close + cash, plain: plain * close });
    }
    return rows;
  }

  function summary(rows) {
    var last = rows[rows.length - 1], low = null, under = 0, rungs = [0, 0, 0, 0];
    rows.forEach(function (r, k) {
      var g = r.value / r.put - 1;
      if (low === null || g < low.g) low = { g: g, k: k, key: r.key };
      if (r.value < r.put) under++;
      rungs[r.tier]++;
    });
    return { n: rows.length, put: last.put, value: last.value, shares: last.shares * 1, inShares: last.value - last.cash,
             cash: last.cash, plain: last.plain, low: low, under: under, rungs: rungs, first: rows[0].key, last: last.key };
  }

  function resting(sym, S) {
    return usd(S.put) + " put in since " + monthName(S.first) + " is worth " + usd(S.value);
  }

  function paint(host, read, sym, rows, S, scale) {
    var n = rows.length;

    CK.fit(host, 560, function (W) {
      var H = Math.round(Math.max(270, Math.min(360, W * 0.68)));
      var L = 44, R = 60, T = 12, B = 40, STRIP = 7;
      var el = CK.el;
      var step = (W - L - R) / (n - 1);
      var xf = function (k) { return L + step * k; };
      var lg = function (v) { return Math.log(v) / Math.LN10; };
      var yf = function (v) { return T + (H - T - B) * (1 - (lg(Math.max(v, scale.lo)) - lg(scale.lo)) / (lg(scale.hi) - lg(scale.lo))); };

      var s = CK.svg(host, W, H, sym + ": US$" + commas(rows[0].put) + " a month by the ladder from " + monthName(S.first) + " to " + monthName(S.last) +
        ", log scale. " + usd(S.put) + " put in is worth " + usd(S.value) + ". At its furthest under the money put in, in " + monthName(S.low.key) +
        ", it was " + pct1(S.low.g) + " under.");

      // the months it was worth less than had gone in
      var a = -1;
      for (var k = 0; k <= n; k++) {
        var below = k < n && rows[k].value < rows[k].put;
        if (below && a < 0) a = k;
        if (!below && a >= 0) {
          var x0 = Math.max(L, xf(a) - step / 2), x1 = Math.min(W - R, xf(k - 1) + step / 2);
          s.appendChild(el("rect", { x: x0.toFixed(1), y: T, width: Math.max(2, x1 - x0).toFixed(1), height: H - T - B, fill: CK.K.ink, "fill-opacity": ".08" }));
          a = -1;
        }
      }

      // the grid
      scale.grid.forEach(function (v) {
        var gy = yf(v);
        s.appendChild(el("line", { x1: L, y1: gy, x2: W - R, y2: gy, stroke: CK.K.ink, "stroke-opacity": ".12", "stroke-width": "1" }));
        CK.text(s, L - 8, gy + 4, short(v), { "text-anchor": "end" });
      });

      // the years
      var y0 = +rows[0].key.slice(0, 4), y1 = +rows[n - 1].key.slice(0, 4), years = [];
      for (var y = Math.ceil((y0 + 1) / 5) * 5; y <= y1; y += 5) years.push(y);
      CK.thin(years.map(function (yr) {
        var kk = 0;
        while (kk < n - 1 && rows[kk].key < yr + "-01") kk++;
        var frac = kk / (n - 1);
        return CK.text(s, xf(kk), H - 8, yr, { "text-anchor": frac > 0.97 ? "end" : "middle" });
      }), 8);

      // the rung each month's buy was on, along the foot
      var colours = [CK.K.up, CK.K.h1, CK.K.h2, CK.K.h3], from = 0;
      for (var j = 1; j <= n; j++) {
        if (j === n || rows[j].tier !== rows[from].tier) {
          var sx0 = Math.max(L, xf(from) - step / 2), sx1 = Math.min(W - R, xf(j - 1) + step / 2);
          s.appendChild(el("rect", { x: sx0.toFixed(1), y: H - B + 5, width: Math.max(1, sx1 - sx0).toFixed(1), height: STRIP, fill: colours[rows[from].tier] }));
          from = j;
        }
      }

      // the two lines: the money put in, then what it was worth
      var putPts = rows.map(function (r, i) { return [xf(i), yf(r.put)]; });
      var valPts = rows.map(function (r, i) { return [xf(i), yf(r.value)]; });
      var path = function (pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); };
      s.appendChild(el("path", { d: path(putPts), fill: "none", stroke: CK.K.blue, "stroke-width": "1.75", "stroke-linejoin": "round", "stroke-linecap": "round" }));
      s.appendChild(el("path", { d: path(valPts), fill: "none", stroke: CK.K.orange, "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round" }));

      // where each line ends, labelled in the right-hand gutter
      var lastV = valPts[n - 1], lastP = putPts[n - 1];
      s.appendChild(el("circle", { cx: lastP[0], cy: lastP[1], r: "3.5", fill: CK.K.blue, stroke: CK.K.card, "stroke-width": "1.5" }));
      s.appendChild(el("circle", { cx: lastV[0], cy: lastV[1], r: "4", fill: CK.K.orange, stroke: CK.K.card, "stroke-width": "2" }));
      var ends = CK.spread([{ y: lastV[1], h: 14, v: S.value, c: CK.K.orange, w: "600" }, { y: lastP[1], h: 14, v: S.put, c: CK.K.blue, w: "500" }], T + 7, H - B - 7, 2);
      var placed = [];
      ends.forEach(function (e2) {
        var t = CK.text(s, W - R + 9, e2.y + 4, short(e2.v), { "font-size": "12.5", "font-weight": e2.w, fill: CK.txt(e2.c) });
        var bx = CK.box(t); if (bx) placed.push(bx);
      });

      // the month it stood furthest under the money put in
      if (S.low.g < -0.0005) {
        var lx = xf(S.low.k), ly = yf(rows[S.low.k].value);
        s.appendChild(el("circle", { cx: lx.toFixed(1), cy: ly.toFixed(1), r: "4", fill: LOSS, stroke: CK.K.card, "stroke-width": "2" }));
        var t1 = CK.text(s, lx, ly, monthName(S.low.key, true), { "font-size": "11" });
        var t2 = CK.text(s, lx, ly, "−" + pct1(S.low.g), { "font-size": "12", "font-weight": "600", fill: LOSS });
        var tries = [["middle", 0, 19], ["start", 8, 19], ["end", -8, 19], ["start", 10, 4], ["end", -10, 4], ["middle", 0, -22], ["start", 8, -22], ["end", -8, -22]];
        var best = null;
        for (var q = 0; q < tries.length; q++) {
          var tr = tries[q];
          [t1, t2].forEach(function (node, jj) {
            node.setAttribute("text-anchor", tr[0]);
            node.setAttribute("x", (lx + tr[1]).toFixed(1));
            node.setAttribute("y", (ly + tr[2] + jj * 14).toFixed(1));
          });
          var bb = CK.bounds([t1, t2]);
          if (!bb) break;
          var bad = (bb.x < L + 2 || bb.x + bb.width > W - R - 2 || bb.y < T + 1 || bb.y + bb.height > H - B - 1 ? 5 : 0) +
                    (placed.some(function (o) { return CK.overlap(bb, o); }) ? 4 : 0) +
                    (CK.crosses(bb, [valPts, putPts]) ? 3 : 0);
          if (best === null || bad < best.bad) best = { q: q, bad: bad };
          if (!bad) break;
        }
        if (best) {
          var u = tries[best.q];
          [t1, t2].forEach(function (node, jj) {
            node.setAttribute("text-anchor", u[0]);
            node.setAttribute("x", (lx + u[1]).toFixed(1));
            node.setAttribute("y", (ly + u[2] + jj * 14).toFixed(1));
          });
          CK.keepIn([t1, t2], L + 2, W - R - 2);
        }
        CK.plate(s, [t1, t2], 2);
      }

      // the month under a pointer or a finger
      var hair = el("line", { x1: 0, y1: T, x2: 0, y2: H - B + 5 + STRIP, stroke: CK.K.ink, "stroke-opacity": ".45", "stroke-width": "1", visibility: "hidden" });
      var dotP = el("circle", { r: "4", fill: CK.K.blue, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" });
      var dotV = el("circle", { r: "4.5", fill: CK.K.orange, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" });
      s.appendChild(hair); s.appendChild(dotP); s.appendChild(dotV);
      var pad = el("rect", { x: L, y: T, width: W - L - R, height: H - T - B + 5 + STRIP, fill: "#fff", "fill-opacity": "0" });
      s.appendChild(pad);

      function show(clientX) {
        var box = s.getBoundingClientRect();
        if (!box.width) return;
        var px = (clientX - box.left) * W / box.width;
        var k2 = Math.max(0, Math.min(n - 1, Math.round((px - L) / step)));
        var r = rows[k2], g = r.value / r.put - 1;
        hair.setAttribute("x1", valPts[k2][0].toFixed(1)); hair.setAttribute("x2", valPts[k2][0].toFixed(1)); hair.setAttribute("visibility", "visible");
        dotP.setAttribute("cx", putPts[k2][0].toFixed(1)); dotP.setAttribute("cy", putPts[k2][1].toFixed(1)); dotP.setAttribute("visibility", "visible");
        dotV.setAttribute("cx", valPts[k2][0].toFixed(1)); dotV.setAttribute("cy", valPts[k2][1].toFixed(1)); dotV.setAttribute("visibility", "visible");
        if (read) read.textContent = monthName(r.key, true) + ": " + usd(r.put) + " put in, worth " + usd(r.value) +
          (g < -0.0005 ? ", " + pct1(g) + " under" : g >= 1 ? ", " + times(g + 1) + " times as much" : g > 0.0005 ? ", " + pct1(g) + " over" : "") + ". Rung: " + RUNGS[r.tier] + ".";
      }
      function hide() {
        hair.setAttribute("visibility", "hidden"); dotP.setAttribute("visibility", "hidden"); dotV.setAttribute("visibility", "hidden");
        if (read) read.textContent = resting(sym, S);
      }
      pad.addEventListener("pointermove", function (e) { show(e.clientX); });
      pad.addEventListener("pointerdown", function (e) { show(e.clientX); });
      pad.addEventListener("pointerleave", hide);
      pad.addEventListener("pointercancel", hide);
    });

    if (read) read.textContent = resting(sym, S);
  }

  /* The same log scale for both charts: from just under the first month's
     money to just over the larger of the two holdings. */
  function scaleFor(all) {
    var top = 0, bottom = Infinity;
    all.forEach(function (rows) { rows.forEach(function (r) { top = Math.max(top, r.value, r.put); bottom = Math.min(bottom, r.value, r.put); }); });
    var lo = Math.pow(10, Math.floor(lg10(bottom) * 4) / 4) * 0.85, hi = top * 1.6, grid = [];
    for (var p = Math.ceil(lg10(lo)); Math.pow(10, p) <= hi; p++) grid.push(Math.pow(10, p));
    return { lo: lo, hi: hi, grid: grid };
  }
  function lg10(v) { return Math.log(v) / Math.LN10; }

  /* The table and the paragraph under the charts, from what was worked out. */
  function write(out, monthly, sums, asOf) {
    var A = sums.SSO, B = sums.QLD;
    var row = function (name, sub, fn, cls) {
      return "<tr><td>" + name + (sub ? '<span class="ix-sub">' + sub + "</span>" : "") + "</td>" +
        [A, B].map(function (S) { var v = fn(S); return "<td" + (v.cls ? ' class="' + v.cls + '"' : "") + ">" + v.t + (v.sub ? '<span class="ix-sub">' + v.sub + "</span>" : "") + "</td>"; }).join("") + "</tr>";
    };
    var wrap = tag("div", "table-scroll");
    wrap.style.marginTop = "40px";
    wrap.innerHTML = '<table class="annual falls dp-table sn-table"><caption>US$' + commas(monthly) + " into each fund on the first trading day of every month, from " + monthName(A.first) +
      " to " + monthName(A.last) + ", in US dollars. Valued at Yahoo Finance's latest price" + (asOf ? ", as at " + asOf + " Sydney time" : "") + ".</caption>" +
      "<thead><tr><th></th><th>SSO</th><th>QLD</th></tr></thead><tbody>" +
      row("Put in", A.n + " buys", function (S) { return { t: "$" + commas(S.put) }; }) +
      row("Worth now, by the ladder", null, function (S) { return { t: "$" + commas(S.value), sub: "$" + commas(S.inShares) + " in shares, $" + commas(S.cash) + " in reserve" }; }) +
      row("Worth now, with no ladder", "all of it spent every month", function (S) { return { t: "$" + commas(S.plain) }; }) +
      row("Furthest under the money put in", null, function (S) { return S.low.g < -0.0005 ? { t: "−" + pct1(S.low.g), sub: monthName(S.low.key), cls: "neg" } : { t: "Never under" }; }) +
      row("Month-ends under the money put in", null, function (S) { return { t: S.under + " of " + S.n }; }) +
      row("Buys on each rung", "Near the high, −20%, −40%, −60%", function (S) { return { t: S.rungs.join(", ") }; }) +
      "</tbody></table>";
    out.appendChild(wrap);

    var p1 = tag("p");
    p1.style.marginTop = "34px";
    p1.textContent = "SSO turned " + usd(A.put) + " into " + usd(A.value) + ", " + times(A.value / A.put) + " times the money put in. QLD turned the same " +
      usd(B.put) + " into " + usd(B.value) + ", " + times(B.value / B.put) + " times.";
    out.appendChild(p1);

    var low = function (sym, S, lead) {
      if (!(S.low.g < -0.0005)) return sym + " was never worth less than had gone into it at a month's end.";
      return lead + " " + monthName(S.low.key) + ", " + pct1(S.low.g) + " under the money put in, and at " + S.under + " of the " + S.n + " month-ends it was worth less than had gone in.";
    };
    var p2 = tag("p");
    p2.textContent = "Neither got there smoothly. " + low("SSO", A, "SSO's lowest point was the end of") + " " + low("QLD", B, "QLD's was the end of") +
      " The shading on each chart is those months.";
    out.appendChild(p2);

    // the ladder against spending the whole contribution every month
    var gapA = A.value - A.plain, gapB = B.value - B.plain;
    var gapWords = function (sym, S, gap) { return usd(Math.abs(gap)) + (gap < 0 ? " less" : " more") + " in " + sym + " (" + pct1(gap / S.plain) + ")"; };
    var last = tag("p");
    last.textContent = "The last comparison is with spending the whole US$" + commas(monthly) + " every month, with no ladder and no reserve. That finished at " +
      usd(A.plain) + " in SSO and " + usd(B.plain) + " in QLD. The ladder ended " + gapWords("SSO", A, gapA) + " and " + gapWords("QLD", B, gapB) + ". " +
      (gapA < 0 && gapB < 0 ? "Over a stretch this long, with prices far higher at the end than at the start, keeping part of the cash waiting cost a little. Nearly all of the result came from buying every month."
        : gapA >= 0 && gapB >= 0 ? "What the ladder spent in the falls more than paid for the cash it kept waiting. Even so, nearly all of the result came from buying every month."
        : "The ladder helped in one fund and cost a little in the other. In both, nearly all of the result came from buying every month.");
    out.appendChild(last);
  }

  function say(state, words) {
    if (!state) return;
    state.textContent = words;
    state.hidden = !words;
  }

  function start() {
    var out = document.getElementById("sn-out"), state = document.getElementById("sn-state");
    var hosts = FUNDS.map(function (f) { return document.getElementById(f[1]); });
    if (!out || hosts.some(function (h) { return !h; })) return;
    if (!CK || !E || !E.tierFor || !LIVE || !LIVE.series || !CFG || !CFG.sleeve) {
      say(state, "These two charts need the site's scripts, and one of them did not load.");
      return;
    }
    var monthly = Number((CFG.sleeve("SSO") || {}).CONTRIBUTION);
    if (!(monthly > 0) || Number((CFG.sleeve("QLD") || {}).CONTRIBUTION) !== monthly) {
      say(state, "These two charts are worked out for one monthly amount in both funds, and the two amounts are now different.");
      return;
    }

    Promise.all([LIVE.series("SSO"), LIVE.series("QLD")]).then(function (got) {
      var keys = got[0] && got[1] ? monthsOf(got[0], got[1]) : null;
      if (!keys) {
        say(state, "Yahoo Finance did not send a full price history for both funds just now, so there is nothing to draw. Nothing is stored here to fall back on. Loading the page again usually brings it.");
        return;
      }
      var runs = { SSO: run(got[0], keys, monthly), QLD: run(got[1], keys, monthly) };
      var sums = { SSO: summary(runs.SSO), QLD: summary(runs.QLD) };
      var scale = scaleFor([runs.SSO, runs.QLD]);
      say(state, "");
      var from = document.getElementById("sn-from"), each = document.getElementById("sn-monthly");
      if (from) from.textContent = monthName(sums.SSO.first);
      if (each) each.textContent = "US$" + commas(monthly);
      var figs = document.getElementById("sn-figs"), words = document.getElementById("sn-words");
      if (figs) figs.hidden = false;
      if (words) words.hidden = false;
      FUNDS.forEach(function (f, i) { paint(hosts[i], document.getElementById(f[1] + "-read"), f[0], runs[f[0]], sums[f[0]], scale); });
      out.innerHTML = "";
      var asOf = "";
      try { if (LIVE.asOfLabel && got[1].asOf) asOf = LIVE.asOfLabel(got[1].asOf) || ""; } catch (e) { asOf = ""; }
      write(out, monthly, sums, asOf);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
