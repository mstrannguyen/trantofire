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
   below): each month's last close and highest close before the fund
   existed, as a multiple of the fund's first real month-end close. They are
   history, and Yahoo has no such prices to send. Every other price is Yahoo
   Finance's monthly history for the six funds, read through TTF_LIVE.series
   on every load: each month's last close, each month's highest price, and
   each month's close adjusted for distributions, all on today's share
   count. The right-hand end is the latest price Yahoo has, so the charts
   run to today without anyone editing them. If any of the six histories
   does not arrive, or arrives with a hole, a price that cannot be right or
   no adjusted prices, or if UPRO's or TQQQ's does not begin in the month
   its rebuilt months lead up to, nothing is drawn and the page says so.
   There is no stored copy of the real prices to fall back on.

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

  /* UPRO and TQQQ before they existed. For each month from `from` to the
     month before `first`, the fund's first real month: the last close and the
     highest close of the rebuilt fund, as multiples of the real fund's close
     at the end of `first`. June 2006 is counted from the 21st, the day SSO
     and QLD began. To seven significant figures.

     The sum, day by day on the index fund's adjusted closes from Yahoo
     Finance: yesterday's value times (1 + 3 x the index fund's move - the
     day's cost), where the day's cost is (0.95% + 2 x (the federal funds
     rate + the spread)) / 252. The federal funds rate is the yearly average
     from the Economic Report of the President: 4.97% in 2006, 5.02, 1.92,
     0.16, and 0.18 in 2010. The spread is 0.530% for UPRO and 0.471% for
     TQQQ. The rebuilt fund is then scaled to meet the real one at its first
     close, 25 June 2009 for UPRO and 11 February 2010 for TQQQ.

     Run over the years the real funds have traded, to the end of 2025, the
     same sum multiplies 102.0 times for UPRO, as the real fund did, and its
     falls of 2011, 2018, 2020 and 2022 come out within two thirds of a point
     of the real ones. TQQQ's check is on the Strategy page and in
     js/dca.js, and these TQQQ months are that series. */
  var REBUILT = {
    UPRO: { index: "SPY", from: "2006-06", first: "2009-06",
      close: [
      6.066004, 6.066573, 6.39435, 6.851822, 7.434786, 7.794251, 8.026197, 8.301701,
      7.704065, 7.854071, 8.845847, 9.65798, 9.100464, 8.128948, 8.240844, 9.109178,
      9.332474, 8.067218, 7.665779, 6.24562, 5.702519, 5.432788, 6.16771, 6.385783,
      4.842034, 4.632468, 4.783114, 3.325025, 1.57029, 1.124353, 1.086424, 0.8087231,
      0.5577016, 0.6695448, 0.8685804, 1.010506],
      high: [
      6.067453, 6.137475, 6.430108, 6.883031, 7.608011, 7.886003, 8.189779, 8.361766,
      8.645054, 8.107966, 9.102219, 9.692917, 9.796977, 9.888182, 8.775361, 9.205575,
      9.781905, 8.834209, 8.59562, 7.462659, 6.545602, 5.80647, 6.356849, 6.787541,
      6.428565, 4.886311, 5.040227, 4.692871, 3.330268, 1.744616, 1.12714, 1.203784,
      0.9364877, 0.7686058, 0.8685804, 1.037949] },
    TQQQ: { index: "QQQ", from: "2006-06", first: "2010-02",
      close: [
      1.854087, 1.595117, 1.803536, 2.036651, 2.304614, 2.514332, 2.345909, 2.460897,
      2.299653, 2.297918, 2.671613, 2.891472, 2.892468, 2.834108, 3.004562, 3.452675,
      4.147037, 3.249028, 3.180993, 2.117901, 1.797224, 1.848673, 2.280337, 2.672863,
      1.928198, 1.925635, 1.978221, 1.114561, 0.5707751, 0.3621016, 0.3654438, 0.3283594,
      0.2716606, 0.3478074, 0.4924315, 0.5329402, 0.5746115, 0.723159, 0.7482294, 0.8758843,
      0.7880224, 0.9400663, 1.088178, 0.8798839],
      high: [
      1.882511, 1.886215, 1.809965, 2.064928, 2.34893, 2.645412, 2.574279, 2.698828,
      2.66944, 2.451485, 2.782261, 2.891472, 2.940879, 3.389959, 3.058814, 3.488823,
      4.147037, 4.053442, 3.472171, 3.066524, 2.182181, 1.998429, 2.338347, 2.687092,
      2.753056, 2.021782, 2.281434, 1.904423, 1.079073, 0.6150724, 0.3976338, 0.4248625,
      0.4161296, 0.388062, 0.4924315, 0.5329402, 0.6049739, 0.7298625, 0.7717718, 0.9027788,
      0.9372836, 1.012251, 1.122731, 1.144695] }
  };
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

  /* The months one fund has, oldest first and no earlier than `from` if that
     is given, or null if its history cannot be trusted. Three things rule it
     out.

     A hole: a month missing between two others.

     A bad print: a month-end close more than `gap` times both its
     neighbours, or under both by as much. A price from the wrong side of a
     share split is the usual cause and comes out near twice its neighbours
     or more. For SSO, QLD, SPY and QQQ the gap is 1.5: across their real
     history the widest is about 1.3 times. A 3x fund moves further in a
     month. In March 2020 the month-ends either side of TQQQ's close were
     both at least 1.46 times it, and that was a real price, so UPRO and
     TQQQ are held to 1.75.

     No adjusted prices. An adjusted close is the close with later
     distributions taken off, so it is never above the close, and for the
     oldest month it is below it: all six funds have paid distributions. If
     the oldest month's two prices are the same, Yahoo sent the history
     without the adjustment, and the figures would leave distributions out
     while the page says they are counted. */
  function monthsOf(s, from, gap) {
    gap = gap || 1.5;
    if (!s || !s.months || !s.total) return null;
    var keys = Object.keys(s.months).filter(function (k) { return s.months[k] > 0 && s.total[k] > 0 && (!from || k >= from); }).sort();
    if (keys.length < 13) return null;
    for (var i = 1; i < keys.length; i++) if (keys[i] !== nextKey(keys[i - 1])) return null;
    if (!(s.total[keys[0]] < s.months[keys[0]] * 0.995)) return null;
    for (var n = 0; n < keys.length; n++) {
      if (s.total[keys[n]] > s.months[keys[n]] * 1.005) return null;
      if (n === 0 || n === keys.length - 1) continue;
      var fields = [s.months, s.total];
      for (var f = 0; f < fields.length; f++) {
        var c = fields[f][keys[n]], p = fields[f][keys[n - 1]], q = fields[f][keys[n + 1]];
        if ((c > p * gap && c > q * gap) || (c < p / gap && c < q / gap)) return null;
      }
    }
    return keys;
  }

  /* A 3x fund's history with its rebuilt months put in front, scaled to the
     real fund's first month-end. */
  function extend(s, R) {
    var c = s.months[R.first], a = s.total[R.first];
    var out = { months: {}, highs: {}, total: {}, asOf: s.asOf };
    Object.keys(s.months).forEach(function (k) {
      out.months[k] = s.months[k];
      out.total[k] = s.total[k];
      out.highs[k] = (s.highs && s.highs[k]) || 0;
    });
    var k = R.from;
    for (var i = 0; i < R.close.length; i++, k = nextKey(k)) {
      out.months[k] = R.close[i] * c;
      out.highs[k] = R.high[i] * c;
      out.total[k] = R.close[i] * a;
    }
    return out;
  }

  /* The months every line runs over, from the month SSO and QLD began to the
     last month all six have, and the six histories with UPRO's and TQQQ's
     rebuilt months in front of their real ones. Null if any history cannot
     be trusted or if one is more than a month behind the newest.

     SSO and QLD must begin in the month the rebuilt months start, and UPRO
     and TQQQ in the month they lead up to. A history that begins anywhere
     else arrived cut short, or is not the fund it should be.

     SSO, QLD, UPRO and TQQQ are checked over every real month they have.
     SPY and QQQ are checked from the charts' first month, which is all of
     theirs that is used. The rebuilt months are typed above and are not
     checked. */
  function shared(by) {
    var first = "", own = {}, series = {}, split = {}, i, f;
    for (i = 0; i < FUNDS.length; i++) {
      f = FUNDS[i];
      var R = REBUILT[f[3]], two = monthsOf(by[f[0]]), real = monthsOf(by[f[3]], null, 1.75);
      if (!R || !two || !real || two[0] !== R.from || real[0] !== R.first) return null;
      var rebuilt = [];
      for (var k = R.from; rebuilt.length < R.close.length; k = nextKey(k)) rebuilt.push(k);
      if (R.high.length !== R.close.length || nextKey(rebuilt[rebuilt.length - 1]) !== R.first) return null;
      own[f[0]] = two; series[f[0]] = by[f[0]];
      own[f[3]] = rebuilt.concat(real); series[f[3]] = extend(by[f[3]], R); split[f[3]] = R.first;
      if (two[0] > first) first = two[0];
    }
    var last = "", newest = "";
    for (i = 0; i < FUNDS.length; i++) {
      f = FUNDS[i];
      own[f[2]] = monthsOf(by[f[2]], first); series[f[2]] = by[f[2]];
      var three = [f[0], f[2], f[3]];
      for (var n = 0; n < 3; n++) {
        var mine = own[three[n]];
        if (!mine || mine[0] !== first) return null;
        var z = mine[mine.length - 1];
        if (!last || z < last) last = z;
        if (z > newest) newest = z;
      }
    }
    if (last !== newest && nextKey(last) !== newest) return null;
    var keys = [];
    for (var m = first; m <= last; m = nextKey(m)) keys.push(m);
    if (keys.length < 13) return null;
    return { keys: keys, series: series, split: split };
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
      var prev = keys[i - 1], price = s.months[prev], price3 = t.months[prev];
      high = Math.max(high, s.highs[prev] || 0, price);
      high3 = Math.max(high3, t.highs[prev] || 0, price3);
      var tier = E.tierFor(price / high - 1), tier3 = E.tierFor(price3 / high3 - 1);
      cash += monthly; cash3 += monthly; put += monthly;
      var spend = cash * tier.pct, spend3 = cash3 * tier3.pct;
      cash -= spend; cash3 -= spend3;
      own += spend / s.total[prev];
      other += spend / x.total[prev];
      tri += spend3 / t.total[prev];
      var k = keys[i];
      rows.push({ key: k, tier: tier.n, put: put, cash: cash,
                  value: own * s.total[k] + cash, index: other * x.total[k] + cash, tri: tri * t.total[k] + cash3 });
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
    var mine = lowest(rows, "value"), theirs = lowest(rows, "index"), third = lowest(rows, "tri");
    return { sym: sym, idx: idx, tri: tri, n: rows.length, put: last.put, value: last.value, inShares: last.value - last.cash,
             cash: last.cash, index: last.index, triValue: last.tri, low: mine.low, idxLow: theirs.low, triLow: third.low,
             first: rows[0].key, last: last.key };
  }

  function resting(S) {
    return usd(S.put) + " put in since " + monthName(S.first) + ". " + S.sym + " " + usd(S.value) + ", " + S.idx + " " + usd(S.index) + ", " + S.tri + " " + usd(S.triValue) + ".";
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
        ", beside the same money in " + idx + " and the same ladder in " + tri + ", log scale. " + usd(S.put) + " put in is worth " + usd(S.value) + " in " + sym + ", " +
        usd(S.index) + " in " + idx + " and " + usd(S.triValue) + " in " + tri + ". " + tri + " is rebuilt from " + idx + " before " + monthName(S.split) + "." +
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
      for (var c0 = 0; c0 < n; c0++) if (rows[c0].key === S.split) { cut = c0; break; }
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
      var triPts = rows.map(function (r, i) { return [xf(i), yf(r.tri)]; });
      var valPts = rows.map(function (r, i) { return [xf(i), yf(r.value)]; });
      var path = function (pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); };
      CK.area(s, valPts, H - B, CK.K.orange, 0.13);
      s.appendChild(el("path", { d: path(putPts), fill: "none", stroke: CK.K.grey, "stroke-width": "1.75", "stroke-linejoin": "round", "stroke-linecap": "round" }));
      s.appendChild(el("path", { d: path(idxPts), fill: "none", stroke: CK.K.blue, "stroke-width": "1.75", "stroke-dasharray": "5 3", "stroke-linejoin": "round" }));
      s.appendChild(el("path", { d: path(triPts), fill: "none", stroke: CK.K.cyan, "stroke-width": "1.75", "stroke-linejoin": "round", "stroke-linecap": "round" }));
      s.appendChild(el("path", { d: path(valPts), fill: "none", stroke: CK.K.orange, "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round" }));

      // where each line ends, named in the right-hand gutter
      var lastV = valPts[n - 1], lastI = idxPts[n - 1], lastP = putPts[n - 1], lastT = triPts[n - 1];
      s.appendChild(el("circle", { cx: lastP[0], cy: lastP[1], r: "3", fill: CK.K.grey, stroke: CK.K.card, "stroke-width": "1.5" }));
      s.appendChild(el("circle", { cx: lastI[0], cy: lastI[1], r: "3.5", fill: CK.K.blue, stroke: CK.K.card, "stroke-width": "1.5" }));
      s.appendChild(el("circle", { cx: lastT[0], cy: lastT[1], r: "3.5", fill: CK.K.cyan, stroke: CK.K.card, "stroke-width": "1.5" }));
      CK.mark(s, lastV[0], lastV[1], CK.K.orange, 4);
      var ends = CK.spread([
        { y: lastV[1], h: 14, t: sym + " " + short(S.value), c: CK.txt(CK.K.orange), w: "600" },
        { y: lastI[1], h: 14, t: idx + " " + short(S.index), c: CK.txt(CK.K.blue), w: "600" },
        { y: lastT[1], h: 14, t: tri + " " + short(S.triValue), c: CK.txt(CK.K.cyan), w: "600" },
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
                    (CK.crosses(bb, [valPts, idxPts, putPts, triPts]) ? 3 : 0);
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
      var dotT = el("circle", { r: "4", fill: CK.K.cyan, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" });
      var dotV = el("circle", { r: "4.5", fill: CK.K.orange, stroke: CK.K.card, "stroke-width": "2", visibility: "hidden" });
      s.appendChild(hair); s.appendChild(dotP); s.appendChild(dotI); s.appendChild(dotT); s.appendChild(dotV);
      var pad = el("rect", { x: L, y: T, width: W - L - R, height: H - T - B + 5 + STRIP, fill: "#fff", "fill-opacity": "0" });
      s.appendChild(pad);
      var dots = [[dotP, putPts], [dotI, idxPts], [dotT, triPts], [dotV, valPts]];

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
        if (read) read.textContent = monthName(r.key, true) + ": " + usd(r.put) + " put in. " + sym + " " + usd(r.value) + ", " + idx + " " + usd(r.index) + ", " + tri + " " + usd(r.tri) +
          (r.key < S.split ? " (rebuilt)" : "") + ". " + sym + "'s rung: " + RUNGS[r.tier] + ".";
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
      rows.forEach(function (r) { top = Math.max(top, r.value, r.index, r.tri, r.put); bottom = Math.min(bottom, r.value, r.index, r.tri, r.put); });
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
    var lowTri = function (S) {
      if (!(S.triLow.g < -0.0005)) return S.tri + " was never worth less than the money put in at a month's end.";
      return S.tri + " was furthest under the money put in at the end of " + monthName(S.triLow.key) + ", by " + pct1(S.triLow.g) + ".";
    };
    var p3 = tag("p");
    p3.textContent = "The teal line on each chart is the same ladder and the same US$" + commas(monthly) + " a month in the 3× fund on the same index, " +
      A.tri + " beside " + A.sym + " and " + B.tri + " beside " + B.sym + ". Neither fund existed in " + A.first.slice(0, 4) + ". " +
      A.tri + " began in " + monthName(A.split) + " and " + B.tri + " in " + monthName(B.split) + ". Left of the dotted line each is rebuilt from " + A.idx + " or " + B.idx +
      " as three times each day's move, less what the fund costs to run, so nobody lived through that part of the line. " +
      "Worked out that way, " + A.tri + " turned the " + usd(A.put) + " into " + usd(A.triValue) + ", " + times(A.triValue / A.put) + " times the money put in, and " +
      B.tri + " turned it into " + usd(B.triValue) + ", " + times(B.triValue / B.put) + " times. " +
      lowTri(A) + " " + lowTri(B) + " " +
      "Over these months " + A.tri + "'s price fell as much as " + pct1(A.triFall.g) + " between one month's end and a later one, and " + A.sym + "'s as much as " + pct1(A.fall.g) + ". " +
      B.tri + "'s fell as much as " + pct1(B.triFall.g) + ", and " + B.sym + "'s as much as " + pct1(B.fall.g) + "." +
      (A.tri22 && B.tri22 ? " A single year can take much of it back. In 2022 the " + A.tri + " holding went from " + usd(A.tri22[0]) + " to " + usd(A.tri22[1]) +
        ", and the " + B.tri + " holding from " + usd(B.tri22[0]) + " to " + usd(B.tri22[1]) + "." : "");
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
    FUNDS.forEach(function (f) { wanted.push(f[0], f[2], f[3]); });
    Promise.all(wanted.map(function (sym) { return LIVE.series(sym); })).then(function (got) {
      var by = {};
      wanted.forEach(function (sym, i) { by[sym] = got[i]; });
      var span = got.every(function (g) { return !!g; }) ? shared(by) : null;
      if (!span) {
        say(state, "Yahoo Finance did not send a full price history for all six funds just now, so there is nothing to draw. Nothing is stored here to fall back on. Loading the page again usually brings it.");
        return;
      }
      var keys = span.keys, ser = span.series;
      var runs = {}, sums = {};
      FUNDS.forEach(function (f) {
        var s = ser[f[0]], t = ser[f[3]];
        runs[f[0]] = run(s, ser[f[2]], t, keys, monthly);
        sums[f[0]] = summary(runs[f[0]], f[0], f[2], f[3]);
        sums[f[0]].split = span.split[f[3]];
        // what the 3x holding was worth at the end of 2021 and of 2022, said only if it fell by a third or more
        var y21 = null, y22 = null;
        runs[f[0]].forEach(function (r) { if (r.key === "2021-12") y21 = r.tri; if (r.key === "2022-12") y22 = r.tri; });
        sums[f[0]].tri22 = y21 > 0 && y22 > 0 && y22 < y21 * 0.67 ? [y21, y22] : null;
        sums[f[0]].fall = deepest(s, keys);
        sums[f[0]].triFall = deepest(t, keys);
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
