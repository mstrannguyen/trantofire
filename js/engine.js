/* ===========================================================================
   TranToFire — the rules, in code.

   Given a list of months and a price for each, this works out everything else
   exactly the way the strategy says it should. It is the same arithmetic that
   is written out in plain English on /strategy/, so if the two ever disagree,
   one of them is a bug and I want to know.
   =========================================================================== */
(function () {
  "use strict";

  var TIERS = [
    { at: 0.60, pct: 1.00, label: "Crash",    n: 3 },
    { at: 0.40, pct: 0.67, label: "Deep dip", n: 2 },
    { at: 0.20, pct: 0.33, label: "Dip",      n: 1 },
    { at: 0.00, pct: 0.20, label: "Baseline", n: 0 }
  ];

  /* A fund with EVERY set has no ladder: all of its cash goes in every month,
     whatever the price has done. */
  var EVERY = { at: 0, pct: 1, label: "Every month", n: 0, every: true };

  function tierFor(drawdown) {
    /* Rounded to six decimal places first. A price exactly 20% under the high
       comes out of the subtraction as 0.19999999999999993, which would land on
       the rung below the one the rules name. */
    var d = Math.round(Math.abs(drawdown) * 1e6) / 1e6;
    for (var i = 0; i < TIERS.length; i++) {
      if (d >= TIERS[i].at) return TIERS[i];
    }
    return TIERS[TIERS.length - 1];
  }

  function monthLabel(ym) {
    var parts = String(ym).split("-");
    var d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, 1);
    if (isNaN(d.getTime())) return String(ym);
    return d.toLocaleDateString("en-AU", { month: "short", year: "numeric" });
  }

  /* Whether the fixed rate in the settings is credited in a month. */
  function rateRuns(cfg, ym) {
    return !cfg.CASH_RATE_TO || String(ym) <= String(cfg.CASH_RATE_TO);
  }
  function monthAfter(ym) {
    var y = parseInt(String(ym).slice(0, 4), 10), m = parseInt(String(ym).slice(5, 7), 10);
    return m === 12 ? (y + 1) + "-01" : y + "-" + (m < 9 ? "0" : "") + (m + 1);
  }

  /* ---------- dividends ----------

     A dividend belongs to whoever held the shares the day before the
     ex-dividend date. The US holds back its tax, and the rest joins the fund's
     own cash on the day it is paid, for the next buy to count with everything
     else. Like interest it is a RETURN, not a contribution. The broker pays in
     whole cents, so each figure is rounded to the cent here too. */
  function cent(v) { return Math.round((v + 1e-9) * 100) / 100; }
  function today(cfg) {
    if (cfg.TODAY) return cfg.TODAY;
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function payment(x, held, cfg) {
    var n = 0;
    held.forEach(function (h) { if (h.on < x.ex) n = h.shares; });
    var gross = cent(n * x.per), tax = cent(gross * (isFinite(cfg.DIV_TAX) ? Number(cfg.DIV_TAX) : 0));
    return { ex: x.ex, paid: x.paid, per: x.per, shares: n, gross: gross, tax: tax, net: cent(gross - tax), into: null };
  }

  /* Walks the months in order, applying the rules month by month. */
  function run(rows, cfg) {
    /* The record high is not stored anywhere. It comes from Yahoo on every
       load, so before that arrives there is nothing to measure against.

       The running maximum of the logged prices is still tracked, because the
       tier has to resolve to something for the share counts to compute, and
       that maximum is a floor on the true high: it can read a drawdown too
       shallow but never too deep. What it must not do is get printed as
       though it were the record. Every row carries highKnown for that, and a
       caller showing a drawdown, a tier or a high-water mark has to check it.
       An explicit `high:` on a row is a real record and sets it true. */
    var haveHigh = isFinite(cfg.HIGH_WATER_MARK) && Number(cfg.HIGH_WATER_MARK) > 0;
    var high     = haveHigh ? Number(cfg.HIGH_WATER_MARK) : 0;
    var reserve  = 0;
    var shares   = 0;
    var invested = 0;    // total spent on shares
    var moneyIn  = 0;    // total contributed
    var interest = 0;    // cumulative interest earned on the reserve
    var feesPaid = 0;    // cumulative brokerage actually paid
    var mgmtDrag = 0;    // ESTIMATE of the fund's expense ratio, not deducted
    var outTotal = 0;    // cash taken out of the reserve, to date
    var out      = [];

    var divs     = 0;    // cumulative dividends, after the US tax
    var held     = [];   // the share count after each buy, with its day
    var paid     = [];   // every payment so far
    var asOf     = today(cfg);
    var due      = (cfg.DIVIDENDS || []).filter(function (x) { return x.paid <= asOf; })
      .sort(function (a, b) { return a.paid < b.paid ? -1 : 1; });

    // Interest on the idle reserve. An Australian saver or offset account
    // accrues daily and pays monthly, so a twelfth of the annual rate each
    // month is the honest approximation. Interest is a RETURN, not a
    // contribution, so it lifts the portfolio without lifting money-in.
    // CASH_RATE_TO is the last month that rate is credited. After it the cash
    // waits in SGOV, a fund of US Treasury bills, and a month's interest is
    // what SGOV paid since the last buy, less the brokerage on its orders:
    // the `interest:` typed on that month's line, and nothing without one.
    var monthlyRate = (isFinite(cfg.CASH_RATE) ? Number(cfg.CASH_RATE) : 0) / 12;
    var firstMonth  = true;

    rows.slice().sort(function (a, b) {
      return String(a.month) < String(b.month) ? -1 : 1;
    }).forEach(function (r) {
      var price = Number(r.price);
      if (!isFinite(price) || price <= 0) return;

      var contribution = isFinite(r.contribution) ? Number(r.contribution) : cfg.CONTRIBUTION;
      var fill         = isFinite(r.fill) ? Number(r.fill) : price;

      // the reserve earns interest for the month before the new money lands.
      // Nothing accrues in the very first month: there was no reserve yet.
      var monthInterest = 0;
      var typed = !firstMonth && r.interest !== undefined && isFinite(r.interest);
      if (typed || (!firstMonth && rateRuns(cfg, r.month) && monthlyRate > 0 && reserve > 0)) {
        monthInterest = typed ? Number(r.interest) : reserve * monthlyRate;
        reserve  += monthInterest;
        interest += monthInterest;
      }
      firstMonth = false;

      // the dividends paid since the last buy, up to the day of this one
      var on = r.date || r.month + "-01", monthDivs = 0, joined = [];
      while (due.length && due[0].paid <= on) {
        var got = payment(due.shift(), held, cfg);
        if (!(got.net > 0)) continue;
        got.into = r.month;
        monthDivs += got.net;
        joined.push(got); paid.push(got);
      }
      divs += monthDivs;

      // The high-water mark only ever ratchets upward. It normally rises from
      // the prices logged here, but the site only ever sees one price a month
      // and that is the day you bought. If the fund set a record BETWEEN buy
      // days, say so with `high:` on that month's line or every later drawdown
      // is wrong.
      if (isFinite(r.high) && Number(r.high) > high) { high = Number(r.high); haveHigh = true; }
      if (price > high) high = price;

      var drawdown  = (price - high) / high;          // 0 or negative
      var tier      = cfg.EVERY ? EVERY : tierFor(drawdown);
      var available = reserve + contribution + monthDivs;
      var target    = available * tier.pct;

      // The rules decide the share count on the tier amount alone, at the same
      // price the tier was measured against: the last close before the order
      // went in. The fill only decides what the shares cost, so an order sized
      // the night before and filled at the open always matches the rules.
      // Brokerage is then taken out of the cash afterwards, so the fee reduces
      // the reserve rather than the size of the buy.
      var brokerage = isFinite(r.fee) ? Number(r.fee)
                    : (isFinite(cfg.BROKERAGE) ? Number(cfg.BROKERAGE) : 0);

      // With no ladder the whole of the cash is spent, so the count has to
      // leave room for the brokerage. The hair added is for cash that comes to
      // exactly a whole number of shares, which the division can leave just under.
      var ruleBought = Math.max(0, Math.floor(cfg.EVERY ? (target - brokerage) / price + 1e-9 : target / price));
      var bought     = isFinite(r.shares) ? Number(r.shares) : ruleBought;
      var deviated   = bought !== ruleBought;

      var fee   = bought > 0 ? brokerage : 0;         // no trade, no brokerage
      var spent = bought * fill + fee;
      feesPaid += fee;

      reserve  = available - spent;
      shares  += bought;
      invested += spent;
      moneyIn += contribution;

      // Cash taken out of the reserve after this month's buy, for something
      // else. It was mine and it left, so it comes off the money in as well as
      // the reserve, and the return in dollars doesn't move.
      var takenOut = isFinite(r.out) && Number(r.out) > 0 ? Number(r.out) : 0;
      reserve  -= takenOut;
      moneyIn  -= takenOut;
      outTotal += takenOut;

      /* ---------- the annual rebalance ----------

         Only a sleeve with cfg.REBALANCE has one, and only in its month, and
         only from its start date. It runs AFTER that month's ordinary buy, on
         the parcel as it then stands: this fund's shares plus this fund's
         reserve, nothing else.

         Above the target weight, sell the excess into the reserve. Below it,
         buy with the reserve. Whole shares, rounded down either way, so the
         result lands just short of the target rather than past it. Brokerage
         is charged on the trade in either direction, on top of the buy's.

         `rebalance:` on a data row overrides the share count, positive to buy
         and negative to sell, the same way `shares:` overrides the buy. */
      var reb = null;
      var R   = cfg.REBALANCE;
      if (R && isFinite(R.target) &&
          parseInt(r.month.slice(5, 7), 10) === R.month &&
          (!R.from || r.month >= R.from)) {

        var parcel     = shares * fill + reserve;
        var wantShares = parcel * R.target;
        var overBy     = shares * fill - wantShares;
        var n;

        if (isFinite(r.rebalance)) {
          n = Number(r.rebalance);
        } else if (overBy > 0) {
          n = -Math.floor(overBy / fill);                 // sell down
        } else {
          n = Math.floor(-overBy / fill);                 // top up
        }

        // a top-up cannot spend cash the reserve does not have
        if (n > 0) n = Math.min(n, Math.floor(Math.max(0, reserve - brokerage) / fill));
        if (n < 0) n = Math.max(n, -shares);              // and cannot sell what is not held

        if (n !== 0) {
          var rebFee = brokerage;

          /* Selling takes its share of the cost basis out with it, so the
             average cost of what is left does not move. Without this the basis
             stayed put while the share count dropped, and one August sale sent
             the average cost above the price and turned a profit into a loss
             on every line after it. */
          if (n < 0) invested += n * (shares ? invested / shares : 0);
          else       invested += n * fill + rebFee;

          reserve -= n * fill + rebFee;                   // n negative adds cash
          shares  += n;
          feesPaid += rebFee;
          reb = { shares: n, value: Math.abs(n) * fill, fee: rebFee,
                  target: R.target, manual: isFinite(r.rebalance) };
        }
      }

      held.push({ on: on, shares: shares });

      // A month's row values the shares at the price paid, the same price the
      // cost was worked out from. The logged price, the last close before the
      // order, decides the tier and the share count and nothing else. Valuing
      // at that close as well put shares bought the next morning on the books
      // at a price they were never bought at: November 2026's QLD row came
      // out $14.30 lower than at the price paid.
      var etfValue  = shares * fill;
      var portfolio = etfValue + reserve;

      // Estimate of the expense ratio borne this month. NOT subtracted from
      // portfolio: the market price is already net of it. This exists so the
      // cost is visible rather than silently buried in the price.
      var monthMgmt = etfValue * ((isFinite(cfg.EXPENSE_RATIO) ? Number(cfg.EXPENSE_RATIO) : 0) / 12);
      mgmtDrag += monthMgmt;
      var pl        = portfolio - moneyIn;

      out.push({
        month:      r.month,
        label:      monthLabel(r.month),
        note:       r.note || "",
        price:      price,
        fill:       fill,
        high:       high,
        highKnown:  haveHigh,
        drawdown:   drawdown,
        tier:       tier,
        available:  available,
        deployPct:  tier.pct,
        target:     target,
        ruleBought: ruleBought,
        bought:     bought,
        deviated:   deviated,
        fee:        fee,
        spent:      spent,
        reserve:    reserve,
        takenOut:       takenOut,        // cash taken out after this buy
        takenOutTotal:  outTotal,        // the same, to date
        rebalance:      reb,             // null in every month but the one
        interest:       monthInterest,   // earned this month
        interestTotal:  interest,        // earned to date
        dividends:      monthDivs,       // paid since the last buy, after the US tax
        dividendList:   joined,
        dividendTotal:  divs,            // the same, to date
        brokerage:      fee + (reb ? reb.fee : 0),   // buy and rebalance both
        brokerageTotal: feesPaid,        // paid to date
        mgmtMonth:      monthMgmt,       // estimated fund fee this month
        mgmtTotal:      mgmtDrag,        // estimated fund fee to date
        shares:     shares,
        avgCost:    shares ? invested / shares : null,
        etfValue:   etfValue,
        portfolio:  portfolio,
        moneyIn:    moneyIn,
        pl:         pl,
        ret:        moneyIn ? pl / moneyIn : 0,
        pctEtf:     portfolio ? etfValue / portfolio : 0,
        pctCash:    portfolio ? reserve / portfolio : 0
      });
    });

    /* What has been paid since the last buy is in the cash today, though no
       month's row has it yet. It rides on the last row as `late`, for
       standing(), revalue() and next() to add. The row itself stays as it was
       on the day of the buy. */
    var last = out[out.length - 1], late = 0, lateList = [];
    if (last) {
      due.forEach(function (x) {
        var p = payment(x, held, cfg);
        if (p.net > 0) { late += p.net; lateList.push(p); paid.push(p); }
      });
      last.late = late;
      last.lateList = lateList;
    }
    out.payments = paid;
    return out;
  }

  /* Where a fund stands today at the last logged price: the last row, with
     any dividend paid since it in the cash. The pages show this until the live
     price arrives and revalue() takes over. */
  function standing(history) {
    if (!history || !history.length) return null;
    var last = history[history.length - 1], late = last.late || 0, out = {};
    for (var k in last) out[k] = last[k];
    out.reserve   = last.reserve + late;
    out.portfolio = last.portfolio + late;
    out.pl        = out.portfolio - last.moneyIn;
    out.ret       = last.moneyIn ? out.pl / last.moneyIn : 0;
    out.dividendTotal = last.dividendTotal + late;
    out.pctEtf    = out.portfolio ? last.etfValue / out.portfolio : 0;
    out.pctCash   = out.portfolio ? out.reserve / out.portfolio : 0;
    return out;
  }

  /* What the rules say to do next month, given where things stand. */
  /* athNow is today's record high. The rows carry the high as it stood on
     each buy day, so a record set since the last buy only reaches today's
     figures through this argument. */
  function next(history, cfg, priceNow, athNow) {
    var last      = history.length ? history[history.length - 1] : null;
    var haveHigh  = last ? !!last.highKnown
                         : (isFinite(cfg.HIGH_WATER_MARK) && Number(cfg.HIGH_WATER_MARK) > 0);
    var high      = last ? last.high : Number(cfg.HIGH_WATER_MARK) || 0;
    var reserve   = last ? last.reserve : 0;
    var price     = isFinite(priceNow) ? Number(priceNow) : (last ? last.price : null);
    if (price === null) return null;
    if (athNow > high) { high = Number(athNow); haveHigh = true; }
    if (price > high) high = price;

    var drawdown  = (price - high) / high;
    var tier      = cfg.EVERY ? EVERY : tierFor(drawdown);
    // the month's interest lands before the new money, exactly as run() adds it
    // when the month is logged, so the buy shown here is the buy the log will
    // call for at this price. Once the cash is in SGOV the interest is known
    // only when it is logged, a few dollars at most, so none is guessed here.
    var monthlyRate = (isFinite(cfg.CASH_RATE) ? Number(cfg.CASH_RATE) : 0) / 12;
    var interest  = last && reserve > 0 && rateRuns(cfg, monthAfter(last.month)) ? reserve * monthlyRate : 0;
    var late      = last ? last.late || 0 : 0;        // dividends paid since the last buy
    var available = reserve + interest + cfg.CONTRIBUTION + late;
    var target    = available * tier.pct;
    var bought    = Math.max(0, Math.floor(cfg.EVERY ? (target - (Number(cfg.BROKERAGE) || 0)) / price + 1e-9 : target / price));

    return {
      price: price, high: high, highKnown: haveHigh, drawdown: drawdown, tier: tier,
      available: available, interest: interest, dividends: late, target: target, bought: bought,
      spend: bought * price
    };
  }


  /* Re-price the holdings at a live market price without altering the
     historical record. The monthly rows keep the prices actually paid; this
     only answers "what is the position worth right now?".

     Returns null if there is no history or no usable price. */
  function revalue(history, livePrice, athNow) {
    if (!history || !history.length) return null;
    var price = Number(livePrice);
    if (!isFinite(price) || price <= 0) return null;

    var last     = history[history.length - 1];
    var shares   = last.shares;
    var reserve  = last.reserve + (last.late || 0);   // interest to date, and any dividend since the last buy
    var moneyIn  = last.moneyIn;
    var interest = last.interestTotal || 0;
    var feesPaid = last.brokerageTotal || 0;
    var mgmtDrag = last.mgmtTotal || 0;
    var invested = shares ? last.avgCost * shares : 0;   // total spent on shares

    var etfValue  = shares * price;
    var portfolio = etfValue + reserve;
    var pl        = portfolio - moneyIn;

    // today's record, then the live price, can only lift the high-water mark
    var high = last.high;
    if (athNow > high) high = Number(athNow);
    if (price > high) high = price;
    var drawdown = (price - high) / high;
    var tier = last.tier && last.tier.every ? EVERY : tierFor(drawdown);

    return {
      price:      price,
      shares:     shares,
      reserve:    reserve,
      moneyIn:    moneyIn,
      takenOutTotal: last.takenOutTotal || 0,
      invested:   invested,
      etfValue:   etfValue,
      etfPl:      etfValue - invested,          // gain on the shares alone
      etfRet:     invested ? (etfValue - invested) / invested : 0,
      portfolio:  portfolio,
      pl:         pl,
      ret:        moneyIn ? pl / moneyIn : 0,
      interestTotal:  interest,
      dividendTotal:  (last.dividendTotal || 0) + (last.late || 0),
      late:           last.late || 0,
      brokerageTotal: feesPaid,
      mgmtTotal:      mgmtDrag,
      costsTotal:     feesPaid + mgmtDrag,
      avgCost:    last.avgCost,
      high:       high,
      highKnown:  !!last.highKnown || athNow > 0,
      drawdown:   drawdown,
      tier:       tier,
      pctEtf:     portfolio ? etfValue / portfolio : 0,
      pctCash:    portfolio ? reserve / portfolio : 0
    };
  }

  /* ---- shared formatting ---- */
  /* U+2212 rather than a hyphen: it is the real minus sign, drawn straight and
     to the same width as the figures. The sign goes before the $, because
     "$-3" is not how anyone writes minus three dollars. */
  function usd(v, dp) {
    if (v === null || v === undefined || !isFinite(v)) return "\u2014";
    dp = dp === undefined ? 0 : dp;
    var neg = v < 0;
    return (neg ? "\u2212" : "") + "$" + Math.abs(Number(v)).toLocaleString("en-US",
      { minimumFractionDigits: dp, maximumFractionDigits: dp });
  }
  function pct(v, dp) {
    if (v === null || v === undefined || !isFinite(v)) return "\u2014";
    dp = dp === undefined ? 1 : dp;
    var n = v * 100;
    return (n < 0 ? "\u2212" : "") + Math.abs(n).toFixed(dp) + "%";
  }
  /* Round normally — EXCEPT where rounding up would announce a tier boundary
     the rules have not actually crossed. 19.997% must not display as "20.0%"
     next to a Baseline tier, or the page looks like it contradicts itself. */
  function ddPct(v) {
    if (v === null || v === undefined || !isFinite(v)) return "\u2014";
    var d = Math.abs(v) * 100;
    var rounded = Math.round(d * 10) / 10;
    for (var i = 0; i < TIERS.length; i++) {
      var edge = TIERS[i].at * 100;
      if (edge > 0 && d < edge && rounded >= edge) {
        return (Math.floor(d * 10) / 10).toFixed(1) + "%";   // floor instead
      }
    }
    return rounded.toFixed(1) + "%";
  }

  /* Gridline values for a chart axis. Steps are 1, 2 or 5 times a power of
     ten, and every value is a whole multiple of the step, so zero is always
     one of them when the range crosses it. The charts used to put gridlines
     at quarters of whatever the range happened to be and label them rounded,
     which left a "0%" label sitting beside a line that was not zero. */
  function ticks(lo, hi, target) {
    var range = hi - lo;
    if (!(range > 0)) return { values: [lo], step: 0 };
    var want = (target || 4) + 1;
    var mag  = Math.pow(10, Math.floor(Math.log(range / (target || 4)) / Math.LN10));
    // whichever clean step lands closest to the wanted number of lines; on a
    // tie the larger step, so the axis never gets busier than it needs to be
    var step = mag, gap = Infinity;
    [0.5, 1, 2, 5, 10, 20].forEach(function (m) {
      var st = m * mag;
      var count = Math.floor(hi / st + 1e-9) - Math.ceil(lo / st - 1e-9) + 1;
      var off = Math.abs(count - want);
      if (off <= gap) { gap = off; step = st; }
    });
    var out = [];
    for (var k = Math.ceil(lo / step); k * step <= hi + step * 1e-9; k++) {
      var v = k * step;
      out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    }
    return { values: out, step: step };
  }

  /* Every result on the site goes through these two: a gain shows +, a loss
     shows the minus sign, and anything that rounds to zero at the precision
     shown carries neither, so a position a hair under break even is never
     printed as a loss. The sign is decided from the rounded figure, which is
     also what a reader sees, so the two can never disagree. */
  function signedPct(v, dp) {
    if (v === null || v === undefined || !isFinite(v)) return "\u2014";
    dp = dp === undefined ? 1 : dp;
    var f = Math.pow(10, dp), r = Math.round(v * 100 * f) / f;
    if (r === 0) r = 0;
    return (r > 0 ? "+" : r < 0 ? "\u2212" : "") + Math.abs(r).toFixed(dp) + "%";
  }
  function signedUsd(v, dp) {
    if (v === null || v === undefined || !isFinite(v)) return "\u2014";
    dp = dp === undefined ? 0 : dp;
    var f = Math.pow(10, dp), r = Math.round(v * f) / f;
    if (r === 0) r = 0;
    return (r > 0 ? "+" : r < 0 ? "\u2212" : "") + usd(Math.abs(r), dp);
  }
  /* "pos", "neg" or "flat", from the same rounded figure the reader sees. */
  function signClass(v, dp, asPct) {
    if (v === null || v === undefined || !isFinite(v)) return "";
    dp = dp === undefined ? (asPct ? 1 : 0) : dp;
    var f = Math.pow(10, dp), r = Math.round((asPct ? v * 100 : v) * f) / f;
    return r > 0 ? "pos" : r < 0 ? "neg" : "flat";
  }

  window.TTF_ENGINE = {
    run: run, next: next, revalue: revalue, standing: standing, tierFor: tierFor, monthLabel: monthLabel,
    TIERS: TIERS, ticks: ticks,
    signedPct: signedPct, signedUsd: signedUsd, signClass: signClass,
    usd: usd, pct: pct, ddPct: ddPct
  };
})();
