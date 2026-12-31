/* ===========================================================================
   Tran to Fire — the monthly log.

   THIS IS THE ONLY FILE YOU EDIT EACH MONTH.

   Every month from August 2026 to July 2046 is already written below, and
   commented out with //. When you place a buy:

       1. find that month
       2. delete the two slashes at the front of the line
       3. put in the price the buy was sized on: the last close before
          the order went in (and fill: the price you actually paid)
       4. commit

   That is the whole job. The site works out the drawdown, which tier applies,
   how much to deploy, how many whole shares that buys, the reserve, the
   portfolio value and the return. You never type any of those.

   ---------------------------------------------------------------------------
   WHEN REALITY DIFFERS FROM THE RULES, say so. That is the point of the site.

       date:    "2026-08-03", the day the order went in. Optional, and worth
                adding: it lets the benchmark price QQQ and QLD on the same
                day. Without it the day is inferred from the price.
       fill:    the price you were actually filled at, if not the price above.
                The tier and the share count are set at the price above; the
                fill only decides what the shares cost and what is left over.
       shares:  how many you ACTUALLY bought, if it wasn't what the rules said.
                The site flags that month and shows both numbers.
       fee:     brokerage paid, so the reserve stays honest
       high:    a NEW record high the fund reached since your last buy. The site
                only sees one price a month, so if it spiked to a record
                between buy days it will never know unless you say so, and
                every later drawdown would be measured from the wrong number.
       interest: from January 2027, what SGOV paid on this fund's reserve
                since the last buy, less the brokerage on SGOV's orders. It can
                be a small minus in a month with an order and no payment.
                Leave it out when there was neither.
       note:    a short line shown beside that month in the log
       contribution: if you put in something other than the usual amount
       out:     cash taken out of this fund's reserve after that month's buy,
                for something else. It comes off the money in too.

       { month: "2026-09", price: 71.20, fill: 71.35, fee: 9.50,
         shares: 6, note: "Order only partly filled" },

   ---------------------------------------------------------------------------
   DIVIDENDS go in their own short list at the very bottom of this file, one
   line for each day a fund pays.

   ---------------------------------------------------------------------------
   RULES OF THE FILE

   - keep the comma at the end of every line
   - use straight quotes "  not curly quotes  “ ”
   - skipping a month? just leave it commented out
   - the site reads these in date order, so it does not matter if one is
     out of place, but keeping them tidy helps you

   Straight quotes matter. Notepad and the GitHub editor are safe.
   Word and Google Docs will silently break this file.

   To December 2026 the cash reserve is credited with the rate set in
   js/config.js (CASH_RATE, 4% a year). From January 2027 it waits in SGOV,
   a fund of US Treasury bills, and only the interest: typed on a month's
   line is credited.
   =========================================================================== */

window.TTF_DATA = [

  // ───────── 2026 ─────────
  // US$800 a month to December 2026. In late December some of the cash that was
  // waiting came out (out:). From January 2027 it is the CONTRIBUTION in js/config.js.
  { month: "2026-08", price: 90.21, contribution: 800 },
  { month: "2026-09", price: 90.24, contribution: 800 },
  { month: "2026-10", price: 95.27, date: "2026-10-14", contribution: 800 },
  { month: "2026-11", price: 82.59, fill: 83.69, date: "2026-11-02", contribution: 800 },
  { month: "2026-12", price: 73.35, fill: 75.59, date: "2026-12-01", contribution: 800, out: 1263.33 },

  // ───────── 2027 ─────────
  // { month: "2027-01", price: 0.00 },
  // { month: "2027-02", price: 0.00 },
  // { month: "2027-03", price: 0.00 },
  // { month: "2027-04", price: 0.00 },
  // { month: "2027-05", price: 0.00 },
  // { month: "2027-06", price: 0.00 },
  // { month: "2027-07", price: 0.00 },
  // { month: "2027-08", price: 0.00 },
  // { month: "2027-09", price: 0.00 },
  // { month: "2027-10", price: 0.00 },
  // { month: "2027-11", price: 0.00 },
  // { month: "2027-12", price: 0.00 },

  // ───────── 2028 ─────────
  // { month: "2028-01", price: 0.00 },
  // { month: "2028-02", price: 0.00 },
  // { month: "2028-03", price: 0.00 },
  // { month: "2028-04", price: 0.00 },
  // { month: "2028-05", price: 0.00 },
  // { month: "2028-06", price: 0.00 },
  // { month: "2028-07", price: 0.00 },
  // { month: "2028-08", price: 0.00 },
  // { month: "2028-09", price: 0.00 },
  // { month: "2028-10", price: 0.00 },
  // { month: "2028-11", price: 0.00 },
  // { month: "2028-12", price: 0.00 },

  // ───────── 2029 ─────────
  // { month: "2029-01", price: 0.00 },
  // { month: "2029-02", price: 0.00 },
  // { month: "2029-03", price: 0.00 },
  // { month: "2029-04", price: 0.00 },
  // { month: "2029-05", price: 0.00 },
  // { month: "2029-06", price: 0.00 },
  // { month: "2029-07", price: 0.00 },
  // { month: "2029-08", price: 0.00 },
  // { month: "2029-09", price: 0.00 },
  // { month: "2029-10", price: 0.00 },
  // { month: "2029-11", price: 0.00 },
  // { month: "2029-12", price: 0.00 },

  // ───────── 2030 ─────────
  // { month: "2030-01", price: 0.00 },
  // { month: "2030-02", price: 0.00 },
  // { month: "2030-03", price: 0.00 },
  // { month: "2030-04", price: 0.00 },
  // { month: "2030-05", price: 0.00 },
  // { month: "2030-06", price: 0.00 },
  // { month: "2030-07", price: 0.00 },
  // { month: "2030-08", price: 0.00 },
  // { month: "2030-09", price: 0.00 },
  // { month: "2030-10", price: 0.00 },
  // { month: "2030-11", price: 0.00 },
  // { month: "2030-12", price: 0.00 },

  // ───────── 2031 ─────────
  // { month: "2031-01", price: 0.00 },
  // { month: "2031-02", price: 0.00 },
  // { month: "2031-03", price: 0.00 },
  // { month: "2031-04", price: 0.00 },
  // { month: "2031-05", price: 0.00 },
  // { month: "2031-06", price: 0.00 },
  // { month: "2031-07", price: 0.00 },
  // { month: "2031-08", price: 0.00 },
  // { month: "2031-09", price: 0.00 },
  // { month: "2031-10", price: 0.00 },
  // { month: "2031-11", price: 0.00 },
  // { month: "2031-12", price: 0.00 },

  // ───────── 2032 ─────────
  // { month: "2032-01", price: 0.00 },
  // { month: "2032-02", price: 0.00 },
  // { month: "2032-03", price: 0.00 },
  // { month: "2032-04", price: 0.00 },
  // { month: "2032-05", price: 0.00 },
  // { month: "2032-06", price: 0.00 },
  // { month: "2032-07", price: 0.00 },
  // { month: "2032-08", price: 0.00 },
  // { month: "2032-09", price: 0.00 },
  // { month: "2032-10", price: 0.00 },
  // { month: "2032-11", price: 0.00 },
  // { month: "2032-12", price: 0.00 },

  // ───────── 2033 ─────────
  // { month: "2033-01", price: 0.00 },
  // { month: "2033-02", price: 0.00 },
  // { month: "2033-03", price: 0.00 },
  // { month: "2033-04", price: 0.00 },
  // { month: "2033-05", price: 0.00 },
  // { month: "2033-06", price: 0.00 },
  // { month: "2033-07", price: 0.00 },
  // { month: "2033-08", price: 0.00 },
  // { month: "2033-09", price: 0.00 },
  // { month: "2033-10", price: 0.00 },
  // { month: "2033-11", price: 0.00 },
  // { month: "2033-12", price: 0.00 },

  // ───────── 2034 ─────────
  // { month: "2034-01", price: 0.00 },
  // { month: "2034-02", price: 0.00 },
  // { month: "2034-03", price: 0.00 },
  // { month: "2034-04", price: 0.00 },
  // { month: "2034-05", price: 0.00 },
  // { month: "2034-06", price: 0.00 },
  // { month: "2034-07", price: 0.00 },
  // { month: "2034-08", price: 0.00 },
  // { month: "2034-09", price: 0.00 },
  // { month: "2034-10", price: 0.00 },
  // { month: "2034-11", price: 0.00 },
  // { month: "2034-12", price: 0.00 },

  // ───────── 2035 ─────────
  // { month: "2035-01", price: 0.00 },
  // { month: "2035-02", price: 0.00 },
  // { month: "2035-03", price: 0.00 },
  // { month: "2035-04", price: 0.00 },
  // { month: "2035-05", price: 0.00 },
  // { month: "2035-06", price: 0.00 },
  // { month: "2035-07", price: 0.00 },
  // { month: "2035-08", price: 0.00 },
  // { month: "2035-09", price: 0.00 },
  // { month: "2035-10", price: 0.00 },
  // { month: "2035-11", price: 0.00 },
  // { month: "2035-12", price: 0.00 },

  // ───────── 2036 ─────────
  // { month: "2036-01", price: 0.00 },
  // { month: "2036-02", price: 0.00 },
  // { month: "2036-03", price: 0.00 },
  // { month: "2036-04", price: 0.00 },
  // { month: "2036-05", price: 0.00 },
  // { month: "2036-06", price: 0.00 },
  // { month: "2036-07", price: 0.00 },
  // { month: "2036-08", price: 0.00 },
  // { month: "2036-09", price: 0.00 },
  // { month: "2036-10", price: 0.00 },
  // { month: "2036-11", price: 0.00 },
  // { month: "2036-12", price: 0.00 },

  // ───────── 2037 ─────────
  // { month: "2037-01", price: 0.00 },
  // { month: "2037-02", price: 0.00 },
  // { month: "2037-03", price: 0.00 },
  // { month: "2037-04", price: 0.00 },
  // { month: "2037-05", price: 0.00 },
  // { month: "2037-06", price: 0.00 },
  // { month: "2037-07", price: 0.00 },
  // { month: "2037-08", price: 0.00 },
  // { month: "2037-09", price: 0.00 },
  // { month: "2037-10", price: 0.00 },
  // { month: "2037-11", price: 0.00 },
  // { month: "2037-12", price: 0.00 },

  // ───────── 2038 ─────────
  // { month: "2038-01", price: 0.00 },
  // { month: "2038-02", price: 0.00 },
  // { month: "2038-03", price: 0.00 },
  // { month: "2038-04", price: 0.00 },
  // { month: "2038-05", price: 0.00 },
  // { month: "2038-06", price: 0.00 },
  // { month: "2038-07", price: 0.00 },
  // { month: "2038-08", price: 0.00 },
  // { month: "2038-09", price: 0.00 },
  // { month: "2038-10", price: 0.00 },
  // { month: "2038-11", price: 0.00 },
  // { month: "2038-12", price: 0.00 },

  // ───────── 2039 ─────────
  // { month: "2039-01", price: 0.00 },
  // { month: "2039-02", price: 0.00 },
  // { month: "2039-03", price: 0.00 },
  // { month: "2039-04", price: 0.00 },
  // { month: "2039-05", price: 0.00 },
  // { month: "2039-06", price: 0.00 },
  // { month: "2039-07", price: 0.00 },
  // { month: "2039-08", price: 0.00 },
  // { month: "2039-09", price: 0.00 },
  // { month: "2039-10", price: 0.00 },
  // { month: "2039-11", price: 0.00 },
  // { month: "2039-12", price: 0.00 },

  // ───────── 2040 ─────────
  // { month: "2040-01", price: 0.00 },
  // { month: "2040-02", price: 0.00 },
  // { month: "2040-03", price: 0.00 },
  // { month: "2040-04", price: 0.00 },
  // { month: "2040-05", price: 0.00 },
  // { month: "2040-06", price: 0.00 },
  // { month: "2040-07", price: 0.00 },
  // { month: "2040-08", price: 0.00 },
  // { month: "2040-09", price: 0.00 },
  // { month: "2040-10", price: 0.00 },
  // { month: "2040-11", price: 0.00 },
  // { month: "2040-12", price: 0.00 },

  // ───────── 2041 ─────────
  // { month: "2041-01", price: 0.00 },
  // { month: "2041-02", price: 0.00 },
  // { month: "2041-03", price: 0.00 },
  // { month: "2041-04", price: 0.00 },
  // { month: "2041-05", price: 0.00 },
  // { month: "2041-06", price: 0.00 },
  // { month: "2041-07", price: 0.00 },
  // { month: "2041-08", price: 0.00 },
  // { month: "2041-09", price: 0.00 },
  // { month: "2041-10", price: 0.00 },
  // { month: "2041-11", price: 0.00 },
  // { month: "2041-12", price: 0.00 },

  // ───────── 2042 ─────────
  // { month: "2042-01", price: 0.00 },
  // { month: "2042-02", price: 0.00 },
  // { month: "2042-03", price: 0.00 },
  // { month: "2042-04", price: 0.00 },
  // { month: "2042-05", price: 0.00 },
  // { month: "2042-06", price: 0.00 },
  // { month: "2042-07", price: 0.00 },
  // { month: "2042-08", price: 0.00 },
  // { month: "2042-09", price: 0.00 },
  // { month: "2042-10", price: 0.00 },
  // { month: "2042-11", price: 0.00 },
  // { month: "2042-12", price: 0.00 },

  // ───────── 2043 ─────────
  // { month: "2043-01", price: 0.00 },
  // { month: "2043-02", price: 0.00 },
  // { month: "2043-03", price: 0.00 },
  // { month: "2043-04", price: 0.00 },
  // { month: "2043-05", price: 0.00 },
  // { month: "2043-06", price: 0.00 },
  // { month: "2043-07", price: 0.00 },
  // { month: "2043-08", price: 0.00 },
  // { month: "2043-09", price: 0.00 },
  // { month: "2043-10", price: 0.00 },
  // { month: "2043-11", price: 0.00 },
  // { month: "2043-12", price: 0.00 },

  // ───────── 2044 ─────────
  // { month: "2044-01", price: 0.00 },
  // { month: "2044-02", price: 0.00 },
  // { month: "2044-03", price: 0.00 },
  // { month: "2044-04", price: 0.00 },
  // { month: "2044-05", price: 0.00 },
  // { month: "2044-06", price: 0.00 },
  // { month: "2044-07", price: 0.00 },
  // { month: "2044-08", price: 0.00 },
  // { month: "2044-09", price: 0.00 },
  // { month: "2044-10", price: 0.00 },
  // { month: "2044-11", price: 0.00 },
  // { month: "2044-12", price: 0.00 },

  // ───────── 2045 ─────────
  // { month: "2045-01", price: 0.00 },
  // { month: "2045-02", price: 0.00 },
  // { month: "2045-03", price: 0.00 },
  // { month: "2045-04", price: 0.00 },
  // { month: "2045-05", price: 0.00 },
  // { month: "2045-06", price: 0.00 },
  // { month: "2045-07", price: 0.00 },
  // { month: "2045-08", price: 0.00 },
  // { month: "2045-09", price: 0.00 },
  // { month: "2045-10", price: 0.00 },
  // { month: "2045-11", price: 0.00 },
  // { month: "2045-12", price: 0.00 },

  // ───────── 2046 ─────────
  // { month: "2046-01", price: 0.00 },
  // { month: "2046-02", price: 0.00 },
  // { month: "2046-03", price: 0.00 },
  // { month: "2046-04", price: 0.00 },
  // { month: "2046-05", price: 0.00 },
  // { month: "2046-06", price: 0.00 },
  // { month: "2046-07", price: 0.00 },

];


/* ---------------------------------------------------------------------------
   THE SSO SLEEVE.

   Same rules, same amount a month, same tier ladder, different index. It runs
   its own reserve and its own high-water mark, so the two never touch.

   Edit it exactly the way you edit the QLD log above: find the month, delete
   the two slashes, type the last close before the order went in, and add
   fill: with the price you paid.

   Every month not yet bought is commented out, the same as the QLD log above.
   --------------------------------------------------------------------------- */

window.TTF_DATA_SSO = [

  // ───────── 2026 ─────────
  // US$800 a month to December 2026, as QLD's above
  { month: "2026-08", price: 67.62, contribution: 800 },
  { month: "2026-09", price: 70.54, contribution: 800 },
  { month: "2026-10", price: 69.98, date: "2026-10-14", contribution: 800 },
  { month: "2026-11", price: 67.67, fill: 68.33, date: "2026-11-02", contribution: 800, shares: 6 },
  { month: "2026-12", price: 62.74, fill: 63.87, date: "2026-12-01", contribution: 800, out: 1475.32 },

  // ───────── 2027 ─────────
  // { month: "2027-01", price: 0.00 },
  // { month: "2027-02", price: 0.00 },
  // { month: "2027-03", price: 0.00 },
  // { month: "2027-04", price: 0.00 },
  // { month: "2027-05", price: 0.00 },
  // { month: "2027-06", price: 0.00 },
  // { month: "2027-07", price: 0.00 },
  // { month: "2027-08", price: 0.00 },
  // { month: "2027-09", price: 0.00 },
  // { month: "2027-10", price: 0.00 },
  // { month: "2027-11", price: 0.00 },
  // { month: "2027-12", price: 0.00 },

  // ───────── 2028 ─────────
  // { month: "2028-01", price: 0.00 },
  // { month: "2028-02", price: 0.00 },
  // { month: "2028-03", price: 0.00 },
  // { month: "2028-04", price: 0.00 },
  // { month: "2028-05", price: 0.00 },
  // { month: "2028-06", price: 0.00 },
  // { month: "2028-07", price: 0.00 },
  // { month: "2028-08", price: 0.00 },
  // { month: "2028-09", price: 0.00 },
  // { month: "2028-10", price: 0.00 },
  // { month: "2028-11", price: 0.00 },
  // { month: "2028-12", price: 0.00 },

  // ───────── 2029 ─────────
  // { month: "2029-01", price: 0.00 },
  // { month: "2029-02", price: 0.00 },
  // { month: "2029-03", price: 0.00 },
  // { month: "2029-04", price: 0.00 },
  // { month: "2029-05", price: 0.00 },
  // { month: "2029-06", price: 0.00 },
  // { month: "2029-07", price: 0.00 },
  // { month: "2029-08", price: 0.00 },
  // { month: "2029-09", price: 0.00 },
  // { month: "2029-10", price: 0.00 },
  // { month: "2029-11", price: 0.00 },
  // { month: "2029-12", price: 0.00 },

  // ───────── 2030 ─────────
  // { month: "2030-01", price: 0.00 },
  // { month: "2030-02", price: 0.00 },
  // { month: "2030-03", price: 0.00 },
  // { month: "2030-04", price: 0.00 },
  // { month: "2030-05", price: 0.00 },
  // { month: "2030-06", price: 0.00 },
  // { month: "2030-07", price: 0.00 },
  // { month: "2030-08", price: 0.00 },
  // { month: "2030-09", price: 0.00 },
  // { month: "2030-10", price: 0.00 },
  // { month: "2030-11", price: 0.00 },
  // { month: "2030-12", price: 0.00 },

  // ───────── 2031 ─────────
  // { month: "2031-01", price: 0.00 },
  // { month: "2031-02", price: 0.00 },
  // { month: "2031-03", price: 0.00 },
  // { month: "2031-04", price: 0.00 },
  // { month: "2031-05", price: 0.00 },
  // { month: "2031-06", price: 0.00 },
  // { month: "2031-07", price: 0.00 },
  // { month: "2031-08", price: 0.00 },
  // { month: "2031-09", price: 0.00 },
  // { month: "2031-10", price: 0.00 },
  // { month: "2031-11", price: 0.00 },
  // { month: "2031-12", price: 0.00 },

  // ───────── 2032 ─────────
  // { month: "2032-01", price: 0.00 },
  // { month: "2032-02", price: 0.00 },
  // { month: "2032-03", price: 0.00 },
  // { month: "2032-04", price: 0.00 },
  // { month: "2032-05", price: 0.00 },
  // { month: "2032-06", price: 0.00 },
  // { month: "2032-07", price: 0.00 },
  // { month: "2032-08", price: 0.00 },
  // { month: "2032-09", price: 0.00 },
  // { month: "2032-10", price: 0.00 },
  // { month: "2032-11", price: 0.00 },
  // { month: "2032-12", price: 0.00 },

  // ───────── 2033 ─────────
  // { month: "2033-01", price: 0.00 },
  // { month: "2033-02", price: 0.00 },
  // { month: "2033-03", price: 0.00 },
  // { month: "2033-04", price: 0.00 },
  // { month: "2033-05", price: 0.00 },
  // { month: "2033-06", price: 0.00 },
  // { month: "2033-07", price: 0.00 },
  // { month: "2033-08", price: 0.00 },
  // { month: "2033-09", price: 0.00 },
  // { month: "2033-10", price: 0.00 },
  // { month: "2033-11", price: 0.00 },
  // { month: "2033-12", price: 0.00 },

  // ───────── 2034 ─────────
  // { month: "2034-01", price: 0.00 },
  // { month: "2034-02", price: 0.00 },
  // { month: "2034-03", price: 0.00 },
  // { month: "2034-04", price: 0.00 },
  // { month: "2034-05", price: 0.00 },
  // { month: "2034-06", price: 0.00 },
  // { month: "2034-07", price: 0.00 },
  // { month: "2034-08", price: 0.00 },
  // { month: "2034-09", price: 0.00 },
  // { month: "2034-10", price: 0.00 },
  // { month: "2034-11", price: 0.00 },
  // { month: "2034-12", price: 0.00 },

  // ───────── 2035 ─────────
  // { month: "2035-01", price: 0.00 },
  // { month: "2035-02", price: 0.00 },
  // { month: "2035-03", price: 0.00 },
  // { month: "2035-04", price: 0.00 },
  // { month: "2035-05", price: 0.00 },
  // { month: "2035-06", price: 0.00 },
  // { month: "2035-07", price: 0.00 },
  // { month: "2035-08", price: 0.00 },
  // { month: "2035-09", price: 0.00 },
  // { month: "2035-10", price: 0.00 },
  // { month: "2035-11", price: 0.00 },
  // { month: "2035-12", price: 0.00 },

  // ───────── 2036 ─────────
  // { month: "2036-01", price: 0.00 },
  // { month: "2036-02", price: 0.00 },
  // { month: "2036-03", price: 0.00 },
  // { month: "2036-04", price: 0.00 },
  // { month: "2036-05", price: 0.00 },
  // { month: "2036-06", price: 0.00 },
  // { month: "2036-07", price: 0.00 },
  // { month: "2036-08", price: 0.00 },
  // { month: "2036-09", price: 0.00 },
  // { month: "2036-10", price: 0.00 },
  // { month: "2036-11", price: 0.00 },
  // { month: "2036-12", price: 0.00 },

  // ───────── 2037 ─────────
  // { month: "2037-01", price: 0.00 },
  // { month: "2037-02", price: 0.00 },
  // { month: "2037-03", price: 0.00 },
  // { month: "2037-04", price: 0.00 },
  // { month: "2037-05", price: 0.00 },
  // { month: "2037-06", price: 0.00 },
  // { month: "2037-07", price: 0.00 },
  // { month: "2037-08", price: 0.00 },
  // { month: "2037-09", price: 0.00 },
  // { month: "2037-10", price: 0.00 },
  // { month: "2037-11", price: 0.00 },
  // { month: "2037-12", price: 0.00 },

  // ───────── 2038 ─────────
  // { month: "2038-01", price: 0.00 },
  // { month: "2038-02", price: 0.00 },
  // { month: "2038-03", price: 0.00 },
  // { month: "2038-04", price: 0.00 },
  // { month: "2038-05", price: 0.00 },
  // { month: "2038-06", price: 0.00 },
  // { month: "2038-07", price: 0.00 },
  // { month: "2038-08", price: 0.00 },
  // { month: "2038-09", price: 0.00 },
  // { month: "2038-10", price: 0.00 },
  // { month: "2038-11", price: 0.00 },
  // { month: "2038-12", price: 0.00 },

  // ───────── 2039 ─────────
  // { month: "2039-01", price: 0.00 },
  // { month: "2039-02", price: 0.00 },
  // { month: "2039-03", price: 0.00 },
  // { month: "2039-04", price: 0.00 },
  // { month: "2039-05", price: 0.00 },
  // { month: "2039-06", price: 0.00 },
  // { month: "2039-07", price: 0.00 },
  // { month: "2039-08", price: 0.00 },
  // { month: "2039-09", price: 0.00 },
  // { month: "2039-10", price: 0.00 },
  // { month: "2039-11", price: 0.00 },
  // { month: "2039-12", price: 0.00 },

  // ───────── 2040 ─────────
  // { month: "2040-01", price: 0.00 },
  // { month: "2040-02", price: 0.00 },
  // { month: "2040-03", price: 0.00 },
  // { month: "2040-04", price: 0.00 },
  // { month: "2040-05", price: 0.00 },
  // { month: "2040-06", price: 0.00 },
  // { month: "2040-07", price: 0.00 },
  // { month: "2040-08", price: 0.00 },
  // { month: "2040-09", price: 0.00 },
  // { month: "2040-10", price: 0.00 },
  // { month: "2040-11", price: 0.00 },
  // { month: "2040-12", price: 0.00 },

  // ───────── 2041 ─────────
  // { month: "2041-01", price: 0.00 },
  // { month: "2041-02", price: 0.00 },
  // { month: "2041-03", price: 0.00 },
  // { month: "2041-04", price: 0.00 },
  // { month: "2041-05", price: 0.00 },
  // { month: "2041-06", price: 0.00 },
  // { month: "2041-07", price: 0.00 },
  // { month: "2041-08", price: 0.00 },
  // { month: "2041-09", price: 0.00 },
  // { month: "2041-10", price: 0.00 },
  // { month: "2041-11", price: 0.00 },
  // { month: "2041-12", price: 0.00 },

  // ───────── 2042 ─────────
  // { month: "2042-01", price: 0.00 },
  // { month: "2042-02", price: 0.00 },
  // { month: "2042-03", price: 0.00 },
  // { month: "2042-04", price: 0.00 },
  // { month: "2042-05", price: 0.00 },
  // { month: "2042-06", price: 0.00 },
  // { month: "2042-07", price: 0.00 },
  // { month: "2042-08", price: 0.00 },
  // { month: "2042-09", price: 0.00 },
  // { month: "2042-10", price: 0.00 },
  // { month: "2042-11", price: 0.00 },
  // { month: "2042-12", price: 0.00 },

  // ───────── 2043 ─────────
  // { month: "2043-01", price: 0.00 },
  // { month: "2043-02", price: 0.00 },
  // { month: "2043-03", price: 0.00 },
  // { month: "2043-04", price: 0.00 },
  // { month: "2043-05", price: 0.00 },
  // { month: "2043-06", price: 0.00 },
  // { month: "2043-07", price: 0.00 },
  // { month: "2043-08", price: 0.00 },
  // { month: "2043-09", price: 0.00 },
  // { month: "2043-10", price: 0.00 },
  // { month: "2043-11", price: 0.00 },
  // { month: "2043-12", price: 0.00 },

  // ───────── 2044 ─────────
  // { month: "2044-01", price: 0.00 },
  // { month: "2044-02", price: 0.00 },
  // { month: "2044-03", price: 0.00 },
  // { month: "2044-04", price: 0.00 },
  // { month: "2044-05", price: 0.00 },
  // { month: "2044-06", price: 0.00 },
  // { month: "2044-07", price: 0.00 },
  // { month: "2044-08", price: 0.00 },
  // { month: "2044-09", price: 0.00 },
  // { month: "2044-10", price: 0.00 },
  // { month: "2044-11", price: 0.00 },
  // { month: "2044-12", price: 0.00 },

  // ───────── 2045 ─────────
  // { month: "2045-01", price: 0.00 },
  // { month: "2045-02", price: 0.00 },
  // { month: "2045-03", price: 0.00 },
  // { month: "2045-04", price: 0.00 },
  // { month: "2045-05", price: 0.00 },
  // { month: "2045-06", price: 0.00 },
  // { month: "2045-07", price: 0.00 },
  // { month: "2045-08", price: 0.00 },
  // { month: "2045-09", price: 0.00 },
  // { month: "2045-10", price: 0.00 },
  // { month: "2045-11", price: 0.00 },
  // { month: "2045-12", price: 0.00 },

  // ───────── 2046 ─────────
  // { month: "2046-01", price: 0.00 },
  // { month: "2046-02", price: 0.00 },
  // { month: "2046-03", price: 0.00 },
  // { month: "2046-04", price: 0.00 },
  // { month: "2046-05", price: 0.00 },
  // { month: "2046-06", price: 0.00 },
  // { month: "2046-07", price: 0.00 },

];


/* ---------------------------------------------------------------------------
   SCHD, GDE AND DBMF, from January 2027.

   US$100 a month each, with no tiers: all of the fund's cash goes in every
   month. The lines work the same way as the two funds above. Type the last
   close before the order as price:, the price paid as fill:, and the date.
   --------------------------------------------------------------------------- */

window.TTF_DATA_SCHD = [

  // ───────── 2027 ─────────
  // { month: "2027-01", price: 0.00 },
  // { month: "2027-02", price: 0.00 },
  // { month: "2027-03", price: 0.00 },
  // { month: "2027-04", price: 0.00 },
  // { month: "2027-05", price: 0.00 },
  // { month: "2027-06", price: 0.00 },
  // { month: "2027-07", price: 0.00 },
  // { month: "2027-08", price: 0.00 },
  // { month: "2027-09", price: 0.00 },
  // { month: "2027-10", price: 0.00 },
  // { month: "2027-11", price: 0.00 },
  // { month: "2027-12", price: 0.00 },

  // ───────── 2028 ─────────
  // { month: "2028-01", price: 0.00 },
  // { month: "2028-02", price: 0.00 },
  // { month: "2028-03", price: 0.00 },
  // { month: "2028-04", price: 0.00 },
  // { month: "2028-05", price: 0.00 },
  // { month: "2028-06", price: 0.00 },
  // { month: "2028-07", price: 0.00 },
  // { month: "2028-08", price: 0.00 },
  // { month: "2028-09", price: 0.00 },
  // { month: "2028-10", price: 0.00 },
  // { month: "2028-11", price: 0.00 },
  // { month: "2028-12", price: 0.00 },

  // ───────── 2029 ─────────
  // { month: "2029-01", price: 0.00 },
  // { month: "2029-02", price: 0.00 },
  // { month: "2029-03", price: 0.00 },
  // { month: "2029-04", price: 0.00 },
  // { month: "2029-05", price: 0.00 },
  // { month: "2029-06", price: 0.00 },
  // { month: "2029-07", price: 0.00 },
  // { month: "2029-08", price: 0.00 },
  // { month: "2029-09", price: 0.00 },
  // { month: "2029-10", price: 0.00 },
  // { month: "2029-11", price: 0.00 },
  // { month: "2029-12", price: 0.00 },

  // ───────── 2030 ─────────
  // { month: "2030-01", price: 0.00 },
  // { month: "2030-02", price: 0.00 },
  // { month: "2030-03", price: 0.00 },
  // { month: "2030-04", price: 0.00 },
  // { month: "2030-05", price: 0.00 },
  // { month: "2030-06", price: 0.00 },
  // { month: "2030-07", price: 0.00 },
  // { month: "2030-08", price: 0.00 },
  // { month: "2030-09", price: 0.00 },
  // { month: "2030-10", price: 0.00 },
  // { month: "2030-11", price: 0.00 },
  // { month: "2030-12", price: 0.00 },

  // ───────── 2031 ─────────
  // { month: "2031-01", price: 0.00 },
  // { month: "2031-02", price: 0.00 },
  // { month: "2031-03", price: 0.00 },
  // { month: "2031-04", price: 0.00 },
  // { month: "2031-05", price: 0.00 },
  // { month: "2031-06", price: 0.00 },
  // { month: "2031-07", price: 0.00 },
  // { month: "2031-08", price: 0.00 },
  // { month: "2031-09", price: 0.00 },
  // { month: "2031-10", price: 0.00 },
  // { month: "2031-11", price: 0.00 },
  // { month: "2031-12", price: 0.00 },

  // ───────── 2032 ─────────
  // { month: "2032-01", price: 0.00 },
  // { month: "2032-02", price: 0.00 },
  // { month: "2032-03", price: 0.00 },
  // { month: "2032-04", price: 0.00 },
  // { month: "2032-05", price: 0.00 },
  // { month: "2032-06", price: 0.00 },
  // { month: "2032-07", price: 0.00 },
  // { month: "2032-08", price: 0.00 },
  // { month: "2032-09", price: 0.00 },
  // { month: "2032-10", price: 0.00 },
  // { month: "2032-11", price: 0.00 },
  // { month: "2032-12", price: 0.00 },

  // ───────── 2033 ─────────
  // { month: "2033-01", price: 0.00 },
  // { month: "2033-02", price: 0.00 },
  // { month: "2033-03", price: 0.00 },
  // { month: "2033-04", price: 0.00 },
  // { month: "2033-05", price: 0.00 },
  // { month: "2033-06", price: 0.00 },
  // { month: "2033-07", price: 0.00 },
  // { month: "2033-08", price: 0.00 },
  // { month: "2033-09", price: 0.00 },
  // { month: "2033-10", price: 0.00 },
  // { month: "2033-11", price: 0.00 },
  // { month: "2033-12", price: 0.00 },

  // ───────── 2034 ─────────
  // { month: "2034-01", price: 0.00 },
  // { month: "2034-02", price: 0.00 },
  // { month: "2034-03", price: 0.00 },
  // { month: "2034-04", price: 0.00 },
  // { month: "2034-05", price: 0.00 },
  // { month: "2034-06", price: 0.00 },
  // { month: "2034-07", price: 0.00 },
  // { month: "2034-08", price: 0.00 },
  // { month: "2034-09", price: 0.00 },
  // { month: "2034-10", price: 0.00 },
  // { month: "2034-11", price: 0.00 },
  // { month: "2034-12", price: 0.00 },

  // ───────── 2035 ─────────
  // { month: "2035-01", price: 0.00 },
  // { month: "2035-02", price: 0.00 },
  // { month: "2035-03", price: 0.00 },
  // { month: "2035-04", price: 0.00 },
  // { month: "2035-05", price: 0.00 },
  // { month: "2035-06", price: 0.00 },
  // { month: "2035-07", price: 0.00 },
  // { month: "2035-08", price: 0.00 },
  // { month: "2035-09", price: 0.00 },
  // { month: "2035-10", price: 0.00 },
  // { month: "2035-11", price: 0.00 },
  // { month: "2035-12", price: 0.00 },

  // ───────── 2036 ─────────
  // { month: "2036-01", price: 0.00 },
  // { month: "2036-02", price: 0.00 },
  // { month: "2036-03", price: 0.00 },
  // { month: "2036-04", price: 0.00 },
  // { month: "2036-05", price: 0.00 },
  // { month: "2036-06", price: 0.00 },
  // { month: "2036-07", price: 0.00 },
  // { month: "2036-08", price: 0.00 },
  // { month: "2036-09", price: 0.00 },
  // { month: "2036-10", price: 0.00 },
  // { month: "2036-11", price: 0.00 },
  // { month: "2036-12", price: 0.00 },

  // ───────── 2037 ─────────
  // { month: "2037-01", price: 0.00 },
  // { month: "2037-02", price: 0.00 },
  // { month: "2037-03", price: 0.00 },
  // { month: "2037-04", price: 0.00 },
  // { month: "2037-05", price: 0.00 },
  // { month: "2037-06", price: 0.00 },
  // { month: "2037-07", price: 0.00 },
  // { month: "2037-08", price: 0.00 },
  // { month: "2037-09", price: 0.00 },
  // { month: "2037-10", price: 0.00 },
  // { month: "2037-11", price: 0.00 },
  // { month: "2037-12", price: 0.00 },

  // ───────── 2038 ─────────
  // { month: "2038-01", price: 0.00 },
  // { month: "2038-02", price: 0.00 },
  // { month: "2038-03", price: 0.00 },
  // { month: "2038-04", price: 0.00 },
  // { month: "2038-05", price: 0.00 },
  // { month: "2038-06", price: 0.00 },
  // { month: "2038-07", price: 0.00 },
  // { month: "2038-08", price: 0.00 },
  // { month: "2038-09", price: 0.00 },
  // { month: "2038-10", price: 0.00 },
  // { month: "2038-11", price: 0.00 },
  // { month: "2038-12", price: 0.00 },

  // ───────── 2039 ─────────
  // { month: "2039-01", price: 0.00 },
  // { month: "2039-02", price: 0.00 },
  // { month: "2039-03", price: 0.00 },
  // { month: "2039-04", price: 0.00 },
  // { month: "2039-05", price: 0.00 },
  // { month: "2039-06", price: 0.00 },
  // { month: "2039-07", price: 0.00 },
  // { month: "2039-08", price: 0.00 },
  // { month: "2039-09", price: 0.00 },
  // { month: "2039-10", price: 0.00 },
  // { month: "2039-11", price: 0.00 },
  // { month: "2039-12", price: 0.00 },

  // ───────── 2040 ─────────
  // { month: "2040-01", price: 0.00 },
  // { month: "2040-02", price: 0.00 },
  // { month: "2040-03", price: 0.00 },
  // { month: "2040-04", price: 0.00 },
  // { month: "2040-05", price: 0.00 },
  // { month: "2040-06", price: 0.00 },
  // { month: "2040-07", price: 0.00 },
  // { month: "2040-08", price: 0.00 },
  // { month: "2040-09", price: 0.00 },
  // { month: "2040-10", price: 0.00 },
  // { month: "2040-11", price: 0.00 },
  // { month: "2040-12", price: 0.00 },

  // ───────── 2041 ─────────
  // { month: "2041-01", price: 0.00 },
  // { month: "2041-02", price: 0.00 },
  // { month: "2041-03", price: 0.00 },
  // { month: "2041-04", price: 0.00 },
  // { month: "2041-05", price: 0.00 },
  // { month: "2041-06", price: 0.00 },
  // { month: "2041-07", price: 0.00 },
  // { month: "2041-08", price: 0.00 },
  // { month: "2041-09", price: 0.00 },
  // { month: "2041-10", price: 0.00 },
  // { month: "2041-11", price: 0.00 },
  // { month: "2041-12", price: 0.00 },

  // ───────── 2042 ─────────
  // { month: "2042-01", price: 0.00 },
  // { month: "2042-02", price: 0.00 },
  // { month: "2042-03", price: 0.00 },
  // { month: "2042-04", price: 0.00 },
  // { month: "2042-05", price: 0.00 },
  // { month: "2042-06", price: 0.00 },
  // { month: "2042-07", price: 0.00 },
  // { month: "2042-08", price: 0.00 },
  // { month: "2042-09", price: 0.00 },
  // { month: "2042-10", price: 0.00 },
  // { month: "2042-11", price: 0.00 },
  // { month: "2042-12", price: 0.00 },

  // ───────── 2043 ─────────
  // { month: "2043-01", price: 0.00 },
  // { month: "2043-02", price: 0.00 },
  // { month: "2043-03", price: 0.00 },
  // { month: "2043-04", price: 0.00 },
  // { month: "2043-05", price: 0.00 },
  // { month: "2043-06", price: 0.00 },
  // { month: "2043-07", price: 0.00 },
  // { month: "2043-08", price: 0.00 },
  // { month: "2043-09", price: 0.00 },
  // { month: "2043-10", price: 0.00 },
  // { month: "2043-11", price: 0.00 },
  // { month: "2043-12", price: 0.00 },

  // ───────── 2044 ─────────
  // { month: "2044-01", price: 0.00 },
  // { month: "2044-02", price: 0.00 },
  // { month: "2044-03", price: 0.00 },
  // { month: "2044-04", price: 0.00 },
  // { month: "2044-05", price: 0.00 },
  // { month: "2044-06", price: 0.00 },
  // { month: "2044-07", price: 0.00 },
  // { month: "2044-08", price: 0.00 },
  // { month: "2044-09", price: 0.00 },
  // { month: "2044-10", price: 0.00 },
  // { month: "2044-11", price: 0.00 },
  // { month: "2044-12", price: 0.00 },

  // ───────── 2045 ─────────
  // { month: "2045-01", price: 0.00 },
  // { month: "2045-02", price: 0.00 },
  // { month: "2045-03", price: 0.00 },
  // { month: "2045-04", price: 0.00 },
  // { month: "2045-05", price: 0.00 },
  // { month: "2045-06", price: 0.00 },
  // { month: "2045-07", price: 0.00 },
  // { month: "2045-08", price: 0.00 },
  // { month: "2045-09", price: 0.00 },
  // { month: "2045-10", price: 0.00 },
  // { month: "2045-11", price: 0.00 },
  // { month: "2045-12", price: 0.00 },

  // ───────── 2046 ─────────
  // { month: "2046-01", price: 0.00 },
  // { month: "2046-02", price: 0.00 },
  // { month: "2046-03", price: 0.00 },
  // { month: "2046-04", price: 0.00 },
  // { month: "2046-05", price: 0.00 },
  // { month: "2046-06", price: 0.00 },
  // { month: "2046-07", price: 0.00 },

];


window.TTF_DATA_GDE = [

  // ───────── 2027 ─────────
  // { month: "2027-01", price: 0.00 },
  // { month: "2027-02", price: 0.00 },
  // { month: "2027-03", price: 0.00 },
  // { month: "2027-04", price: 0.00 },
  // { month: "2027-05", price: 0.00 },
  // { month: "2027-06", price: 0.00 },
  // { month: "2027-07", price: 0.00 },
  // { month: "2027-08", price: 0.00 },
  // { month: "2027-09", price: 0.00 },
  // { month: "2027-10", price: 0.00 },
  // { month: "2027-11", price: 0.00 },
  // { month: "2027-12", price: 0.00 },

  // ───────── 2028 ─────────
  // { month: "2028-01", price: 0.00 },
  // { month: "2028-02", price: 0.00 },
  // { month: "2028-03", price: 0.00 },
  // { month: "2028-04", price: 0.00 },
  // { month: "2028-05", price: 0.00 },
  // { month: "2028-06", price: 0.00 },
  // { month: "2028-07", price: 0.00 },
  // { month: "2028-08", price: 0.00 },
  // { month: "2028-09", price: 0.00 },
  // { month: "2028-10", price: 0.00 },
  // { month: "2028-11", price: 0.00 },
  // { month: "2028-12", price: 0.00 },

  // ───────── 2029 ─────────
  // { month: "2029-01", price: 0.00 },
  // { month: "2029-02", price: 0.00 },
  // { month: "2029-03", price: 0.00 },
  // { month: "2029-04", price: 0.00 },
  // { month: "2029-05", price: 0.00 },
  // { month: "2029-06", price: 0.00 },
  // { month: "2029-07", price: 0.00 },
  // { month: "2029-08", price: 0.00 },
  // { month: "2029-09", price: 0.00 },
  // { month: "2029-10", price: 0.00 },
  // { month: "2029-11", price: 0.00 },
  // { month: "2029-12", price: 0.00 },

  // ───────── 2030 ─────────
  // { month: "2030-01", price: 0.00 },
  // { month: "2030-02", price: 0.00 },
  // { month: "2030-03", price: 0.00 },
  // { month: "2030-04", price: 0.00 },
  // { month: "2030-05", price: 0.00 },
  // { month: "2030-06", price: 0.00 },
  // { month: "2030-07", price: 0.00 },
  // { month: "2030-08", price: 0.00 },
  // { month: "2030-09", price: 0.00 },
  // { month: "2030-10", price: 0.00 },
  // { month: "2030-11", price: 0.00 },
  // { month: "2030-12", price: 0.00 },

  // ───────── 2031 ─────────
  // { month: "2031-01", price: 0.00 },
  // { month: "2031-02", price: 0.00 },
  // { month: "2031-03", price: 0.00 },
  // { month: "2031-04", price: 0.00 },
  // { month: "2031-05", price: 0.00 },
  // { month: "2031-06", price: 0.00 },
  // { month: "2031-07", price: 0.00 },
  // { month: "2031-08", price: 0.00 },
  // { month: "2031-09", price: 0.00 },
  // { month: "2031-10", price: 0.00 },
  // { month: "2031-11", price: 0.00 },
  // { month: "2031-12", price: 0.00 },

  // ───────── 2032 ─────────
  // { month: "2032-01", price: 0.00 },
  // { month: "2032-02", price: 0.00 },
  // { month: "2032-03", price: 0.00 },
  // { month: "2032-04", price: 0.00 },
  // { month: "2032-05", price: 0.00 },
  // { month: "2032-06", price: 0.00 },
  // { month: "2032-07", price: 0.00 },
  // { month: "2032-08", price: 0.00 },
  // { month: "2032-09", price: 0.00 },
  // { month: "2032-10", price: 0.00 },
  // { month: "2032-11", price: 0.00 },
  // { month: "2032-12", price: 0.00 },

  // ───────── 2033 ─────────
  // { month: "2033-01", price: 0.00 },
  // { month: "2033-02", price: 0.00 },
  // { month: "2033-03", price: 0.00 },
  // { month: "2033-04", price: 0.00 },
  // { month: "2033-05", price: 0.00 },
  // { month: "2033-06", price: 0.00 },
  // { month: "2033-07", price: 0.00 },
  // { month: "2033-08", price: 0.00 },
  // { month: "2033-09", price: 0.00 },
  // { month: "2033-10", price: 0.00 },
  // { month: "2033-11", price: 0.00 },
  // { month: "2033-12", price: 0.00 },

  // ───────── 2034 ─────────
  // { month: "2034-01", price: 0.00 },
  // { month: "2034-02", price: 0.00 },
  // { month: "2034-03", price: 0.00 },
  // { month: "2034-04", price: 0.00 },
  // { month: "2034-05", price: 0.00 },
  // { month: "2034-06", price: 0.00 },
  // { month: "2034-07", price: 0.00 },
  // { month: "2034-08", price: 0.00 },
  // { month: "2034-09", price: 0.00 },
  // { month: "2034-10", price: 0.00 },
  // { month: "2034-11", price: 0.00 },
  // { month: "2034-12", price: 0.00 },

  // ───────── 2035 ─────────
  // { month: "2035-01", price: 0.00 },
  // { month: "2035-02", price: 0.00 },
  // { month: "2035-03", price: 0.00 },
  // { month: "2035-04", price: 0.00 },
  // { month: "2035-05", price: 0.00 },
  // { month: "2035-06", price: 0.00 },
  // { month: "2035-07", price: 0.00 },
  // { month: "2035-08", price: 0.00 },
  // { month: "2035-09", price: 0.00 },
  // { month: "2035-10", price: 0.00 },
  // { month: "2035-11", price: 0.00 },
  // { month: "2035-12", price: 0.00 },

  // ───────── 2036 ─────────
  // { month: "2036-01", price: 0.00 },
  // { month: "2036-02", price: 0.00 },
  // { month: "2036-03", price: 0.00 },
  // { month: "2036-04", price: 0.00 },
  // { month: "2036-05", price: 0.00 },
  // { month: "2036-06", price: 0.00 },
  // { month: "2036-07", price: 0.00 },
  // { month: "2036-08", price: 0.00 },
  // { month: "2036-09", price: 0.00 },
  // { month: "2036-10", price: 0.00 },
  // { month: "2036-11", price: 0.00 },
  // { month: "2036-12", price: 0.00 },

  // ───────── 2037 ─────────
  // { month: "2037-01", price: 0.00 },
  // { month: "2037-02", price: 0.00 },
  // { month: "2037-03", price: 0.00 },
  // { month: "2037-04", price: 0.00 },
  // { month: "2037-05", price: 0.00 },
  // { month: "2037-06", price: 0.00 },
  // { month: "2037-07", price: 0.00 },
  // { month: "2037-08", price: 0.00 },
  // { month: "2037-09", price: 0.00 },
  // { month: "2037-10", price: 0.00 },
  // { month: "2037-11", price: 0.00 },
  // { month: "2037-12", price: 0.00 },

  // ───────── 2038 ─────────
  // { month: "2038-01", price: 0.00 },
  // { month: "2038-02", price: 0.00 },
  // { month: "2038-03", price: 0.00 },
  // { month: "2038-04", price: 0.00 },
  // { month: "2038-05", price: 0.00 },
  // { month: "2038-06", price: 0.00 },
  // { month: "2038-07", price: 0.00 },
  // { month: "2038-08", price: 0.00 },
  // { month: "2038-09", price: 0.00 },
  // { month: "2038-10", price: 0.00 },
  // { month: "2038-11", price: 0.00 },
  // { month: "2038-12", price: 0.00 },

  // ───────── 2039 ─────────
  // { month: "2039-01", price: 0.00 },
  // { month: "2039-02", price: 0.00 },
  // { month: "2039-03", price: 0.00 },
  // { month: "2039-04", price: 0.00 },
  // { month: "2039-05", price: 0.00 },
  // { month: "2039-06", price: 0.00 },
  // { month: "2039-07", price: 0.00 },
  // { month: "2039-08", price: 0.00 },
  // { month: "2039-09", price: 0.00 },
  // { month: "2039-10", price: 0.00 },
  // { month: "2039-11", price: 0.00 },
  // { month: "2039-12", price: 0.00 },

  // ───────── 2040 ─────────
  // { month: "2040-01", price: 0.00 },
  // { month: "2040-02", price: 0.00 },
  // { month: "2040-03", price: 0.00 },
  // { month: "2040-04", price: 0.00 },
  // { month: "2040-05", price: 0.00 },
  // { month: "2040-06", price: 0.00 },
  // { month: "2040-07", price: 0.00 },
  // { month: "2040-08", price: 0.00 },
  // { month: "2040-09", price: 0.00 },
  // { month: "2040-10", price: 0.00 },
  // { month: "2040-11", price: 0.00 },
  // { month: "2040-12", price: 0.00 },

  // ───────── 2041 ─────────
  // { month: "2041-01", price: 0.00 },
  // { month: "2041-02", price: 0.00 },
  // { month: "2041-03", price: 0.00 },
  // { month: "2041-04", price: 0.00 },
  // { month: "2041-05", price: 0.00 },
  // { month: "2041-06", price: 0.00 },
  // { month: "2041-07", price: 0.00 },
  // { month: "2041-08", price: 0.00 },
  // { month: "2041-09", price: 0.00 },
  // { month: "2041-10", price: 0.00 },
  // { month: "2041-11", price: 0.00 },
  // { month: "2041-12", price: 0.00 },

  // ───────── 2042 ─────────
  // { month: "2042-01", price: 0.00 },
  // { month: "2042-02", price: 0.00 },
  // { month: "2042-03", price: 0.00 },
  // { month: "2042-04", price: 0.00 },
  // { month: "2042-05", price: 0.00 },
  // { month: "2042-06", price: 0.00 },
  // { month: "2042-07", price: 0.00 },
  // { month: "2042-08", price: 0.00 },
  // { month: "2042-09", price: 0.00 },
  // { month: "2042-10", price: 0.00 },
  // { month: "2042-11", price: 0.00 },
  // { month: "2042-12", price: 0.00 },

  // ───────── 2043 ─────────
  // { month: "2043-01", price: 0.00 },
  // { month: "2043-02", price: 0.00 },
  // { month: "2043-03", price: 0.00 },
  // { month: "2043-04", price: 0.00 },
  // { month: "2043-05", price: 0.00 },
  // { month: "2043-06", price: 0.00 },
  // { month: "2043-07", price: 0.00 },
  // { month: "2043-08", price: 0.00 },
  // { month: "2043-09", price: 0.00 },
  // { month: "2043-10", price: 0.00 },
  // { month: "2043-11", price: 0.00 },
  // { month: "2043-12", price: 0.00 },

  // ───────── 2044 ─────────
  // { month: "2044-01", price: 0.00 },
  // { month: "2044-02", price: 0.00 },
  // { month: "2044-03", price: 0.00 },
  // { month: "2044-04", price: 0.00 },
  // { month: "2044-05", price: 0.00 },
  // { month: "2044-06", price: 0.00 },
  // { month: "2044-07", price: 0.00 },
  // { month: "2044-08", price: 0.00 },
  // { month: "2044-09", price: 0.00 },
  // { month: "2044-10", price: 0.00 },
  // { month: "2044-11", price: 0.00 },
  // { month: "2044-12", price: 0.00 },

  // ───────── 2045 ─────────
  // { month: "2045-01", price: 0.00 },
  // { month: "2045-02", price: 0.00 },
  // { month: "2045-03", price: 0.00 },
  // { month: "2045-04", price: 0.00 },
  // { month: "2045-05", price: 0.00 },
  // { month: "2045-06", price: 0.00 },
  // { month: "2045-07", price: 0.00 },
  // { month: "2045-08", price: 0.00 },
  // { month: "2045-09", price: 0.00 },
  // { month: "2045-10", price: 0.00 },
  // { month: "2045-11", price: 0.00 },
  // { month: "2045-12", price: 0.00 },

  // ───────── 2046 ─────────
  // { month: "2046-01", price: 0.00 },
  // { month: "2046-02", price: 0.00 },
  // { month: "2046-03", price: 0.00 },
  // { month: "2046-04", price: 0.00 },
  // { month: "2046-05", price: 0.00 },
  // { month: "2046-06", price: 0.00 },
  // { month: "2046-07", price: 0.00 },

];


window.TTF_DATA_DBMF = [

  // ───────── 2027 ─────────
  // { month: "2027-01", price: 0.00 },
  // { month: "2027-02", price: 0.00 },
  // { month: "2027-03", price: 0.00 },
  // { month: "2027-04", price: 0.00 },
  // { month: "2027-05", price: 0.00 },
  // { month: "2027-06", price: 0.00 },
  // { month: "2027-07", price: 0.00 },
  // { month: "2027-08", price: 0.00 },
  // { month: "2027-09", price: 0.00 },
  // { month: "2027-10", price: 0.00 },
  // { month: "2027-11", price: 0.00 },
  // { month: "2027-12", price: 0.00 },

  // ───────── 2028 ─────────
  // { month: "2028-01", price: 0.00 },
  // { month: "2028-02", price: 0.00 },
  // { month: "2028-03", price: 0.00 },
  // { month: "2028-04", price: 0.00 },
  // { month: "2028-05", price: 0.00 },
  // { month: "2028-06", price: 0.00 },
  // { month: "2028-07", price: 0.00 },
  // { month: "2028-08", price: 0.00 },
  // { month: "2028-09", price: 0.00 },
  // { month: "2028-10", price: 0.00 },
  // { month: "2028-11", price: 0.00 },
  // { month: "2028-12", price: 0.00 },

  // ───────── 2029 ─────────
  // { month: "2029-01", price: 0.00 },
  // { month: "2029-02", price: 0.00 },
  // { month: "2029-03", price: 0.00 },
  // { month: "2029-04", price: 0.00 },
  // { month: "2029-05", price: 0.00 },
  // { month: "2029-06", price: 0.00 },
  // { month: "2029-07", price: 0.00 },
  // { month: "2029-08", price: 0.00 },
  // { month: "2029-09", price: 0.00 },
  // { month: "2029-10", price: 0.00 },
  // { month: "2029-11", price: 0.00 },
  // { month: "2029-12", price: 0.00 },

  // ───────── 2030 ─────────
  // { month: "2030-01", price: 0.00 },
  // { month: "2030-02", price: 0.00 },
  // { month: "2030-03", price: 0.00 },
  // { month: "2030-04", price: 0.00 },
  // { month: "2030-05", price: 0.00 },
  // { month: "2030-06", price: 0.00 },
  // { month: "2030-07", price: 0.00 },
  // { month: "2030-08", price: 0.00 },
  // { month: "2030-09", price: 0.00 },
  // { month: "2030-10", price: 0.00 },
  // { month: "2030-11", price: 0.00 },
  // { month: "2030-12", price: 0.00 },

  // ───────── 2031 ─────────
  // { month: "2031-01", price: 0.00 },
  // { month: "2031-02", price: 0.00 },
  // { month: "2031-03", price: 0.00 },
  // { month: "2031-04", price: 0.00 },
  // { month: "2031-05", price: 0.00 },
  // { month: "2031-06", price: 0.00 },
  // { month: "2031-07", price: 0.00 },
  // { month: "2031-08", price: 0.00 },
  // { month: "2031-09", price: 0.00 },
  // { month: "2031-10", price: 0.00 },
  // { month: "2031-11", price: 0.00 },
  // { month: "2031-12", price: 0.00 },

  // ───────── 2032 ─────────
  // { month: "2032-01", price: 0.00 },
  // { month: "2032-02", price: 0.00 },
  // { month: "2032-03", price: 0.00 },
  // { month: "2032-04", price: 0.00 },
  // { month: "2032-05", price: 0.00 },
  // { month: "2032-06", price: 0.00 },
  // { month: "2032-07", price: 0.00 },
  // { month: "2032-08", price: 0.00 },
  // { month: "2032-09", price: 0.00 },
  // { month: "2032-10", price: 0.00 },
  // { month: "2032-11", price: 0.00 },
  // { month: "2032-12", price: 0.00 },

  // ───────── 2033 ─────────
  // { month: "2033-01", price: 0.00 },
  // { month: "2033-02", price: 0.00 },
  // { month: "2033-03", price: 0.00 },
  // { month: "2033-04", price: 0.00 },
  // { month: "2033-05", price: 0.00 },
  // { month: "2033-06", price: 0.00 },
  // { month: "2033-07", price: 0.00 },
  // { month: "2033-08", price: 0.00 },
  // { month: "2033-09", price: 0.00 },
  // { month: "2033-10", price: 0.00 },
  // { month: "2033-11", price: 0.00 },
  // { month: "2033-12", price: 0.00 },

  // ───────── 2034 ─────────
  // { month: "2034-01", price: 0.00 },
  // { month: "2034-02", price: 0.00 },
  // { month: "2034-03", price: 0.00 },
  // { month: "2034-04", price: 0.00 },
  // { month: "2034-05", price: 0.00 },
  // { month: "2034-06", price: 0.00 },
  // { month: "2034-07", price: 0.00 },
  // { month: "2034-08", price: 0.00 },
  // { month: "2034-09", price: 0.00 },
  // { month: "2034-10", price: 0.00 },
  // { month: "2034-11", price: 0.00 },
  // { month: "2034-12", price: 0.00 },

  // ───────── 2035 ─────────
  // { month: "2035-01", price: 0.00 },
  // { month: "2035-02", price: 0.00 },
  // { month: "2035-03", price: 0.00 },
  // { month: "2035-04", price: 0.00 },
  // { month: "2035-05", price: 0.00 },
  // { month: "2035-06", price: 0.00 },
  // { month: "2035-07", price: 0.00 },
  // { month: "2035-08", price: 0.00 },
  // { month: "2035-09", price: 0.00 },
  // { month: "2035-10", price: 0.00 },
  // { month: "2035-11", price: 0.00 },
  // { month: "2035-12", price: 0.00 },

  // ───────── 2036 ─────────
  // { month: "2036-01", price: 0.00 },
  // { month: "2036-02", price: 0.00 },
  // { month: "2036-03", price: 0.00 },
  // { month: "2036-04", price: 0.00 },
  // { month: "2036-05", price: 0.00 },
  // { month: "2036-06", price: 0.00 },
  // { month: "2036-07", price: 0.00 },
  // { month: "2036-08", price: 0.00 },
  // { month: "2036-09", price: 0.00 },
  // { month: "2036-10", price: 0.00 },
  // { month: "2036-11", price: 0.00 },
  // { month: "2036-12", price: 0.00 },

  // ───────── 2037 ─────────
  // { month: "2037-01", price: 0.00 },
  // { month: "2037-02", price: 0.00 },
  // { month: "2037-03", price: 0.00 },
  // { month: "2037-04", price: 0.00 },
  // { month: "2037-05", price: 0.00 },
  // { month: "2037-06", price: 0.00 },
  // { month: "2037-07", price: 0.00 },
  // { month: "2037-08", price: 0.00 },
  // { month: "2037-09", price: 0.00 },
  // { month: "2037-10", price: 0.00 },
  // { month: "2037-11", price: 0.00 },
  // { month: "2037-12", price: 0.00 },

  // ───────── 2038 ─────────
  // { month: "2038-01", price: 0.00 },
  // { month: "2038-02", price: 0.00 },
  // { month: "2038-03", price: 0.00 },
  // { month: "2038-04", price: 0.00 },
  // { month: "2038-05", price: 0.00 },
  // { month: "2038-06", price: 0.00 },
  // { month: "2038-07", price: 0.00 },
  // { month: "2038-08", price: 0.00 },
  // { month: "2038-09", price: 0.00 },
  // { month: "2038-10", price: 0.00 },
  // { month: "2038-11", price: 0.00 },
  // { month: "2038-12", price: 0.00 },

  // ───────── 2039 ─────────
  // { month: "2039-01", price: 0.00 },
  // { month: "2039-02", price: 0.00 },
  // { month: "2039-03", price: 0.00 },
  // { month: "2039-04", price: 0.00 },
  // { month: "2039-05", price: 0.00 },
  // { month: "2039-06", price: 0.00 },
  // { month: "2039-07", price: 0.00 },
  // { month: "2039-08", price: 0.00 },
  // { month: "2039-09", price: 0.00 },
  // { month: "2039-10", price: 0.00 },
  // { month: "2039-11", price: 0.00 },
  // { month: "2039-12", price: 0.00 },

  // ───────── 2040 ─────────
  // { month: "2040-01", price: 0.00 },
  // { month: "2040-02", price: 0.00 },
  // { month: "2040-03", price: 0.00 },
  // { month: "2040-04", price: 0.00 },
  // { month: "2040-05", price: 0.00 },
  // { month: "2040-06", price: 0.00 },
  // { month: "2040-07", price: 0.00 },
  // { month: "2040-08", price: 0.00 },
  // { month: "2040-09", price: 0.00 },
  // { month: "2040-10", price: 0.00 },
  // { month: "2040-11", price: 0.00 },
  // { month: "2040-12", price: 0.00 },

  // ───────── 2041 ─────────
  // { month: "2041-01", price: 0.00 },
  // { month: "2041-02", price: 0.00 },
  // { month: "2041-03", price: 0.00 },
  // { month: "2041-04", price: 0.00 },
  // { month: "2041-05", price: 0.00 },
  // { month: "2041-06", price: 0.00 },
  // { month: "2041-07", price: 0.00 },
  // { month: "2041-08", price: 0.00 },
  // { month: "2041-09", price: 0.00 },
  // { month: "2041-10", price: 0.00 },
  // { month: "2041-11", price: 0.00 },
  // { month: "2041-12", price: 0.00 },

  // ───────── 2042 ─────────
  // { month: "2042-01", price: 0.00 },
  // { month: "2042-02", price: 0.00 },
  // { month: "2042-03", price: 0.00 },
  // { month: "2042-04", price: 0.00 },
  // { month: "2042-05", price: 0.00 },
  // { month: "2042-06", price: 0.00 },
  // { month: "2042-07", price: 0.00 },
  // { month: "2042-08", price: 0.00 },
  // { month: "2042-09", price: 0.00 },
  // { month: "2042-10", price: 0.00 },
  // { month: "2042-11", price: 0.00 },
  // { month: "2042-12", price: 0.00 },

  // ───────── 2043 ─────────
  // { month: "2043-01", price: 0.00 },
  // { month: "2043-02", price: 0.00 },
  // { month: "2043-03", price: 0.00 },
  // { month: "2043-04", price: 0.00 },
  // { month: "2043-05", price: 0.00 },
  // { month: "2043-06", price: 0.00 },
  // { month: "2043-07", price: 0.00 },
  // { month: "2043-08", price: 0.00 },
  // { month: "2043-09", price: 0.00 },
  // { month: "2043-10", price: 0.00 },
  // { month: "2043-11", price: 0.00 },
  // { month: "2043-12", price: 0.00 },

  // ───────── 2044 ─────────
  // { month: "2044-01", price: 0.00 },
  // { month: "2044-02", price: 0.00 },
  // { month: "2044-03", price: 0.00 },
  // { month: "2044-04", price: 0.00 },
  // { month: "2044-05", price: 0.00 },
  // { month: "2044-06", price: 0.00 },
  // { month: "2044-07", price: 0.00 },
  // { month: "2044-08", price: 0.00 },
  // { month: "2044-09", price: 0.00 },
  // { month: "2044-10", price: 0.00 },
  // { month: "2044-11", price: 0.00 },
  // { month: "2044-12", price: 0.00 },

  // ───────── 2045 ─────────
  // { month: "2045-01", price: 0.00 },
  // { month: "2045-02", price: 0.00 },
  // { month: "2045-03", price: 0.00 },
  // { month: "2045-04", price: 0.00 },
  // { month: "2045-05", price: 0.00 },
  // { month: "2045-06", price: 0.00 },
  // { month: "2045-07", price: 0.00 },
  // { month: "2045-08", price: 0.00 },
  // { month: "2045-09", price: 0.00 },
  // { month: "2045-10", price: 0.00 },
  // { month: "2045-11", price: 0.00 },
  // { month: "2045-12", price: 0.00 },

  // ───────── 2046 ─────────
  // { month: "2046-01", price: 0.00 },
  // { month: "2046-02", price: 0.00 },
  // { month: "2046-03", price: 0.00 },
  // { month: "2046-04", price: 0.00 },
  // { month: "2046-05", price: 0.00 },
  // { month: "2046-06", price: 0.00 },
  // { month: "2046-07", price: 0.00 },

];


/* ---------------------------------------------------------------------------
   THE DIVIDENDS.

   One line for each day a fund pays. QLD and SSO pay on the same day, late in
   March, June, September and December, so they share a line. SCHD and DBMF pay
   four times a year too, on days of their own. GDE pays in October and
   December.

       ex:    the ex-dividend date. The dividend goes to whoever held the
              shares the day before it
       paid:  the day it was paid
       QLD:   dollars a share, before tax, all the decimals
       SSO:   the same for SSO, and SCHD:, GDE: and DBMF: for theirs. A line
              only needs the funds that paid that day

   That is all. The site works out how many shares were held, what they were
   paid, the US tax held back (DIV_TAX in js/config.js), and which month's buy
   the rest went into. A payment counts from the day it was paid, so a line
   added early does nothing until then.
   --------------------------------------------------------------------------- */

window.TTF_DIVIDENDS = [

  { ex: "2026-09-23", paid: "2026-09-29", QLD: 0.02709, SSO: 0.11787 },
  { ex: "2026-12-23", paid: "2026-12-30", QLD: 0.14029, SSO: 0.21864 },
  // { ex: "2027-03-00", paid: "2027-03-00", QLD: 0.00000, SSO: 0.00000 },
  // { ex: "2027-03-00", paid: "2027-03-00", SCHD: 0.0000 },
  // { ex: "2027-03-00", paid: "2027-03-00", DBMF: 0.0000 },
  // { ex: "2027-10-00", paid: "2027-10-00", GDE: 0.00000 },

];
