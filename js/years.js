/* Home, "Year by year": what the S&P 500, SSO, the Nasdaq-100 and QLD made or
   lost in every calendar year since the two funds began.

   SPY and QQQ stand for the indexes. Every figure is worked out from Yahoo's
   monthly history when the page loads: a year's last adjusted close over the
   last adjusted close of the year before, so dividends are in. Nothing is
   stored. If the history cannot be used the table is left out and the page
   says so. The checks are the ones the since-2006 charts use (js/since.js).

   The year that is still running is the last row, marked "so far", and it is
   left out of the averages. */
(function () {
  "use strict";

  var COLS = [["SPY", "S&amp;P 500"], ["SSO", "SSO"], ["QQQ", "Nasdaq-100"], ["QLD", "QLD"]];
  var PAIRS = [["SPY", "SSO", "the S&P 500"], ["QQQ", "QLD", "the Nasdaq-100"]];

  function pct(v) {
    var n = Math.round(v * 1000) / 10;
    return (n > 0 ? "+" : n < 0 ? "\u2212" : "") + Math.abs(n).toFixed(1) + "%";
  }
  function size(v) { return (Math.round(Math.abs(v) * 1000) / 10).toFixed(1) + "%"; }

  /* The shade. Four steps up and four down, the same as on My Story. */
  function shade(v) {
    var a = Math.abs(v), step = a < 0.1 ? 1 : a < 0.25 ? 2 : a < 0.5 ? 3 : 4;
    return Math.round(v * 1000) === 0 ? "" : (v > 0 ? "u" : "d") + step;
  }
  function list(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }

  /* { rows: [{ y, part, v: { SPY, SSO, QQQ, QLD } }] }, oldest first */
  function work(by, keys) {
    var newest = keys[keys.length - 1], last = +newest.slice(0, 4), rows = [];
    for (var y = +keys[0].slice(0, 4) + 1; y <= last; y++) {
      var from = (y - 1) + "-12", to = y === last ? newest : y + "-12";
      if (keys.indexOf(from) < 0 || keys.indexOf(to) < 0) return null;
      var v = {};
      COLS.forEach(function (c) { v[c[0]] = by[c[0]].total[to] / by[c[0]].total[from] - 1; });
      rows.push({ y: y, part: y === last, v: v });
    }
    return rows;
  }

  function table(rows) {
    var full = rows.filter(function (r) { return !r.part; });
    var foot = function (label, cell) {
      return "<tr><td>" + label + "</td>" + COLS.map(function (c) { return "<td>" + cell(c[0]) + "</td>"; }).join("") + "</tr>";
    };
    return '<table class="annual heat"><caption>In US dollars, with dividends put back in. The last three lines leave out the year that isn\u2019t over.</caption>' +
      "<thead><tr><th>Year</th>" + COLS.map(function (c) { return "<th>" + c[1] + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) {
        return "<tr><td>" + r.y + (r.part ? '<span class="ix-sub">so far</span>' : "") + "</td>" + COLS.map(function (c) {
          return '<td class="' + shade(r.v[c[0]]) + '">' + pct(r.v[c[0]]) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody><tfoot>" +
      foot("A year on average", function (s) {
        var m = full.reduce(function (a, r) { return a * (1 + r.v[s]); }, 1);
        return pct(Math.pow(m, 1 / full.length) - 1);
      }) +
      foot("Years up", function (s) {
        return full.filter(function (r) { return Math.round(r.v[s] * 1000) > 0; }).length + " of " + full.length;
      }) +
      foot("Worst year", function (s) {
        return pct(Math.min.apply(null, full.map(function (r) { return r.v[s]; })));
      }) + "</tfoot></table>";
  }

  /* Two short paragraphs, from the same figures. */
  function words(rows) {
    var full = rows.filter(function (r) { return !r.part; }), out = [];
    var worst = PAIRS.map(function (p) { return full.reduce(function (a, r) { return r.v[p[0]] < a.v[p[0]] ? r : a; }, full[0]); });
    var both = worst[0].y === worst[1].y;
    out.push((both ? "The worst year for both indexes was " + worst[0].y + ". " : "") + PAIRS.map(function (p, i) {
      var w = worst[i];
      return w.v[p[0]] >= 0 ? "" : (both ? p[2].replace("the", "The") : "The worst year for " + p[2] + " was " + w.y + ". It") + " lost " + size(w.v[p[0]]) + " and " + p[1] +
        (w.v[p[1]] < 0 ? " lost " : " made ") + size(w.v[p[1]]) + ".";
    }).filter(Boolean).join(" "));
    var odd = PAIRS.map(function (p) {
      var ys = full.filter(function (r) { return Math.round(r.v[p[0]] * 1000) > 0 && Math.round(r.v[p[1]] * 1000) < 0; }).map(function (r) { return r.y; });
      return ys.length ? "In " + list(ys) + ", " + p[2] + " went up a little and " + p[1] + " still lost money." : "";
    }).filter(Boolean);
    if (odd.length) out.push(odd.join(" ") + " That happens in a year that goes up and down a lot without getting far. The funds aim for twice the move each day, so over a year they can make more than twice the index, or less.");
    return out.filter(Boolean).map(function (t, i) { return (i ? "<p>" : '<p style="margin-top:34px">') + t.replace(/&/g, "&amp;") + "</p>"; }).join("");
  }

  function start() {
    var out = document.getElementById("yr-out"), state = document.getElementById("yr-state");
    if (!out || !state) return;
    var fail = function () {
      state.textContent = "Yahoo Finance did not send a full price history for all four just now, so there is no table to show. Loading the page again usually brings it.";
      state.hidden = false;
    };
    var LIVE = window.TTF_LIVE, S = window.TTF_SINCE;
    if (!LIVE || !LIVE.series || !S || !S.monthsOf) return fail();
    Promise.all(COLS.map(function (c) { return LIVE.series(c[0]); })).then(function (got) {
      var keys = got.every(function (g) { return !!g; }) ? S.monthsOf(got) : null;
      if (!keys) return fail();
      var by = {};
      COLS.forEach(function (c, i) { by[c[0]] = got[i]; });
      var rows = work(by, keys);
      if (!rows || rows.length < 3) return fail();
      out.innerHTML = '<div class="table-scroll">' + table(rows) + "</div>" + words(rows);
      state.hidden = true;
    }).catch(fail);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
