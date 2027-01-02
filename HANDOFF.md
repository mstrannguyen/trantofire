# Tran to Fire — project handoff

Paste this into a new chat to pick up where we left off, and upload the
site zip with it. That zip is the whole site, and GitHub is the truth:
always start from a fresh download, never from an old one.

If the job is just this month's numbers, read `MONTHLY.md` instead. It is
shorter and it is the only file you need for a routine update.

---

## Who and what

Tran, in Sydney. Building a public FIRE blog about her long-term buy and hold
portfolio, modelled loosely on aussiefirebug.com.

Not retiring — enjoys the job. Wants wealth beyond index returns. The site is
about this portfolio only, and it isn't all of her money.

**Never call it an experiment, a test or a trial** (1 Jan 2027, the owner:
"Remove references to experiment across the website. This is my long term buy
and hold portfolio"). "Test" is fine for a sum on past prices. Home's opening
paragraph is her pick of three from the same night. It is about growth she can
live with, spread over shares, gold, managed futures and cash. Keep amounts and
rules out of it.

**Never say she has lost money, or "made and lost"** (1 Jan 2027, the owner: "its
not lost when its holding long term"). Performance is headed "Tracking my
portfolio". A figure under zero is "down", a "change" or a "return", and Progress
says "Return so far". The figures themselves are never softened or hidden: the
minus signs, the biggest fall and the furthest below what she put in all stay.

**Keep it short** (1 Jan 2027, the owner: "Cut some of the explanation shorter so
readers are not overwhelmed with lots of information, remove duplication"). Home
and Strategy lost about a third of their words that night. Say each thing once,
on one page, and link to it: the tiers in full on Strategy, why each fund on
Home, SGOV on Strategy. A paragraph that reads out the table above it comes off.
Long notes on method and sources sit in `<details class="how">`, which opens
without a script. New ones go in there too. Risks and what a thing cost are never
folded away.

**Live at https://trantofire.au** (primary). trantofire.com redirects to it.

---

## The strategy

The site went through several shapes in one long session. THIS is the current
one. Anything else you read in an old file or an old chat is superseded.

### The five funds on the monthly schedule

From January 2027 there are five funds and US$800 a month, never sold to rebalance (the
owner, 1 Jan 2027). Until December 2026 there were two, QLD and SSO.

| Fund | Its job on the site | A month | How it's bought |
|---|---|---|---|
| SSO | Growth, 2× S&P 500 | US$250 | By the tiers |
| QLD | Growth, 2× Nasdaq-100 | US$250 | By the tiers |
| SCHD | Dividend shares | US$100 | All of its cash, every month |
| GLDM | Gold | US$100 | All of its cash, every month |
| DBMF | Managed futures | US$100 | All of its cash, every month |

- **None of the five is ever sold to rebalance.** Strategy says why,
  with the run from January 2009. Since 2 Jan 2027 it also says the
  cash does a kind of rebalancing (the owner): more of it builds up near a record
  high, and more of it is spent as prices fall. So every page says "don't sell to
  rebalance", never "don't rebalance" (Home, Strategy and its description, Progress's
  Allocation tile)
- SCHD, GLDM and DBMF have no tiers, no reserve in SGOV and no record high on the
  page. `EVERY: true` in `js/config.js` marks them. The engine spends all the
  cash the fund has on whole shares and leaves room for the $3
- Home's first section after the opening, `#funds`, is the pie. The cards that
  show each fund, with a graph of US$10,000 since it began and a line each on
  "Why it works" and "The cost", are in
  `#fund-why`, after the signal and the overview (moved there 1 Jan 2027, the
  owner), under the pies since later that day ("incorporate these below the
  pies. Move the pies up"). The owner asked for that split and those
  two headings
- See "The five together" below for the test, its figures and its method

What follows is about QLD and SSO.

- **QLD** (2× Nasdaq-100) and **SSO** (2× S&P 500)
- **US$250 a month into each** from January 2027, fixed in USD, so US$500 in
  total. The amount is `CONTRIBUTION` in `js/config.js`
- **To December 2026 it was US$800 a month into each**, from August. Those months
  carry `contribution: 800` in `js/data.js`. They bought 25 QLD and 26 SSO
- **In late December 2026 she scaled it down** to make room for other strategies
  and took cash out of the reserves: US$1,263.33 from QLD and US$1,475.32 from
  SSO, `out:` on December's lines. No shares were sold. The engine takes `out:`
  off the reserve and off the money in, after that month's buy, so the return in
  dollars doesn't move. Progress says it under the log and in December's row,
  Performance in its table, and December's journal entry in full (`added:`)
- **The log is the real record** (1 Jan 2027, the owner: "for August - December
  uses actual shares purchase"). From 15 to 31 December 2026 it counted a smaller
  amount and fewer shares. Don't go back to that. Don't name the other strategies
  anywhere
- Each runs its own reserve and its own record high. Nothing is shared
- Deploy % of ALL available cash (prior reserve + this month's contribution),
  by drawdown from the record high:
  - Baseline (less than 20% below) → **20%**
  - Dip (−20%) → **33%**
  - Deep dip (−40%) → **67%**
  - Crash (−60%) → **100%**
- Whole shares only. One buy a month per fund
- 20-year horizon, Aug 2026 to Jul 2046
- **$3 brokerage** per trade on both funds. The tier sets the share count
  first; the fee comes out of the cash afterwards
- **Cash reserve earned 4% a year to December 2026**, accrued monthly, counted
  as return not as money in. **From January 2027 it waits in SGOV** (iShares
  0-3 Month Treasury Bond ETF, one holding for both funds), and a month's
  interest is what SGOV paid less its brokerage, typed as `interest:` on that
  month's line. `CASH_RATE_TO` in `js/config.js` is the last month at 4%.
  SGOV is only where the cash waits: it is not one of the five funds, and it has
  no log row or chart. It has one row under the five in Performance's "What I
  hold" (1 Jan 2027, the owner: "Should the performance add SGOV as well to
  track return", then "Yes"): what it has paid after its brokerage, in percent
  and dollars, worked out from the `interest:` figures (`sgov()` in
  `js/performance.js`). It's already in SSO's and QLD's figures, so it is never
  added to a total. Until a line has some, the row has a dash and says so. **It stays in SGOV until a buy
  needs it**, and the site explains what SGOV is (1 Jan 2027, the owner:
  "Incorporate the cash reserve in SGOV all the time until its needed to be
  deployed and make it clearer what is sgov"): a card on Home under the four
  jobs and a card on Strategy (`#sgov`) under the worked example. It is bought
  once about US$500 is waiting, so the US$3 brokerage stays small, and until
  then it's plain cash. SGOV's figures there: a deepest fall of
  0.03% from May 2020 to 30 Dec 2026, and 1.6%, 5.1% and 3.7% in 2022, 2023 and
  2026, from its adjusted closes; fee 0.09%
- **The other three** (Strategy `#others`, 1 Jan 2027, the owner: "combine managed
  futures and gold and schd into one section and talk about how it helps
  diversify the port"). One section in place of three: what each one adds
  (`#schd`, `#gold`, `#dbmf` are its items), SPY's falls, the live year-by-year
  table and a short part on the research, both sides of it. The research for and
  against, with the papers, stays in two closed folds. Don't split it again, and
  don't write about funds that mix gold with shares (the owner, the same night).
  US$100 on the first trading day of each month from July 2006 to 30 December
  2026, US$24,600 in: SPY US$111,728, GLD US$61,011. After tax at 39%, US$3 a buy
  and whole shares: US$84,734 and US$51,789. Gold's wait: 22 Aug 2011 to 29 Jul
  2020. Keep what gold cost next to what it adds
- **The table of SPY's falls** is typed: every fall of more than 10% from a
  record high since GLD began in November 2004, high to low on SPY's adjusted
  closes to 30 Dec 2026, eight of them. Gold is GLD. SPY's own fall is under each date, not in a column, so
  the table fits a phone. Add a row when SPY next
  falls 10% and has made a new high, and check the 2026 row if SPY goes below its
  15 Dec 2026 low first. The monthly counts are month-end to month-end: DBMF, SPY
  down in 33 of 91 months from June 2019, DBMF up in 16 of them, gold in 11 and
  SCHD in 5, at least one of the three in 23, all five funds down in 6; gold, SPY
  down in 90 of 265 from December 2004, gold up in 42 of them. SCHD's column
  starts with the 2015 fall, as it began in October 2011
- **Dividends** (from 30 Dec 2026): each payment, after the 15% the US holds
  back (`DIV_TAX`), joins that fund's own reserve on the day it is paid and the
  next buy counts it. A return, not money in, as interest is. The payments are
  `TTF_DIVIDENDS` in `js/data.js`, dollars a share; `run()` works out the shares
  held the day before the ex-date, to the cent, and hands back every payment as
  `history.payments`. One paid since the last buy rides on the last row as
  `late`: `standing()`, `revalue()` and `next()` add it, and the row stays as it
  was on the day of the buy. Shown in Progress's Dividends section, its log, the
  totals there and on Home, the Journal's figures, and in words on Home and
  Strategy. The comparisons (`benchmark.js`) stay at prices alone on every line
- Management fees are reported, never deducted — an ETF accrues them inside
  its own price, so subtracting would double-count
- **The price that decides the tier and the share count is the last close
  before the order goes in** (`price:` in `js/data.js`). The fill (`fill:`)
  only decides what the shares cost and what stays in the reserve, so an order
  sized the night before always matches the rules. Until November 2026 the
  price logged was the fill and the two were the same thing
- **A month's row values the shares at the price paid** (`fill`, or `price`
  where there is no fill), the same price the cost comes from (21 Nov 2026).
  It used to value them at `price`, the close before the order, so a
  month filled above that close came out lower than at the prices paid.
  The log table, the journal cards and the two return charts all read it from
  `etfValue` in `js/engine.js`

### The 3× funds

TQQQ and UPRO are **not part of the plan**. They were never one of its funds.

- Until 15 Nov 2026 the Strategy page had a section, "When it really falls"
  (`id="crash"`), on buying TQQQ and UPRO from 30% below their record high
  with separate money. It was removed on that day, with every line that
  pointed to it (Home, Strategy, `js/config.js`). Do not bring it back
- TQQQ and UPRO stay on the site as **comparisons only**: the fund family
  table and the charts since 2006 on Home, the leverage chart and "What I leave
  out" on Strategy, and each fund's `bench` pair on Progress
- Site copy must not describe the plan's own funds as 3×. QLD and SSO are 2×

### What was tried and removed

Do not reinstate any of these; each was built and then taken out.

- TQQQ as the monthly Nasdaq buy (replaced by QLD)
- An **August rebalance** of the TQQQ parcel to 50/50 shares and cash.
  `js/engine.js` still supports `cfg.REBALANCE` but no fund uses it
- Any wording about "stepping down to QLD" or "tilting the mix between the
  two funds" as the way leverage comes down
- A second growth chart on the home page for VOO/SSO/UPRO
- `js/marks.js` was removed once and then brought back; it is in use now

Rules come from Henrique Centieiro's TradingView Strategy 3. B.D. Collins'
book "$1,000 to $1,000,000" is the other main source. Ayres and Nalebuff's
*Lifecycle Investing* caps leverage at 2:1, which is where the strategy now
sits — the site says so.

---

## What is logged so far

August to December 2026 in `js/data.js`, at US$800 a month in each fund. Every
month was on the baseline tier except QLD's December, its first Dip month:

| Month | QLD | SSO |
|---|---|---|
| Aug 2026 | 1 at $90.21 | 2 at $67.62 |
| Sep 2026 | 3 at $90.24 | 4 at $70.54 |
| Oct 2026 | 4 at $95.27 | 5 at $69.98 |
| Nov 2026 | 5 at $83.69, sized on a close of $82.59 | 6 at $68.33, sized on a close of $67.67 |
| Dec 2026 | 12 at $75.59, sized on a close of $73.35 | 9 at $63.87, sized on a close of $62.74 |
| Taken out, late December | $1,263.33 | $1,475.32 |

With December's dividends in: QLD 25 shares and $675.99 in reserve, $2,736.67
put in; SSO 26 shares and $781.31, $2,524.68 put in (each $4,000 less what came
out). SSO's November is marked ≠: the rules said 7 and she bought 6.

---

## Record highs: read this before touching them

The single most error-prone part of the site. Three separate bugs here.

- Highs come **live from Yahoo on every load**, derived from the full
  split-adjusted monthly history. **No record high is stored in the
  repository.** Each fetch that works is kept in the visitor's browser for
  120 days (`ttf:high:QLD`, `ttf:high:SSO`), and a fetch that fails falls back
  to that. With neither, the pages leave the figure out
- The live figure wins **whether it is higher or lower** than the stored one.
  An earlier "only take it when higher" ratchet let a stale constant sit above
  the real high and read every drawdown a rung shallow
- The high is taken from the month's **`quote.high`, not `quote.close`**. A
  close-based maximum misses any peak that faded before the last session; QLD
  read $98.46 that way against a true $101.19
- A **bad-bar screen** drops any month whose high is more than 1.5× BOTH
  neighbours. Yahoo returns SSO's Sep 2024 high as $85.57 against neighbours
  near $46, which is that month's pre-split price. Without the screen SSO
  reads $85.57
- **Each past month is measured against the record high as it stood on that
  buy day**, not today's. `TTF_LIVE.withHighs(sleeve)` gives every row the
  highest price before its buy (earlier months' intraday highs, plus the buy
  month's daily highs up to the day before the order) and seeds the engine
  with the first. Today's record reaches only today's figures, through
  `revalue(hist, price, athNow)` and `next(..., athNow)`. Seeding the engine
  with today's record rewrote history: a new high after the last buy pushed
  every earlier month a rung deeper, and the engine then recomputed past share
  counts. Every page, the Journal included, now goes through `withHighs`
- ProShares split SSO, QLD and TQQQ **2:1 on 20 Nov 2025**. Several data sites
  still publish pre-split all-time highs (SSO in the $160s, QLD $153.33).
  Everything on the site is post-split

---

## How the site works

**One file to edit each month: `js/data.js`.** Every month Aug 2026 to Jul 2046
is pre-written and commented out, for both funds. Uncomment the line, type the
last close the buy was sized on, add `fill:` with the price paid, commit.
Everything else is calculated.

```js
{ month: "2026-09", price: 91.40 },
```

Optional overrides: `fill:`, `shares:` (if it differed from the rules — flags a
visible deviation), `fee:`, `note:`, `high:`, `contribution:`, `date:`.

**Journal entries: `js/journal.js`.** Words only; figures are pulled from
data.js automatically. Each entry also carries a macro write-up, deliberately:
the point is that in twenty years the entries read as a record of what
happened and what it did to the position, not just a column of prices.

### Architecture

- `js/config.js` — `SLEEVES` (QLD, SSO, SCHD, GLDM, DBMF), shared CASH_RATE 0.04 to CASH_RATE_TO, BROKERAGE 3
- `js/engine.js` — the strategy as code. `run(rows, cfg)`, ticker-agnostic
- `js/data.js` — `TTF_DATA` (QLD), `TTF_DATA_SSO`, `TTF_DATA_SCHD`,
  `TTF_DATA_GLDM` and `TTF_DATA_DBMF`. The only regular edit
- `js/live.js` — Yahoo via the proxy. `get()`, `quoteFor(sym)`, `series(sym)`,
  `daily(sym)`, `asOfLabel()`
- `js/marks.js` — fills record highs printed in page text (`data-hwm="QLD|SSO"`)
- `js/signal.js` — home page cards, one per fund plus combined totals
- `js/progress.js` — Progress page: a tab for each fund and All, charts, log
  table. SCHD, GLDM and DBMF show no tier, no fall from the high and no price
  chart. Their tabs say when the first buy is until one is logged
- `js/performance.js` — Performance page. See "The Performance page" below
- `js/benchmark.js` — per-fund comparison. QLD against QQQ and TQQQ, SSO
  against VOO and UPRO, driven by each sleeve's `bench` pair. Cards show
  today; a daily chart under them plots the fund against its 1x fund only
  (QQQ, VOO), same cash on the same buy days, same $3, priced at every close
- `TTF_ENGINE.ticks()` — round-number gridlines for any chart that crosses
  zero. Use it for new charts; quarters of the range put "0%" off zero
- `js/compare.js` — not loaded by any page since 31 Dec 2026. It drew the
  growth-of-$10k chart that used to be on Home
- `js/indexes.js`: not used by any page since 2 Jan 2027, when its two charts
  came off Home. It drew the S&P 500 and the Nasdaq-100: $10,000 from the end of 1999 to the end of 2025 with the four
  big falls shaded. The series are typed into the file (SPY's and QQQ's
  adjusted closes at each month end, plus each fall's high, low and recovery
  day). See "The two indexes" below
- `js/holdings.js`: the six pies above them, one a fund and one for SGOV. The shares are typed
  into the file. See "What they hold" below
- `js/grow.js`: the six small graphs on the cards in "Why I buy each one" (2 Jan
  2027, the owner: "Add a graph", "keep that more condensed"). One card a fund, SSO
  and QLD apart, three to a row. Live from Yahoo's monthly history (`total`), from
  the end of each fund's first full month (Yahoo's monthly history leaves out the part month
  before it), so the yearly figures equal the "Since
  start" column lower down. The lines are sky blue `#54C1E8`, with the
  figure at the end in ink (2 Jan 2027, the owner: "change all the graph line to sky
  blue"); they were orange. SSO and QLD share one log scale, the rest start at
  $0. SGOV has its own route, `/api/price-sgov`, for this alone.
  SSO and QLD say what they are beside the name: "2x daily leverage of S&P
  500" and "2x daily leverage of Nasdaq-100" (2 Jan 2027, the owner).
  All six cards are white: SGOV's was cream until 2 Jan 2027 (the owner: "the
  background colour should be the same as the rest").
  The small heading over each name (Growth, Gold and the rest) is the pies' dark
  blue `#2B3975` (2 Jan 2027, the owner).
  Under the fee each card has the fund's AUM and inception date (2 Jan 2027, the
  owner). The AUM is typed: bring it up to date with the pies, every three months.
  Every card but GLDM's ends with the dividend yield, the dividends per share and
  what US$10,000 was paid (2 Jan 2027, the owner). They're typed, for a whole
  calendar year: each January add up the year's payments by ex-dividend date,
  divide by the price on 31 December, and change the cards and the source note
- `js/dca.js`: not used by any page since 1 Jan 2027, when its section came off
  Strategy. See "Dollar-cost averaging" below
- `js/dips.js` — the two charts in Home's "How it works": US$250 a month into
  QLD through its fall of 2022, spent plainly and spent by the ladder. QLD's
  30 month-end closes are typed into the file and the ladder comes from
  `TTF_ENGINE.tierFor`. See "The fall of 2022" below
- `js/since.js` — the two charts under them: US$250 a month by the ladder,
  every month since SSO and QLD began in June 2006, three funds on each
  index: SSO beside SPY and UPRO, and QLD beside QQQ and TQQQ. UPRO and TQQQ
  are rebuilt from SPY and QQQ before they existed, and those rebuilt months
  are the only prices typed into the file. Every other price is Yahoo's
  monthly history, read on every load. See "Every month since 2006" below
- `js/years.js` — Home, "Year by year": the S&P 500, SSO, the Nasdaq-100 and
  QLD in every calendar year since 2007, in the heat map colours. Worked out from
  Yahoo's monthly history on every load with the since-2006 charts' own checks
  (`TTF_SINCE.monthsOf`). Nothing stored, nothing to update
- My Story, chapter two (31 Dec 2026, the owner: 3-bedroom prices over each
  period, then what paying the loan gave up, then rates today, and no message
  twice). Its two small tables are typed in and finished, 2017 to 2026. See
  "Chapter two of My Story" below
- `js/house.js` — My Story, "SSO, QLD and a Sydney house since 2010": a chart
  and a table in Australian dollars. **One line a year is typed in**, late in
  January when Domain's December report is out; the top of the file says how
- `js/live.js` `aud()` and `js/progress.js` `paintAud()` — Progress, "In
  Australian dollars". Each month's money at the rate on its buy day, today's
  value at today's rate, and the difference split into the funds and the rate.
  Without a rate for every buy the block stays hidden
- `js/chartkit.js` — what every chart shares (`TTF_CHART`). The colours, read
  from the `--k-*` variables in each page's `:root`. `fit()` draws a chart at
  the width it is shown at and again when that changes. `plate()` puts a white
  plate behind words on the plot, `spread()` moves right-hand labels apart,
  `caption()` puts "break even" where no line runs, `thin()` drops a date
  along the foot that would touch its neighbour. Three more give the charts
  their look (29 Nov 2026): `area()` is the soft fill under a chart's main
  line, `mark()` is the dot with a halo where a line ends, and `band()` is a
  shaded stretch of the plot with a wash and rounded upper corners. Loaded
  on Home, Strategy and Progress, before the chart scripts
- `js/mix.js` — the five funds together: the pie on Home, and the chart, the
  second pie and the live year-by-year table on Strategy
- `js/journal.js` / `js/journal-render.js` — the Journal, one figures block
  per fund
- `js/funds.js` — fills the return columns in the home page fund table
- `js/comments.js` — FastComments loader. Tenant ID lives here
- `_redirects` — the `/api/*` PROXY rules. Twenty of them: monthly for
  TQQQ, QQQ, QLD, UPRO, SSO, VOO, SPY, SCHD, GLDM, DBMF; daily for TQQQ, QQQ,
  QLD, SSO, VOO, UPRO, SCHD, GLDM, DBMF, and for the Australian dollar (AUDUSD=X, from 25 July 2026). SPY's is
  for Home alone
- `_headers` — CSP `script-src 'self'`, so NO inline scripts. HSTS commented out

**Nothing on the site is a typed-in figure that could go stale**, with four
deliberate exceptions: the two index charts on Home, the two dollar-cost averaging charts on Strategy, the
years on My Story (`js/house.js`), and two things from ProShares that are dated where they are printed: the fee and
size columns of the fund table, and what each fund holds in "What is inside
them". All three sets of charts stop at the end of 2025, the last complete
year, and get their next year together each January (late January for My
Story's, when Domain's December report is out). The two charts of the
fall of 2022 in "How it works" are typed too, but they are a closed piece of
history (31 Dec 2021 to 31 May 2024) and never need a new year.

**Live price:** Yahoo via a Netlify **proxy rule** in `_redirects`. Serverless
functions were tried first and did NOT work, because functions need a build
step that drag-and-drop deploys skip. The proxy needs no build.

### Pages

Home, My Story, Strategy, Progress, Performance, Journal, Privacy. The menu runs
in that order on every page (31 Dec 2026, the owner), so people meet her before
the rules, and Home ends with the same five pages in the same order.
Performance came in between Progress and Journal on 1 Jan 2027 (the owner).

Home runs: Five funds, every month (the pie), the signal now, the overview, Why I buy each one (the cards), The two
indexes, The family of funds, How it works (the two ideas, with a link to the
tiers on Strategy, both of them in QLD's fall of 2022, then the tiers on both funds every month
since 2006 beside SPY and QQQ, with UPRO and TQQQ as a comparison), Where to
start, Comments.

Four things were taken off on 31 Dec 2026 so that each point is made once (the
owner: "anything to remove", then "Yes" to the list). Do not put them back:
- "What $10,000 turned into over fifteen years" on Home. It was one sum left in
  TQQQ, and the plan buys QLD and SSO every month
- "Where the fee goes" and "What the funds pay" on Home. Progress explains
  both, in the note under the log and the one under the dividends
- "Not the same as borrowing" on Home. One sentence at the end of The family of
  funds says it, and My Story has the long version
- "The practical rules" on Strategy. The ladder, the worked example and
  Progress already say all of it, and the page now ends on the risks

The pages were made shorter on 1 Jan 2027 (the owner, to a list of sixteen: "Do
all, but keep the tqqq and upro one"). Off Home: the strip of four facts, which
repeated the top of the page, and the block with the four tiers, which is on
Strategy. Off Strategy: "The same amount every month, whatever the price" (TQQQ
since 2000). Closed in a fold on Strategy: Cooper's chart and figures, what Ayres
and Nalebuff found, and the research on managed futures and gold, each with its
main point left above it. **The family of funds (TQQQ, QLD, UPRO, SSO) stays on
Home.** Words: it's "cash" and "tier" on every page, never reserve, rung or
ladder. Falls of 2022 are from the high to the low (SSO 47%, QLD 64%, TQQQ 82%)
unless the line says the whole of 2022 (39.0%, 60.5%), SPY's dates, or Australian
dollars (61%, on My Story).

Two sections were taken off Home on 22 Nov 2026 at the owner's request. "What
I'm trying" said the plan holds most of the money in cash near a high, and
the ladder does not: the reserve levels off at about four months of
contributions. "The tax backdrop" (the 2027 capital gains change, in two
cards and four points) was not about the plan and nothing on Home referred to
it. The change is still told on My Story, with its source note, and Strategy
keeps its sentence on what selling costs now. Do not put it back on Home.
Home's footer lost the line that dated the tax settings "described here",
because none are now. It still tells readers to see a tax agent about the
2027 rules.

The sections alternate the page's colour and cream from The two indexes down:
The two indexes page, The family of funds cream, How it works
page, Where to start cream. Take a section out or put one in and
the classes after it (`band` or `band band-cream`) need to flip to keep that.

Strategy runs, in the owner's order (1 Jan 2027): What I buy each month, The five
together (kept short: the chart, a table, a paragraph and why she doesn't
rebalance), then everything on SSO and QLD (The intention, Why 2× with Cooper
and Lifecycle investing in folds, The tiers, Worked example with SGOV), then How the other three diversify the portfolio
(`#others`), How this could go wrong (three main risks; the owner took
three others off on 2 Jan 2027), Comments.
The page's colour and cream alternate from the tiers down.

What the funds hold (corrected 21 Nov 2026, set out in a table 22 Nov 2026).
The home page once said none of these funds hold the shares in their index,
only swaps. That was wrong. Each fund owns every company in its index, as a
plain index fund does, and adds swaps (with about ten banks) and index futures
on top until it carries two or three times the index. The funds section on
Home has a card, "What is inside them", that says so and gives the split from
ProShares' own website, as a share of net assets:

| Fund | The shares | Swaps | Futures | Adds up to | Holdings of |
|---|---|---|---|---|---|
| SSO | 67.48% | 116.19% | 16.34% | 200.01% | 19 Nov 2026 |
| QLD | 82.47% | 103.70% | 13.81% | 199.98% | 20 Nov 2026 |
| UPRO | 57.61% | 226.08% | 16.23% | 299.92% | 19 Nov 2026 |
| TQQQ | 60.88% | 222.70% | 16.44% | 300.02% | 19 Nov 2026 |

The page prints them to one decimal with swaps and futures as one column, and
its last column is the sum of the two it shows. They are on each fund's page
at proshares.com, under Holdings: add up the Exposure Weight of the company
lines, the swap lines and the futures line. The split moves a few points from
day to day (QLD's shares were about 78% a day or two earlier), so the card dates
it. Treasury bills and a money market fund hold the rest of the money. "The
borrowing sits inside the fund" on My Story and Strategy reads "the leverage":
the funds don't take a loan. Don't write that they hold no shares.

**Chapter two of My Story** (31 Dec 2026). The order is the owner's: what a
3-bedroom house cost, what paying extra off the loan gave up, SSO and QLD beside
a house since 2010, and where things are now. Each point is made once. The risk
of the loan is in the last table's two bottom rows and nowhere else.

- 3-bedroom prices are SQM Research's asking prices for Sydney on 29 Dec 2026
  ($1,770,085; +1.5% a year over 3 years, +5.6% over 7, +3.5% over 10), worked
  back to $1.69m, $1.21m and $1.25m. No free yearly series of 3-bedroom sales
  exists. Domain's one-off median was $1,198,000 in May 2025, and the text says so
- Home loan rates by year: 4.51, 4.56, 4.45 (the banks' discounted variable, RBA
  F5), then 3.35, 3.05, 3.95, 6.06, 6.37, 5.81, 6.03 (what people paid, RBA F6)
- A$500 on each month's first trading day at adjusted closes and that day's
  rate, to 17 Dec 2026. Tax at 47%, halved on lots held over a year. The loan
  column is the A$500s compounding at the loan's rate. The line about a 3% loan
  is the same sum with the rate changed and nothing else
- **"Where things are now" is dated to December 2026**: the cash rate at 4.85%
  after five rises, held on 8 December, and the average variable home loan at
  about 6.7% (Canstar's estimate, 6.74%). The table under it uses the same 6.7%.
  When the Reserve Bank moves (the next decision is 9 February 2027), change that
  paragraph, "about 6.7% now" in the first table, the table's caption and its
  mortgage column (6.7% in three rows), "about a point a year ahead", "it'd be a
  tie" and the source note together. Chapter three's opening uses 6.7% once too
- **Chapter three starts from chapter two** (31 Dec 2026, the owner: she wants a
  higher return from the same index, worth doing over paying off the mortgage
  and filling up super, because that is where the rate and tax changes lead).
  The sums are the last table's: 7.7% a year for a plain fund outside super,
  9.5% inside it (the gain taxed at 10%), and 12.2% before tax for a fund
  outside to match super. Say "might", never that leverage gets there
- **How My Story runs** (31 Dec 2026, the owner: "see if that story flows"):
  what Sydney costs, so which should a spare dollar go to; house, loan and
  shares, ending with rates and tax today; so money outside the loan and super
  has to earn more, how she found leveraged funds, what they are, the four
  warnings; who she learned it from, ending with the test and that it is only
  part of her finances. There is no chapter five: "Where I am right now" went on
  31 Dec 2026 (the owner: "do I even need that section"), because Home and
  Strategy say the rest. Don't put it back. Its line about not planning to retire
  early is in chapter three, with super (her words, keep them). A point is made in one
  chapter only. The one line saying the plain funds suit most people stays
- **The opening of My Story** ends on dividend shares, gold and managed futures
  (2 Jan 2027, the owner). The line after it about writing it down came off: don't
  put it back, and don't add a closing line there

## Corrections of 22 Nov 2026: what was checked, and what moves together

Every page was read against its sources and against the other pages.

- **Fund fees and sizes** are ProShares' own figures of 20 Nov 2026: net
  expense ratios TQQQ 0.78%, QLD 0.89%, UPRO 0.88%, SSO 0.84% (gross 0.94%,
  0.96%, 0.88%, 0.88%), net assets about $24b, $10b, $4b and $6b. The fees
  are in three places that change together: the fund table and its caption,
  the home page footer, and `EXPENSE_RATIO` in
  `js/config.js` (three lines). They can change when ProShares renews its
  prospectus each October, so check them then
- **2022, two ways.** Calendar year: QQQ −32.6%, QLD −60.5%, TQQQ −79.1%. From
  the November 2021 high to the December 2022 low: QLD −63.7%, TQQQ −81.7%.
  Say which one a sentence means, and don't set one beside the other
- **Collins, read from the book.** (His two timing runs are on My Story only;
  Strategy's "It depends when you start" uses the plan's own two QLD runs since
  31 Dec 2026.) His plan is $83 a month, spent once a
  quarter. The run from January 2003 is twenty years and the run from October
  2007 is fifteen; both end on 3 October 2022 ($1,906,628 and $1,907,248
  against $334,609 and $389,151). TQQQ before February 2010 is his
  reconstruction from QQQ. His 80/20 ladder is 20% of the cash within 15% of
  the Nasdaq-100's high, then 40%, 60% and 80%. His moving-average system is a
  14-week average on a weekly chart with a sale after a 40% fall. His decay
  example prints 2.88 and 1.48 times; worked exactly it is 2.75 and 1.50, and
  My Story gives the exact figures and says so
- **The rule reads the same everywhere.** Cash available is last month's
  reserve, its interest and the month's $250. The fund's last close before the
  order, against its record high (the highest price it has traded), picks the
  tier: less than 20% below is Baseline, then 20%, 40% and 60%. That share of
  all the cash buys whole shares at that close, rounded down. The price paid
  decides the cost. $3 brokerage comes out of what is left
- **Journal, September entry.** August's index moves are Nasdaq's own: S&P 500
  +2.7%, Nasdaq-100 +4.2%, Dow +1.5%
- **Footers.** The Journal's figures come from the log, so they include
  brokerage. Strategy's worked example leaves it out and says so

## The five together (Strategy `#five`, added 1 Jan 2027)

- **One finished sum on past prices**, 3 June 2019 to 30 December 2026: US$800 on
  the first trading day of every month, US$72,800 in all. The five funds
  US$151,696 and a worst fall of 38.2%; SSO and QLD alone at US$400 each
  US$174,519 and 53.1%; QQQ US$144,206 and 35.1%; SPY US$128,163 and 33.5%, shown as 34% because
  SPY's own fall was 33.7%, as Home and the table of falls say.
  Evened up every January the five make US$162,035 and fall 32.0%. The worst fall
  leaves the new money out. The series are in `js/mix.js`
- **It starts in June 2019** because DBMF began in May 2019. The site doesn't
  rebuild the five together for 2008, and says it can't show that fall. Only
  gold by itself goes back further, in `#others`
- **The method** is in the note under it. SSO and QLD by the tiers with their
  cash at the Treasury bill rate, the other three all in every month, fractions
  allowed, dividends back into the fund that paid them, no brokerage, currency
  or tax. GLDM's prices are GLD's with the difference in fees put back (GLD 0.40% a
  year, GLDM 0.18% to January 2022 and 0.10% since). They land within about 0.1 of a
  point of GLDM's published return in every year from 2019 to 2025
- **Say what it cost.** The five finished behind SSO and QLD alone. That stays
  beside the smaller fall. The line that evening them up would have done better
  in this test came off on 2 Jan 2027 (the owner): don't put it back. What stays is the
  longer run, with both worst falls (1 Jan 2027): from
  2 January 2009, US$172,800 in, US$1,572,201 evened up each January and
  US$2,029,145 left alone, worst falls 40.5% and 53.6%, the same sum with a
  trend-following index less costs for DBMF before May 2019, US sector funds for
  SCHD before October 2011 and GLD for GLDM before June 2018
- **Kept short** (1 Jan 2027, the owner). The 2022 column, the paragraphs on
  2020 and 2022 and the pie of what the five had grown into came off. The
  year-by-year table moved to `#others`. Don't put the rest back
- **The year-by-year table is live** from Yahoo, as Home's is. A new year needs
  nothing
- **Fees**: SCHD 0.06%, GLDM 0.10%, DBMF 0.85%, as the funds listed them in
  December 2026. They are on Home (the cards and the footer) and in
  `js/config.js`
- **Gold inside each year.** Gold was about level over 2022 (GLD
  -0.8%), and up over 2008 (+4.9%), with a fall inside each year

## The two indexes (Home, added 22 Nov 2026)

`#indexes`, "The four big falls since 2000.": a table of the four falls, a
paragraph on what SSO and QLD did in them, and Year by year. The two charts of
1999 to 2025 and the paragraph on 8.0% and 8.3% a year came off on 2 Jan 2027
(the owner), as each fund has its own graph on the cards above. The falls stay
because those graphs start in 2006 and don't show 2000 to 2002. The notes below
on the charts are kept for the figures in the table.

- **The data** is in `js/indexes.js`: SPY and QQQ stand in for the indexes,
  adjusted closes from Yahoo (distributions reinvested), $10,000 at the close
  of 31 Dec 1999, to the close of 31 Dec 2025. Month-end points, plus the day
  of each fall's high, low and recovery so the line reaches them
- **Every figure in the section comes from those points**, so they move
  together: the end values ($73,703 and $79,597, 8.0% and 8.3% a year), the
  falls (S&P 500 −47.5%, −55.2%, −33.7%, −24.5%; Nasdaq-100 −83.0%, −53.4%,
  −28.6%, −35.1%) and the years to get back (6.6, 4.9, 0.5, 1.9 and 14.9,
  3.1, 0.3, 2.0). From the end of 2009 the yearly rates are 14.0% and 18.7%.
  With dividends in, each fall is a point or two under the figure usually
  quoted for the index
- **The Nasdaq-100's second fall** is measured from its 31 Oct 2007 high to
  its 20 Nov 2008 low. It never got back to its 2000 record in between (the
  2007 high was 52% under it), so a fall measured from the record would not
  show 2008 at all
- **SSO's and QLD's falls** in the last paragraph are from their own prices
  (ChartRow, PortfoliosLab): about 85% and 84% in 2007 to 2009, 59% and 52%
  in 2020, 47% and 64% in 2022. The 98% for 2000 is arithmetic on QQQ's daily
  moves, since neither fund existed
- **Teal for both lines** (31 Dec 2026, the owner: "change these into teal
  lines"; they were blue). Here teal is only the line. (Not on the page since 2 Jan 2027.) Both charts share one log scale so they can be compared.
  Shading runs from each high to its low. The fall is named at the low, and
  the script tries a list of places for each name until one clears the line,
  the other names and the edges. Checked at eleven widths from 300 to 1200
- **Moving across a chart** reads out the month under the pointer in the line
  beside the index's name. It is the only chart on the site that does this
- The page prints the end values in each figure's caption before the script
  runs. `resting()` in the script writes the same words, so change both

## What they hold (the five funds and the cash)

Home, `#fund-why`, after the signal and the overview. Built 31 Dec 2026 for the
two indexes and cut down on 1 Jan 2027 (the owner: "a pie chart for the other
funds", "cut the description of the two indexes shorter but able to show how
diversified they are by the companies under them but in a more concise way").

- The main words in a pie's heading have capitals (the owner, 1 Jan 2027):
  "SCHD: 100 Quality Dividend Shares", "GLDM: Gold",
  "DBMF: Managed Futures". SCHD's index ranks dividend payers on four measures
  and keeps the best 100, so no "top", which reads as the biggest dividends
- **It runs:** six pies (SGOV's since 2 Jan 2027, the owner: "add a pie chart for
  cash reserve"), "Why I buy each one" (the cards), one table with a row
  a fund, one paragraph on why hold both SSO and QLD. The performance is its own
  section after that, `#indexes`: the four falls and Year by year. The eleven
  sectors, the overlap table and the twelve biggest companies in the world went
  on that day. Don't put them back
- **The pies are in `js/holdings.js`**, the table and the days in `index.html`.
  Change them together, every three months
- **Where the figures come from:** insiderfinance.io/sp-500-companies and
  /nasdaq-100-companies for SPY and QQQ, 30 December 2026. SCHD:
  gngresearch.com/stock/SCHD/holdings, 26 December, after its December
  rebalance, checked against a second list; none of the seven giants is in it.
  GLDM: gold bars and nothing else, so its pie is one yellow circle. SGOV: iShares, 30
  December, 99.46% Treasury bills and the rest in a cash fund, so its circle says
  "Over 99%". The days the bills fall due change every week, so they're left out. DBMF: stockanalysis.com/etf/dbmf/holdings, 23
  December: euro -71%, two-year notes -57%, ten-year -41%, long bond -2%, yen
  +24%, developed markets outside the US -10%, gold -7%, emerging markets +5%,
  oil +3%, S&P 500 under 1%. The pie is each one's size over the total of 220,
  whichever way the bet goes
- **The pies' colours, the owner's choice (1 Jan 2027):** dark blue `#2B3975`, sky
  blue `#54C1E8`, coral `#EC9880` and yellow `#FFCC00`. Yellow is always the
  biggest slice. In the funds' own pies the named slices start with those and
  go on with teal `#138D90`, brick `#C9502F`, green `#7DB43C` and brown `#6B4423`, so
  no two in a pie are the same ("add other colour so they all have different one but
  keep the structure of the yellow, dark blue, sky blue"). Every slice has a line to
  its name. The US$800 pie has each fund's dollars
  with its share beside them (31.25% and 12.5%, so they add to 100). It has SSO dark blue, QLD yellow (it ties with SSO for the
  biggest), SCHD a deeper coral `#D9573F`, GLDM coral and DBMF sky blue.
  Performance's pie has the same, and if another slice gets bigger than QLD's it
  swaps colours with QLD (`colours()` in performance.js). A fund's waiting cash is
  its colour lighter, never striped (the owner's choice too). Checked side by side for
  colour blindness; none is the gain green or the loss red
- The overlap is slickcharts.com/etf/overlap for SPY and QQQ: 86 stocks in both.
  The Nasdaq-100 had the better year in 16 of the 26, the S&P 500 in 2000, 2001,
  2002, 2004, 2005, 2006, 2008, 2016, 2021 and 2022

## The Performance page (added 1 Jan 2027)

The owner asked for it "for only the public portfolio", between Progress and
Journal. Its parts: tiles over a table of what is held (This financial year is hidden until July 2027, because until then it's the same as Total return); every fund's
return by month, quarter or financial year in coloured cells, beside the same
money in the S&P 500, the worst fall and the furthest it was below what she put
in; under what is held, one table of the whole portfolio by financial year, its return and
its worst fall, each beside the same money in the S&P 500 (2 Jan 2027). The ring with
where the money is, by fund or by what it's in, sits with the table of what is held, under the one
heading (2 Jan 2027, the owner).

- **Nothing to update by hand.** It reads the log in `js/data.js` and Yahoo's
  prices. A new month adds its own row
- **One sum with Progress and Home.** A fund is worth its shares at the live
  price plus its cash (`E.revalue`), and the last day of the walk is set to
  that. So the total here, "return on money in, cash included" on Home and the
  All tab on Progress must always be the same figure. If they differ it's a bug
- **A return is** the gain or loss over what was there at the start plus what
  went in. In dollars a column adds up to its total, because each cell is
  rounded on the running total. The percentages don't multiply up to the total,
  because money goes in every month
- **A year on average** is the yearly rate that turns the money, on the days it
  went in and came out, into today's value (a money-weighted return). It shows by itself
  once there's a full year, from August 2027
- **The worst fall** is the effective drawdown: the value on a later day, with cash taken out since
  added back, against the value on an earlier day plus what went in since: the
  deepest of those (`fall()`). It counts the cash and the new money, so it isn't the same sum as
  Strategy's biggest fall, which leaves new money out. **Furthest below what
  I put in** is the most the value was under the money put in by then
- **The S&P 500 column** is the same money into VOO on the same days, at the
  close with dividends put back in (`total` in `daily()`), in fractions, with no
  brokerage. Progress's comparison leaves dividends out on both sides, so its
  VOO figures are not meant to match these
- **No Australian dollar profit here.** Progress has it, with the line that says
  how much of it is the exchange rate. On its own, beside a loss in US dollars,
  it reads as a mistake. A$ is given only for what went in and what it's worth
- **A cell says "not bought yet"** where a fund hasn't started. `FIRST_BUY`
  in the script is the words shown until a fund's first line is logged
- **More than 12 months**: the months view shows the last 12 with a button for
  the rest. Quarters and financial years show everything
- **It needs every fund's daily history back to its first buy.** The daily routes
  in `_redirects` ask for five years, so from August 2031 they must ask for more
  or the table says it can't be worked out. The tiles carry on either way
- **Checked by** a separate script that shares no code with the page, on the
  real log, on the log with January 2027 filled in, and on a made-up log of 41
  months with a skipped month, dividends and all five funds: 1,420 figures, none
  different. The page was also loaded with VOO and the exchange rate missing, and
  with nothing from Yahoo at all

## Dollar-cost averaging (Strategy, added 22 Nov 2026, taken off 1 Jan 2027)

The owner took it off with the rest of the shortening. `js/dca.js` is still here
and nothing uses it. What it was: a section after the worked example: what
dollar-cost averaging is, and what it did in the hardest case there is. Two
charts of TQQQ from the Nasdaq-100's high on 27 Mar 2000 to the end of 2025:
$10,000 put in that day and nothing after, and the same $10,000 followed by
$500 at the first close of every month, what the plan puts into its two funds
together. It answers "a 3x fund gets wiped
out": true of one purchase, and silent about the purchases after it.

- **TQQQ is here as the case the warning is about. It is not in the plan**,
  and the section says so. The plan's funds are still never called 3x
- **The data** is one series in `js/dca.js`: what the first $10,000 was worth
  at 629 closes (the first day, each month's first and last close, and the
  days the page names), to seven significant figures. `hold()` works out both
  holdings from it, and every figure in the section was worked out from that
  same series, so they move together: the captions, the table, the paragraphs
- **From 11 Feb 2010 it is the real fund**: TQQQ's adjusted closes from Yahoo.
  **Before that it is rebuilt from QQQ's adjusted closes**: three times each
  day's move, less 0.95% a year for the fee and twice (the federal funds
  rate + 0.471%) a year for what the swaps cost. The federal funds rate is
  the yearly average from the Economic Report of the President (6.24% in
  2000, 3.88, 1.67, 1.13, 1.35, 3.22, 4.97, 5.02, 1.92, 0.16 in 2009). The
  0.471% is fitted: with it the same sum from 11 Feb 2010 to the end of 2025
  multiplies 255.4 times, as the real fund did, and its falls in 2018, 2020
  and 2022 come out within half a point of the real ones. With no costs at
  all the fall to 9 Oct 2002 is 99.94%, the figure other rebuilds publish
- **The figures**: bought once, $4.76 on 9 Oct 2002 (a fall of 99.95%),
  $2.10 on 9 Mar 2009, $2,270 at the end of 2025, still 77% short. Bought
  every month, $164,500 put in and $13,047,097 at the end; furthest behind on
  29 Mar 2001 ($757 on $16,000 put in, 95% under); first level on 11 Jan
  2006; under again from June 2008, 90% under on 20 Nov 2008; ahead for good
  from 11 Jan 2012; behind on 89% of closes until then. The 309 monthly
  purchases run from 3 Apr 2000 to 1 Dec 2025. Fractions of a share, no
  brokerage, currency or tax
- **Both charts run the same number of steps of ten** (0.4 to 100,000 and 400
  to 100 million), so a given height is the same change on both. The tint
  between the lines is the loss colour: the holding was worth less than the
  money put in. A dotted line at February 2010 marks where the rebuilt fund
  ends. Labels are placed the way the index charts' are, and the label check
  passes at sixteen widths from 300 to 1440
- **Each January**: add the year's closes to `D`, `P` and `BUY` (the header of
  `js/dca.js` says how), then change the captions, the table's last row and
  the paragraphs that quote the end figures

## The fall of 2022 (Home, "How it works", added 22 Nov 2026)

Under the ladder, the two ideas in the section's heading are run through a
real fall in one of the plan's own funds. QLD closed 2021 at $44.51, was
$17.52 a year later, and on 31 May 2024 closed a month above where it started
for the first time, at $44.56. Two charts of those 29 months, each starting
with nothing and putting in US$250 on the first trading day of every month:
"Dollar-cost averaging" spends all of it, "Buying the dips" spends what the
ladder says. A table and three paragraphs give the result, and the last one
gives the cost of the reserve in a rise. The anchor is `#fall-2022`.

- **What it found, and the page says so.** Bought once at the end of 2021,
  $10,000 was $10,011 on 31 May 2024. $250 every month: $7,250 put in, worth
  $11,652 (+60.7%), at an average of $27.73 a share. By the ladder: the same
  $7,250, $11,018 in shares and $778 in reserve, $11,797 (+62.7%), at an
  average of $26.17. **The ladder's gain over plain monthly buying was $145.**
  Started again at the end of 2022 and run to the end of 2025 ($9,000 put
  in), the monthly buyer had $16,420 and the ladder $15,640, **4.7% less**.
  The reserve is small, about four months of contributions near a high, so
  most of the result in both periods comes from buying every month. Do not
  write the ladder up as doing more than this
- **The data** is in `js/dips.js`: QLD's last close of each month from Dec
  2021 to May 2024 as it traded then, with the day of the buy that followed.
  The closes are from Digrin's monthly price history ("Real price"). They
  were checked three ways: every year-end from 2006 to 2025 matches
  ChartRow's; the twelve month-ends from October 2025 match Yahoo's daily
  history to the cent; and Digrin's adjusted column moves in step with them
  in every month of the charts
- **Today's share count.** QLD split two for one on 20 Nov 2025, so each
  typed close is halved (`SPLIT`). In 2022 a share traded at twice the prices
  the page prints. Another split means changing `SPLIT`, `HIGH` and every
  price in the section
- **The record high** (`HIGH`, $47.26) is the highest price QLD had traded
  before the fall, on 22 Nov 2021. Month-end closes cannot show it, so it is
  worked out: QLD's path between two real month-ends is twice QQQ's daily
  move, and the high is the close before moved by twice QQQ's move to its
  high. The same sum lands within a few cents of Yahoo's real daily highs,
  lows and closes on the nine days of 2025 and 2026 it was tried on. No month
  in the charts is within half a percent of a rung
- **The rule is the engine's.** `js/dips.js` calls `TTF_ENGINE.tierFor`, so
  the charts cannot drift from the ladder above them. What the sum leaves out
  is printed under it: fractions of a share are allowed, each buy is filled
  at the close it is sized on, and distributions, interest on the reserve,
  brokerage, currency and tax are left out
- **The second sum** (end of 2022 to end of 2025) is not in the file. It is
  the same arithmetic on Digrin's month-ends from 30 Dec 2022 ($17.52) to 31
  Dec 2025 ($70.41), 36 buys, with the record high taken as the highest price
  traded so far at each close ($47.26 until June 2024, then $51.74, $55.01,
  $55.63, $60.40, $63.50, $65.21, $69.24 and $76.70)
- **What moves together**: the two captions under the chart names (the script
  rewrites them and they must read the same before it runs), the table, the
  three paragraphs after it. Strategy had a section, "Why not just buy every
  month", that set the two runs side by side ($145 ahead, $780 or 4.7% behind),
  with "What this requires of me" and the Waterloo paper under it. The owner had
  the whole section taken off on 1 Jan 2027. Don't put any of it back
- **Colours**: sky blue is the fund, as on every chart (2 Jan 2027, the owner;
  it was teal), dark blue the
  record high, and the rung colours are the tier colours. The bars under "Dollar-cost averaging" are ink

## Every month since 2006 (Home, "How it works", added 29 Nov 2026, 3x funds added 6 Dec 2026)

Under the two charts of 2022, the ladder is run on both of the plan's funds
for as long as they have traded, beside the same money in the unleveraged
fund on the same index and the same ladder in the 3x fund on it. SSO and QLD
both began in June 2006. Two charts, one for each fund, each starting with
nothing and putting in US$250 on the first trading day of every month from
July 2006 to the month the page is opened in. Four lines on each:

- **sky blue**: SSO or QLD by the ladder, shares and reserve together, at each
  month's end
- **dashed orange**: the same dollars on the same days in SPY (beside SSO) or
  QQQ (beside QLD), with the same reserve beside them. Dashed as the
  unleveraged fund's line is on Progress
- **dark blue**: the same ladder and the same US$250 a month in UPRO (beside SSO)
  or TQQQ (beside QLD), on its own prices with its own reserve. Dark blue is the
  site's 3x colour. A comparison only
- **grey**: the money put in

The grey shading is the months SSO or QLD was worth less than had gone in,
and the red dot is the month it stood furthest under. The strip along the
foot is the rung each month's SSO or QLD buy was on. A dotted line marks the
3x fund's first month. A table and three paragraphs give the result. The
anchor is `#since-2006`.

- **UPRO and TQQQ start with the others, rebuilt before they existed** (6 Dec
  2026, the owner's call: "use the original graph but simulated for upro and
  tqqq so they all start at the same time since sso and qld inception").
  UPRO began on 25 June 2009 and TQQQ on 11 February 2010. Before those days
  each is rebuilt from SPY's or QQQ's adjusted closes the way `js/dca.js`
  rebuilds TQQQ for the Strategy page: three times each day's move, less
  0.95% a year for the fee, less twice (the federal funds rate + a spread) a
  year for what the swaps cost, a 252nd of the yearly cost each day. The
  federal funds rate is the same yearly average (4.97% in 2006, 5.02, 1.92,
  0.16, and 0.18 in 2010). The spread is 0.471% for TQQQ, Strategy's figure,
  and 0.530% for UPRO, fitted the same way: with it the same sum from 25 June
  2009 to the end of 2025 multiplies 102.0 times, as the real fund did, and
  its falls of 2011, 2018, 2020 and 2022 come out within two thirds of a
  point of the real ones (the widest is 2020: 76.2% rebuilt, 76.8% real).
  The rebuilt fund is scaled to meet the real one at its first close. The
  TQQQ months are the Strategy series: all 44 month-ends match `js/dca.js`
  to better than one part in a million. If the formula changes, change it in
  both files
- **What is typed in.** `REBUILT` in `js/since.js` holds, for each month
  from June 2006 to the month the fund began, the fund's last close and its
  highest close, as multiples of the real fund's close at the end of its
  first full month (July 2009 for UPRO, March 2010 for TQQQ): 37 months for
  UPRO and 45 for TQQQ, to seven significant figures. June 2006 is counted
  from the 21st, the day SSO and QLD began. The month the fund began is in
  there with its real days in it, so the page takes nothing from Yahoo
  before the first full month. They are multiples so that a share split
  changes nothing: the page multiplies them by Yahoo's close and adjusted
  close for that first full month. In the rebuilt days the high is the
  highest close, because the rebuild has no prices within a day. These
  months are history and need no upkeep
- **Yahoo's monthly history may begin at a fund's part month or at its
  first full month, and the block works with either.** With the part month,
  the first buy is in July 2006. Without it, the first buy is in August
  2006 and every figure is about half a percent lower. The paragraph above
  the charts takes its month from the prices
- **The dotted line** on each chart is the 3x fund's first month, as on the
  Strategy charts, and the key says the fund is rebuilt to the left of it.
  The read-out under a pointer adds "(rebuilt)" there
- **UPRO and TQQQ are a comparison.** They are not part of the plan and the
  page never says they are. Their result is in each caption and the third
  paragraph under the table. That paragraph says neither fund existed in
  2006 and that nobody lived through the rebuilt part, then gives how far
  under the money put in each went, the deepest fall of each leveraged
  fund's price from one month's end to a later one, and what 2022 did to
  each 3x holding. Keep all of that beside the result
- **Two versions made on 5 Dec 2026 were not kept.** One started UPRO's and
  TQQQ's lines the month after each fund began, with nothing rebuilt. The
  other started all six funds together in March 2010, the month after TQQQ
  began. Neither was uploaded. Do not go back to either unless asked
- **Each fund's own record high.** The ladder measures a fund's close
  against the highest price that fund had traded up to then. For UPRO and
  TQQQ the rebuilt months count, so their highs of 2007 stand as the record
  for years after the real funds began

- **Nothing else is typed in.** `js/since.js` holds no real prices and no
  results. It reads six monthly histories from Yahoo through
  `TTF_LIVE.series`: SSO's and QLD's, which Home already loads for the signal
  and the fund table, QQQ's and SPY's, and UPRO's and TQQQ's. `/api/price-spy`
  was added to `_redirects` and `SPY` to `ROUTES` in `js/live.js` for this
  block, and nothing else uses them. UPRO's and TQQQ's come through
  `/api/price-upro` and `/api/price`, which the site already had. Every figure
  on the page for this block is worked out in the reader's browser: the two
  captions, the table, the three paragraphs, and the month and the amount in
  the paragraph above the charts. There is nothing to update each month or
  each year. The right-hand end is Yahoo's latest price, so the last point
  moves with the market
- **If Yahoo does not answer** for SSO, QLD, SPY or QQQ, or sends one of
  them with a missing month, a month-end close more than half again above or
  below both its neighbours, or no adjusted prices, nothing is drawn and one
  line says so. That check is `monthsOf`, as it was before the 3x funds were
  added. Do not make it stricter
- **UPRO and TQQQ cannot take the charts down.** Each is checked on its own
  (`third` in `js/since.js`): its real months from the first full month to
  the charts' last, with the same three checks and a gap of 1.75 times for a
  bad print, because a 3x fund's real month-ends have come as close as 1.46
  (TQQQ, March 2020). If one cannot be used, its chart is drawn without the
  dark blue line and a line above the charts names the fund and says why in a few
  words. With neither, the key drops its entry for it. If drawing with the
  3x lines throws, the charts are drawn again without them
- **What went wrong on 6 Dec 2026.** The first version that day drew nothing
  unless all six histories passed, and it expected SSO and QLD to begin in
  June 2006 and UPRO and TQQQ in the month each began. On the live site the
  block came up empty. It had only been run on preview histories made from
  daily prices, which begin at each fund's part month, and the live site
  cannot be reached from where it was built. Histories that begin a month
  later give the same empty block. So the rebuilt months now run through the
  month each fund began, nothing depends on where a history begins, and the 3x
  funds are extras. There is no stored copy of the real prices to fall back
  on. That is the site's rule and it is deliberate. Do not add one
- **The rule is the engine's** (`TTF_ENGINE.tierFor`) and the US$250 is
  `CONTRIBUTION` in `js/config.js`. If either fund's contribution changes,
  the block follows. If the two differ, it draws nothing and says why,
  because the table is written for one amount
- **The same money, as on Progress.** SPY and QQQ have no ladder of their
  own. Each month they get the dollars the ladder spent on SSO or QLD, at
  their own close the same day, and the reserve is the same on both sides.
  So the gap between the sky blue line and the orange one is the fund and
  nothing else. The rung comes from SSO's or QLD's fall, never the index's
- **SPY, not VOO**, for the S&P 500. Progress compares SSO with VOO, but VOO
  only began in September 2010. The note under the block says so
- **Distributions are counted here.** Where the site prices a buy (Progress,
  the Journal, the charts of 2022) it uses the plain close and says
  distributions are left out. Over a few months that hardly matters. Over
  twenty years it does, and SPY and QQQ pay more than SSO and QLD, so leaving
  them out would flatter the leveraged side. The rebuilt months are made from
  the index fund's adjusted closes, so they count them too. Each buy grows by
  Yahoo's adjusted close (`total` in `TTF_LIVE.series`, which the fund table
  on Home already uses for its returns, as the two index charts use adjusted
  closes): a buy of $X is worth $X times the adjusted close now over the
  adjusted close then. The rung is still read off the plain close against the
  highest plain price traded. The note under the block and the table's caption
  both say distributions are put back in
- **Otherwise the arithmetic is the charts of 2022.** Each buy is sized and
  filled at the last close of the month before. Fractions of a share are
  allowed. Interest on the reserve, brokerage, currency and tax are left
  out, and the note says so. It also says the owner started in August 2026,
  so every month before that is a rule applied to past prices
- **Both charts share one log scale**, set from every line drawn, so a fall of
  a given size is the same height in either chart and at either end. On a
  plain scale the first fifteen years, the financial crisis included, would be
  a flat line along the bottom
- **What it showed when it was built.** On prices to the end of October 2026,
  244 buys and US$195,200 into each fund came to about 12 times the money in
  SSO against about 4.7 times for the same money in SPY, and about 34 times
  in QLD against about 8.3 times in QQQ. All four were furthest under at the
  end of February 2009: SSO about 70% below the money put in and SPY about
  41%, QLD about 64% and QQQ about 34%. SSO was under the money put in at 37
  of the 244 month-ends and SPY at 29, QLD at 25 and QQQ at 17. The 3x
  lines on the same prices (6 Dec 2026): about 23 times the money in UPRO
  and about 86 times in TQQQ. UPRO was furthest under the money put in at
  the end of February 2009, by about 86%, and TQQQ at the end of November
  2008, by about 82%. UPRO was under it at 42 month-ends, the last in
  December 2011, and TQQQ at 29, the last in August 2010. The deepest falls
  in price between month-ends were about 94% for UPRO against 81% for SSO,
  and about 93% for TQQQ against 81% for QLD, all to February 2009. In 2022
  the UPRO holding went from about US$2.3m to US$1.0m and the TQQQ holding
  from about US$10.6m to US$2.2m. UPRO's first buy near its high after the
  fall was in July 2014 and TQQQ's in August 2013. These numbers are a check
  from the day it was built, not the page's figures. The page's own are the
  ones to quote
- **The table is five rows and stays that way**: put in, worth now by the
  ladder, the same money in the unleveraged fund, and how far under the
  money put in each of the two went. The 3x funds are not in it. It first
  also counted the buys on each
  rung and the month-ends under the money put in. The owner had both rows
  taken out the same day (29 Nov 2026: "Keep that table simpler"). The
  month-end counts are not on the page at all now, and the rungs are still
  the strip along the foot of each chart
- **SSO and QLD are shown by the ladder only.** The block first had a table
  row and a closing paragraph for each fund bought with no ladder, the whole
  the monthly amount spent every month. The owner had them taken out the same day (29 Nov
  2026). Do not put them back. The comparison in this block is with SPY and
  QQQ, and with UPRO and TQQQ by the same ladder. The charts of 2022 above
  it still set plain monthly buying of QLD beside the ladder, and were left as
  they are
- **Checked by** working every figure out a second time, separately, from
  daily prices. All of them matched. The block was also loaded with one feed
  missing, to see the line that replaces the charts. For the 3x lines (6 Dec
  2026) the rebuilt months were worked out a second time by separate code
  and matched to the seventh figure, and every figure on the page was worked
  out again on histories of both shapes. The block was loaded with each feed
  missing, a month short, cut short at the front, with a wrong price, with a
  hole and without adjusted prices, and with the 3x drawing made to fail
- **Colours** as everywhere: sky blue is the fund, orange is what it is measured
  against, dark blue is 3x, and the rungs are the tier colours. The money put in
  is grey

## Tables (restyled 22 Nov 2026)

Every table on the site has one look. It is written out in each page's own
`<style>`, under a comment that starts "Tables.", so a change to one page's
block is a change to make on all five (Home, Strategy, My Story, Progress,
Journal).

- **Heading row**: pale (`--head`) with dark words in sentence case, 13.5px at
  weight 600 (12.5px on a phone), and a 3px `--line` rule under it.
  The old headings were 10px grey capitals with wide letter-spacing. Sentence
  case is also narrower, which is why the monthly log now fits a 1200px
  window and the smaller tables fit a phone
- **Rows**: white, on a panel with a 1px `--hair` border and 16px
  corners. The tables are `border-collapse:separate` with the four corner
  cells rounded, because a collapsed table ignores `border-radius`. The first
  column is `--ink`, and where it names a fund, a month or an index it
  is the display face at weight 600
- **Captions and small labels** are `--ink2` and `--muted`, both 4.5:1 or
  better on every ground on the site
- **Gains and losses** are `--gain` `#047857` / `--loss` `#E11D48`, at weight
  600 (31 Dec 2026, the owner: the red for a negative and the green for a
  positive are the same across the site). The heat maps keep the red, and a
  rise in them is sky blue since 2 Jan 2027. In
  the Journal, a table cell that is only a signed percentage ("+2.7%",
  "-3.3%") is given the colour by `tone()` in `js/journal-render.js`; a
  figure that is not a gain or a loss, such as an inflation rate, is written
  without a sign
- **The growth table on Home**: a year's gain is green and a loss red, as
  everywhere. The two money columns keep their fund's colour, `--k-navy-t` for
  QQQ and `--k-cyan-t` for TQQQ.
  2022 has a loss-coloured bar down its left edge, and the totals row is on
  cream, a tint that keeps the teal figures at 4.5:1 at the
  size a phone shows them
- **Tier pills on Progress**, in the two tables (`.sig`) and at the top of the
  page (`.tierpill`), take the four colours of Home's tier cards: cream
  with a `--line` ring, light orange, orange, near-black
- **On a phone** every table fits the page from 360px up, except the fund
  table on Home (eight columns) and the monthly log on Progress (fourteen),
  which slide sideways inside their own box. The fund table's caption is held
  to the width of the page so it can be read without sliding
- Checked in the site's own typefaces at 1200, 768, 390, 375, 360 and 320px

## The monthly routine

Five buys a month now, in five arrays in the same file. The
protocol is in `MONTHLY.md`. Short version: download the zip from GitHub,
upload it to the chat, get the two files back, commit.

## Still outstanding

- [ ] **Deploy the current build.** Drag the whole folder. Picking out single
      files has already broken things twice
- [ ] **Decide which day of the month the buy happens.** Still open. Without a
      `date:` in `js/data.js` the benchmark infers the buy day by matching the
      logged price against daily closes, and the inferred date moves around
- [ ] **Email is off the site entirely.** No address is published on any page;
      comments are the only contact route, and the privacy page's data-removal
      answer points there. If a mailbox on the domain is ever created at
      VentraIP, set SPF and DKIM at the same time or replies land in spam
- [ ] **Force HTTPS** in Netlify, then uncomment the HSTS line in `_headers`
- [ ] **Two-factor auth** on Netlify, VentraIP and GitHub
- [ ] **Domain transfer lock** at VentraIP for both domains
- [ ] Add trantofire.au as a site in the FastComments account
- [ ] Self-host the two Google Fonts to remove the last third-party request.
      The privacy page has a section saying they come from Google; take it out
      when this is done
- [ ] Email signup section is commented out in `index.html`. Needs a provider
- [x] The menu wraps onto a second line when it doesn't fit, with a smaller gap
      and letter-spacing up to 640px (1 Jan 2027, with the sixth link). Checked
      at 320, 360, 390, 412, 430 and 600px: nothing slides sideways

---

## Recent decisions worth not relitigating

- The **cash reserve is excluded** from the Progress profit chart. It is not
  the fund, and counting it measures the deployment schedule instead
- The **benchmark spends the same dollars**, not the same share count, and
  prices every fund on the day of the buy using daily closes. Each row shows
  that month's buy valued at today's price
- The **fund family table** computes itself from Yahoo
- **No sell rule is published** for the monthly funds
- **The charts' look (29 Nov 2026)**: a soft fill under the main line, a
  halo on the dot where a line ends, shaded bands as a wash with rounded
  corners, and a faint shadow under every chart card. It is done with
  `area()`, `mark()` and `band()` in `js/chartkit.js` and one `box-shadow` in
  each page's styles, so a new chart gets it the same way. The colours did
  not change
- The two **since-2006 charts are the live kind** (29 Nov 2026). They hold
  no prices and no results, and they show nothing when Yahoo does not answer.
  Do not type a history into `js/since.js` to make them always draw
- The since-2006 charts **count distributions** and compare with **SPY and
  QQQ on the same dollars** (29 Nov 2026). Twenty years of a leveraged fund
  beside a plain one is not a fair picture with distributions left out
- The since-2006 block **does not show SSO or QLD bought without the
  ladder** (29 Nov 2026, the owner's call)
- The since-2006 charts carry **UPRO and TQQQ in dark blue, rebuilt before each
  fund existed** (6 Dec 2026, the owner's call). The rebuilt months in
  `js/since.js` are the one typed series in that file. Keep the dotted line,
  the "(rebuilt)" in the read-out and the cautions in the third paragraph,
  and keep the rebuild's formula the same as `js/dca.js`. A problem with
  UPRO's or TQQQ's history may only ever cost a dark blue line, never the charts
- **The light orange look (31 Dec 2026, the owner's pick: "E", a soft orange
  from the horse's sun).** Before it that night: a deeper orange (`#FFCB85`),
  pale gold, and the coral look of 25 Dec.
  Every page has the same block at the top of its `<style>`: `--page`,
  `--cream`, `--head`, `--band`, `--title`, `--line`, `--btn`, `--btn-deep`,
  `--step1`, `--step2`, `--glint`, `--ink`, `--ink2`, `--muted`, `--hair`,
  `--wash`. Change one and change all seven pages. The words on the charts are
  in `js/chartkit.js` (`CK.K.ink`, `greyText`, `axis`), the two drawings on
  Strategy have their words' colours written in, and `og-image.png` has the
  horse on `--cream`.
  - **There is one red, `#E11D48`**: a heading's words (`--title`), the buttons
    (`--btn`) and a loss (`--loss`). The owner, the same night: "the red texts
    across the website should be that same red"
  - A page's title sits on a light orange band, edge to edge (`.hero`; on Home the
    band is `.masthead`, the horse and the name). The page is a warm white
  - **Keep `--band` and `--step2` light enough for the red.** The red heading is
    3.6:1 on the band and 3.1:1 on the Deep dip box, and 3:1 is the floor for
    big words. A deeper orange also hides the horse's sun
  - **Orange is never the colour of words on a light ground.** There the words
    are ink and the orange is a line under or beside them. A loss always has
    its minus sign, because a heading is the same red
  - A figure's card is white with `--line` along its top. The tier cards go
    cream, light orange, orange, near-black as the fall deepens
  - Links are ink on a `--line` line. The small rule over a section's name is
    a plain bar
  - Every word on every page was measured at 4.5:1 or better on its own ground
    (3:1 from 24px up). The charts' `--k-*` colours did not change
  - She turned down: a sky, yellow, teal and coral version ("too much"), a
    pale blue band, the coral, a dark red heading, pale gold, and the
    deeper orange
- **The site speaks for this portfolio only** (31 Dec 2026, the owner). It
  says what the portfolio holds and what it leaves out. It never says or
  hints what else is or isn't held, so no "I decided against", "I changed my
  mind" or "I don't buy". The reason something is left out is about this
  portfolio (it only buys and holds, tax, whipsaws), never about not wanting
  to watch a chart, trade or time a buy. TQQQ and UPRO are described as funds for a big crash
  that could be a great way to build wealth, with rules that aren't part of this
  portfolio. Strategy's "What I leave out" (those two and 9-Sig) came off on 2 Jan
  2027, and the SMA method on 1 Jan (the owner). Don't put them back. My Story's note under "How this site makes money" says the rest of the
  money isn't shown and can include other funds the site writes about
- **SSO and QLD are index funds** (31 Dec 2026, the owner: "this is an index
  fund. Make it clearer that its about leveraged of the same index funds").
  Never set them against "an index fund". The other kind is a "plain" index
  fund, SPY or QQQ, and the question is leverage on the same index
- Site copy must not use the word **"sleeve"**. It reads as AI jargon. Say
  "fund", "the two funds", "the Nasdaq side"
- **Chart colours (20 Nov 2026).** Every chart uses one set. They are CSS
  variables in the `:root` block of Home, Strategy, Progress and Journal, and
  the four blocks must stay the same. Each has a darker step for words
  (`--k-*-t`):
  - **Sky blue leads since 2 Jan 2027** (the owner: "change all the graph line
    to sky blue", then "where there are multi lines. have the sky blue but also have
    other colours for contrast, not all blue"). The blues are the pies'. Before
    that the fund was orange, what it was measured against a bright blue and 3x teal
  - **sky blue** `#54C1E8` (`--k-sky`): the fund itself, and any line that is by
    itself (the cards, what the rules bought, the return on money invested, the price
    and the drawdown on Progress, the five funds, QLD beside the house, the Nasdaq-100 on the leverage chart). The
    figures beside a line are ink, as sky blue is light for small words. The heading
    over a graph or a pie is sky blue too, weight 600 (2 Jan 2027, the owner: "Change
    all headings of graphs into sky blue"): `.ix-name`, `.dca-name`, Progress's
    `.chart h3` and My Story's `.hs-h.gh`. Section titles stay red
  - **orange** `#F2641A` (`--k-orange`, words `#C2410C`): whatever it is measured
    against (QQQ or SPY, the return on money in, the house, SSO and QLD alone,
    the S&P 500 on the leverage chart)
  - **dark blue** `#2B3975` (`--k-navy`): a third line (UPRO and TQQQ, the 3x marker
    on the leverage chart, SSO beside QLD and the house) and the record high.
    Never make it lighter for a shading: it turns purple. Use `#A9BBD4`.
    **No purple is used anywhere on the site** (Tran, 22 Nov 2026: "I don't like
    this purple or any other purple"), so do not bring one back for a new chart
  - **green** `#047857`, **amber** `#CD8200`, **orange** `#D75500`,
    **red** `#E11D48`: Baseline, Dip, Deep dip, Crash, on the price chart's
    markers and boundaries and the drawdown chart's bands
    (the green and red are `--gain` and `--loss`; the amber and orange moved a
    step on 31 Dec 2026 to stay as far from the new red as they were)
  - `--gain` and `--loss`: a Journal bar above and below zero, the low of a
    fall, and the value chart's callouts
  - **The heat maps** (Home, "Year by year"; My Story, the house): sky blue
    `--k-sky` for 20% or more, `#CFECF9` for 5% to 20% (green until 2 Jan 2027), grey `#F1F1EE` for under
    5% either way, `#FBC0CB` and `--loss` for the same two steps down. One
    rule and one key for both, `CK.heat` and `CK.heatKey` in `js/chartkit.js`
  - Chosen with a colour-blind simulation and a contrast check, not by eye:
    every mark but sky blue is 3:1 or better against the white card and every coloured
    word 4.5:1 or better. The tier cards and rungs keep the page's own
    cream, two oranges and near-black, and the pills on Progress take the tier cards' four
    colours (see Tables)
- **Charts are drawn at the width they are shown at** (20 Nov 2026). Each used
  to be drawn 880 wide and scaled down, and on a phone its labels came out at
  four or five pixels. `TTF_CHART.fit()` hands the painter the host's width,
  and under 560px the painter uses narrower gutters. The two drawings on
  Strategy are static, so each is on the page twice (`.fig-w` and `.fig-n`)
  and CSS shows the one that suits the width. Change both when either changes
- **No label sits on another label or under a line.** Right-hand labels go
  through `spread()`, words on the plot go on a `plate()`, and a callout with
  no free place is left off. Checked at eight widths from 320 to 1280 against
  logs of one month, two, a year and five years
- **One rule for every result figure**: `E.signedPct` / `E.signedUsd` /
  `E.signClass`. Gains show +, losses −, anything rounding to zero neither.
  Profits and interest are shown **to the cent**, and a total is built from
  its rounded parts, so "profit on shares + interest = profit" adds up as
  printed. Gain and loss colours are `--gain` / `--loss` everywhere; the
  tier colours mean tiers only
- **One name per measure**: "on money invested" (shares only, against what
  was spent on them) and "on money in" (cash and interest included, against
  every dollar contributed). Use exactly these words
- **A fall of exactly 20%, 40% or 60% is the deeper tier** (15 Nov 2026).
  `tierFor` rounds the drawdown to six decimal places first. SSO at $58.24
  against a high of $72.80 is exactly 20% down, but the subtraction leaves
  0.19999999999999993, which read as Baseline
- On Progress, the pill beside the live figures is **the tier at the live
  price**, marked "live", as on the home page. The log's rows keep each buy's
  own tier. In the same block, the chart's copy of the log is called `points`:
  named `live`, it replaced the price quote and the line read "from undefined"
- **October 2026 is dated 14 Oct** in `js/data.js`, the only day that month
  both logged prices traded. Undated, QLD's day was inferred as 1 Oct, before
  its 6 Oct record, and October read 5.9% below the high instead of 6.2%
- `/updates/2026-08/` was an unfinished template page. It now only sends
  readers to the Journal
- The site's wording follows the engine: **the tier is set on the fund's last
  close before the order**, and the capital gains change is described as law
  (Treasury Laws Amendment (Tax Reform No. 1) Act 2026, 26 June 2026). Since
  22 Nov 2026 that is on My Story only

---

## Working preferences

Read this part before writing anything.

**Prose must not sound like AI.** This has been the single most frequent
correction, dozens of times. Cut on sight:

- Performative honesty. "I'm publishing this so that if I break it you'll
  know", "there is no version of this where I quietly move the goalposts",
  "I'd rather say so than leave it out". Doing the thing is the proof;
  announcing it undoes it.
- Balanced epigrams and "isn't X, it's Y". "Not a bet, a strategy." "The
  reliable cost isn't drag, it's fees."
- Sentences that admire themselves. "The single most important word on this
  page is every." "It is worth more than any of the analysis above."
- Signposting. "The bigger point is", "two things worth knowing before",
  "read the first point again".
- Filler adverbs: genuinely, simply, truly, precisely, actually,
  deliberately, quietly, exactly.
- Asides about the writing or the drawing itself. "The drawing is mine; any
  clumsiness in it is mine too", "which is easier to draw than to do",
  "especially the annoying ones", "whether I like it or not".
- "The honest version", "put plainly", "one thing to be clear about". Say
  the thing.
- Short fragments for effect. "Painful, but bounded." "It cuts both ways,
  and hard." "It's a sales pitch."
- Headings that are epigrams. A heading says what the section is: "What
  these funds are", "The risks".

- Stiff wording. Write "I'm", "it's", "don't". Write "spend", not "deploy",
  and "record high", not "high-water mark".
- "X, not Y" and "X rather than Y" more than once in a while, "Two things",
  "That is what...", a tidy last line that sums up the paragraph, and a
  colon that sets up a reveal.

The whole site was read for these on 29 Nov 2026 (the owner: "Language less
AI", "Remove things like any clumsiness is mine") and again on 30 Dec 2026
("double check the website to make the language less AI"), when most of the
sentences on Home, Strategy, My Story, Progress and Privacy were rewritten
the way she would say them, and the most mechanical lines of the Journal's
five entries with them. No figure, date, source or rule changed. New copy
has to pass the same list.
- Em-dashes in prose. Currently zero across all seven pages. Keep it there.

**Say the plain thing and stop.** "TQQQ has consistently outperformed it
historically" beats adding "and that is what decided me". The reader draws
the conclusion.

**Push back when something is wrong.** Every good outcome this project has
came from disagreement, not compliance:

- The Collins table double-counted capital across rows and used the wrong
  benchmark. Caught by reading the source, not the summary.
- The "Australia has changed the rules" section was framed as a reason to
  hold leverage when its own first point argues the opposite. Now backdrop.
- "Risk you carry: none" for paying down a mortgage was wrong; a mortgage is
  borrowed money against one house.
- A dual-axis chart would have misled, because money in grows.

**Verify figures.** Read the actual source. Third-party summaries of these
funds contradict each other. Where a number can be computed, compute it.

**Check the arithmetic reconciles as displayed**, not just exactly. A reader
multiplying the rounded figures on screen should land where the table does:
the worked example's month four is 67% of $738, which is $494.

**Test the code, do not assume it.** Bugs found only by running it: a chart
function deleted by an over-wide replacement, benchmark labels drawn exactly
on top of their marker, a section that removed itself silently because a
null threw inside a promise.
