/* Home page, "How it works": the ladder every month since SSO and QLD began,
   three funds on each index side by side.

   Two charts, one for each index: SPY, SSO and UPRO on the S&P 500, and QQQ,
   QLD and TQQQ on the Nasdaq-100. Each starts with nothing and puts the
   month's contribution into one fund on the first trading day of every
   month, from the first full month SSO and QLD traded to the month the page
   is opened in, spent by the ladder. Orange is what SSO or QLD was worth at
   each month's end, shares and reserve together. The dashed blue line is the
   same dollars spent on the same days on the unleveraged fund on the same
   index, SPY beside SSO and QQQ beside QLD, with the same reserve beside it.
   The teal line is the same ladder and the same monthly amount in the 3x
   fund on the same index, UPRO beside SSO and TQQQ beside QLD. The grey line
   is the money put in.

   EVERY LINE STARTS WHEN SSO AND QLD BEGAN (6 Dec 2026, the owner's call).
   UPRO only began on 25 June 2009 and TQQQ on 11 February 2010, so before
   those days each is rebuilt from its index fund, the way the Strategy page
   rebuilds TQQQ back to 2000 (js/dca.js): three times each day's move of
   SPY's or QQQ's adjusted close, less 0.95% a year for the fee, and less
   twice the sum of the federal funds rate and a spread for what the swaps
   cost. The spread is the one that makes the same sum, run from the fund's
   first day to the end of 2025, land on the real fund's result: 0.530% a
   year for UPRO, and 0.471% for TQQQ, which is the Strategy page's figure.
   A dotted line on each chart marks the fund's first month, as on Strategy.
   UPRO and TQQQ are there for comparison and are not part of the plan.

   THE ONLY NUMBERS HELD IN THIS FILE are those rebuilt months (REBUILT
   below): each month's last close and highest close up to the month the
   fund began, as a multiple of the real fund's close at the end of its
   first full month. They are history, and Yahoo has no such prices to send.
   Every other price is Yahoo Finance's monthly history for the six funds,
   read through TTF_LIVE.series on every load: each month's last close, each
   month's highest price, and each month's close adjusted for distributions,
   all on today's share count. The right-hand end is the latest price Yahoo
   has, so the charts run to today without anyone editing them.

   WHEN A HISTORY CANNOT BE USED. SSO, QLD, SPY and QQQ are all or nothing,
   as they were before the 3x funds were added: if one of the four does not
   arrive, or arrives with a hole, a price that cannot be right or no
   adjusted prices, nothing is drawn and the page says so. UPRO and TQQQ
   are not allowed to take the charts down with them. If one of them cannot
   be used, its chart is drawn without the teal line and one line on the
   page says which fund and why. The first version of 6 Dec 2026 drew
   nothing unless all six passed, and it also expected each history to begin
   in an exact month. On the live site that left the block empty the day it
   went up. There is no stored copy of the real prices to fall back on.

   THE RULES ARE NOT WRITTEN HERE. The share of the cash comes from
   TTF_ENGINE.tierFor, the same function the Progress page runs, and the
   contribution comes from js/config.js.

   Each buy is sized and filled at the last close before it, which is the
   close of the month before, as in the two charts of 2022 above it on the
   page (js/dips.js). That close is measured against the highest price the
   fund had traded up to then. For UPRO and TQQQ the rebuilt months count,
   so their highs of 2007 stand as the record for years after the real funds
   began. SPY and QQQ have no ladder of their own: they get the dollars the
   ladder spent on SSO or QLD, on the same days, so the only difference
   between the orange line and the blue one is the fund. UPRO and TQQQ run
   the ladder on their own prices and keep their own reserve. Fractions of a
   share are allowed.

   DISTRIBUTIONS ARE COUNTED, which the charts of 2022 do not do. Every buy
   grows by Yahoo's adjusted close, which is the price with each distribution
   put back into the fund that paid it. Over twenty years they add up, and
   SPY and QQQ pay more of them than the leveraged funds, so leaving them out
   would flatter the leveraged side. The rebuilt months are made from the
   index fund's adjusted closes, so they count them too. The rung is still
   read off the plain price, as everywhere on the site. Interest on the
   reserve, brokerage, currency and tax are left out.

   The page prints figures these charts work out: the two captions, the
   table under the charts and the three paragraphs after it. They are built
   here, so they always belong to the prices that were read. SSO and QLD are
   shown by the ladder only: the block does not work out either fund bought
   without it. The table is kept to five rows: what went in, what each fund
   and its unleveraged fund are worth, and how far under each one went. The
   3x funds' results are in the captions and the third paragraph, which also
   gives how far under the money put in each went and how far each leveraged
   fund's price fell. The month of the first buy and the monthly amount in
   the paragraph above the charts are set here too.

   Orange is the fund and blue is what it is measured against, as everywhere
   on the site, and the unleveraged fund's line is dashed as it is on
   Progress. Teal is 3x, as on the leverage chart. The strip along the foot
   of each chart is the rung each month's SSO or QLD buy was on, in the tier
   colours. Pure SVG through js/chartkit.js, drawn at the width it is shown
   at. Moving a pointer or a finger across a chart reads out the month under
   it. */
(function () {
  "use strict";

  var CK = window.TTF_CHART, E = window.TTF_ENGINE, LIVE = window.TTF_LIVE, CFG = window.TTF;
  // the fund, where its chart goes, the unleveraged fund on the same index, and the 3x fund on it (a comparison)
  var FUNDS = [["SSO", "sn-sso", "SPY", "UPRO"], ["QLD", "sn-qld", "QQQ", "TQQQ"]];

  /* UPRO and TQQQ before they existed. For each month from `from` to
     `first`, the month the fund began: the last close and the highest close
     of the rebuilt fund, as multiples of the real fund's close at the end of
     `anchor`, its first full month. June 2006 is counted from the 21st, the
     day SSO and QLD began. To seven significant figures.

     The month the fund began is in here too, with its real days in it
     (UPRO's from 25 June 2009, TQQQ's from 11 February 2010), so the page
     takes nothing from Yahoo before `anchor`. Yahoo's monthly history may
     or may not carry a bar for a fund's first part month, and this way it
     does not matter which.

     The sum, day by day on the index fund's adjusted closes from Yahoo
     Finance: yesterday's value times (1 + 3 x the index fund's move - the
     day's cost), where the day's cost is (0.95% + 2 x (the federal funds
     rate + the spread)) / 252. The federal funds rate is the yearly average
     from the Economic Report of the President: 4.97% in 2006, 5.02, 1.92,
     0.16, and 0.18 in 2010. The spread is 0.530% for UPRO and 0.471% for
     TQQQ. The rebuilt fund is then scaled to meet the real one at its first
     close.

     Run over the years the real funds have traded, to the end of 2025, the
     same sum multiplies 102.0 times for UPRO, as the real fund did, and its
     falls of 2011, 2018, 2020 and 2022 come out within two thirds of a point
     of the real ones. TQQQ's check is on the Strategy page and in
     js/dca.js, and these TQQQ months are that series. */
  var REBUILT = {
    UPRO: { index: "SPY", from: "2006-06", first: "2009-06", anchor: "2009-07",
      close: [
      4.965074, 4.96554, 5.233828, 5.608273, 6.085433, 6.379659, 6.569509, 6.795011,
      6.305841, 6.428622, 7.240399, 7.905136, 7.448805, 6.65361, 6.745199, 7.455937,
      7.638706, 6.603085, 6.274503, 5.112092, 4.667558, 4.446782, 5.048322, 5.226816,
      3.963244, 3.791713, 3.915018, 2.72156, 1.285295, 0.9202918, 0.8892474, 0.6619465,
      0.4564834, 0.5480279, 0.7109402, 0.8271075, 0.8185083],
      high: [
      4.96626, 5.023574, 5.263096, 5.633817, 6.227219, 6.454758, 6.703401, 6.844175,
      7.076048, 6.636437, 7.450242, 7.933733, 8.018906, 8.093558, 7.182705, 7.534839,
      8.00657, 7.230872, 7.035586, 6.108248, 5.357629, 4.752644, 5.203133, 5.555658,
      5.261833, 3.999486, 4.125467, 3.841153, 2.725852, 1.427983, 0.922573, 0.9853071,
      0.7665229, 0.6291101, 0.7109402, 0.8495698, 0.8942063] },
    TQQQ: { index: "QQQ", from: "2006-06", first: "2010-02", anchor: "2010-03",
      close: [
      1.488234, 1.280364, 1.447657, 1.634773, 1.849861, 2.018197, 1.883008, 1.975306,
      1.84588, 1.844486, 2.144443, 2.320919, 2.321719, 2.274875, 2.411694, 2.771384,
      3.328733, 2.607921, 2.553311, 1.699991, 1.442591, 1.483888, 1.830375, 2.145447,
      1.547721, 1.545664, 1.587873, 0.8946331, 0.4581482, 0.2906507, 0.2933334, 0.2635667,
      0.2180558, 0.2791771, 0.3952636, 0.427779, 0.4612276, 0.5804633, 0.6005867, 0.7030525,
      0.6325277, 0.7545699, 0.8734559, 0.7062628, 0.8026774],
      high: [
      1.511049, 1.514022, 1.452818, 1.657471, 1.885433, 2.123412, 2.066315, 2.166288,
      2.142699, 1.967752, 2.233258, 2.320919, 2.360577, 2.721043, 2.45524, 2.800399,
      3.328733, 3.253606, 2.787033, 2.461429, 1.751587, 1.604094, 1.876938, 2.156868,
      2.209815, 1.622839, 1.831255, 1.528637, 0.8661475, 0.4937047, 0.3191717, 0.3410275,
      0.3340178, 0.3114886, 0.3952636, 0.427779, 0.4855988, 0.5858441, 0.6194837, 0.7246401,
      0.7523363, 0.8125111, 0.9011911, 0.9188205, 0.8174209] }
  };
  var GAP3 = 1.75;     // how far a 3x fund's month-end may sit from both its neighbours and still be believed
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var LOSS = "var(--loss)";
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

  /* A 3x fund over the months the charts run: its rebuilt months up to the
     month it began, then Yahoo's real ones from `anchor` on. Returns
     { series, split }, or { why } with a few plain words on what was wrong,
     and then that chart is drawn without its teal line.

     The real months get the same three checks as the four funds, with a
     wider gap for a bad print: a 3x fund moves further in a month, and in
     March 2020 the month-ends either side of TQQQ's close were both at
     least 1.46 times it, which was a real price. */
  function third(s, R, keys) {
    if (!s || !s.months || !s.total) return { why: "it did not arrive" };
    var first = keys[0], last = keys[keys.length - 1];
    if (first < R.from || first > R.first || last <= R.anchor) return { why: "the charts do not start where its rebuilt months do" };
    var c = s.months[R.anchor], a = s.total[R.anchor];
    if (!(c > 0 && a > 0)) return { why: "it has no price for " + monthName(R.anchor) };
    if (!(a < c * 0.995)) return { why: "it came without adjusted prices" };
    var out = { months: {}, highs: {}, total: {} }, real = [], k;
    for (k = R.anchor; k <= last; k = nextKey(k)) {
      if (!(s.months[k] > 0 && s.total[k] > 0)) return { why: "it has no price for " + monthName(k) };
      if (s.total[k] > s.months[k] * 1.005) return { why: "its adjusted price for " + monthName(k) + " cannot be right" };
      out.months[k] = s.months[k];
      out.total[k] = s.total[k];
      out.highs[k] = Math.max((s.highs && s.highs[k]) || 0, s.months[k]);
      real.push(k);
    }
    for (var n = 1; n < real.length - 1; n++) {
      var fields = [out.months, out.total];
      for (var f = 0; f < fields.length; f++) {
        var v = fields[f][real[n]], p = fields[f][real[n - 1]], q = fields[f][real[n + 1]];
        if ((v > p * GAP3 && v > q * GAP3) || (v < p / GAP3 && v < q / GAP3)) return { why: "its price for " + monthName(real[n]) + " cannot be right" };
      }
    }
    k = R.from;
    for (var i = 0; i < R.close.length; i++, k = nextKey(k)) {
      if (k < first) continue;
      out.months[k] = R.close[i] * c;
      out.highs[k] = R.high[i] * c;
      out.total[k] = R.close[i] * a;
    }
    for (k = first; k <= last; k = nextKey(k)) if (!(out.months[k] > 0 && out.total[k] > 0)) return { why: "it has no price for " + monthName(k) };
    return { series: out, split: R.first };
  }

  /* One index, month by month: the fund by the ladder, the unleveraged fund
     on the same dollars, and the 3x fund by its own ladder. keys[0] is the
     month SSO and QLD began: its close sizes the first buy, on the first
     trading day of keys[1].

     A buy of $X at a month's close is worth $X times the adjusted close now
     over the adjusted close then, which is the shares it bought with every
     distribution since put back in. So each line keeps a count of dollars
     over the adjusted close, and its worth is that count times the adjusted
     close of the month being valued. */
  function run(s, x, t, keys, monthly) {
    var rows = [], high = 0, high3 = 0, cash = 0, cash3 = 0, own = 0, other = 0, tri = 0, put = 0;
    for (var i = 1; i < keys.length; i++) {
      var prev = keys[i - 1], k = keys[i], price = s.months[prev];
      high = Math.max(high, s.highs[prev] || 0, price);
      var tier = E.tierFor(price / high - 1);
      cash += monthly; put += monthly;
      var spend = cash * tier.pct;
      cash -= spend;
      own += spend / s.total[prev];
      other += spend / x.total[prev];
      var row = { key: k, tier: tier.n, put: put, cash: cash, value: own * s.total[k] + cash, index: other * x.total[k] + cash, tri: null };
      if (t) {
        var price3 = t.months[prev];
        high3 = Math.max(high3, t.highs[prev] || 0, price3);
        var tier3 = E.tierFor(price3 / high3 - 1);
        cash3 += monthly;
        var spend3 = cash3 * tier3.pct;
        cash3 -= spend3;
        tri += spend3 / t.total[prev];
        row.tri = tri * t.total[k] + cash3;
      }
      rows.push(row);
    }
    return rows;
  }

  /* The deepest a fund's price fell from one month's end to a later one,
     distributions counted, over the months given, and the month it was
     lowest. */
  function deepest(s, keys) {
    var peak = 0, worst = 0, at = "";
    keys.forEach(function (k) {
      var v = s.total[k];
      if (v > peak) peak = v;
      if (peak > 0 && v / peak - 1 < worst) { worst = v / peak - 1; at = k; }
    });
    return { g: worst, key: at };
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

  function summary(rows, sym, idx, tri) {
    var last = rows[rows.length - 1];
    var mine = lowest(rows, "value"), theirs = lowest(rows, "index");
    return { sym: sym, idx: idx, tri: tri || null, n: rows.length, put: last.put, value: last.value, inShares: last.value - last.cash,
             cash: last.cash, index: last.index, triValue: last.tri, low: mine.low, idxLow: theirs.low, triLow: tri ? lowest(rows, "tri").low : null,
             first: rows[0].key, last: last.key };
  }

  function resting(S) {
    return usd(S.put) + " put in since " + monthName(S.first) + ". " + S.sym + " " + usd(S.value) + ", " + S.idx + " " + usd(S.index) + (S.tri ? ", " + S.tri + " " + usd(S.triValue) : "") + ".";
  }

  function paint(host, read, rows, S, scale) {
    var n = rows.length, sym = S.sym, idx = S.idx, tri = S.tri;

    CK.fit(host, 560, function (W) {
      var H = Math.round(Math.max(270, Math.min(360, W * 0.68)));
      var L = 44, R = 78, T = 12, B = 40, STRIP = 7;
      var el = CK.el;
      var step = (W - L - R) / (n - 1);
      var xf = function (k) { return L + step * k; };
      var lg = function (v) { return Math.log(v) / Math.LN10; };
      var yf = function (v) { return T + (H - T - B) * (1 - (lg(Math.max(v, scale.lo)) - lg(scale.lo)) / (lg(scale.hi) - lg(scale.lo))); };

      var s = CK.svg(host, W, H, sym + ": US$" + commas(rows[0].put) + " a month by the ladder from " + monthName(S.first) + " to " + monthName(S.last) +
        ", beside the same money in " + idx + (tri ? " and the same ladder in " + tri : "") + ", log scale. " + usd(S.put) + " put in is worth " + usd(S.value) + " in " + sym +
        (tri ? ", " + usd(S.index) + " in " + idx + " and " + usd(S.triValue) + " in " + tri + ". " + tri + " is rebuilt from " + idx + " before " + monthName(S.split) + "."
             : " and " + usd(S.index) + " in " + idx + ".") +
        (S.low.g < -0.0005 ? " At its furthest under the money put in, in " + monthName(S.low.key) + ", " + sym + " was " + pct1(S.low.g) + " under." : ""));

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

      // where the real 3x fund begins: left of this line it is rebuilt from the index fund
      var cut = -1;
      for (var c0 = 0; tri && c0 < n; c0++) if (rows[c0].key === S.split) { cut = c0; break; }
      if (cut > 0) {
        var rx = xf(cut).toFixed(1);
        s.appendChild(el("line", { x1: rx, y1: T, x2: rx, y2: H - B, stroke: CK.K.ink, "stroke-opacity": ".35", "stroke-dasharray": "2 4" }));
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

      // the rung each month's SSO or QLD buy was on, along the foot, as one bar with rounded ends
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

      // the lines: the money put in, the unleveraged fund, the 3x fund, then the fund
      var putPts = rows.map(function (r, i) { return [xf(i), yf(r.put)]; });
      var idxPts = rows.map(function (r, i) { return [xf(i), yf(r.index)]; });
      var triPts = tri ? rows.map(function (r, i) { return [xf(i), yf(r.tri)]; }) : null;
      var valPts = rows.map(function (r, i) { return [xf(i), yf(r.value)]; });
      var path = function (pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); };
      CK.area(s, valPts, H - B, CK.K.orange, 0.13);
      s.appendChild(el("path", { d: path(putPts), fill: "none", stroke: CK.K.grey, "stroke-width": "1.75", "stroke-linejoin": "round", "stroke-linecap": "round" }));
      s.appendChild(el("path", { d: path(idxPts), fill: "none", stroke: CK.K.blue, "stroke-width": "1.75", "stroke-dasharray": "5 3", "stroke-linejoin": "round" }));
      if (triPts) s.appendChild(el("path", { d: path(triPts), fill: "none", stroke: CK.K.cyan, "stroke-width": "1.75", "stroke-linejoin": "round", "stroke-linecap": "round" }));
      s.appendChild(el("path", { d: path(valPts), fill: "none", stroke: CK.K.orange, "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round" }));

      // where each line ends, named in the right-hand gutter
      var lastV = valPts[n - 1], lastI = idxPts[n - 1], lastP = putPts[n - 1], lastT = triPts ? triPts[n - 1] : null;
      s.appendChild(el("circle", { cx: lastP[0], cy: lastP[1], r: "3", fill: CK.K.grey, stroke: CK.K.card, "stroke-width": "1.5" }));
      s.appendChild(el("circle", { cx: lastI[0], cy: lastI[1], r: "3.5", fill: CK.K.blue, stroke: CK.K.card, "stroke-width": "1.5" }));
      if (lastT) s.appendChild(el("circle", { cx: lastT[0], cy: lastT[1], r: "3.5", fill: CK.K.cyan, stroke: CK.K.card, "stroke-width": "1.5" }));
      CK.mark(s, lastV[0], lastV[1], CK.K.orange, 4);
      var labels = [
        { y: lastV[1], h: 14, t: sym + " " + short(S.value), c: CK.txt(CK.K.orange), w: "600" },
        { y: lastI[1], h: 14, t: idx + " " + short(S.index), c: CK.txt(CK.K.blue), w: "600" }
      ];
      if (lastT) labels.push({ y: lastT[1], h: 14, t: tri + " " + short(S.triValue), c: CK.txt(CK.K.cyan), w: "600" });
      labels.push({ y: lastP[1], h: 14, t: "In " + short(S.put), c: CK.K.greyText, w: "500" });
      var ends = CK.spread(labels, T + 7, H - B - 7, 2);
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
        var tries = [["middle", 0, 19], ["start", 8, 19], ["end", -8, 19], ["start", 10, 4], ["end", -10, 4], ["middle", 0, -22], ["start", 8, -22], ["end", -8, -22],
                     ["start", 18, 19], ["start", 26, 19], ["start", 34, 19], ["start", 26, 30], ["start", 18, 34], ["start", 34, 34]];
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
                    (CK.crosses(bb, triPts ? [valPts, idxPts, putPts, triPts] : [valPts, idxPts, putPts]) ? 3 : 0);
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
      var dotT = triPts ? el("circle", { r: "4", fill: CK.K.cyan, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" }) : null;
      var dotV = el("circle", { r: "4.5", fill: CK.K.orange, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" });
      s.appendChild(hair); s.appendChild(dotP); s.appendChild(dotI);
      if (dotT) s.appendChild(dotT);
      s.appendChild(dotV);
      var pad = el("rect", { x: L, y: T, width: W - L - R, height: H - T - B + 5 + STRIP, fill: "#fff", "fill-opacity": "0" });
      s.appendChild(pad);
      var dots = triPts ? [[dotP, putPts], [dotI, idxPts], [dotT, triPts], [dotV, valPts]] : [[dotP, putPts], [dotI, idxPts], [dotV, valPts]];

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
          (tri ? ", " + tri + " " + usd(r.tri) + (r.key < S.split ? " (rebuilt)" : "") : "") + ". " + sym + "'s rung: " + RUNGS[r.tier] + ".";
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
     money to just over the largest holding drawn. */
  function scaleFor(all) {
    var top = 0, bottom = Infinity;
    all.forEach(function (rows) {
      rows.forEach(function (r) {
        top = Math.max(top, r.value, r.index, r.put); bottom = Math.min(bottom, r.value, r.index, r.put);
        if (r.tri != null) { top = Math.max(top, r.tri); bottom = Math.min(bottom, r.tri); }
      });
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
      " to " + monthName(A.last) + ", in US dollars, rounded to the nearest dollar, with distributions put back in. Valued at Yahoo Finance's latest price" + (asOf ? ", as at " + asOf + " Sydney time" : "") + ".</caption>" +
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

    // how far under the money put in each one went, which is what the shading shows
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

    // the 3x funds: rebuilt before they existed, what the same ladder made in each, and how far each fell
    var T = [A, B].filter(function (S) { return !!S.tri; });
    if (!T.length) return;
    var two = T.length === 2, U = T[0], V = T[1];
    var lowTri = function (S) {
      if (!(S.triLow.g < -0.0005)) return S.tri + " was never worth less than the money put in at a month's end.";
      return S.tri + " was furthest under the money put in at the end of " + monthName(S.triLow.key) + ", by " + pct1(S.triLow.g) + ".";
    };
    var p3 = tag("p");
    p3.textContent = (two
        ? "The teal line on each chart is the same ladder and the same US$" + commas(monthly) + " a month in the 3× fund on the same index, " +
          U.tri + " beside " + U.sym + " and " + V.tri + " beside " + V.sym + ". Neither fund existed in " + U.first.slice(0, 4) + ". " +
          U.tri + " began in " + monthName(U.split) + " and " + V.tri + " in " + monthName(V.split) + ". Left of the dotted line each is rebuilt from " + U.idx + " or " + V.idx +
          " as three times each day's move, less what the fund costs to run, so nobody lived through that part of the line. " +
          "Worked out that way, " + U.tri + " turned the " + usd(U.put) + " into " + usd(U.triValue) + ", " + times(U.triValue / U.put) + " times the money put in, and " +
          V.tri + " turned it into " + usd(V.triValue) + ", " + times(V.triValue / V.put) + " times. "
        : "The teal line on the " + U.sym + " chart is the same ladder and the same US$" + commas(monthly) + " a month in " + U.tri + ", the 3× fund on the same index. " +
          U.tri + " did not exist in " + U.first.slice(0, 4) + ". It began in " + monthName(U.split) + ", and left of the dotted line it is rebuilt from " + U.idx +
          " as three times each day's move, less what the fund costs to run, so nobody lived through that part of the line. " +
          "Worked out that way, " + U.tri + " turned the " + usd(U.put) + " into " + usd(U.triValue) + ", " + times(U.triValue / U.put) + " times the money put in. ") +
      T.map(lowTri).join(" ") + " " +
      "Over these months " + U.tri + "'s price fell as much as " + pct1(U.triFall.g) + " between one month's end and a later one, and " + U.sym + "'s as much as " + pct1(U.fall.g) + "." +
      (two ? " " + V.tri + "'s fell as much as " + pct1(V.triFall.g) + ", and " + V.sym + "'s as much as " + pct1(V.fall.g) + "." : "") +
      (two && U.tri22 && V.tri22 ? " A single year can take much of it back. In 2022 the " + U.tri + " holding went from " + usd(U.tri22[0]) + " to " + usd(U.tri22[1]) +
          ", and the " + V.tri + " holding from " + usd(V.tri22[0]) + " to " + usd(V.tri22[1]) + "."
        : !two && U.tri22 ? " A single year can take much of it back. In 2022 the " + U.tri + " holding went from " + usd(U.tri22[0]) + " to " + usd(U.tri22[1]) + "." : "");
    out.appendChild(p3);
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
    var thirds = FUNDS.map(function (f) { return f[3]; });
    Promise.all(wanted.concat(thirds).map(function (sym) { return LIVE.series(sym); })).then(function (all) {
      var got = all.slice(0, wanted.length);
      var keys = got.every(function (g) { return !!g; }) ? monthsOf(got) : null;
      if (!keys) {
        say(state, "Yahoo Finance did not send a full price history for all of SSO, QLD, SPY and QQQ just now, so there is nothing to draw. Nothing is stored here to fall back on. Loading the page again usually brings it.");
        return;
      }
      var by = {};
      wanted.forEach(function (sym, i) { by[sym] = got[i]; });

      // each 3x fund, if its history can be used. Nothing in here may stop the charts being drawn.
      var tris = FUNDS.map(function (f, i) {
        try { return third(all[wanted.length + i], REBUILT[f[3]], keys); }
        catch (e) { return { why: "it could not be read" }; }
      });

      function draw(use3) {
        var runs = {}, sums = {};
        FUNDS.forEach(function (f, i) {
          var t = use3 && tris[i].series ? tris[i].series : null, s = by[f[0]];
          runs[f[0]] = run(s, by[f[2]], t, keys, monthly);
          var S = sums[f[0]] = summary(runs[f[0]], f[0], f[2], t ? f[3] : null);
          if (!t) return;
          S.split = tris[i].split;
          S.fall = deepest(s, keys);
          S.triFall = deepest(t, keys);
          // what the 3x holding was worth at the end of 2021 and of 2022, said only if it fell by a third or more
          var y21 = null, y22 = null;
          runs[f[0]].forEach(function (r) { if (r.key === "2021-12") y21 = r.tri; if (r.key === "2022-12") y22 = r.tri; });
          S.tri22 = y21 > 0 && y22 > 0 && y22 < y21 * 0.67 ? [y21, y22] : null;
        });
        var scale = scaleFor(FUNDS.map(function (f) { return runs[f[0]]; }));
        var from = document.getElementById("sn-from"), each = document.getElementById("sn-monthly");
        if (from) from.textContent = monthName(sums.SSO.first);
        if (each) each.textContent = "US$" + commas(monthly);
        var figs = document.getElementById("sn-figs"), words = document.getElementById("sn-words");
        if (figs) figs.hidden = false;
        if (words) words.hidden = false;
        FUNDS.forEach(function (f, i) {
          hosts[i].innerHTML = "";
          paint(hosts[i], document.getElementById(f[1] + "-read"), runs[f[0]], sums[f[0]], scale);
        });
        out.innerHTML = "";
        var asOf = "";
        try { if (LIVE.asOfLabel && by.QLD.asOf) asOf = LIVE.asOfLabel(by.QLD.asOf) || ""; } catch (e) { asOf = ""; }
        write(out, monthly, sums, asOf);
        return sums;
      }

      var left = [];
      try {
        draw(true);
        FUNDS.forEach(function (f, i) { if (!tris[i].series) left.push(f[3] + " (" + tris[i].why + ")"); });
      } catch (e) {
        // the charts as they were before the 3x funds were added
        if (window.console) console.info("[Tran to Fire] the 3x lines could not be drawn:", e && e.message);
        try { draw(false); }
        catch (e2) {
          var figs = document.getElementById("sn-figs"), words = document.getElementById("sn-words");
          if (figs) figs.hidden = true;
          if (words) words.hidden = true;
          say(state, "These two charts could not be drawn just now.");
          return;
        }
        left = FUNDS.map(function (f) { return f[3] + " (it could not be drawn)"; });
      }
      say(state, left.length
        ? "Yahoo Finance's price history for " + left.join(" and for ") + " could not be used just now, so " +
          (left.length > 1 ? "the teal lines are" : "that teal line is") + " left out."
        : "");
      if (left.length === FUNDS.length) noTeal();
    });
  }

  /* With no teal line on either chart, the key should not describe one. */
  function noTeal() {
    var swatch = document.querySelector(".sn-key .snk-tri"), entry = swatch && swatch.parentNode, key = entry && entry.parentNode;
    if (!key) return;
    if (entry.previousSibling && entry.previousSibling.nodeName === "BR") key.removeChild(entry.previousSibling);
    key.removeChild(entry);
    for (var n = key.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && /^\s*Left of the dotted line/.test(n.nodeValue)) {
        if (n.nextSibling && n.nextSibling.nodeName === "BR") key.removeChild(n.nextSibling);
        key.removeChild(n);
        break;
      }
    }
  }

  window.TTF_SINCE = { monthsOf: monthsOf };      // js/years.js checks the same four histories

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
