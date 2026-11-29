/* Home page, "How it works": the ladder on both funds, every month since
   they began, beside the same money in the unleveraged fund on the same index.

   Two charts, SSO and QLD. Each starts with nothing and puts the month's
   contribution into the fund on the first trading day of every month, from
   July 2006 (the first full month either fund traded) to the month the page
   is opened in, spent by the ladder. Orange is what the holding was worth at
   each month's end, shares and reserve together. The dashed blue line is the
   same dollars spent on the same days on the unleveraged fund on the same
   index, SPY beside SSO and QQQ beside QLD, with the same reserve beside it.
   The grey line is the money put in.

   NOTHING IS HELD IN THIS FILE. The prices are Yahoo Finance's monthly
   history for the four funds, read through TTF_LIVE.series on every load:
   each month's last close, each month's highest price, and each month's
   close adjusted for distributions, all on today's share count. The
   right-hand end is the latest price Yahoo has, so the charts run to today
   without anyone editing them. If any of the four histories does not arrive,
   or arrives with a hole, a price that cannot be right or no adjusted
   prices, nothing is drawn and the page says so. There is no stored copy to
   fall back on.

   THE RULES ARE NOT WRITTEN HERE. The share of the cash comes from
   TTF_ENGINE.tierFor, the same function the Progress page runs, and the
   contribution comes from js/config.js.

   Each buy is sized and filled at the last close before it, which is the
   close of the month before, as in the two charts of 2022 above it on the
   page (js/dips.js). That close is measured against the highest price SSO or
   QLD had traded up to then. SPY and QQQ have no ladder of their own: they
   get the dollars the ladder spent, on the same days, so the only difference
   between the orange line and the blue one is the fund. Fractions of a share
   are allowed.

   DISTRIBUTIONS ARE COUNTED, which the charts of 2022 do not do. Every buy
   grows by Yahoo's adjusted close, which is the price with each distribution
   put back into the fund that paid it. Over twenty years they add up, and
   SPY and QQQ pay more of them than SSO and QLD, so leaving them out would
   flatter the leveraged side. The rung is still read off the plain price,
   as everywhere on the site. Interest on the reserve, brokerage, currency
   and tax are left out.

   The page prints figures these charts work out: the two captions, the
   table under the charts and the two paragraphs after it. They are built
   here, so they always belong to the prices that were read. SSO and QLD are
   shown by the ladder only: the block does not work out either fund bought
   without it. The table is kept to five rows: what went in, what each fund
   and its unleveraged fund are worth, and how far under each one went. The month of the
   first buy and the monthly amount in the paragraph above the charts are set
   here too.

   Orange is the fund and blue is what it is measured against, as everywhere
   on the site, and the unleveraged fund's line is dashed as it is on
   Progress. The strip along the foot of each chart is the rung each month's
   buy was on, in the tier colours. Pure SVG through js/chartkit.js, drawn at
   the width it is shown at. Moving a pointer or a finger across a chart reads
   out the month under it. */
(function () {
  "use strict";

  var CK = window.TTF_CHART, E = window.TTF_ENGINE, LIVE = window.TTF_LIVE, CFG = window.TTF;
  // the fund, where its chart goes, and the unleveraged fund on the same index
  var FUNDS = [["SSO", "sn-sso", "SPY"], ["QLD", "sn-qld", "QQQ"]];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var LOSS = "#A33220";
  var RUNGS = ["Near the high", "−20%", "−40%", "−60%"];
  var strips = 0;      // one clip path for each strip drawn, each with its own name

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

  /* The months all four funds have, oldest first, or null if any history
     cannot be trusted. Three things rule one out.

     A hole: a month missing between two others.

     A bad print: a month-end close more than half again above both its
     neighbours, or below both by as much. Across the real history of these
     funds the widest such gap is about 1.3 times.

     No adjusted prices. An adjusted close is the close with later
     distributions taken off, so it is never above the close, and for the
     oldest month it is well below it: all four funds have paid distributions
     since 2006. If the oldest month's two prices are the same, Yahoo sent
     the history without the adjustment, and the figures would leave
     distributions out while the page says they are counted. */
  function monthsOf(list) {
    var a = list[0];
    var keys = Object.keys(a.months).filter(function (k) {
      return list.every(function (s) { return s.months[k] > 0 && s.total && s.total[k] > 0; });
    }).sort();
    if (keys.length < 13) return null;
    for (var i = 1; i < keys.length; i++) if (keys[i] !== nextKey(keys[i - 1])) return null;
    var bad = list.some(function (s) {
      if (!(s.total[keys[0]] < s.months[keys[0]] * 0.995)) return true;
      for (var n = 0; n < keys.length; n++) {
        if (s.total[keys[n]] > s.months[keys[n]] * 1.005) return true;
        if (n === 0 || n === keys.length - 1) continue;
        var fields = [s.months, s.total];
        for (var f = 0; f < fields.length; f++) {
          var c = fields[f][keys[n]], p = fields[f][keys[n - 1]], q = fields[f][keys[n + 1]];
          if ((c > p * 1.5 && c > q * 1.5) || (c < p / 1.5 && c < q / 1.5)) return true;
        }
      }
      return false;
    });
    return bad ? null : keys;
  }

  /* One fund, month by month, with the unleveraged fund beside it. keys[0] is
     the month the fund began: its close sizes the first buy, on the first
     trading day of keys[1].

     A buy of $X at a month's close is worth $X times the adjusted close now
     over the adjusted close then, which is the shares it bought with every
     distribution since put back in. So each line keeps a count of dollars
     over the adjusted close, and its worth is that count times the adjusted
     close of the month being valued. */
  function run(s, x, keys, monthly) {
    var rows = [], high = 0, cash = 0, own = 0, other = 0, put = 0;
    for (var i = 1; i < keys.length; i++) {
      var prev = keys[i - 1], price = s.months[prev];
      high = Math.max(high, s.highs[prev] || 0, price);
      var tier = E.tierFor(price / high - 1);
      cash += monthly; put += monthly;
      var spend = cash * tier.pct;
      cash -= spend;
      own += spend / s.total[prev];
      other += spend / x.total[prev];
      var k = keys[i];
      rows.push({ key: k, tier: tier.n, put: put, cash: cash,
                  value: own * s.total[k] + cash, index: other * x.total[k] + cash });
    }
    return rows;
  }

  function lowest(rows, field) {
    var low = null, under = 0;
    rows.forEach(function (r, k) {
      var g = r[field] / r.put - 1;
      if (low === null || g < low.g) low = { g: g, k: k, key: r.key };
      if (r[field] < r.put) under++;
    });
    return { low: low, under: under };
  }

  function summary(rows, sym, idx) {
    var last = rows[rows.length - 1];
    var mine = lowest(rows, "value"), theirs = lowest(rows, "index");
    return { sym: sym, idx: idx, n: rows.length, put: last.put, value: last.value, inShares: last.value - last.cash,
             cash: last.cash, index: last.index, low: mine.low, idxLow: theirs.low,
             first: rows[0].key, last: last.key };
  }

  function resting(S) {
    return usd(S.put) + " put in since " + monthName(S.first) + ". " + S.sym + " " + usd(S.value) + ", " + S.idx + " " + usd(S.index) + ".";
  }

  function paint(host, read, rows, S, scale) {
    var n = rows.length, sym = S.sym, idx = S.idx;

    CK.fit(host, 560, function (W) {
      var H = Math.round(Math.max(270, Math.min(360, W * 0.68)));
      var L = 44, R = 78, T = 12, B = 40, STRIP = 7;
      var el = CK.el;
      var step = (W - L - R) / (n - 1);
      var xf = function (k) { return L + step * k; };
      var lg = function (v) { return Math.log(v) / Math.LN10; };
      var yf = function (v) { return T + (H - T - B) * (1 - (lg(Math.max(v, scale.lo)) - lg(scale.lo)) / (lg(scale.hi) - lg(scale.lo))); };

      var s = CK.svg(host, W, H, sym + ": US$" + commas(rows[0].put) + " a month by the ladder from " + monthName(S.first) + " to " + monthName(S.last) +
        ", beside the same money in " + idx + ", log scale. " + usd(S.put) + " put in is worth " + usd(S.value) + " in " + sym + " and " + usd(S.index) + " in " + idx +
        ". At its furthest under the money put in, in " + monthName(S.low.key) + ", " + sym + " was " + pct1(S.low.g) + " under.");

      // the months the fund was worth less than had gone in
      var a = -1;
      for (var k = 0; k <= n; k++) {
        var below = k < n && rows[k].value < rows[k].put;
        if (below && a < 0) a = k;
        if (!below && a >= 0) {
          var x0 = Math.max(L, xf(a) - step / 2), x1 = Math.min(W - R, xf(k - 1) + step / 2);
          CK.band(s, x0, Math.max(2, x1 - x0), T, H - B);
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

      // the rung each month's buy was on, along the foot, as one bar with rounded ends
      var colours = [CK.K.up, CK.K.h1, CK.K.h2, CK.K.h3], from = 0;
      var clipId = "ttf-strip-" + (++strips), clip = el("clipPath", { id: clipId });
      clip.appendChild(el("rect", { x: L, y: H - B + 5, width: W - L - R, height: STRIP, rx: STRIP / 2 }));
      s.appendChild(clip);
      var strip = el("g", { "clip-path": "url(#" + clipId + ")" });
      s.appendChild(strip);
      for (var j = 1; j <= n; j++) {
        if (j === n || rows[j].tier !== rows[from].tier) {
          var sx0 = Math.max(L, xf(from) - step / 2), sx1 = Math.min(W - R, xf(j - 1) + step / 2);
          strip.appendChild(el("rect", { x: sx0.toFixed(1), y: H - B + 5, width: Math.max(1, sx1 - sx0).toFixed(1), height: STRIP, fill: colours[rows[from].tier] }));
          from = j;
        }
      }

      // the three lines: the money put in, the unleveraged fund, then the fund
      var putPts = rows.map(function (r, i) { return [xf(i), yf(r.put)]; });
      var idxPts = rows.map(function (r, i) { return [xf(i), yf(r.index)]; });
      var valPts = rows.map(function (r, i) { return [xf(i), yf(r.value)]; });
      var path = function (pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); };
      CK.area(s, valPts, H - B, CK.K.orange, 0.13);
      s.appendChild(el("path", { d: path(putPts), fill: "none", stroke: CK.K.grey, "stroke-width": "1.75", "stroke-linejoin": "round", "stroke-linecap": "round" }));
      s.appendChild(el("path", { d: path(idxPts), fill: "none", stroke: CK.K.blue, "stroke-width": "1.75", "stroke-dasharray": "5 3", "stroke-linejoin": "round" }));
      s.appendChild(el("path", { d: path(valPts), fill: "none", stroke: CK.K.orange, "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round" }));

      // where each line ends, named in the right-hand gutter
      var lastV = valPts[n - 1], lastI = idxPts[n - 1], lastP = putPts[n - 1];
      s.appendChild(el("circle", { cx: lastP[0], cy: lastP[1], r: "3", fill: CK.K.grey, stroke: CK.K.card, "stroke-width": "1.5" }));
      s.appendChild(el("circle", { cx: lastI[0], cy: lastI[1], r: "3.5", fill: CK.K.blue, stroke: CK.K.card, "stroke-width": "1.5" }));
      CK.mark(s, lastV[0], lastV[1], CK.K.orange, 4);
      var ends = CK.spread([
        { y: lastV[1], h: 14, t: sym + " " + short(S.value), c: CK.txt(CK.K.orange), w: "600" },
        { y: lastI[1], h: 14, t: idx + " " + short(S.index), c: CK.txt(CK.K.blue), w: "600" },
        { y: lastP[1], h: 14, t: "In " + short(S.put), c: CK.K.greyText, w: "500" }
      ], T + 7, H - B - 7, 2);
      var placed = [];
      ends.forEach(function (e2) {
        var t = CK.text(s, W - R + 8, e2.y + 4, e2.t, { "font-size": "12", "font-weight": e2.w, fill: e2.c });
        var bx = CK.box(t); if (bx) placed.push(bx);
      });

      // the month the fund stood furthest under the money put in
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
                    (CK.crosses(bb, [valPts, idxPts, putPts]) ? 3 : 0);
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
      var dotP = el("circle", { r: "3.5", fill: CK.K.grey, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" });
      var dotI = el("circle", { r: "4", fill: CK.K.blue, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" });
      var dotV = el("circle", { r: "4.5", fill: CK.K.orange, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" });
      s.appendChild(hair); s.appendChild(dotP); s.appendChild(dotI); s.appendChild(dotV);
      var pad = el("rect", { x: L, y: T, width: W - L - R, height: H - T - B + 5 + STRIP, fill: "#fff", "fill-opacity": "0" });
      s.appendChild(pad);
      var dots = [[dotP, putPts], [dotI, idxPts], [dotV, valPts]];

      function show(clientX) {
        var box = s.getBoundingClientRect();
        if (!box.width) return;
        var px = (clientX - box.left) * W / box.width;
        var k2 = Math.max(0, Math.min(n - 1, Math.round((px - L) / step)));
        var r = rows[k2];
        hair.setAttribute("x1", valPts[k2][0].toFixed(1)); hair.setAttribute("x2", valPts[k2][0].toFixed(1)); hair.setAttribute("visibility", "visible");
        dots.forEach(function (d) {
          d[0].setAttribute("cx", d[1][k2][0].toFixed(1)); d[0].setAttribute("cy", d[1][k2][1].toFixed(1)); d[0].setAttribute("visibility", "visible");
        });
        if (read) read.textContent = monthName(r.key, true) + ": " + usd(r.put) + " put in. " + sym + " " + usd(r.value) + ", " + idx + " " + usd(r.index) +
          ". Rung: " + RUNGS[r.tier] + ".";
      }
      function hide() {
        hair.setAttribute("visibility", "hidden");
        dots.forEach(function (d) { d[0].setAttribute("visibility", "hidden"); });
        if (read) read.textContent = resting(S);
      }
      pad.addEventListener("pointermove", function (e) { show(e.clientX); });
      pad.addEventListener("pointerdown", function (e) { show(e.clientX); });
      pad.addEventListener("pointerleave", hide);
      pad.addEventListener("pointercancel", hide);
    });

    if (read) read.textContent = resting(S);
  }

  /* The same log scale for both charts: from just under the first month's
     money to just over the largest of the four holdings. */
  function scaleFor(all) {
    var top = 0, bottom = Infinity;
    all.forEach(function (rows) {
      rows.forEach(function (r) { top = Math.max(top, r.value, r.index, r.put); bottom = Math.min(bottom, r.value, r.index, r.put); });
    });
    var lo = Math.pow(10, Math.floor(lg10(bottom) * 4) / 4) * 0.85, hi = top * 1.6, grid = [];
    for (var p = Math.ceil(lg10(lo)); Math.pow(10, p) <= hi; p++) grid.push(Math.pow(10, p));
    return { lo: lo, hi: hi, grid: grid };
  }
  function lg10(v) { return Math.log(v) / Math.LN10; }

  /* The table and the paragraphs under the charts, from what was worked out. */
  function write(out, monthly, sums, asOf) {
    var A = sums.SSO, B = sums.QLD;
    var row = function (name, sub, fn) {
      return "<tr><td>" + name + (sub ? '<span class="ix-sub">' + sub + "</span>" : "") + "</td>" +
        [A, B].map(function (S) { var v = fn(S); return "<td" + (v.cls ? ' class="' + v.cls + '"' : "") + ">" + v.t + (v.sub ? '<span class="ix-sub">' + v.sub + "</span>" : "") + "</td>"; }).join("") + "</tr>";
    };
    var fall = function (low, lead) {
      return low.g < -0.0005 ? { t: "−" + pct1(low.g), sub: (lead || "") + monthName(low.key), cls: "neg" } : { t: "Never under", sub: lead ? lead.replace(/, $/, "") : "" };
    };
    var wrap = tag("div", "table-scroll");
    wrap.style.marginTop = "40px";
    wrap.innerHTML = '<table class="annual falls dp-table sn-table"><caption>US$' + commas(monthly) + " into each fund on the first trading day of every month, from " + monthName(A.first) +
      " to " + monthName(A.last) + ", in US dollars, with distributions put back in. Valued at Yahoo Finance's latest price" + (asOf ? ", as at " + asOf + " Sydney time" : "") + ".</caption>" +
      "<thead><tr><th></th><th>SSO</th><th>QLD</th></tr></thead><tbody>" +
      row("Put in", A.n + " buys", function (S) { return { t: "$" + commas(S.put) }; }) +
      row("Worth now, by the ladder", null, function (S) { return { t: "$" + commas(S.value), sub: "$" + commas(S.inShares) + " in shares, $" + commas(S.cash) + " in reserve" }; }) +
      row("The same money in the unleveraged fund", "the same dollars on the same days", function (S) { return { t: "$" + commas(S.index), sub: "in " + S.idx }; }) +
      row("Furthest under the money put in", null, function (S) { return fall(S.low); }) +
      row("The unleveraged fund's furthest under", null, function (S) { return fall(S.idxLow, S.idx + ", "); }) +
      "</tbody></table>";
    out.appendChild(wrap);

    // what each fund made of the money, and what the unleveraged fund made of the same money
    var made = function (S, lead) {
      return lead + " " + usd(S.put) + " into " + usd(S.value) + ", " + times(S.value / S.put) + " times the money put in. The same money in " + S.idx +
        " on the same days came to " + usd(S.index) + ", " + times(S.index / S.put) + " times.";
    };
    var p1 = tag("p");
    p1.style.marginTop = "34px";
    p1.textContent = made(A, "SSO turned") + " " + made(B, "QLD turned its");
    out.appendChild(p1);

    // the price of that: how far under the money put in each one went
    var low = function (S) {
      if (!(S.low.g < -0.0005)) return S.sym + " was never worth less than the money put in at a month's end.";
      var words = S.sym + " was furthest under the money put in at the end of " + monthName(S.low.key) + ", by " + pct1(S.low.g) + ". ";
      if (!(S.idxLow.g < -0.0005)) return words + S.idx + " was never under it at a month's end.";
      return words + S.idx + "'s furthest was " + pct1(S.idxLow.g) +
        (S.idxLow.key === S.low.key ? ", the same month." : ", at the end of " + monthName(S.idxLow.key) + ".");
    };
    var p2 = tag("p");
    p2.textContent = "Neither got there smoothly. " + low(A) + " " + low(B) +
      " The shading on each chart is the months SSO or QLD was worth less than the money put in.";
    out.appendChild(p2);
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

    var wanted = [];
    FUNDS.forEach(function (f) { wanted.push(f[0], f[2]); });
    Promise.all(wanted.map(function (sym) { return LIVE.series(sym); })).then(function (got) {
      var keys = got.every(function (g) { return !!g; }) ? monthsOf(got) : null;
      if (!keys) {
        say(state, "Yahoo Finance did not send a full price history for all four funds just now, so there is nothing to draw. Nothing is stored here to fall back on. Loading the page again usually brings it.");
        return;
      }
      var by = {};
      wanted.forEach(function (sym, i) { by[sym] = got[i]; });
      var runs = {}, sums = {};
      FUNDS.forEach(function (f) {
        runs[f[0]] = run(by[f[0]], by[f[2]], keys, monthly);
        sums[f[0]] = summary(runs[f[0]], f[0], f[2]);
      });
      var scale = scaleFor(FUNDS.map(function (f) { return runs[f[0]]; }));
      say(state, "");
      var from = document.getElementById("sn-from"), each = document.getElementById("sn-monthly");
      if (from) from.textContent = monthName(sums.SSO.first);
      if (each) each.textContent = "US$" + commas(monthly);
      var figs = document.getElementById("sn-figs"), words = document.getElementById("sn-words");
      if (figs) figs.hidden = false;
      if (words) words.hidden = false;
      FUNDS.forEach(function (f, i) { paint(hosts[i], document.getElementById(f[1] + "-read"), runs[f[0]], sums[f[0]], scale); });
      out.innerHTML = "";
      var asOf = "";
      try { if (LIVE.asOfLabel && by.QLD.asOf) asOf = LIVE.asOfLabel(by.QLD.asOf) || ""; } catch (e) { asOf = ""; }
      write(out, monthly, sums, asOf);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
