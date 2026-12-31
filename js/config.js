/* ===========================================================
   Tran to Fire — settings.
   Month-to-month you edit js/data.js, not this file.
   =========================================================== */
window.TTF = {

  // Interest earned on a cash reserve while it waits to be deployed.
  // 0.04 = 4% a year, accrued monthly. Set to 0 to ignore interest.
  CASH_RATE:  0.04,

  // The last month that rate is credited. From January 2027 the reserve waits
  // in SGOV (iShares 0-3 Month Treasury Bond ETF), and a month's interest is
  // what SGOV paid, typed as `interest:` on that month's line in js/data.js.
  CASH_RATE_TO: "2026-12",

  // US tax held back from each dividend before it is paid. 15% is the rate for
  // an Australian who has filed a W-8BEN. The payments are in js/data.js.
  DIV_TAX:    0.15,

  // Brokerage on each trade, in US dollars. Real money leaving the account, so
  // it comes out of the cash after the tier has set the share count, and it
  // reduces the reserve. Repeated on each fund below so a change there is all
  // it takes if the two ever stop matching.
  BROKERAGE:  3,

  /* ---------------------------------------------------------
     The five funds bought on a schedule, from January 2027. Until December
     2026 there were two, QLD and SSO.

     QLD and SSO are 2x, one on each index. Each runs its own reserve, its own
     high-water mark and its own tier ladder. Nothing is shared between them
     except the rules themselves, so a crash in one does not reach into the
     other's cash.

     SCHD, GDE and DBMF have no ladder. EVERY: true spends all the cash that
     fund has each month, whatever the price. Whole shares only, so a few
     dollars carry over, and the count leaves room for the brokerage.

     None of the five is ever rebalanced and none has a target. Bought and
     held: selling to trim a position realises a gain and hands over the tax,
     and the compounding after that runs on what is left.

     TQQQ and UPRO are not part of the plan and are not in this list. They
     appear on the site only as comparisons (each fund's `bench` pair, the
     fund table and the growth chart).
     --------------------------------------------------------- */
  SLEEVES: [
    {
      sym:          "QLD",
      index:        "Nasdaq-100",
      mult:         2,
      data:         "TTF_DATA",          // window.TTF_DATA
      CONTRIBUTION: 250,                 // US$ per month
      // No record high is stored. It comes from Yahoo's full split-adjusted
      // monthly history on every load, and from the 52-week high where the
      // running month's bar has not caught up with its own peak. If the fetch
      // fails the page says so rather than showing a figure that has been
      // sitting in this file going stale.
      //
      // Note for anyone checking this against a data site: QLD ran a 2:1
      // forward split on 20 November 2025. Several sites still report an
      // all-time high of $153.33 from 29 October 2025, which is the pre-split
      // price. Halved, that peak is $76.67, and the June 2026 one is higher.
      EXPENSE_RATIO:   0.0089,           // 0.89%, per the fund table on /
      BROKERAGE:       3,
      bench:        ["QQQ", "TQQQ"]      // the same money into 1x and 3x
    },
    {
      sym:          "SSO",
      index:        "S&P 500",
      mult:         2,
      data:         "TTF_DATA_SSO",      // window.TTF_DATA_SSO
      CONTRIBUTION: 250,
      // Live from Yahoo, same as QLD above. Nothing stored.
      //
      // Note for anyone checking this against a data site: SSO ran a 2:1
      // forward split on 20 November 2025, and several sites still publish an
      // unadjusted all-time high in the $160s that predates it. Everything
      // here is post-split.
      EXPENSE_RATIO:   0.0084,           // 0.84%, per the fund table on /
      BROKERAGE:       3,
      bench:        ["VOO", "UPRO"]      // the same money into 1x and 3x
    },
    {
      sym:          "SCHD",              // dividend shares
      index:        "Dow Jones U.S. Dividend 100",
      mult:         1,
      data:         "TTF_DATA_SCHD",
      CONTRIBUTION: 100,
      EVERY:        true,                // all of its cash, every month
      EXPENSE_RATIO:   0.0006,
      BROKERAGE:       3
    },
    {
      sym:          "GDE",               // US shares and gold futures
      index:        "",
      mult:         1,
      data:         "TTF_DATA_GDE",
      CONTRIBUTION: 100,
      EVERY:        true,
      EXPENSE_RATIO:   0.0020,
      BROKERAGE:       3
    },
    {
      sym:          "DBMF",              // managed futures
      index:        "",
      mult:         1,
      data:         "TTF_DATA_DBMF",
      CONTRIBUTION: 100,
      EVERY:        true,
      EXPENSE_RATIO:   0.0085,
      BROKERAGE:       3
    }
  ],

  /* ---------------------------------------------------------
     The expense ratios above are REPORTED, never deducted.

     An ETF accrues its fee daily out of the fund's own assets, which lowers
     its NAV, and the market price already reflects that. The price you see is
     net of the fee. Subtracting it again would double-count it and the site
     would stop matching your broker statement. It is shown as a separate
     figure so the drag is visible rather than invisible.
     --------------------------------------------------------- */

  // Kept so anything not yet fund-aware still resolves. These mirror QLD
  // above. HIGH_WATER_MARK stays null on purpose: there is no stored record
  // high anywhere on this site.
  HIGH_WATER_MARK: null,
  CONTRIBUTION:    250,
  EXPENSE_RATIO:   0.0089
};

/* Convenience: the sleeve record for a symbol, with the shared settings
   folded in, so callers can hand one object straight to TTF_ENGINE.run().

   The record high is not in this file. It comes from Yahoo on every load. What
   goes in here is the last figure Yahoo gave, which live.js kept in the
   browser, so the page has something real to draw before the network answers
   and something real to keep showing if it never does. First visit with a dead
   feed is the one case with no figure at all, and the page says so rather than
   inventing one. */
window.TTF.sleeve = function (sym) {
  var base = window.TTF, out = null;
  (base.SLEEVES || []).forEach(function (s) { if (s.sym === sym) out = s; });
  if (!out) return null;
  var cfg = { CASH_RATE: base.CASH_RATE, CASH_RATE_TO: base.CASH_RATE_TO, BROKERAGE: base.BROKERAGE };
  for (var k in out) cfg[k] = out[k];
  cfg.rows = window[out.data] || [];
  // this fund's dividends, a share: [{ ex, paid, per }]
  cfg.DIV_TAX   = base.DIV_TAX;
  cfg.DIVIDENDS = (window.TTF_DIVIDENDS || []).filter(function (x) { return x && Number(x[sym]) > 0; })
    .map(function (x) { return { ex: x.ex, paid: x.paid, per: Number(x[sym]) }; });

  if (!(cfg.HIGH_WATER_MARK > 0) && window.TTF_LIVE && window.TTF_LIVE.storedHigh) {
    var kept = window.TTF_LIVE.storedHigh(sym);
    if (kept) {
      cfg.HIGH_WATER_MARK = kept.ath;
      cfg.HIGH_WATER_MARK_KEPT = kept;      // so a page can say where it came from
    }
  }
  return cfg;
};
