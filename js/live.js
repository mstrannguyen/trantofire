/* Live TQQQ price and all-time high.
 *
 * Two routes, tried in order:
 *   1. /api/price          — a Netlify proxy rule. No build step, no function,
 *                            works on a plain drag-and-drop deploy. Returns
 *                            Yahoo's raw JSON, which we parse here.
 *   2. /.netlify/functions/price — the serverless version, if it exists.
 *
 * Both are same-origin, so the site's connect-src 'self' policy is untouched.
 *
 * Design rule: the page must already be correct BEFORE this runs. This only
 * ever upgrades a stale valuation to a live one. Any failure changes nothing.
 */
(function () {
  "use strict";

  var PROXY    = "/api/price";
  var FUNCTION = "/.netlify/functions/price";
  var TIMEOUT_MS = 7000;
  var cached = null, pending = null;

  function withTimeout(url) {
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (res) {
        clearTimeout(timer);
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .catch(function (e) { clearTimeout(timer); throw e; });
  }

  /* Turn Yahoo's chart payload into { price, ath, athDate }.
     Yahoo has no all-time-high field, so we take the highest value in the
     full monthly history. Yahoo's history is split-adjusted, which matters:
     TQQQ split 2:1 in Jan 2022 and a raw series would put the record at
     roughly twice where it belongs. */
  function parseYahoo(data) {
    var result = data && data.chart && data.chart.result && data.chart.result[0];
    if (!result || !result.meta) throw new Error("unexpected shape");

    var meta  = result.meta;
    var price = meta.regularMarketPrice;
    if (typeof price !== "number" || !isFinite(price) || price <= 0) {
      throw new Error("no usable price");
    }

    var ath = null, athDate = null;
    var stamps = result.timestamp || [];
    var quote  = result.indicators && result.indicators.quote && result.indicators.quote[0];
    var highs  = (quote && quote.high) || [];
    for (var i = 0; i < highs.length; i++) {
      var h = highs[i];
      if (typeof h === "number" && isFinite(h) && (ath === null || h > ath)) {
        ath = h;
        athDate = stamps[i] ? new Date(stamps[i] * 1000).toISOString() : null;
      }
    }
    if (ath === null || price > ath) { ath = price; athDate = new Date().toISOString(); }

    // sanity: an all-time high cannot sit below the 52-week high or today's price
    var week52 = meta.fiftyTwoWeekHigh;
    if (typeof week52 === "number" && isFinite(week52) && ath < week52 - 0.01) {
      ath = week52; athDate = null;
    }
    if (ath < price) { ath = price; athDate = new Date().toISOString(); }

    // detect an unadjusted series: highs far above the adjusted closes
    var maxAdj = null;
    var adj = result.indicators && result.indicators.adjclose && result.indicators.adjclose[0];
    var closes = (adj && adj.adjclose) || [];
    for (var j = 0; j < closes.length; j++) {
      var c = closes[j];
      if (typeof c === "number" && isFinite(c) && (maxAdj === null || c > maxAdj)) maxAdj = c;
    }
    var suspect = maxAdj !== null && ath > maxAdj * 1.5;

    return {
      price:   Math.round(price * 100) / 100,
      ath:     suspect ? null : Math.round(ath * 100) / 100,
      athDate: suspect ? null : athDate,
      asOf:    meta.regularMarketTime
                 ? new Date(meta.regularMarketTime * 1000).toISOString()
                 : new Date().toISOString(),
      source:  "Yahoo Finance",
      suspect: suspect
    };
  }

  function get() {
    if (cached) return Promise.resolve(cached);
    if (pending) return pending;

    pending = withTimeout(PROXY)
      .then(parseYahoo)
      .catch(function (e1) {
        if (window.console) console.info("[Tran to Fire] proxy route failed:", e1.message);
        // fall back to the serverless function, which returns a ready-made shape
        return withTimeout(FUNCTION).then(function (d) {
          if (!d || typeof d.price !== "number") throw new Error(d && d.error ? d.error : "no price");
          return {
            price: d.price,
            ath: (!d.suspect && typeof d.ath === "number") ? d.ath : null,
            athDate: d.athDate || null,
            asOf: d.asOf,
            source: d.source || "Yahoo Finance",
            suspect: !!d.suspect
          };
        });
      })
      .then(function (r) {
        if (r.suspect && window.console) {
          console.warn("[Tran to Fire] all-time high looked unadjusted; ignoring it");
        }
        cached = r;
        return r;
      })
      .catch(function (e) {
        if (window.console) {
          console.info("[Tran to Fire] live price unavailable:", e.message,
            "\u2014 the site is using the last logged price instead.");
        }
        return null;
      });

    return pending;
  }

  function asOfLabel(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    try {
      return d.toLocaleString("en-AU", {
        day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
        timeZone: "Australia/Sydney"
      });
    } catch (e) { return d.toLocaleString("en-AU"); }
  }

  /* ---------------------------------------------------------------------
     Monthly closing history for a fund, used by the benchmark comparison.

     Same proxy trick as above, one route per symbol.

     The plain close is preferred over the adjusted close. Yahoo's close is
     already corrected for splits, which is what a comparison spanning years
     needs, but it is NOT corrected for distributions. That is deliberate: it
     is the price you would actually have paid that month, and it can be
     checked against any price history. It also means distributions are
     ignored for all three funds, the same way the rest of this site ignores
     them. QQQ pays out the most of the three, so QQQ is the one that
     understates by the most.

     The two charts on Home that run from 2006 (js/since.js) do count
     distributions, as the fund table's returns do (js/funds.js). Twenty
     years is long enough for them to matter, so those charts grow each buy
     by `total`, the adjusted close. SPY is here for those charts alone. It
     stands for the S&P 500 there because VOO only began in September 2010.
     --------------------------------------------------------------------- */

  var ROUTES = { TQQQ: PROXY, QQQ: "/api/price-qqq", QLD: "/api/price-qld",
                 UPRO: "/api/price-upro", SSO: "/api/price-sso",
                 VOO: "/api/price-voo", SPY: "/api/price-spy",
                 SCHD: "/api/price-schd", GLDM: "/api/price-gldm", DBMF: "/api/price-dbmf",
                 SGOV: "/api/price-sgov" };
  var seriesCache = {};

  function monthKey(unixSeconds) {
    var d = new Date(unixSeconds * 1000);
    return d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2);
  }

  function parseSeries(data) {
    var result = data && data.chart && data.chart.result && data.chart.result[0];
    if (!result) throw new Error("unexpected shape");

    var stamps = result.timestamp || [];
    var adj    = result.indicators && result.indicators.adjclose && result.indicators.adjclose[0];
    var adjArr = (adj && adj.adjclose) || [];
    var quote  = result.indicators && result.indicators.quote && result.indicators.quote[0];
    var rawArr = (quote && quote.close) || [];
    var hiArr  = (quote && quote.high)  || [];

    var months = {}, highs = {}, total = {}, order = [], last = null, totalLast = null, count = 0, newest = "", oldest = "";
    for (var i = 0; i < stamps.length; i++) {
      var v = rawArr[i];
      if (typeof v !== "number" || !isFinite(v) || v <= 0) v = adjArr[i];
      if (typeof v !== "number" || !isFinite(v) || v <= 0) continue;
      var key = monthKey(stamps[i]);
      months[key] = v;

      /* The month's intraday high, not its close. A record high measured on
         closes misses any peak that happened inside a month and never held to
         the last session, which is most of them, so every drawdown afterwards
         reads shallower than it was and the tier lands a rung low. */
      var h = hiArr[i];
      highs[key] = (typeof h === "number" && isFinite(h) && h >= v) ? h : v;
      order.push(key);
      if (key > newest) newest = key;
      if (!oldest || key < oldest) oldest = key;
      last = v;

      // adjusted close as well: dividends reinvested, for total-return figures
      var t = adjArr[i];
      if (typeof t !== "number" || !isFinite(t) || t <= 0) t = v;
      total[key] = t;
      totalLast = t;
      count++;
    }
    if (!count) throw new Error("no usable history");

    /* One bad print can become the record high on its own.

       Yahoo occasionally returns a single month's high on the wrong side of a
       split while its neighbours are correct: SSO's September 2024 comes back
       at $85.57 with August and October near $46, which is that month's
       pre-split price. Taken as the record it puts SSO 20% down when it is 7%
       down, and the tier reads a rung deeper than it should.

       So a month whose high is more than half again above BOTH the month
       before and the month after is dropped. Real moves do not look like that:
       across the full history of these funds the largest genuine spike over
       both neighbours is about 1.17x, and the bad bar is 1.83x, so the
       threshold sits well clear of either. The first and last months have only
       one neighbour and are left alone. */
    for (var n = 1; n < order.length - 1; n++) {
      var k = order[n], prev = highs[order[n - 1]], next = highs[order[n + 1]];
      if (highs[k] > prev * 1.5 && highs[k] > next * 1.5) {
        if (window.console) {
          console.info("[Tran to Fire] dropped a suspect high for " + k + ": " +
            highs[k].toFixed(2) + " against " + prev.toFixed(2) + " and " +
            next.toFixed(2) + " either side. Looks like an unadjusted print.");
        }
        highs[k] = months[k];          // fall back to that month's close
      }
    }

    var meta = result.meta || {};

    /* The highest monthly close, used to screen the 52-week high below. An
       unadjusted figure sits far above every adjusted close in the series. */
    var maxClose = 0;
    for (var mk in months) if (months[mk] > maxClose) maxClose = months[mk];

    return {
      months:    months,
      highs:     highs,
      total:     total,
      newest:    newest,
      oldest:    oldest,
      last:      last,
      totalLast: totalLast,
      maxClose:  maxClose,
      week52:    typeof meta.fiftyTwoWeekHigh === "number" && isFinite(meta.fiftyTwoWeekHigh)
                   ? meta.fiftyTwoWeekHigh : null,
      asOf:   meta.regularMarketTime
                ? new Date(meta.regularMarketTime * 1000).toISOString()
                : new Date().toISOString()
    };
  }

  /* Resolves to null on any failure. The caller must cope with that: the
     benchmark is an extra, never a dependency. */
  function series(symbol) {
    var route = ROUTES[symbol];
    if (!route) return Promise.resolve(null);
    if (seriesCache[symbol]) return seriesCache[symbol];

    seriesCache[symbol] = withTimeout(route)
      .then(parseSeries)
      .then(function (r) { r.symbol = symbol; return r; })
      .catch(function (e) {
        if (window.console) {
          console.info("[Tran to Fire] history unavailable for " + symbol + ":", e.message);
        }
        seriesCache[symbol] = null;
        return null;
      });

    return seriesCache[symbol];
  }

  /* ---------------------------------------------------------------------
     Daily closes, for pricing a buy on the day it happened.

     A monthly bar only exists once the month has ended, so a fresh buy has
     nothing to price against. Daily closes are there the next morning.
     --------------------------------------------------------------------- */

  var DAILY = { TQQQ: "/api/daily-tqqq", QQQ: "/api/daily-qqq", QLD: "/api/daily-qld",
                SSO: "/api/daily-sso", VOO: "/api/daily-voo", UPRO: "/api/daily-upro",
                SCHD: "/api/daily-schd", GLDM: "/api/daily-gldm", DBMF: "/api/daily-dbmf" };
  var dailyCache = {};

  function dayKey(unixSeconds) {
    var d = new Date(unixSeconds * 1000);
    return d.getUTCFullYear() + "-" +
           ("0" + (d.getUTCMonth() + 1)).slice(-2) + "-" +
           ("0" + d.getUTCDate()).slice(-2);
  }

  function parseDaily(data) {
    var result = data && data.chart && data.chart.result && data.chart.result[0];
    if (!result) throw new Error("unexpected shape");

    var stamps = result.timestamp || [];
    var quote  = result.indicators && result.indicators.quote && result.indicators.quote[0];
    var closes = (quote && quote.close) || [];
    var his    = (quote && quote.high)  || [];
    var adj    = result.indicators && result.indicators.adjclose && result.indicators.adjclose[0];
    var adjArr = (adj && adj.adjclose) || [];

    var days = {}, highs = {}, total = {}, dates = [], n = 0;
    for (var i = 0; i < stamps.length; i++) {
      var v = closes[i];
      if (typeof v !== "number" || !isFinite(v) || v <= 0) continue;
      var k = dayKey(stamps[i]);
      days[k] = v;
      var h = his[i];
      highs[k] = (typeof h === "number" && isFinite(h) && h >= v) ? h : v;
      // the close with dividends put back in, for the S&P 500 on Performance
      var t = adjArr[i];
      total[k] = (typeof t === "number" && isFinite(t) && t > 0) ? t : v;
      dates.push(k);
      n++;
    }
    if (!n) throw new Error("no usable daily history");
    dates.sort();

    /* Same screen as the monthly series: a day whose high is more than half as
       high again as both neighbours is a bad print, usually a pre-split price,
       and it would otherwise become the record. */
    for (var j = 1; j < dates.length - 1; j++) {
      var dk = dates[j], hp = highs[dates[j - 1]], hn = highs[dates[j + 1]];
      if (highs[dk] > hp * 1.5 && highs[dk] > hn * 1.5) highs[dk] = days[dk];
    }
    return { days: days, highs: highs, total: total, dates: dates };
  }

  /* Resolves to null on any failure. Callers fall back to monthly closes. */
  function daily(symbol) {
    var route = DAILY[symbol];
    if (!route) return Promise.resolve(null);
    if (dailyCache[symbol]) return dailyCache[symbol];

    dailyCache[symbol] = withTimeout(route)
      .then(parseDaily)
      .then(function (r) { r.symbol = symbol; return r; })
      .catch(function (e) {
        if (window.console) {
          console.info("[Tran to Fire] daily history unavailable for " + symbol + ":", e.message);
        }
        dailyCache[symbol] = null;
        return null;
      });

    return dailyCache[symbol];
  }

  /* ---------------------------------------------------------------------
     Which day was a month's buy made on?

     The log's date if it has one. Otherwise the trading day in that month
     whose close is nearest the logged price, which is an inference but beats
     treating the whole month as one day. With no trading day in the month yet,
     the 28th, so a price lookup walks back to the latest close there is; for
     the record high the result is the same as any other day in that month,
     since there are no trading days in it to count. Every page uses this
     one function, so the benchmark and the record high can never disagree
     about when a buy happened.
     --------------------------------------------------------------------- */
  function buyDate(row, d) {
    if (row && typeof row.date === "string" && row.date.length === 10) return row.date;
    var month = row && row.month, best = null, gap = Infinity;
    if (d && row && row.price > 0) {
      for (var i = 0; i < d.dates.length; i++) {
        var k = d.dates[i];
        if (k.slice(0, 7) !== month) continue;
        var g = Math.abs(d.days[k] - row.price);
        if (g < gap) { gap = g; best = k; }
      }
    }
    return best || (month + "-28");
  }

  /* ---------------------------------------------------------------------
     The record high as it stood on each buy day.

     Every month is measured against the highest price before that buy: the
     intraday highs of every earlier month, plus the daily highs of the buy
     month up to the day before the order. Not today's record. Measuring an
     old month against today's high would read it a rung deeper than it was
     whenever a new high had been set since, and once that crossed a tier line
     the engine would recompute the month's share count and the log would show
     a purchase that never happened.

     Today's record still drives today's figures. withHighs() hands back both:
     a copy of the fund's settings whose rows each carry the high as of their
     buy, and the record high now, for the revaluation at today's price.
     --------------------------------------------------------------------- */
  var highsCache = {};

  function withHighs(sleeve) {
    if (!sleeve) return Promise.resolve(null);
    var sym = sleeve.sym;
    if (highsCache[sym]) return highsCache[sym];

    highsCache[sym] = Promise.all([series(sym), daily(sym), quoteFor(sym)]).then(function (got) {
      var s = got[0], d = got[1], q = got[2];
      var cfg = {};
      for (var k in sleeve) cfg[k] = sleeve[k];
      cfg.ATH_NOW   = q && q.ath > 0 ? q.ath : null;
      cfg.PRICE_NOW = q && q.price > 0 ? q.price : null;
      if (!s || !s.highs) return cfg;            // no history: keep whatever seed there was

      var keys = Object.keys(s.highs).sort();
      var rows = (sleeve.rows || []).map(function (r) {
        var out = {};
        for (var rk in r) out[rk] = r[rk];
        var on = buyDate(r, d), month = r.month, hi = 0;
        for (var i = 0; i < keys.length && keys[i] < month; i++) {
          if (s.highs[keys[i]] > hi) hi = s.highs[keys[i]];
        }
        if (d && d.highs) {
          for (var j = 0; j < d.dates.length; j++) {
            var dk = d.dates[j];
            if (dk.slice(0, 7) === month && dk < on && d.highs[dk] > hi) hi = d.highs[dk];
          }
        }
        if (hi > 0) out.high = Math.max(hi, Number(r.high) || 0);
        out.buyOn = on;
        return out;
      });
      cfg.rows = rows;
      if (rows.length && rows[0].high > 0) cfg.HIGH_WATER_MARK = rows[0].high;
      return cfg;
    }).catch(function (e) {
      if (window.console) console.info("[Tran to Fire] record highs unavailable for " + sym + ":", e && e.message);
      highsCache[sym] = null;
      return null;
    });
    return highsCache[sym];
  }

  /* ---------------------------------------------------------------------
     The last record high Yahoo gave, kept in the browser.

     There is no figure for this in the repository any more. Instead every
     successful fetch writes what it got to localStorage, and a failed fetch
     reads it back, so a dead feed shows the last real Yahoo number rather
     than a blank or a constant somebody typed months ago. It refreshes itself
     on every load that works.

     It expires. A forward split halves the price overnight and a remembered
     pre-split high would read every drawdown about twice as deep as it is,
     which is the direction that spends the reserve. ProShares split these
     funds in November 2025. Anything older than 120 days is thrown away
     instead of trusted, which is far longer than the monthly visit that
     refreshes it.
     --------------------------------------------------------------------- */

  var STORE_PREFIX = "ttf:high:";
  var STORE_MAX_AGE = 120 * 24 * 60 * 60 * 1000;

  function rememberHigh(symbol, ath, athDate) {
    if (!(ath > 0)) return;
    try {
      window.localStorage.setItem(STORE_PREFIX + symbol, JSON.stringify({
        ath: ath, athDate: athDate || null, savedAt: Date.now()
      }));
    } catch (e) { /* private browsing, quota, storage off: nothing to do */ }
  }

  function storedHigh(symbol) {
    var raw;
    try { raw = window.localStorage.getItem(STORE_PREFIX + symbol); }
    catch (e) { return null; }
    if (!raw) return null;

    var kept;
    try { kept = JSON.parse(raw); } catch (e) { return null; }
    if (!kept || !(kept.ath > 0) || !(kept.savedAt > 0)) return null;

    if (Date.now() - kept.savedAt > STORE_MAX_AGE) {
      try { window.localStorage.removeItem(STORE_PREFIX + symbol); } catch (e) {}
      if (window.console) {
        console.info("[Tran to Fire] discarded a remembered high for " + symbol +
          "; older than 120 days and a split could have moved it.");
      }
      return null;
    }
    return kept;
  }

  /* Live price and record high for any sleeve.

     TQQQ keeps get(), which has the serverless function behind it as a second
     route. Everything else derives both figures from the monthly history that
     series() already fetches. The high comes from the full split-adjusted
     history rather than from any published "all-time high" field, because two
     sites publish provably wrong figures for these funds by using unadjusted
     data.

     The monthly series alone is not enough. Yahoo's bar for the month still
     running does not carry the month's own intraday high: on 7 August 2026 the
     August bar came back with a high of 71.83, the last session's high, while
     SSO had traded at 72.42 on 5 August. The record read 71.83 and the
     drawdown 0.2% instead of 1.0%. So the 52-week high is taken from meta and
     used whenever it is higher, screened first against the highest monthly
     close so an unadjusted figure cannot get in.

     The figure is printed to the console once per load so it can be checked
     against a data site without opening the network tab. */
  var quoteCache = {};

  function quoteFor(symbol) {
    if (symbol === "TQQQ") return get();
    if (quoteCache[symbol] !== undefined) return Promise.resolve(quoteCache[symbol]);

    return series(symbol).then(function (s) {
      if (!s || !s.months || !s.newest) return (quoteCache[symbol] = null);
      var ath = 0, athKey = "", src = s.highs || s.months;
      for (var k in src) {
        if (src[k] > ath) { ath = src[k]; athKey = k; }
      }
      var price = s.months[s.newest];
      if (!(price > 0)) return (quoteCache[symbol] = null);

      // the running month's bar can lag its own intraday peak
      if (s.week52 !== null && s.week52 > ath) {
        if (s.maxClose > 0 && s.week52 > s.maxClose * 1.5) {
          if (window.console) {
            console.info("[Tran to Fire] ignored a 52-week high for " + symbol + ": " +
              s.week52.toFixed(2) + " against a highest monthly close of " +
              s.maxClose.toFixed(2) + ". Looks unadjusted.");
          }
        } else {
          ath = s.week52;
          athKey = "52-week high";
        }
      }
      if (price > ath) { ath = price; athKey = "today"; }

      if (window.console && ath > 0) {
        console.info("[Tran to Fire] " + symbol + " record high from Yahoo's full history: " +
          ath.toFixed(2) + " (" + athKey + ").");
      }
      rememberHigh(symbol, ath, athKey);
      return (quoteCache[symbol] = {
        price: price, ath: ath > 0 ? ath : null, athDate: athKey,
        asOf: s.asOf, source: "Yahoo Finance", suspect: false
      });
    }).catch(function () { return (quoteCache[symbol] = null); });
  }

  /* ---------------------------------------------------------------------
     The Australian dollar, in US dollars, day by day since July 2026.

     { now, on(date) }: the latest rate, and the rate on a day or on the last
     trading day before it. Resolves to null on any failure, and Progress then
     leaves its Australian dollar figures out.

     A day's bar is stamped at midnight in London, which in summer is 11pm UTC
     the day before, so two hours are added before the date is read. A rate
     outside 30 cents to $1.30 is not believed.
     --------------------------------------------------------------------- */
  var audAsk = null;
  function aud() {
    if (audAsk) return audAsk;
    audAsk = withTimeout("/api/daily-aud").then(function (data) {
      var r = data && data.chart && data.chart.result && data.chart.result[0];
      var q = r && r.indicators && r.indicators.quote && r.indicators.quote[0];
      var t = (r && r.timestamp) || [], c = (q && q.close) || [], days = [];
      for (var i = 0; i < t.length; i++) if (typeof c[i] === "number" && c[i] > 0.3 && c[i] < 1.3) days.push([dayKey(t[i] + 7200), c[i]]);
      if (!days.length) throw new Error("no usable rates");
      return {
        now: days[days.length - 1][1],
        on: function (date) {
          var v = null;
          for (var k = 0; k < days.length && days[k][0] <= date; k++) v = days[k];
          // nothing within ten days before it is a gap, not a weekend
          return v && (new Date(date) - new Date(v[0])) / 864e5 <= 10 ? v[1] : null;
        }
      };
    }).catch(function (e) {
      if (window.console) console.info("[Tran to Fire] exchange rate unavailable:", e && e.message);
      audAsk = null;
      return null;
    });
    return audAsk;
  }

  window.TTF_LIVE = { get: get, quoteFor: quoteFor, series: series, aud: aud,
                      daily: daily, asOfLabel: asOfLabel,
                      storedHigh: storedHigh, rememberHigh: rememberHigh,
                      buyDate: buyDate, withHighs: withHighs };
})();
