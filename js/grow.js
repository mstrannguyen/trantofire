/* Home page: US$10,000 in each fund since it began, one small graph on each of
   the cards in "Why I buy each one".

   Each graph starts at the end of the fund's first month and runs to the
   latest price. It uses Yahoo's adjusted closes, which put the dividends back
   in, so the yearly figure is worked out the same way as the "Since start"
   column of the fund table (js/funds.js) and the two always agree.

   SSO's and QLD's graphs have a log scale, the same one for both, because on a
   plain scale their first ten years and the fall of 2008 are a flat line along
   the bottom. The other four start at $0. Each has its own years.

   No figure is held in this file. If Yahoo does not answer for a fund, its
   graph is left out and the line under it says so. Nothing else changes.
   Drawn at the width it is shown at, through chartkit.js. The lines are the
   pies' sky blue, and the words beside them are ink. */
(function () {
  "use strict";

  var CK = window.TTF_CHART;
  if (!CK) return;

  var START = 10000;
  var SKY = "#54C1E8";
  var FUNDS = [["SSO", true], ["QLD", true], ["SCHD"], ["GLDM"], ["DBMF"], ["SGOV"]];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
                "September", "October", "November", "December"];

  function commas(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function short(v) {
    if (v >= 1e6) return "$" + (v / 1e6).toFixed(1).replace(/\.0$/, "") + "m";
    if (v >= 1000) return "$" + Math.round(v / 1000) + "k";
    return "$" + Math.round(v);
  }
  function month(k) { return MONTHS[+k.slice(5, 7) - 1] + " " + k.slice(0, 4); }
  function index(k) { return +k.slice(0, 4) * 12 + (+k.slice(5, 7)) - 1; }

  /* About three round steps from $0 to a little over the top. */
  function steps(top) {
    var raw = top / 3, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p;
    var s = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p, out = [];
    for (var v = 0; v <= top * 1.02; v += s) out.push(v);
    return out;
  }

  function paint(sym, log, S) {
    var host = document.getElementById("gr-" + sym), read = document.getElementById("gr-" + sym + "-read");
    var keys = Object.keys(S.total).sort(), first = S.total[keys[0]];
    var P = keys.map(function (k) { return { k: k, i: index(k), v: START * S.total[k] / first }; });
    var n = P.length, x0 = P[0].i, x1 = P[n - 1].i, end = P[n - 1].v, years = (x1 - x0) / 12;
    if (n < 3 || !(years > 0)) { missing(sym); return; }
    var said = ((Math.pow(end / START, 1 / years) - 1) * 100).toFixed(1).replace("-", "\u2212") + "% a year since " + month(P[0].k) +
      ". US$10,000 became US$" + commas(end) + ".";
    var top = P.reduce(function (t, p) { return Math.max(t, p.v); }, START);
    var grid = log ? [1000, 10000, 100000, 1000000] : steps(top), LO = log ? 1000 : 0, HI = log ? Math.max(1000000, top * 1.1) : top * 1.06;
    read.textContent = said;

    CK.fit(host, 420, function (W) {
      var H = 168, L = 38, R = 46, T = 10, B = 24, el = CK.el;
      var f = function (v) { return log ? Math.log(v / LO) / Math.log(HI / LO) : v / HI; };
      var xf = function (i) { return L + (W - L - R) * (i - x0) / (x1 - x0); };
      var yf = function (v) { return T + (H - T - B) * (1 - Math.max(0, f(v))); };
      var s = CK.svg(host, W, H, "US$10,000 in " + sym + " since it began, with dividends put back in" + (log ? ", log scale" : "") + ". " + said);

      grid.forEach(function (v) {
        var y = yf(v);
        s.appendChild(el("line", { x1: L, y1: y.toFixed(1), x2: W - R, y2: y.toFixed(1), stroke: CK.K.ink, "stroke-opacity": v === START ? ".22" : ".09" }));
        CK.text(s, L - 6, y + 4, short(v), { "text-anchor": "end" });
      });
      if (grid.indexOf(START) < 0) s.appendChild(el("line", { x1: L, y1: yf(START).toFixed(1), x2: W - R, y2: yf(START).toFixed(1), stroke: CK.K.ink, "stroke-opacity": ".3", "stroke-dasharray": "3 3" }));

      // the years along the foot: the first, the last and every second or fifth one between
      var a = +P[0].k.slice(0, 4), b = +P[n - 1].k.slice(0, 4), by = b - a > 10 ? 5 : 2, marks = [CK.text(s, L, H - 6, a, {})];
      for (var y = Math.ceil((a + 1) / by) * by; y < b; y += by) marks.push(CK.text(s, xf(y * 12), H - 6, y, { "text-anchor": "middle" }));
      marks.push(CK.text(s, W - R, H - 6, b, { "text-anchor": "end" }));
      CK.thin(marks, 8);

      var pts = P.map(function (p) { return [xf(p.i), yf(p.v)]; }), last = pts[n - 1];
      CK.area(s, pts, H - B, SKY, 0.22);
      s.appendChild(el("path", { d: pts.map(function (q, k) { return (k ? "L" : "M") + q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "),
        fill: "none", stroke: SKY, "stroke-width": "2.4", "stroke-linejoin": "round", "stroke-linecap": "round" }));
      CK.mark(s, last[0], last[1], SKY, 3.5);
      CK.text(s, W - R + 8, last[1] + 4, short(end), { "font-size": "12.5", "font-weight": "600", fill: CK.K.ink });

      // move across it to read any month
      var rule = el("line", { y1: T, y2: H - B, stroke: CK.K.ink, "stroke-opacity": ".35", visibility: "hidden" }), dot = el("circle", { r: "3.5", fill: CK.K.ink, visibility: "hidden" });
      s.appendChild(rule); s.appendChild(dot);
      function at(e) {
        var r = s.getBoundingClientRect(), i = x0 + ((e.clientX - r.left) * W / r.width - L) / (W - L - R) * (x1 - x0), m = 0;
        for (var k = 1; k < n; k++) if (Math.abs(P[k].i - i) < Math.abs(P[m].i - i)) m = k;
        rule.setAttribute("x1", pts[m][0]); rule.setAttribute("x2", pts[m][0]); dot.setAttribute("cx", pts[m][0]); dot.setAttribute("cy", pts[m][1]);
        rule.setAttribute("visibility", "visible"); dot.setAttribute("visibility", "visible");
        read.textContent = month(P[m].k) + ": US$" + commas(P[m].v) + ".";
      }
      function off() { rule.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); read.textContent = said; }
      s.addEventListener("pointermove", at); s.addEventListener("pointerdown", at); s.addEventListener("pointerleave", off); s.addEventListener("pointercancel", off);
    });
  }

  function missing(sym) {
    var read = document.getElementById("gr-" + sym + "-read"), host = document.getElementById("gr-" + sym);
    if (host) { CK.clear(host); host.style.minHeight = "0"; }
    if (read) read.textContent = "Yahoo Finance didn\u2019t send " + sym + "\u2019s prices just now, so its graph is left out.";
  }

  function start() {
    if (!document.getElementById("gr-SSO") || !window.TTF_LIVE || !window.TTF_LIVE.series) return;
    FUNDS.forEach(function (f) {
      window.TTF_LIVE.series(f[0]).then(function (S) {
        if (S && S.totalLast) paint(f[0], f[1], S); else missing(f[0]);
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
