/* The Performance page: five tiles, what is held, the whole portfolio by
   financial year, every fund's return period by period, and where the money is.

   NOTHING IS STORED HERE. The buys come from js/data.js through the engine and
   the prices come from Yahoo when the page loads, so there is nothing to update
   by hand each month.

   THE SAME FIGURES AS PROGRESS. A fund is worth its shares at the live price
   plus its cash, as E.revalue() has it, and the last day of the walk below is
   set to exactly that. So the total under the table, the tiles, Home's cards and
   Progress's All tab are one sum.

   THE WALK. Each fund is valued at every daily close since its first month: the
   shares it held that day, plus the cash left after the last buy, plus any
   dividend paid since. Interest joins the cash on the day of the next buy, as it
   does in the log.

   A PERIOD'S RETURN is the change in value in it, over what was there at
   the start plus what went in during it. The total row is the same sum from the
   first day, so it is the "return on money in, cash included" of the other
   pages. The periods in a column add up to its total in dollars. They don't
   multiply up to its percentage, because money goes in every month.

   THE EFFECTIVE DRAWDOWN is the biggest fall of everything there was, with the
   cash and the money put in since counted: fall() below. It's the one meaning
   of a fall on this page (since 2 Jan 2027). Strategy's worst fall is a fund's or
   a test's own, with new money left out, so it isn't the same sum.

   THE S&P 500 COLUMN puts the same money into VOO on the same days, at the
   close, with its dividends put back in, in fractions of a share and with no
   brokerage. */
(function () {
  "use strict";

  var E = window.TTF_ENGINE, base = window.TTF, CK = window.TTF_CHART, LIVE = window.TTF_LIVE;
  if (!E || !base || !CK || !base.sleeve) return;
  var el = CK.el, K = CK.K, usd = E.usd;
  var $ = function (id) { return document.getElementById(id); };

  var FUNDS = [
    { sym: "SSO",  job: "Growth, 2\u00d7 S&P 500",     colour: "#2B3975" },
    { sym: "QLD",  job: "Growth, 2\u00d7 Nasdaq-100",  colour: "#FFCC00" },
    { sym: "SCHD", job: "Dividend shares",             colour: "#D9573F" },
    { sym: "GLDM", job: "Gold",                        colour: "#EC9880" },
    { sym: "DBMF", job: "Managed futures",             colour: "#54C1E8" }
  ];
  var CASH = "#EC9880", SUN = "#FFCC00", LINE = "#A99E92";
  var FIRST_BUY = "January 2027";      // shown for a fund with nothing logged yet

  var funds = FUNDS.map(function (f) {
    var sl = base.sleeve(f.sym);
    if (!sl) return null;
    return { sym: f.sym, job: f.job, colour: f.colour, sl: sl, rows: sl.rows || [], hist: E.run(sl.rows || [], sl), q: null, live: null, d: null };
  }).filter(function (f) { return f; });
  var held = function () { return funds.filter(function (f) { return f.hist.length; }); };
  if (!held().length) return;

  var fx = null, voo = null, W = null, span = "month", view = "fund", every = false;

  /* ---------- words ---------- */
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function dm(iso) { var p = iso.split("-"); return +p[2] + " " + MON[+p[1] - 1]; }
  function dmy(iso) { return dm(iso) + " " + iso.slice(0, 4); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function A(v) { return (Math.round(v) < 0 ? "\u2212" : "") + "A$" + Math.abs(Math.round(v)).toLocaleString("en-US"); }
  function cents(v) { return Math.round((v || 0) * 100) / 100; }
  function count(n, one) { return n + " " + one + (n === 1 ? "" : "s"); }
  function text(id, s) { var e = $(id); if (e) e.textContent = s; }

  function now(f) { return f.live || E.standing(f.hist); }

  /* ---------- the walk, day by day ---------- */
  function walk() {
    var on = held(), days = {}, last = "";
    if (!on.every(function (f) { return f.d && f.d.dates.length && f.live; }) || !voo || !voo.total) return null;

    on.forEach(function (f) {
      var day = {};
      f.rows.forEach(function (r) { day[r.month] = LIVE.buyDate(r, f.d); });
      f.buys = f.hist.map(function (h, i) {
        return { on: day[h.month], month: h.month, shares: h.shares, reserve: h.reserve, put: h.moneyIn - (i ? f.hist[i - 1].moneyIn : 0), out: h.takenOut };
      });
    });
    var first = on.reduce(function (a, f) { return !a || f.buys[0].on < a ? f.buys[0].on : a; }, "");
    // a history that starts after the first buy cannot price it
    if (!on.every(function (f) { return f.d.dates[0] <= f.buys[0].on; }) || voo.dates[0] > first) return null;

    on.concat([{ d: voo, buys: [] }]).forEach(function (f) {
      f.d.dates.forEach(function (t) { if (t >= first) days[t] = 1; });
      f.buys.forEach(function (b) { days[b.on] = 1; });      // today's buy, before today's close exists
    });
    var D = Object.keys(days).sort(), n = D.length;
    last = D[n - 1];

    function closes(src) {                                     // the last close there was on each day
      var ks = Object.keys(src).sort(), i = 0, v = null;
      return D.map(function (t) { while (i < ks.length && ks[i] <= t) v = src[ks[i++]]; return v; });
    }

    var out = { D: D, funds: {}, last: last };
    on.forEach(function (f) {
      var P = closes(f.d.days), i = -1, V = [], C = [], S = [], pay = f.hist.payments || [];
      D.forEach(function (t, k) {
        var put = 0;
        while (i + 1 < f.buys.length && f.buys[i + 1].on <= t) { i++; put += f.buys[i].put; }
        C.push(put);
        if (i < 0) { V.push(0); S.push(0); return; }
        var b = f.buys[i], late = 0;
        pay.forEach(function (p) { if (p.paid <= t && !(p.into && p.into <= b.month)) late += p.net; });
        V.push(b.shares * P[k] + b.reserve + late); S.push(b.shares);
      });
      V[n - 1] = f.live.portfolio;
      out.funds[f.sym] = line(V, C, S);
    });
    var sum = function (key) { return D.map(function (t, k) { return on.reduce(function (a, f) { return a + out.funds[f.sym][key][k]; }, 0); }); };
    out.all = line(sum("V"), sum("C"), sum("S"));

    var T = closes(voo.total), units = 0;
    out.spx = line(D.map(function (t, k) { units += out.all.C[k] / T[k]; return units * T[k]; }), out.all.C, null);
    return out;
  }

  // the money in to date, and the value with the new money left out
  function line(V, C, S) {
    var sum = 0, ix = 1, IN = [], IX = [];
    V.forEach(function (v, k) {
      var from = (k ? V[k - 1] : 0) + C[k];
      if (from > 0) ix *= v / from;
      IN.push(sum += C[k]); IX.push(ix);
    });
    return { V: V, C: C, S: S, IN: IN, IX: IX };
  }

  /* One period of one line: days a to b. */
  function part(x, a, b) {
    var put = x.IN[b] - (a ? x.IN[a - 1] : 0), was = a ? x.V[a - 1] : 0;
    if (!(x.IN[b] > 0)) return null;                            // not started yet
    var before = a ? x.V[a - 1] - x.IN[a - 1] : 0, after = x.V[b] - x.IN[b];
    return { put: put, ret: was + put > 0 ? (after - before) / (was + put) : 0,
             // rounded on the running total, so a column adds up as printed
             gain: Math.round(after) - Math.round(before), cash: !!x.S && !x.S[b] && !(a && x.S[a - 1]) };
  }
  /* The effective drawdown in days a to b: what there was on a later day, with
     anything taken out since added back, against what there was on an earlier
     day plus what went in since. The deepest of those, or with end given, the
     deepest that ends on day b. A period starts from the close before it, and
     the first one from nothing, so its first day counts against what went in. */
  function fall(x, D, a, b, end) {
    var out = { d: 0, from: D[a], to: D[a], high: 0, low: 0 };
    for (var s = a - 1; s < b; s++) {
      var base = s < 0 ? 0 : x.V[s], back = 0;
      for (var k = s + 1; k <= b; k++) {
        if (x.C[k] > 0) base += x.C[k]; else back -= x.C[k];
        if (end && k < b) continue;
        var d = base > 0 ? 1 - (x.V[k] + back) / base : 0;
        if (d > out.d) out = { d: d, from: D[Math.max(s, 0)], to: D[k], high: base, low: x.V[k] + back };
      }
    }
    return out;
  }
  function under(x, D, a, b) {
    var out = { v: 0, on: "", p: 0 };
    for (var k = a; k <= b; k++) {
      var v = x.IN[k] - x.V[k];
      if (v > out.v) out = { v: v, on: D[k], p: v / x.IN[k] };
    }
    return out;
  }

  /* ---------- the periods ---------- */
  function fy(t) { var y = +t.slice(0, 4); return +t.slice(5, 7) >= 7 ? y : y - 1; }
  function fyName(y) { return y + "-" + ("0" + (y + 1) % 100).slice(-2); }
  var SPAN = {
    month:   { key: function (t) { return t.slice(0, 7); }, name: function (t) { return MON[+t.slice(5, 7) - 1] + " " + t.slice(0, 4); } },
    quarter: { key: function (t) { return t.slice(0, 4) + "q" + Math.ceil(+t.slice(5, 7) / 3); },
               name: function (t) { var q = Math.ceil(+t.slice(5, 7) / 3) * 3; return MON[q - 3] + " to " + MON[q - 1] + " " + t.slice(0, 4); } },
    year:    { key: fy, name: function (t) { return fyName(fy(t)); } }
  };
  function periods() {
    var S = SPAN[span], out = [], was = null;
    W.D.forEach(function (t, k) {
      var key = S.key(t);
      if (key !== was) { out.push({ name: S.name(t), a: k, b: k }); was = key; }
      out[out.length - 1].b = k;
    });
    return out;
  }

  /* ---------- the table ---------- */
  function shade(p) {
    var a = Math.round(Math.abs(p) * 1000) / 10;
    return a < 2 ? "z0" : (p > 0 ? "u" : "d") + (a < 10 ? 1 : 2);
  }
  function cell(p, bold, extra) {
    if (!p) return '<td class="nb">not bought yet</td>';
    return '<td class="' + shade(p.ret) + (bold ? " b" : "") + '">' + E.signedPct(p.ret) + "<small>" + (p.cash ? "in cash" : E.signedUsd(p.gain)) + "</small>" + (extra || "") + "</td>";
  }
  // each month's money in Australian dollars, at the rate on the day of its buy
  function audIn(from, to) {
    var sum = 0, ok = !!fx;
    if (ok) held().forEach(function (f) {
      f.rows.forEach(function (r) {
        var b = f.buys.filter(function (x) { return x.month === r.month; })[0];
        if (!b || b.on < from || b.on > to) return;
        var rate = fx.on(r.date || r.month + "-01");
        if (rate > 0) sum += b.put / rate; else ok = false;
      });
    });
    return ok && Math.abs(sum) > 0.5 ? sum : null;
  }
  // cash taken out in a period, said under the net figure
  function cameOut(from, to) {
    return held().reduce(function (t, f) { return t + f.buys.reduce(function (q, b) { return q + (b.on >= from && b.on <= to ? b.out || 0 : 0); }, 0); }, 0);
  }
  function fell(f, year) {
    return (year && f.from.slice(0, 4) !== f.to.slice(0, 4) ? dmy(f.from) : dm(f.from)) + " to " + (year ? dmy(f.to) : dm(f.to));
  }
  function row(p, total) {
    var D = W.D, all = part(W.all, p.a, p.b), f = fall(W.all, D, p.a, p.b), u = under(W.all, D, p.a, p.b), a = audIn(D[p.a], D[p.b]), gone = cameOut(D[p.a], D[p.b]);
    var sub = total ? "since " + dmy(D[0]) : p.b === D.length - 1 ? "to " + dm(W.last) : p.a === 0 ? "from " + dm(D[0]) : "";
    var deep = Math.round(f.d * 1000) / 10, share = u.p * 100;
    return "<tr><td>" + p.name + (sub ? "<small>" + sub + "</small>" : "") + "</td>" +
      '<td class="put">' + usd(all.put) + (a ? "<small>" + A(a) + "</small>" : "") + (gone ? "<small>" + usd(all.put + gone) + " in, " + usd(gone) + " out</small>" : "") + "</td>" +
      funds.map(function (x) {
        var w = W.funds[x.sym], q = w ? part(w, p.a, p.b) : null;
        return cell(q, false, total && q ? "<small>" + usd(q.put) + " put in</small>" : "");
      }).join("") +
      cell(all, true, total ? "<small>" + usd(all.put) + " put in</small>" : "") + cell(part(W.spx, p.a, p.b)) +
      '<td class="' + (deep < 2 ? "z0" : deep < 10 ? "d1" : "d2") + '">' + (deep > 0 ? "\u2212" + deep.toFixed(1) + "%<small>" + fell(f, total || span === "year") + "</small>" : "none") + "</td>" +
      (u.v >= 0.5 ? '<td class="l' + (share < 5 ? 1 : share < 15 ? 2 : share < 30 ? 3 : 4) + '">' + usd(u.v) + "<small>" + (total || span === "year" ? dmy(u.on) : dm(u.on)) + "</small></td>" : '<td class="z0">none</td>') + "</tr>";
  }
  var KEY = [["u2", "up 10% or more"], ["u1", "up 2% to 10%"], ["z0", "under 2% either way"], ["d1", "down 2% to 10%"], ["d2", "down 10% or more"], ["nb", "not bought yet"]];

  function table() {
    var out = $("pf-table"), state = $("pf-state"), more = $("pf-more");
    if (!out) return;
    if (!W) { out.innerHTML = ""; return; }
    var P = periods(), cut = span === "month" && !every && P.length > 12, show = cut ? P.slice(-12) : P;
    out.innerHTML = '<div class="tbl-wrap"><table class="heat pf"><thead><tr><th>' + (span === "month" ? "Month" : span === "quarter" ? "Quarter" : "Year to June") + "</th><th>Put in</th>" +
      funds.map(function (f) { return "<th>" + f.sym + "</th>"; }).join("") +
      "<th>All together</th><th>The same money in the S&amp;P 500</th><th>Effective drawdown, all together</th><th>Furthest below what I put in</th></tr></thead><tbody>" +
      show.map(function (p) { return row(p, false); }).join("") + "</tbody><tfoot>" + row({ name: "Total", a: 0, b: W.D.length - 1 }, true) + "</tfoot></table></div>" +
      '<p class="heat-key">' + KEY.map(function (k) { return '<span><i class="' + k[0] + '"></i>' + k[1] + "</span>"; }).join("") + "</p>";
    if (state) state.hidden = true;
    if (more) { more.hidden = !(span === "month" && P.length > 12); more.textContent = cut ? "Show all " + P.length + " months" : "Show the last 12 months"; }
  }

  /* ---------- the tiles ---------- */
  function sums() {
    var s = { value: 0, put: 0, out: 0, cash: 0, etf: 0, cost: 0, interest: 0, divs: 0 };
    held().forEach(function (f) {
      var v = now(f);
      s.value += v.portfolio; s.put += v.moneyIn; s.out += v.takenOutTotal || 0; s.cash += v.reserve; s.etf += v.etfValue;
      s.cost += (v.shares || 0) * (v.avgCost || 0); s.interest += v.interestTotal || 0; s.divs += v.dividendTotal || 0;
    });
    // to the cent from its parts, as Progress prints it
    s.pl = cents(s.etf - s.cost) + cents(s.interest) + cents(s.divs);
    s.ret = s.put ? (s.value - s.put) / s.put : 0;
    return s;
  }
  function tone(id, v, asPct) { var e = $(id); if (e) e.className = E.signClass(v, asPct ? 1 : 2, asPct); }

  function tiles() {
    var s = sums(), on = held(), buys = 0, wins = 0, start = on.reduce(function (a, f) { return !a || f.hist[0].month < a ? f.hist[0].month : a; }, "");
    on.forEach(function (f) {
      var p = now(f).price;
      f.hist.forEach(function (h) { if (h.bought > 0) { buys++; if (h.bought * p > h.spent + 0.005) wins++; } });
    });
    var holding = on.filter(function (f) { return now(f).shares > 0; }).length;

    // this financial year: the same as the total until the July after the first buy, so its tile is hidden until then
    var d = new Date(), today = W ? W.last : d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-01", y = fy(today), yr = null;
    if (fy(start + "-01") === y) yr = { ret: s.ret, pl: s.pl, since: "the start, " + E.monthLabel(start) };
    else if (W) {
      var a = 0; while (fy(W.D[a]) !== y) a++;
      var q = part(W.all, a, W.D.length - 1);
      yr = { ret: q.ret, pl: (W.all.V[W.D.length - 1] - W.all.IN[W.D.length - 1]) - (W.all.V[a - 1] - W.all.IN[a - 1]), since: "1 July " + y };
    }
    var box = document.getElementById("t-fy-box"); if (box) box.hidden = fy(start + "-01") === y;
    text("t-fy", yr ? E.signedPct(yr.ret) : "\u2014"); tone("t-fy", yr ? yr.ret : null, true);
    text("t-fy-sub", yr ? E.signedUsd(yr.pl, 2) + " since " + yr.since : "Waiting on the prices from Yahoo Finance.");

    text("t-all", E.signedPct(s.ret)); tone("t-all", s.ret, true);
    text("t-all-sub", E.signedUsd(s.pl, 2) + " on " + usd(s.put) + (s.out ? " (" + usd(s.put + s.out) + " put in, " + usd(s.out) + " taken out)" : " put in") + ", cash included");
    text("t-win", (buys ? Math.round(wins / buys * 100) : 0) + "%");
    text("t-win-sub", wins + " of " + count(buys, "buy") + " worth more than " + (buys === 1 ? "it" : "they") + " cost");
    text("t-buys", String(buys));
    text("t-buys-sub", "nothing sold");
    text("t-held", String(holding));
    text("t-held-sub", "worth " + usd(s.etf) + ", plus " + usd(s.cash) + " in cash" + (fx ? " (" + A(s.value / fx.now) + " in all)" : ""));
  }

  /* ---------- what the waiting cash has earned ----------

     From the month after CASH_RATE_TO the `interest:` on a month's line is what
     SGOV paid since the buy before, less its brokerage. Each month's is set
     against SSO's and QLD's cash after the buy before, and the months are
     multiplied together. It is already inside both funds' figures, so this is
     never added to a total. from is empty until a line has some, and the row
     then has a dash for its return, as a fund not bought yet has. */
  function sgov() {
    var on = held().filter(function (f) { return !f.sl.EVERY; }), by = {}, cash = 0, got = 0, ix = 1, from = "";
    on.forEach(function (f) {
      cash += now(f).reserve;
      f.hist.forEach(function (h, i) {
        if (!i || h.month <= String(base.CASH_RATE_TO)) return;
        var m = by[h.month] = by[h.month] || { paid: 0, was: 0 };
        m.paid += h.interest; m.was += f.hist[i - 1].reserve;
      });
    });
    Object.keys(by).sort().forEach(function (k) {
      if (!by[k].paid) return;
      from = from || k; got += by[k].paid;
      if (by[k].was > 0) ix *= 1 + by[k].paid / by[k].was;
    });
    return { cash: cash, got: got, ret: ix - 1, from: from };
  }

  /* ---------- what is held ---------- */
  function holdings() {
    var body = $("h-rows");
    if (!body) return;
    var asOf = "", cash = [];
    body.innerHTML = funds.map(function (f) {
      var name = '<td class="f">' + f.sym + "<small>" + esc(f.job) + "</small></td>", price = f.q ? f.q.price : f.hist.length ? now(f).price : null;
      if (f.q && f.q.asOf) asOf = f.q.asOf;
      var x = price && (f.sl.EVERY || (f.live && f.live.highKnown)) ? E.next(f.hist, f.sl, price, f.q ? f.q.ath : null) : null;
      var pill = !x ? "\u2014" : '<span class="sig s' + x.tier.n + '">' + (x.tier.every ? "All of its cash" : x.tier.label + " " + E.pct(x.tier.pct, 0)) + "</span>" +
        "<small>" + (x.bought ? "about " + count(x.bought, "share") : "less than one share") + "</small>";
      var px = '<td data-l="Price now">' + (price ? usd(price, 2) : "\u2014") + "</td>";
      if (!f.hist.length) {
        return '<tr class="un">' + name + '<td data-l="Return">\u2014</td><td data-l="Next buy">' + pill + '</td><td data-l="Started">\u2014<small>first buy ' + FIRST_BUY + '</small></td><td data-l="Shares">0</td><td data-l="Average cost">\u2014</td>' + px + "</tr>";
      }
      var v = now(f), cost = v.shares * (v.avgCost || 0), gain = v.etfValue - cost, r = cost ? gain / cost : 0, got = f.hist.filter(function (h) { return h.bought > 0; });
      var last = got.length ? got[got.length - 1].month : "", lr = f.rows.filter(function (q) { return q.month === last; })[0];
      cash.push(f.sym + " " + usd(v.reserve));
      return "<tr>" + name +
        '<td data-l="Return" class="' + E.signClass(r, 1, true) + '"><b>' + (cost ? E.signedPct(r) : "\u2014") + "</b><small>" + (cost ? E.signedUsd(gain, 2) : "all in cash") + "</small></td>" +
        '<td data-l="Next buy">' + pill + "</td>" +
        '<td data-l="Started">' + E.monthLabel(f.hist[0].month) + "<small>" + count(got.length, "buy") + (last ? ", last " + (lr && lr.date ? dmy(lr.date) : E.monthLabel(last)) : "") + "</small></td>" +
        '<td data-l="Shares">' + v.shares + "<small>" + usd(v.etfValue) + "</small></td>" +
        '<td data-l="Average cost">' + usd(v.avgCost, 2) + "</td>" + px + "</tr>";
    }).join("");
    var g = sgov();
    body.innerHTML += '<tr class="sg"><td class="f">SGOV<small>Cash that\'s waiting</small></td>' +
      '<td data-l="Return"' + (g.from ? ' class="' + E.signClass(g.got, 2) + '"><b>' + E.signedPct(g.ret) + "</b><small>" + E.signedUsd(g.got, 2) + "</small>" : ">\u2014") + "</td>" +
      '<td class="say" colspan="5">' + (g.from ? "It holds most of SSO's and QLD's cash, " + usd(g.cash) + ". This is what it has earned since January 2027, after its brokerage. It's already in their figures."
        : "From January 2027 it holds most of SSO's and QLD's cash, " + usd(g.cash) + " now. Its return shows here once it has paid something.") + "</td></tr>";
    var live = held().every(function (f) { return f.live; });
    text("h-asof", live ? "Prices from Yahoo Finance" + (asOf ? ", " + LIVE.asOfLabel(asOf) + " Sydney time" : "") + "." : "At the last prices I logged. Waiting on Yahoo Finance.");
    text("h-cash", "The return here is only on the shares. The cash that's waiting, " + usd(sums().cash) + " (" + cash.join(", ") + "), counts in the figures above.");
  }

  /* ---------- the whole portfolio, by financial year ----------

     The same sums as the table below it (part(), on W.all), so the last line
     here is the Total return at the top of the page.

     A YEAR ON AVERAGE is the steady yearly rate that turns what went in, on the
     days it went in (and what came out), into what it's worth now. A plain
     compound rate needs one sum put in on one day; with money going in every
     month this is the one that is right. Nothing is shown until there is a full
     year of it: on a few months it would blow a small move up into a big one. */
  function yearly(x) {
    var D = W.D, n = D.length - 1, last = Date.parse(D[n]), flows = [];
    x.C.forEach(function (c, k) { if (c) flows.push([(last - Date.parse(D[k])) / 31557600000, c]); });
    var worth = function (r) { return flows.reduce(function (t, f) { return t + f[1] * Math.pow(1 + r, f[0]); }, 0); };
    var lo = -0.99, hi = 10;
    for (var i = 0; i < 100; i++) { var m = (lo + hi) / 2; if (worth(m) > x.V[n]) hi = m; else lo = m; }
    return (lo + hi) / 2;
  }
  function years() {
    var body = $("a-rows"), foot = $("a-foot");
    if (!body || !foot) return;
    if (!W) { body.innerHTML = '<tr><td colspan="5" class="say">Waiting on the daily prices from Yahoo Finance.</td></tr>'; foot.innerHTML = ""; return; }
    var D = W.D, n = D.length - 1, out = [], was = null;
    D.forEach(function (t, k) { var y = fy(t); if (y !== was) { out.push({ y: y, a: k, b: k }); was = y; } out[out.length - 1].b = k; });
    var ret = function (q) { return '<td class="' + E.signClass(q.ret, 1, true) + '">' + E.signedPct(q.ret) + "<small>" + E.signedUsd(q.gain, 0) + "</small></td>"; };
    var line = function (name, sub, a, b) {
      var all = part(W.all, a, b), gone = cameOut(D[a], D[b]);
      return "<tr><td>" + name + "<small>" + sub + "</small></td><td>" + usd(all.put) + (gone ? "<small>" + usd(all.put + gone) + " in, " + usd(gone) + " out</small>" : "") + "</td>" +
        ret(all) + ret(part(W.spx, a, b)) + "<td>" + usd(W.all.V[b]) + "</td></tr>";
    };
    body.innerHTML = out.map(function (p) {
      var open = p.b === n && !(D[n].slice(5) === "06-30");
      return line(fyName(p.y), (p.a === 0 ? "from " + dmy(D[0]) : "July to June") + (open ? ", so far" : ""), p.a, p.b);
    }).join("");
    var next = new Date(Date.parse(D[0]) + 366 * 864e5), full = Date.parse(D[n]) - Date.parse(D[0]) >= 365 * 864e5;
    var rate = function (x) { var r = full ? yearly(x) : 0; return full ? '<td class="' + E.signClass(r, 1, true) + '">' + E.signedPct(r) + "</td>" : "<td>\u2014</td>"; };
    foot.innerHTML = line("Since the start", "from " + dmy(D[0]), 0, n) +
      '<tr><td>A year on average<small>annualised</small></td><td></td>' + rate(W.all) + rate(W.spx) + "<td>" + (full ? "" : "<small>from " + MON[next.getUTCMonth()] + " " + next.getUTCFullYear() + "</small>") + "</td></tr>";
  }

  /* ---------- the effective drawdown, beside the same money in the S&P 500 ---------- */
  function drops() {
    var body = $("d-rows"), foot = $("d-foot");
    if (!body || !foot) return;
    if (!W) { body.innerHTML = '<tr><td colspan="3" class="say">Waiting on the daily prices from Yahoo Finance.</td></tr>'; foot.innerHTML = ""; return; }
    var D = W.D, n = D.length - 1, was = null, out = [];
    D.forEach(function (t, k) { var y = fy(t); if (y !== was) { out.push({ y: y, a: k, b: k }); was = y; } out[out.length - 1].b = k; });
    var td = function (f) {
      return Math.round(f.d * 1000) ? '<td class="neg">' + E.signedPct(-f.d) + "<small>" + usd(f.high) + " to " + usd(f.low) + "</small><small>" + fell(f, true) + "</small></td>" : "<td>none</td>";
    };
    var line = function (name, sub, a, b, end) {
      return "<tr><td>" + name + (sub ? "<small>" + sub + "</small>" : "") + "</td>" + td(fall(W.all, D, a, b, end)) + td(fall(W.spx, D, a, b, end)) + "</tr>";
    };
    body.innerHTML = out.map(function (p) { return line(fyName(p.y), (p.a === 0 ? "from " + dmy(D[0]) : "July to June") + (p.b === n && D[n].slice(5) !== "06-30" ? ", so far" : ""), p.a, p.b); }).join("");
    foot.innerHTML = line("Since the start", "", 0, n) + line("Where it is now", "below its high", 0, n, true);
  }

  /* ---------- where the money is ---------- */
  // the biggest slice is always the yellow one: if that isn't QLD, the two swap colours
  function colours() {
    var list = held().map(function (f) { var v = now(f); return { k: f.sym, v: view === "fund" ? v.portfolio : v.etfValue, c: f.colour }; }), out = {};
    if (view !== "fund") list.push({ k: "cash", v: sums().cash, c: CASH });
    var top = list.reduce(function (a, b) { return !a || b.v > a.v ? b : a; }, null), sun = list.filter(function (x) { return x.c === SUN; })[0];
    if (top && top !== sun) { if (sun) sun.c = top.c; top.c = SUN; }
    list.forEach(function (x) { out[x.k] = x.c; });
    return out;
  }
  // a fund's cash: its colour, lighter (38% of it on white; the dark blue that way has a hint of purple, so it has a light blue-grey)
  function lighter(hex) { return hex === "#2B3975" ? "#A9BBD4" : "#" + [1, 3, 5].map(function (i) { return Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.38 + 255 * 0.62).toString(16).toUpperCase(); }).join(""); }
  function slices() {
    var on = held(), out = [], C = colours();
    if (view === "fund") {
      on.forEach(function (f) {
        var v = now(f);
        if (v.etfValue > 0) out.push({ sym: f.sym, name: f.sym, sub: "shares", v: v.etfValue, fill: C[f.sym] });
        if (v.reserve > 0.005) out.push({ sym: f.sym, name: f.sym, sub: "cash", v: v.reserve, fill: lighter(C[f.sym]) });
      });
    } else {
      on.forEach(function (f) { var v = now(f); if (v.etfValue > 0) out.push({ sym: f.sym, name: f.sym, sub: "", v: v.etfValue, fill: C[f.sym] }); });
      out.push({ sym: "cash", name: "Cash", sub: "", v: sums().cash, fill: C.cash });
    }
    return out;
  }
  // shares of a whole to one decimal, that add to 100.0
  function shares(list, all) {
    var t = list.map(function (v) { return v / all * 1000; }), out = t.map(Math.floor), left = 1000 - out.reduce(function (a, b) { return a + b; }, 0);
    t.map(function (v, i) { return [v - out[i], i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, left).forEach(function (x) { out[x[1]]++; });
    return out.map(function (v) { return (v / 10).toFixed(1) + "%"; });
  }

  function donut() {
    var host = $("w-pie"), read = $("w-read"), S = slices(), all = S.reduce(function (a, s) { return a + s.v; }, 0), pct = shares(S.map(function (s) { return s.v; }), all);
    if (!host || !(all > 0)) return;
    var rest = usd(all) + (fx ? " (" + A(all / fx.now) + ")" : "") + " in all";
    if (read) read.textContent = rest;
    CK.clear(host);
    CK.fit(host, 520, function (w) {
      var small = w < 420, R = small ? Math.round(w * 0.255) : 126, r = Math.round(R * 0.58), H = 2 * R + (small ? 60 : 64), cx = w / 2, cy = H / 2, a0 = 0, sides = { l: [], r: [] }, groups = [];
      var s = CK.svg(host, w, H, "Where the money is: " + S.map(function (x, i) { return x.name + (x.sub ? " " + x.sub : "") + " " + pct[i]; }).join(", ") + ".");
      var at = function (a, q) { return [cx + q * Math.sin(a), cy - q * Math.cos(a)]; };
      S.forEach(function (x, i) {
        var a1 = a0 + Math.min(x.v / all, 0.99999) * 2 * Math.PI, mid = (a0 + a1) / 2, big = a1 - a0 > Math.PI ? 1 : 0, p = [at(a0, R), at(a1, R), at(a1, r), at(a0, r)];
        var g = el("g", {});
        g.appendChild(el("path", { d: "M" + p[0].join(",") + " A" + R + "," + R + " 0 " + big + " 1 " + p[1].join(",") + " L" + p[2].join(",") + " A" + r + "," + r + " 0 " + big + " 0 " + p[3].join(",") + " Z",
          fill: x.fill, stroke: K.card, "stroke-width": "2.5", "stroke-linejoin": "round" }));
        s.appendChild(g); groups.push(g);
        if (x.v / all >= 0.02) (Math.sin(mid) >= 0 ? sides.r : sides.l).push({ x: x, i: i, g: g, mid: mid, y: at(mid, R + 16)[1], h: small ? 31 : 35 });
        a0 = a1;
        function show() { groups.forEach(function (o) { o.setAttribute("opacity", o === g ? "1" : ".3"); }); if (read) read.textContent = x.name + (x.sub === "cash" ? "'s cash" : x.sub === "shares" ? " shares" : "") + ": " + usd(x.v) + ", " + pct[i]; }
        function hide() { groups.forEach(function (o) { o.removeAttribute("opacity"); }); if (read) read.textContent = rest; }
        g.addEventListener("pointerenter", show); g.addEventListener("pointerdown", show); g.addEventListener("pointerleave", hide);
      });
      [["l", -1, "end"], ["r", 1, "start"]].forEach(function (z) {
        CK.spread(sides[z[0]], 4, H - 4, 3);
        sides[z[0]].forEach(function (q) {
          var e1 = at(q.mid, R + 2), x1 = cx + z[1] * (R + (small ? 9 : 16)), x2 = x1 + z[1] * (small ? 4 : 10);
          q.g.appendChild(el("path", { d: "M" + e1[0].toFixed(1) + "," + e1[1].toFixed(1) + " L" + x1.toFixed(1) + "," + q.y.toFixed(1) + " L" + x2.toFixed(1) + "," + q.y.toFixed(1), fill: "none", stroke: LINE, "stroke-width": "1.1" }));
          var tx = x2 + z[1] * 5;
          q.g.appendChild(CK.text(s, tx, q.y - 2, q.x.name, { "text-anchor": z[2], "font-size": small ? "13.5" : "15", "font-weight": "600", fill: K.ink }));
          q.g.appendChild(CK.text(s, tx, q.y + (small ? 13 : 15), (q.x.sub ? q.x.sub + " " : "") + pct[q.i], { "text-anchor": z[2], "font-size": small ? "12" : "13.5", fill: K.greyText }));
        });
      });
      CK.text(s, cx, cy + (fx ? 1 : 7), usd(all), { "text-anchor": "middle", "font-family": "Cormorant Garamond,Georgia,serif", "font-size": small ? "23" : "30", fill: K.ink });
      if (fx) CK.text(s, cx, cy + (small ? 17 : 21), A(all / fx.now), { "text-anchor": "middle", "font-size": small ? "12" : "14", fill: K.greyText });
    });
  }

  function money(v) { return usd(v) + (fx ? "<small>" + A(v / fx.now) + "</small>" : ""); }
  function where() {
    var body = $("w-rows"), foot = $("w-total"), head = $("w-cash-h"), s = sums(), C = colours();
    if (!body) return;
    var list = view === "fund"
      ? held().map(function (f) { var v = now(f); return { name: f.sym, sub: esc(f.job), v: v.portfolio, cash: v.reserve, sw: C[f.sym], parts: v }; })
      : held().map(function (f) { var v = now(f); return { name: f.sym, sub: v.shares + " shares at " + usd(v.price, 2), v: v.etfValue, sw: C[f.sym] }; })
          .concat([{ name: "Cash", sub: "waiting for the next buys, mostly in SGOV", v: s.cash, sw: C.cash }]);
    var pct = shares(list.map(function (x) { return x.v; }), s.value);
    if (head) head.hidden = view !== "fund";
    body.innerHTML = list.map(function (x, i) {
      return '<tr><td class="f"><i style="background:' + x.sw + '"></i>' + x.name + "<small>" + x.sub + (x.parts ? "<br>" + usd(x.parts.etfValue) + " in shares, " + usd(x.cash) + " in cash" : "") + "</small></td>" +
        "<td>" + money(x.v) + "</td>" + (view === "fund" ? "<td>" + usd(x.cash) + "</td>" : "") + "<td><b>" + pct[i] + "</b></td></tr>";
    }).join("");
    foot.innerHTML = "<tr><td>Everything</td><td>" + money(s.value) + "</td>" + (view === "fund" ? "<td>" + usd(s.cash) + "</td>" : "") + "<td>100.0%</td></tr>";
    var key = $("w-key"); if (key) key.hidden = view !== "fund";
    donut();
  }

  /* ---------- the switches ---------- */
  function sw(id, set) {
    var host = $(id);
    if (!host) return;
    host.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (!b) return;
      Array.prototype.forEach.call(host.querySelectorAll("button"), function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      set(b.getAttribute("data-v"));
    });
  }
  sw("pf-span", function (v) { span = v; table(); });
  sw("w-view", function (v) { view = v; where(); });
  var more = $("pf-more");
  if (more) more.addEventListener("click", function () { every = !every; table(); });

  function paint() { tiles(); holdings(); years(); drops(); where(); table(); }

  /* First what is logged, then the live prices, then the daily history. */
  paint();
  var state = $("pf-state");
  function fail() {
    if (state) { state.textContent = "Yahoo Finance didn't send a full price history for every fund just now, so this table can't be worked out. Loading the page again usually brings it."; state.hidden = false; }
  }
  if (!LIVE || !LIVE.quoteFor || !LIVE.daily) return fail();

  Promise.all([LIVE.aud ? LIVE.aud() : null, LIVE.daily("VOO")].concat(funds.map(function (f) {
    return Promise.all([LIVE.quoteFor(f.sym), LIVE.withHighs(f.sl), LIVE.daily(f.sym)]).then(function (got) {
      f.q = got[0]; f.d = got[2];
      if (got[1] && got[1].rows) { f.rows = got[1].rows; f.hist = E.run(f.rows, got[1]); }
      if (f.q && f.hist.length) f.live = E.revalue(f.hist, f.q.price, f.q.ath);
    }).catch(function () { return null; });
  }))).then(function (got) {
    fx = got[0]; voo = got[1];
    W = walk();
    paint();
    if (!W) fail();
  }).catch(fail);
})();
