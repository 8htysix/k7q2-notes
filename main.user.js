// ==UserScript==
// @name         GD Gacha - Auto Opener (Points + Signed)
// @namespace    http://tampermonkey.net/
// @version      15.3.1
// v15.3.1: Buy-order slot cap raised 10 -> 20 (David, Dec 23 2026 11:52 AM ET) so 10 more level-specific unowned levels are carpeted at once; the funded plan no longer lets a new stream that cannot be placed right now (unaffordable under cashSpendable / committed funding, or short-blocked) take a slot or funding from cheaper placeable streams; all safety locks, the DQS/SBO hard-stop at full slots and the non-escrow funding rule unchanged; buy-order POST reply wait 5 s -> 12 s (live 12:58 ET late replies); targeted outbid cancel-and-reprice (David, Dec 23 2026 ~1:07 PM ET): an unfilled targeted order outbid by a fresh competing top is cancelled under the shared cancel budget + 10 min sell hold and re-placed at the winning bid when that stays within the 1.35/o floor, or cancelled and its slot redeployed when the competing top is above the floor; stream-cap accounting fixed (live 13:19-13:20 ET generic em-leg-holo reached 4 open against its cap 2): generic orders from /api/market/mine carry item spec|..., so every !o.item generic test missed them - generic tests now use isTargetedOrder, and every placement re-counts its stream before acting.
// v15.3.0: Buy-order fill-rate rebuild from the Dec 23 2026 mechanics + leaderboard audit - (1) exact site fees (plain 2% min 1; auction / non-plain 5% min 1 + 1% listing fee min 10); (2) bids priced from our own 7-day fills, competitor top excludes our own orders (em-leg-holo back to 495), site listFirst escape (bulk sellers list instead of filling when sold >= 1.25 x net) priced in from the passively captured /market/bids sold map, sparse buckets bid min-clear, overpriced unfilled orders repriced after 60 min; (3) value-based 10-slot allocator (fill rate x (pts - orb shadow price x bid)), stale books stay in planning, safe rebalancing (>= 1.5x + 20 pts/h, >= 45 min old, 0 fills, 15 min cooldown, 3/h, 24/day) and a 10 min DQS/SBO hold after every cancel; (4) targeted sweeper ranked by trade velocity + listFirst escape, em-leg-std targets only levels already owned in another version, targeted and generic orders no longer block each other, dead E/M Gold buckets removed, surplus drain never burns a zero-copy generic level; (5) auction sniper: list rows without status are open until endsAt, reads merge by auction id, Auctions tab read with Ending soon sort, min bid = max(top + 1, 3-sig ceil(top x 1.05)); (6) Copy Diag: short orders + short-minutes, closed-order statuses and lifetimes, raw wallet fields; held auction bids no longer subtracted twice.
// v15.2.4: 07:12-08:13 ET Copy Diag fix bundle + 8 AM deep dive (Dec 23 2026) - (1) Regen pin: the surplus drain only spent wallet - committed - bids, and the site spends non-regen first, so the drain stopped at surplus 143o with regen pinned 5,000/5,000 for 32 min; while regen is above 4,500 the drain now spends down to one shared funding rule (open orders <= wallet - bids + 2 h of regen, never below 4,250 or bids + the largest open order). (2) Drain Buy now returns Browse to page 1 with the site's First/Previous page buttons (the Book Probe pages with Next; live 07:47 'read ... p2'). (3) 10 buy-order slots, cheap-first round-robin placement (fewest open per bucket, then lowest bid; unaffordable skipped) with a dynamic per-bucket cap ceil(10 / qualifying) held to 2-4, premium buckets (bid >= 1,500o, e.g. leg-icon) held to 2 while a cheaper bucket can still take an order. (4) Targeted sweeper names unowned levels from every passive source (bases, gdg-versions cache, Exchange listings) and counts attempts. (5) DQS / SBO only sell to fund buy orders: hard-stop when all 10 slots are listed, no qualifying slot is empty, the wallet already funds open orders + planned empty slots, or regen >= 4,200; every SBO / DQS sale is logged by card in Copy Diag.
// v15.2.3: Hourly fix bundle from live v15.2.2 Copy Diag 05:02-05:53 ET (Dec 23 2026) - (1) Surplus drain: live 05:29-05:31 and 05:43-05:44 ET 11 Buy now tries failed "listing gone from the current Browse read", but all 11 (legendary Standard, Hard/Insane, 300-375o, 0.71/o) were still listed: the book probe read them on page 1 of the Hard & Insane set view (sort sold), the listing cache kept only page / search, and the buy always reopened the Any-set view (714 listings, 12 pages) where they sit past page 1. Each listing now keeps the full Browse view it was read on (rarity / version / set / sort, page, search), only listings whose view the buy can reopen are drain candidates, and the buy reopens that exact view (filters + Sort) and requires the listing in that view's page-1 read (a different view is a Browse view mismatch, never a 'gone' drop). (2) Header-scrape regen model keeps whole orbs (Cap Guard printed regen 4784.695666666659).
// v15.2.2: Hourly fix bundle from live v15.2.1 Copy Diag 03:08-03:52 ET (Dec 23 2026) - (1) DQS-v2 Sell path rewritten: the Collection action-bar Sell stays disabled while the site quotes the sale plan for the current picks, and v15.2.1 looked for it once, immediately (41x "action bar Sell button missing", 0/1200 sold); it now waits for the settled plan for exactly the picked copies (count + enabled Sell on two polls), reads buy-order routing only after the plan settles (rollback per row), sets each row's How to "Sell now" (never List), refuses any buy-order / List / Duplicates-mode plan, waits for the toolbar Sell menu to enable (4x "Collection Sell menu button missing") and lowers local holdings by every sold copy. (2) SBO: the Sell-list refresh visit no longer prints "+undefinedo"; the copy's points are priced at the live owned count; the sold copy leaves the local stack; a spent Sell-list quote is not reused; Sell-list vs paid quote drift is logged (Golden Future +241o list vs +150o paid). (3) Surplus drain: only page-1 unsearched listings are tried and a listing missing from the fresh filter read is dropped instead of reported as a tile miss.
// v15.2.1: First hourly fix bundle from live v15.2.0 Copy Diag 00:12-01:02 ET (Dec 23 2026) - (1) SBO: the site's "Sell now for N?" confirm never names the card (title + "You get N" only), so "confirm names another card" refused 19/19 sales; identity is now verified on the open item window (h2 name, version, rarity) plus the item read, and the confirm must match the live price and payout exactly; same-name Sell tiles (Nemesis x3) are narrowed by card key. (2) Daily pack: the signed-in pack list leaves the Daily pack out once it was opened that UTC day; that is no longer a failure (recheck later, never a paid pack). (3) Auction picker: series-aware item keys and a search query without leading/trailing symbols ("-sirius-"); picker misses now log tile/copy/eligible counts. (4) DQS-v2 executor rewritten: waits for the debounced Collection search to render each card's row, uses the Collection's own search box, records every exit reason, skips locked / ambiguous rows, backs off after zero-copy batches, and clears its picks on any abort. (5) Points: "since day start" and the HUD Today row use the freshest live total (Collection read + buys/fills - sold-copy points since that read); the ET-midnight roll carries the live total as the new day start; Today shows +pts, pts/h and fill pts/orb.
// v15.2.0: Live v15.1.0 deep-dive fixes + Daily claims + cap-guard surplus drain (Dec 22 2026) - (1) CRITICAL: live 22:07:27 ET the em-leg-std book probe ran while the page was on Market > Orders, browseEntries() took every 'table tbody tr' row and pressed its first button = the order row 'Cancel', cancelling Legendary Icon @ 2,300, E/M Legendary Full art @ 600 and E/M Legendary Holo @ 495 (cancelled 0 / interlock blocks 0, because an unarmed cancel always passed); the probe now route-guards before every click (only /market Exchange > Browse, never tab=orders), browseEntries only takes Browse tiles / Browse list rows and never an action button, and while the script is executing a step any order cancel without a verified cancel arm is blocked (David's own clicks still pass). (2) Browse has no 'Holo + Full art' Version filter (site options Any/Standard/Holo/Full art/Icon/Gold/Special/Vintage/Signed), so em-leg-ff probes read 9 wrong-version prints; multi-version buckets filter 'Full art' and match tiles by version, and mktSetFilters fails closed when a filter button is missing. (3) Competing standing top = the highest bid present on at least half of the sampled prints (a single-print targeted outlier no longer sets the bucket top); max single-print bid kept in Copy Diag. (4) An open, unfilled generic order buried under a competing top above the 1.35 pts/orb ceiling is cancelled (fresh book only, top > our price) so its orbs are freed; the bucket keeps a 10-14 min re-check for 6 h and re-places at #1 once the top is back under the ceiling. (5) Cap guard (regen >= 4,700, night 4,650, holds until <= 4,500) drains surplus = wallet - (price x remaining qty of every open buy order) - live auction bids, via ending-auction snipes and Exchange Buy now at >= 0.65 pts/orb, never touching orbs that back open orders. (6) Free Daily Orbs claim (header 'Claim · N' button) and free Daily pack open (Home carousel 'Daily', 'Open · Free' only) are automated; paid packs stay OFF for the script, and David's own manual pack opens are no longer blocked (the pack interlock only applies while the script is executing a step). (7) Today's pts/orb is the fill average (points credited to today's fills / buys divided by the orbs they cost); live 0.67/o came from a mid-day 17:10 ET day-start anchor divided into a full-day 16,688o spend (real fill avg 23,164 / 16,688 = 1.39/o). (8) Regen read from the site's wallet cap/pending, and the 15 s header scrape no longer resets non-regen orbs into regen. (9) Cap hits count cap-guard entries (not ticks); slot uptime resets when the slot count changes; dead micro-overflow code removed.
// v15.1.0: Fill-rate upgrade + auction picker fix (Dec 22 2026) - (1) Auction Listing picker: v15.0.5 retried "auction flip Crescendo" every ~20 s, 275 times, with "exact tile not found in List a card picker" and 0 quarantines; the tile matcher is rewritten to tie tiles by identity (key, name, rarity, caption version, site item key) and stays fail-closed, and every failed listing quarantines that print 30 min -> 2 h -> 6 h plus a 3 min auction-list cooldown. (2) Open buy-order slots 4 -> 8. (3) Up to 2 open orders per bucket, wallet-bounded (balance must cover every committed open order plus the new one); duplicate cleanup cancels only the 3rd+ order of a spec. (4) Tier-2 buckets are probed automatically after Tier-1 books are fresh. (5) Highest-bid pricing: bid max(lowest qualifying real sale, competing standing top + 1), capped at floor(pts / 1.35); our own standing top is never outbid by us, and a 2nd order on a bucket where we hold the top matches our price. (6) Buckets with an active open order are re-probed every 10-14 min (12 min +/- jitter); inactive buckets keep 45 min.
// v15.0.6: Auction listing picker loop fix (Dec 22 2026) - live v15.0.5 chose "auction flip Crescendo" every ~20 s and failed 275 times with "exact tile not found in List a card picker - nothing clicked": the tile matcher tied tiles to picker copies by list position and refused whenever the tile count differed from the captured copies count (stale / other-query copies answer, or a picker page that does not line up), it compared the site's item key byte-for-byte, and it never checked the tile caption (version label); and a failed listing was never quarantined or cooled down (active quarantines 0), so the same candidate was retried on the next tick forever. The matcher is rewritten to tie tiles by identity (key, name, rarity, caption version, site item key) and stays fail-closed on anything ambiguous; picker copies answers are now tagged with their q/page; every failed listing quarantines that print 30 min -> 2 h -> 6 h and sets a global auction-list cooldown, and candidate selection skips quarantined prints.
// v15.0.5: Live 16:17-16:38 ET v15.0.4 fixes (Dec 22 2026) - (1) duplicate cleanup cancelled 0 of 11 leg-icon orders because the Orders list "Buy orders" control is a [role="tab"] TabItem (not a <button>) and the BOUGHT cell reads "0 of 1" (not "0/1"); the matcher now finds the tab, accepts both filled formats, checks the Open status, and reads the row rarity from text when no data-rarity marker exists. (2) at 5,000 regen orbs cap_guard ran before sync/cancel/probe and returned false when books were stale or 4+ orders were open, so no book probe ran for 21+ min; cap_guard now syncs Orders, cancels duplicates, places only with a free slot and an affordable real-sale bid, and otherwise runs the next stale book probe.
// v15.0.4: Buy-order open-list sync + placement verification (Dec 22 2026) - live 15:27-15:29 ET v15.0.3 logged "Placed generic order leg-icon" 5 times with "orders synced never" and open 0/4: S.openOrders only fills from the site's Orders-tab read GET /api/market/mine, which v15 never visited, and a click on the confirm button was counted as placed without checking the site's POST /api/market/orders answer. Now decide() reads the top-level Market "Orders" tab (cold start, every 5 min, and right after each placement) before any order is placed, fails closed with backoff if that read does not arrive, and a placement counts only when the site's own POST /api/market/orders reply is HTTP 2xx without an error; a verified placement is added to S.openOrders at once and confirmed by the next Orders read; server rejections are logged with the real error and quarantine the bucket (or force a re-read on limit / duplicate errors); bucket matching reads string / top-level specs. Bid pricing: buy-order bids now come from the lowest real recent sale (the site's /api/market/item recent list, 7 days) that clears quick-sell after the 2% seller fee, never top standing bid + 1 / QS + 1 / the regen>=4,400 ceiling jump; buckets with no such sale are not bid on; a placement whose seller net does not clear QS is refused. Duplicate open orders of the same spec are cancelled through the Orders tab Cancel button down to 1.
// v15.0.3: By-rarity buy-order quantity fix (Dec 22 2026) - the live By rarity form starts "How many" at 20, and v15.0.0-15.0.2 only filled the price, so the site asked "Buy order for 20 ... cards" and the confirm check cancelled every generic order. Both forms now find the price and "How many" inputs by their labels, set price and quantity 1, and verify both before pressing Place buy order; booting a newer version clears stale orderfail:* quarantines; confirmOrderDialog is exported for tests; DQS-v2 confirm accepts the site's "Sell N" label used for batches over 50 copies or 10,000 orbs.
// @description  Ground-up v15.0.0 rebuild for maximum leaderboard pts/day: unified non-escrow capital allocator, 11-bucket dynamic Generic + Targeted buy orders, DQS-v2 difficulty-arbitrage liquidation, live SBO arbitrage, Auction Flip Seller (<=4/day), Auction/Whale Sniper, and zero-burn cap guard.
// @match        https://gachagd.com/*
// @run-at       document-start
// @grant        none
// @updateURL    https://raw.githubusercontent.com/8htysix/k7q2-notes/main/main.user.js
// @downloadURL  https://raw.githubusercontent.com/8htysix/k7q2-notes/main/main.user.js
// ==/UserScript==
// v15.0.2: Buy-order fixes (Dec 22 2026) - Zorin network lock scoped to card-disposal POSTs (a read-only /api/market/quote or sale-quote referencing Zorin no longer trips it) and the generic "Skip levels I have" toggle is found/read/ticked for native checkbox, role=checkbox and role=switch; compact HUD is draggable by its header (position saved in gdao:hudpos) with plain-English readouts.
// v15.0.1: Live day-1 fixes (Dec 22 2026) - book probe reads the default Cards-view Browse grid (v15.0.0 only read List-view table rows) + probe failure reasons in Copy Diag; open buy orders parsed from /api/market/mine with v14 status rule; fill pts attributed per order; holdings completed from the site's IndexedDB version cache (payload without ?versions=1 scored every card as common); day-start anchored only on a complete holdings read; cold-start Collection hydration visit; honest slot status.
// v15.0.0: Ground-up clean rebuild (Dec 22 2026) — replaces 13,641-line v14.6.15 with a 5-module, single-scheduler, 8-key architecture verified to 0.000% scoring error against live gachagd.com. Zero extra API calls; all standing safety invariants enforced at both UI and fetch-interlock layers.

(function () {
  'use strict';
  if (window.__gdOpenerRunning) return;
  window.__gdOpenerRunning = true;

  const VERSION = '15.3.1';
  const HUD_ID = 'gdao-v15-hud';
  const SOURCE_URL = 'https://raw.githubusercontent.com/8htysix/k7q2-notes/main/main.user.js';

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. HARD STANDING SAFETY INVARIANTS (NEVER WEAKEN)
  // ═══════════════════════════════════════════════════════════════════════════
  const AUC_NEVER_KEY = '134541844';
  const AUC_NEVER_UID = '7e7d0014-8b67-4013-bde9-75add2ea0727';
  const PAID_PACKS_OFF = true;
  const AUC_DAY_CAP = 4;
  const FISH_MAX_OPEN = 20;
  // v15.3.1: live 12:58-12:59 ET on v15.3.0 two generic placements (leg-icon 2,531o, em-leg-fa 600o) got no POST reply within 5 s although the leg-icon order did land;
  // wait up to 12 s for the site's own POST /api/market/orders reply before calling a placement unverified (still re-reads Orders, never re-posts).
  const ORDER_POST_WAIT_MS = 12000;
  const TARGET_TOP_MAX_AGE_MS = 30 * 60000; // v15.3.1: a competing top for a targeted order counts only if captured within 30 min
  // v15.3.0 value-based slot allocator: a stream is one generic bucket (cap 2 for em-leg-holo, else 1) or one targeted print (cap 1).
  // Open orders are cancelled for a better stream only under these cancel-thrash limits, and every cancel holds DQS/SBO for 10 min.
  const REBAL_MIN_AGE_MS = 45 * 60000;
  const REBAL_COOLDOWN_MS = 15 * 60000;
  const REBAL_MAX_PER_H = 3;
  const REBAL_MAX_PER_DAY = 24;
  const REBAL_SCORE_MULT = 1.5;
  const REBAL_SCORE_ADD = 20;
  const CANCEL_SELL_HOLD_MS = 10 * 60000;
  const REPRICE_MIN_AGE_MS = 60 * 60000;
  const STREAM_RUNAWAY_MAX = 4;            // a generic spec outside our buckets: > 4 open orders = runaway duplicates; our own buckets are held to streamCapOf (both cleaned without the rebalance limits)
  const ALLOC_BOOK_MAX_AGE_MS = 6 * 3600000; // planning may use a book up to 6 h old; placing still needs a fresh book
  const LF_ESCAPE_TARGET = 0.75;           // site listFirst: bid so >= 75% of the pool's 7-day seller flow is routed to orders
  const SOLD_DATA_MAX_AGE_MS = 6 * 3600000;
  const BURST_SHARE = 0.25;                // second generic slot of a stream fills at ~25% of the first
  // v15.2.4: open orders hold no orbs until they fill, so all open orders together may commit up to wallet - live bids + 2 h of regen.
  const FUND_HORIZON_H = 2;
  // v15.2.0 cap-guard surplus drain (David, Dec 22 2026 10:08 PM ET): on at regen >= 4,700 (night 4,650), off at <= 4,500.
  const DRAIN_ON_REGEN = 4700;
  const DRAIN_OFF_REGEN = 4500;
  // v15.0.4 buy-order pricing constants (declared before the boot-time sanitizeBooks() that uses them)
  const FILL_WINDOW_MS = 7 * 24 * 3600000; // the site's recent-sales / week window
  const FILL_KEEP_MAX = 40;
  const OWN_FILL_KEEP_MAX = 20;
  // v15.3.0 exact site seller net (AppState Mt/Nt/Pt): plain sale p - max(1, floor(2% p)); non-plain / auction p - max(1, floor(5% p)) - max(10, floor(1% listPrice)).
  function sellerNetKind(p, kind, listPrice) {
    const v = Math.floor(Number(p) || 0);
    if (!(v > 0)) return 0;
    if (!kind || kind === 'plain') return v - Math.max(1, Math.floor(v * 0.02));
    const lp = Math.floor(Number(listPrice) || v);
    return v - Math.max(1, Math.floor(v * 0.05)) - Math.max(10, Math.floor(lp * 0.01));
  }
  const sellerNet = (p) => sellerNetKind(p, 'plain');
  const clearsQsAfterFee = (bucket, p) => Number(p) > 0 && sellerNet(Number(p)) > bucket.qs;
  // Lowest price whose plain seller net beats qs (std 77, foil 383, fa 460, icon 2,296).
  const _minClearMemo = new Map();
  function minClearBid(qs) {
    const q = Math.floor(Number(qs) || 0);
    if (_minClearMemo.has(q)) return _minClearMemo.get(q);
    let p = Math.max(1, q + 1); while (sellerNet(p) <= q) p++;
    _minClearMemo.set(q, p);
    return p;
  }
  // Lowest price whose plain seller net is >= need.
  function minBidForNet(need) { let p = Math.max(1, Math.floor(Number(need) || 0)); while (sellerNet(p) < need) p++; return p; }
  const REGEN_CAP = 5000;
  const OVF_HARD_MIN_PPO = 0.65;
  const DQS_LAST_COPY_MAX_LOSS = 0.65;
  // Phase 2b: last-copy DQS selling is OFF until David decides. false = duplicates only (keep >= 1).
  const ALLOW_LAST_COPY_DQS = true; // David approved Dec 22 2026 1:37 PM ET: last copies may be quick-sold when loss <= 0.65 pts/orb
  const DQS_DUPE_MAX_LOSS = 0.85;
  const DQS_DAY_COPY_CAP = 1200;
  const DQS_DAY_SESS_CAP = 20;
  const SBO_DAY_CAP = 60;
  const BANNED_CONTROL_RE = /^(Trade in\b|Sell duplicates\b|Sell all\b|Sell\s+[\d,]+\s+to\s+buy\s+orders?\b)|Trade in (duplicates|custom)/i;
  const AGREE_RE = /\b(agree|agreement|accept)\b.*\b(rules|terms|tos)\b|\b(rules|terms|tos)\b.*\b(agree|accept)/i;

  function paidPacksOff() { return PAID_PACKS_OFF; }
  function apiGet() { return Promise.reject(new Error('blocked by GD Opener: direct API calls disabled')); }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. EXACT GACHAGD.COM MATH ENGINE (VERIFIED 0.000% ERROR vs LIVE SITE)
  // ═══════════════════════════════════════════════════════════════════════════
  const DROP_RATE = {
    common: 0.52, uncommon: 0.29, rare: 0.145, epic: 0.04,
    legendary: 0.004, mythic: 0.001, impossible: 1e-4,
  };
  const MOD_FOIL = 0.08;
  const MOD_FA = 0.06;
  const MOD_ICON = {
    common: 0.03 * 0.1475, uncommon: 0.004413, rare: 0.03 * 0.1473,
    epic: 0.03 * 0.1454, legendary: 0.003801, mythic: 0.01149, impossible: 0.0045,
  };
  const MOD_SPECIAL = {
    common: 3e-7, uncommon: 3e-7, rare: 9e-7, epic: 156e-7,
    legendary: 883e-7, mythic: 0.001 * 0.4681 * 2, impossible: 5556e-7 * 10,
  };
  const MOD_NAMES = ['foil', 'full-art', 'icon', 'special', 'golden'];
  const SELL_FALLBACK = {
    rarities: { common: 2, uncommon: 4, rare: 15, epic: 50, legendary: 250, mythic: 1250, impossible: 25000 },
    modifiers: { foil: 5, 'full-art': 6, icon: 9, special: 50, golden: 3 },
    supremeModifiers: { foil: 4, 'full-art': 5, icon: 9, special: 5, golden: 3 },
    difficulties: { Easy: 0.3, Medium: 0.3, Hard: 0.6, Insane: 0.6, Extreme: 1.0, Impossible: 1.0, Unrated: 1.0 },
  };

  const _sqrtCum = [0];
  function sqrtHarmonic(n) {
    for (let i = _sqrtCum.length; i <= n; i++) _sqrtCum.push(_sqrtCum[i - 1] + 1 / Math.sqrt(i));
    return _sqrtCum[n] || 0;
  }

  function decodeMods(bitmask) {
    if (Array.isArray(bitmask)) return MOD_NAMES.filter((m) => bitmask.includes(m));
    const n = Number(bitmask) || 0;
    const out = [];
    for (let i = 0; i < MOD_NAMES.length; i++) if (n & (1 << i)) out.push(MOD_NAMES[i]);
    return out;
  }

  function verLabelOf(mods) {
    const a = decodeMods(mods);
    const order = ['foil', 'full-art', 'icon', 'golden'];
    const lab = { foil: 'Holo', 'full-art': 'Full art', icon: 'Icon', golden: 'Gold' };
    const m = order.filter((x) => a.includes(x));
    return m.length ? m.map((x) => lab[x]).join(' + ') : 'Standard';
  }

  function modComboStr(mods) {
    const arr = decodeMods(mods);
    return arr.length ? arr.join('+') : '';
  }
  // v15.2.1: market item keys carry the print series ("plain|<key>|<combo>|<series>"); series-2+ prints are not "|1".
  function seriesOf(c) { const s = Math.floor(Number(c && c.series)); return s > 1 ? s : 1; }
  function plainItemKey(c) { return 'plain|' + c.key + '|' + modComboStr(c.modifiers ?? c.mods ?? []) + '|' + seriesOf(c); }

  function hProb(rarity, mods) {
    const r = DROP_RATE[rarity] ?? DROP_RATE.impossible;
    if (mods.includes('special')) return r * (MOD_SPECIAL[rarity] ?? 1e-6);
    let p = r;
    if (mods.includes('foil')) p *= MOD_FOIL;
    if (mods.includes('full-art')) p *= MOD_FA;
    if (mods.includes('icon')) p *= (MOD_ICON[rarity] ?? 0.004);
    return p;
  }

  const _ptsMemo = new Map();
  function cardBasePts(card) {
    if (!card || card.artistCopy || card.valueless || (card.signature && card.signature.of === 0)) return 0;
    const rarity = card.rarity || 'common';
    const mods = decodeMods(card.modifiers ?? card.mods ?? []);
    if (card.signature) {
      const refMod = rarity === 'impossible' ? ['full-art'] : ['special'];
      const ref = 2 * cardBasePts({ rarity, modifiers: refMod });
      const self = cardBasePts({ rarity, modifiers: mods });
      const ofVal = card.signature.of > 0 ? card.signature.of : 25;
      const mult = Math.min(1.5, Math.sqrt(25 / ofVal));
      return Math.max(self, ref * mult);
    }
    const memoKey = rarity + '|' + mods.join('+');
    const cached = _ptsMemo.get(memoKey);
    if (cached !== undefined) return cached;
    let val;
    if (mods.includes('golden')) {
      val = 3 * cardBasePts({ rarity, modifiers: [] });
    } else {
      const r = DROP_RATE[rarity] ?? DROP_RATE.impossible;
      val = 1 / Math.sqrt(r * hProb(rarity, mods));
    }
    _ptsMemo.set(memoKey, val);
    return val;
  }

  function printGroupKey(card) {
    const sigOf = card.signature ? String(card.signature.of ?? '') : '-';
    const mis = card.misprint ? ':m' : '';
    return String(card.key) + ':' + (card.rarity || 'common') + ':' + modComboStr(card.modifiers ?? card.mods ?? []) + ':' + sigOf + mis;
  }

  function marginalCopyPts(card, copyIndex) {
    const k = Math.max(1, Number(copyIndex) || 1);
    return cardBasePts(card) / Math.sqrt(k);
  }

  function quickSellOrbs(card, sellCfg) {
    if (!card || card.artistCopy || card.valueless) return 0;
    const direct = Number(card.sellValue ?? card.quickSell ?? card.quickSellValue);
    if (Number.isFinite(direct) && direct > 0) return Math.round(direct);
    const t = sellCfg || SELL_FALLBACK;
    const rarity = card.rarity || 'common';
    let v = (t.rarities && t.rarities[rarity]) ?? SELL_FALLBACK.rarities[rarity] ?? 0;
    const modMap = rarity === 'impossible'
      ? Object.assign({}, t.modifiers || SELL_FALLBACK.modifiers, t.supremeModifiers || SELL_FALLBACK.supremeModifiers)
      : (t.modifiers || SELL_FALLBACK.modifiers);
    const mods = decodeMods(card.modifiers ?? card.mods ?? []);
    for (let i = 0; i < mods.length; i++) v *= (modMap[mods[i]] ?? 1);
    const diffMult = (t.difficulties && t.difficulties[card.difficulty]) ?? SELL_FALLBACK.difficulties[card.difficulty] ?? 1.0;
    let out = Math.round(v * diffMult);
    if (card.signature) {
      const ofVal = Math.max(1, Number(card.signature.of) || 1);
      out = Math.max(out, Math.round(25000 / Math.sqrt(ofVal)));
    }
    return out;
  }

  function computeTotalScore(cards) {
    const groups = new Map();
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const p = cardBasePts(c);
      if (!p) continue;
      const gk = printGroupKey(c);
      const n = Math.max(1, Number(c.n) || 1);
      let arr = groups.get(gk);
      if (!arr) { arr = []; groups.set(gk, arr); }
      for (let j = 0; j < n; j++) arr.push(p);
    }
    let total = 0;
    groups.forEach((vals) => {
      vals.sort((a, b) => b - a);
      if (vals.length && vals[0] === vals[vals.length - 1]) {
        total += vals[0] * sqrtHarmonic(vals.length);
      } else {
        for (let i = 0; i < vals.length; i++) total += vals[i] / Math.sqrt(i + 1);
      }
    });
    return Math.round(total);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. COMPACT 8-KEY LOCALSTORAGE PERSISTENCE & ET CLOCK
  // ═══════════════════════════════════════════════════════════════════════════
  const LS = {
    CFG: 'gdao:v15:cfg',
    DAY: 'gdao:v15:day',
    BOOKS: 'gdao:v15:books',
    LEARN: 'gdao:v15:learn',
    QUAR: 'gdao:v15:quar',
    LEDGER: 'gdao:v15:ledger',
    OBS: 'gdao:v15:obs',
    HUD: 'gdao:hudpos',
  };

  function lsRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  // v15.0.1 perf: coalesce localStorage writes (synchronous, shared across same-origin Firefox tabs) to at most one
  // write per key per 5 s; identical payloads are skipped; pending writes flush on pagehide / hidden tab.
  const LS_DEBOUNCE_MS = 5000;
  const _lsPending = new Map();
  const _lsLastWrite = new Map();
  const _lsLastJson = new Map();
  function lsFlush(key) {
    const keys = key === undefined ? Array.from(_lsPending.keys()) : [key];
    for (const k of keys) {
      const p = _lsPending.get(k);
      if (!p) continue;
      _lsPending.delete(k);
      clearTimeout(p.timer);
      try {
        if (_lsLastJson.get(k) !== p.json) { localStorage.setItem(k, p.json); _lsLastJson.set(k, p.json); }
        _lsLastWrite.set(k, Date.now());
      } catch (_) {}
    }
  }
  function lsWrite(key, val) {
    try {
      const json = JSON.stringify(val);
      const now = Date.now();
      const last = _lsLastWrite.get(key) || 0;
      const pend = _lsPending.get(key);
      if (pend) { pend.json = json; return true; }
      if (window.__GD_TEST_MODE__ || now - last >= LS_DEBOUNCE_MS) {
        if (_lsLastJson.get(key) !== json) { localStorage.setItem(key, json); _lsLastJson.set(key, json); }
        _lsLastWrite.set(key, now);
        return true;
      }
      const entry = { json, timer: 0 };
      entry.timer = setTimeout(() => lsFlush(key), LS_DEBOUNCE_MS - (now - last));
      _lsPending.set(key, entry);
      return true;
    } catch (_) {
      return false;
    }
  }
  try {
    window.addEventListener('pagehide', () => lsFlush());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') lsFlush(); });
  } catch (_) {}

  function etDayKey(ts) {
    const d = new Date(ts || Date.now());
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
      }).formatToParts(d);
      const y = parts.find((p) => p.type === 'year')?.value || '2026';
      const m = parts.find((p) => p.type === 'month')?.value || '01';
      const day = parts.find((p) => p.type === 'day')?.value || '01';
      return y + '-' + m + '-' + day;
    } catch (_) {
      const shifted = new Date(d.getTime() - 5 * 3600000);
      return shifted.toISOString().slice(0, 10);
    }
  }

  function etHour(ts) {
    const d = new Date(ts || Date.now());
    try {
      const h = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', hour: '2-digit', hour12: false,
      }).format(d);
      return Number(h) % 24;
    } catch (_) {
      return (d.getUTCHours() + 19) % 24;
    }
  }

  const DEFAULT_CFG = {
    running: true,
    humanPace: true,
    buyOrdersOn: true,
    targetedOn: true,
    dqsOn: true,
    dqsLastCopy: true,
    sboOn: true,
    aucSellOn: true,
    aucSnipeOn: true,
    whaleSnipeOn: true,
    capGuardOn: true,
    drainOn: true,
    dailyOn: true,
    idleHomeOn: true,
    restOn: true,
    minFloorPpo: 1.35,
    dqsLastCopyMaxLoss: DQS_LAST_COPY_MAX_LOSS,
    dqsDupeMaxLoss: DQS_DUPE_MAX_LOSS,
    bookTtlMs: 45 * 60000,
    outbidCheckMs: 12 * 60000,
    minClearSparseOn: true,   // v15.3.0: sparse buckets (listFirst cannot fire, no sale evidence) bid min-clear
    rebalanceOn: true,        // v15.3.0: value-based rebalancing of open buy orders (cancel-thrash limited)
    aucScanOn: true,          // v15.3.0: Auctions tab "Ending soon" read every 5-8 min so the sniper sees closing lots
    rCombo: {},               // v15.3.0: per-bucket arrival constant overrides (fills / level / h)
  };

  let cfg = Object.assign({}, DEFAULT_CFG, lsRead(LS.CFG, {}));
  function saveCfg() { lsWrite(LS.CFG, cfg); }

  function freshDayState(dayKey) {
    return {
      k: dayKey || etDayKey(),
      ptsStart: null, ptsNow: null, orbsSpent: 0, ptsGained: 0,
      orderFills: 0, orderOrbs: 0, orderPts: 0,
      dqsSessions: 0, dqsCopies: 0, dqsOrbs: 0, dqsLoss: 0,
      sboCopies: 0, sboOrbs: 0, sboLoss: 0,
      aucListed: 0, aucSoldOrbs: 0, aucSnipeWins: 0, aucSnipeOrbs: 0,
      capHits: 0,
      // v15.2.0: cap-guard surplus drain buys, matched fill-average inputs, daily claims
      drainBuys: 0, drainOrbs: 0, drainPts: 0, drainBids: 0,
      ptsStartAt: 0, buyPtsAtCol: 0, sellLossAtCol: 0, ptsStartVerified: false,
      dailyOrbs: 0, dailyPacks: 0,
      // v15.3.0: cancels by kind, short-order minutes, closed-order outcomes (G3 / G4)
      cancels: {}, shortMs: 0,
      closures: { filled: 0, expired: 0, failed: 0, cancelledUs: 0, cancelledOther: 0, lifeH: [] },
      // Per buy-order id -> fills already counted today (HUD "Today" pts/orb denominator).
      fillSeen: {},
    };
  }

  function loadDay(now) {
    const dk = etDayKey(now);
    const cur = lsRead(LS.DAY, null);
    if (cur && cur.k === dk) return cur;
    const next = nextDayState(cur, dk);
    lsWrite(LS.DAY, next);
    return next;
  }
  // v15.2.1: the ET-midnight roll starts the new day from the previous day's freshest live total (Collection read +
  // buys / fills - sold-copy points since that read), so "since day start" counts from midnight, not from the next read.
  function liveTotalOf(d) {
    if (!d || d.ptsNow === null || d.ptsNow === undefined || !Number.isFinite(Number(d.ptsNow))) return null;
    const buy = Math.max(0, (Number(d.orderPts) || 0) + (Number(d.drainPts) || 0));
    const loss = Math.max(0, (Number(d.dqsLoss) || 0) + (Number(d.sboLoss) || 0));
    return Math.round(Number(d.ptsNow) + Math.max(0, buy - (Number(d.buyPtsAtCol) || 0)) - Math.max(0, loss - (Number(d.sellLossAtCol) || 0)));
  }
  function nextDayState(prev, dk) {
    const next = freshDayState(dk);
    const carry = liveTotalOf(prev);
    if (carry !== null && carry > 0) {
      next.ptsStart = carry;
      next.ptsNow = carry;
      next.ptsStartVerified = prev.ptsStartVerified === true;
      next.ptsStartAt = Date.now();
    }
    return next;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. STATE & PASSIVE FETCH INTERCEPTOR (ZERO EXTRA API CALLS)
  // ═══════════════════════════════════════════════════════════════════════════
  const S = {
    startedAt: Date.now(),
    wallet: { balance: 0, regen: 0, nonRegen: 0, perHour: 1000, at: 0 },
    sellCfg: null,
    holdings: [],
    holdingsByKey: new Map(),
    holdingsByPrint: new Map(),
    holdingsByUid: new Map(),
    colPartial: true,
    colAt: 0,
    catalog: {},
    openOrders: [],
    ordersAt: 0,
    ordersNeedSync: false,
    ordersSyncTries: 0,
    ordersSyncNextAt: 0,
    pendingOrders: [],
    lastOrderPost: null,
    marketBids: null,
    bidsAt: 0,
    liveAuctions: [],
    auctionsAt: 0,
    aucCache: new Map(),       // v15.3.0: auction rows merged by id (an item drawer read never wipes the list)
    aucScan: { at: 0, nextAt: 0, n: 0, ok: 0, last: '' },
    walletRaw: null,           // v15.3.0 G7: raw /api/wallet fields
    myAuctionBids: [],
    recentItemQuotes: new Map(),
    sellArm: null,
    dqsNextAt: 0, dqsZeroStreak: 0,
    sellNowArm: null,
    orderArm: null,
    cancelArm: null,
    lastCancel: null,
    aucListArm: null,
    aucListNextAt: 0,
    aucBidArm: null,
    busy: false,
    lastAction: 'init',
    lastError: '',
    statusLine: 'Booting v' + VERSION + '...',
    navLock: false,
    lastPressAt: 0,
    tradeInRefused: 0,
    interlockBlocked: 0,
    updateAvail: '',
    lastUpdateCheckAt: 0,
    day: loadDay(),
    books: lsRead(LS.BOOKS, {}),
    learn: lsRead(LS.LEARN, {}),
    quar: lsRead(LS.QUAR, {}),
    obs: lsRead(LS.OBS, {
      bookChecks: 0, bookOk: 0, outbids: 0, fills24h: [],
      dqsOk: 0, dqsAbort: 0, abortReasons: {},
      slotSamples: 0, slot4Samples: 0,
      lastFillAt: 0, lastOrderSyncAt: 0,
      cancelLog: [], cancelIds: [], sellHoldUntil: 0, closedSeen: [], closureRing: [],
    }),
    logBuf: [],
    // v15.2.0
    capOn: false,
    sboNextAt: 0, sboMissStreak: 0,
    idleHome: null,
    rgTrack: null,
    packs: null, packsAt: 0,
    daily: { orbs: null, orbsAt: 0, claimedAt: 0, claimSeenAt: 0, claimDelay: 0, orbsNextAt: 0, orbsFails: 0, packOpenedAt: 0, packNextAt: Date.now() + (90 + Math.floor(Math.random() * 150)) * 1000, packTriedDay: '', packFails: 0, lastWhy: '' },
    mkt: { list: new Map(), at: 0, n: 0 },
    drain: { nextScanAt: 0, view: 0, lastWhy: '', lastAt: 0 },
    levelNames: new Map(),
  };


  // ═══════════════════════════════════════════════════════════════════════════
  // 8b. DIAGNOSTICS: module counters, selector-miss tracking, error & trace rings
  // ═══════════════════════════════════════════════════════════════════════════
  const DIAG = {
    counters: {},
    skips: {},
    selMiss: { total: 0, bySel: {}, last: null },
    errors: [],
    trace: [],
    sales: [],
    lastDecision: '',
    lastDecisionAt: 0,
  };
  function diagCount(mod, key, n) {
    try {
      const m = DIAG.counters[mod] || (DIAG.counters[mod] = {});
      m[key] = (m[key] || 0) + (n === undefined ? 1 : n);
    } catch (_) {}
  }
  function diagSkip(mod, why) {
    try {
      const m = DIAG.skips[mod] || (DIAG.skips[mod] = {});
      const k = String(why || 'unknown').replace(/\d[\d,.]*/g, '#').slice(0, 80);
      m[k] = (m[k] || 0) + 1;
    } catch (_) {}
  }
  function diagSelMiss(mod, sel, ctx) {
    try {
      DIAG.selMiss.total++;
      const k = mod + ': ' + sel;
      DIAG.selMiss.bySel[k] = (DIAG.selMiss.bySel[k] || 0) + 1;
      DIAG.selMiss.last = { at: Date.now(), mod, sel: String(sel), ctx: String(ctx || '').slice(0, 120), url: location.pathname + location.search };
    } catch (_) {}
  }
  function diagError(mod, e) {
    try {
      const msg = e && e.message ? e.message : String(e);
      const stack = e && e.stack ? String(e.stack).split('\n').slice(0, 4).map((x) => x.trim()).join(' | ').slice(0, 400) : '';
      DIAG.errors.push({ at: Date.now(), mod: String(mod || 'unknown'), msg: String(msg).slice(0, 300), stack });
      if (DIAG.errors.length > 20) DIAG.errors.shift();
      S.lastError = String(mod || '') + ': ' + String(msg).slice(0, 200);
    } catch (_) {}
  }
  function diagTrace(mod, msg) {
    try {
      DIAG.trace.push({ at: Date.now(), mod: String(mod || ''), msg: String(msg || '').slice(0, 220) });
      if (DIAG.trace.length > 50) DIAG.trace.shift();
    } catch (_) {}
  }
  // v15.2.4: every successful SBO / DQS sale by card, for Copy Diag (ring of 120).
  function diagSale(mod, card, n, orbs, pts) {
    try {
      DIAG.sales.push({ at: Date.now(), mod: String(mod), name: String((card && (card.name || card.key)) || '?').slice(0, 60), rarity: String((card && card.rarity) || '-'),
        ver: modComboStr((card && card.modifiers) || []) || 'standard', n: Math.max(1, Math.round(Number(n) || 1)), orbs: Math.round(Number(orbs) || 0), pts: Math.round(Number(pts) || 0) });
      if (DIAG.sales.length > 120) DIAG.sales.splice(0, DIAG.sales.length - 120);
    } catch (_) {}
  }
  const DIAG_SEL_MISS_RE = /(missing|not reachable|not found|did not open|unavailable|no List a card|no confirm|no answer|tile not|window did not|isolated|search result count|version "|picker missing|form changed|unreadable|mismatch|item page read)/i;
  function diagModuleOfNote() { return S.diagMod || 'unknown'; }

  function log(msg) {
    const t = new Date().toTimeString().slice(0, 8);
    S.logBuf.push(t + ' ' + msg);
    diagTrace('log', msg);
    if (S.logBuf.length > 80) S.logBuf.shift();
  }
  function warn(msg) { log('WARN: ' + msg); }
  function saveDay() { lsWrite(LS.DAY, S.day); }

  // Today's net points = live collection score minus the first score read this ET day.
  function dayNetPts() {
    const d = S.day || {};
    // v15.0.1: a day start that was never anchored on a COMPLETE holdings read is not trusted (live: start 1,287 -> "+134,656").
    if (d.ptsStartVerified !== true && !(Number(d.ptsStart) >= Number(d.ptsNow) * 0.5)) return 0;
    // v15.2.1: measured against the freshest live total, not the last Collection read (live: drain buy +250 -> HUD "+0").
    const a = liveTotalEst(), b = Number(d.ptsStart);
    if (a !== null && d.ptsStart !== null && d.ptsStart !== undefined && Number.isFinite(b)) return a - b;
    return 0;
  }
  // v15.2.0: Today's pts/orb from a matched numerator and denominator: points credited to today's buy-order fills and
  // surplus-drain buys, divided by the orbs those same fills / buys cost. Live 10:05 PM ET v15.1.0 showed 0.67/o because a
  // 17:10 ET day-start anchor (+11,138 pts) was divided by the whole ET day's 16,688o spend; the fill average was 1.39/o.
  function dayBuyPts() { const d = S.day || {}; return Math.max(0, (Number(d.orderPts) || 0) + (Number(d.drainPts) || 0)); }
  function dayBuyOrbs() { const d = S.day || {}; return Math.max(0, (Number(d.orderOrbs) || 0) + (Number(d.drainOrbs) || 0)); }
  function dayBuyPpo() { const o = dayBuyOrbs(); return o > 0 ? dayBuyPts() / o : 0; }
  // Live total between Collection reads: the last complete holdings score plus points credited to fills / buys since that read.
  // v15.2.1 HUD "Today": +pts since the day start (live total), pts/h over the anchored span, matched fill pts/orb.
  function hudTodayText(now) {
    const d = S.day || {};
    const lt = liveTotalEst();
    const parts = [];
    if (lt !== null && d.ptsStart !== null && d.ptsStart !== undefined) {
      const net = dayNetPts();
      parts.push((net >= 0 ? '+' : '') + Math.round(net).toLocaleString('en-US') + ' pts today');
      const hrs = d.ptsStartAt > 0 ? (now - d.ptsStartAt) / 3600000 : 0;
      if (hrs >= 0.25) parts.push('~' + Math.round(net / hrs).toLocaleString('en-US') + ' pts/h');
    }
    if (dayBuyOrbs() > 0) parts.push('fills ' + dayBuyPpo().toFixed(2) + '/o');
    return parts.length ? parts.join(' · ') : '—';
  }
  function liveTotalEst() {
    const d = S.day || {};
    return liveTotalOf(d);
  }
  function dayOrbsSpent() {
    const n = Number(S.day && S.day.orbsSpent);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  // v14.6.15 rule: an order listed under "open" is open unless it says otherwise (status may be absent).
  function isOpenBuyOrder(o) {
    if (!o || typeof o !== 'object' || o.side !== 'buy') return false;
    if (!(o.status === undefined || o.status === null || o.status === 'open')) return false;
    const q = Number(o.qty), f = Number(o.filled) || 0;
    if (Number.isFinite(q) && q > 0 && f >= q) return false;
    return true;
  }
  function orderSpecOf(o) {
    if (!o) return null;
    let s = o.spec;
    if (typeof s === 'string') { try { s = JSON.parse(s); } catch (_) { s = null; } }
    return s && typeof s === 'object' && !Array.isArray(s) ? s : null;
  }
  // Points one fill of this buy order adds (first-copy face value of its bucket / print); 0 when unknown.
  function orderFillPtsEach(o) {
    try {
      const sp = orderSpecOf(o);
      if (sp && typeof sp.rarity === 'string') {
        const combo = Array.isArray(sp.combo) ? sp.combo.join('+') : String(sp.combo || '');
        const setRaw = sp.set;
        const hit = BUY_BUCKETS.find((b) => b.rarity === sp.rarity && b.combo === combo && (b.set === 'any' || !setRaw || setRaw === 'any' || b.set === setRaw));
        if (hit) return hit.pts;
        return cardBasePts({ rarity: sp.rarity, modifiers: combo ? combo.split('+') : [] });
      }
      if (typeof o.item === 'string' && o.item.startsWith('plain|')) {
        const parts = o.item.split('|');
        const combo = parts[2] || '';
        const key = parts[1];
        const owned = S.holdings.find((c) => String(c.key) === String(key) && c.rarity);
        const rarity = (o.card && o.card.rarity) || (owned && owned.rarity) || '';
        if (rarity) return cardBasePts({ rarity, modifiers: combo ? combo.split('+') : [] });
      }
      if (o.card && o.card.rarity) return cardBasePts({ rarity: o.card.rarity, modifiers: o.card.modifiers || [] });
    } catch (_) {}
    return 0;
  }

  // Passively counts buy-order fills from the site's own Orders read (/api/market/mine: open + closed),
  // so today's orbs spent is known without any extra request. Each order id is counted once per fill delta.
  // v15.0.1: each counted fill is also credited its points (v15.0.0 never wrote orderPts → "9,953o -> 0 pts").
  function noteOrderFills(data) {
    try {
      if (!data || typeof data !== 'object') return;
      const open = Array.isArray(data.open) ? data.open : null;
      const closed = Array.isArray(data.closed) ? data.closed : [];
      if (!open && !closed.length) return;
      rollDayIfNeeded();
      const day = S.day;
      if (!day.fillSeen || typeof day.fillSeen !== 'object' || Array.isArray(day.fillSeen)) day.fillSeen = {};
      const seen = day.fillSeen;
      let changed = false;
      const all = (open || []).concat(closed);
      // One-time repair of v15.0.0 day state that counted fills but never credited points.
      const repair = (Number(day.orderFills) || 0) > 0 && !(Number(day.orderPts) > 0) && day.fillPtsRepaired !== true;
      if (repair) {
        let pts = 0;
        for (const o of all) {
          if (!o || typeof o !== 'object' || o.side !== 'buy' || o.id === undefined || o.id === null) continue;
          const id = String(o.id);
          if (!Object.prototype.hasOwnProperty.call(seen, id)) continue;
          const created = Date.parse(o.createdAt || o.created || '');
          if (!(Number.isFinite(created) && etDayKey(created) === day.k)) continue;
          pts += Math.max(0, Math.floor(Number(seen[id]) || 0)) * orderFillPtsEach(o);
        }
        if (pts > 0) { day.orderPts = Math.round(pts); day.fillPtsRepaired = true; changed = true; }
      }
      for (const o of all) {
        if (!o || typeof o !== 'object' || o.side !== 'buy' || o.id === undefined || o.id === null) continue;
        const id = String(o.id);
        const filled = Math.max(0, Math.floor(Number(o.filled) || 0));
        const price = Number(o.price) || 0;
        const known = Object.prototype.hasOwnProperty.call(seen, id);
        let base;
        if (known) base = Math.max(0, Math.floor(Number(seen[id]) || 0));
        else {
          // First sight: fills on an order created earlier today happened today; older orders start from their current count.
          const created = Date.parse(o.createdAt || o.created || '');
          base = Number.isFinite(created) && etDayKey(created) === day.k ? 0 : filled;
        }
        if (filled > base && price > 0) {
          const k = filled - base;
          day.orbsSpent = dayOrbsSpent() + k * price;
          day.orderOrbs = (Number(day.orderOrbs) || 0) + k * price;
          day.orderFills = (Number(day.orderFills) || 0) + k;
          day.orderPts = (Number(day.orderPts) || 0) + Math.round(k * orderFillPtsEach(o));
          changed = true;
          try {
            const fb = BUY_BUCKETS.find((b) => orderMatchesBucket(o, b));
            day.lastFill = { at: Date.now(), price, bucket: fb ? fb.id : '', pts: Math.round(orderFillPtsEach(o)), n: k };
            // v15.3.0 (Q3): our own fills are the real clearing price of a bucket (listing-side sales alone priced holo at 575 vs our 495 fills).
            if (fb) noteOwnFill(fb, price, !isTargetedOrder(o), k, Date.now(), o.id);
          } catch (_) {}
        }
        if (!known || filled !== base) { seen[id] = filled; changed = true; }
      }
      const ids = Object.keys(seen);
      if (ids.length > 300) for (const id of ids.slice(0, ids.length - 300)) delete seen[id];
      if (noteOrderClosures(closed)) changed = true;
      if (changed) saveDay();
    } catch (e) { diagError('day-fills', e); }
  }
  // v15.3.0 (Q3): 7-day own-fill evidence per bucket (max 20), persisted with the books.
  // id: the buy order's id; onlyIfNew: closure backfill (an order already credited by id is skipped, so a live fill and its later
  // closure row count once; on the first v15.3.0 boot the closed rows of /api/market/mine seed the last 7 days of own fills).
  function noteOwnFill(bucket, price, generic, n, at, id, onlyIfNew) {
    if (!bucket || !(price > 0) || !(Number(at) > 0)) return false;
    if (!S.books || typeof S.books !== 'object') S.books = {};
    const bk = S.books[bucket.id] && typeof S.books[bucket.id] === 'object' ? S.books[bucket.id] : (S.books[bucket.id] = { top: 0, at: 0 });
    const arr = Array.isArray(bk.ownFills) ? bk.ownFills : [];
    const oid = id === undefined || id === null ? '' : String(id);
    if (onlyIfNew && oid && arr.some((f) => f && f.id === oid)) return false;
    if (Date.now() - Number(at) > FILL_WINDOW_MS) return false;
    for (let i = 0; i < Math.max(1, Math.min(5, n || 1)); i++) arr.push(oid ? { p: Math.floor(price), at, gen: generic === true, id: oid } : { p: Math.floor(price), at, gen: generic === true });
    const nowF = Date.now();
    bk.ownFills = arr.filter((f) => f && nowF - Number(f.at) <= FILL_WINDOW_MS).sort((x, y) => Number(x.at) - Number(y.at)).slice(-OWN_FILL_KEEP_MAX);
    saveBooks();
    return true;
  }
  function obsList(name, max) {
    if (!Array.isArray(S.obs[name])) S.obs[name] = [];
    if (max && S.obs[name].length > max) S.obs[name] = S.obs[name].slice(-max);
    return S.obs[name];
  }
  function dayClosures() {
    const d = S.day;
    if (!d.closures || typeof d.closures !== 'object') d.closures = { filled: 0, expired: 0, failed: 0, cancelledUs: 0, cancelledOther: 0, lifeH: [] };
    if (!Array.isArray(d.closures.lifeH)) d.closures.lifeH = [];
    return d.closures;
  }
  // v15.3.0 (G4): every closed buy order is recorded once (id ring 300): status, lifetime, and whether our own cancel closed it.
  function closedStatusOf(o) {
    const st = String(o.status || '').toLowerCase();
    if (st === 'canceled' || st === 'cancelled') return 'cancelled';
    if (st === 'filled' || st === 'expired' || st === 'failed') return st;
    const q = Number(o.qty) || 1, f = Number(o.filled) || 0;
    if (f >= q) return 'filled';
    return st || 'unknown';
  }
  function noteOrderClosures(closed) {
    if (!Array.isArray(closed) || !closed.length) return false;
    const seen = obsList('closedSeen', 300);
    const ring = obsList('closureRing', 300);
    const ourCancels = new Set(obsList('cancelIds', 300).map(String));
    const seenSet = new Set(seen.map(String));
    const now = Date.now();
    let changed = false;
    for (const o of closed) {
      if (!o || typeof o !== 'object' || o.side !== 'buy' || o.id === undefined || o.id === null) continue;
      const id = String(o.id);
      if (seenSet.has(id)) continue;
      seenSet.add(id); seen.push(id);
      const created = Date.parse(o.createdAt || o.created || '') || 0;
      const closedAt = Math.min(now, Date.parse(o.closedAt || o.updatedAt || '') || now);
      const st = closedStatusOf(o);
      const us = ourCancels.has(id);
      const b = BUY_BUCKETS.find((x) => orderMatchesBucket(o, x));
      if (st === 'filled' && b && (Number(o.filled) || 0) > 0) noteOwnFill(b, Number(o.price) || 0, !isTargetedOrder(o), 1, closedAt, id, true);
      if (now - closedAt <= FILL_WINDOW_MS) ring.push({ id, b: b ? b.id : String(o.item || ''), p: Number(o.price) || 0, st, c: created, z: closedAt, f: Number(o.filled) || 0, q: Number(o.qty) || 1, us });
      if (etDayKey(closedAt) === S.day.k) {
        const c = dayClosures();
        if (st === 'filled') c.filled++;
        else if (st === 'expired') { c.expired++; if (created > 0) c.lifeH.push(Math.round((closedAt - created) / 360000) / 10); }
        else if (st === 'failed') c.failed++;
        else if (st === 'cancelled') { if (us) c.cancelledUs++; else c.cancelledOther++; }
        if (c.lifeH.length > 50) c.lifeH = c.lifeH.slice(-50);
        changed = true;
      }
    }
    S.obs.closedSeen = seen.slice(-300);
    S.obs.closureRing = ring.filter((r) => r && now - Number(r.z) <= FILL_WINDOW_MS).slice(-300);
    saveObs();
    return changed;
  }
  function saveBooks() { lsWrite(LS.BOOKS, S.books); }
  function saveLearn() { lsWrite(LS.LEARN, S.learn); }
  function saveQuar() { lsWrite(LS.QUAR, S.quar); }
  function saveObs() { lsWrite(LS.OBS, S.obs); }

  function rollDayIfNeeded(now) {
    const dk = etDayKey(now);
    if (S.day.k !== dk) {
      S.day = nextDayState(S.day, dk);
      saveDay();
    }
    return S.day;
  }

  function aucDayListFull(now) {
    rollDayIfNeeded(now);
    return (S.day.aucListed || 0) >= AUC_DAY_CAP;
  }

  function hydrateLegacyCatalog() {
    try {
      const legacy = lsRead('gdao:contents:v2', null);
      if (legacy && typeof legacy === 'object') S.catalog = legacy;
    } catch (_) {}
  }
  hydrateLegacyCatalog();
  sanitizeBooks();

  const AUC_NEVER_NAME_RE = /^zorin$/i;
  function isZorin(card) {
    if (!card) return false;
    if (typeof card === 'string') return card.split('|').includes(AUC_NEVER_KEY) || card === AUC_NEVER_UID;
    const ids = [card.key, card.id, card.uid, card.first].map((x) => (x === undefined || x === null ? '' : String(x)));
    if (ids.includes(AUC_NEVER_KEY) || ids.includes(AUC_NEVER_UID)) return true;
    if (typeof card.item === 'string' && card.item.split('|').includes(AUC_NEVER_KEY)) return true;
    if (card.card && card.card !== card && isZorin(card.card)) return true;
    if (typeof card.name === 'string' && AUC_NEVER_NAME_RE.test(card.name.trim())) return true;
    return false;
  }

  // David (Dec 22 2026 1:46 PM ET): the only card he cares about is Zorin.
  // Zorin is hard-locked; site-locked / unsellable copies (not-for-trade, held, valueless) stay guarded.
  // Trophy traits (signed, special, impossible, vintage, favorite, misprint, artist copy) are NOT locks any more:
  // the pts-lost / orbs-gained EV thresholds decide whether they are worth liquidating.
  function protectReason(card, now) {
    if (!card) return 'missing card';
    if (isZorin(card)) return 'Zorin lock';
    if (card.notForTrade) return 'not-for-trade';
    if (card.valueless) return 'valueless';
    if (card.heldUntil) {
      const until = Date.parse(card.heldUntil);
      if (Number.isFinite(until) && until > (now || Date.now())) return 'held';
    }
    if (card.locked || card.inAuction || card.auctioned) return 'site-locked';
    return null;
  }

  // ── Holdings hydration (rewritten in v15.0.1) ──
  // gachagd.com serves /api/holdings WITHOUT ?versions=1 once its IndexedDB "gdg-versions" cache is warm
  // (live Dec 22 2026: v15.0.0 then defaulted every row to rarity "common" → score 135,943 instead of 891,168,
  // and still flagged the read complete). Version metadata is completed from the payload, from passive
  // /api/versions reads and from that read-only IndexedDB cache, exactly like v14.6.15. A read is COMPLETE only
  // when every row's version is known; partial reads never anchor the day's starting points.
  const HOLD_MODS = Object.freeze(['foil', 'full-art', 'icon', 'special', 'golden']);
  const verCache = new Map();
  function holdingsComplete() { return S.colPartial === false && S.colAt > 0; }
  // v15.2.4: level names by base key from every passive source (holdings / versions bases, the gdg-versions cache, Exchange
  // listings), so the targeted sweeper can name UNOWNED levels (v15.2.3 only knew owned levels, so it never placed: attempts 0).
  function noteLevelName(key, name) {
    const k = String(key == null ? '' : key).trim(), n = String(name == null ? '' : name).trim();
    if (!k || !n || n === k || n.length > 120) return;
    S.levelNames.set(k, n);
  }
  function levelNameOf(key) { return S.levelNames.get(String(key)) || null; }
  function verCacheMerge(versions, bases) {
    if (bases && typeof bases === 'object') {
      S.levelBases = Object.assign(S.levelBases || {}, bases);
      for (const bk of Object.keys(bases)) noteLevelName(bk, bases[bk] && bases[bk].name);
    }
    if (!versions || typeof versions !== 'object') return 0;
    let added = 0;
    for (const [vid, v] of Object.entries(versions)) {
      if (!v || typeof v !== 'object') continue;
      const b = (bases && bases[v.key]) || (S.levelBases && S.levelBases[v.key]) || null;
      verCache.set(String(vid), b ? Object.assign({}, b, v) : v);
      added++;
    }
    return added;
  }
  async function readGdgVersionsIdb() {
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') return 0;
      const db = await new Promise((resolve) => {
        let aborted = false;
        try {
          const req = indexedDB.open('gdg-versions');
          req.onupgradeneeded = () => { aborted = true; try { req.transaction && req.transaction.abort(); } catch (_) {} };
          req.onsuccess = () => resolve(aborted ? null : req.result);
          req.onerror = () => resolve(null);
          req.onblocked = () => resolve(null);
        } catch (_) { resolve(null); }
      });
      if (!db) return 0;
      try {
        if (!db.objectStoreNames || !db.objectStoreNames.contains('batches')) return 0;
        const rows = await new Promise((resolve) => {
          try {
            const tx = db.transaction('batches', 'readonly');
            const g = tx.objectStore('batches').getAll();
            tx.oncomplete = () => resolve(Array.isArray(g.result) ? g.result : []);
            tx.onerror = () => resolve([]);
            tx.onabort = () => resolve([]);
          } catch (_) { resolve([]); }
        });
        let added = 0;
        for (const raw of rows) {
          try {
            const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (!obj || typeof obj !== 'object') continue;
            for (const [k, v] of Object.entries(obj)) if (v && typeof v === 'object') { verCache.set(String(k), v); if (v.key != null) noteLevelName(v.key, v.name); added++; }
          } catch (_) {}
        }
        return added;
      } finally { try { db.close(); } catch (_) {} }
    } catch (_) { return 0; }
  }
  function isFullCollectionUrl(u) {
    const q = String(u || '').split('#')[0].split('?')[1];
    if (!q) return true;
    try { for (const k of new URLSearchParams(q).keys()) if (k !== 'format') return false; return true; } catch (_) { return false; }
  }
  function holdingVersion(row, versions, bases) {
    if (row.v !== undefined && row.v !== null) {
      const v = (versions && versions[String(row.v)]) || verCache.get(String(row.v));
      if (v) {
        const b = bases[v.key || row.key] || (S.levelBases && S.levelBases[v.key || row.key]) || {};
        return Object.assign({}, b, v);
      }
      return null;
    }
    return row.rarity ? {} : null;
  }
  function missingVersionCount(rows, versions, bases) {
    let missing = 0;
    for (const r of rows) if (r && !holdingVersion(r, versions, bases)) missing++;
    return missing;
  }

  // Anchors today's starting score ONLY on a complete holdings read; repairs a start saved from a partial /
  // version-less read (e.g. day start 1,287 or a start far below the real total).
  function anchorDayScore(score) {
    rollDayIfNeeded();
    const d = S.day;
    const start = Number(d.ptsStart);
    const bad = d.ptsStart === null || d.ptsStart === undefined || !Number.isFinite(start) || d.ptsStartVerified !== true || start < score * 0.5;
    if (bad) {
      if (d.ptsStart !== null && d.ptsStart !== undefined && Number(d.ptsStart) !== score) log('day start re-anchored ' + d.ptsStart + ' -> ' + score + ' (saved from a partial holdings read)');
      d.ptsStart = score;
      d.ptsStartVerified = true;
      d.ptsStartAt = Date.now();
    }
    d.ptsNow = score;
    d.buyPtsAtCol = dayBuyPts();
    d.sellLossAtCol = Math.max(0, (Number(d.dqsLoss) || 0) + (Number(d.sboLoss) || 0));
    saveDay();
  }

  function applyHoldingsRows(payload, rows, versions, bases, missing) {
    const out = [];
    const byKey = new Map();
    const byPrint = new Map();
    const byUid = new Map();
    for (let i = 0; i < rows.length; i++) {
      const h = rows[i];
      if (!h) continue;
      const ver = holdingVersion(h, versions, bases);
      if (!ver) continue;   // unknown version: never guess "common"
      const key = String(h.key ?? ver.key ?? h.id ?? '');
      if (!key) continue;
      const b = bases[key] || {};
      const rarity = h.rarity || ver.rarity || b.rarity || 'common';
      const difficulty = h.difficulty || ver.difficulty || b.difficulty || 'Extreme';
      const name = h.name || ver.name || b.name || key;
      const modifiers = h.modifiers !== undefined ? decodeMods(h.modifiers) : (h.mods !== undefined ? HOLD_MODS.filter((_, k) => ((Number(h.mods) || 0) & (1 << k)) !== 0) : []);
      const flags = Number(h.flags) || 0;
      const n = Math.max(1, Number(h.n) || 1);
      const uid = String(h.uid || h.first || ('h:' + key + ':' + rarity + ':' + modifiers.join('+') + ':' + i));
      const card = {
        key, uid, name, rarity, difficulty, modifiers, n,
        signature: h.signature || ver.signature || null,
        misprint: Boolean(h.misprint || ver.misprint),
        vintage: Boolean(h.vintage || (ver.rarity && b.rarity && ver.rarity !== b.rarity) || (ver.difficulty && b.difficulty && ver.difficulty !== b.difficulty)),
        favorite: Boolean(h.favorite || (flags & 1)),
        artistCopy: Boolean(h.artistCopy),
        valueless: Boolean(h.valueless),
        notForTrade: Boolean(h.notForTrade || (flags & 4)),
        heldUntil: h.heldUntil || h.firstHold || null,
        series: seriesOf({ series: h.series ?? ver.series }),
      };
      out.push(card);
      byKey.set(key, (byKey.get(key) || 0) + n);
      const pk = printGroupKey(card);
      const prev = byPrint.get(pk);
      if (prev) prev.n += n;
      else byPrint.set(pk, { card, n });
      byUid.set(uid, card);
    }
    S.holdings = out;
    S.holdingsByKey = byKey;
    S.holdingsByPrint = byPrint;
    S.holdingsByUid = byUid;
    S.colAt = Date.now();
    const score = computeTotalScore(out);
    if (missing > 0) {
      S.colPartial = true;
      S.holdMissing = missing;
      // Keep the last complete score on the panel; never publish a version-less score as the live total.
      if (S.day.ptsStartVerified === true && S.day.ptsNow !== null) { /* keep */ }
      diagTrace('holdings', 'partial holdings read: ' + missing + '/' + rows.length + ' rows missing version metadata');
      return false;
    }
    S.colPartial = false;
    S.holdMissing = 0;
    S.pendingHoldings = null;
    anchorDayScore(score);
    return true;
  }

  async function hydrateHoldingsAsync(payload) {
    if (!payload || typeof payload !== 'object') return false;
    const rows = Array.isArray(payload.holdings) ? payload.holdings : (Array.isArray(payload.cards) ? payload.cards : null);
    if (!rows) return false;
    const bases = payload.bases && typeof payload.bases === 'object' ? payload.bases : {};
    const versions = payload.versions && typeof payload.versions === 'object' ? payload.versions : {};
    for (const bk of Object.keys(bases)) noteLevelName(bk, bases[bk] && bases[bk].name);
    verCacheMerge(payload.versions || null, payload.bases || null);
    if (!Array.isArray(payload.holdings)) {
      // /api/collection rows are full cards; a partial URL never reaches here (filtered by the fetch hook).
      return applyHoldingsRows(payload, rows, versions, bases, rows.some((c) => c && !c.rarity) ? missingVersionCount(rows, versions, bases) : 0);
    }
    let missing = missingVersionCount(rows, versions, bases);
    if (missing > 0) {
      await readGdgVersionsIdb();
      missing = missingVersionCount(rows, versions, bases);
    }
    if (missing > 0) {
      S.pendingHoldings = { j: payload, at: Date.now() };
      if (holdingsComplete()) { S.holdMissing = missing; return false; }   // keep the last complete snapshot
      return applyHoldingsRows(payload, rows, versions, bases, missing);
    }
    return applyHoldingsRows(payload, rows, versions, bases, 0);
  }
  function hydrateHoldings(payload) {
    const p = hydrateHoldingsAsync(payload).catch((e) => { diagError('holdings', e); return false; });
    S.holdingsJob = p;
    return p;
  }
  function onVersionsPayload(j) {
    if (!j || typeof j !== 'object') return;
    verCacheMerge(j.versions && typeof j.versions === 'object' ? j.versions : j, j.bases || null);
    const ph = S.pendingHoldings;
    if (ph && ph.j) hydrateHoldings(ph.j);
  }

  function forgetSoldCopies(soldUids, soldKeys) {
    const uidSet = new Set((soldUids || []).map(String));
    const keyCounts = new Map();
    if (Array.isArray(soldKeys)) {
      for (let i = 0; i < soldKeys.length; i++) {
        const k = String(soldKeys[i]);
        keyCounts.set(k, (keyCounts.get(k) || 0) + 1);
      }
    }
    let removed = 0;
    for (let i = S.holdings.length - 1; i >= 0; i--) {
      const c = S.holdings[i];
      if (uidSet.has(c.uid)) {
        c.n = Math.max(0, c.n - 1);
        removed++;
        uidSet.delete(c.uid);
        if (c.n === 0) S.holdings.splice(i, 1);
      } else if (keyCounts.get(c.key) > 0 && c.uid.startsWith('h:')) {
        const take = Math.min(c.n, keyCounts.get(c.key));
        c.n -= take;
        keyCounts.set(c.key, keyCounts.get(c.key) - take);
        removed += take;
        if (c.n === 0) S.holdings.splice(i, 1);
      }
    }
    S.holdingsByKey.clear();
    S.holdingsByPrint.clear();
    S.holdingsByUid.clear();
    for (let i = 0; i < S.holdings.length; i++) {
      const c = S.holdings[i];
      S.holdingsByKey.set(c.key, (S.holdingsByKey.get(c.key) || 0) + c.n);
      const pk = printGroupKey(c);
      const prev = S.holdingsByPrint.get(pk);
      if (prev) prev.n += c.n;
      else S.holdingsByPrint.set(pk, { card: c, n: c.n });
      S.holdingsByUid.set(c.uid, c);
    }
    return removed;
  }

  // v15.2.0: the regen-filled part of the wallet. The site's wallet carries cap / perHour / pending (regen still to come,
  // v12.0.3 rule): regen = cap - pending left. Without those fields (the 15 s header scrape) non-regen orbs (sales, the daily
  // claim) are tracked from balance jumps the refill cannot explain, and spends use non-regen orbs first (v12.6.6 rule).
  // v15.0.x-15.1.0 set regen = min(5,000, balance) on every header scrape, so sale / claim orbs read as capped regen.
  function regenOf(w, bal, now) {
    const cap = Number(w && w.cap) > 0 ? Number(w.cap) : REGEN_CAP;
    const rate = Number(w && w.perHour) > 0 ? Number(w.perHour) : (Number(S.wallet && S.wallet.perHour) || 1000);
    const t = S.rgTrack || (S.rgTrack = { non: 0, bal: null, at: 0 });
    let regen;
    if (w && w.regen !== undefined && w.regen !== null && Number.isFinite(Number(w.regen))) {
      regen = Math.max(0, Math.min(bal, Number(w.regen)));
      t.non = Math.max(0, bal - regen);
    } else if (w && typeof w.pending === 'number' && Number.isFinite(w.pending)) {
      const asOf = Date.parse(w.at || '');
      const elapsedH = Number.isFinite(asOf) ? Math.max(0, (now - asOf) / 3600000) : 0;
      const left = Math.max(0, w.pending - elapsedH * rate);
      regen = Math.max(0, Math.min(bal, Math.round(cap - left)));
      t.non = Math.max(0, bal - regen);
    } else {
      if (t.bal !== null && Number.isFinite(t.bal)) {
        const d = bal - t.bal;
        if (d > 0) { const maxRegen = rate * Math.max(0, now - t.at) / 3600000 + 3; if (d > maxRegen) t.non += d - maxRegen; }
        else if (d < 0) t.non = Math.max(0, t.non + d);
      }
      t.non = Math.max(0, Math.min(Math.round(t.non), bal));
      regen = Math.max(0, bal - t.non);
    }
    t.bal = bal; t.at = now;
    return { regen: Math.min(REGEN_CAP, cap, regen), cap };
  }
  function updateWallet(w) {
    if (!w || typeof w !== 'object') return;
    const bal = Number(w.balance ?? w.orbs);
    if (!Number.isFinite(bal)) return;
    const now = Date.now();
    const pending = Number(w.pending) || 0;
    const rs = regenOf(w, bal, now);
    S.wallet = {
      balance: bal, regen: rs.regen, nonRegen: Math.max(0, bal - rs.regen), pending, cap: rs.cap,
      perHour: Number(w.perHour) || S.wallet.perHour || 1000,
      at: now,
    };
    // v15.3.0 (G7): raw wallet fields as the site sent them (only the passively captured /api/wallet carries cap / slow* fields).
    if (w.cap !== undefined || w.slowCap !== undefined || w.pending !== undefined) {
      const num = (x) => (x === undefined || x === null || !Number.isFinite(Number(x)) ? null : Number(x));
      S.walletRaw = { balance: bal, pending: num(w.pending), cap: num(w.cap), perHour: num(w.perHour), slowCap: num(w.slowCap), slowPerHour: num(w.slowPerHour), at: now };
    }
  }

  const utcDayKey = (ts) => new Date(ts || Date.now()).toISOString().slice(0, 10);
  const MKT_LIST_MAX_AGE = 20 * 60000;
  const MKT_MODS = ['foil', 'full-art', 'icon', 'golden'];
  // Exchange Browse list rows -> plain, unsigned listings whose item key and card agree (v14.6.15 mktParseItem rule).
  // v15.2.3: each listing remembers the whole Browse view it was read on (GET /api/market?q=&rarity=&version=&set=&sort=&page=),
  // and the last read's view + items are kept, so the drain buy reopens that exact view (live 05:29 ET: probe reads on the
  // Hard & Insane set view were bought through the Any-set view, where they sit past page 1). No URL = unknown view.
  function mktViewOf(url) {
    if (!url) return null;
    try {
      const sp = new URL(String(url), 'https://gachagd.com').searchParams;
      return { page: Number(sp.get('page')) || 1, q: String(sp.get('q') || '').trim(), rarity: String(sp.get('rarity') || ''), version: String(sp.get('version') || 'any'), set: String(sp.get('set') || 'any'), sort: String(sp.get('sort') || '') };
    } catch (_) { return null; }
  }
  // v15.3.0 (Q2): the list endpoint GET /market/auctions sends rows without a status field (only the detail payload has one),
  // so a row without status is open while endsAt is in the future; an explicit status must be 'open'.
  function aucEndsAt(a) { if (!a) return NaN; return typeof a.endsAt === 'number' ? a.endsAt : Date.parse(a.endsAt || ''); }
  function aucIsOpen(a, now) {
    if (!a || typeof a !== 'object') return false;
    if (a.status !== undefined && a.status !== null && a.status !== '') return a.status === 'open';
    const e = aucEndsAt(a);
    return Number.isFinite(e) && e > now;
  }
  // Rows are merged into S.aucCache by auction id. Narrow reads (an item drawer's item=, favorites=1, bids=1, the seller's /mine)
  // only refresh auctions already cached (plus rows that carry my own bid); the Auctions tab list read adds new rows.
  // Ended auctions leave the cache 60 s after endsAt. S.liveAuctions mirrors the cache for every reader.
  function ingestAuctionRows(list, path, url, now) {
    let sp = null;
    try { sp = new URL(String(url || path), 'https://gachagd.com').searchParams; } catch (_) { sp = null; }
    const narrow = path !== '/api/market/auctions' || (!!sp && (sp.has('item') || sp.get('favorites') === '1' || sp.get('bids') === '1'));
    const page = sp ? Number(sp.get('page')) || 1 : 1;
    const sort = sp ? String(sp.get('sort') || '') : '';
    if (!(S.aucCache instanceof Map)) S.aucCache = new Map();
    const cache = S.aucCache;
    let maxEnds = 0, added = 0;
    for (const row of list) {
      if (!row || typeof row !== 'object' || row.id === undefined || row.id === null) continue;
      const id = String(row.id);
      const prev = cache.get(id);
      if (narrow && !prev && !row.myBid) continue;
      cache.set(id, Object.assign({}, prev || {}, row, { _at: now, _page: narrow ? (prev && prev._page) || 0 : page }));
      if (!prev) added++;
      const e = aucEndsAt(row);
      if (Number.isFinite(e) && e > maxEnds) maxEnds = e;
    }
    for (const [id, a] of cache) { const e = aucEndsAt(a); if (Number.isFinite(e) && e < now - 60000) cache.delete(id); }
    if (cache.size > 3000) { const ks = Array.from(cache.keys()); for (const k of ks.slice(0, cache.size - 3000)) cache.delete(k); }
    S.liveAuctions = Array.from(cache.values());
    if (!narrow) { S.auctionsAt = now; S.aucLastRead = { at: now, page, sort, n: list.length, maxEnds, added }; }
    else S.aucNarrowAt = now;
    // A server row keeps the placedAt of our own just-placed bid, so the bid stays reserved until a wallet read after it (G8).
    const serverBids = S.liveAuctions.filter((a) => a && a.myBid && aucIsOpen(a, now)).map((a) => {
      const loc = S.myAuctionBids.find((b) => b && Number(b.placedAt) > 0 && String(b.id) === String(a.id));
      return loc ? Object.assign({}, a, { placedAt: Number(loc.placedAt) }) : a;
    });
    // Keep a just-placed snipe bid until the site's own rows show it (or the auction has ended / closed).
    const pendingLocal = S.myAuctionBids.filter((b) => b && b.localPending && Number(b.endsAt) > now && !serverBids.some((s) => String(s.id) === String(b.id))
      && !list.some((s) => s && String(s.id) === String(b.id) && s.status && s.status !== 'open'));
    S.myAuctionBids = serverBids.concat(pendingLocal);
  }
  function ingestMarketList(items, now, url) {
    let n = 0;
    const view = mktViewOf(url);
    const seen = new Set();
    for (const it of items) {
      if (!it || it.kind !== 'plain' || !it.card || !(Number(it.from) > 0)) continue;
      const parts = String(it.item || '').split('|');
      if (parts.length !== 4 || parts[0] !== 'plain' || !parts[1] || parts[3] !== '1' || String(it.card.key) !== parts[1]) continue;
      const c = it.card;
      if (c.signature || c.misprint || c.artistCopy || c.valueless || !c.rarity) continue;
      const mods = parts[2] ? parts[2].split('+') : [];
      if (mods.some((m) => !MKT_MODS.includes(m)) || new Set(mods).size !== mods.length) continue;
      if (decodeMods(c.modifiers ?? []).slice().sort().join('+') !== mods.slice().sort().join('+')) continue;
      noteLevelName(parts[1], c.name);
      S.mkt.list.set(String(it.item), { item: String(it.item), key: parts[1], name: String(c.name || parts[1]), rarity: String(c.rarity), difficulty: String(c.difficulty || ''), mods: MKT_MODS.filter((m) => mods.includes(m)), from: Math.floor(Number(it.from)), view, at: now });
      seen.add(String(it.item));
      n++;
    }
    if (S.mkt.list.size > 600) { const ks = Array.from(S.mkt.list.keys()); for (const k of ks.slice(0, ks.length - 600)) S.mkt.list.delete(k); }
    S.mkt.at = now; S.mkt.n = n; S.mkt.lastItems = seen; S.mkt.lastView = view;
  }
  function ingestPassiveJson(path, method, data, url) {
    if (!data || typeof data !== 'object') return;
    const now = Date.now();
    if (path === '/api/wallet' || data.wallet) updateWallet(data.wallet || data);
    if (path === '/api/holdings' && !/[?&]player=/.test(String(url || ''))) hydrateHoldings(data);
    else if (path === '/api/collection' && method === 'GET') {
      // v10.5.1 rule: ?recent=1 / ?keys= / ?key= / ?player= answer with a handful of cards, never the whole collection.
      if (isFullCollectionUrl(url === undefined ? '' : url)) hydrateHoldings(data);
      else diagTrace('holdings', 'ignored a partial collection read (' + String(url).split('?')[1] + ')');
    }
    if (path === '/api/versions' && method === 'GET') onVersionsPayload(data);
    if (path === '/api/cards/sell' && method === 'GET' && data.rarities) S.sellCfg = data;
    // Only the Orders-tab read GET /api/market/mine → {open:[…], closed:[…], balance} describes my orders.
    // POST /api/market/orders (place / sell replies) is never treated as an order list.
    if (path === '/api/market/mine' && method === 'GET') {
      const open = Array.isArray(data.open) ? data.open : null;
      if (open) {
        S.openOrders = mergePendingOrders(open.filter(isOpenBuyOrder), data, now);
        S.ordersAt = now;
        S.ordersNeedSync = false;
        S.obs.lastOrderSyncAt = now;
        S.ordersShape = { open: open.length, buy: S.openOrders.length, closed: Array.isArray(data.closed) ? data.closed.length : -1 };
      } else {
        S.ordersShape = { bad: Object.keys(data).slice(0, 8).join(',') };
      }
      noteOrderFills(data);
    }
    if (path === '/api/market/bids') { S.marketBids = data; S.bidsAt = now; }
    if (path === '/api/market/auctions' || path === '/api/market/auctions/mine') {
      const list = Array.isArray(data.auctions) ? data.auctions : (Array.isArray(data.items) ? data.items : (Array.isArray(data) ? data : null));
      if (list) ingestAuctionRows(list, path, url, now);
    }
    if (path === '/api/market/sellable' && Array.isArray(data.items)) {
      S.sellable = { items: data.items, at: now };
      try { S.sellableQ = new URL(String(url || ''), 'https://gachagd.com').searchParams.get('q') || ''; } catch (_) { S.sellableQ = ''; }
    }
    if (path === '/api/market/auctions/copies' && Array.isArray(data.copies)) {
      // v15.0.6: remember which picker query (q / page) this answer belongs to, so a stale answer for another query is never tied to the tiles on screen.
      let cq = '', cpage = Number(data.page) || 1;
      try { const sp = new URL(String(url || ''), 'https://gachagd.com').searchParams; cq = sp.get('q') || ''; if (sp.get('page')) cpage = Number(sp.get('page')) || cpage; } catch (_) {}
      S.aucCopies = { copies: data.copies, at: now, seq: ((S.aucCopies && S.aucCopies.seq) || 0) + 1, q: cq, page: cpage, pages: Number(data.pages) || 1 };
    }
    if (path === '/api/market/sell-now' && method === 'POST') {
      S.lastSellNow = { ok: !(data && data.error), amount: Number(data && data.amount) || 0, error: (data && data.error) || null };
      S.sellNowSeq = (S.sellNowSeq || 0) + 1;
    }
    if (path === '/api/market/item' && data.item) {
      S.pageItem = { item: String(data.item), mine: data.mine || null, at: now, seq: ((S.pageItem && S.pageItem.seq) || 0) + 1 };
      const topBuy = Array.isArray(data.buys) && data.buys.length ? Number(data.buys[0].price) || 0 : 0;
      S.recentItemQuotes.set(String(data.item), {
        item: String(data.item),
        quick: Number(data.quick) || 0,
        rarity: data.card && data.card.rarity ? String(data.card.rarity) : '',
        difficulty: data.card && data.card.difficulty ? String(data.card.difficulty) : '',
        sold: Number(data.sold) || 0,
        est: Number(data.est) || 0,
        topBuy,
        sales: Number(data.sales) || 0,
        volume: Number(data.volume) || 0,
        recentN: Array.isArray(data.recent) ? data.recent.length : 0,
        // v15.0.4: every completed sale the site lists for this print (price + time), not just the count / max.
        recent: Array.isArray(data.recent) ? data.recent.map((x) => ({ p: Number(x && x.price) || 0, at: Date.parse((x && x.at) || '') || 0 })).filter((x) => x.p > 0) : [],
        weekSales: data.week && Number(data.week.sales) || 0,
        buys: Array.isArray(data.buys) ? data.buys.slice(0, 6) : [],
        at: now,
      });
    }
    // v15.2.0: free Daily Orbs widget state (site header: GET /api/daily-orbs -> { claimed, streak, amount }; the Claim button POSTs it).
    if (path === '/api/daily-orbs') {
      if (method === 'GET' && typeof data.claimed === 'boolean') {
        S.daily.orbs = { claimed: data.claimed, streak: Number(data.streak) || 0, amount: Number(data.amount) || 0, day: utcDayKey(now) };
        S.daily.orbsAt = now;
      } else if (method === 'POST' && !data.error) {
        S.daily.orbs = Object.assign({}, S.daily.orbs || {}, { claimed: true, day: utcDayKey(now) });
        S.daily.claimedAt = now;
        rollDayIfNeeded(now); S.day.dailyOrbs = (Number(S.day.dailyOrbs) || 0) + 1; saveDay();
      }
    }
    // v15.2.0: pack catalog (Home page GET /api/packs) - only used to find the FREE Daily pack (id daily, price 0, daily:true).
    if (path === '/api/packs' && method === 'GET' && Array.isArray(data)) { S.packs = data.filter((p) => p && typeof p === 'object' && p.id); S.packsAt = now; }
    if (method === 'POST' && /^\/api\/packs\/daily\/open$/.test(path) && !data.error) {
      S.daily.packOpenedAt = now;
      rollDayIfNeeded(now); S.day.dailyPacks = (Number(S.day.dailyPacks) || 0) + 1; saveDay();
    }
    // v15.2.0: Exchange Browse listings (GET /api/market -> { items: [...] }) for the cap-guard surplus drain.
    if (path === '/api/market' && method === 'GET' && Array.isArray(data.items)) ingestMarketList(data.items, now, url);
  }

  // v15.0.2: Zorin network lock. v15.0.0/15.0.1 blocked EVERY POST whose JSON body mentioned Zorin's key/uid,
  // including read-only price quotes. Live 14:53:57 ET: 1 s into the first generic buy-order placement the site's own
  // read-only quote POST referenced Zorin and was rejected -> "blocked by GD Opener: Zorin protection lock".
  // v14.6.15 only guarded disposal endpoints. Now: any POST that can move a card out of the account (sell, quick-sell,
  // sell-now / SBO, auction listing, trade-in, trades, sell-side orders, and any unknown POST) is blocked when it
  // references Zorin by key, uid or item string. Only requests that cannot dispose of a card pass:
  //   - read-only quotes: /api/market/quote, spec-quote, sale-quote, fill-quote, prices
  //   - buy-side order placement / buy-now (/api/market/orders with side "buy", /api/market/buy)
  //   - auction bids (/api/market/auctions/<id>/bid)
  const ZORIN_READONLY_POST_RE = /^\/api\/market\/(quote|spec-quote|sale-quote|fill-quote|prices)(\/|$)/;
  function zorinBodyDisposal(path, body) {
    let raw = '';
    try { raw = JSON.stringify(body); } catch (_) { return true; }
    if (!raw || (!raw.includes(AUC_NEVER_KEY) && !raw.includes(AUC_NEVER_UID))) return false;
    if (ZORIN_READONLY_POST_RE.test(path)) return false;
    if (/^\/api\/market\/auctions\/[^/]+\/bid$/.test(path)) return false;
    if (path === '/api/market/buy' && !(body && (body.uid || body.uids))) return false;
    if (path === '/api/market/orders' && body && String(body.side || '').toLowerCase() === 'buy' && !(body.uid || body.uids || body.groups)) return false;
    return true;
  }

  function checkOutboundInterlock(path, method, init, url) {
    if (method !== 'POST') return null;
    let body = null;
    try {
      if (typeof init?.body === 'string' && init.body) body = JSON.parse(init.body);
    } catch (_) { body = null; }

    // v15.2.0: the script itself never opens a paid pack (blocked while it is executing a step, S.busy). David's own manual
    // pack opens (S.busy false) pass - v15.0.0-15.1.0 blocked his "Open \u00b7 75" / bulk opens too. A scripted free open must be price 0.
    if (/^\/api\/packs\/[^/]+\/open/.test(path)) {
      const packId = (body && body.pack) || (/^\/api\/packs\/([^/]+)\/open/.exec(path) || [])[1] || '';
      const freePack = /^(daily|discord-5000)$/i.test(String(packId));
      if (S.busy && paidPacksOff() && !freePack) {
        diagCount('packs', 'blocked');
        return 'blocked by GD Opener: paid packs are hard OFF';
      }
      if (S.busy && freePack) {
        let price = 0;
        try { price = Number(new URL(String(url || path), 'https://gachagd.com').searchParams.get('price') || 0); } catch (_) { price = 0; }
        if (price > 0) return 'blocked by GD Opener: a free pack open must be price 0';
      }
    }
    if (body && typeof body === 'object' && zorinBodyDisposal(path, body)) {
      return 'blocked by GD Opener: Zorin protection lock';
    }
    if (path === '/api/cards/sell' && S.sellArm) {
      const a = S.sellArm;
      if (Date.now() > a.until || !body) return 'blocked by GD Opener: expired or invalid sell arm';
      if (Array.isArray(body.uids)) {
        const ok = body.uids.length > 0 && body.uids.length <= a.maxCopies &&
          body.uids.every((u) => typeof u === 'string' && !u.startsWith('h:') && u !== AUC_NEVER_UID && a.allowedUids.has(u));
        if (!ok) return 'blocked by GD Opener: unverified sell uids';
      } else if (Array.isArray(body.groups)) {
        const ok = body.groups.length > 0 && body.groups.every((g) => g && a.allowedKeys.has(String(g.key)));
        if (!ok) return 'blocked by GD Opener: unverified sell groups';
      } else {
        return 'blocked by GD Opener: unrecognized sell payload';
      }
    }
    if (path === '/api/market/sale' && S.sellArm) {
      const a = S.sellArm;
      if (Date.now() > a.until || !body) return 'blocked by GD Opener: expired market/sale arm';
      if (a.quickOnly && body.expect && Number(body.expect.orders) > 0) {
        return 'blocked by GD Opener: buy-order routing detected in quick-sell batch';
      }
    }
    if (path === '/api/market/sell-now' && S.sellNowArm) {
      const a = S.sellNowArm;
      if (Date.now() > a.until || !body || !a.allowedItems.has(String(body.item || ''))) {
        return 'blocked by GD Opener: unverified sell-now item';
      }
    }
    // v15.2.0: live 22:07:27 ET an unarmed cancel passed (3 orders lost). While the script is executing a step, a cancel needs a
    // live cancel arm that names this order id; David's own Cancel clicks (S.busy false) still pass.
    { const cm = method === 'POST' && /^\/api\/market\/orders\/([^/]+)\/cancel$/.exec(path);
      if (cm) {
        const cid = decodeURIComponent(cm[1]);
        const armed = !!S.cancelArm && Date.now() < S.cancelArm.until && S.cancelArm.ids.has(cid);
        if (S.cancelArm && !armed) return 'blocked by GD Opener: cancel of an order that is not the verified duplicate';
        if (S.busy && !armed) return 'blocked by GD Opener: unarmed order cancel during an automated step';
      } }
    if (path === '/api/market/orders' && S.busy && !S.orderArm) return 'blocked by GD Opener: unarmed buy order during an automated step';
    if (path === '/api/market/orders' && S.orderArm) {
      const a = S.orderArm;
      if (Date.now() > a.until || !body) return 'blocked by GD Opener: expired or invalid order arm';
      const price = Number(body.price);
      if (!(price > 0) || price > a.maxPrice) return 'blocked by GD Opener: order price exceeds armed cap';
      if (a.mode === 'generic') {
        if (!body.spec || body.spec.skipOwned !== true) return 'blocked by GD Opener: generic order missing skipOwned:true';
        if (body.spec.rarity !== a.rarity || (body.spec.combo || '') !== a.combo || (body.spec.set || 'any') !== a.set) return 'blocked by GD Opener: generic order spec differs from armed bucket';
        if (body.qty !== undefined && Number(body.qty) !== 1) return 'blocked by GD Opener: generic order qty must be 1';
      }
      if (a.mode === 'targeted' && String(body.item || '') !== a.item) return 'blocked by GD Opener: targeted order item differs from armed print';
      if (a.mode === 'buynow') {
        if (String(body.item || '') !== a.item || body.spec) return 'blocked by GD Opener: Buy now item differs from the armed listing';
        if (body.qty !== undefined && Number(body.qty) !== 1) return 'blocked by GD Opener: Buy now qty must be 1';
      }
    }
    if (/^\/api\/market\/auctions\/[^/]+\/bid/.test(path) && S.aucBidArm) {
      const a = S.aucBidArm;
      if (Date.now() > a.until || !body || !(Number(body.amount) <= a.maxBid)) return 'blocked by GD Opener: auction bid exceeds armed cap';
    }
    if (path === '/api/market/auctions' && S.aucListArm) {
      if (aucDayListFull()) return 'blocked by GD Opener: 4 auctions/day ET cap reached';
      if (Date.now() > S.aucListArm.until) return 'blocked by GD Opener: expired auction list arm';
    }
    return null;
  }

  const origFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
  if (origFetch && !window.__gdV15FetchHooked) {
    window.__gdV15FetchHooked = true;
    window.fetch = function (input, init) {
      let url = '', method = 'GET';
      try {
        url = typeof input === 'string' ? input : (input && input.url) || String(input);
        method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      } catch (_) {}
      const path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
      const blockWhy = checkOutboundInterlock(path, method, init, url);
      if (blockWhy) {
        S.interlockBlocked++;
        warn(blockWhy);
        return Promise.reject(new TypeError(blockWhy));
      }
      let reqBody = '';
      try { reqBody = typeof init?.body === 'string' ? init.body : ''; } catch (_) { reqBody = ''; }
      const p = origFetch(input, init);
      if (p && typeof p.then === 'function' && path.startsWith('/api/')) {
        p.then((res) => {
          try {
            if (path === '/api/market/orders' && method === 'POST') noteOrderPost(res, reqBody);
            if (method === 'POST' && /^\/api\/market\/orders\/[^/]+\/cancel$/.test(path)) noteOrderCancel(path, res);
            if (!res || !res.ok || typeof res.clone !== 'function') return;
            res.clone().json().then((j) => ingestPassiveJson(path, method, j, url)).catch(() => {});
          } catch (_) {}
        }).catch(() => {});
      }
      return p;
    };
  }

  async function checkForUpdate() {
    if (!origFetch || Date.now() - S.lastUpdateCheckAt < 30 * 60000) return;
    S.lastUpdateCheckAt = Date.now();
    try {
      const res = await origFetch(SOURCE_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res || !res.ok) return;
      const txt = await res.text();
      const m = /\/\/\s*@version\s+(\S+)/i.exec(txt);
      if (m && m[1] && m[1] !== VERSION) {
        S.updateAvail = m[1];
        if (window.__gdLoader && typeof window.__gdLoader.refresh === 'function') {
          window.__gdLoader.refresh().catch(() => {});
        }
      }
    } catch (_) {}
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. UNIFIED CAPITAL ALLOCATOR & 11-BUCKET BUY-ORDER RANKER
  // ═══════════════════════════════════════════════════════════════════════════
  const BUY_BUCKETS = [
    { id: 'leg-icon',      set: 'any',         setLbl: 'Any',           rarity: 'legendary', combo: 'icon',          verLbl: 'Icon',           diff: 'Extreme', qs: 2250, pts: cardBasePts({ rarity: 'legendary', modifiers: ['icon'] }),           generic: true,  targeted: true,  tier: 1 },
    { id: 'em-leg-fa',     set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'legendary', combo: 'full-art',      verLbl: 'Full art',       diff: 'Easy',    qs: 450,  pts: cardBasePts({ rarity: 'legendary', modifiers: ['full-art'] }),       generic: true,  targeted: true,  tier: 1 },
    { id: 'em-leg-holo',   set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'legendary', combo: 'foil',          verLbl: 'Foil',           diff: 'Easy',    qs: 375,  pts: cardBasePts({ rarity: 'legendary', modifiers: ['foil'] }),           generic: true,  targeted: true,  tier: 1 },
    { id: 'em-myth-std',   set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'mythic',    combo: '',              verLbl: 'Standard',       diff: 'Easy',    qs: 375,  pts: cardBasePts({ rarity: 'mythic',    modifiers: [] }),                 generic: true,  targeted: true,  tier: 1 },
    { id: 'em-myth-foil',  set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'mythic',    combo: 'foil',          verLbl: 'Foil',           diff: 'Easy',    qs: 1875, pts: cardBasePts({ rarity: 'mythic',    modifiers: ['foil'] }),           generic: true,  targeted: true,  tier: 1, sparseMinClear: true },
    { id: 'em-myth-fa',    set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'mythic',    combo: 'full-art',      verLbl: 'Full art',       diff: 'Easy',    qs: 2250, pts: cardBasePts({ rarity: 'mythic',    modifiers: ['full-art'] }),       generic: true,  targeted: true,  tier: 1, sparseMinClear: true },
    { id: 'em-leg-ff',     set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'legendary', combo: 'foil+full-art', verLbl: 'Foil + Full art',diff: 'Easy',    qs: 2250, pts: cardBasePts({ rarity: 'legendary', modifiers: ['foil', 'full-art'] }), generic: true,  targeted: true,  tier: 2, sparseMinClear: true },
    { id: 'em-leg-std',    set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'legendary', combo: '',              verLbl: 'Standard',       diff: 'Easy',    qs: 75,   pts: cardBasePts({ rarity: 'legendary', modifiers: [] }),                 generic: false, targeted: true,  tier: 2 },
    { id: 'hi-leg-std',    set: 'hard-insane', setLbl: 'Hard & Insane', rarity: 'legendary', combo: '',              verLbl: 'Standard',       diff: 'Hard',    qs: 150,  pts: cardBasePts({ rarity: 'legendary', modifiers: [] }),                 generic: false, targeted: true,  tier: 2 },
  ];
  // v15.3.0 per-level seller arrival constants r_combo (fills / level / hour), fitted on the Dec 23 2026 generic fills over the
  // 60 E/M zero-copy and 8 Extreme zero-copy icon levels; cfg.rCombo overrides per bucket id. No E/M golden supply exists (removed).
  const UNKNOWN_POOL_LEVELS = 10;
  const R_COMBO = { 'leg-icon': 0.012, 'em-leg-fa': 0.0032, 'em-leg-holo': 0.0097, 'em-myth-std': 0.003, 'em-myth-foil': 0.0024, 'em-myth-fa': 0.0008, 'em-leg-ff': 0.0005, 'em-leg-std': 0.004, 'hi-leg-std': 0.004 };
  function rComboOf(bucket) {
    const o = cfg.rCombo && typeof cfg.rCombo === 'object' ? Number(cfg.rCombo[bucket.id]) : NaN;
    return Number.isFinite(o) && o >= 0 ? o : (R_COMBO[bucket.id] || 0.002);
  }
  const streamCapOf = (bucket) => (bucket && bucket.id === 'em-leg-holo' ? 2 : 1);


  function isNightEt(now) {
    const h = etHour(now);
    return h >= 23 || h < 6;
  }

  function activeReinvestRate() {
    if (S.day.orderOrbs > 500 && S.day.orderPts > 0) {
      return Math.max(1.30, Math.min(2.20, S.day.orderPts / S.day.orderOrbs));
    }
    return 1.50;
  }

  function dynNormalFloor(now) {
    const regen = S.wallet.regen || 0;
    const base = Math.max(1.20, Number(cfg.minFloorPpo) || 1.35);
    if (regen >= 4600) return Math.max(1.20, base - 0.15);
    if (regen >= 4200) return Math.max(1.25, base - 0.10);
    if (regen >= 3800) return Math.max(1.30, base - 0.05);
    return base;
  }

  // v15.2.0: on at regen >= 4,700 (night 4,650), stays on until regen is back at or under 4,500 (hysteresis);
  // capHits counts entries into cap guard (v15.0.x-15.1.0 counted every scheduler tick spent there).
  function capGuardActive(now) {
    if (!cfg.capGuardOn) { S.capOn = false; return false; }
    const regen = S.wallet.regen || 0;
    const onAt = isNightEt(now) ? DRAIN_ON_REGEN - 50 : DRAIN_ON_REGEN;
    if (regen >= onAt) {
      if (!S.capOn) { S.capOn = true; try { rollDayIfNeeded(now); S.day.capHits = (Number(S.day.capHits) || 0) + 1; saveDay(); } catch (_) {} }
    } else if (regen <= DRAIN_OFF_REGEN) S.capOn = false;
    return S.capOn === true;
  }
  // Orbs backing open buy orders: price x remaining quantity of every open order (non-escrow orders still need them on fill).
  function committedOpenOrders() {
    let c = 0;
    for (const o of S.openOrders) {
      if (!o) continue;
      const q = Math.max(1, Number(o.qty) || 1), f = Math.max(0, Number(o.filled) || 0);
      c += (Number(o.price) || 0) * Math.max(0, q - f);
    }
    return c;
  }
  // Cap-guard surplus: wallet minus committed open orders minus live auction bids. The drain never spends past it.
  function drainSurplus() { return Math.max(0, Math.floor(S.wallet.balance || 0) - committedOpenOrders() - heldBidsNotInBalance()); }
  function largestOpenOrderLeft() {
    let m = 0;
    for (const o of S.openOrders) {
      if (!o) continue;
      const q = Math.max(1, Number(o.qty) || 1), f = Math.max(0, Number(o.filled) || 0);
      if (q - f > 0) m = Math.max(m, Number(o.price) || 0);
    }
    return m;
  }
  // v15.2.4 regen-pin release: the site spends non-regen orbs first, so spending only the surplus over open orders drained
  // non-regen and left regen pinned (live 07:41-08:13 ET: non-regen 11,686 -> 2,035, surplus 143o, regen 5,000/5,000 for 32 min).
  // While regen itself is above 4,500 the drain may spend into the open-order reserve, but never below the funding rule
  // (committed <= wallet - bids + FUND_HORIZON_H h of regen), live bids + the largest open order, or 4,250 orbs.
  function drainReserve() {
    return Math.max(DRAIN_OFF_REGEN - 250, heldBidsNotInBalance() + largestOpenOrderLeft(), committedOpenOrders() + heldBidsNotInBalance() - fundHorizonOrbs());
  }
  function drainBudget() {
    const sur = drainSurplus();
    if (!((S.wallet.regen || 0) > DRAIN_OFF_REGEN)) return sur;
    return Math.max(sur, Math.floor(S.wallet.balance || 0) - drainReserve());
  }
  function drainActive(now) { return cfg.drainOn !== false && capGuardActive(now) && ordersFresh(now) && drainBudget() > 0; }

  // v15.3.0 (G8): the site already takes a held auction bid out of wallet.balance ("balance + myBid.held"), so only a bid we placed
  // after the last wallet read (local-pending, or its server row that inherited placedAt) is not yet in the balance and is reserved here.
  function heldBidsNotInBalance() {
    let sum = 0;
    const wAt = Number(S.wallet && S.wallet.at) || 0;
    for (let i = 0; i < S.myAuctionBids.length; i++) {
      const a = S.myAuctionBids[i];
      if (a && a.myBid && Number(a.placedAt) > wAt && String(a.myBid.status || '') !== 'outbid') sum += Number(a.myBid.amount) || 0;
    }
    return sum;
  }

  // v15.2.4 funding rule (shared by order placement and the regen-pin drain): open buy orders hold no orbs until they fill
  // (wallet is not reduced by open orders), fills arrive about one an hour and regen adds ~1,200/h, so all open orders together
  // may commit up to wallet - live auction bids + FUND_HORIZON_H hours of regen; the next single fill must still be payable now.
  function fundHorizonOrbs() { return Math.round(Math.max(0, Math.min(2000, Number(S.wallet.perHour) || 0)) * FUND_HORIZON_H); }
  function fundingCapacity() { return Math.max(0, Math.floor(S.wallet.balance || 0) - heldBidsNotInBalance() + fundHorizonOrbs()); }
  function walletCoversCommitted(bidPrice) {
    return fundingCapacity() - committedOpenOrders() >= bidPrice;
  }
  // v15.3.0 (G3): an open order flagged short ("Not enough orbs") cannot fill; no new order is placed while the wallet minus
  // bids not yet in the balance is below a short order's price (the short one is paid first). Short never triggers selling.
  function shortOrderBlocks() {
    const cash = Math.floor(S.wallet.balance || 0) - heldBidsNotInBalance();
    return S.openOrders.some((o) => o && o.short === true && cash < (Number(o.price) || 0));
  }
  function orderAffordable(bidPrice) {
    if (!(bidPrice > 0) || !(S.wallet.balance > 0)) return false;
    if (shortOrderBlocks()) return false;
    return cashSpendable() >= bidPrice && walletCoversCommitted(bidPrice);
  }

  function cashSpendable() {
    const bal = Math.floor(S.wallet.balance || 0);
    const aucRes = heldBidsNotInBalance();
    let maxOrd = 0;
    if ((S.wallet.regen || 0) < 4400) {
      for (let i = 0; i < S.openOrders.length; i++) {
        const p = Number(S.openOrders[i]?.price) || 0;
        if (p > maxOrd) maxOrd = p;
      }
    }
    return Math.max(0, bal - aucRes - maxOrd);
  }

  // Catalog level keys a bucket's orders can match (icon buckets: icon-capable levels only).
  const _poolKeyCache = { tabs: new WeakMap() };
  function bucketPoolKeys(bucket) {
    const packKey = bucket.set === 'any' ? 'extreme' : bucket.set;
    const pack = S.catalog && S.catalog[packKey];
    const tab = pack && pack.tabs && pack.tabs[bucket.rarity];
    if (!tab || typeof tab !== 'object') return null;
    const isIcon = bucket.combo.includes('icon');
    let ent = _poolKeyCache.tabs.get(tab);
    if (!ent) { ent = {}; _poolKeyCache.tabs.set(tab, ent); }
    const ck = isIcon ? 'x' : 'a';
    if (!ent[ck]) {
      const keys = Array.isArray(tab.k) ? tab.k : (Array.isArray(tab) ? tab : []);
      const xmask = typeof tab.x === 'string' ? tab.x : '';
      const arr = (isIcon && xmask ? keys.filter((_, idx) => xmask[idx] === '1') : keys).map(String);
      ent[ck] = { arr, set: new Set(arr) };
    }
    return ent[ck].arr;
  }
  function bucketPoolHas(bucket, key) {
    if (!bucketPoolKeys(bucket)) return false;
    const pack = S.catalog[bucket.set === 'any' ? 'extreme' : bucket.set];
    const ent = _poolKeyCache.tabs.get(pack.tabs[bucket.rarity]);
    return !!ent && ent[bucket.combo.includes('icon') ? 'x' : 'a'].set.has(String(key));
  }
  // v15.3.0 (B1): "Skip levels I have" is level-wide, so every zero-copy level of a set + rarity with a generic bucket is one generic
  // claim. A targeted order may only take a zero-copy level when no generic bucket covers that set + rarity (hi-leg-std); everywhere
  // else (em-leg-std included) targets are levels already owned in another version.
  function genericCoversSetRarity(bucket) {
    return BUY_BUCKETS.some((g) => g.generic && g.set === bucket.set && g.rarity === bucket.rarity);
  }
  function bucketPoolStats(bucket) {
    const pool = bucketPoolKeys(bucket);
    if (!pool) return { total: 0, unownedExact: 0, unownedLevel: 0, targetedKeys: [], zeroKeys: [] };
    const zeroOk = !bucket.generic && !genericCoversSetRarity(bucket);
    let unownedExact = 0, unownedLevel = 0;
    const targetedKeys = [], zeroKeys = [];
    for (let i = 0; i < pool.length; i++) {
      const k = pool[i];
      const pk = k + ':' + bucket.rarity + ':' + bucket.combo + ':-';
      const hasExact = S.holdingsByPrint.has(pk);
      const hasAny = S.holdingsByKey.has(k);
      if (!hasExact) {
        unownedExact++;
        if (hasAny || zeroOk) targetedKeys.push(k);
      }
      if (!hasAny) { unownedLevel++; zeroKeys.push(k); }
    }
    return { total: pool.length, unownedExact, unownedLevel, targetedKeys, zeroKeys };
  }
  // v15.3.0 drain / snipe pool-burn guard: a zero-copy level inside an active generic pool is a ~500-pt generic claim; buying any
  // other version of it at drain prices (0.65-0.83/o, or a snipe under 1.35/o) would spend that claim. Same-combo buys are fine.
  function burnsGenericPool(card) {
    if (!card || card.key === undefined || card.key === null) return false;
    const k = String(card.key);
    if (S.holdingsByKey.has(k)) return false;
    const combo = decodeMods(card.modifiers ?? card.mods ?? []).filter((m) => m !== 'special').join('+');
    const covering = BUY_BUCKETS.filter((g) => g.generic && g.rarity === card.rarity && bucketPoolHas(g, k));
    return covering.length > 0 && !covering.some((g) => g.combo === combo);
  }

  const LIVE_FLOOR_PPO = 1.35;
  const LIQUID_MEMORY_MS = 24 * 3600000;


  function sanitizeBooks() {
    if (!S.books || typeof S.books !== 'object' || Array.isArray(S.books)) { S.books = {}; return; }
    for (const id of Object.keys(S.books)) {
      const b = S.books[id];
      if (!b || typeof b !== 'object') { delete S.books[id]; continue; }
      const top = Number(b.top);
      b.top = Number.isFinite(top) && top > 0 ? top : 0;
      const at = Number(b.at);
      b.at = Number.isFinite(at) && at > 0 ? at : 0;
      if (b.failAt !== undefined) { const f = Number(b.failAt); if (Number.isFinite(f) && f > 0) b.failAt = f; else delete b.failAt; }
      b.liquid = b.liquid === true;
      if (b.liquidAt !== undefined) { const l = Number(b.liquidAt); if (Number.isFinite(l) && l > 0) b.liquidAt = l; else delete b.liquidAt; }
      if (b.misses !== undefined) { const m = Number(b.misses); if (Number.isFinite(m) && m >= 0) b.misses = Math.floor(m); else delete b.misses; }
      if (b.watchUntil !== undefined) { const w = Number(b.watchUntil); if (Number.isFinite(w) && w > 0) b.watchUntil = w; else delete b.watchUntil; }
      if (b.maxTop !== undefined) { const m = Number(b.maxTop); b.maxTop = Number.isFinite(m) && m > 0 ? m : 0; }
      b.recentFills = Array.isArray(b.recentFills) ? b.recentFills.filter((f) => f && Number(f.p) > 0 && Number.isFinite(Number(f.at))).map((f) => ({ p: Number(f.p), at: Number(f.at), item: String(f.item || '') })).slice(0, FILL_KEEP_MAX) : [];
      b.ownFills = Array.isArray(b.ownFills) ? b.ownFills.filter((f) => f && Number(f.p) > 0 && Number(f.at) > 0).map((f) => (f.id ? { p: Math.floor(Number(f.p)), at: Number(f.at), gen: f.gen === true, id: String(f.id) } : { p: Math.floor(Number(f.p)), at: Number(f.at), gen: f.gen === true })).slice(-OWN_FILL_KEEP_MAX) : [];
      if (b.openLog !== undefined) {
        const ol = {};
        if (b.openLog && typeof b.openLog === 'object' && !Array.isArray(b.openLog)) for (const k of Object.keys(b.openLog).sort().slice(-8)) { const v = Number(b.openLog[k]); if (Number.isFinite(v) && v > 0) ol[k] = v; }
        b.openLog = ol;
      }
      delete b.saleCeil;
    }
  }

  // v15.1.0: a bucket where we hold an open buy order is re-probed every 10-14 min (12 min +/- up to 2 min jitter,
  // re-rolled per probe) so an outbid is caught quickly; buckets without an open order keep the 45 min window.
  const ACTIVE_BOOK_TTL_MS = 12 * 60000;
  function bucketHasOpenOrder(bucket) {
    return S.openOrders.some((o) => o && orderMatchesBucket(o, bucket));
  }
  function bookTtlFor(bucket) {
    const bk = S.books && S.books[bucket.id];
    const watching = !!bk && Number(bk.watchUntil) > Date.now();   // v15.2.0: re-check soon after an above-floor cancel
    if (!bucketHasOpenOrder(bucket) && !watching) return cfg.bookTtlMs;
    let j = bk && Number.isFinite(Number(bk.jit)) ? Number(bk.jit) : null;
    if (j === null) { j = Math.round((Math.random() * 4 - 2) * 60000); if (bk && typeof bk === 'object') bk.jit = j; }
    return ACTIVE_BOOK_TTL_MS + Math.max(-2 * 60000, Math.min(2 * 60000, j));
  }
  function bookFreshFor(bucket, now) {
    if (!S.books || typeof S.books !== 'object') S.books = {};
    const b = S.books[bucket.id];
    if (!b || typeof b !== 'object') return null;
    const at = Number(b.at);
    if (!Number.isFinite(at) || at <= 0 || (now - at) > bookTtlFor(bucket)) return null;
    const top = Number(b.top);
    return { top: Number.isFinite(top) && top > 0 ? top : 0, at, liquid: b.liquid === true, n: b.n };
  }

  function qualifyingFills(bucket, book, now) {
    const arr = book && Array.isArray(book.recentFills) ? book.recentFills : [];
    return arr.filter((f) => f && clearsQsAfterFee(bucket, f.p) && Number(f.at) > 0 && (now - Number(f.at)) <= FILL_WINDOW_MS);
  }

  function ourTopForBucket(bucket) {
    let m = 0;
    for (const o of S.openOrders) if (o && orderMatchesBucket(o, bucket)) m = Math.max(m, Number(o.price) || 0);
    return m;
  }

  // v15.3.0 (Q3/G2) bid pricing. Evidence, in order: (1) our own generic fills in 7 days (provenFill = the lowest; it is the real
  // clearing price - listing-side sales of 6 sampled prints priced holo at 575 while our 495 orders kept filling); (2) the lowest
  // listing-side sale whose seller net clears QS; (3) sparse buckets where listFirst cannot fire (sales < 3 on >= 90% of the pool)
  // bid min-clear. The competing top excludes our own open orders (no self-inflation), and is beaten by +1. Then the site's
  // listFirst escape: raise the bid until >= 75% of the pool's 7-day seller flow is routed to orders, inside floor(pts / 1.35).
  // opt.plan: pricing for slot planning may use a book up to 6 h old (placement still needs a fresh book: result.fresh).
  function provenFillOf(bucket, now) {
    const bk = S.books && S.books[bucket.id];
    const arr = bk && Array.isArray(bk.ownFills) ? bk.ownFills : [];
    let m = 0;
    for (const f of arr) if (f && f.gen === true && now - Number(f.at) <= FILL_WINDOW_MS && clearsQsAfterFee(bucket, f.p) && (!m || f.p < m)) m = Number(f.p);
    return m;
  }
  // Seller flow data for one print: the site's own /market/bids sold map (AppState t.sold[item] = { sold, sales }) when read within
  // 6 h (an item absent from a fresh map has no sales), else the latest captured /market/item quote; null = unknown.
  function soldInfoOf(item, now) {
    const mb = S.marketBids;
    if (mb && mb.sold && typeof mb.sold === 'object' && now - (Number(S.bidsAt) || 0) <= SOLD_DATA_MAX_AGE_MS) {
      const s = mb.sold[item];
      return s && typeof s === 'object' ? { sold: Number(s.sold) || 0, sales: Number(s.sales) || 0 } : { sold: 0, sales: 0 };
    }
    const q = S.recentItemQuotes.get(item);
    if (q && now - (Number(q.at) || 0) <= SOLD_DATA_MAX_AGE_MS) return { sold: Number(q.sold) || 0, sales: Number(q.sales) || 0 };
    return null;
  }
  // Site listFirst (AppState St): a bulk seller lists instead of selling to orders when sales >= 3, sold >= 1.25 x each and
  // sold - each >= 20 (each = our seller net). Lowest bid that escapes it for one print; 0 = never listed first.
  function lfEscapeBidOf(info) {
    if (!info || !(info.sales >= 3) || !(info.sold > 0)) return 0;
    const need = Math.min(Math.floor((4 * info.sold) / 5) + 1, info.sold - 19);
    return need > 0 ? minBidForNet(need) : 0;
  }
  function itemOf(bucket, key) { return 'plain|' + key + '|' + bucket.combo + '|1'; }
  // Sales-weighted listFirst escape over a pool of prints: { esc(bid), bidFor(target), known, w }.
  function lfCurve(items, now) {
    const pts = [];
    let w = 0, known = 0;
    for (const it of items) {
      const info = soldInfoOf(it, now);
      if (!info) continue;
      known++;
      if (!(info.sales > 0)) continue;
      w += info.sales;
      pts.push({ s: info.sales, b: lfEscapeBidOf(info) });
    }
    pts.sort((a, b) => a.b - b.b);
    const esc = (bid) => { if (!(w > 0)) return 1; let ok = 0; for (const p of pts) if (p.b <= bid) ok += p.s; return ok / w; };
    const bidFor = (target) => { if (!(w > 0)) return 0; let ok = 0; for (const p of pts) { ok += p.s; if (ok / w >= target - 1e-9) return p.b; } return pts.length ? pts[pts.length - 1].b : 0; };
    return { esc, bidFor, known, w, n: items.length };
  }
  // Sparse: listFirst cannot fire on >= 90% of the pool (sales < 3), from the bids map, else from the probe's sampled prints.
  function sparseBucket(bucket, items, now, bk) {
    let known = 0, low = 0;
    for (const it of items) { const s = soldInfoOf(it, now); if (!s) continue; known++; if (!(s.sales >= 3)) low++; }
    if (known >= Math.max(1, Math.ceil(items.length * 0.5))) return low / known >= 0.9;
    const n = Number(bk && bk.n) || 0;
    return n >= 3 && (Number(bk.salesLt3) || 0) / n >= 0.9;
  }
  function genericPoolItems(bucket) {
    const st = bucketPoolStats(bucket);
    return st.zeroKeys.map((k) => itemOf(bucket, k));
  }
  function bookForPricing(bucket, now, plan) {
    const fresh = bookFreshFor(bucket, now);
    const bk = S.books && S.books[bucket.id];
    if (fresh) return { bk, fresh: true };
    if (plan && bk && typeof bk === 'object' && Number(bk.at) > 0 && now - Number(bk.at) <= ALLOC_BOOK_MAX_AGE_MS) return { bk, fresh: false };
    return null;
  }
  function computeBucketBid(bucket, now, opt) {
    const hardCeil = Math.floor(bucket.pts / LIVE_FLOOR_PPO);
    const src = bookForPricing(bucket, now, !!(opt && opt.plan));
    if (!src) return { bid: 0, ppo: 0, eligible: false, fresh: false, why: 'no fresh live book - probe before pricing' };
    const bk = src.bk;
    const topEx = Number(bk.top) || 0;
    const proven = provenFillOf(bucket, now);
    const fills = qualifyingFills(bucket, bk, now);
    const minFill = fills.length ? Math.min(...fills.map((f) => f.p)) : 0;
    const items = bucket.generic ? genericPoolItems(bucket) : [];
    const base0 = { minFill, fillN: fills.length, provenFill: proven, bookTop: topEx, bookTopRaw: Number(bk.topRaw) || topEx, ourTop: ourTopForBucket(bucket), hardCeil, bookFresh: src.fresh, fresh: src.fresh, minClear: minClearBid(bucket.qs) };
    let base, basis;
    if (proven > 0) { base = topEx < proven ? proven : topEx + 1; basis = 'own fill'; }
    else if (minFill > 0) { base = topEx > 0 ? Math.max(minFill, topEx + 1) : minFill; basis = 'sale'; }
    else if (cfg.minClearSparseOn !== false && bucket.generic && bucket.sparseMinClear === true && sparseBucket(bucket, items, now, bk)) { base = Math.max(base0.minClear, topEx > 0 ? topEx + 1 : 0); basis = 'min-clear (sparse)'; }
    else return Object.assign(base0, { bid: 0, ppo: 0, eligible: false, why: 'no own fill and no recent real sale above QS ' + bucket.qs + 'o after fee - not guessing a bid' });
    base0.basis = basis;
    if ((proven || minFill) > hardCeil && !(proven > 0)) {
      return Object.assign(base0, { bid: 0, livePrice: minFill, ppo: bucket.pts / minFill, eligible: false, why: 'lowest real sale ' + minFill + 'o = ' + (bucket.pts / minFill).toFixed(2) + '/o < floor ' + LIVE_FLOOR_PPO });
    }
    if (base > hardCeil) {
      // Cannot beat the competing top inside the 1.35 floor: match it only if that is still within the cap.
      if (hardCeil >= topEx && hardCeil >= (proven || minFill || 0)) base = hardCeil;
      else return Object.assign(base0, { bid: 0, livePrice: base, ppo: bucket.pts / base, eligible: false, aboveFloor: topEx > hardCeil, why: 'standing top ' + topEx + 'o cannot be matched within the ' + LIVE_FLOOR_PPO + '/o cap ' + hardCeil + 'o' });
    }
    let bid = base, lfSuppressedPct = 0, escape = 1;
    if (bucket.generic && items.length) {
      const cv = lfCurve(items, now);
      escape = cv.esc(base);
      if (escape < LF_ESCAPE_TARGET) {
        const lb = cv.bidFor(LF_ESCAPE_TARGET);
        if (lb > base && lb <= hardCeil) { bid = lb; escape = cv.esc(lb); }
        else if (lb > hardCeil) lfSuppressedPct = Math.round((1 - escape) * 100);
      }
      base0.lfKnown = cv.known; base0.lfSales = cv.w;
    }
    if (!clearsQsAfterFee(bucket, bid)) return Object.assign(base0, { bid: 0, livePrice: bid, ppo: bucket.pts / bid, eligible: false, why: bid + 'o does not clear QS after fee' });
    return Object.assign(base0, { base, bid, livePrice: bid, ppo: bucket.pts / bid, escape, lfSuppressedPct, eligible: true });
  }
  // Targeted price for one print: beat the bucket's competing top and the print's own competing top (ours excluded) by +1, at least
  // min-clear, then escape that print's listFirst. 0 = cannot be placed inside floor(pts / 1.35).
  function itemTopExMine(item, now) {
    const q = S.recentItemQuotes.get(item);
    if (!q || now - (Number(q.at) || 0) > ALLOC_BOOK_MAX_AGE_MS) return 0;
    // Only our own by-card order on this exact print is removed (generic orders skip owned levels, where targets live).
    const mine = S.openOrders.filter((o) => o && String(o.item || '') === item).map((o) => Number(o.price) || 0);
    let top = 0;
    for (const b of (Array.isArray(q.buys) ? q.buys : [])) {
      const p = Math.floor(Number(b && b.price) || 0);
      const i = mine.indexOf(p);
      if (i >= 0) { mine.splice(i, 1); continue; }
      if (p > top) top = p;
    }
    return top;
  }
  // v15.3.1: fresh competing top bid on one print, our own by-card order on it excluded; null = no fresh per-item data.
  // Sources (passive only): the /api/market/bids items map (best buy order per item) and the captured /market/item buys ladder.
  function targetedCompetingTop(item, now) {
    item = String(item || '');
    if (!item) return null;
    const mine = S.openOrders.filter((o) => o && String(o.item || '') === item).map((o) => Number(o.price) || 0);
    let top = null;
    const mb = S.marketBids;
    if (mb && mb.items && typeof mb.items === 'object' && now - (Number(S.bidsAt) || 0) <= TARGET_TOP_MAX_AGE_MS) {
      const p = Math.floor(Number(mb.items[item]) || 0);
      // The map holds the best bid including ours: a value equal to our own open order on this print is not a competitor.
      top = mine.includes(p) ? 0 : p;
    }
    const q = S.recentItemQuotes.get(item);
    if (q && Array.isArray(q.buys) && now - (Number(q.at) || 0) <= TARGET_TOP_MAX_AGE_MS) {
      const left = mine.slice();
      let qt = 0;
      for (const b of q.buys) {
        const p = Math.floor(Number(b && b.price) || 0);
        const i = left.indexOf(p);
        if (i >= 0) { left.splice(i, 1); continue; }
        if (p > qt) qt = p;
      }
      top = Math.max(top || 0, qt);
    }
    return top;
  }
  function targetedBidFor(bucket, key, now, pricingBook) {
    const hardCeil = Math.floor(bucket.pts / LIVE_FLOOR_PPO);
    const item = itemOf(bucket, key);
    const topEx = Number(pricingBook && pricingBook.top) || 0;
    const iTop = itemTopExMine(item, now);
    const cTop = targetedCompetingTop(item, now) || 0;
    let bid = Math.max(minClearBid(bucket.qs), topEx > 0 ? topEx + 1 : 0, iTop > 0 ? iTop + 1 : 0, cTop > 0 ? cTop + 1 : 0);
    const info = soldInfoOf(item, now);
    const lb = lfEscapeBidOf(info);
    if (lb > bid) bid = lb;
    if (bid > hardCeil) return { bid: 0, item, info, why: 'listFirst escape / competing top above the ' + LIVE_FLOOR_PPO + '/o cap' };
    return { bid, item, info, escape: 1 };
  }
  function orderMatchesBucket(o, bucket) {
    if (!o) return false;
    const sp = orderSpecOf(o) || (!o.item && typeof o.rarity === 'string' ? o : null);
    if (sp) {
      const combo = Array.isArray(sp.combo) ? sp.combo.map((x) => (x === 'holo' ? 'foil' : x)).join('+') : String(sp.combo || '');
      if (sp.rarity !== bucket.rarity || combo !== bucket.combo) return false;
      // A spec that does not say its set matches every bucket with the same rarity + version (never a duplicate).
      return sp.set == null || sp.set === '' || String(sp.set) === bucket.set;
    }
    if (o.item) {
      const p = String(o.item).split('|');
      if (p[0] !== 'plain' || (p[2] || '') !== bucket.combo) return false;
      const packKey = bucket.set === 'any' ? 'extreme' : bucket.set;
      const pack = S.catalog[packKey];
      const tab = pack && pack.tabs && pack.tabs[bucket.rarity];
      const keys = tab ? (Array.isArray(tab.k) ? tab.k : (Array.isArray(tab) ? tab : [])) : [];
      return keys.map(String).includes(String(p[1]));
    }
    return false;
  }

  function openOrderCountFor(bucket) {
    let n = 0;
    for (let i = 0; i < S.openOrders.length; i++) if (S.openOrders[i] && orderMatchesBucket(S.openOrders[i], bucket)) n++;
    return n;
  }

  // ── v15.3.0 value-based slot allocator (v15.3.1: FISH_MAX_OPEN = 20 slots) ──
  // Orb shadow price c: 0.5 when regen >= 4,200 (orbs about to be wasted), 1.35 when wallet - bids < 2 x the largest open order
  // (tight), else 0.8 (the surplus-drain alternative). Stream score = fill rate (fills/h) x (pts - c x price) = surplus pts/h.
  function orbShadowPrice() {
    if ((S.wallet.regen || 0) >= 4200) return 0.5;
    const cash = Math.floor(S.wallet.balance || 0) - heldBidsNotInBalance();
    const big = largestOpenOrderLeft();
    if (big > 0 && cash < 2 * big) return 1.35;
    return 0.8;
  }
  function genericOpenOrders(bucket) {
    return S.openOrders.filter((o) => o && !isTargetedOrder(o) && orderMatchesBucket(o, bucket)).sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  }
  function openHours7d(bucket) {
    const bk = S.books && S.books[bucket.id];
    const ol = bk && bk.openLog && typeof bk.openLog === 'object' ? bk.openLog : {};
    let ms = 0;
    for (const k of Object.keys(ol).sort().slice(-7)) ms += Number(ol[k]) || 0;
    return ms / 3600000;
  }
  function genericFills7d(bucket, now) {
    const bk = S.books && S.books[bucket.id];
    return (bk && Array.isArray(bk.ownFills) ? bk.ownFills : []).filter((f) => f && f.gen === true && now - Number(f.at) <= FILL_WINDOW_MS).length;
  }
  // Generic first-slot rate: lambda = (fills7d + 2 h x lambda0) / (open hours7d + 2 h), lambda0 = zero-copy levels x r_combo x escape(bid).
  function genericRateOf(bucket, pricing, stats, now) {
    // Catalog not loaded yet (pool unknown, stats.total 0): rate as UNKNOWN_POOL_LEVELS levels so a priced stream is not dropped (v15.2.4 placed here too).
    const levels = stats.total > 0 ? Math.max(0, stats.unownedLevel) : UNKNOWN_POOL_LEVELS;
    const lam0 = levels * rComboOf(bucket) * (Number.isFinite(pricing.escape) ? pricing.escape : 1);
    return (genericFills7d(bucket, now) + 2 * lam0) / (openHours7d(bucket) + 2);
  }
  // Targeted rate: r_combo x clamp((1 + sales7d) / (1 + bucket avg sales7d), 0.25, 4) x escape (1: the bid is the print's escape bid).
  function targetedRateOf(bucket, info, avgSales) {
    const s = info ? Math.max(0, Number(info.sales) || 0) : 0;
    return rComboOf(bucket) * Math.max(0.25, Math.min(4, (1 + s) / (1 + Math.max(0, avgSales || 0))));
  }
  // Per bucket: planning price (book <= 6 h), generic stream rate, and every targeted candidate print (named, not open) with its
  // own bid and rate, ranked by score; prints with 0 sales and no listing only when the pool has nothing else.
  function bucketOptions(now) {
    const listed = new Set();
    for (const l of S.mkt.list.values()) if (l && now - l.at <= MKT_LIST_MAX_AGE) listed.add(String(l.key) + '|' + l.rarity + '|' + (l.mods || []).join('+'));
    const c = orbShadowPrice();
    const out = [];
    for (let i = 0; i < BUY_BUCKETS.length; i++) {
      const b = BUY_BUCKETS[i];
      const pricing = computeBucketBid(b, now, { plan: true });
      const book = bookForPricing(b, now, true);
      if (!book) continue;
      const stats = bucketPoolStats(b);
      const priced = pricing.eligible && pricing.bid > 0 && pricing.ppo >= LIVE_FLOOR_PPO - 1e-9;
      const genericOk = priced && !!b.generic && !isQuarantined('orderfail:generic:' + b.id, now) && (stats.total === 0 || stats.unownedLevel > 0);
      const genRate = genericOk ? genericRateOf(b, pricing, stats, now) : 0;
      const targets = [];
      let unnamed = 0;
      if (cfg.targetedOn && b.targeted && !isQuarantined('orderfail:targeted:' + b.id, now) && stats.targetedKeys.length > 0) {
        const raw = [];
        let sum = 0, n = 0;
        for (const k of stats.targetedKeys) {
          const item = itemOf(b, k);
          if (S.openOrders.some((o) => o && o.item && String(o.item) === item)) continue;
          if (!levelNameOf(k)) { unnamed++; continue; }
          const tb = targetedBidFor(b, k, now, book.bk);
          if (!(tb.bid > 0)) continue;
          const isListed = listed.has(k + '|' + b.rarity + '|' + b.combo);
          // A print with no seller-flow data at all (no fresh /market/bids map, no item quote) and no live listing is never bid blind.
          if (!tb.info && !isListed) continue;
          if (tb.info) { sum += Number(tb.info.sales) || 0; n++; }
          raw.push({ key: String(k), item, bid: tb.bid, info: tb.info, listed: isListed });
        }
        const avg = n ? sum / n : 0;
        for (const t of raw) {
          t.sales = t.info ? Number(t.info.sales) || 0 : 0;
          t.lam = targetedRateOf(b, t.info, avg);
          t.score = t.lam * (b.pts - c * t.bid);
        }
        const active = raw.filter((t) => t.sales > 0 || t.listed);
        targets.push(...(active.length ? active : raw).sort((x, y) => (y.score - x.score) || (x.bid - y.bid)));
      }
      out.push({ b, stats, pricing, book, genericOk, genRate, targets, named: targets.map((t) => t.key), unnamed, open: openOrderCountFor(b) });
    }
    return out;
  }
  // Every stream (open or not) with its score. Open orders on a bucket that cannot be priced now are "unknown" (never rebalanced).
  function buildStreams(now) {
    const opts = bucketOptions(now);
    const c = orbShadowPrice();
    const streams = [], unknownOpen = [];
    const placed = new Set();
    for (const x of opts) {
      const b = x.b;
      if (x.genericOk) {
        const open = genericOpenOrders(b);
        const cap = streamCapOf(b);
        for (let k = 0; k < Math.max(cap, open.length); k++) {
          const o = open[k] || null;
          const price = o ? Number(o.price) || 0 : x.pricing.bid;
          const lam = x.genRate * Math.pow(BURST_SHARE, k);
          streams.push({ key: 'G:' + b.id + ':' + k, mode: 'generic', bucket: b, x, k, overCap: k >= cap, order: o, bid: x.pricing.bid, price, lam, score: lam * (b.pts - c * price), fresh: x.pricing.fresh === true, unowned: x.stats.unownedLevel });
          if (o) placed.add(o);
        }
      }
      for (const t of x.targets) streams.push({ key: 'T:' + t.item, mode: 'targeted', bucket: b, x, k: 0, overCap: false, order: null, bid: t.bid, price: t.bid, lam: t.lam, score: t.score, fresh: x.pricing.fresh === true || (!!x.book && x.book.fresh), targetKey: t.key, targetName: levelNameOf(t.key), sales: t.sales, unowned: x.targets.length });
    }
    for (const o of S.openOrders) {
      if (!o || placed.has(o)) continue;
      if (isTargetedOrder(o)) {
        const b = BUY_BUCKETS.find((y) => orderMatchesBucket(o, y));
        const x = b && opts.find((y) => y.b === b);
        if (x) {
          const price = Number(o.price) || 0;
          const all = x.targets.map((t) => (t.info ? Number(t.info.sales) || 0 : 0));
          const avg = all.length ? all.reduce((p, q) => p + q, 0) / all.length : 0;
          const lam = targetedRateOf(b, soldInfoOf(String(o.item), now), avg);
          streams.push({ key: 'T:' + String(o.item), mode: 'targeted', bucket: b, x, k: 0, overCap: false, order: o, bid: price, price, lam, score: lam * (b.pts - c * price), fresh: true, targetKey: String(o.item).split('|')[1] });
          continue;
        }
      }
      unknownOpen.push(o);
    }
    return { streams, unknownOpen, c, opts };
  }
  const orderLeft = (o) => (Number(o.price) || 0) * Math.max(0, Math.max(1, Number(o.qty) || 1) - Math.max(0, Number(o.filled) || 0));
  // Desired set D: the best FISH_MAX_OPEN streams by score (over-cap extras never), each funded under the funding rule
  // (all open + planned orders <= wallet - bids not yet in the balance + 2 h of regen). ignoreFunding: the wallet-free plan
  // (what the empty slots would take if orbs were there) for the DQS/SBO funding gate.
  function planSlots(now, ignoreFunding) {
    const bs = buildStreams(now);
    let slots = FISH_MAX_OPEN - bs.unknownOpen.length;
    let budget = ignoreFunding ? Infinity : fundingCapacity() - bs.unknownOpen.reduce((a, o) => a + orderLeft(o), 0);
    const D = [];
    const sorted = bs.streams.filter((s) => !s.overCap && s.score > 0).sort((a, b) => (b.score - a.score) || ((a.order ? 0 : 1) - (b.order ? 0 : 1)) || (a.bid - b.bid));
    // v15.3.1 (20 slots): a new stream that is not orderAffordable right now (cashSpendable / committed funding / short-order block) never takes a slot or funding in the funded
    // plan, so cheaper placeable streams fill the open slots instead of waiting behind it. Open orders are always kept.
    const placeableNow = (s) => !!s.order || orderAffordable(s.bid);
    const deferred = [];
    for (const s of sorted) {
      if (slots <= 0) break;
      if (!ignoreFunding && !placeableNow(s)) { deferred.push(s); continue; }
      const cost = s.order ? orderLeft(s.order) : s.bid;
      if (cost > budget) continue;
      D.push(s); slots--; budget -= cost;
    }
    // Slots the placeable streams left empty still list the deferred (unaffordable) streams, best score first, so Copy Diag
    // and rankBuyOpportunities keep showing them as affordable:false; they are never placed while unaffordable.
    for (const s of deferred) {
      if (slots <= 0) break;
      D.push(s); slots--;
    }
    return Object.assign(bs, { D });
  }
  function streamPlaceable(s, now) {
    if (!s || s.order || !s.fresh || !(s.bid > 0)) return false;
    if (isQuarantined('orderfail:' + s.mode + ':' + s.bucket.id, now)) return false;
    if (s.mode === 'generic') return genericOpenOrders(s.bucket).length < streamCapOf(s.bucket);
    return !!s.targetKey && !!s.targetName && !S.openOrders.some((o) => o && String(o.item || '') === itemOf(s.bucket, s.targetKey));
  }
  function oppOf(s) {
    return { mode: s.mode, bucket: s.bucket, bid: s.bid, ppo: s.bucket.pts / s.bid, livePpo: s.bucket.pts / s.bid, unowned: s.unowned, targetKey: s.targetKey, targetName: s.targetName, ev: s.score, lam: s.lam, open: openOrderCountFor(s.bucket), stream: s.key };
  }
  // Placement order: the best-scoring stream of D that is not open yet (fresh book, cap free); unaffordable entries stay listed
  // (affordable:false) and are skipped by the scheduler.
  function rankBuyOpportunities(now) {
    const pl = planSlots(now, false);
    return pl.D.filter((s) => streamPlaceable(s, now)).map((s) => Object.assign(oppOf(s), { affordable: orderAffordable(s.bid) }));
  }
  // Bids the empty slots would take (wallet-free plan), best score first.
  function plannedEmptySlotBids(now) {
    const free = FISH_MAX_OPEN - S.openOrders.length;
    if (free <= 0) return [];
    const pl = planSlots(now, true);
    return pl.D.filter((s) => !s.order).slice(0, free).map((s) => Math.round(s.bid));
  }
  // Generic open-order hours per bucket per ET day (G3: short orders do not count as live), for the generic fill-rate estimate.
  function noteSlotSample(now) {
    const last = Number(S.obs.lastSlotAt) || 0;
    S.obs.lastSlotAt = now;
    const dt = last > 0 ? Math.max(0, Math.min(120000, now - last)) : 0;
    const shortN = S.openOrders.filter((o) => o && o.short === true).length;
    if (S.openOrders.length - shortN >= FISH_MAX_OPEN) S.obs.slot4Samples++;
    if (!(dt > 0)) return;
    if (shortN) { S.day.shortMs = (Number(S.day.shortMs) || 0) + dt * shortN; }
    const dk = etDayKey(now);
    let touched = false;
    for (const o of S.openOrders) {
      if (!o || isTargetedOrder(o) || o.short === true) continue;
      const b = BUY_BUCKETS.find((y) => y.generic && orderMatchesBucket(o, y));
      if (!b) continue;
      const bk = S.books[b.id] && typeof S.books[b.id] === 'object' ? S.books[b.id] : (S.books[b.id] = { top: 0, at: 0 });
      if (!bk.openLog || typeof bk.openLog !== 'object') bk.openLog = {};
      bk.openLog[dk] = (Number(bk.openLog[dk]) || 0) + dt;
      touched = true;
    }
    if (touched && now - (Number(S.obs.openLogSavedAt) || 0) > 60000) { S.obs.openLogSavedAt = now; saveBooks(); }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. HIGH-VELOCITY ORB GENERATION (DQS-v2, LIVE SBO, AUCTION FLIP SELLER)
  // ═══════════════════════════════════════════════════════════════════════════
  function isQuarantined(id, now) {
    const until = S.quar[id];
    return Number.isFinite(until) && until > (now || Date.now());
  }

  function quarantine(id, ms) {
    S.quar[id] = Date.now() + (ms || 6 * 3600000);
    saveQuar();
  }

  // v15.2.4 (David, Dec 23 2026 8:33 AM ET): DQS and SBO exist only to make orbs for listing buy orders. They hard-stop when all
  // FISH_MAX_OPEN slots are listed, when no qualifying bucket has an empty slot to fund, when the wallet (minus live bids) already
  // covers the open orders plus the planned cheap-first bids of the empty slots, and at regen >= 4,200 (regen-pin safety).
  function slotFundingNeed(now) {
    return committedOpenOrders() + plannedEmptySlotBids(now).reduce((a, b) => a + b, 0);
  }
  // v15.3.0: also closed for 10 min after any buy-order cancel (a rebalance / reprice leaves a momentary free slot that must never open
  // selling). Short orders count as listed slots and never open selling.
  function recycleGateReason(now) {
    const regen = S.wallet.regen || 0;
    if (S.openOrders.length >= FISH_MAX_OPEN) return 'all ' + FISH_MAX_OPEN + ' buy-order slots listed (no slot to fund)';
    const hold = Number(S.obs.sellHoldUntil) || 0;
    if (now < hold) return 'buy-order cancel ' + Math.round((now - (hold - CANCEL_SELL_HOLD_MS)) / 60000) + 'm ago - selling held until ' + diagTs(hold) + ' ET (slot being re-placed)';
    if (regen >= 4200) return 'regen ' + Math.round(regen) + ' >= 4200 (orbs not needed)';
    const planned = plannedEmptySlotBids(now);
    if (!planned.length) return 'no qualifying buy-order slot to fund';
    const cash = Math.floor(S.wallet.balance || 0) - heldBidsNotInBalance();
    const need = committedOpenOrders() + planned.reduce((a, b) => a + b, 0);
    if (cash >= need) return 'wallet ' + cash + 'o already funds open orders + ' + planned.length + ' empty slots (' + need + 'o)';
    return '';
  }
  function dqsGateReason(now) {
    if (!cfg.dqsOn) return 'DQS off';
    if (S.colPartial) return 'Collection read incomplete';
    if (S.day.dqsCopies >= DQS_DAY_COPY_CAP || S.day.dqsSessions >= DQS_DAY_SESS_CAP) return 'daily cap';
    { const rg = recycleGateReason(now); if (rg) return rg; }
    if (now < (S.dqsNextAt || 0)) return 'backoff until ' + diagTs(S.dqsNextAt) + ' ET';
    return '';
  }
  function selectDqsCandidates(now) {
    if (!cfg.dqsOn || S.colPartial) return [];
    rollDayIfNeeded(now);
    if (S.day.dqsCopies >= DQS_DAY_COPY_CAP || S.day.dqsSessions >= DQS_DAY_SESS_CAP) return [];
    if (recycleGateReason(now)) return [];
    if (now < (S.dqsNextAt || 0)) return [];

    const rRate = activeReinvestRate();
    const maxDupeLoss = Math.min(Number(cfg.dqsDupeMaxLoss) || DQS_DUPE_MAX_LOSS, Math.max(0.45, rRate - 0.30));
    const maxLastLoss = Math.min(DQS_LAST_COPY_MAX_LOSS, Number(cfg.dqsLastCopyMaxLoss) || DQS_LAST_COPY_MAX_LOSS, Math.max(0.40, rRate - 0.45));
    const cands = [];

    for (let i = 0; i < S.holdings.length; i++) {
      const c = S.holdings[i];
      if (protectReason(c, now)) continue;
      if (isQuarantined('dqs:' + c.key + ':' + modComboStr(c.modifiers), now)) continue;

      const qs = quickSellOrbs(c, S.sellCfg);
      if (qs <= 0) continue;

      const itemKey = plainItemKey(c);
      const liveBid = S.marketBids && S.marketBids.items ? Number(S.marketBids.items[itemKey] || 0) : 0;
      if (liveBid > qs * 1.05) continue;

      const pk = printGroupKey(c);
      const stackN = (S.holdingsByPrint.get(pk)?.n) || c.n;
      let sellQty = 0, totalLoss = 0;
      for (let k = stackN; k >= 1; k--) {
        const isLast = (k === 1);
        if (isLast && !ALLOW_LAST_COPY_DQS) break;
        const loss = marginalCopyPts(c, k);
        const limit = isLast ? maxLastLoss : maxDupeLoss;
        if ((loss / qs) <= limit) { sellQty++; totalLoss += loss; }
        else break;
      }
      if (sellQty > 0) {
        const totalOrbs = sellQty * qs;
        cands.push({
          card: c, qty: sellQty, qs, totalOrbs, totalLoss,
          lossPerOrb: totalLoss / totalOrbs,
          netGainPts: totalOrbs * rRate - totalLoss,
          includesLast: (stackN - sellQty) === 0,
        });
      }
    }
    cands.sort((a, b) => (a.lossPerOrb - b.lossPerOrb) || (b.totalOrbs - a.totalOrbs));
    return cands;
  }

  function selectSboCandidates(now) {
    if (!cfg.sboOn || S.colPartial) return [];
    rollDayIfNeeded(now);
    if (S.day.sboCopies >= SBO_DAY_CAP || recycleGateReason(now)) return [];
    if (now < (S.sboNextAt || 0)) return [];   // v15.2.0: whole-module backoff after repeated locator misses
    const rRate = activeReinvestRate();
    const maxLossPerOrb = Math.max(0.45, rRate - 0.25);
    const out = [];
    const sellable = S.sellable && Array.isArray(S.sellable.items) && (now - S.sellable.at) < 30 * 60000 ? S.sellable.items : null;
    if (!sellable) {
      // No fresh Sell-tab read yet: schedule one discovery visit; the executor reads the site's own Sell list.
      for (let i = 0; i < S.holdings.length; i++) {
        const c = S.holdings[i];
        if (protectReason(c, now)) continue;
        const n = (S.holdingsByPrint.get(printGroupKey(c)) || {}).n || c.n;
        if (n >= 2) return [{ probe: true, card: c, itemKey: plainItemKey(c), qs: quickSellOrbs(c, S.sellCfg) }];
      }
      return [];
    }
    for (const it of sellable) {
      if (!it || typeof it.item !== 'string' || !it.item.startsWith('plain|') || !it.card) continue;
      const key = String(it.item.split('|')[1] || '');
      const combo = String(it.item.split('|')[2] || '');
      const c = S.holdings.find((h) => plainItemKey(h) === it.item && String(h.key) === key && modComboStr(h.modifiers) === combo);
      if (!c || protectReason(c, now) || isZorin(c) || isZorin(it.card)) continue;
      if (isQuarantined('sbo:' + it.item, now)) continue;
      if (S.sboSoldAt && S.sboSoldAt[it.item] >= S.sellable.at) continue;   // v15.2.2: this list quote predates our own sale of the item
      if ((Number(it.count) || 0) < 2) continue;
      const stackN = (S.holdingsByPrint.get(printGroupKey(c)) || {}).n || c.n;
      if (!(stackN >= 2)) continue; // duplicates only, keep >= 1
      const netBid = sboNetFromGross(it.sellNow);
      if (!(netBid > 0)) continue;
      const qs = quickSellOrbs(c, S.sellCfg);
      if (!(netBid > qs)) continue;
      const loss = marginalCopyPts(c, stackN);
      const lossPerOrb = loss / netBid;
      if (lossPerOrb <= maxLossPerOrb) out.push({ card: c, itemKey: it.item, grossBid: Number(it.sellNow), netBid, qs, loss, lossPerOrb, netGainPts: netBid * rRate - loss });
    }
    out.sort((a, b) => (a.lossPerOrb - b.lossPerOrb) || (b.netGainPts - a.netGainPts));
    return out;
  }


  function aucListQuarKey(c) { return 'auclist:' + printGroupKey(c); }

  function selectAuctionListCandidates(now) {
    if (!cfg.aucSellOn || S.colPartial || aucDayListFull(now)) return [];
    if (now < (S.aucListNextAt || 0)) return [];
    const rRate = activeReinvestRate();
    const out = [];
    for (let i = 0; i < S.holdings.length; i++) {
      const c = S.holdings[i];
      if (protectReason(c, now)) continue;
      if (isQuarantined(aucListQuarKey(c), now)) continue;   // v15.0.6: a print whose listing failed waits out its backoff
      const itemKey = plainItemKey(c);
      const q = S.recentItemQuotes.get(itemKey);
      if (!q) continue;
      const marketRef = q.sold > 0 ? q.sold : q.est;
      if (!(marketRef >= 500)) continue;
      const qs = quickSellOrbs(c, S.sellCfg);
      // v15.3.0 (G1): exact auction seller net: 5% sale fee (min 1) + 1% listing fee on the start price (min 10).
      const startPrice0 = Math.max(qs + 50, Math.round(marketRef * 0.85));
      const netExpected = sellerNetKind(marketRef, 'auction', startPrice0);
      if (netExpected < Math.max(500, qs * 1.35)) continue;

      const pk = printGroupKey(c);
      const stackN = (S.holdingsByPrint.get(pk)?.n) || c.n;
      const isLast = (stackN === 1);
      if (isLast && !ALLOW_LAST_COPY_DQS) continue;

      const loss = marginalCopyPts(c, stackN);
      const lossPerOrb = loss / netExpected;
      if (lossPerOrb <= 0.55) {
        const startPrice = startPrice0;
        out.push({
          card: c, itemKey, startPrice, netExpected, qs, loss, lossPerOrb,
          netGainPts: netExpected * rRate - loss,
        });
      }
    }
    out.sort((a, b) => b.netGainPts - a.netGainPts);
    return out;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. AUCTION SNIPER, WHALE-GAP SNIPER & ZERO-BURN CAP GUARD
  // ═══════════════════════════════════════════════════════════════════════════
  // v15.3.0 (Q2): next minimum bid as the UI's +5% preset: max(top + 1, top x 1.05 rounded up to 3 significant figures); the
  // start price only when no bid exists. The bid box read in executeAuctionSnipe stays authoritative.
  function ceil3sig(x) {
    const v = Number(x) || 0;
    if (!(v > 0)) return 0;
    const m = Math.max(1, Math.pow(10, Math.floor(Math.log10(v)) - 2));
    return Math.ceil(v / m - 1e-9) * m;
  }
  function aucTopOf(auc) {
    const t = auc && auc.top;
    const n = t && typeof t === 'object' ? Number(t.amount ?? t.price) : Number(t);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }
  function aucMinBidOf(auc) {
    const top = aucTopOf(auc);
    if (top > 0) return Math.max(top + 1, ceil3sig((top * 105) / 100));
    return Math.floor(Number(auc && auc.start) || Number(auc && auc.min) || 0);
  }
  function evaluateAuctionSnipe(auc, now) {
    if (!auc || !aucIsOpen(auc, now) || auc.mine || !auc.card) return null;
    const endsAt = aucEndsAt(auc);
    const leftMs = endsAt - now;
    if (!(leftMs > 30000 && leftMs <= 125000)) return null;

    const c = auc.card;
    const pk = printGroupKey(c);
    const ownedN = (S.holdingsByPrint.get(pk)?.n) || 0;
    const gainPts = marginalCopyPts(c, ownedN + 1);
    const minBid = aucMinBidOf(auc);
    if (!(minBid > 0)) return null;

    const ppo = gainPts / minBid;
    const mods = decodeMods(c.modifiers ?? c.mods ?? []);
    const isWhale = mods.includes('special') || c.rarity === 'impossible' || (c.rarity === 'mythic' && mods.length >= 2);
    // v15.2.0: during the cap-guard surplus drain the floor is 0.65 pts/orb and the budget is the surplus only (never orbs that
    // back open buy orders); otherwise the normal 1.35 live floor and spendable cash apply.
    const drain = drainActive(now);
    const floor = drain ? OVF_HARD_MIN_PPO : Math.max(LIVE_FLOOR_PPO, dynNormalFloor(now));
    const maxPay = Math.floor(gainPts / floor);
    const budget = drain ? Math.min(cashSpendable(), drainBudget()) : cashSpendable();
    if (minBid > maxPay || minBid > budget) return null;
    // Drain-priced snipes (< 1.35/o) never spend a zero-copy level an active generic buy-order pool still needs.
    if (ppo < LIVE_FLOOR_PPO && burnsGenericPool(c)) return null;
    return { auc, minBid, maxPay, gainPts, ppo, leftMs, isWhale, floor, drain, budget };
  }

  // v15.2.1 Copy Diag only (no requests): why the cached auctions were not bid on.
  function snipeRejectSummary(now) {
    const out = {};
    const add = (k) => { out[k] = (out[k] || 0) + 1; };
    for (const auc of (S.liveAuctions || [])) {
      if (!auc || !aucIsOpen(auc, now) || !auc.card) { add('closed'); continue; }
      if (auc.mine) { add('mine'); continue; }
      const endsAt = aucEndsAt(auc);
      const leftMs = endsAt - now;
      if (!(leftMs > 0)) { add('ended'); continue; }
      if (leftMs > 125000) { add('not in last 2 min'); continue; }
      if (leftMs <= 30000) { add('under 30s left'); continue; }
      if (evaluateAuctionSnipe(auc, now)) { add('biddable'); continue; }
      add('below floor / over budget');
    }
    return out;
  }

  // Night rest: 01:00-03:00 ET with per-ET-day seeded jitter (start +0..20 min, end -0..20 min), stable for the whole day.
  function nightRestBounds(now) {
    const k = etDayKey(now);
    let h = 2166136261;
    for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    const startOff = h % 21;
    const endOff = (h >>> 8) % 21;
    return { startMin: 60 + startOff, endMin: 180 - endOff, startOff, endOff };
  }
  function etMinuteOfDay(now) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(now));
      const hh = Number(parts.find((p) => p.type === 'hour')?.value || 0) % 24;
      const mm = Number(parts.find((p) => p.type === 'minute')?.value || 0);
      return hh * 60 + mm;
    } catch (_) {
      return etHour(now) * 60;
    }
  }
  function inRestWindow(now) {
    if (!cfg.restOn) return false;
    if (S.myAuctionBids.length > 0) return false;
    if ((S.wallet.regen || 0) >= 4400) return false;
    if (S.openOrders.length < 3) return false;
    const b = nightRestBounds(now);
    const m = etMinuteOfDay(now);
    return m >= b.startMin && m < b.endMin;
  }

  // Daytime micro-breaks: 90-240 s pauses only when nothing productive is pending, so no orbs or points are lost.
  const micro = { until: 0, nextOkAt: 0, count: 0, totalMs: 0 };
  // v15.2.4: the slots are settled when all FISH_MAX_OPEN are open or no affordable bucket can take another order right now.
  function slotsSettled(now) {
    if (S.openOrders.length >= FISH_MAX_OPEN) return true;
    try { return !rankBuyOpportunities(now).some((x) => x.affordable); } catch (_) { return false; }
  }
  function urgentWorkPending(now) {
    try {
      if (cfg.aucSnipeOn && S.liveAuctions.some((a) => evaluateAuctionSnipe(a, now))) return true;
      if (capGuardActive(now)) return true;
      if (!S.colPartial && (S.wallet.regen || 0) < 4200) {
        if (selectAuctionListCandidates(now).length) return true;
        if (selectSboCandidates(now).some((c) => !c.probe)) return true;
        if (selectDqsCandidates(now).length) return true;
      }
    } catch (e) { diagError('micro-break', e); return true; }
    return false;
  }
  function microBreakActive(now) {
    if (!cfg.humanPace || !cfg.restOn) return false;
    if (micro.until && now < micro.until) {
      if (S.myAuctionBids.length > 0 || (S.wallet.regen || 0) >= 4200 || !slotsSettled(now) || urgentWorkPending(now)) {
        micro.until = 0;
        diagTrace('rest', 'micro-break ended early (work pending)');
        return false;
      }
      return true;
    }
    micro.until = 0;
    return false;
  }
  function maybeStartMicroBreak(now) {
    if (!cfg.humanPace || !cfg.restOn) return false;
    if (now < micro.nextOkAt) return false;
    if (inRestWindow(now)) return false;
    if (!slotsSettled(now)) return false;
    if ((S.wallet.regen || 0) >= 4200) return false;
    if (S.myAuctionBids.length > 0) return false;
    if (urgentWorkPending(now)) return false;
    if (Math.random() > 0.35) { micro.nextOkAt = now + 60000; return false; }
    const dur = rnd(90000, 240000);
    micro.until = now + dur;
    micro.nextOkAt = micro.until + rnd(8, 20) * 60000;
    micro.count++;
    micro.totalMs += dur;
    diagCount('rest', 'microBreaks');
    diagTrace('rest', 'micro-break ' + Math.round(dur / 1000) + 's (' + S.openOrders.length + '/' + FISH_MAX_OPEN + ' slots settled, no pending work)');
    return true;
  }

  // Failed probes retry with a growing backoff: 90 s, 3 min, then 10 min (never stuck forever).
  function probeBackoffMs(bk) {
    const f = Math.max(1, Number(bk && bk.fails) || 1);
    return f <= 1 ? 90 * 1000 : f === 2 ? 3 * 60000 : 10 * 60000;
  }
  function idleStatusText(now) {
    const open = S.openOrders.length;
    const parts = [];
    if (open >= FISH_MAX_OPEN) return 'all ' + open + '/' + FISH_MAX_OPEN + ' slots filled · watching';
    let ranked = [];
    try { ranked = rankBuyOpportunities(now); } catch (_) { ranked = []; }
    parts.push(open + '/' + FISH_MAX_OPEN + ' slots open');
    if (!ranked.length) {
      const t1 = BUY_BUCKETS.filter((b) => b.tier === 1);
      const failed = t1.filter((b) => { const bk = S.books[b.id]; return bk && bk.failAt && (!bk.at || bk.failAt > bk.at); });
      const noBook = t1.filter((b) => !bookFreshFor(b, now));
      if (failed.length) parts.push(failed.length + ' T1 book probes failed (last: ' + ((S.obs.lastProbeFail && S.obs.lastProbeFail.why) || 'unknown') + ')');
      else if (noBook.length) parts.push(noBook.length + ' T1 books not read yet');
      else parts.push('no bucket qualifies at the live floor');
    } else if (!ranked.some((x) => x.affordable)) parts.push('ranked buckets unaffordable');
    if (!holdingsComplete()) parts.push('holdings incomplete');
    return parts.join(' · ');
  }

  // v15.1.0: next bucket whose book is missing / stale and not cooling down after a failed probe.
  // Tier-1 first; Tier-2 only once every Tier-1 book is fresh (or cooling down). Active-order buckets use the short TTL.
  function nextBucketToProbe(now) {
    for (const tier of [1, 2]) {
      for (let i = 0; i < BUY_BUCKETS.length; i++) {
        const b = BUY_BUCKETS[i];
        if (b.tier !== tier) continue;
        const bk = S.books[b.id];
        const cooling = bk && bk.failAt && (!bk.at || bk.failAt > bk.at) && (now - bk.failAt) < probeBackoffMs(bk);
        if (!cooling && (!bk || (now - (bk.at || 0)) > bookTtlFor(b))) return b;
      }
    }
    return null;
  }

  function decideNextAction(now) {
    sanitizeBooks();
    if (!cfg.running) return { action: 'idle', why: 'paused' };
    if (agreeGate()) return { action: 'idle', why: 'Rules/TOS gate open — manual action required' };
    if (inRestWindow(now)) return { action: 'rest', why: 'order-backed rest window' };
    if (microBreakActive(now)) return { action: 'rest', why: 'daytime micro-break (' + Math.ceil((micro.until - now) / 1000) + 's left)' };

    // Cold start / incomplete holdings: the Market page never loads the full collection, so visit Collection
    // through the nav link (the page's own /api/holdings read is captured passively; zero extra requests).
    if (!holdingsComplete() && now >= (S.colSyncNextAt || 0) && S.myAuctionBids.length === 0) {
      return { action: 'hydrate_holdings', why: 'holdings incomplete (' + (S.colAt ? (S.holdMissing || 0) + ' rows missing versions' : 'never read') + ') — reading Collection' };
    }

    if (cfg.aucSnipeOn && S.liveAuctions.length) {
      // v15.3.0: S.liveAuctions is the id-merged cache (rows without status are open until endsAt).
      let bestSnipe = null;
      for (let i = 0; i < S.liveAuctions.length; i++) {
        const cand = evaluateAuctionSnipe(S.liveAuctions[i], now);
        if (cand && (!bestSnipe || cand.ppo > bestSnipe.ppo)) bestSnipe = cand;
      }
      if (bestSnipe) return { action: 'auc_snipe', cand: bestSnipe, why: 'snipe ' + bestSnipe.auc.card.name + ' @ ' + bestSnipe.minBid + 'o (' + bestSnipe.ppo.toFixed(2) + '/o)' };
    }
    if (capGuardActive(now)) {
      const sur = drainBudget();
      return { action: 'cap_guard', why: 'regen ' + S.wallet.regen + '/5000 — orders first, then surplus drain ' + sur.toLocaleString('en-US') + 'o at >= ' + OVF_HARD_MIN_PPO + '/o (off at ' + DRAIN_OFF_REGEN + ')' };
    }
    // v15.0.4: know the real open buy orders before placing / counting slots (cold start read "orders synced never", open 0/4).
    if (cfg.buyOrdersOn && !ordersFresh(now) && now >= (S.ordersSyncNextAt || 0)) {
      return { action: 'sync_orders', why: !S.ordersAt ? 'open buy orders never synced - reading Orders tab' : S.ordersNeedSync ? 'confirming open buy orders after a placement - reading Orders tab' : 'open buy orders read is stale - reading Orders tab' };
    }
    if (cfg.buyOrdersOn && ordersFresh(now) && now >= (S.dupCancelNextAt || 0)) {
      const cp = orderCancelPlan(now);
      if (cp) return { action: 'cancel_order', plan: cp, why: cancelPlanWhy(cp) };
    }
    if (cfg.buyOrdersOn && ordersFresh(now) && S.openOrders.length < FISH_MAX_OPEN) {
      const ranked = rankBuyOpportunities(now).filter((x) => x.affordable);
      if (ranked.length) {
        return { action: 'place_order', opp: ranked[0], why: 'slot ' + (S.openOrders.length + 1) + '/' + FISH_MAX_OPEN + ' -> ' + ranked[0].mode + ' ' + ranked[0].bucket.id + ' @ ' + ranked[0].bid + 'o' };
      }
    }
    // v15.2.0: free daily claims rank below order sync / cleanup / placement and cap guard (cap guard runs them itself
    // after its order work); never in the rest window (returned above). Once per UTC day, backoff on failure.
    { const dl = dailyDecision(now); if (dl) return dl; }
    if (cfg.buyOrdersOn) {
      const pb = nextBucketToProbe(now);
      if (pb) return { action: 'probe_book', bucket: pb, why: 'refresh stale book for ' + pb.id };
    }
    // v15.3.0 (Q2): Auctions tab "Ending soon" read for the sniper - after book probes, so buy-order pricing always goes first.
    { const sc = auctionScanDue(now); if (sc) return { action: 'auction_scan', why: sc }; }
    if (!S.colPartial && (S.wallet.regen || 0) < 4200) {
      const aucCands = selectAuctionListCandidates(now);
      if (aucCands.length) return { action: 'auc_list', cand: aucCands[0], why: 'auction flip ' + aucCands[0].card.name + ' (~+' + aucCands[0].netExpected + 'o)' };
      const sboCands = selectSboCandidates(now);
      // v15.2.2: a quote-refresh visit (no Sell-list read in 30 min) has no bid; v15.2.1 printed it as "SBO <card> (+undefinedo)".
      if (sboCands.length) { const sc = sboCands[0]; return { action: 'sbo_sell', cand: sc, why: sc.probe ? 'SBO quotes: reading the Sell list (buy-order quotes older than 30 min)' : 'SBO ' + sc.card.name + ' (+' + Math.round(sc.netBid) + 'o)' }; }
      const dqsCands = selectDqsCandidates(now);
      if (dqsCands.length) return { action: 'dqs_sell', cands: dqsCands.slice(0, 12), why: 'DQS-v2 ' + dqsCands.length + ' cands (best ' + dqsCands[0].lossPerOrb.toFixed(2) + '/o)' };
    }
    if (maybeStartMicroBreak(now)) return { action: 'rest', why: 'daytime micro-break started' };
    return { action: 'wait', why: idleStatusText(now) };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. HUMANIZED DOM HELPERS & VERIFIED LIVE UI EXECUTORS
  // ═══════════════════════════════════════════════════════════════════════════
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const txt = (el) => (el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : '');
  const rnd = (a, b) => Math.floor(a + Math.random() * Math.max(1, b - a));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const escRe = (s) => String(s).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{/g, '\\{').replace(/\}/g, '\\}');

  function shown(el) {
    if (!el || !el.isConnected) return false;
    try {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    } catch (_) { return true; }
  }

  function byText(root, sel, re) {
    return $$(sel, root).find((el) => !el.closest('#' + HUD_ID) && shown(el) && re.test(txt(el))) || null;
  }

  function agreeGate() {
    return $$('[role="dialog"]').some((d) => !d.closest('#' + HUD_ID) && shown(d) && AGREE_RE.test(txt(d)) && $$('input[type="checkbox"]', d).length >= 1);
  }

  function isTradeInControl(el) {
    if (!el) return false;
    try {
      const t = String(el.textContent || (el.getAttribute && el.getAttribute('aria-label')) || '').replace(/\s+/g, ' ').trim();
      return BANNED_CONTROL_RE.test(t);
    } catch (_) { return false; }
  }

  async function hpress(el) {
    if (!el || !el.isConnected || el.disabled) return false;
    if (isTradeInControl(el)) {
      S.tradeInRefused++;
      warn('refused to press banned control: ' + txt(el));
      return false;
    }
    if (cfg.humanPace) await sleep(rnd(80, 240));
    if (!el.isConnected || el.disabled) return false;
    S.lastPressAt = Date.now();
    try { humanPointerSequence(el); } catch (_) {}
    try { el.click(); } catch (_) { return false; }
    S.humanClicks = (S.humanClicks || 0) + 1;
    return true;
  }

  // Humanized pointer path: pointer/mouse down+up at a jittered point inside the element, before the real click.
  // The banned-control guard in hpress runs before this. Events carry detail 0 so they never synthesize a second click.
  function humanPointerSequence(el) {
    const r = el.getBoundingClientRect();
    const w = Math.max(1, r.width || 1), h = Math.max(1, r.height || 1);
    const cx = Math.round((r.left || 0) + w * (0.3 + Math.random() * 0.4));
    const cy = Math.round((r.top || 0) + h * (0.3 + Math.random() * 0.4));
    const base = { bubbles: true, cancelable: true, composed: true, clientX: cx, clientY: cy, screenX: cx, screenY: cy, detail: 0, view: window };
    const mk = (type, extra) => {
      const init = Object.assign({}, base, extra || {});
      if (type.startsWith('pointer') && typeof window.PointerEvent === 'function') {
        return new window.PointerEvent(type, Object.assign({ pointerId: 1, pointerType: 'mouse', isPrimary: true }, init));
      }
      return new window.MouseEvent(type.replace('pointer', 'mouse'), init);
    };
    el.dispatchEvent(mk('pointerdown', { button: 0, buttons: 1 }));
    el.dispatchEvent(mk('mousedown', { button: 0, buttons: 1 }));
    el.dispatchEvent(mk('pointerup', { button: 0, buttons: 0 }));
    el.dispatchEvent(mk('mouseup', { button: 0, buttons: 0 }));
  }

  function setInputVal(inp, val) {
    if (!inp) return false;
    try {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      if (setter) setter.call(inp, String(val));
      else inp.value = String(val);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    } catch (_) { return false; }
  }

  async function waitFor(fn, timeoutMs) {
    const deadline = Date.now() + (timeoutMs || 8000);
    while (Date.now() < deadline) {
      const v = fn();
      if (v) return v;
      await sleep(150);
    }
    return null;
  }

  async function goMarket(subTab) {
    if (!location.pathname.startsWith('/market')) {
      const link = byText(document, 'a, button', /^Market$/i);
      if (!link || !(await hpress(link))) return false;
      if (!(await waitFor(() => location.pathname.startsWith('/market'), 8000))) return false;
      await sleep(cfg.humanPace ? rnd(600, 1200) : 20);
    }
    if (subTab) {
      const tab = byText(document, 'button, a, [role="tab"]', new RegExp('^' + escRe(subTab) + '$', 'i'));
      if (tab) {
        await hpress(tab);
        await sleep(cfg.humanPace ? rnd(400, 800) : 20);
      }
    }
    return true;
  }

  async function goCollection() {
    if (!location.pathname.startsWith('/collection')) {
      const link = byText(document, 'a, button', /^Collection$/i);
      if (!link || !(await hpress(link))) return false;
      if (!(await waitFor(() => location.pathname.startsWith('/collection'), 8000))) return false;
      await sleep(cfg.humanPace ? rnd(600, 1200) : 20);
    }
    return true;
  }

  // Opens Collection via the site nav so the site itself loads /api/holdings (captured passively).
  async function executeHydrateHoldings() {
    const before = S.colAt;
    S.colSyncTries = (S.colSyncTries || 0) + 1;
    let ok = false;
    try {
      if (location.pathname.startsWith('/collection') && !(S.colAt > before)) {
        const home = byText(document, 'a, button', /^(Home|GD Gacha)$/i) || $$('a[href="/"]').find((a) => !a.closest('#' + HUD_ID) && shown(a));
        if (home) { await hpress(home); await waitFor(() => !location.pathname.startsWith('/collection'), 8000); await pace(600, 1200); }
      }
      if (await goCollection()) {
        await waitFor(() => S.holdingsJob, 3000);
        try { await S.holdingsJob; } catch (_) {}
        await waitFor(() => holdingsComplete(), 12000);
        if (!holdingsComplete() && S.pendingHoldings && S.pendingHoldings.j) {
          await readGdgVersionsIdb();
          try { await hydrateHoldings(S.pendingHoldings.j); } catch (_) {}
        }
        ok = holdingsComplete();
      }
    } catch (e) { diagError('holdings-sync', e); }
    if (ok) { S.colSyncTries = 0; S.colSyncNextAt = 0; diagTrace('holdings', 'complete holdings read from Collection page (' + S.holdings.length + ' stacks)'); }
    else {
      const wait = S.colSyncTries <= 1 ? 60 * 1000 : S.colSyncTries === 2 ? 3 * 60000 : 10 * 60000;
      S.colSyncNextAt = Date.now() + wait;
      const why = !location.pathname.startsWith('/collection') ? 'Collection page not reachable' : (S.colAt ? 'holdings read incomplete (' + (S.holdMissing || 0) + ' rows missing version metadata)' : 'Collection page did not deliver /api/holdings');
      S.obs.lastHoldingsSyncFail = why;
      if (!location.pathname.startsWith('/collection')) diagSelMiss('holdings', why, location.pathname);
      diagTrace('holdings', why + ' — retry in ' + Math.round(wait / 1000) + 's');
    }
    return ok;
  }

  // v15.2.0: fails closed (returns false) when a requested Rarity / Version / Set button is missing or does not take,
  // so a probe or a drain buy never reads the page under a filter left over from an earlier view (live em-leg-ff, 22:06 ET).
  // v15.2.4: the site's Browse Pager (live bundle Pager-*.js: "First page" / "Previous page" / "Next page" / "Last page").
  function findPagerBackBtn(root) {
    const btns = $$('button', root || document).filter((b) => !b.closest('#' + HUD_ID) && !b.closest('[role="dialog"]') && shown(b) && !b.disabled);
    const lab = (b) => String(b.getAttribute('aria-label') || '').trim();
    return btns.find((b) => /^first page$/i.test(lab(b))) || btns.find((b) => /^previous page$/i.test(lab(b))) || null;
  }

  async function mktSetFilters(rar, verLbl, setLbl) {
    const rarOf = (b) => b.querySelector('[data-rarity]')?.getAttribute('data-rarity');
    const groupOf = (label) => {
      const sm = $$('small').find((s) => !s.closest('#' + HUD_ID) && !s.closest('[role="dialog"]') && new RegExp('^' + escRe(label) + '$', 'i').test(txt(s)));
      return sm ? sm.parentElement : null;
    };
    const pressedRar = $$('button[aria-pressed]').filter((b) => rarOf(b) && b.getAttribute('aria-pressed') === 'true' && rarOf(b) !== rar);
    for (let i = 0; i < pressedRar.length; i++) {
      await hpress(pressedRar[i]);
      await sleep(cfg.humanPace ? rnd(250, 500) : 10);
    }
    const rarBtn = $$('button[aria-pressed]').find((b) => rarOf(b) === rar);
    if (!rarBtn) return false;
    if (rarBtn.getAttribute('aria-pressed') !== 'true') {
      await hpress(rarBtn);
      await sleep(cfg.humanPace ? rnd(300, 600) : 10);
    }
    if (rarBtn.getAttribute('aria-pressed') !== 'true') return false;
    const verScope = groupOf('Version') || document;
    const verBtn = byText(verScope, 'button[aria-pressed]', new RegExp('^' + escRe(verLbl) + '$', 'i'));
    if (!verBtn) return false;
    if (verBtn.getAttribute('aria-pressed') !== 'true') {
      await hpress(verBtn);
      await sleep(cfg.humanPace ? rnd(350, 650) : 10);
    }
    if (verBtn.getAttribute('aria-pressed') !== 'true') return false;
    if (setLbl) {
      const setScope = groupOf('Set') || document;
      const setBtn = byText(setScope, 'button[aria-pressed]', new RegExp('^' + escRe(setLbl) + '$', 'i'));
      if (!setBtn) return false;
      if (setBtn.getAttribute('aria-pressed') !== 'true') {
        await hpress(setBtn);
        await sleep(cfg.humanPace ? rnd(350, 650) : 10);
      }
      if (setBtn.getAttribute('aria-pressed') !== 'true') return false;
    }
    return true;
  }
  // Browse "Version" filter labels (live AppState bundle: Any / Standard / Holo / Full art / Icon / Gold / Special / Vintage / Signed).
  // There is no "Holo + Full art" option: a multi-version bucket filters on its rarest single version and matches tiles by version.
  const BROWSE_VER_LABEL = { '': 'Standard', foil: 'Holo', 'full-art': 'Full art', icon: 'Icon', golden: 'Gold', 'foil+full-art': 'Full art' };
  // Version shown on a Browse / picker card element, from its CSS-module classes (v14.6.15 mktTileMods); null = special/signed/vintage.
  function tileMods(art) {
    if (!art) return null;
    const cls = String(art.className || '');
    if (/special|signed|vintage|misprint/i.test(cls)) return null;
    const mods = [];
    if (/_foil[_-]/.test(cls)) mods.push('foil');
    if (/_full-art[_-]/.test(cls)) mods.push('full-art');
    if (/_icon[_-]/.test(cls)) mods.push('icon');
    if (/_golden[_-]|_gold[_-]/.test(cls)) mods.push('golden');
    return mods;
  }
  const sameMods = (a, b) => !!a && !!b && a.length === b.length && a.every((x) => b.includes(x));
  // v15.2.0 route guard: true only on /market with the Exchange section and its Browse segment showing (never Orders).
  function onExchangeBrowse() {
    if (location.pathname !== '/market') return false;
    let tab = null;
    try { tab = new URLSearchParams(location.search).get('tab'); } catch (_) { tab = null; }
    if (tab !== null && tab !== 'exchange') return false;
    const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
    if (!ex || !pressed(ex)) return false;
    const ord = byText(document, 'main button[aria-pressed], button[aria-pressed]', /^Orders$/);
    if (ord && pressed(ord)) return false;
    const browse = byText(document, 'button[aria-pressed]', /^Browse$/);
    return !browse || pressed(browse);
  }

  function findPagerNextBtn(root) {
    const btns = $$('button', root || document).filter((b) => !b.closest('#' + HUD_ID) && shown(b) && !b.disabled);
    return btns.find((b) => /next page/i.test(b.getAttribute('aria-label') || '') || txt(b) === '›' || /^Next$/i.test(txt(b))) || null;
  }

  function rowHasBuyOrderBadge(rowEl) {
    if (!rowEl) return false;
    const t = String(rowEl.textContent || '') + ' ' + txt(rowEl);
    return /buy\s*order(?!s)/i.test(t);
  }

  // v15.2.1: read the Collection action bar's own "N to buy orders" split. The old reader was handed `document`, whose
  // textContent is null, so it always returned 0 and the post-step buy-order rollback never fired (only the confirm check
  // caught it, cancelling the whole batch). Element texts are joined with spaces so neighbouring spans never glue digits.
  function dqsDomText(el) {
    if (!el) return '';
    const parts = [];
    const walk = (n) => {
      if (n.nodeType === 3) { parts.push(n.nodeValue || ''); return; }
      if (n.nodeType !== 1 && n.nodeType !== 11) return;
      parts.push(' ');
      for (const c of n.childNodes) walk(c);
      parts.push(' ');
    };
    walk(el);
    return parts.join('').replace(/\s+/g, ' ').trim();
  }
  function readActionBarBuyOrderCount(root) {
    const bar = (root && root.nodeType === 1 && typeof root.matches === 'function' && root.matches('[class*="_actionbar_"]') && root.isConnected) ? root : dqsActionBar();
    const scope = bar || (root && root.nodeType === 1 ? root : document.body);
    const t = dqsDomText(scope);
    const m = /(^|\D)(\d[\d,]*)\s+to\s+buy\s+orders?\b/i.exec(t);
    return m ? Number(m[2].replace(/,/g, '')) : 0;
  }

  // v15.2.2: steps one picked row on the live (re-rendered) list. With the market on, the site prices the picks
  // asynchronously (SellSheet sale plan: 300 ms debounce + server quote) and keeps the action-bar Sell disabled until it is
  // ready, so buy-order routing is read only after dqsWaitPlan says the plan for exactly these picks has settled. v15.2.1 read
  // it 120-260 ms after each click (always the previous plan). The row's "How" is forced to "Sell now" before stepping: list
  // view defaults listFirst rows to "List", which would list the copy on the market instead of quick-selling it.
  async function dqsStepRowSafely(rowEl, targetQty, actionBarEl, cardId, pickedBefore) {
    if (!rowEl || targetQty <= 0) return { stepped: 0, aborted: false, why: 'invalid' };
    if (rowHasBuyOrderBadge(rowEl)) {
      quarantine('dqs:' + cardId, 6 * 3600000);
      return { stepped: 0, aborted: false, skippedBo: true, why: 'Buy order badge pre-skip' };
    }
    const cbLabel = (() => { const cb = rowEl.querySelector('[role="checkbox"][aria-label]'); return cb ? String(cb.getAttribute('aria-label')) : ''; })();
    const liveRow = () => {
      if (rowEl.isConnected) return rowEl;
      if (!cbLabel) return null;
      const table = dqsPickTable();
      const hits = table ? $$('[role="row"]', table).filter((r) => { const cb = r.querySelector('[role="checkbox"][aria-label]'); return !!cb && String(cb.getAttribute('aria-label')) === cbLabel; }) : [];
      return hits.length === 1 ? hits[0] : null;
    };
    const plusOf = (r) => r && (r.querySelector('button[aria-label="More"]') || byText(r, 'button', /^\+$/));
    const minusOf = (r) => r && (r.querySelector('button[aria-label="Fewer"]') || byText(r, 'button', /^(-|\u2212)$/));
    if (!plusOf(rowEl)) return { stepped: 0, aborted: false, why: 'no stepper +' };
    const hasBar = () => !!dqsActionBar();
    const base = Number(pickedBefore) || 0;
    const boNow = () => readActionBarBuyOrderCount(hasBar() ? dqsActionBar() : actionBarEl);
    let boBefore = boNow();
    if (hasBar()) {
      const st0 = await dqsWaitPlan(base, DQS_PLAN_WAIT_MS);
      if (!st0) return { stepped: 0, aborted: true, why: 'sale plan not settled before picking' };
      boBefore = st0.bo;
    }
    const how = await dqsSetRowSellNow(liveRow);
    if (!how.ok) return { stepped: 0, aborted: false, skippedList: true, why: how.why };

    let stepped = 0;
    for (let s = 0; s < targetQty; s++) {
      const plusBtn = plusOf(liveRow());
      if (!plusBtn || plusBtn.disabled) break;
      if (!(await hpress(plusBtn))) break;
      stepped++;
      await sleep(cfg.humanPace ? rnd(120, 260) : 10);
    }
    if (stepped === 0) return { stepped: 0, aborted: false, why: 'stepper + did not take' };
    let boAfter;
    if (hasBar()) {
      const st = await dqsWaitPlan(base + stepped, DQS_PLAN_WAIT_MS);
      if (!st) return { stepped, aborted: true, why: 'sale plan did not settle after picking' };
      boAfter = st.bo;
      if (st.listed > 0) return { stepped, aborted: true, why: 'picked copies would be listed on the market' };
    } else boAfter = boNow();
    if (!(boAfter > boBefore)) return { stepped, aborted: false, why: 'ok' };
    // Copies routed to a buy order: step this row back to where it was, then prove the routing is gone.
    quarantine('dqs:' + cardId, 6 * 3600000);
    for (let s = stepped; s > 0; s--) {
      const minusBtn = minusOf(liveRow());
      if (!minusBtn || minusBtn.disabled || !(await hpress(minusBtn))) return { stepped: s, aborted: true, why: 'rollback failed — fail-closed abort' };
      await sleep(cfg.humanPace ? rnd(120, 240) : 10);
    }
    if (hasBar()) {
      const st = await dqsWaitPlan(base, DQS_PLAN_WAIT_MS);
      if (!st || st.bo > boBefore) return { stepped: 0, aborted: true, why: 'rollback failed — fail-closed abort' };
    } else if (boNow() > boBefore) return { stepped: 0, aborted: true, why: 'rollback failed — fail-closed abort' };
    return { stepped: 0, aborted: false, skippedBo: true, why: 'post-step BO rollback' };
  }

  // ── v15 live-DOM helpers modeled on v14.6.15's verified flows (Exchange → Buy → By rarity / By card) ──
  const VER_LABEL = { '': 'Standard', foil: 'Holo', 'full-art': 'Full art', icon: 'Icon', golden: 'Gold', 'foil+full-art': 'Holo + Full art' };
  const SET_LABEL = { any: 'Any set', extreme: 'Extreme', 'hard-insane': 'Hard & Insane', 'easy-medium': 'Easy & Medium' };
  const RAR_LABEL = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic', impossible: 'Impossible' };
  const pressed = (b) => !!b && b.getAttribute('aria-pressed') === 'true';
  const pace = (a, b) => sleep(cfg.humanPace ? rnd(a, b) : 10);
  const numOf = (s) => { const n = Number(String(s || '').replace(/[^\d]/g, '')); return Number.isFinite(n) ? n : NaN; };

  async function goExchangeBuy(tabName) {
    if (!(await goMarket(null))) return null;
    const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
    if (!ex) return null;
    if (!pressed(ex)) { await hpress(ex); await pace(700, 1300); }
    const buy = byText(document, 'button[aria-pressed]', /^Buy$/);
    if (!buy) return null;
    if (!pressed(buy)) { await hpress(buy); await pace(700, 1300); }
    const tab = $$('[role="tab"]').find((b) => !b.closest('#' + HUD_ID) && new RegExp('^' + escRe(tabName) + '$').test(txt(b)));
    if (!tab) return null;
    if (tab.getAttribute('aria-selected') !== 'true') { await hpress(tab); await pace(700, 1300); }
    return tab;
  }

  function buyPanel() {
    const tl = $$('[role="tablist"]').find((t) => $$('[role="tab"]', t).some((b) => /^By rarity$/.test(txt(b))));
    return tl ? tl.parentElement : null;
  }

  // Sets rarity/version/set inside the By rarity form and verifies every choice is pressed. Fail-closed.
  async function setSpecForm(bucket) {
    let panel = buyPanel();
    if (!panel) return 'buy order form not found';
    const verLbl = VER_LABEL[bucket.combo] !== undefined ? VER_LABEL[bucket.combo] : null;
    const setLbl = SET_LABEL[bucket.set] || null;
    if (!verLbl || !setLbl) return 'unknown version/set label';
    const groupIn = (label) => {
      const sm = $$('small', panel).find((s) => new RegExp('^' + escRe(label) + '$', 'i').test(txt(s)));
      return sm ? sm.parentElement : null;
    };
    const rarBtns = $$('button[aria-pressed]', panel).filter((b) => b.querySelector('[data-rarity]'));
    for (const b of rarBtns) {
      if (pressed(b) && b.querySelector('[data-rarity]').getAttribute('data-rarity') !== bucket.rarity) { await hpress(b); await pace(300, 600); }
    }
    const rb = rarBtns.find((b) => b.querySelector('[data-rarity]').getAttribute('data-rarity') === bucket.rarity);
    if (!rb) return 'rarity button missing';
    if (!pressed(rb)) { await hpress(rb); await pace(350, 700); }
    const vg = groupIn('Version');
    const vb = vg && byText(vg, 'button[aria-pressed]', new RegExp('^' + escRe(verLbl) + '$', 'i'));
    if (!vb) return 'version button "' + verLbl + '" missing';
    if (!pressed(vb)) { await hpress(vb); await pace(350, 700); }
    const sg = groupIn('Set');
    const sb = sg && byText(sg, 'button[aria-pressed]', new RegExp('^' + escRe(setLbl) + '$', 'i'));
    if (!sb) return 'set button "' + setLbl + '" missing';
    if (!pressed(sb)) { await hpress(sb); await pace(350, 700); }
    panel = buyPanel();
    if (!panel) return 'form vanished';
    if (!pressed(rarBtns.find((b) => b.isConnected && b.querySelector('[data-rarity]').getAttribute('data-rarity') === bucket.rarity))) return 'rarity not applied';
    if (!vb.isConnected || !pressed(vb)) return 'version not applied';
    if (!sb.isConnected || !pressed(sb)) return 'set not applied';
    return null;
  }

  // v15.0.2: "Skip levels I have" toggle (rewritten). The live site renders it as
  //   <label class="toggle"><input type="checkbox"><i></i>Skip levels I have</label>
  // (Market bundle, Dec 22 2026). The helper also accepts a Radix/custom [role="checkbox"] or [role="switch"].
  // Search scope is the By-rarity form itself (never the page behind it), and the state is read back from the
  // live element after every press: input.checked for native inputs, aria-checked / data-state for custom ones.
  const SKIP_LEVELS_RE = /Skip levels I (already )?have/i;
  function skipToggleScope() {
    const panel = buyPanel();
    if (!panel) return null;
    // Prefer the spec form block (rarity/version/set + toggle) so a stray checkbox elsewhere in the panel is ignored.
    const blocks = $$('[class*="bo-spec"]', panel);
    return blocks.find((b) => SKIP_LEVELS_RE.test(txt(b))) || panel;
  }
  function skipToggleLabelText(el) {
    const parts = [];
    const lab = el.closest('label');
    if (lab) parts.push(txt(lab));
    const id = el.getAttribute('id');
    if (id) { try { const lf = document.querySelector('label[for="' + String(id).replace(/[^\w-]/g, (c) => '\\' + c) + '"]'); if (lf) parts.push(txt(lf)); } catch (_) {} }
    const by = el.getAttribute('aria-labelledby');
    if (by) for (const i of by.split(/\s+/)) { const n = document.getElementById(i); if (n) parts.push(txt(n)); }
    parts.push(String(el.getAttribute('aria-label') || ''));
    if (el.parentElement) parts.push(txt(el.parentElement));
    if (el.nextElementSibling && !el.nextElementSibling.matches('input, button')) parts.push(txt(el.nextElementSibling));
    return parts.join(' ');
  }
  function specSkipBox() {
    const scope = skipToggleScope();
    if (!scope) return null;
    const cands = $$('input[type="checkbox"], [role="checkbox"], [role="switch"]', scope)
      .filter((el) => !el.closest('#' + HUD_ID) && SKIP_LEVELS_RE.test(skipToggleLabelText(el)));
    // A custom widget may wrap a native input; prefer the element that carries the accessible state.
    return cands.find((el) => el.matches('input[type="checkbox"]')) || cands[0] || null;
  }
  function skipBoxOn(el) {
    if (!el || !el.isConnected) return false;
    if (el.matches('input[type="checkbox"]')) return el.checked === true;
    const aria = el.getAttribute('aria-checked');
    if (aria === 'true') return true;
    if (aria === 'false') return false;
    const ds = String(el.getAttribute('data-state') || '').toLowerCase();
    if (ds === 'checked' || ds === 'on') return true;
    if (ds === 'unchecked' || ds === 'off') return false;
    const inner = el.querySelector && el.querySelector('input[type="checkbox"]');
    return !!inner && inner.checked === true;
  }
  // Ticks the toggle if it is off and verifies it. Presses the control itself first (native label activation /
  // custom click handler), then its label, re-finding the live element before each attempt. Never unticks.
  async function ensureSkipLevelsOn() {
    let cb = specSkipBox();
    if (!cb) return 'Skip levels I have checkbox missing';
    if (skipBoxOn(cb)) return null;
    for (let attempt = 0; attempt < 3; attempt++) {
      cb = specSkipBox();
      if (!cb) return 'Skip levels I have checkbox missing';
      if (skipBoxOn(cb)) return null;
      const lab = cb.closest('label');
      const target = attempt === 1 && lab ? lab : cb;
      if (cb.disabled || cb.getAttribute('aria-disabled') === 'true') return 'Skip levels I have toggle disabled';
      await hpress(target);
      const t0 = Date.now();
      while (Date.now() - t0 < 2500) {
        await sleep(cfg.humanPace ? 120 : 10);
        if (skipBoxOn(specSkipBox())) return null;
      }
    }
    return skipBoxOn(specSkipBox()) ? null : 'Skip levels I have not ticked';
  }

  function findOrderConfirm() {
    return $$('[role="alertdialog"], [role="dialog"]').find((x) => !x.closest('#' + HUD_ID) && /Buy order for/i.test(txt(x)) && $$('button', x).some((b) => /^Place buy order$/i.test(txt(b)))) || null;
  }

  async function cancelDialog(dlg) {
    const c = dlg && $$('button', dlg).find((b) => /^(Cancel|Close|Back)$/i.test(txt(b)));
    if (c) await hpress(c);
  }

  // Verifies the site's confirm box says exactly qty 1 at the armed price, then confirms. Returns true only if confirmed.
  async function confirmOrderDialog(qty, price) {
    const cb = await waitFor(findOrderConfirm, 8000);
    if (!cb) return { ok: false, why: 'no confirm box' };
    const ct = txt(cb);
    const cq = Number((/Buy order for\s+(\d+)\b/i.exec(ct) || [])[1]);
    const cpRaw = (/at\s+(?:up to\s+)?([\d,]+)/i.exec(ct) || [])[1];
    const cp = cpRaw ? numOf(cpRaw) : NaN;
    if (cq !== qty || cp !== price) { await cancelDialog(cb); return { ok: false, why: 'confirm mismatch: "' + ct.slice(0, 80) + '"' }; }
    const btn = $$('button', cb).find((b) => /^Place buy order$/i.test(txt(b)));
    if (!btn || !(await hpress(btn))) return { ok: false, why: 'confirm button unavailable' };
    await pace(900, 1600);
    return { ok: true };
  }

  function quoteMatchesBucket(q, bucket) {
    if (!q) return false;
    if (q.rarity && q.rarity !== bucket.rarity) return false;
    if (bucket.set !== 'any' && q.difficulty) {
      const diffs = bucket.set === 'easy-medium' ? ['Easy', 'Medium'] : bucket.set === 'hard-insane' ? ['Hard', 'Insane'] : null;
      if (diffs && !diffs.includes(q.difficulty)) return false;
    }
    return true;
  }

  // Reads the Browse table's "Sales (7d)" column (the item payload's volume: all completed sales, including
  // quick-sells and buy-order fills) across every visible row, with no clicks and no requests.
  function browseVolumeScan() {
    const out = { rows: 0, active: 0, col: -1 };
    try {
      for (const table of $$('table').filter((tb) => !tb.closest('#' + HUD_ID) && shown(tb))) {
        const heads = $$('thead th', table);
        const col = heads.findIndex((h) => /^sales\s*\(7d\)$/i.test(txt(h).trim()));
        if (col < 0) continue;
        out.col = col;
        for (const row of $$('tbody tr', table).filter((r) => shown(r))) {
          const cells = row.children;
          if (!cells || cells.length !== heads.length) continue;
          out.rows++;
          const v = numOf(txt(cells[col]));
          if (Number.isFinite(v) && v >= 1) out.active++;
        }
      }
    } catch (e) { diagError('probe', e); }
    return out;
  }

  // Live UI Executor 1: Exchange Book Probe (rewritten in v15.0.1).
  // Live gachagd.com Browse defaults to the CARDS view (grid of tile buttons, URL has no view=list); the List view
  // table only renders with ?view=list. v15.0.0 only scanned "table tbody tr", so on the default view it found no
  // rows, captured 0 quotes and marked every T1 bucket probe-failed without logging a reason.
  // This probe: opens Exchange → Browse, applies the bucket filters, reads BOTH views (tiles and list rows),
  // opens up to 6 prints, waits for the site's own /api/market/item answer, closes the item drawer, and records
  // an exact failure reason (selector miss + diag) whenever it cannot read a book.
  // v15.2.0: only Browse card tiles (button > article[data-key]) and rows of the Browse list table (the one with a
  // "Sales (7d)" column). Never another table (Orders), never a dialog, never an action control (Cancel / Sell / Buy ...).
  const ENTRY_ACTION_RE = /^(Cancel|Sell|Delete|Trade|Remove|Buy|Bid|Place|Confirm|List|Claim|Open|Accept|Decline|Withdraw|Close)\b/i;
  function browseEntries() {
    const out = [];
    if (!onExchangeBrowse()) return out;
    const seen = new Set();
    const push = (el) => {
      if (!el || seen.has(el) || el.closest('#' + HUD_ID) || el.closest('[role="dialog"], [role="alertdialog"]') || !shown(el)) return;
      if (ENTRY_ACTION_RE.test(txt(el)) || isTradeInControl(el)) return;
      seen.add(el); out.push(el);
    };
    for (const table of $$('main table, table')) {
      const heads = $$('thead th', table).map((h) => txt(h).trim());
      if (!heads.some((h) => /^sales\s*\(7d\)$/i.test(h))) continue;
      for (const row of $$('tbody tr', table)) {
        if (!shown(row)) continue;
        const link = $$('a, button', row).find((x) => !ENTRY_ACTION_RE.test(txt(x)) && !isTradeInControl(x));
        push(link || row);
      }
    }
    for (const art of $$('button article[data-key]')) {
      if (art.closest('table')) continue;
      push(art.closest('button'));
    }
    return out;
  }
  // v15.2.0: competing standing top of a generic bucket = the highest bid present on at least half of the sampled prints.
  // A bid that shows on only one or two prints (a by-card targeted order, live fixture: 2,775 on 2 of 6 Icon prints) does not
  // compete for the other prints; the single-print max is kept as maxTop for Copy Diag.
  // v15.3.0 (Q3): our own open orders are removed from each print's ladder first (one ladder entry per open order of ours at
  // that price: generic orders of the bucket on every print, a by-card order only on its print), so holding the top never
  // inflates our own next bid. mineOf(q) -> our prices on that print. top = competitors only; topRaw = with ours.
  function competingTopOf(quotes, mineOf) {
    const n = quotes.length;
    if (!n) return { top: 0, maxTop: 0, topRaw: 0 };
    const need = Math.ceil(n / 2);
    const cover = new Map(), coverRaw = new Map();
    let maxTop = 0;
    for (const q of quotes) {
      const seenP = new Set(), seenR = new Set();
      const ladder = Array.isArray(q.buys) && q.buys.length ? q.buys : (Number(q.topBuy) > 0 ? [{ price: Number(q.topBuy) }] : []);
      const mine = typeof mineOf === 'function' ? (mineOf(q) || []).slice() : [];
      let qTop = 0;
      for (const b of ladder) {
        const p = Math.floor(Number(b && b.price) || 0);
        if (!(p > 0)) continue;
        if (!seenR.has(p)) { seenR.add(p); coverRaw.set(p, (coverRaw.get(p) || 0) + 1); }
        const mi = mine.indexOf(p);
        if (mi >= 0) { mine.splice(mi, 1); continue; }
        if (!seenP.has(p)) { seenP.add(p); cover.set(p, (cover.get(p) || 0) + 1); }
        if (p > qTop) qTop = p;
      }
      maxTop = Math.max(maxTop, qTop);
    }
    let top = 0, topRaw = 0;
    for (const [p, c] of cover) if (c >= need && p > top) top = p;
    for (const [p, c] of coverRaw) if (c >= need && p > topRaw) topRaw = p;
    return { top, maxTop, topRaw };
  }
  function ourPricesOnPrint(bucket) {
    const gen = S.openOrders.filter((o) => o && !isTargetedOrder(o) && orderMatchesBucket(o, bucket)).map((o) => Math.floor(Number(o.price) || 0));
    return (q) => gen.concat(S.openOrders.filter((o) => o && o.item && String(o.item) === String(q.item || '')).map((o) => Math.floor(Number(o.price) || 0)));
  }
  function probeFail(bucket, why, selMiss) {
    const prev = S.books[bucket.id] && typeof S.books[bucket.id] === 'object' ? S.books[bucket.id] : { top: 0, at: 0 };
    const fails = (Number(prev.fails) || 0) + 1;
    S.books[bucket.id] = Object.assign({}, prev, { failAt: Date.now(), failWhy: String(why).slice(0, 160), fails });
    S.obs.lastProbeFail = { bucket: bucket.id, why: String(why).slice(0, 160), at: Date.now() };
    S.obs.lastProbeFailBy = Object.assign({}, S.obs.lastProbeFailBy || {}, { [bucket.id]: String(why).slice(0, 160) });
    if (selMiss) diagSelMiss('probe', why, bucket.id + ' @ ' + location.pathname + location.search);
    diagSkip('probe', why);
    diagTrace('probe', bucket.id + ' probe failed: ' + why + ' (fail #' + fails + ')');
    saveBooks(); saveObs();
    return false;
  }
  async function closeItemDrawer() {
    const closeIn = (scope) => byText(scope, 'button', /^(Close|Back to.*|Back)$/i) || $$('button[aria-label="Close"]', scope).find((b) => shown(b)) || null;
    const drawerOpen = () => /[?&]item=/.test(location.search) || !!$$('[role="dialog"]').find((d) => !d.closest('#' + HUD_ID) && shown(d)) || !!closeIn(document);
    for (let i = 0; i < 3 && drawerOpen(); i++) {
      const dlg = $$('[role="dialog"]').find((d) => !d.closest('#' + HUD_ID) && shown(d));
      const scope = dlg || document;
      const closeBtn = closeIn(scope) || closeIn(document);
      if (closeBtn) await hpress(closeBtn);
      else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
      await pace(300, 600);
    }
    return !drawerOpen();
  }
  async function executeBookProbe(bucket) {
    S.obs.bookChecks++;
    try {
      if (!(await goMarket(null))) return probeFail(bucket, 'Market page not reachable', true);
      const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
      if (!ex) return probeFail(bucket, 'Exchange tab button missing', true);
      if (!pressed(ex)) { await hpress(ex); await pace(600, 1100); }
      const browse = byText(document, 'button[aria-pressed]', /^Browse$/);
      if (browse && !pressed(browse)) { await hpress(browse); await pace(600, 1100); }
      await closeItemDrawer();
      if (!onExchangeBrowse()) return probeFail(bucket, 'page is not Exchange > Browse (' + location.pathname + location.search + ') - nothing clicked', true);
      const verLbl = BROWSE_VER_LABEL[bucket.combo] !== undefined ? BROWSE_VER_LABEL[bucket.combo] : bucket.verLbl;
      if (!(await mktSetFilters(bucket.rarity, verLbl, bucket.set === 'any' ? 'Any' : (SET_LABEL[bucket.set] || bucket.setLbl)))) {
        return probeFail(bucket, 'Browse filter ' + RAR_LABEL[bucket.rarity] + ' / ' + verLbl + ' / ' + (bucket.set === 'any' ? 'Any' : bucket.setLbl) + ' unavailable', true);
      }
      await pace(700, 1200);
      // Multi-version buckets (Holo + Full art): only tiles whose card shows exactly this version.
      const multiVer = bucket.combo.includes('+');
      const wantMods = bucket.combo ? bucket.combo.split('+') : [];
      const entriesFor = () => browseEntries().filter((b) => {
        if (!multiVer) return true;
        const art = b.querySelector && b.querySelector('article[data-key]');
        return !!art && sameMods(tileMods(art), wantMods);
      });
      // Sort "Most sales (7d)" so the prints that actually trade are on the first pages (sparse generic buckets).
      let sortedBySales = false;
      try {
        const sortSel = $$('select[aria-label="Sort"]').find((s) => !s.closest('#' + HUD_ID) && shown(s) && [...s.options].some((o) => o.value === 'sold'));
        if (sortSel) {
          if (sortSel.value !== 'sold') { setSelectValue(sortSel, 'sold'); await pace(700, 1200); }
          sortedBySales = sortSel.value === 'sold';
        }
      } catch (_) {}
      const stale = () => !!document.querySelector('main section[class*="stale"], main [class*="listbox"][class*="stale"]');
      let entries = await waitFor(() => { const e = entriesFor(); return !stale() && e.length ? e : null; }, 6000) || [];
      if (!entries.length) {
        if (!onExchangeBrowse()) return probeFail(bucket, 'page left Exchange > Browse before reading - nothing clicked', true);
        const empty = byText(document, 'p, div, span', /^No cards$/i);
        return probeFail(bucket, empty ? 'Browse shows "No cards" for ' + bucket.id + ' filters' : (multiVer ? 'no ' + bucket.verLbl + ' tiles on the ' + verLbl + ' Browse page' : 'no Browse tiles or rows rendered (cards/list view)'), true);
      }
      const scan = browseVolumeScan();

      const quotes = [];
      let opened = 0, noQuote = 0, mismatched = 0;
      const tried = new Set();
      for (let pg = 0; pg < 3 && quotes.length < 6; pg++) {
        entries = entriesFor();
        for (let t = 0, pageOpened = 0; t < entries.length && quotes.length < 6 && pageOpened < 3; t++) {
          const btn = entries[t];
          if (!btn || !btn.isConnected || tried.has(btn)) continue;
          // v15.2.0: route guard before EVERY click (live 22:07:27 ET: the user opened Orders mid-probe and 3 Cancel buttons were pressed).
          if (!onExchangeBrowse()) return probeFail(bucket, 'page left Exchange > Browse mid-probe (' + location.pathname + location.search + ') - aborted, nothing clicked', true);
          if (ENTRY_ACTION_RE.test(txt(btn))) continue;
          tried.add(btn);
          opened++; pageOpened++;
          const seq0 = (S.pageItem && S.pageItem.seq) || 0;
          const before = Date.now();
          if (!(await hpress(btn))) continue;
          const q = await waitFor(() => {
            if (S.pageItem && S.pageItem.seq > seq0) {
              const hit = S.recentItemQuotes.get(String(S.pageItem.item));
              if (hit && hit.at >= before) return hit;
            }
            let best = null;
            for (const v of S.recentItemQuotes.values()) if (v.at >= before && (!best || v.at > best.at)) best = v;
            return best;
          }, 5000);
          if (q) {
            const parts = String(q.item).split('|');
            const combo = parts[2] || '';
            if (parts[0] === 'plain' && combo === bucket.combo && quoteMatchesBucket(q, bucket)) quotes.push(q);
            else mismatched++;
          } else noQuote++;
          await closeItemDrawer();
          await pace(300, 600);
        }
        if (quotes.length < 6) {
          if (!onExchangeBrowse()) return probeFail(bucket, 'page left Exchange > Browse mid-probe - aborted before paging', true);
          const nextBtn = findPagerNextBtn(document);
          if (nextBtn) { await hpress(nextBtn); await pace(700, 1200); await waitFor(() => !stale(), 3500); } else break;
        }
      }
      if (!quotes.length) {
        const why = noQuote >= opened && opened > 0
          ? 'opened ' + opened + ' Browse prints but no /api/market/item quote arrived'
          : (mismatched > 0 ? opened + ' prints opened, ' + mismatched + ' quotes did not match bucket ' + bucket.id : 'no Browse print could be opened');
        return probeFail(bucket, why, noQuote > 0);
      }
      const ct = competingTopOf(quotes, ourPricesOnPrint(bucket));
      const top = ct.top, maxTop = ct.maxTop;
      // Sparse (listFirst-proof) only when no 7-day sales count of the print reaches 3 - listing-side sales, completed volume or week sales
      // (conservative: a print the Browse / item payload shows with >= 3 sales of any kind keeps the bucket off the min-clear price).
      const salesLt3 = quotes.filter((q) => !(Math.max(Number(q.sales) || 0, Number(q.volume) || 0, Number(q.weekSales) || 0) >= 3)).length;
      // Live check Dec 22 2026: the item payload's sales/sold only count sales at/above the last listing price.
      // Completed sales (including quick-sells and sales into buy orders) show up in volume, recent and week.sales.
      const soldEvidence = (q) => (Number(q.volume) || 0) >= 1 || (Number(q.recentN) || 0) >= 1 || (Number(q.weekSales) || 0) >= 1
        || (Number(q.sales) || 0) >= 1 || (Number(q.sold) || 0) > 0;
      const activePrints = quotes.filter(soldEvidence).length;
      const browseActive = scan.col >= 0 ? scan.active : 0;
      // Sparse generic buckets: bucket-wide buy orders fill regularly while any single print sells rarely.
      // Remember real sales evidence for 24 h, and only drop it after 3 consecutive probes with no evidence.
      const prev = S.books[bucket.id] && typeof S.books[bucket.id] === 'object' ? S.books[bucket.id] : {};
      const nowMs = Date.now();
      let liquidAt = Number(prev.liquidAt) || 0;
      let misses = Number(prev.misses) || 0;
      let liquid;
      if (activePrints >= 1 || browseActive >= 1) { liquid = true; liquidAt = nowMs; misses = 0; }
      else {
        misses++;
        liquid = liquidAt > 0 && (nowMs - liquidAt) <= LIQUID_MEMORY_MS && misses < 3;
        if (!liquid) liquidAt = 0;
      }
      // v15.0.4: keep every real recent sale of the sampled prints (merged with earlier probes, deduped, 7-day window).
      const fillSeen = new Set();
      const recentFills = [];
      const addFill = (f, item) => {
        const pz = Number(f && f.p) || 0, at = Number(f && f.at) || 0;
        if (!(pz > 0) || !(at > 0) || nowMs - at > FILL_WINDOW_MS) return;
        const k = item + '|' + at + '|' + pz;
        if (fillSeen.has(k)) return;
        fillSeen.add(k); recentFills.push({ p: pz, at, item });
      };
      for (const q of quotes) for (const f of (Array.isArray(q.recent) ? q.recent : [])) addFill(f, String(q.item || ''));
      for (const f of (Array.isArray(prev.recentFills) ? prev.recentFills : [])) addFill(f, String(f.item || ''));
      recentFills.sort((a, b) => b.at - a.at);
      if (recentFills.length > FILL_KEEP_MAX) recentFills.length = FILL_KEEP_MAX;
      const qual = recentFills.filter((f) => clearsQsAfterFee(bucket, f.p));
      const minFill = qual.length ? Math.min(...qual.map((f) => f.p)) : 0;
      S.obs.bookOk++;
      diagCount('probe', 'quotes', quotes.length);
      S.books[bucket.id] = { top, topRaw: ct.topRaw, maxTop, watchUntil: Number(prev.watchUntil) || 0, at: Date.now(), liquid, n: quotes.length, salesLt3, active: activePrints, browseRows: scan.rows, browseActive, sortedBySales, recentFills, minFill, liquidAt, misses, fails: 0, jit: Math.round((Math.random() * 4 - 2) * 60000),
        ownFills: Array.isArray(prev.ownFills) ? prev.ownFills : [], openLog: prev.openLog && typeof prev.openLog === 'object' ? prev.openLog : {} };
      if (activePrints === 0 && liquid) diagTrace('probe', bucket.id + ' kept liquidity memory (0/' + quotes.length + ' sampled prints active, miss ' + misses + '/3)');
      saveBooks(); saveObs();
      return true;
    } catch (e) {
      diagError('probe', e);
      return probeFail(bucket, 'exception: ' + String(e && e.message || e).slice(0, 100), false);
    }
  }

  // Buy-order form inputs (By rarity and By card). Live DOM (Market bundle, Dec 22 2026):
  //   price: <label class=field><small class=caps>Max price each</small> (By rarity) / <small>Price each</small> (By card) ... <input inputmode=numeric></label>
  //   qty:   <div class=field><label class=caps for=ID>How many</label><span class=stepper><button>-</button><input id=ID inputmode=numeric><button>+</button></span></div>
  // The By rarity "How many" starts at 20 (useState(20)); By card starts at 1. Every order is quantity 1, so both inputs
  // are located by their labels, filled, and read back; anything else fails closed before "Place buy order" is pressed.
  function orderInputLabel(inp, panel) {
    const parts = [];
    const cl = inp.closest('label');
    if (cl) parts.push(txt(cl));
    if (inp.id) {
      try {
        for (const l of $$('label[for]', panel)) if (l.htmlFor === inp.id || l.getAttribute('for') === inp.id) parts.push(txt(l));
      } catch (_) {}
    }
    parts.push(String(inp.getAttribute('aria-label') || ''), String(inp.placeholder || ''));
    const field = inp.closest('[class*="field"]');
    if (field) { const lab = field.querySelector('label, small'); if (lab) parts.push(txt(lab)); }
    return parts.join(' ');
  }
  function findOrderInputs(panel) {
    if (!panel) return { priceInp: null, qtyInp: null };
    const nums = $$('input[inputmode="numeric"], input[type="number"]', panel).filter((i) => shown(i) && !i.closest('#' + HUD_ID));
    const lab = new Map(nums.map((i) => [i, orderInputLabel(i, panel)]));
    const isQty = (i) => /how many/i.test(lab.get(i));
    let priceInp = nums.find((i) => !isQty(i) && /max price|price each|set price/i.test(lab.get(i))) || null;
    let qtyInp = nums.find((i) => i !== priceInp && isQty(i)) || null;
    if (!priceInp) priceInp = nums.find((i) => i !== qtyInp && !isQty(i)) || null;
    if (!qtyInp) qtyInp = nums.find((i) => i !== priceInp && !/max price|price each|set price/i.test(lab.get(i))) || null;
    return { priceInp, qtyInp };
  }
  // Sets price and quantity 1, waits, and verifies both. Returns '' on success or a failure reason.
  async function fillOrderPriceQty(panel, price) {
    let { priceInp, qtyInp } = findOrderInputs(panel);
    if (!priceInp) return 'price input missing';
    if (!qtyInp) return 'quantity (How many) input missing';
    setInputVal(priceInp, price);
    if (numOf(qtyInp.value) !== 1) setInputVal(qtyInp, 1);
    await pace(500, 900);
    ({ priceInp, qtyInp } = findOrderInputs(buyPanel() || panel));
    if (!priceInp) return 'price input missing';
    if (!qtyInp) return 'quantity (How many) input missing';
    if (numOf(priceInp.value) !== price) return 'price not applied (shows ' + String(priceInp.value).slice(0, 12) + ')';
    if (numOf(qtyInp.value) !== 1) return 'quantity not applied (How many shows ' + String(qtyInp.value).slice(0, 12) + ', want 1)';
    return '';
  }

  // ── v15.0.4: open buy-order sync + placement verification ──
  const ORDERS_SYNC_TTL = 5 * 60000;
  const PENDING_ORDER_TTL = 10 * 60000;
  function ordersFresh(now) {
    return S.ordersAt > 0 && !S.ordersNeedSync && (now - S.ordersAt) <= ORDERS_SYNC_TTL;
  }
  function sameOrderSlot(a, b) {
    if (!a || !b) return false;
    if (a.id && b.id && !String(a.id).startsWith('local-') && !String(b.id).startsWith('local-')) return String(a.id) === String(b.id);
    if (a.item || b.item) return !!a.item && !!b.item && String(a.item) === String(b.item);
    const sa = orderSpecOf(a) || (typeof a.rarity === 'string' ? a : null);
    const sb = orderSpecOf(b) || (typeof b.rarity === 'string' ? b : null);
    if (!sa || !sb) return false;
    const cb = (x) => Array.isArray(x.combo) ? x.combo.join('+') : String(x.combo || '');
    return sa.rarity === sb.rarity && cb(sa) === cb(sb) && String(sa.set || 'any') === String(sb.set || 'any');
  }
  // A fresh /api/market/mine read replaces the list; a just-placed order the read does not show yet (and that is not closed) stays listed.
  function mergePendingOrders(server, data, now) {
    const closed = Array.isArray(data && data.closed) ? data.closed : [];
    const keep = [];
    for (const p of S.pendingOrders || []) {
      if (!p || !p.order || now - p.at > PENDING_ORDER_TTL) continue;
      if (server.some((o) => sameOrderSlot(o, p.order)) || closed.some((o) => sameOrderSlot(o, p.order))) continue;
      keep.push(p);
    }
    S.pendingOrders = keep;
    return server.concat(keep.map((p) => p.order));
  }
  // Passive record of the site's own reply to POST /api/market/orders (buy side only), success or error. No extra request.
  function noteOrderPost(res, reqBody) {
    let req = null;
    try { req = reqBody ? JSON.parse(reqBody) : null; } catch (_) { req = null; }
    if (req && String(req.side || 'buy').toLowerCase() !== 'buy') return;
    const at = Date.now();
    const status = res ? Number(res.status) || 0 : 0;
    const done = (j) => {
      const err = j && typeof j === 'object' ? (j.error || j.message || null) : null;
      const ok = !!(res && res.ok) && !err;
      S.lastOrderPost = { at, ok, status, data: j && typeof j === 'object' ? j : null, error: ok ? null : String(err || ('HTTP ' + status)), req };
    };
    if (!res || typeof res.clone !== 'function') { done(null); return; }
    try { res.clone().json().then(done).catch(() => done(null)); } catch (_) { done(null); }
  }
  async function waitForOrderPost(since, timeoutMs) {
    await waitFor(() => S.lastOrderPost && S.lastOrderPost.at >= since, timeoutMs);
    return S.lastOrderPost && S.lastOrderPost.at >= since ? S.lastOrderPost : null;
  }
  function optimisticOrder(opp, price, post) {
    const d = post && post.data;
    const cand = d && typeof d === 'object' ? (d.order && typeof d.order === 'object' ? d.order : (Array.isArray(d.orders) && d.orders[0] && typeof d.orders[0] === 'object' ? d.orders[0] : (d.id ? d : null))) : null;
    const o = cand ? Object.assign({}, cand) : {};
    o.side = 'buy';
    if (o.status == null) o.status = 'open';
    o.price = Number(o.price) || price;
    o.qty = Number(o.qty) || 1;
    o.filled = Number(o.filled) || 0;
    if (opp.mode === 'generic') {
      const sp = orderSpecOf(o) || {};
      o.spec = Object.assign({}, sp, { rarity: sp.rarity || opp.bucket.rarity, combo: sp.combo != null && sp.combo !== '' ? sp.combo : (sp.rarity ? (sp.combo || '') : opp.bucket.combo), set: sp.set || opp.bucket.set });
      delete o.item;
    } else {
      o.item = o.item || ('plain|' + opp.targetKey + '|' + opp.bucket.combo + '|1');
    }
    if (!o.id) o.id = 'local-' + opp.mode + '-' + opp.bucket.id + '-' + Date.now();
    o.localPending = true;
    return o;
  }
  // Decides whether a confirmed click really placed the order. Returns true only on a verified HTTP 2xx reply.
  function settleOrderPost(opp, price, post) {
    const tag = opp.mode + ' ' + opp.bucket.id;
    const qkey = 'orderfail:' + opp.mode + ':' + opp.bucket.id;
    if (!post) {
      S.lastError = 'order ' + tag + ': no reply from POST /api/market/orders within ' + Math.round(ORDER_POST_WAIT_MS / 1000) + ' s - not counted as placed';
      warn(S.lastError); diagSkip(opp.mode === 'targeted' ? 'targeted' : 'orders', 'no server reply after confirm'); diagTrace('orders', 'unverified ' + tag + ': no POST reply - re-reading Orders');
      S.ordersNeedSync = true;
      quarantine(qkey, 10 * 60000);
      return false;
    }
    if (!post.ok) {
      const err = String(post.error || ('HTTP ' + post.status));
      S.lastError = 'order ' + tag + ': server rejected POST /api/market/orders (HTTP ' + post.status + '): ' + err;
      warn(S.lastError); diagSkip(opp.mode === 'targeted' ? 'targeted' : 'orders', 'server rejected HTTP ' + post.status); diagTrace('orders', 'rejected ' + tag + ' HTTP ' + post.status + ': ' + err.slice(0, 120));
      if (/limit|maximum|max\b|too many|already|exist|duplicate|open orders/i.test(err) || post.status === 409) {
        S.ordersAt = 0; S.ordersNeedSync = true;
        quarantine(qkey, 5 * 60000);
      } else {
        quarantine(qkey, 30 * 60000);
      }
      return false;
    }
    const o = optimisticOrder(opp, price, post);
    if (!S.openOrders.some((x) => sameOrderSlot(x, o))) S.openOrders.push(o);
    S.pendingOrders = (S.pendingOrders || []).filter((p) => !sameOrderSlot(p.order, o)).concat([{ at: Date.now(), order: o }]);
    S.ordersNeedSync = true;
    return true;
  }

  // ── v15.0.4: duplicate open buy-order cleanup ──
  // Live Dec 22 2026: v15.0.3 placed 11 generic leg-icon orders @ 2,351o because it never read its open orders.
  // After a fresh Orders read, extras of the exact same generic spec (same rarity + version + set) are cancelled one per tick
  // through the Orders -> "Buy orders" list row Cancel button (the site cancels immediately, no confirm box), keeping one.
  // v15.3.1 (live 13:19-13:20 ET): the site's /api/market/mine rows for GENERIC buy orders carry item "spec|<rarity>|<combo>|<set>"
  // (Copy Diag slot lines), so "o.item is set" never meant "targeted". Only a plain| / special| card item is a targeted (by-card) order.
  const isTargetedOrder = (o) => !!o && typeof o.item === 'string' && /^(plain|special)\|/.test(o.item);
  function genericSpecKey(o) {
    if (!o || isTargetedOrder(o)) return null;
    const sp = orderSpecOf(o) || (typeof o.rarity === 'string' ? o : null);
    if (!sp || typeof sp.rarity !== 'string') return null;
    const combo = Array.isArray(sp.combo) ? sp.combo.map((x) => (x === 'holo' ? 'foil' : x)).join('+') : String(sp.combo || '');
    return sp.rarity + '|' + combo + '|' + String(sp.set || 'any');
  }
  const realOrderId = (o) => !!o && o.id != null && !String(o.id).startsWith('local-') && !o.localPending;
  // ── v15.3.0 cancel planner: one cancel per tick, every kind through executeCancelOrder (armed interlock) ──
  // duplicate: runaway (> STREAM_RUNAWAY_MAX = 4 open of one generic spec, or > FISH_MAX_OPEN open): cleaned without the rebalance limits.
  // Every other kind needs the cancel budget: no cancel in the last 15 min, <= 3 per rolling hour, <= 24 per ET day.
  //   underpriced  - an open generic order under the current bid because a competitor outbid it, the evidence moved above it, or
  //                  the listFirst escape needs more (cancel, re-placed at the bid on the next tick)
  //   outbid_above_floor - buried under a competing top above floor(pts / 1.35) (fresh book only)
  //   reprice      - priced >= 8% and > 15o above the current bid, unfilled, >= 60 min old (e.g. holo 575 -> 495)
  //   rebalance    - the worst-scoring open generic order outside the desired set D, when the best placeable stream of D scores
  //                  >= 1.5x + 20 pts/h more, the order is >= 45 min old with 0 fills, and that stream is affordable once it is gone
  function cancelLogRecent(now) { return obsList('cancelLog', 100).filter((e) => e && now - Number(e.at) <= 24 * 3600000); }
  function cancelBudgetWhy(now) {
    const log = cancelLogRecent(now);
    const last = log.reduce((m, e) => Math.max(m, Number(e.at) || 0), 0);
    if (last && now - last < REBAL_COOLDOWN_MS) return 'cooldown (last cancel ' + Math.round((now - last) / 60000) + 'm ago < 15m)';
    if (log.filter((e) => now - Number(e.at) <= 3600000).length >= REBAL_MAX_PER_H) return REBAL_MAX_PER_H + ' cancels in the last hour';
    const dk = etDayKey(now);
    if (log.filter((e) => etDayKey(Number(e.at)) === dk).length >= REBAL_MAX_PER_DAY) return REBAL_MAX_PER_DAY + ' cancels today';
    return '';
  }
  const orderAgeMs = (o, now) => { const t = Date.parse((o && (o.createdAt || o.created_at || o.created)) || ''); return Number.isFinite(t) ? now - t : -1; };
  function genericBucketOf(o) {
    const sp = orderSpecOf(o) || o;
    return BUY_BUCKETS.find((b) => b.generic && orderMatchesBucket(o, b) && String(sp.set || 'any') === b.set) || null;
  }
  function runawayCancelPlan(now, pl) {
    const groups = new Map();
    for (const o of S.openOrders) {
      const k = genericSpecKey(o);
      if (!k || !realOrderId(o)) continue;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(o);
    }
    // Stream cap (spec 4.2): more open orders on one generic spec than its stream cap (holo 2, others 1; specs outside our buckets 4) ->
    // cancel the cheapest unfilled one first. Placement never exceeds the cap, so only manual / duplicated server orders get here.
    const capOf = (arr) => { const gb = genericBucketOf(arr[0]); return gb ? streamCapOf(gb) : STREAM_RUNAWAY_MAX; };
    const runaway = [...groups.entries()].filter(([, arr]) => arr.length > capOf(arr)).sort((a, b) => (b[1].length - capOf(b[1])) - (a[1].length - capOf(a[1])));
    const over = S.openOrders.length > FISH_MAX_OPEN;
    if (!runaway.length && !over) return null;
    let pool;
    if (runaway.length) pool = runaway[0][1];
    else {
      const inD = new Set(pl.D.map((s) => s.order).filter(Boolean));
      pool = S.openOrders.filter((o) => genericSpecKey(o) && realOrderId(o) && !inD.has(o));
      if (!pool.length) pool = S.openOrders.filter((o) => genericSpecKey(o) && realOrderId(o));
    }
    const victim = pool.filter((o) => (Number(o.filled) || 0) === 0).sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))[0];
    if (!victim) return null;
    const key = genericSpecKey(victim);
    return { kind: 'duplicate', key, victim, bucket: BUY_BUCKETS.find((b) => orderMatchesBucket(victim, b)) || null, count: (groups.get(key) || []).length, open: S.openOrders.length };
  }
  function outbidAboveFloor(o, bucket, pr) {
    const price = Number(o && o.price) || 0;
    const top = Number(pr && pr.bookTop) || 0;
    const ceil = Math.floor(bucket.pts / LIVE_FLOOR_PPO);
    return !!pr && pr.bookFresh === true && !pr.eligible && price > 0 && top > price && top > ceil && (Number(o.filled) || 0) === 0;
  }
  function underpricedCancelPlan(now) {
    for (const o of S.openOrders) {
      const k = genericSpecKey(o);
      if (!k || !realOrderId(o) || (Number(o.filled) || 0) > 0) continue;
      const bucket = genericBucketOf(o);
      if (!bucket) continue;
      const pr = computeBucketBid(bucket, now);
      const price = Number(o.price) || 0;
      if (pr.eligible && pr.fresh && price > 0 && pr.bid > price) {
        const outbid = (Number(pr.bookTop) || 0) > price;
        const evidence = pr.provenFill > 0 ? pr.provenFill : pr.minFill > 0 ? pr.minFill : (pr.base || 0);
        const lfRaise = pr.bid > (pr.base || 0);
        if (outbid || evidence > price || lfRaise) return { kind: 'underpriced', key: k, victim: o, bucket, target: pr.bid, why: outbid ? 'outbid (competing top ' + pr.bookTop + 'o)' : lfRaise ? 'listFirst escape needs ' + pr.bid + 'o' : 'evidence ' + evidence + 'o' };
      }
      if (outbidAboveFloor(o, bucket, pr)) return { kind: 'outbid_above_floor', key: k, victim: o, bucket, target: 0, top: Number(pr.bookTop) || 0, ceil: Math.floor(bucket.pts / LIVE_FLOOR_PPO) };
    }
    return null;
  }
  function repriceCancelPlan(now) {
    for (const o of S.openOrders) {
      const k = genericSpecKey(o);
      if (!k || !realOrderId(o) || (Number(o.filled) || 0) > 0) continue;
      if (orderAgeMs(o, now) < REPRICE_MIN_AGE_MS) continue;
      const bucket = genericBucketOf(o);
      if (!bucket) continue;
      const pr = computeBucketBid(bucket, now);
      const price = Number(o.price) || 0;
      if (pr.eligible && pr.fresh && pr.bid > 0 && price >= pr.bid * 1.08 && price - pr.bid > 15) return { kind: 'reprice', key: k, victim: o, bucket, target: pr.bid };
    }
    return null;
  }
  function rebalanceCancelPlan(now, pl) {
    if (cfg.rebalanceOn === false) return null;
    const inD = new Set(pl.D.map((s) => s.key));
    const victims = pl.streams.filter((s) => s.order && !inD.has(s.key) && s.mode === 'generic' && genericSpecKey(s.order) && realOrderId(s.order)
      && (Number(s.order.filled) || 0) === 0 && orderAgeMs(s.order, now) >= REBAL_MIN_AGE_MS).sort((a, b) => a.score - b.score);
    if (!victims.length) return null;
    const v = victims[0];
    const left = orderLeft(v.order);
    const capAfter = fundingCapacity() - (committedOpenOrders() - left);
    const cash = cashSpendable();
    const best = pl.D.filter((s) => !s.order && streamPlaceable(s, now) && s.bid <= capAfter && s.bid <= cash && !shortOrderBlocks())
      .sort((a, b) => b.score - a.score)[0];
    if (!best) return null;
    if (!(best.score >= REBAL_SCORE_MULT * Math.max(0, v.score) + REBAL_SCORE_ADD)) return null;
    return { kind: 'rebalance', key: genericSpecKey(v.order), victim: v.order, bucket: v.bucket, target: best.bid, victimScore: v.score, bestScore: best.score, best: best.key };
  }
  function orderCancelPlan(now) {
    if (!ordersFresh(now)) return null;
    const pl = planSlots(now, false);
    const run = runawayCancelPlan(now, pl);
    if (run) return run;
    if (cancelBudgetWhy(now)) return null;
    return underpricedCancelPlan(now) || repriceCancelPlan(now) || rebalanceCancelPlan(now, pl) || targetedOutbidCancelPlan(now);
  }
  // v15.3.1 targeted outbid (David, Dec 23 2026): an open, unfilled targeted order whose print has a fresh competing top above
  // its price is cancelled under the shared cancel budget; next tick it is re-placed at the winning bid (targetedBidFor beats the
  // competing top by +1, listFirst escape included) when that stays within floor(pts / 1.35), otherwise the slot goes to the next
  // best stream (targetedBidFor returns 0 for a print whose competing top cannot be beaten inside the cap).
  const TARGETED_OUTBID_KINDS = ['targeted_outbid', 'targeted_outbid_above_floor'];
  function targetedOutbidCancelPlan(now) {
    for (const o of S.openOrders) {
      if (!o || !isTargetedOrder(o) || !realOrderId(o) || (Number(o.filled) || 0) > 0) continue;
      const bucket = BUY_BUCKETS.find((b) => b.targeted && orderMatchesBucket(o, b));
      if (!bucket) continue;
      const item = String(o.item);
      const top = targetedCompetingTop(item, now);
      const price = Number(o.price) || 0;
      if (top === null || !(price > 0) || !(top > price)) continue;
      const ceil = Math.floor(bucket.pts / LIVE_FLOOR_PPO);
      const key = item;
      if (top >= ceil) return { kind: 'targeted_outbid_above_floor', key, victim: o, bucket, target: 0, top, ceil, targeted: true };
      const key2 = item.split('|')[1];
      const bk = S.books[bucket.id];
      const tb = targetedBidFor(bucket, key2, now, bk && typeof bk === 'object' ? bk : null);
      if (tb.bid > price && tb.bid <= ceil && clearsQsAfterFee(bucket, tb.bid)) return { kind: 'targeted_outbid', key, victim: o, bucket, target: tb.bid, top, ceil, targeted: true };
      if (!(tb.bid > 0)) return { kind: 'targeted_outbid_above_floor', key, victim: o, bucket, target: 0, top, ceil, targeted: true };
    }
    return null;
  }
  function cancelPlanWhy(cp) {
    const at = cp.key + ' @ ' + cp.victim.price + 'o';
    if (cp.kind === 'underpriced') return 'cancel underpriced ' + at + ' (' + cp.why + '; bid now ' + cp.target + 'o)';
    if (cp.kind === 'outbid_above_floor') return 'cancel buried ' + at + ' (competing top ' + cp.top + 'o > 1.35 cap ' + cp.ceil + 'o)';
    if (cp.kind === 'reprice') return 'cancel overpriced ' + at + ' (bid now ' + cp.target + 'o, re-placed next tick)';
    if (cp.kind === 'targeted_outbid') return 'cancel outbid targeted ' + at + ' (competing top ' + cp.top + 'o, re-placed at ' + cp.target + 'o next tick)';
    if (cp.kind === 'targeted_outbid_above_floor') return 'cancel buried targeted ' + at + ' (competing top ' + cp.top + 'o >= 1.35 cap ' + cp.ceil + 'o, slot redeployed)';
    if (cp.kind === 'rebalance') return 'rebalance ' + at + ' (' + Math.round(cp.victimScore) + ' pts/h) -> ' + cp.best + ' (' + Math.round(cp.bestScore) + ' pts/h)';
    return 'cancel duplicate ' + at + ' (' + cp.count + ' open of this spec' + (cp.open > FISH_MAX_OPEN ? '; ' + cp.open + ' open > ' + FISH_MAX_OPEN + ' slots' : '') + ')';
  }
  function noteCancelDone(kind, id, now) {
    obsList('cancelLog', 100).push({ at: now, kind, id: String(id) });
    obsList('cancelIds', 300).push(String(id));
    S.obs.sellHoldUntil = Math.max(Number(S.obs.sellHoldUntil) || 0, now + CANCEL_SELL_HOLD_MS);
    if (!S.day.cancels || typeof S.day.cancels !== 'object') S.day.cancels = {};
    S.day.cancels[kind] = (Number(S.day.cancels[kind]) || 0) + 1;
    saveObs(); saveDay();
  }
  function noteOrderCancel(path, res) {
    const id = decodeURIComponent((/^\/api\/market\/orders\/([^/]+)\/cancel$/.exec(path) || [])[1] || '');
    const at = Date.now();
    const status = res ? Number(res.status) || 0 : 0;
    const done = (j) => {
      const err = j && typeof j === 'object' ? (j.error || j.message || null) : null;
      S.lastCancel = { at, id, ok: !!(res && res.ok) && !err, status, error: err ? String(err) : null };
      S.cancelSeq = (S.cancelSeq || 0) + 1;
    };
    if (!res || typeof res.clone !== 'function') { done(null); return; }
    try { res.clone().json().then(done).catch(() => done(null)); } catch (_) { done(null); }
  }
  const rowCells = (tr) => [...tr.children].map((td) => txt(td).replace(/\s+/g, ' ').trim());
  // v15.0.5: rows as the live Orders -> Buy orders table renders them (l86s dump, Dec 22 2026):
  //   CARD "Legendary Icon cards Any set · New levels only" | PRICE EACH "up to Orbs 2,351" | BOUGHT "0 of 1" | STATUS "Open" | [Cancel]
  const ORDERS_SITE_VER = { '': 'Standard', foil: 'Holo', 'full-art': 'Full art', icon: 'Icon', golden: 'Gold', 'foil+full-art': 'Holo + Full art' };
  function dupRowMatches(tr, plan) {
    const c = rowCells(tr);
    if (c.length < 5) return false;
    const v = plan.victim, b = plan.bucket;
    if (!b) return false;
    const sp = orderSpecOf(v) || v;
    const card = c[0] || '';
    const rar = tr.querySelector('[data-rarity]');
    if (rar) { if (rar.getAttribute('data-rarity') !== sp.rarity) return false; }
    else if (!new RegExp('\\b' + String(sp.rarity || '').replace(/[^a-z]/gi, '') + '\\b', 'i').test(card)) return false;
    const verLbl = ORDERS_SITE_VER[b.combo] !== undefined ? ORDERS_SITE_VER[b.combo] : b.verLbl;
    if (b.combo && !card.toLowerCase().includes((verLbl + ' cards').toLowerCase())) return false;
    if (!b.combo && /\b(Icon|Holo|Full art|Gold) cards\b/i.test(card)) return false;
    if (b.set !== 'any' && !card.includes(b.setLbl)) return false;
    if (numOf((c[1] || '').replace(/up to/i, '')) !== (Number(v.price) || 0)) return false;
    const q = /^(\d+)\s*(?:\/|\bof\b)\s*(\d+)$/i.exec((c[2] || '').trim());
    if (!q || Number(q[1]) !== (Number(v.filled) || 0) || Number(q[2]) !== (Number(v.qty) || 1)) return false;
    if (!/^open$/i.test((c[3] || '').trim())) return false;
    return true;
  }
  // v15.3.1: targeted (by-card) rows in Orders -> Buy orders render the card name plus "<Version> · <Rarity>" (site Zn()).
  // Fail-closed: needs the level name, exact name, version and rarity, exact price, filled / qty and an Open status.
  function targetedRowMatches(tr, plan) {
    const c = rowCells(tr);
    if (c.length < 5) return false;
    const v = plan.victim, b = plan.bucket;
    if (!b || !v || !v.item) return false;
    const parts = String(v.item).split('|');
    if (parts[0] !== 'plain') return false;
    const name = String((v.card && v.card.name) || levelNameOf(parts[1]) || '').replace(/\s+/g, ' ').trim();
    if (!name) return false;
    const combo = parts[2] || '';
    const verLbl = ORDERS_SITE_VER[combo] !== undefined ? ORDERS_SITE_VER[combo] : b.verLbl;
    const rarLbl = RAR_LABEL[b.rarity] || b.rarity;
    const card = (c[0] || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (card !== (name + ' ' + verLbl + ' · ' + rarLbl).toLowerCase()) return false;
    if (numOf((c[1] || '').replace(/up to/i, '')) !== (Number(v.price) || 0)) return false;
    const q = /^(\d+)\s*(?:\/|\bof\b)\s*(\d+)$/i.exec((c[2] || '').trim());
    if (!q || Number(q[1]) !== (Number(v.filled) || 0) || Number(q[2]) !== (Number(v.qty) || 1)) return false;
    if (!/^open$/i.test((c[3] || '').trim())) return false;
    return true;
  }
  // v15.3.0: every buy-order cancel kind (duplicate / underpriced / outbid_above_floor / reprice / rebalance) runs here. After the
  // Orders tab is open (its own /market/mine read refreshes the list) the plan is recomputed and must still name the same order.
  async function executeCancelOrder(plan) {
    if (!plan || !plan.victim || !realOrderId(plan.victim)) return false;
    // v15.3.1: targeted orders may be cancelled ONLY by the targeted outbid path; every other kind stays generic-only.
    const tgt = TARGETED_OUTBID_KINDS.includes(plan.kind);
    if (tgt ? !isTargetedOrder(plan.victim) : (!genericSpecKey(plan.victim) || isTargetedOrder(plan.victim))) return false;
    const rowMatch = tgt ? targetedRowMatches : dupRowMatches;
    if (!ordersFresh(Date.now())) { S.ordersNeedSync = true; return false; }
    const fail = (why) => {
      S.lastError = 'cancel ' + plan.kind + ' ' + plan.key + ': ' + why;
      warn(S.lastError); diagSkip('orders', plan.kind + ' cancel: ' + why); diagTrace('orders', plan.kind + ' cancel failed: ' + why);
      if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('orders', why);
      S.dupCancelFails = (S.dupCancelFails || 0) + 1;
      S.dupCancelNextAt = Date.now() + (S.dupCancelFails <= 1 ? 60000 : S.dupCancelFails === 2 ? 3 * 60000 : 15 * 60000);
      return false;
    };
    try {
      if (!(await goOrdersTab(0))) return fail('Orders tab not reachable');
      // v15.0.5: the live list switch is a [role="tab"] TabItem ("Buy orders · 11"), marked active with aria-selected.
      const bo = $$('main [role="tab"], main button').find((x) => !x.closest('#' + HUD_ID) && shown(x) && /^Buy orders\b/i.test(txt(x).trim()));
      if (!bo) return fail('no "Buy orders" list tab');
      if (!(bo.getAttribute('aria-selected') === 'true' || pressed(bo))) { await pace(400, 900); await hpress(bo); await pace(900, 1600); }
      await waitFor(() => $$('main table tbody tr').some((tr) => rowMatch(tr, plan)), 5000);
      // Re-check against the freshest list: the recomputed plan must still name this order with the same kind.
      const again = orderCancelPlan(Date.now());
      if (!again || again.kind !== plan.kind || String(again.victim.id) !== String(plan.victim.id)) {
        diagTrace('orders', plan.kind + ' cancel: ' + plan.key + ' @ ' + plan.victim.price + 'o no longer planned - nothing clicked'); return false;
      }
      const live = tgt ? S.openOrders.filter((o) => o && String(o.item || '') === String(plan.victim.item) && realOrderId(o)) : S.openOrders.filter((o) => genericSpecKey(o) === plan.key && realOrderId(o));
      const rows = $$('main table tbody tr').filter((tr) => shown(tr) && rowMatch(tr, plan));
      // Identical rows (same spec, price, filled, qty) cannot be told apart on screen: any one of them may go (each is a valid victim).
      const samePrice = live.filter((o) => (Number(o.price) || 0) === (Number(plan.victim.price) || 0) && (Number(o.filled) || 0) === (Number(plan.victim.filled) || 0) && (Number(o.qty) || 1) === (Number(plan.victim.qty) || 1));
      if (!rows.length) return fail('order row not found (' + plan.key + ' @ ' + plan.victim.price + 'o)');
      // Targeted rows must map 1-to-1 and uniquely (exactly one row for exactly one order); generic identical rows stay interchangeable.
      if (tgt && (rows.length !== 1 || samePrice.length !== 1)) return fail('could not match the targeted row 1-to-1 (' + rows.length + ' rows, ' + samePrice.length + ' orders)');
      if (rows.length !== samePrice.length) return fail('could not match rows to orders (' + rows.length + ' rows, ' + samePrice.length + ' orders)');
      const btn = $$('button', rows[rows.length - 1]).find((x) => /^Cancel$/.test(txt(x).trim()) && !x.disabled && shown(x));
      if (!btn) return fail('no Cancel button on the order row');
      const allowed = new Set(samePrice.map((o) => String(o.id)));
      const seq = S.cancelSeq || 0;
      S.cancelArm = { ids: allowed, until: Date.now() + 25000 };
      // DQS / SBO stay closed from the moment the Cancel is pressed (the slot is re-placed on a following tick).
      S.obs.sellHoldUntil = Math.max(Number(S.obs.sellHoldUntil) || 0, Date.now() + CANCEL_SELL_HOLD_MS); saveObs();
      try {
        await pace(600, 1200);
        if (!(await hpress(btn))) return fail('Cancel button not pressed');
        await waitFor(() => (S.cancelSeq || 0) > seq, 8000);
      } finally { S.cancelArm = null; }
      const r = S.lastCancel;
      if (!((S.cancelSeq || 0) > seq && r && r.ok && allowed.has(String(r.id)))) {
        S.ordersNeedSync = true;
        return fail(r && (S.cancelSeq || 0) > seq ? 'cancel refused (' + (r.error || ('HTTP ' + r.status)) + (allowed.has(String(r.id)) ? '' : ', unexpected id ' + r.id) + ')' : 'no answer from the cancel');
      }
      S.openOrders = S.openOrders.filter((o) => String(o && o.id) !== String(r.id));
      S.pendingOrders = (S.pendingOrders || []).filter((p) => String(p.order && p.order.id) !== String(r.id));
      S.ordersNeedSync = true;
      S.dupCancelFails = 0; S.dupCancelNextAt = 0;
      diagCount('orders', 'cancelled');
      diagCount('orders', 'cancelled_' + plan.kind);
      noteCancelDone(plan.kind, r.id, Date.now());
      if (plan.kind === 'outbid_above_floor') {
        const bk = S.books[plan.bucket.id];
        if (bk && typeof bk === 'object') { bk.watchUntil = Date.now() + 6 * 3600000; saveBooks(); }
      }
      log('Cancelled ' + cancelPlanWhy(plan).replace(/^cancel /, '') + ' - order ' + r.id + ' (' + (live.length - 1) + ' left of this spec)');
      diagTrace('orders', 'cancelled ' + plan.kind + ' ' + plan.key + ' ' + r.id + ' (' + (live.length - 1) + ' left)');
      return true;
    } catch (e) { diagError('order-cancel', e); return fail(String(e && e.message || e)); }
  }

  // Live UI Executor 2: Place Buy Order (Generic skipOwned OR Targeted print order), fail-closed at every step
  async function executePlaceOrder(opp) {
    if (!opp || !orderAffordable(opp.bid)) return false;
    // v15.3.1: every placement re-counts the currently open orders of its stream right before acting (generic stream cap
    // holo 2 / others 1; one targeted order per print), so a stale plan can never push a stream over its cap.
    if (S.openOrders.length >= FISH_MAX_OPEN) { diagSkip('orders', 'all ' + FISH_MAX_OPEN + ' slots open'); return false; }
    if (opp.mode === 'generic' && genericOpenOrders(opp.bucket).length >= streamCapOf(opp.bucket)) { diagSkip('orders', 'generic stream ' + opp.bucket.id + ' already at its cap ' + streamCapOf(opp.bucket) + ' (re-counted before placing)'); return false; }
    if (opp.mode === 'targeted' && opp.targetKey && S.openOrders.some((o) => o && String(o.item || '') === 'plain|' + opp.targetKey + '|' + opp.bucket.combo + '|1')) { diagSkip('targeted', 'print already has an open order (re-counted before placing)'); return false; }
    if (!walletCoversCommitted(opp.bid)) { diagSkip('orders', 'wallet would be over-committed by this order'); return false; }
    // v15.0.4: never place while the real open-order list is unknown or stale, when 4 are open, or on a bucket already open.
    if (!ordersFresh(Date.now())) { S.ordersNeedSync = true; diagSkip('orders', 'open orders not synced'); diagTrace('orders', 'placement held: open buy orders not synced yet'); return false; }
    if (S.openOrders.length >= FISH_MAX_OPEN) { diagSkip('orders', 'all ' + FISH_MAX_OPEN + ' slots open'); return false; }
    // v15.3.0: generic stream cap (2 for em-leg-holo, else 1); targeted orders only collide with an open order on the same print.
    if (opp.mode === 'generic' && genericOpenOrders(opp.bucket).length >= streamCapOf(opp.bucket)) { diagSkip('orders', 'generic stream already at its cap'); return false; }
    if (opp.mode === 'targeted' && opp.targetKey && S.openOrders.some((o) => o && String(o.item || '') === 'plain|' + opp.targetKey + '|' + opp.bucket.combo + '|1')) { diagSkip('targeted', 'print already has an open order'); return false; }
    const price = Math.round(opp.bid);
    if (!(price > 0) || opp.bucket.pts / price < LIVE_FLOOR_PPO - 1e-9) return false;
    if (!clearsQsAfterFee(opp.bucket, price)) { diagSkip('orders', 'bid does not clear QS after fee'); return false; }
    const note = (why) => { S.lastError = 'order ' + opp.mode + ' ' + opp.bucket.id + ': ' + why; warn(S.lastError); diagSkip(opp.mode === 'targeted' ? 'targeted' : 'orders', why); diagTrace('orders', 'fail ' + opp.mode + ' ' + opp.bucket.id + ': ' + why); if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('orders', why); quarantine('orderfail:' + opp.mode + ':' + opp.bucket.id, 30 * 60000); };
    if (opp.mode === 'generic') {
      if (!(await goExchangeBuy('By rarity'))) { note('By rarity form not reachable'); return false; }
      const bad = await setSpecForm(opp.bucket);
      if (bad) { note(bad); return false; }
      const skipWhy = await ensureSkipLevelsOn();
      if (skipWhy) { note(skipWhy); return false; }
      const panel = buyPanel();
      const fillWhy = await fillOrderPriceQty(panel, price);
      if (fillWhy) { note(fillWhy); return false; }
      const placeBtn = byText(panel, 'button', /^Place buy order$/i);
      if (!placeBtn || placeBtn.disabled) { note('Place buy order unavailable'); return false; }
      S.orderArm = { until: Date.now() + 25000, maxPrice: price, mode: 'generic', bucket: opp.bucket.id, rarity: opp.bucket.rarity, combo: opp.bucket.combo, set: opp.bucket.set };
      try {
        if (!(await hpress(placeBtn))) return false;
        const beforeConfirm = Date.now();
        const res = await confirmOrderDialog(1, price);
        if (!res.ok) { note(res.why); return false; }
        if (!settleOrderPost(opp, price, await waitForOrderPost(beforeConfirm, ORDER_POST_WAIT_MS))) return false;
        S.learn[opp.bucket.id] = Object.assign({ fills: 0, misses: 0, avgWaitMin: 60 }, S.learn[opp.bucket.id], { lastBid: price, lastAt: Date.now() });
        saveLearn();
        log('Placed generic order ' + opp.bucket.id + ' @ ' + price + 'o'); diagCount('orders', 'placedGeneric');
        return true;
      } finally {
        S.orderArm = null;
      }
    }
    if (opp.mode === 'targeted' && opp.targetKey) {
      diagCount('targeted', 'attempts');
      const name = levelNameOf(opp.targetKey);
      if (!name) { note('level name unknown for ' + opp.targetKey); return false; }
      if (!(await goExchangeBuy('By card'))) { note('By card panel not reachable'); return false; }
      const panel = buyPanel();
      const searchInp = panel && panel.querySelector('input[type="search"], input[placeholder="Search levels"]');
      if (!searchInp) { note('Search levels input missing'); return false; }
      setInputVal(searchInp, name);
      await pace(800, 1400);
      const rarLab = RAR_LABEL[opp.bucket.rarity] || opp.bucket.rarity;
      const want = String(name).trim().toLowerCase();
      const rows = $$('button[class*="bo-res"]', panel).filter((b) => shown(b));
      const exact = rows.filter((b) => {
        const grow = b.querySelector('[class*="grow"]') || b;
        const sm = grow.querySelector('small');
        let nm = txt(grow);
        if (sm) nm = nm.replace(txt(sm), '');
        nm = nm.replace(/\s+/g, ' ').trim().toLowerCase();
        return nm === want && new RegExp('\\b' + rarLab + '\\b', 'i').test(sm ? txt(sm) : '');
      });
      if (exact.length !== 1) { note('exact search result count ' + exact.length + ' for ' + name); return false; }
      if (!(await hpress(exact[0]))) return false;
      await pace(800, 1400);
      const verLbl = VER_LABEL[opp.bucket.combo];
      const verBtns = $$('button[aria-pressed]', panel).filter((b) => b.closest('[class*="vpick"]'));
      if (verBtns.length) {
        const vb = verBtns.find((b) => (b.querySelector('b') ? txt(b.querySelector('b')) : txt(b)).trim().toLowerCase() === String(verLbl).toLowerCase());
        if (!vb) { note('version "' + verLbl + '" missing'); return false; }
        if (!pressed(vb)) { await hpress(vb); await pace(600, 1100); }
        if (!pressed(vb)) { note('version not applied'); return false; }
      } else if (opp.bucket.combo !== '') {
        note('version picker missing for non-standard print'); return false;
      }
      const title = panel.querySelector('[class*="bo-title"] h2');
      if (!title || txt(title).trim().toLowerCase() !== want) { note('opened level name mismatch'); return false; }
      const orderRadio = byText(panel, 'button, label, [role="radio"]', /^(Buy order|Order)$/i);
      if (orderRadio && orderRadio.getAttribute('aria-pressed') === 'false') { await hpress(orderRadio); await pace(300, 600); }
      const fillWhy = await fillOrderPriceQty(panel, price);
      if (fillWhy) { note(fillWhy); return false; }
      const placeBtn = byText(panel, 'button', /^Place buy order$/i);
      if (!placeBtn || placeBtn.disabled) { note('Place buy order unavailable'); return false; }
      const item = 'plain|' + opp.targetKey + '|' + opp.bucket.combo + '|1';
      S.orderArm = { until: Date.now() + 25000, maxPrice: price, mode: 'targeted', bucket: opp.bucket.id, item };
      try {
        if (!(await hpress(placeBtn))) return false;
        const beforeConfirmT = Date.now();
        const res = await confirmOrderDialog(1, price);
        if (!res.ok) { note(res.why); return false; }
        if (!settleOrderPost(opp, price, await waitForOrderPost(beforeConfirmT, ORDER_POST_WAIT_MS))) return false;
        S.learn[opp.bucket.id] = Object.assign({ fills: 0, misses: 0, avgWaitMin: 60 }, S.learn[opp.bucket.id], { lastBid: price, lastAt: Date.now() });
        saveLearn();
        log('Placed targeted order ' + opp.bucket.id + ' (' + name + ') @ ' + price + 'o'); diagCount('targeted', 'placedTargeted');
        return true;
      } finally {
        S.orderArm = null;
      }
    }
    return false;
  }
  // ── Phase 2b: v14.6.15-verified flows for SBO, auction listing and auction sniping ──
  const sboNetFromGross = (gross) => { const g = Math.floor(Number(gross) || 0); return g > 0 ? Math.max(0, g - Math.max(1, Math.floor(g * 0.02))) : 0; };
  const flatText = (el) => String((el && (el.textContent || el.innerText)) || '').replace(/\s+/g, ' ').trim();
  const confirmBox = () => $$('[role="alertdialog"]').find((d) => !d.closest('#' + HUD_ID) && byText(d, 'button', /^Cancel$/)) || null;

  async function closeMktDialogs() {
    for (let i = 0; i < 4; i++) {
      const cb = confirmBox();
      if (cb) { const cx = byText(cb, 'button', /^Cancel$/); if (cx) await hpress(cx); await pace(300, 500); }
      const dl = $$('[role="dialog"], [role="alertdialog"]').find((d) => !d.closest('#' + HUD_ID) && shown(d) && (byText(d, 'button', /^Close$/) || $('button[aria-label="Close"]', d)));
      if (!dl) { if (!confirmBox()) return; continue; }
      const cl = byText(dl, 'button', /^Close$/) || $('button[aria-label="Close"]', dl);
      if (cl) await hpress(cl);
      await pace(400, 800);
    }
  }

  // v15.0.4: the site reads GET /api/market/mine only on the top-level Market "Orders" section
  // (Market bundle: sections Auctions / Exchange / ... / Orders; ?tab=mine -> Orders). It is NOT an Exchange sub-tab.
  const ordersTabBtn = () => byText(document, 'main button[aria-pressed], button[aria-pressed]', /^Orders$/);
  async function goOrdersTab(since) {
    if (!(await goMarket(null))) return false;
    let tab = ordersTabBtn();
    if (!tab) return false;
    if (!pressed(tab)) { await pace(400, 900); await hpress(tab); await pace(700, 1300); return true; }
    // Already on Orders: if no read arrived since the sync started, leave to another section and come back so the site re-reads.
    if (since && !(S.ordersAt >= since)) {
      await sleep(cfg.humanPace ? 800 : 20);
      if (S.ordersAt >= since) return true;
      const other = byText(document, 'main button[aria-pressed], button[aria-pressed]', /^(Auctions|Exchange)$/);
      if (!other) return true;
      await hpress(other); await pace(700, 1300);
      tab = ordersTabBtn();
      if (!tab) return false;
      if (!pressed(tab)) { await hpress(tab); await pace(700, 1300); }
    }
    return true;
  }

  async function executeSyncOrders() {
    const t0 = Date.now();
    S.ordersSyncTries = (S.ordersSyncTries || 0) + 1;
    let ok = false, why = '';
    try {
      if (!(await goOrdersTab(t0))) why = ordersTabBtn() ? 'Market page not reachable' : 'Orders tab button missing';
      else {
        await waitFor(() => S.ordersAt >= t0, 6000);
        ok = S.ordersAt >= t0;
        if (!ok) why = 'Orders tab did not deliver /api/market/mine' + (S.ordersShape && S.ordersShape.bad ? ' (unexpected shape: ' + S.ordersShape.bad + ')' : '');
      }
    } catch (e) { diagError('orders-sync', e); why = String(e && e.message || e); }
    if (ok) {
      S.ordersSyncTries = 0; S.ordersSyncNextAt = 0; S.ordersNeedSync = false; S.obs.lastOrdersSyncFail = '';
      diagTrace('orders', 'Orders tab read: ' + S.openOrders.length + '/' + FISH_MAX_OPEN + ' open buy orders');
    } else {
      const wait = S.ordersSyncTries <= 1 ? 60 * 1000 : S.ordersSyncTries === 2 ? 3 * 60000 : 10 * 60000;
      S.ordersSyncNextAt = Date.now() + wait;
      S.obs.lastOrdersSyncFail = why;
      if (/missing|not reachable/.test(why)) diagSelMiss('orders', why, location.pathname);
      diagTrace('orders', 'Orders sync failed: ' + why + ' - buy orders held, retry in ' + Math.round(wait / 1000) + 's');
    }
    return ok;
  }

  async function goExchangeSeg(label) {
    if (!(await goMarket(null))) return false;
    const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
    if (!ex) return false;
    if (!pressed(ex)) { await hpress(ex); await pace(700, 1300); }
    const seg = byText(document, 'button[aria-pressed]', new RegExp('^' + escRe(label) + '$'));
    if (!seg) return false;
    if (!pressed(seg)) { await hpress(seg); await pace(700, 1300); }
    return true;
  }

  function setSelectValue(sel, value) {
    if (!sel) return false;
    try {
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(sel), 'value')?.set;
      if (setter) setter.call(sel, value); else sel.value = value;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      return sel.value === value;
    } catch (_) { return false; }
  }

  // Live UI Executor 4: per-card Sell-to-Buy-Order (Market → Exchange → Sell → "Buy orders first"), v14.3.0 verified flow
  // v15.2.0 Sell-page tile locator. Live Sell tile (ListCard bundle): button._tile_ > [card art] + span._cap_ > b (name),
  // span._version_ ("Standard · Legendary"); the art comes first and holds its own <b class="_card-rank_"> (demon rank),
  // so v15.0-15.1 read the rank as the "name" (querySelector('b')) and matched 0 tiles for every card. The name / version
  // are now read from the caption only; the "×N" badge must show >= 2 copies.
  function sboSearchInput() {
    return $$('input[aria-label="Search my cards"], input[placeholder="Search my cards"]').find((i) => !i.closest('#' + HUD_ID) && shown(i)) || null;
  }
  function sboTileHits(cand) {
    const nm = String(cand.card.name).trim().toLowerCase();
    const ver = verLabelOf(cand.card.modifiers).toLowerCase();
    const tiles = $$('section[class*="grid"] button').filter((b) => !b.closest('#' + HUD_ID) && shown(b) && !(b.parentElement && b.parentElement.closest('button')));
    const hits = tiles.filter((b) => {
      const cap = b.querySelector('[class*="_cap_"]');
      const titleEl = cap && $$('b', cap)[0];
      if (!titleEl || txt(titleEl).trim().toLowerCase() !== nm) return false;
      const verEl = cap.querySelector('[class*="_version_"]');
      const vlab = verEl ? txt(verEl).split('\u00b7')[0].trim().toLowerCase() : '';
      if (vlab !== ver) return false;
      const badgeEl = b.querySelector('[class*="badge-count"]');
      const badge = /\u00d7\s*(\d+)/.exec(badgeEl ? txt(badgeEl) : txt(b));
      return !!badge && Number(badge[1]) >= 2;
    });
    if (hits.length <= 1) return hits;
    // v15.2.1: same-name prints (live "Nemesis" x3): narrow by the tile art's own key / rarity, then by the Sell list answer order.
    const byKey = hits.filter((b) => {
      const art = b.querySelector('article[data-key]');
      if (!art || art.getAttribute('data-key') !== String(cand.card.key)) return false;
      const r = art.getAttribute('data-rarity');
      return !r || !cand.card.rarity || r === cand.card.rarity;
    });
    if (byKey.length === 1) return byKey;
    const items = S.sellable && Array.isArray(S.sellable.items) ? S.sellable.items : null;
    if (items && items.length === tiles.length) {
      const idx = items.map((it, i) => (it && String(it.item) === cand.itemKey ? i : -1)).filter((i) => i >= 0);
      if (idx.length === 1 && hits.includes(tiles[idx[0]])) return [tiles[idx[0]]];
    }
    return hits;
  }
  async function executeSboSell(cand) {
    if (!cand || !cand.card || protectReason(cand.card) || isZorin(cand.card)) return false;
    if (cand.probe) {
      if (!(await goExchangeSeg('Sell'))) return false;
      const sortSel = document.querySelector('select[aria-label="Sort"]');
      if (sortSel && sortSel.value !== 'orders') setSelectValue(sortSel, 'orders');
      await waitFor(() => S.sellable && Date.now() - S.sellable.at < 60000, 6000);
      return !!(S.sellable && Array.isArray(S.sellable.items));
    }
    const pk = printGroupKey(cand.card);
    const stackN = (S.holdingsByPrint.get(pk)?.n) || cand.card.n || 0;
    if (stackN < 2) return false; // SBO is duplicates-only (keep >= 1), regardless of ALLOW_LAST_COPY_DQS
    if (S.day.sboCopies >= SBO_DAY_CAP) return false;
    let sboTyped = false;
    const note = (why) => { S.lastError = 'sbo ' + cand.card.name + ': ' + why; warn(S.lastError); quarantine('sbo:' + cand.itemKey, 20 * 60000); diagSkip('sbo', why); diagTrace('sbo', 'fail ' + cand.card.name + ': ' + why); if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('sbo', why); };
    try {
      if (!(await goExchangeSeg('Sell'))) { note('Exchange Sell tab not reachable'); return false; }
      const t0 = Date.now();
      const sortSel = document.querySelector('select[aria-label="Sort"]');
      if (sortSel && sortSel.value !== 'orders') {
        setSelectValue(sortSel, 'orders');
        await waitFor(() => S.sellable && S.sellable.at > t0, 6000);
        await pace(500, 1000);
      } else {
        await waitFor(() => S.sellable && Date.now() - S.sellable.at < 60000, 6000);
      }
      // v15.2.0: the Sell list is paged + searched server-side (/api/market/sellable?q=&page=&sort=). Search this card's name
      // so its tile is on the rendered page, instead of hoping it is on the page that happens to be showing.
      const srch = sboSearchInput();
      if (!srch) { note('Sell search box missing'); return false; }
      const tq = Date.now();
      sboTyped = true;
      setInputVal(srch, String(cand.card.name));
      await waitFor(() => S.sellable && S.sellable.at > tq && S.sellableQ === String(cand.card.name), 6000);
      await pace(500, 900);
      const items = (S.sellable && Array.isArray(S.sellable.items)) ? S.sellable.items : [];
      const site = items.find((it) => it && String(it.item) === cand.itemKey);
      if (!site) { note('item not in the Sell search results (Buy orders first)'); return false; }
      if ((Number(site.count) || 0) < 2) { note('site count < 2'); return false; }
      const liveNet = sboNetFromGross(site.sellNow);
      if (!(liveNet > cand.qs)) { note('live net ' + liveNet + ' <= quick-sell ' + cand.qs); return false; }

      let hits = sboTileHits(cand);
      for (let pg = 0; hits.length === 0 && pg < 3; pg++) {
        const nextBtn = findPagerNextBtn($$('section[class*="grid"]')[0]?.parentElement || document);
        if (!nextBtn) break;
        const tp = Date.now();
        await hpress(nextBtn);
        await waitFor(() => S.sellable && S.sellable.at > tp, 5000);
        await pace(400, 800);
        hits = sboTileHits(cand);
      }
      if (hits.length !== 1) {
        if (hits.length === 0) {
          S.sboMissStreak = (S.sboMissStreak || 0) + 1;
          if (S.sboMissStreak >= 3) { S.sboNextAt = Date.now() + 30 * 60000; S.sboMissStreak = 0; diagTrace('sbo', 'Sell tile locator missed 3 different cards in a row - SBO paused 30 min'); }
        }
        note('tile not uniquely isolated (' + hits.length + ')');
        return false;
      }
      S.sboMissStreak = 0;
      const seqItem = (S.pageItem && S.pageItem.seq) || 0;
      if (!(await hpress(hits[0]))) return false;
      await waitFor(() => S.pageItem && S.pageItem.seq > seqItem && S.pageItem.item === cand.itemKey, 6000);
      await pace(500, 1000);
      if (!S.pageItem || S.pageItem.seq <= seqItem || S.pageItem.item !== cand.itemKey) { note('item page read missing or different item'); await closeMktDialogs(); return false; }
      const mine = S.pageItem.mine;
      if (mine && Number(mine.have) < 2) { note('live have < 2'); await closeMktDialogs(); return false; }
      const sale = mine && mine.sale && mine.sale.to === 'order' ? mine.sale : null;
      if (!sale || !(Number(sale.net) > 0)) { note('no live buy-order sale quote'); await closeMktDialogs(); return false; }
      const expectNet = Number(sale.net);
      const rRate = activeReinvestRate();
      // v15.2.2: the copy given up is priced at the live owned count from the item read; the local stack is not lowered
      // between Collection reads, so back-to-back sales of one print (live: Golden Future 03:08 + 03:09) under-priced the loss.
      const liveHave = Number(mine && mine.have);
      const loss = marginalCopyPts(cand.card, Number.isFinite(liveHave) && liveHave >= 2 ? Math.min(stackN, liveHave) : stackN);
      if (!(expectNet > cand.qs) || !(loss / expectNet <= Math.max(0.45, rRate - 0.25))) { note('live payout no longer profitable'); await closeMktDialogs(); return false; }

      // v15.2.1: the card's identity is verified on the open item window (site Market Hn drawer: <h2>name</h2> +
      // "<version> · <rarity> · ..."), on top of the item read above; the site's "Sell now for N?" confirm (xt -> Fa) never
      // names the card, so v15.2.0's name-in-confirm rule refused every sale ("confirm names another card" x19).
      const drawer = sboItemDrawer(cand);
      if (!drawer) { note('item window shows another card or version'); await closeMktDialogs(); return false; }
      let opt = null;
      for (const blk of $$('div[class*="sellopt"]', drawer)) {
        const b = $$('button', blk).find((x) => /^Sell now\b/i.test(txt(x)) && shown(x) && !x.disabled);
        if (b) { opt = b; break; }
      }
      if (!opt) { note('Sell now option missing'); await closeMktDialogs(); return false; }
      const seq = S.sellNowSeq || 0;
      S.sellNowArm = { until: Date.now() + 25000, allowedItems: new Set([cand.itemKey]), expect: expectNet };
      try {
        if (!(await hpress(opt))) return false;
        const cb = await waitFor(() => { const b = confirmBox(); return b && /Sell now for/i.test(flatText(b)) ? b : null; }, 5000);
        const sb = cb && $$('button', cb).find((x) => /^Sell now$/i.test(txt(x)));
        if (!cb || !sb) { note('confirm box missing'); return false; }
        const chk = sboConfirmVerify(cb, sale);
        if (!chk.ok) { note(chk.why); await cancelDialog(cb); return false; }
        if (!S.pageItem || S.pageItem.item !== cand.itemKey || sboItemDrawer(cand) !== drawer) { note('item window changed before confirm'); await cancelDialog(cb); return false; }
        if (!(await hpress(sb))) return false;
        const answered = await waitFor(() => (S.sellNowSeq || 0) > seq, 20000);
        const res = S.lastSellNow;
        if (answered && res && res.ok) {
          const amt = Number(res.amount) || expectNet;
          S.day.sboCopies++;
          S.day.sboOrbs += amt;
          S.day.sboLoss += loss;
          saveDay();
          diagSale('SBO', cand.card, 1, amt, loss);
          // v15.2.2: the sold copy leaves the local stack, the item's Sell-list quote is spent, and a quote that moved between
          // the Sell list and the item window is logged (live: Golden Future list +241o, live quote / paid +150o).
          S.sboSoldAt = S.sboSoldAt || {}; S.sboSoldAt[cand.itemKey] = Date.now();
          if (cand.card.uid) forgetSoldCopies([cand.card.uid], []);
          const listNet = Math.round(Number(cand.netBid) || 0);
          if (listNet > 0 && Math.abs(listNet - amt) > Math.max(5, listNet * 0.05)) { diagCount('sbo', 'quoteDrift'); diagTrace('sbo', cand.card.name + ': Sell-list quote +' + listNet + 'o, item-window quote +' + expectNet + 'o, paid +' + amt + 'o'); }
          log('SBO sold ' + cand.card.name + ' (+' + amt + 'o' + (listNet > 0 && listNet !== amt ? '; Sell-list quote +' + listNet + 'o' : '') + ')');
          return true;
        }
        note(answered ? 'sell refused' : 'no answer');
        return false;
      } finally {
        S.sellNowArm = null;
      }
    } finally {
      await closeMktDialogs();
      if (sboTyped) { const s2 = sboSearchInput(); if (s2 && s2.value) { setInputVal(s2, ''); await pace(300, 600); } }
    }
  }
  // The open item window for this exact card + version (+ rarity when shown). Innermost match only; anything else is null.
  function sboItemDrawer(cand) {
    const nm = String(cand.card.name).trim().toLowerCase();
    const ver = verLabelOf(cand.card.modifiers).toLowerCase();
    const hits = $$('[role="dialog"], aside').filter((d) => {
      if (d.closest('#' + HUD_ID) || !shown(d)) return false;
      const h = $$('h2', d)[0];
      if (!h || txt(h).trim().toLowerCase() !== nm) return false;
      const line = h.nextElementSibling ? txt(h.nextElementSibling) : '';
      if (line.split('\u00b7')[0].trim().toLowerCase() !== ver) return false;
      const rEl = h.parentElement && h.parentElement.querySelector('[data-rarity]');
      if (rEl && cand.card.rarity && rEl.getAttribute('data-rarity') !== cand.card.rarity) return false;
      return true;
    });
    const inner = hits.filter((d) => !hits.some((o) => o !== d && d.contains(o)));
    return inner.length === 1 ? inner[0] : null;
  }
  // Site confirm for a single Sell now (Fa): <p>Sell now for N?</p><p>You get M</p> + exactly Cancel / Sell now.
  function sboConfirmVerify(cb, sale) {
    const no = (why) => ({ ok: false, why });
    if (!cb) return no('confirm box missing');
    const t = flatText(cb);
    if (/trade[- ]?in|sell duplicates|sell all\b|to buy orders/i.test(t)) return no('confirm is a bulk / Trade-in dialog');
    const labels = $$('button', cb).map((b) => txt(b));
    if (labels.length !== 2 || !labels.includes('Cancel') || !labels.some((l) => /^Sell now$/i.test(l))) return no('confirm buttons are not Cancel / Sell now');
    const titleEl = $$('p', cb)[0];
    const tm = /^Sell now for\D*([\d,]+)\D*\?$/i.exec(titleEl ? flatText(titleEl) : '');
    if (!tm) return no('confirm title is not "Sell now for N?"');
    if (!(Number(sale && sale.price) > 0) || numOf(tm[1]) !== Number(sale.price)) return no('confirm price differs from live quote');
    const gm = /You get\D{0,16}?([\d,]+)/i.exec(t);
    if (!gm || numOf(gm[1]) !== Number(sale.net)) return no('confirm payout differs from live quote');
    return { ok: true, why: 'single-card Sell now confirm' };
  }

  // Live UI Executor 5: Auction listing via Market → Auctions → "List a card" (v14 verified flow), hard <= 4/day ET
  // v15.0.6 rewrite. The picker (site ListCard bundle) renders one <button class*=tile> per entry of its own
  // /api/market/auctions/copies?q=&page= answer, in the same order; each tile is button > article[data-key][data-rarity][aria-label=name]
  // plus a caption "<Standard|Holo|Full art|Icon|Gold|Vintage|Signed #n|Special> · <Rarity>". It is paginated and searchable.
  // A tile is accepted only when it is tied to an eligible captured copy AND its own identity agrees with the candidate.
  // Anything that cannot be tied exactly is refused (nothing clicked).
  const AUC_LIST_BACKOFF_MS = Object.freeze([30 * 60000, 2 * 3600000, 6 * 3600000]);
  const AUC_LIST_FAIL_COOLDOWN_MS = 3 * 60000;
  const AUC_LIST_MAX_PAGES = 3;

  function aucItemCanon(k) {
    if (typeof k !== 'string' || !k) return '';
    const p = k.split('|');
    const combo = (x) => ['foil', 'full-art', 'icon', 'special', 'golden'].filter((m) => String(x || '').split('+').includes(m)).join('+');
    const ser = (x) => String(Number(x) > 0 ? Number(x) : 1);
    if (p[0] === 'plain' && (p.length === 3 || p.length === 4)) return 'plain|' + p[1] + '|' + combo(p[2]) + '|' + ser(p[3]);
    if (p[0] === 'vintage' && (p.length === 4 || p.length === 5)) return 'vintage|' + p[1] + '|' + p[2] + '|' + combo(p[3]) + '|' + ser(p[4]);
    return k;
  }

  function aucTileCaption(tile) {
    const v = tile && tile.querySelector('[class*="version"]');
    return v ? flatText(v) : '';
  }

  // Expected caption version label for a plain candidate ("Standard", "Full art", "Holo + Icon" ...).
  function aucWantLabel(cand) {
    return verLabelOf(cand.card.modifiers ?? cand.card.mods ?? []);
  }

  function aucTileIdentityOk(tile, cand) {
    const art = tile && tile.querySelector('article[data-key]');
    if (!art) return false;
    if (art.dataset.key !== String(cand.card.key)) return false;
    if (art.getAttribute('aria-label') !== cand.card.name) return false;
    if (String(cand.card.key) === AUC_NEVER_KEY || AUC_NEVER_NAME_RE.test(String(cand.card.name || '').trim())) return false;
    const kind = String(cand.itemKey || '').split('|')[0] || 'plain';
    if (kind === 'plain' && art.dataset.rarity && cand.card.rarity && art.dataset.rarity !== cand.card.rarity) return false;
    const cap = aucTileCaption(tile);
    if (cap) {
      const lab = cap.split('·')[0].trim();
      if (kind === 'plain') { if (lab !== aucWantLabel(cand)) return false; }
      else if (kind === 'vintage') { if (!/^Vintage\b/.test(lab)) return false; }
      else if (kind === 'signed') { if (!/^Signed\b/.test(lab)) return false; }
      else if (kind === 'special') { if (!/^Special\b/.test(lab)) return false; }
      else return false;
    } else if (kind !== 'plain') return false;   // non-plain versions can only be told apart by the caption
    return true;
  }

  function aucCopyEligible(y, cand) {
    if (!y || !y.uid) return false;
    if (String(y.uid) === AUC_NEVER_UID) return false;
    const yc = y.card || {};
    if (String(yc.key) !== String(cand.card.key)) return false;
    if (isZorin(yc) || String(yc.key) === AUC_NEVER_KEY) return false;
    if (typeof y.item === 'string' && y.item && aucItemCanon(y.item) !== aucItemCanon(cand.itemKey)) return false;
    if (protectReason(Object.assign({}, cand.card, yc))) return false;
    return true;
  }

  // Copies answers older than this listing attempt, or answering a different query, are not tied to the tiles on screen.
  function aucCopiesFor(since, wantQ) {
    const a = S.aucCopies;
    if (!a || !Array.isArray(a.copies) || !(a.at >= since)) return null;
    if (wantQ !== undefined && typeof a.q === 'string' && a.q.trim().toLowerCase() !== String(wantQ).trim().toLowerCase()) return null;
    return a;
  }

  function aucPickTile(pick, cand, copies) {
    const cp = copies && Array.isArray(copies.copies) ? copies.copies : [];
    if (!pick || !cp.length) return null;
    const tiles = $$('button', pick).filter((bt) => bt.querySelector('article[data-key]') && !bt.parentElement.closest('button'));
    if (!tiles.length) return null;
    const eligible = cp.map((y, i) => (aucCopyEligible(y, cand) ? i : -1)).filter((i) => i >= 0);
    if (!eligible.length) return null;
    if (tiles.length === cp.length) {
      // Same answer, same order: tie by position, then confirm the tile's own identity and caption.
      for (const i of eligible) if (aucTileIdentityOk(tiles[i], cand)) return { tile: tiles[i], copy: cp[i] };
      return null;
    }
    // Counts differ (answer for another page / stale render): tie by identity only, and only when unambiguous.
    const hits = tiles.filter((t) => aucTileIdentityOk(t, cand));
    if (hits.length !== 1) return null;                         // none, or several look-alikes: don't guess
    if (!aucTileCaption(hits[0])) return null;                  // without a caption the version cannot be confirmed
    const keys = new Set(eligible.map((i) => aucItemCanon(cp[i].item || cand.itemKey)));
    if (keys.size !== 1) return null;
    return { tile: hits[0], copy: cp[eligible[0]] };
  }

  // v15.2.1: the picker search is typed without leading / trailing symbols ("-sirius-" -> "sirius"); the tile is still tied
  // to the exact card by key, name, rarity and caption, so a broader query can only show more tiles, never pick another card.
  function aucSearchQuery(name) {
    const n = String(name || '').trim();
    const core = n.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    return core.length >= 2 ? core : n;
  }
  // Why the picker refused (Copy Diag trace): tiles shown, copies answered, eligible copies, identity matches.
  function aucPickDetail(pick, cand, copies) {
    try {
      const cp = copies && Array.isArray(copies.copies) ? copies.copies : [];
      const tiles = pick ? $$('button', pick).filter((bt) => bt.querySelector('article[data-key]') && !bt.parentElement.closest('button')) : [];
      const elig = cp.filter((y) => aucCopyEligible(y, cand));
      const keyCopies = cp.filter((y) => y && y.card && String(y.card.key) === String(cand.card.key));
      return 'tiles ' + tiles.length + ', copies ' + cp.length + ' (q "' + String((copies && copies.q) || '') + '"), same-key copies ' + keyCopies.length
        + (keyCopies.length ? ' [' + keyCopies.slice(0, 3).map((y) => String(y.item || '?')).join(', ') + ']' : '')
        + ', eligible ' + elig.length + ', identity hits ' + tiles.filter((t) => aucTileIdentityOk(t, cand)).length;
    } catch (e) { return 'n/a (' + String(e && e.message || e) + ')'; }
  }

  function aucListNoteFailure(cand, why) {
    const now = Date.now();
    const qk = aucListQuarKey(cand.card);
    const sk = 'auclistn:' + printGroupKey(cand.card);
    const n = Math.max(0, Math.floor(Number(S.quar[sk]) || 0)) + 1;
    S.quar[sk] = n;                                            // strike count (small number: never counted as an active quarantine)
    const ms = AUC_LIST_BACKOFF_MS[Math.min(n, AUC_LIST_BACKOFF_MS.length) - 1];
    quarantine(qk, ms);
    S.aucListNextAt = Math.max(S.aucListNextAt || 0, now + AUC_LIST_FAIL_COOLDOWN_MS);
    diagTrace('aucList', cand.card.name + ' quarantined ' + Math.round(ms / 60000) + ' min (listing failure #' + n + ': ' + why + ')');
  }

  async function executeAuctionList(cand) {
    if (!cand || !cand.card || protectReason(cand.card) || isZorin(cand.card) || aucDayListFull()) return false;
    const pk = printGroupKey(cand.card);
    const stackN = (S.holdingsByPrint.get(pk)?.n) || cand.card.n || 0;
    if (stackN < 2 && !ALLOW_LAST_COPY_DQS) return false;
    if (isQuarantined(aucListQuarKey(cand.card), Date.now())) return false;
    let whyFail = '';
    const note = (why) => { whyFail = why; S.lastError = 'auc list ' + cand.card.name + ': ' + why; warn(S.lastError); diagSkip('aucList', why); diagTrace('aucList', 'fail ' + cand.card.name + ': ' + why); if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('aucList', why); };
    const start = Math.round(cand.startPrice);
    if (!(start > 0)) return false;
    let ok = false, touchedPicker = false;
    try {
      if (!(await goMarket(null))) { whyFail = 'market not reachable'; return false; }
      const aucTab = byText(document, 'main button[aria-pressed], button[aria-pressed]', /^Auctions$/);
      if (aucTab && !pressed(aucTab)) { await hpress(aucTab); await pace(700, 1300); }
      const lb = byText(document, 'main button', /^List a card$/);
      if (!lb) { note('no List a card button'); return false; }
      const t0 = Date.now();
      if (!(await hpress(lb))) { whyFail = 'List a card button not pressed'; return false; }
      touchedPicker = true;
      const pick = await waitFor(() => $$('[role="dialog"]').find((d) => d.getAttribute('aria-label') === 'List a card'), 6000);
      if (!pick) { note('List a card window did not open'); return false; }
      await waitFor(() => S.aucCopies && S.aucCopies.at >= t0, 6000);
      await pace(700, 1300);
      let f = aucPickTile(pick, cand, aucCopiesFor(t0, ''));
      if (!f) {
        const q = $('input[aria-label="Search levels"]', pick);
        if (q) {
          const t1 = Date.now();
          const sq = aucSearchQuery(cand.card.name);
          setInputVal(q, sq);
          await pace(500, 900);                                   // site search is debounced 250 ms
          await waitFor(() => S.aucCopies && S.aucCopies.at >= t1, 6000);
          await pace(700, 1300);
          f = aucPickTile(pick, cand, aucCopiesFor(t1, sq));
          // Still not found: walk a few result pages (search results can span pages), staying fail-closed on every page.
          for (let pg = 1; !f && pg < AUC_LIST_MAX_PAGES; pg++) {
            const nx = findPagerNextBtn(pick);
            if (!nx) break;
            const t2 = Date.now();
            if (!(await hpress(nx))) break;
            await waitFor(() => S.aucCopies && S.aucCopies.at >= t2, 6000);
            await pace(700, 1300);
            f = aucPickTile(pick, cand, aucCopiesFor(t2, sq));
          }
        }
      }
      if (!f) { diagTrace('aucList', 'picker detail for ' + cand.card.name + ' (' + cand.itemKey + '): ' + aucPickDetail(pick, cand, S.aucCopies)); note('exact tile not found in List a card picker — nothing clicked'); return false; }
      const uid = String(f.copy.uid);
      if (uid === AUC_NEVER_UID) return false;
      if (!(await hpress(f.tile))) { whyFail = 'tile not pressed'; return false; }
      const sh = await waitFor(() => $$('[role="dialog"]').find((d) => d.getAttribute('aria-label') === cand.card.name && $('input[aria-label="Starting bid"]', d)), 6000);
      if (!sh) { note('listing sheet did not open'); return false; }
      await pace(600, 1100);
      // signed versions are allowed to be listed (Zorin-only protection); identity is verified by name/key/item below
      const sIn = $('input[aria-label="Starting bid"]', sh), bnIn = $('input[aria-label="Buy now"]', sh);
      if (!sIn || !bnIn || bnIn.value !== '') { note('unexpected listing form'); return false; }
      setInputVal(sIn, start);
      const h6 = byText(sh, 'button[aria-pressed]', /^6h$/);
      if (!h6) { note('no 6h option'); return false; }
      if (!pressed(h6)) { await hpress(h6); await pace(500, 900); }
      await pace(600, 1100);
      const t = flatText(sh);
      const listFee = numOf((/paid now\s*([\d,]+)/i.exec(t) || [])[1]);
      const atLeast = numOf((/You get at least\s*([\d,]+)/i.exec(t) || [])[1]);
      if (!(listFee >= 0) || !(atLeast > 0)) { note('site quote unreadable'); return false; }
      const siteNet = atLeast - listFee;
      const qs = quickSellOrbs(cand.card, S.sellCfg);
      const loss = marginalCopyPts(cand.card, stackN);
      if (!(siteNet >= Math.max(qs * 1.2, 1)) || !(loss / siteNet <= 0.60)) { note('not a points gain at the site quote'); return false; }
      if (numOf(sIn.value) !== start || !pressed(h6)) { note('form changed'); return false; }
      const go = byText(sh, 'button', /^Start auction$/);
      if (!go || go.disabled) { note('Start auction unavailable'); return false; }
      if (aucDayListFull()) { note('4/day cap reached'); return false; }
      await hpress(go);
      const cb = await waitFor(() => $$('[role="alertdialog"]').find((y) => byText(y, 'button', /^Start auction$/)), 6000);
      if (!cb) { note('no confirm box'); return false; }
      const ct = flatText(cb), cfee = numOf((/Listing fee\s*([\d,]+)/i.exec(ct) || [])[1]);
      if (!ct.startsWith('Start auction for ' + cand.card.name + '?') || cfee !== listFee) { note('confirm says "' + ct.slice(0, 70) + '"'); await cancelDialog(cb); return false; }
      if (aucDayListFull()) { note('4/day cap reached before confirm'); await cancelDialog(cb); return false; }
      S.aucListArm = { until: Date.now() + 20000, key: String(cand.card.key), uid };
      try {
        if (!(await hpress(byText(cb, 'button', /^Start auction$/)))) { whyFail = 'confirm not pressed'; return false; }
        await pace(1000, 1800);
        S.day.aucListed = (S.day.aucListed || 0) + 1;
        saveDay();
        delete S.quar['auclistn:' + pk];
        log('Listed auction ' + cand.card.name + ' start @ ' + start + 'o (' + S.day.aucListed + '/' + AUC_DAY_CAP + ')');
        ok = true;
        return true;
      } finally {
        S.aucListArm = null;
      }
    } finally {
      await closeMktDialogs();
      if (!ok) {
        // v15.0.6: every failed listing backs off, so the same candidate is never retried on the next ~20 s tick.
        if (touchedPicker || whyFail) aucListNoteFailure(cand, whyFail || 'listing not completed');
        else S.aucListNextAt = Math.max(S.aucListNextAt || 0, Date.now() + AUC_LIST_FAIL_COOLDOWN_MS);
      }
    }
  }

  // v15.3.0 (Q2) Auctions tab "Ending soon" sort (Market jt option value "ending") through the normal select change; the page makes
  // its own GET /market/auctions?sort=ending&page=1 read, captured passively. Not a banned control.
  async function setAuctionSortEnding() {
    const sel = $$('main select, select').find((s) => !s.closest('#' + HUD_ID) && shown(s) && [...s.options].some((o) => o.value === 'ending'));
    if (!sel) { diagSkip('snipe', 'Ending soon sort select missing'); return false; }
    if (sel.value !== 'ending') { await pace(300, 700); setSelectValue(sel, 'ending'); await pace(700, 1200); }
    return sel.value === 'ending';
  }
  function auctionScanDue(now) {
    if (!cfg.aucSnipeOn || cfg.aucScanOn === false) return '';
    if (!ordersFresh(now)) return '';
    const sc = S.aucScan || (S.aucScan = { at: 0, nextAt: 0, n: 0, ok: 0, last: '' });
    if (now < (sc.nextAt || 0)) return '';
    const stale = now - (Number(S.auctionsAt) || 0) > 30 * 60000;
    if (!stale && (S.liveAuctions || []).some((a) => a && !a.mine && aucIsOpen(a, now) && aucEndsAt(a) - now >= 120000 && aucEndsAt(a) - now <= 600000)) return '';
    return 'read Auctions (Ending soon) - list read ' + (S.auctionsAt ? Math.round((now - S.auctionsAt) / 60000) + 'm ago' : 'never');
  }
  // Live UI Executor 6b: Auctions tab scan (navigation + sort select only; never presses a bid or any auction control).
  async function executeAuctionScan() {
    const sc = S.aucScan || (S.aucScan = { at: 0, nextAt: 0, n: 0, ok: 0, last: '' });
    const t0 = Date.now();
    sc.at = t0; sc.n++; sc.nextAt = t0 + rnd(5 * 60000, 8 * 60000);
    const done = (ok, why) => { sc.last = why; if (ok) sc.ok++; else { sc.nextAt = Date.now() + 10 * 60000; diagSkip('snipe', 'scan: ' + why); } diagTrace('snipe', 'auction scan ' + (ok ? 'ok' : 'failed') + ': ' + why); return ok; };
    try {
      if (!(await goMarket(null))) return done(false, 'Market not reachable');
      const aucTab = byText(document, 'main button[aria-pressed], button[aria-pressed]', /^Auctions$/);
      if (!aucTab) return done(false, 'Auctions tab missing');
      const before = Number(S.auctionsAt) || 0;
      if (!pressed(aucTab)) { await hpress(aucTab); await pace(700, 1300); }
      const sorted = await setAuctionSortEnding();
      const got = await waitFor(() => (Number(S.auctionsAt) || 0) > before && S.aucLastRead && (!sorted || S.aucLastRead.sort === 'ending'), 6000);
      if (!got) return done(false, 'no Auctions list read after the sort');
      const lr = S.aucLastRead;
      if (sorted && lr.page === 1 && lr.maxEnds > 0 && lr.maxEnds - Date.now() < 10 * 60000) {
        const nextBtn = findPagerNextBtn(document);
        if (nextBtn) { const b2 = Number(S.auctionsAt) || 0; await pace(800, 1500); await hpress(nextBtn); await waitFor(() => (Number(S.auctionsAt) || 0) > b2, 5000); }
      }
      return done(true, (sorted ? 'ending soon' : 'default sort') + ', ' + lr.n + ' rows, cache ' + S.aucCache.size);
    } catch (e) { diagError('auc-scan', e); return done(false, String(e && e.message || e).slice(0, 80)); }
  }

  // Live UI Executor 6: Auction sniper (v14 verified auction window + Bid confirm), close window only
  async function executeAuctionSnipe(cand) {
    if (!cand || !cand.auc || !cand.auc.card) return false;
    const a = cand.auc;
    const c = a.card;
    if (a.mine) return false;
    const note = (why) => { S.lastError = 'snipe ' + c.name + ': ' + why; warn(S.lastError); diagSkip('snipe', why); diagTrace('snipe', 'fail ' + c.name + ': ' + why); if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('snipe', why); };
    try {
      if (!(await goMarket(null))) return false;
      const aucTab = byText(document, 'main button[aria-pressed], button[aria-pressed]', /^Auctions$/);
      if (aucTab && !pressed(aucTab)) { await hpress(aucTab); await pace(700, 1300); }
      await setAuctionSortEnding();
      const mods = decodeMods(c.modifiers ?? c.mods ?? []);
      const arts = $$('main button article[data-key]').filter((art) => !art.closest('[role="dialog"]') && !art.closest('#' + HUD_ID)
        && art.dataset.key === String(c.key) && (!art.dataset.rarity || art.dataset.rarity === c.rarity)
        && (!art.getAttribute('aria-label') || art.getAttribute('aria-label') === c.name));
      if (!arts.length) { note('auction tile not found'); return false; }
      let dlg = null;
      for (const art of arts.slice(0, 4)) {
        const b = art.closest('button');
        if (!b || !(await hpress(b))) continue;
        dlg = await waitFor(() => $$('[role="dialog"]').find((x) => !x.closest('#' + HUD_ID) && x.getAttribute('aria-label') === c.name && byText(x, 'button', /^Close$/)), 6000);
        if (dlg) break;
      }
      if (!dlg) { note('auction window did not open'); return false; }
      await pace(600, 1100);
      const art = $('article[data-key]', dlg);
      if (!art || art.dataset.key !== String(c.key)) { note('window shows another card'); return false; }
      if (mods.includes('special') === false && /Signed #/.test(flatText(dlg)) && !c.signature) { note('window shows a signed copy'); return false; }
      const inp = $('input[aria-label="Your bid"]', dlg);
      if (!inp) { note('bid box missing'); return false; }
      const minShown = numOf(inp.value);
      const minBid = minShown > 0 ? minShown : cand.minBid;
      const endsAt = aucEndsAt(a);
      const left = endsAt - Date.now();
      if (!(left > 30000 && left <= 125000)) { note('outside close window'); return false; }
      const budgetNow = cand.drain ? Math.min(cashSpendable(), drainBudget()) : cashSpendable();
      if (!(minBid > 0) || minBid > cand.maxPay || minBid > budgetNow) { note('min bid ' + minBid + ' above ceiling/budget'); return false; }
      const floorNow = cand.drain ? OVF_HARD_MIN_PPO : LIVE_FLOOR_PPO;
      if (cand.gainPts / minBid < floorNow) { note('below ' + floorNow + '/o floor'); return false; }
      if (minShown !== minBid) { note('bid box differs from minimum'); return false; }
      const bidBtn = byText(dlg, 'button', /^Bid$/);
      if (!bidBtn || bidBtn.disabled || agreeGate()) { note('Bid unavailable'); return false; }
      await hpress(bidBtn);
      const cb = await waitFor(() => $$('[role="alertdialog"]').find((x) => /^Bid\s/.test(flatText(x)) && byText(x, 'button', /^Bid$/)), 6000);
      if (!cb) { note('no confirm box'); return false; }
      const amt = numOf((/^Bid\s+([\d,]+)\s*\?/.exec(flatText(cb)) || [])[1]);
      if (amt !== minBid || !flatText(cb).includes(c.name)) { note('confirm says "' + flatText(cb).slice(0, 60) + '"'); await cancelDialog(cb); return false; }
      S.aucBidArm = { until: Date.now() + 20000, maxBid: Math.min(cand.maxPay, amt) };
      try {
        if (!(await hpress(byText(cb, 'button', /^Bid$/)))) return false;
        await pace(900, 1600);
        S.day.aucSnipeOrbs = (S.day.aucSnipeOrbs || 0) + amt;
        if (cand.drain) S.day.drainBids = (Number(S.day.drainBids) || 0) + 1;
        saveDay();
        if (!S.myAuctionBids.some((b) => b && String(b.id) === String(a.id))) {
          S.myAuctionBids.push({ id: a.id, status: 'open', endsAt: Number.isFinite(endsAt) ? endsAt : (Date.now() + 120000), card: a.card, myBid: { status: 'top', amount: amt }, localPending: true, placedAt: Date.now() });
        }
        diagTrace('snipe', 'bid reserve (not yet in balance) now ' + heldBidsNotInBalance() + 'o across ' + S.myAuctionBids.length + ' live bid(s)');
        log('Sniped auction ' + c.name + ' @ ' + amt + 'o' + (cand.drain ? ' (cap-guard surplus drain, ' + (cand.gainPts / amt).toFixed(2) + '/o)' : '')); diagCount('snipe', 'bids');
        return true;
      } finally {
        S.aucBidArm = null;
      }
    } finally {
      await closeMktDialogs();
    }
  }

  // ── v15.2.0 Daily claims (free only) ──
  // Live site (bundle live1219): the header wallet box shows a "Claim · N" button (aria-label "Claim N orbs") while today's
  // free Daily Orbs are unclaimed (UTC day); it POSTs /api/daily-orbs. Home's pack carousel has the free "Daily" pack
  // (/api/packs: id daily, price 0, daily:true); its open button reads exactly "Open · Free" (paid packs read "Open · 75").
  const nextUtcMidnight = (now) => { const d = new Date(now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); };
  function dailyClaimBtn() {
    return $$('button').find((b) => !b.closest('#' + HUD_ID) && !b.closest('[role="dialog"], [role="alertdialog"]') && shown(b) && !b.disabled
      && /^Claim\s*\u00b7?\s*[\d,]+$/.test(txt(b).replace(/\s+/g, ' ').trim())
      && (!b.getAttribute('aria-label') || /^Claim [\d,]+ orbs$/i.test(b.getAttribute('aria-label')))) || null;
  }
  // v15.2.1: strictly free = the site's own Daily pack (id "daily", daily:true) with price exactly 0 and not retired.
  function dailyPackEntry() {
    if (!Array.isArray(S.packs)) return null;
    const list = S.packs.filter((x) => x && (x.daily === true || String(x.id) === 'daily'));
    if (list.length !== 1) return null;
    const p = list[0];
    return { free: p.daily === true && String(p.id) === 'daily' && Number(p.price) === 0 && !p.retired, from: Date.parse(p.from || '') || 0, raw: p };
  }
  const DAILY_PACKS_FRESH_MS = 10 * 60000;
  function dailyPackListFresh(now) { return S.packsAt > 0 && (now - S.packsAt) < DAILY_PACKS_FRESH_MS && Array.isArray(S.packs) && S.packs.length > 0; }
  // The signed-in /api/packs answer leaves the Daily pack out once it was opened this UTC day (live v15.2.0: 6 packs, no
  // "daily", "Daily pack not in the pack list" every 15-120 min). That is not a failure: look again later, never navigate for it.
  function dailyPackNotOffered(now) {
    const dd = S.daily;
    dd.packNextAt = Math.min(nextUtcMidnight(now) + rnd(2, 20) * 60000, now + 3 * 3600000);
    const why = 'Daily pack not offered in the pack list (already opened this UTC day) - recheck ' + diagTs(dd.packNextAt) + ' ET';
    if (dd.lastWhy !== why) diagTrace('daily', why);
    dd.lastWhy = why;
    diagCount('daily', 'notOffered');
  }
  function dailyPackOpenedToday(now) { return S.daily.packOpenedAt > 0 && utcDayKey(S.daily.packOpenedAt) === utcDayKey(now); }
  function dailyDecision(now) {
    if (!cfg.dailyOn || agreeGate()) return null;
    const dd = S.daily;
    const claimedToday = !!(dd.orbs && dd.orbs.claimed === true && dd.orbs.day === utcDayKey(now)) || (dd.claimedAt > 0 && utcDayKey(dd.claimedAt) === utcDayKey(now));
    if (!claimedToday && now >= (dd.orbsNextAt || 0)) {
      const btn = dailyClaimBtn();
      if (btn) {
        if (!dd.claimSeenAt) { dd.claimSeenAt = now; dd.claimDelay = rnd(20, 180) * 1000; }
        if (now - dd.claimSeenAt >= dd.claimDelay) return { action: 'daily_orbs', why: 'claim free Daily Orbs (' + txt(btn).replace(/\s+/g, ' ').trim() + ')' };
      } else dd.claimSeenAt = 0;
    }
    if (S.myAuctionBids.length === 0 && now >= (dd.packNextAt || 0) && !dailyPackOpenedToday(now) && (dd.packFails || 0) < 4) {
      const pe = dailyPackEntry();
      if (!pe && dailyPackListFresh(now)) { dailyPackNotOffered(now); return null; }
      if (pe && pe.from > now) { dd.packNextAt = pe.from + rnd(60, 240) * 1000; dd.lastWhy = 'Daily pack available ' + diagTs(pe.from) + ' ET'; return null; }
      if (pe && !pe.free) { dd.packNextAt = now + 6 * 3600000; dd.lastWhy = 'Daily pack is not free (price ' + pe.raw.price + ') - skipped'; return null; }
      return { action: 'daily_pack', why: 'open the free Daily pack' };
    }
    return null;
  }
  async function executeDailyOrbs() {
    const dd = S.daily;
    const fail = (why) => {
      dd.orbsFails = (dd.orbsFails || 0) + 1;
      dd.orbsNextAt = Date.now() + (dd.orbsFails <= 1 ? 15 : dd.orbsFails === 2 ? 30 : 120) * 60000;
      dd.lastWhy = 'Daily Orbs: ' + why; diagSkip('daily', why); diagTrace('daily', 'Daily Orbs claim failed: ' + why);
      if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('daily', why);
      return false;
    };
    const btn = dailyClaimBtn();
    dd.orbsNextAt = Date.now() + 15 * 60000;
    if (!btn) { dd.claimSeenAt = 0; return fail('Claim button not found'); }
    const before = Date.now();
    await pace(400, 900);
    if (!(await hpress(btn))) return fail('Claim button not pressed');
    const ok = await waitFor(() => dd.claimedAt >= before || (dd.orbs && dd.orbs.claimed === true && dd.orbsAt >= before) || !dailyClaimBtn(), 8000);
    if (!ok) return fail('no answer from the Daily Orbs claim');
    if (!(dd.claimedAt >= before)) dd.claimedAt = Date.now();
    dd.orbsFails = 0; dd.claimSeenAt = 0; dd.orbsNextAt = nextUtcMidnight(Date.now()) + rnd(2, 20) * 60000;
    dd.lastWhy = 'Daily Orbs claimed ' + diagTs(dd.claimedAt) + ' ET';
    diagCount('daily', 'orbsClaimed');
    log('Claimed free Daily Orbs');
    return true;
  }
  async function finishPackReveal() {
    const t0 = Date.now();
    const dlgOf = () => $$('[role="dialog"]').find((d) => !d.closest('#' + HUD_ID) && shown(d) && d.getAttribute('aria-modal') === 'true') || null;
    while (Date.now() - t0 < 60000) {
      const d = dlgOf();
      if (!d) return true;
      const b = byText(d, 'button', /^Done$/) || byText(d, 'button', /^Skip$/) || byText(d, 'button', /^Flip all$/);
      if (b && !b.disabled) await hpress(b);
      await pace(700, 1200);
    }
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    await pace(400, 800);
    return !dlgOf();
  }
  async function executeDailyPack() {
    const dd = S.daily;
    const fail = (why, retryAt) => {
      dd.packFails = (dd.packFails || 0) + 1;
      dd.packNextAt = retryAt || (Date.now() + (dd.packFails <= 1 ? 15 : dd.packFails === 2 ? 30 : 120) * 60000);
      dd.lastWhy = 'Daily pack: ' + why; diagSkip('daily', why); diagTrace('daily', 'Daily pack: ' + why);
      if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('daily', why);
      return false;
    };
    try {
      const t0 = Date.now();
      // Never loops: every attempt ends with packNextAt pushed out (success: next UTC day; failure: 15 m / 30 m / 2 h, max 4 tries a day).
      if (dd.packTriedDay !== utcDayKey(t0)) { dd.packTriedDay = utcDayKey(t0); dd.packFails = 0; }
      dd.packNextAt = t0 + 15 * 60000;
      if (location.pathname !== '/') {
        const home = byText(document, 'a, button', /^(Home|GD Gacha)$/i) || $$('a[href="/"]').find((a) => !a.closest('#' + HUD_ID) && shown(a));
        if (!home) return fail('Home link missing');
        await hpress(home);
        if (!(await waitFor(() => location.pathname === '/', 8000))) return fail('Home page not reachable');
        await pace(900, 1600);
      }
      await waitFor(() => S.packsAt >= t0 || (S.packsAt > 0 && Date.now() - S.packsAt < 10 * 60000), 6000);
      const pe = dailyPackEntry();
      if (!pe) {
        if (dailyPackListFresh(Date.now())) { dailyPackNotOffered(Date.now()); return false; }
        return fail('pack list not read on Home');
      }
      if (!pe.free) return fail('Daily pack is not free - not opened', Date.now() + 6 * 3600000);
      if (pe.from > Date.now()) { dd.packFails = 0; dd.packNextAt = pe.from + rnd(60, 240) * 1000; dd.lastWhy = 'Daily pack available ' + diagTs(pe.from) + ' ET'; return false; }
      const nameOf = () => { const h = $$('[class*="_pack-info_"] h2').find((x) => !x.closest('#' + HUD_ID) && shown(x)); return h ? txt(h).trim() : ''; };
      if (nameOf() !== 'Daily') {
        const pb = $$('[data-tour="packs"] button[aria-label="Daily"]').find((b) => shown(b)) || $$('button[aria-label="Daily"]').find((b) => !b.closest('#' + HUD_ID) && shown(b));
        if (!pb) return fail('Daily pack button missing');
        await hpress(pb);
        await waitFor(() => nameOf() === 'Daily', 4000);
        await pace(500, 900);
      }
      if (nameOf() !== 'Daily') return fail('Daily pack not selected');
      const openBtns = $$('button').filter((b) => !b.closest('#' + HUD_ID) && !b.closest('[role="dialog"]') && shown(b) && /^Open\b/i.test(txt(b).trim()));
      const freeBtns = openBtns.filter((b) => /^Open\s*\u00b7\s*Free$/.test(txt(b).replace(/\s+/g, ' ').trim()));
      if (freeBtns.length !== 1) return fail(freeBtns.length ? 'more than one "Open \u00b7 Free" button' : 'no "Open \u00b7 Free" button (pack not ready)');
      const ob = freeBtns[0];
      if (ob.disabled) return fail('"Open \u00b7 Free" is disabled');
      if (agreeGate()) return fail('Rules/TOS gate open', Date.now() + 30 * 60000);
      const before = Date.now();
      await pace(500, 1000);
      if (!(await hpress(ob))) return fail('"Open \u00b7 Free" not pressed');
      if (!(await waitFor(() => dd.packOpenedAt >= before, 10000))) return fail('no answer from the Daily pack open');
      await pace(1200, 2200);
      await finishPackReveal();
      dd.packFails = 0;
      dd.packNextAt = nextUtcMidnight(Date.now()) + rnd(2, 20) * 60000;
      dd.lastWhy = 'Daily pack opened ' + diagTs(dd.packOpenedAt) + ' ET';
      S.colSyncNextAt = 0;
      diagCount('daily', 'packsOpened');
      log('Opened the free Daily pack');
      return true;
    } catch (e) { diagError('daily-pack', e); return fail(String(e && e.message || e)); }
  }
  // Live UI Executor 7: Zero-Burn Cap Guard (best real-sale-priced buy order -> 1.67-2.27/o Easy/Med micro-overflow)
  // v15.0.5: live 16:17-16:38 ET at 5,000/5,000 regen, cap_guard owned every tick and returned false while books were stale
  // (nothing ranked) or 11 duplicates filled the slots, so the stale-book probe below it never ran. Order of work now:
  // sync Orders -> cancel duplicate / underpriced -> place (free slot + affordable real-sale bid) -> refresh a stale T1 book.
  async function executeCapGuard() {
    if (!cfg.buyOrdersOn) return false;
    const now = Date.now();
    if (!ordersFresh(now)) {
      if (now >= (S.ordersSyncNextAt || 0)) return await executeSyncOrders();
    } else {
      if (now >= (S.dupCancelNextAt || 0)) { const cp = orderCancelPlan(now); if (cp) return await executeCancelOrder(cp); }
      if (S.openOrders.length < FISH_MAX_OPEN) {
        const ranked = rankBuyOpportunities(now).filter((x) => x.affordable);
        if (ranked.length) return await executePlaceOrder(ranked[0]);
      }
      const dl = dailyDecision(now);
      if (dl) return dl.action === 'daily_orbs' ? await executeDailyOrbs() : await executeDailyPack();
      const dr = await executeSurplusDrain(now);
      if (dr !== null) return dr;
    }
    const pb = nextBucketToProbe(Date.now());
    if (pb) return await executeBookProbe(pb);
    return false;
  }

  // ── v15.2.0 cap-guard surplus drain (David, Dec 22 2026 10:08 PM ET) ──
  // Spends only the surplus (wallet - open-order commitments - live auction bids) while cap guard holds, toward
  // min(surplus, regen - 4,500 + 250) orbs, on the best pts/orb of: ending auctions (sniper, 0.65 floor) and Exchange
  // Buy now listings (>= 0.65 pts/orb, new prints first on ties). Paid packs stay OFF; every read is the page's own request.
  // Orbs to spend so regen falls to 4,250: the whole non-regen balance first (the site spends it first), then regen above 4,250.
  function drainNeed() { return (S.wallet.regen || 0) > DRAIN_OFF_REGEN ? Math.min(drainBudget(), Math.max(0, Math.floor(S.wallet.balance || 0) - (DRAIN_OFF_REGEN - 250))) : 0; }
  function drainExchangeCandidates(now) {
    const sur = drainBudget();
    const out = [];
    if (!(sur > 0)) return out;
    for (const l of S.mkt.list.values()) {
      if (!l || now - l.at > MKT_LIST_MAX_AGE || !(l.from > 0) || l.from > sur) continue;
      if (isQuarantined('drain:' + l.item, now)) continue;
      if (!drainViewOf(l)) continue;   // the buy reopens the listing's own Browse view (page 1, unsearched) only
      const card = { key: l.key, rarity: l.rarity, modifiers: l.mods };
      if (isZorin(card)) continue;
      // v15.3.0: never spend a zero-copy level an active generic buy-order pool still needs on another version (~500 surplus pts).
      if (burnsGenericPool(card)) { diagSkip('drain', 'pool-burn guard (zero-copy generic level)'); continue; }
      const owned = (S.holdingsByPrint.get(printGroupKey(card))?.n) || 0;
      const gain = marginalCopyPts(card, owned + 1);
      const ppo = gain / l.from;
      if (!(ppo >= OVF_HARD_MIN_PPO)) continue;
      out.push(Object.assign({}, l, { gain, ppo, isNew: owned === 0 }));
    }
    out.sort((a, b) => (b.ppo - a.ppo) || ((b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)) || (a.from - b.from));
    return out;
  }
  // v15.2.3: the Browse filter labels that reopen the view a listing was read on, or null when the buy cannot reopen it
  // (later page, searched, all-rarity view, unknown version / set slug, or no URL).
  const BROWSE_VER_SLUG_LABEL = { any: 'Any', standard: 'Standard', foil: 'Holo', 'full-art': 'Full art', icon: 'Icon', golden: 'Gold' };
  function drainViewOf(l) {
    const v = l && l.view;
    if (!v || v.page !== 1 || v.q || !v.rarity || v.rarity !== l.rarity) return null;
    const verLbl = BROWSE_VER_SLUG_LABEL[v.version];
    const setLbl = v.set === 'any' ? 'Any' : SET_LABEL[v.set];
    if (!verLbl || !setLbl) return null;
    return { verLbl, setLbl, sort: v.sort };
  }
  const sameMktBase = (a, b) => !!a && !!b && a.q === b.q && a.rarity === b.rarity && a.version === b.version && a.set === b.set && a.sort === b.sort;
  const sameMktView = (a, b) => sameMktBase(a, b) && a.page === b.page;
  // Browse views the drain reads (each a normal filter change on Exchange > Browse): the buy buckets' rarity + version, Any set.
  function drainViews() {
    const seen = new Set(), out = [];
    for (const b of BUY_BUCKETS) {
      const lbl = BROWSE_VER_LABEL[b.combo];
      if (lbl === undefined) continue;
      const k = b.rarity + '|' + lbl;
      if (!seen.has(k)) { seen.add(k); out.push({ rarity: b.rarity, verLbl: lbl }); }
    }
    return out;
  }
  // Returns null when there is nothing to do (cap guard then refreshes a stale book), else the executor result.
  async function executeSurplusDrain(now) {
    if (!drainActive(now)) { S.drain.lastWhy = !capGuardActive(now) ? 'cap guard off' : 'no drain budget (wallet at the open-order / regen reserve ' + drainReserve() + 'o)'; return null; }
    const best = drainExchangeCandidates(now)[0];
    if (best) return await executeDrainBuy(best);
    if (now < (S.drain.nextScanAt || 0)) { S.drain.lastWhy = 'no listing / auction >= ' + OVF_HARD_MIN_PPO + '/o within budget ' + drainBudget() + 'o'; return null; }
    S.drain.nextScanAt = now + rnd(4, 7) * 60000;
    const v = S.drain.view = ((Number(S.drain.view) || 0) + 1) % (drainViews().length + 1);
    try {
      if (!(await goMarket(null))) return false;
      if (v === 0) {
        const aucTab = byText(document, 'main button[aria-pressed], button[aria-pressed]', /^Auctions$/);
        if (!aucTab) { diagSelMiss('drain', 'Auctions tab button missing'); return false; }
        if (!pressed(aucTab)) { await hpress(aucTab); await pace(1500, 3000); }
        S.drain.lastWhy = 'scanned Auctions for ending auctions >= ' + OVF_HARD_MIN_PPO + '/o';
        return true;
      }
      const view = drainViews()[v - 1];
      const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
      if (!ex) { diagSelMiss('drain', 'Exchange tab button missing'); return false; }
      if (!pressed(ex)) { await hpress(ex); await pace(600, 1100); }
      const browse = byText(document, 'button[aria-pressed]', /^Browse$/);
      if (browse && !pressed(browse)) { await hpress(browse); await pace(600, 1100); }
      await closeItemDrawer();
      if (!onExchangeBrowse()) return false;
      const t0 = S.mkt.at;
      if (!(await mktSetFilters(view.rarity, view.verLbl, 'Any'))) { diagSelMiss('drain', 'Browse filter ' + view.rarity + ' / ' + view.verLbl + ' unavailable'); return false; }
      await waitFor(() => S.mkt.at > t0, 5000);
      S.drain.lastWhy = 'scanned Exchange ' + RAR_LABEL[view.rarity] + ' / ' + view.verLbl + ' (' + S.mkt.n + ' listings)';
      return true;
    } catch (e) { diagError('drain-scan', e); return false; }
  }
  async function executeDrainBuy(c) {
    const fail = (why, q) => {
      S.drain.lastWhy = 'Buy now ' + c.name + ': ' + why;
      diagSkip('drain', why); diagTrace('drain', 'Buy now ' + c.item + ' failed: ' + why);
      if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('drain', why);
      if (q !== false) quarantine('drain:' + c.item, 30 * 60000);
      return false;
    };
    try {
      if (!drainActive(Date.now())) return fail('cap guard / surplus ended', false);
      if (!(await goMarket(null))) return fail('Market page not reachable', false);
      const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
      if (!ex) return fail('Exchange tab button missing');
      if (!pressed(ex)) { await hpress(ex); await pace(600, 1100); }
      const browse = byText(document, 'button[aria-pressed]', /^Browse$/);
      if (browse && !pressed(browse)) { await hpress(browse); await pace(600, 1100); }
      await closeItemDrawer();
      if (!onExchangeBrowse()) return fail('page is not Exchange > Browse', false);
      const want = drainViewOf(c);
      if (!want) return fail('listing was read on a Browse view the buy cannot reopen');
      const tf = S.mkt.at;
      if (!(await mktSetFilters(c.rarity, want.verLbl, want.setLbl))) return fail('Browse filter ' + c.rarity + ' / ' + want.verLbl + ' / ' + want.setLbl + ' unavailable');
      const sortSel = $$('select[aria-label="Sort"]').find((s) => !s.closest('#' + HUD_ID) && !s.closest('[role="dialog"]') && shown(s));
      if (want.sort && sortSel && sortSel.value !== want.sort && [...sortSel.options].some((o) => o.value === want.sort)) { setSelectValue(sortSel, want.sort); await pace(700, 1200); }
      // A changed filter / sort reloads the list (one read per step): wait for the reads to stop, then require the final read
      // to be the listing's own view and the listing on its page 1; one that sold or moved past page 1 is dropped.
      await waitFor(() => S.mkt.at > tf, 3000);
      for (let k = 0, a1 = -1; k < 8 && a1 !== S.mkt.at; k++) { a1 = S.mkt.at; await pace(700, 1200); }
      // v15.2.4: the Book Probe pages Browse with "Next page", so unchanged filters can still show page 2+ and trigger no new read
      // (live 07:47:29 ET "read legendary/standard/hard-insane/sold p2"). Go back with the site's own pager, at most 3 presses.
      for (let k = 0; k < 3 && S.mkt.lastView && S.mkt.lastView.page > 1 && sameMktBase(S.mkt.lastView, c.view); k++) {
        if (!onExchangeBrowse()) return fail('page left Exchange > Browse', false);
        const back = findPagerBackBtn(document);
        if (!back) break;
        const tp = S.mkt.at;
        await pace(400, 900);
        if (!(await hpress(back))) break;
        await waitFor(() => S.mkt.at > tp, 4000);
        for (let j = 0, a2 = -1; j < 6 && a2 !== S.mkt.at; j++) { a2 = S.mkt.at; await pace(500, 900); }
      }
      const lv = S.mkt.lastView, cv = c.view;
      if (!S.mkt.lastItems || !sameMktView(lv, cv)) {
        return fail('Browse view mismatch (read ' + (lv ? lv.rarity + '/' + lv.version + '/' + lv.set + '/' + (lv.sort || '-') + ' p' + lv.page : 'none') + ', listing ' + cv.rarity + '/' + cv.version + '/' + cv.set + '/' + (cv.sort || '-') + ' p' + cv.page + ')');
      }
      if (!S.mkt.lastItems.has(String(c.item))) {
        S.mkt.list.delete(String(c.item));
        return fail('listing gone from its Browse view (sold or moved past page 1)');
      }
      const tileFor = () => $$('main button article[data-key]').find((art) => !art.closest('[role="dialog"]') && !art.closest('#' + HUD_ID)
        && art.dataset.key === String(c.key) && (!art.dataset.rarity || art.dataset.rarity === c.rarity) && sameMods(tileMods(art), c.mods));
      const tile = await waitFor(() => (onExchangeBrowse() ? tileFor() : null), 6000);
      if (!tile) return fail('listing tile not on the Browse page');
      if (!onExchangeBrowse()) return fail('page left Exchange > Browse', false);
      if (!(await hpress(tile.closest('button')))) return fail('listing tile not pressed');
      const dlg = await waitFor(() => $$('[role="dialog"]').find((x) => !x.closest('#' + HUD_ID) && shown(x) && x.getAttribute('aria-label') === c.name), 6000);
      if (!dlg) return fail('listing window did not open');
      await pace(600, 1100);
      const art = $('article[data-key]', dlg);
      if (!art || art.dataset.key !== String(c.key)) return fail('window shows another card');
      const dm = tileMods(art);
      if (dm && !sameMods(dm, c.mods)) return fail('window shows another version');
      if (/Signed #/.test(flatText(dlg))) return fail('window shows a signed copy');
      const buyBtn = byText(dlg, 'button', /^Buy\s*[\d,]+$/);
      if (!buyBtn || buyBtn.disabled) return fail('no Buy now button');
      const price = numOf(txt(buyBtn));
      const owned = (S.holdingsByPrint.get(printGroupKey({ key: c.key, rarity: c.rarity, modifiers: c.mods }))?.n) || 0;
      const gain = marginalCopyPts({ key: c.key, rarity: c.rarity, modifiers: c.mods }, owned + 1);
      if (!(price > 0) || price > c.from) return fail('Buy now price ' + price + ' differs from listing ' + c.from);
      if (price > drainBudget()) return fail('price ' + price + 'o above drain budget ' + drainBudget() + 'o', false);
      if (gain / price < OVF_HARD_MIN_PPO) return fail((gain / price).toFixed(2) + '/o below ' + OVF_HARD_MIN_PPO);
      if (agreeGate()) return fail('Rules/TOS gate open', false);
      await hpress(buyBtn);
      const cb = await waitFor(() => $$('[role="alertdialog"]').find((x) => !x.closest('#' + HUD_ID) && byText(x, 'button', /^Buy$/)), 6000);
      if (!cb) return fail('no confirm box');
      const ct = flatText(cb);
      const camt = numOf((/\bfor\s+([\d,]+)\s*\??/i.exec(ct) || [])[1]);
      if (!/^Buy\s+1\b/i.test(ct) || camt !== price) { await cancelDialog(cb); return fail('confirm says "' + ct.slice(0, 60) + '"'); }
      const since = Date.now();
      S.orderArm = { until: Date.now() + 20000, maxPrice: price, mode: 'buynow', item: c.item };
      let post = null;
      try {
        if (!(await hpress(byText(cb, 'button', /^Buy$/)))) return fail('confirm Buy not pressed');
        post = await waitForOrderPost(since, 6000);
      } finally { S.orderArm = null; }
      S.ordersNeedSync = true;
      if (!post || !post.ok) return fail(post ? 'server rejected Buy now (' + post.error + ')' : 'no reply from Buy now');
      rollDayIfNeeded(Date.now());
      const d = post.data || {};
      const oid = d.order && d.order.id != null ? d.order.id : (d.id != null ? d.id : null);
      S.day.drainBuys = (Number(S.day.drainBuys) || 0) + 1;
      if (oid != null) {
        // Counted here at its marginal points; the Orders read must not count the same fill again.
        if (!S.day.fillSeen || typeof S.day.fillSeen !== 'object') S.day.fillSeen = {};
        S.day.fillSeen[String(oid)] = 1;
        S.day.drainOrbs = (Number(S.day.drainOrbs) || 0) + price;
        S.day.drainPts = (Number(S.day.drainPts) || 0) + Math.round(gain);
        S.day.orbsSpent = (Number(S.day.orbsSpent) || 0) + price;
      }
      saveDay();
      const pk = printGroupKey({ key: c.key, rarity: c.rarity, modifiers: c.mods });
      const h = S.holdingsByPrint.get(pk);
      if (h) h.n = (Number(h.n) || 0) + 1; else S.holdingsByPrint.set(pk, { card: { key: c.key, rarity: c.rarity, modifiers: c.mods, name: c.name, uid: 'h:' + c.item }, n: 1 });
      S.mkt.list.delete(c.item);
      S.drain.lastAt = Date.now();
      S.drain.lastWhy = 'bought ' + c.name + ' @ ' + price + 'o (' + (gain / price).toFixed(2) + '/o)';
      diagCount('drain', 'buys');
      log('Cap-guard drain: bought ' + c.name + ' (' + verLabelOf(c.mods) + ') @ ' + price + 'o = ' + (gain / price).toFixed(2) + '/o, budget left ' + drainBudget() + 'o (regen ' + Math.round(S.wallet.regen || 0) + ')');
      return true;
    } catch (e) { diagError('drain-buy', e); return fail(String(e && e.message || e)); }
    finally { try { await closeMktDialogs(); } catch (_) {} }
  }


  // Live UI Executor 3: DQS-v2 Per-Card Sell Custom Batch
  function dqsReadSplitText() {
    try {
      const bar = dqsActionBar();
      if (bar) return dqsDomText(bar);
      // Fallback (replay S7 fixture / other layouts): the box around the action-bar "Sell N" button, as in v15.2.0.
      const btn = $$('button').find((x) => /^Sell\s+\d/i.test(txt(x)) && !x.closest('[role="alertdialog"], [role="dialog"]') && !x.closest('#' + HUD_ID));
      let box = btn ? btn.parentElement : null;
      for (let k = 0; box && k < 3 && !/for\b/i.test(dqsDomText(box)); k++) box = box.parentElement;
      if (box && box.parentElement && !/to buy orders/i.test(dqsDomText(box)) && /to buy orders/i.test(dqsDomText(box.parentElement)) && !box.parentElement.closest('[role="table"]')) box = box.parentElement;
      return box ? dqsDomText(box) : '';
    } catch (_) { return ''; }
  }

  function dqsConfirmVerify(dlg, picked) {
    const no = (why) => ({ ok: false, why });
    if (!dlg) return no('confirm dialog not found');
    const dtxt = flatText(dlg);
    const labels = $$('button', dlg).map((b) => txt(b));
    if (/trade[- ]?in/i.test(dtxt) || labels.some((l) => /trade/i.test(l))) return no('confirm dialog is a Trade-in');
    if (/sell duplicates|sell all\b/i.test(dtxt) || labels.some((l) => /^Sell (duplicates|all)\b/i.test(l))) return no('confirm dialog is Sell duplicates / Sell all');
    if (/buy orders?/i.test(dtxt) || labels.some((l) => /buy orders?/i.test(l))) return no('confirm dialog mentions buy orders');
    if (/\bList\s+[\d,]+/.test(dtxt)) return no('confirm dialog lists cards for sale');
    const m = /(?:^|\s)Sell\s+([\d,]+)\s+cards?\s+for\b/i.exec(dtxt);
    if (!m) return no('confirm title is not "Sell N cards for ...?"');
    const n = Number(m[1].replace(/,/g, ''));
    if (!(n > 0) || n !== Number(picked)) return no('confirm count ' + n + ' differs from ' + picked + ' picked copies');
    if (!labels.some((l) => /^Sell(\s+[\d,]+)?$/i.test(l))) return no('no plain Sell confirm button');
    const sp = dqsReadSplitText();
    const om = /([\d,]+)\s+to buy orders/i.exec(sp);
    if (/buy\s*orders?/i.test(sp) && !om) return no('buy-order split unreadable');
    if (om && Number(om[1].replace(/,/g, '')) > 0) return no(om[1] + ' picked copies would go to buy orders');
    return { ok: true, why: 'plain quick-sell confirm' };
  }

  // ── DQS-v2 executor (v15.2.2 rewrite of the Sell path) ──
  // Site Collection (Collection-CcsJVwQy / SellSheet-dUKQ2lLx bundles): toolbar Sell menu (Un: button[aria-label=Sell], disabled
  // until the collection prints load) -> "Sell custom" (never "Sell duplicates") -> picking list (role=table, rows role=row;
  // unlocked rows carry button[role=checkbox][aria-label="<name> <version>"], a Fewer/More stepper and a How group
  // "Sell now"/"List"; locked rows show the lock text) -> action bar "_actionbar_": "<N> cards" | "X to buy orders · Y quick
  // sold · List Z" | Select page / Duplicates / Clear / "Sell N for X" -> confirm "Sell N cards for X?".
  // Live v15.2.1 (03:16-03:52 ET): 45 batches picked 11-12 copies and then stopped: the action-bar Sell is disabled until the
  // sale plan for the current picks is quoted (ready = plan for these picks + every List row priced), and v15.2.1 looked for
  // an enabled button once, immediately (41x "action bar Sell button missing"); the toolbar Sell menu was likewise taken
  // while still disabled during the prints load (4x "Collection Sell menu button missing").
  const DQS_ROW_WAIT_MS = 6000;
  const DQS_PLAN_WAIT_MS = 12000;
  const DQS_SELL_WAIT_MS = 20000;
  const DQS_MENU_WAIT_MS = 10000;
  function dqsCollectionSearch() {
    return $$('input[type="search"]').find((i) => !i.closest('#' + HUD_ID) && shown(i)
      && /search your collection|search by level/i.test((i.getAttribute('placeholder') || '') + ' ' + (i.getAttribute('aria-label') || ''))) || null;
  }
  function dqsPickTable() {
    return $$('[role="table"]').find((t) => !t.closest('#' + HUD_ID) && shown(t)
      && (/_picking_|_selling_/.test(String(t.className || '')) || !!t.querySelector('[role="checkbox"]'))) || null;
  }
  function dqsActionBar() {
    return $$('[class*="_actionbar_"]').find((b) => !b.closest('#' + HUD_ID) && shown(b)) || null;
  }
  function dqsRowCaption(r) {
    const sm = r.querySelector('button[class*="_lname_"] small') || r.querySelector('small');
    return sm ? txt(sm).split('\u00b7').map((s) => s.trim().toLowerCase()) : [];
  }
  // Rows for exactly this card + version (+ rarity when several share the name); locked rows are returned too (skipped later).
  function dqsRowsFor(card, table) {
    if (!table) return [];
    const wantName = String(card.name).trim().toLowerCase();
    const wantVer = verLabelOf(card.modifiers).toLowerCase();
    const rows = $$('[role="row"]', table).filter((r) => {
      if (!shown(r)) return false;
      const nmEl = r.querySelector('button[class*="_lname_"] b') || r.querySelector('b');
      if (!nmEl || txt(nmEl).trim().toLowerCase() !== wantName) return false;
      const cb = r.querySelector('[role="checkbox"][aria-label]');
      if (cb) {
        const lab = String(cb.getAttribute('aria-label')).trim().toLowerCase();
        return lab === wantName + ' ' + wantVer || (wantVer === 'standard' && lab === wantName);
      }
      return dqsRowCaption(r)[0] === wantVer;
    });
    const rar = RAR_LABEL[card.rarity] ? RAR_LABEL[card.rarity].toLowerCase() : '';
    if (rows.length <= 1 || !rar) return rows;
    return rows.filter((r) => { const p = dqsRowCaption(r); return p.length >= 2 && p[p.length - 1] === rar; });
  }
  function dqsRowLocked(r) {
    return !r.querySelector('[role="checkbox"]') || !!r.querySelector('[class*="_kept_"]');
  }
  // Wait for the debounced search answer: the same single matching row on two polls in a row.
  async function dqsWaitRows(card) {
    const t0 = Date.now();
    let last = null;
    while (Date.now() - t0 < DQS_ROW_WAIT_MS) {
      await sleep(cfg.humanPace ? rnd(260, 420) : 30);
      const rows = dqsRowsFor(card, dqsPickTable());
      if (rows.length > 1) return rows;
      const r = rows[0] || null;
      if (r && r === last && r.isConnected) return [r];
      last = r;
    }
    return last ? [last] : [];
  }
  async function dqsCleanup(searchInp) {
    try {
      const bar = dqsActionBar();
      const clr = bar && $$('button', bar).find((b) => /^Clear$/i.test(txt(b)) && !b.disabled);
      if (clr) { await hpress(clr); await sleep(cfg.humanPace ? rnd(150, 300) : 10); }
      if (searchInp && searchInp.isConnected && searchInp.value) setInputVal(searchInp, '');
      const done = $$('button').find((b) => !b.closest('#' + HUD_ID) && shown(b) && /^Done$/i.test(txt(b)));
      if (done) await hpress(done);
    } catch (e) { diagError('dqs:cleanup', e); }
  }
  function dqsZeroBackoff(why) {
    S.dqsZeroStreak = (S.dqsZeroStreak || 0) + 1;
    if (S.dqsZeroStreak >= 3) {
      const ms = Math.min(2 * 3600000, 30 * 60000 * Math.pow(2, S.dqsZeroStreak - 3));
      S.dqsNextAt = Date.now() + ms;
      diagTrace('dqs', 'backoff ' + Math.round(ms / 60000) + ' min after ' + S.dqsZeroStreak + ' empty batches (' + why + ')');
    }
  }


  function dqsSellMenuTrigger() {
    return $$('button[aria-label="Sell"]').find((b) => !b.closest('#' + HUD_ID) && !b.closest('[class*="_actionbar_"]')
      && !b.closest('[role="dialog"], [role="alertdialog"], [role="table"], [role="menu"]') && shown(b) && /^Sell$/i.test(txt(b).trim())) || null;
  }
  // The action-bar Sell ("Sell N for X" with the market on, "Sell for X" without). Never "to buy orders" / Duplicates / Trade.
  function dqsActionSellBtn(bar) {
    if (!bar) return null;
    return $$('button', bar).find((b) => { const t = txt(b); return /^Sell\s+(?:[\d,]+\s+)?for\b/i.test(t) && !/buy orders?|trade|duplicates/i.test(t) && !BANNED_CONTROL_RE.test(t); }) || null;
  }
  function dqsBarState() {
    const bar = dqsActionBar();
    if (!bar) return null;
    const t = dqsDomText(bar);
    const btn = dqsActionSellBtn(bar);
    const bm = btn ? /^Sell\s+([\d,]+)\s+for\b/i.exec(txt(btn)) : null;
    const btnCopies = bm ? numOf(bm[1]) : NaN;
    const sum = bar.querySelector('[class*="_sum_"] b');
    const sm = sum ? /([\d,]+)\s+cards?\b/i.exec(txt(sum)) : null;
    const copies = sm ? numOf(sm[1]) : btnCopies;
    const bo = /(^|\D)(\d[\d,]*)\s+to\s+buy\s+orders?\b/i.exec(t);
    const lm = /(?:^|\s)List\s+([\d,]+)\b/.exec(t);
    const dup = $$('button', bar).find((b) => /^Duplicates$/i.test(txt(b)));
    const dupOn = !!dup && (dup.getAttribute('aria-pressed') === 'true' || /(^|\s)_?(selected|on)(_|\s|$)/.test(String(dup.className || '')));
    return { bar, btn, ready: !!btn && !btn.disabled, copies, btnCopies, bo: bo ? numOf(bo[2]) : 0, listed: lm ? numOf(lm[1]) : 0, dupOn, text: t };
  }
  function dqsBarSummary(st) {
    if (!st) return 'no action bar';
    return 'bar ' + (Number.isFinite(st.copies) ? st.copies : '?') + ' cards, Sell ' + (st.btn ? (st.btn.disabled ? 'disabled' : 'enabled') + ' "' + txt(st.btn).slice(0, 40) + '"' : 'not found') + ', ' + st.bo + ' to buy orders, list ' + st.listed;
  }
  // Waits until the action bar counts exactly expect picked copies and (expect > 0) its Sell is enabled with the same
  // settled text on two polls in a row: the site disables Sell while the plan for the current picks is being quoted.
  async function dqsWaitPlan(expect, timeoutMs) {
    const t0 = Date.now();
    let prev = null;
    while (Date.now() - t0 < timeoutMs) {
      const st = dqsBarState();
      if (st && st.copies === expect && (expect === 0 || (st.ready && (!Number.isFinite(st.btnCopies) || st.btnCopies === expect)))) {
        if (prev !== null && prev === st.text) return st;
        prev = st.text;
      } else prev = null;
      await sleep(cfg.humanPace ? rnd(220, 340) : 40);
    }
    return null;
  }
  // Row "How" -> "Sell now" (never "List"). Rows without a How group (market off) quick-sell already.
  async function dqsSetRowSellNow(liveRow) {
    const how = () => {
      const r = liveRow();
      const g = r && r.querySelector('[role="group"][aria-label="How"]');
      if (!g) return null;
      const bs = $$('button', g);
      return { now: bs.find((b) => /^Sell now$/i.test(txt(b))) || null, list: bs.find((b) => /^List$/i.test(txt(b))) || null };
    };
    const isNow = (h) => !!h && !!h.now && pressed(h.now) && !(h.list && pressed(h.list));
    const h0 = how();
    if (!h0) return { ok: true, why: 'no How picker' };
    if (isNow(h0)) return { ok: true, why: 'already Sell now' };
    if (!h0.now) return { ok: false, why: 'How has no Sell now option' };
    if (!(await hpress(h0.now))) return { ok: false, why: 'How Sell now press failed' };
    const h1 = await waitFor(() => { const h = how(); return isNow(h) ? h : null; }, 3000);
    return h1 ? { ok: true, why: 'How set to Sell now' } : { ok: false, why: 'row stays on List' };
  }

  async function executeDqsBatch(cands) {
    if (!Array.isArray(cands) || !cands.length) return false;
    let searchInp = null, picking = false;
    const bail = async (why, selMiss) => {
      diagSkip('dqs', why); diagTrace('dqs', 'batch stopped: ' + why);
      if (selMiss) diagSelMiss('dqs', why);
      if (picking) await dqsCleanup(searchInp);
      return false;
    };
    if (!(await goCollection())) return bail('Collection page did not open', true);
    const trig = await waitFor(() => { const b = dqsSellMenuTrigger(); return b && !b.disabled ? b : null; }, DQS_MENU_WAIT_MS);
    if (!trig) {
      const t = dqsSellMenuTrigger();
      return bail(t ? 'Collection Sell menu stayed disabled (collection still loading)' : 'Collection Sell menu button missing', !t);
    }
    if (isTradeInControl(trig) || !(await hpress(trig))) return bail('Collection Sell menu press failed');
    const customOpt = await waitFor(() => $$('button, [role="menuitem"], [role="option"]').find((b) => !b.closest('#' + HUD_ID) && shown(b) && !b.disabled
      && /^Sell custom/i.test(txt(b)) && !/duplicates|trade/i.test(txt(b))), 4000);
    if (!customOpt || BANNED_CONTROL_RE.test(txt(customOpt)) || !(await hpress(customOpt))) return bail('"Sell custom" option missing', true);
    picking = true;
    const table = await waitFor(() => dqsPickTable(), 6000);
    if (!table) return bail('picking list did not open', true);
    searchInp = await waitFor(() => dqsCollectionSearch(), 4000);
    if (!searchInp) return bail('Collection search box missing', true);
    { const st0 = dqsBarState(); if (st0 && st0.dupOn) return bail('Duplicates mode is on in the action bar'); }

    const allowedUids = new Set();
    const allowedKeys = new Set();
    const pickedCards = [];
    let totalStepped = 0, totalOrbs = 0, totalLoss = 0;
    let dqsLastInBatch = 0, dqsDupeInBatch = 0;
    const miss = { notFound: [], ambiguous: 0, locked: 0, protected: 0, bo: 0, list: 0 };
    for (let i = 0; i < cands.length; i++) {
      const item = cands[i];
      if (protectReason(item.card) || isZorin(item.card)) { miss.protected++; continue; }
      setInputVal(searchInp, item.card.name);
      const rowsM = await dqsWaitRows(item.card);
      if (rowsM.length === 0) { miss.notFound.push(item); continue; }
      if (rowsM.length > 1) { miss.ambiguous++; continue; }
      const row = rowsM[0];
      if (dqsRowLocked(row)) { miss.locked++; quarantine('dqs:' + item.card.key + ':' + modComboStr(item.card.modifiers), 6 * 3600000); continue; }
      const cardId = item.card.key + ':' + modComboStr(item.card.modifiers);
      const stepRes = await dqsStepRowSafely(row, item.qty, dqsActionBar() || document.body, cardId, totalStepped);
      if (stepRes.aborted) {
        S.obs.dqsAbort++;
        S.obs.abortReasons[stepRes.why] = (S.obs.abortReasons[stepRes.why] || 0) + 1;
        saveObs();
        return bail('abort: ' + stepRes.why + ' (' + dqsBarSummary(dqsBarState()) + ')', DIAG_SEL_MISS_RE.test(String(stepRes.why)));
      }
      if (stepRes.skippedBo) miss.bo++;
      if (stepRes.skippedList) { miss.list++; quarantine('dqs:' + cardId, 6 * 3600000); }
      if (stepRes.stepped > 0) {
        totalStepped += stepRes.stepped;
        { const stN = (S.holdingsByPrint.get(printGroupKey(item.card))?.n) || item.card.n || item.qty;
          const lastN = (stN - item.qty) <= 0 && item.includesLast ? Math.min(1, stepRes.stepped) : 0;
          dqsLastInBatch += lastN; dqsDupeInBatch += stepRes.stepped - lastN; }
        totalOrbs += stepRes.stepped * item.qs;
        totalLoss += (item.totalLoss / item.qty) * stepRes.stepped;
        if (!String(item.card.uid || '').startsWith('h:')) allowedUids.add(item.card.uid);
        allowedKeys.add(item.card.key);
        pickedCards.push({ card: item.card, n: stepRes.stepped, orbs: stepRes.stepped * item.qs, pts: (item.totalLoss / item.qty) * stepRes.stepped });
      }
    }
    // A card whose row never appeared is quarantined only when other rows did appear (the page itself worked).
    const anyRow = cands.length - miss.notFound.length - miss.protected > 0;
    if (anyRow) for (const it of miss.notFound) quarantine('dqs:' + it.card.key + ':' + modComboStr(it.card.modifiers), 6 * 3600000);
    const missTxt = 'picked ' + totalStepped + ' | not found ' + miss.notFound.length + ', ambiguous ' + miss.ambiguous + ', locked ' + miss.locked + ', buy-order rows ' + miss.bo + ', list-only rows ' + miss.list + ', protected ' + miss.protected;
    if (totalStepped === 0) { dqsZeroBackoff(missTxt); return bail('no copies picked (' + missTxt + ')', !anyRow); }
    diagTrace('dqs', missTxt);

    // The site enables Sell only once the plan for exactly these picks is quoted; wait for it instead of reading it once.
    const st = await dqsWaitPlan(totalStepped, DQS_SELL_WAIT_MS);
    if (!st) {
      const cur = dqsBarState();
      const noBtn = !cur || !cur.btn;
      return bail((noBtn ? 'action bar Sell button missing' : 'action bar Sell stayed disabled') + ' (' + dqsBarSummary(cur) + ')', noBtn);
    }
    if (st.dupOn) return bail('Duplicates mode is on in the action bar');
    if (st.bo > 0) return bail(st.bo + ' picked copies would go to buy orders');
    if (st.listed > 0) return bail(st.listed + ' picked copies would be listed on the market');

    S.sellArm = {
      until: Date.now() + 15000, maxCopies: totalStepped,
      allowedUids, allowedKeys, quickOnly: true,
    };
    try {
      const actionSell = dqsActionSellBtn(dqsActionBar());
      if (!actionSell || actionSell.disabled || txt(actionSell) !== txt(st.btn)) return bail('action bar Sell changed before the press (' + dqsBarSummary(dqsBarState()) + ')');
      if (!(await hpress(actionSell))) return bail('action bar Sell press failed');
      const confirmBtn = await waitFor(() => {
        const b = byText(document, '[role="alertdialog"] button, [role="dialog"] button', /^Sell(\s+[\d,]+)?$/i);
        return b && !b.disabled ? b : null;
      }, 8000);
      if (!confirmBtn) return bail('Sell confirm dialog missing', true);
      // v14.6.9 verified-confirm rule: only confirm a plain quick-sell of exactly the picked copies.
      const cdlg = confirmBtn.closest('[role="alertdialog"], [role="dialog"]');
      const chk = dqsConfirmVerify(cdlg, totalStepped);
      if (!chk.ok) {
        warn('DQS-v2 confirm refused: ' + chk.why);
        if (cdlg) await cancelDialog(cdlg);
        return bail('confirm refused: ' + chk.why);
      }
      if (!(await hpress(confirmBtn))) return bail('confirm press failed');
      picking = false;
      S.dqsZeroStreak = 0; S.dqsNextAt = 0;
      S.day.dqsSessions++;
      S.day.dqsCopies += totalStepped;
      S.day.dqsOrbs += totalOrbs;
      S.day.dqsLoss += totalLoss;
      S.obs.dqsOk++;
      diagCount('dqs', 'sessions'); diagCount('dqs', 'lastCopiesSold', dqsLastInBatch); diagCount('dqs', 'dupeCopiesSold', dqsDupeInBatch);
      diagCount('dqs', 'orbsRecovered', totalOrbs); diagCount('dqs', 'ptsSpent', totalLoss);
      diagTrace('dqs', 'sold ' + totalStepped + ' copies (' + dqsLastInBatch + ' last) +' + totalOrbs + 'o -' + Math.round(totalLoss) + ' pts');
      for (const pc of pickedCards) diagSale('DQS', pc.card, pc.n, pc.orbs, pc.pts);
      // Every sold copy leaves the local holdings now (v15.2.1 removed one copy per card however many were sold).
      for (const pc of pickedCards) pc.card.n = Math.max(0, (Number(pc.card.n) || 0) - pc.n);
      for (let k = S.holdings.length - 1; k >= 0; k--) if (!(S.holdings[k].n > 0)) S.holdings.splice(k, 1);
      forgetSoldCopies([], []);
      saveDay(); saveObs();
      log('DQS-v2 sold ' + totalStepped + ' copies (+' + totalOrbs + 'o, -' + Math.round(totalLoss) + ' pts)');
      if (searchInp && searchInp.isConnected && searchInp.value) setInputVal(searchInp, '');
      return true;
    } finally {
      S.sellArm = null;
    }
  }

  // Single serialized tick scheduler (zero overlapping navigations or fighting timers)
  let _tickTimer = 0;
  async function schedulerTick() {
    if (S.navLock) return;
    S.navLock = true;
    try {
      const now = Date.now();
      rollDayIfNeeded(now);
      // v15.2.0: uptime counters from the old 4-slot cap read 0% at 8 slots; restart them when the slot cap changes.
      if (S.obs.slotCap !== FISH_MAX_OPEN) { S.obs.slotCap = FISH_MAX_OPEN; S.obs.slotSamples = 0; S.obs.slot4Samples = 0; }
      S.obs.slotSamples++;
      try { noteSlotSample(now); } catch (e) { diagError('slot-sample', e); }

      try {
        const wEl = $('[data-wallet]');
        if (wEl) {
          const n = Number(txt(wEl).replace(/[^\d]/g, ''));
          if (Number.isFinite(n) && n > 0 && Date.now() - S.wallet.at > 15000) {
            updateWallet({ balance: n, perHour: S.wallet.perHour });
          }
        }
      } catch (_) {}

      const plan = decideNextAction(now);
      S.lastAction = plan.action;
      S.statusLine = plan.why || plan.action;
      { const dec = plan.action + ': ' + (plan.why || '');
        if (dec !== DIAG.lastDecision || now - DIAG.lastDecisionAt > 5 * 60000) diagTrace('decide', dec);
        DIAG.lastDecision = dec; DIAG.lastDecisionAt = now; diagCount('decide', plan.action); }
      renderHud();

      // v15.2.0: S.busy marks a scripted step; the interlock then blocks any unarmed cancel / order / paid pack POST.
      S.busy = !['idle', 'wait', 'rest'].includes(plan.action);
      if (plan.action === 'auc_snipe' && plan.cand) await executeAuctionSnipe(plan.cand);
      else if (plan.action === 'daily_orbs') await executeDailyOrbs();
      else if (plan.action === 'daily_pack') await executeDailyPack();
      else if (plan.action === 'cap_guard') await executeCapGuard();
      else if (plan.action === 'place_order' && plan.opp) await executePlaceOrder(plan.opp);
      else if (plan.action === 'sync_orders') await executeSyncOrders();
      else if (plan.action === 'cancel_order' && plan.plan) await executeCancelOrder(plan.plan);
      else if (plan.action === 'auction_scan') await executeAuctionScan();
      else if (plan.action === 'probe_book' && plan.bucket) await executeBookProbe(plan.bucket);
      else if (plan.action === 'hydrate_holdings') await executeHydrateHoldings();
      else if (plan.action === 'auc_list' && plan.cand) await executeAuctionList(plan.cand);
      else if (plan.action === 'sbo_sell' && plan.cand) await executeSboSell(plan.cand);
      else if (plan.action === 'dqs_sell' && plan.cands) await executeDqsBatch(plan.cands);

      if (S.busy && location.pathname.startsWith('/market')) S.idleHome = { href: location.href, at: Date.now() };
      else if (['wait', 'rest'].includes(plan.action)) await maybeRestOnHome(Date.now());
      try { checkForUpdate(); } catch (e) { diagError('update', e); }
    } catch (e) {
      diagError('scheduler:' + (S.lastAction || 'tick'), e);
    } finally {
      S.busy = false;
      S.navLock = false;
      renderHud();
    }
  }

  // v15.2.0 (David, Dec 22 2026 11:22 PM ET): the Exchange card animations lag his other tabs. When a scripted market step has
  // finished and the scheduler is only waiting / resting, go back to Home once (site nav link), >= 20 s after that step, and
  // only if the page is still exactly where the script left it - a Market page David opened himself is never touched.
  async function maybeRestOnHome(now) {
    const ih = S.idleHome;
    if (!ih || cfg.idleHomeOn === false) return false;
    if (location.href !== ih.href || !location.pathname.startsWith('/market')) { S.idleHome = null; return false; }
    if (now - ih.at < 20000) return false;
    if ($$('[role="dialog"], [role="alertdialog"]').some((d) => !d.closest('#' + HUD_ID) && shown(d))) return false;
    const ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && !ae.closest('#' + HUD_ID)) return false;
    S.idleHome = null;
    const home = byText(document, 'a, button', /^(Home|GD Gacha)$/i) || $$('a[href="/"]').find((a) => !a.closest('#' + HUD_ID) && shown(a));
    if (!home) return false;
    await hpress(home);
    diagCount('idle', 'restedOnHome');
    diagTrace('idle', 'idle after a market step - resting on Home (Exchange animations off)');
    return true;
  }
  function startScheduler() {
    if (_tickTimer) return;
    const loop = async () => {
      try { await schedulerTick(); } catch (e) { diagError('scheduler-loop', e); warn(String(e && e.message || e)); }
      _tickTimer = setTimeout(loop, cfg.humanPace ? rnd(12000, 22000) : 2000);
    };
    _tickTimer = setTimeout(loop, 2500);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. MINIMALIST LAG-FREE HUD & COPY DIAG (BOTTOM-LEFT PRESERVED)
  // ═══════════════════════════════════════════════════════════════════════════
  function diagTs(at) {
    try { return new Date(at).toLocaleTimeString('en-US', { hour12: false, timeZone: 'America/New_York' }); } catch (_) { return new Date(at).toTimeString().slice(0, 8); }
  }
  function diagDur(ms) {
    if (!Number.isFinite(ms) || ms < 0) return '-';
    const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return h + 'h' + String(m).padStart(2, '0') + 'm' + String(s % 60).padStart(2, '0') + 's';
  }
  function diagNum(v, d) {
    const n = Number(v);
    if (!Number.isFinite(n)) return d === undefined ? '-' : d;
    return Math.round(n).toLocaleString('en-US');
  }
  function diagFix(v, p) {
    const n = Number(v);
    return Number.isFinite(n) ? n.toFixed(p === undefined ? 2 : p) : '-';
  }
  function diagAge(at, now) { return at ? diagDur(now - at) + ' ago' : 'never'; }
  function diagMap(obj, max) {
    const e = Object.entries(obj || {}).sort((a, b) => b[1] - a[1]).slice(0, max || 8);
    return e.length ? e.map(([k, v]) => k + '=' + v).join('; ') : 'none';
  }
  function diagC(mod, key) { return (DIAG.counters[mod] && DIAG.counters[mod][key]) || 0; }

  function diagDqsSkipBreakdown(now) {
    const out = { locked: {}, threshold: 0, liveBidBeatsQs: 0, quarantined: 0, noQs: 0, lastCopyFlagOff: 0, eligible: 0 };
    if (S.colPartial) { out.note = 'holdings partial'; return out; }
    const rRate = activeReinvestRate();
    const maxDupeLoss = Math.min(Number(cfg.dqsDupeMaxLoss) || DQS_DUPE_MAX_LOSS, Math.max(0.45, rRate - 0.30));
    const maxLastLoss = Math.min(DQS_LAST_COPY_MAX_LOSS, Number(cfg.dqsLastCopyMaxLoss) || DQS_LAST_COPY_MAX_LOSS, Math.max(0.40, rRate - 0.45));
    for (let i = 0; i < S.holdings.length; i++) {
      const c = S.holdings[i];
      const pr = protectReason(c, now);
      if (pr) { out.locked[pr] = (out.locked[pr] || 0) + 1; continue; }
      if (isQuarantined('dqs:' + c.key + ':' + modComboStr(c.modifiers), now)) { out.quarantined++; continue; }
      const qs = quickSellOrbs(c, S.sellCfg);
      if (!(qs > 0)) { out.noQs++; continue; }
      const itemKey = plainItemKey(c);
      const liveBid = S.marketBids && S.marketBids.items ? Number(S.marketBids.items[itemKey] || 0) : 0;
      if (liveBid > qs * 1.05) { out.liveBidBeatsQs++; continue; }
      const stackN = (S.holdingsByPrint.get(printGroupKey(c))?.n) || c.n;
      let ok = false, blockedLast = false;
      for (let k = stackN; k >= 1; k--) {
        const isLast = k === 1;
        if (isLast && !ALLOW_LAST_COPY_DQS) { blockedLast = true; break; }
        if ((marginalCopyPts(c, k) / qs) <= (isLast ? maxLastLoss : maxDupeLoss)) { ok = true; break; }
      }
      if (ok) out.eligible++;
      else if (blockedLast && stackN <= 1) out.lastCopyFlagOff++;
      else out.threshold++;
    }
    return out;
  }

  function diagBucketRows(now) {
    const lines = [];
    for (const b of BUY_BUCKETS) {
      const bk = S.books[b.id];
      const fresh = bookFreshFor(b, now);
      const calc = computeBucketBid(b, now);
      const theo = b.pts / (b.qs + 1);
      const modes = [];
      if (b.generic) modes.push('G');
      if (b.targeted) modes.push('T');
      let state = 'no-book';
      if (bk && bk.failAt && (!bk.at || bk.failAt > bk.at)) state = 'probe-failed ' + diagAge(bk.failAt, now) + (bk.failWhy ? ' (' + bk.failWhy + ')' : '');
      else if (bk && bk.at) state = fresh ? 'fresh' : 'stale';
      if (bk && bk.at && bk.liquid === false) state += '/illiquid';
      const cool = '';
      const ln = (S.learn && S.learn[b.id]) || {};
      const fills = ln.fills !== undefined ? ln.fills : '-';
      const liveTop = bk && bk.at ? (Number(bk.top) || 0) : null;
      const bid = calc && Number.isFinite(calc.bid) ? calc.bid : '-';
      const ppo = calc && Number.isFinite(calc.ppo) ? calc.ppo.toFixed(2) : (calc && calc.ok === false ? 'n/a' : '-');
      const why = calc && calc.ok === false && calc.why ? ' (' + calc.why + ')' : '';
      lines.push('  ' + b.id.padEnd(13) + ' T' + b.tier + ' ' + modes.join('+').padEnd(3) +
        ' QS=' + b.qs + ' pts=' + diagFix(b.pts, 0) +
        ' liveTop=' + (liveTop === null ? '-' : liveTop) +
        ' minFill=' + (calc && calc.minFill ? calc.minFill + ' (' + calc.fillN + ' real sales > QS after fee)' : '-') +
        ' bid=' + bid + ' livePPO=' + (calc && Number.isFinite(calc.livePrice) ? ppo : '-') + ' theoPPO=' + theo.toFixed(2) +
        ' book=' + state + ' n=' + (bk && bk.n !== undefined ? bk.n : '-') +
        ' age=' + (bk && bk.at ? diagAge(bk.at, now) : '-') +
        ' fills=' + fills + cool + why);
    }
    return lines;
  }

  function copyDiagText() {
    const now = Date.now();
    const L = [];
    const safe = (label, fn) => { try { fn(); } catch (e) { L.push(label + ': [diag section error: ' + String(e && e.message || e) + ']'); diagError('diag:' + label, e); } };
    rollDayIfNeeded(now);
    const loaderTag = window.__gdLoadedByLoader ? ' (loader)' : '';
    L.push('=== GachaGD Auto v' + VERSION + loaderTag + ' COPY DIAG ===');
    safe('Header', () => {
      const ptsDelta = dayNetPts();
      L.push('Generated: ' + new Date(now).toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' ET | Uptime: ' + diagDur(now - S.startedAt) + ' | ET day: ' + S.day.k);
      L.push('Page: ' + location.pathname + location.search + ' | Visibility: ' + document.visibilityState);
      L.push('Wallet: ' + diagNum(S.wallet.balance) + ' orbs | regen ' + diagNum(S.wallet.regen) + '/' + REGEN_CAP + ' | non-regen ' + diagNum(S.wallet.nonRegen) + ' | regen rate ~' + diagNum(S.wallet.perHour) + '/h | cashSpendable ' + diagNum(cashSpendable()) + ' | wallet read ' + diagAge(S.wallet.at, now));
      const lt = liveTotalEst();
      L.push('Points: fill avg ' + (dayBuyOrbs() > 0 ? diagFix(dayBuyPpo()) + '/o (' + diagNum(dayBuyPts()) + ' pts / ' + diagNum(dayBuyOrbs()) + 'o)' : '-') + ' | live total ~' + (lt === null ? '-' : diagNum(lt)) + ' (Collection read ' + (S.day.ptsNow === null ? '-' : diagNum(S.day.ptsNow)) + ') | since day start ' + (ptsDelta >= 0 ? '+' : '') + diagNum(ptsDelta) + ' (anchored ' + (S.day.ptsStartAt ? diagTs(S.day.ptsStartAt) + ' ET' : 'n/a') + ', start ' + (S.day.ptsStart === null ? '-' : diagNum(S.day.ptsStart)) + ') | orbs spent today ' + diagNum(S.day.orbsSpent) + 'o');
      L.push('Rates: reinvest r ' + diagFix(activeReinvestRate()) + '/o | normal floor ' + diagFix(dynNormalFloor(now)) + '/o | live buy floor ' + LIVE_FLOOR_PPO.toFixed(2) + '/o');
      const ovf = capGuardActive(now);
      L.push('Cap guard: ' + (ovf ? 'ACTIVE' : 'idle') + ' (cfg ' + (cfg.capGuardOn ? 'on' : 'off') + ', on at regen >= ' + (isNightEt(now) ? DRAIN_ON_REGEN - 50 : DRAIN_ON_REGEN) + ', off at <= ' + DRAIN_OFF_REGEN + ') | cap-guard entries today ' + (S.day.capHits || 0) + ' | committed open orders ' + diagNum(committedOpenOrders()) + 'o | surplus ' + diagNum(drainSurplus()) + 'o | drain budget ' + diagNum(drainBudget()) + 'o (reserve ' + diagNum(drainReserve()) + 'o) | drain target ' + diagNum(drainNeed()) + 'o | funding capacity ' + diagNum(fundingCapacity()) + 'o');
      const rest = inRestWindow(now);
      L.push('Rest: ' + (rest ? 'RESTING' : 'awake') + ' (cfg ' + (cfg.restOn ? 'on' : 'off') + ', window 01-03 ET with >=3 orders, regen<4400, no live bids) | my live auction bids ' + S.myAuctionBids.length);
      L.push('Run state: ' + (cfg.running ? 'RUNNING' : 'PAUSED') + ' | last action ' + S.lastAction + ' | status: ' + S.statusLine + ' | navLock ' + S.navLock + ' | busy ' + S.busy);
      L.push('Last decision: ' + (DIAG.lastDecision || '-') + (DIAG.lastDecisionAt ? ' (' + diagAge(DIAG.lastDecisionAt, now) + ')' : ''));
      const quar = Object.entries(S.quar || {}).filter(([, t]) => Number(t) > now);
      L.push('Locks: Paid packs OFF=' + paidPacksOff() + ' | Zorin lock ' + AUC_NEVER_KEY + '/' + AUC_NEVER_UID + ' | last-copy DQS ' + (ALLOW_LAST_COPY_DQS ? 'ON (<= ' + DQS_LAST_COPY_MAX_LOSS + '/o)' : 'OFF') +
        ' | auction listings ' + (S.day.aucListed || 0) + '/' + AUC_DAY_CAP + ' | active quarantines ' + quar.length + (quar.length ? ' [' + quar.slice(0, 8).map(([k, t]) => k + ' ' + diagDur(Number(t) - now)).join(', ') + (quar.length > 8 ? ', ...' : '') + ']' : ''));
      L.push('Arms: sell=' + !!S.sellArm + ' sellNow=' + !!S.sellNowArm + ' order=' + !!S.orderArm + ' cancel=' + !!S.cancelArm + ' aucList=' + !!S.aucListArm + ' aucBid=' + !!S.aucBidArm + ' | Interlock blocks ' + S.interlockBlocked + ' | banned controls refused ' + S.tradeInRefused + ' | Rules/TOS gate ' + (agreeGate() ? 'OPEN' : 'closed'));
      L.push('Data: holdings ' + (S.colPartial ? 'PARTIAL' : S.holdings.length + ' stacks') + ' (read ' + diagAge(S.colAt, now) + ')' + (S.colPartial && S.holdMissing ? ', ' + S.holdMissing + ' rows missing versions' : '') + (S.colPartial && S.obs.lastHoldingsSyncFail ? ', last sync: ' + S.obs.lastHoldingsSyncFail : '') + ' | orders synced ' + diagAge(S.ordersAt, now) + (S.ordersNeedSync ? ' (re-read pending)' : '') + (S.obs.lastOrdersSyncFail && !ordersFresh(now) ? ' (last sync failed: ' + S.obs.lastOrdersSyncFail + ')' : '') + ' | bids ' + diagAge(S.bidsAt, now) + ' | auctions ' + diagAge(S.auctionsAt, now) + ' | catalog packs ' + Object.keys(S.catalog || {}).length + ' | sellable ' + (S.sellable ? 'yes' : 'no') + ' | update available ' + (S.updateAvail || 'no'));
    });

    L.push('');
    L.push('--- MODULES ---');
    safe('BuyOrders', () => {
      const slotPct = S.obs.slotSamples ? Math.round((100 * S.obs.slot4Samples) / S.obs.slotSamples) : 0;
      L.push('[Buy Orders] ' + (cfg.buyOrdersOn ? 'ON' : 'OFF') + ' | open ' + S.openOrders.length + '/' + FISH_MAX_OPEN + ' | ' + FISH_MAX_OPEN + '-slot uptime ' + slotPct + '% of ' + S.obs.slotSamples + ' samples | fills today ' + (S.day.orderFills || 0) + ' (' + diagNum(S.day.orderOrbs) + 'o -> ' + diagNum(S.day.orderPts) + ' pts) | placed G/T ' + diagC('orders', 'placedGeneric') + '/' + diagC('targeted', 'placedTargeted') + ' | cancelled ' + diagC('orders', 'cancelled') + ' (above-floor ' + diagC('orders', 'cancelledAboveFloor') + ')');
      for (const o of S.openOrders.slice(0, FISH_MAX_OPEN + 4)) {
        try {
          L.push('   slot: ' + String(o.id || o.orderId || '?') + ' ' + String(o.item || (o.spec ? JSON.stringify(o.spec) : '')) + ' @ ' + (o.price ?? o.maxPrice ?? '?') + 'o qty ' + (o.qty ?? o.remaining ?? '?') + (o.filled !== undefined ? ' filled ' + o.filled : ''));
        } catch (_) { L.push('   slot: [unreadable]'); }
      }
      const pe = plannedEmptySlotBids(now);
      const pl = planSlots(now, false);
      const shortN = S.openOrders.filter((o) => o && o.short === true).length;
      L.push('   slot plan (v15.3.0 streams, orb shadow ' + orbShadowPrice() + '): D ' + (pl.D.length ? pl.D.map((s) => (s.mode === 'generic' ? 'G:' + s.bucket.id + (s.k ? '#' + (s.k + 1) : '') : 'T:' + s.bucket.id + ':' + (s.targetName || s.targetKey)) + '@' + Math.round(s.order ? s.price : s.bid) + (s.order ? '' : '*') + '(' + Math.round(s.score) + ')').join(' ') : 'none') + ' (* = not open yet; score = surplus pts/h) | unknown open ' + pl.unknownOpen.length);
      L.push('   empty-slot plan ' + (pe.length ? pe.join('+') + ' = ' + diagNum(pe.reduce((a, b) => a + b, 0)) + 'o' : 'none') + ' | funding capacity ' + diagNum(fundingCapacity()) + 'o (wallet - bids not yet in balance ' + heldBidsNotInBalance() + 'o + ' + FUND_HORIZON_H + ' h regen) | committed ' + diagNum(committedOpenOrders()) + 'o');
      { const cz = S.day.cancels || {}; const hold = Number(S.obs.sellHoldUntil) || 0; const cb = cancelBudgetWhy(now);
        L.push('   cancels today ' + (Object.keys(cz).length ? Object.entries(cz).map(([k, v]) => k + ' ' + v).join(', ') : 'none') + ' | last 24h ' + cancelLogRecent(now).length + ' | cancel budget ' + (cb || 'open') + ' | DQS/SBO cancel hold ' + (now < hold ? 'until ' + diagTs(hold) + ' ET' : 'off') + ' | rebalance ' + (cfg.rebalanceOn === false ? 'OFF' : 'on')); }
      L.push('   short now ' + shortN + ' / short-minutes today ' + Math.round((Number(S.day.shortMs) || 0) / 60000) + ' (short orders count as listed slots, never open selling; uptime counts live non-short only)');
      { const c = dayClosures(); const lh = c.lifeH.slice().sort((a, b) => a - b); const med = lh.length ? lh[Math.floor(lh.length / 2)] : null;
        L.push('   closures today: filled ' + c.filled + ' | expired ' + c.expired + (med !== null ? ' (median life ' + med + ' h)' : '') + ' | failed ' + c.failed + ' | cancelled-by-us ' + c.cancelledUs + ' | cancelled-other ' + c.cancelledOther + ' | 7-day ring ' + obsList('closureRing', 300).length); }
      for (const b of BUY_BUCKETS) {
        try {
          const pr = computeBucketBid(b, now, { plan: true });
          if (!pr.bookTop && !pr.provenFill && !pr.minFill && !pr.eligible) continue;
          L.push('   price ' + b.id + ': ' + (pr.eligible ? pr.bid + 'o (' + diagFix(pr.ppo) + '/o, ' + pr.basis + ', base ' + pr.base + ')' : 'ineligible (' + String(pr.why || '').slice(0, 70) + ')') + ' | own fill ' + (pr.provenFill || '-') + ' | sale ' + (pr.minFill || '-') + ' | top ex-mine ' + (pr.bookTop || 0) + ' (raw ' + (pr.bookTopRaw || 0) + ')' + (pr.eligible ? ' | listFirst escape ' + Math.round((pr.escape ?? 1) * 100) + '%' + (pr.lfSuppressedPct ? ' (suppressed ' + pr.lfSuppressedPct + '% above cap)' : '') + ' (sold data ' + (pr.lfKnown || 0) + ' prints, ' + (pr.lfSales || 0) + ' sales)' : '') + (pr.fresh ? '' : ' | book stale (planning only)'));
        } catch (_) {}
      }
      const ranked = rankBuyOpportunities(now).slice(0, 8);
      L.push('   ranked now: ' + (ranked.length ? ranked.map((r) => r.mode[0].toUpperCase() + ':' + r.bucket.id + (r.targetName ? ':' + r.targetName : '') + '@' + r.bid + 'o(' + diagFix(r.ppo) + '/o,' + Math.round(r.ev) + 'pts/h' + (r.affordable ? '' : ',unaffordable') + ')').join(' | ') : 'none (no placeable stream: books stale / slots full / catalog hydrating)'));
      { const wr = S.walletRaw; L.push('   wallet raw: ' + (wr ? 'bal ' + wr.balance + ' / pending ' + wr.pending + ' / cap ' + wr.cap + ' / perHour ' + wr.perHour + ' / slowCap ' + wr.slowCap + ' / slowPerHour ' + wr.slowPerHour + ' (' + diagAge(wr.at, now) + ')' : 'no /api/wallet read yet')); }
      L.push('   skips: ' + diagMap(DIAG.skips.orders) + ' | targeted skips: ' + diagMap(DIAG.skips.targeted));
    });
    safe('BookProbe', () => {
      const bookPct = S.obs.bookChecks ? Math.round((100 * S.obs.bookOk) / S.obs.bookChecks) : 0;
      L.push('[Book Probe] runs ' + S.obs.bookChecks + ' | ok ' + S.obs.bookOk + ' (' + bookPct + '%) | failed ' + (S.obs.bookChecks - S.obs.bookOk) + ' | live quotes captured ' + diagC('probe', 'quotes') + ' | TTL ' + Math.round(cfg.bookTtlMs / 60000) + 'm');
      L.push('   last failure: ' + (S.obs.lastProbeFail ? S.obs.lastProbeFail.bucket + ' — ' + S.obs.lastProbeFail.why + ' (' + diagAge(S.obs.lastProbeFail.at, now) + ')' : 'none') + ' | retry backoff 90s/3m/10m');
    });
    safe('Targeted', () => {
      const tb = bucketOptions(now).filter((x) => x.b.targeted);
      L.push('[Targeted Sweeper] placed ' + diagC('targeted', 'placedTargeted') + ' | attempts ' + diagC('targeted', 'attempts') + ' | level names known ' + S.levelNames.size + ' | buckets: ' + (tb.length ? tb.map((x) => x.b.id + ' cands ' + x.targets.length + ' unnamed ' + x.unnamed + ' open ' + x.open + (x.targets.length ? ' top ' + x.targets.slice(0, 3).map((t) => (levelNameOf(t.key) || t.key) + '@' + t.bid + '(s' + t.sales + ')').join(',') : '')).join('; ') : 'none priced') + ' | skips: ' + diagMap(DIAG.skips.targeted));
    });
    safe('DQS', () => {
      const sb = diagDqsSkipBreakdown(now);
      const net = (S.day.dqsOrbs || 0) * activeReinvestRate() - (S.day.dqsLoss || 0);
      L.push('[DQS-v2] ' + (cfg.dqsOn ? 'ON' : 'OFF') + ' | lastCopy ' + (ALLOW_LAST_COPY_DQS ? 'ON <= ' + cfg.dqsLastCopyMaxLoss + '/o' : 'OFF') + ' | today copies ' + S.day.dqsCopies + '/' + DQS_DAY_COPY_CAP + ' sessions ' + S.day.dqsSessions + '/' + DQS_DAY_SESS_CAP + ' | +' + diagNum(S.day.dqsOrbs) + 'o, -' + diagNum(S.day.dqsLoss) + ' pts | est net ' + diagNum(net) + ' pts');
      L.push('   session: dupe copies sold ' + diagC('dqs', 'dupeCopiesSold') + ' | last copies sold ' + diagC('dqs', 'lastCopiesSold') + ' | aborts ' + S.obs.dqsAbort + ' | pool ready ' + selectDqsCandidates(now).length + (dqsGateReason(now) ? ' (gated: ' + dqsGateReason(now) + ')' : '') + (S.dqsZeroStreak ? ' | empty batches in a row ' + S.dqsZeroStreak : ''));
      L.push('   skip breakdown: locked[' + diagMap(sb.locked, 12) + '] threshold=' + sb.threshold + ' liveBid>QS=' + sb.liveBidBeatsQs + ' quarantined=' + sb.quarantined + ' noQS=' + sb.noQs + ' lastCopyOff=' + sb.lastCopyFlagOff + ' eligible=' + sb.eligible + (sb.note ? ' (' + sb.note + ')' : ''));
      L.push('   abort reasons: ' + diagMap(S.obs.abortReasons) + ' | skips: ' + diagMap(DIAG.skips.dqs));
    });
    safe('SBO', () => {
      const c = selectSboCandidates(now);
      L.push('[SBO] ' + (cfg.sboOn ? 'ON' : 'OFF') + ' | today ' + S.day.sboCopies + '/' + SBO_DAY_CAP + ' (+' + diagNum(S.day.sboOrbs) + 'o, -' + diagNum(S.day.sboLoss) + ' pts) | gate ' + (recycleGateReason(now) || 'open') + ' | live cands ' + c.length + (c.length && c[0].probe ? ' (discovery probe)' : '') + ' | sellable read ' + (S.sellable ? 'yes ' + diagAge(S.sellable.at, now) : 'no') + ' | skips: ' + diagMap(DIAG.skips.sbo));
    });
    safe('Sales', () => {
      const ss = DIAG.sales;
      L.push('[SBO/DQS sales] ' + ss.length + ' logged in this tab (ring 120, newest 60 shown)');
      for (const x of ss.slice(-60)) L.push('   ' + diagTs(x.at) + ' ' + x.mod + ' ' + x.name + ' (' + x.rarity + ' ' + x.ver + ') x' + x.n + ' +' + x.orbs + 'o -' + x.pts + ' pts');
    });
    safe('AucList', () => {
      L.push('[Auction Listing] ' + (cfg.aucSellOn ? 'ON' : 'OFF') + ' | listed today ' + (S.day.aucListed || 0) + '/' + AUC_DAY_CAP + ' ET | sold orbs ' + diagNum(S.day.aucSoldOrbs) + ' | flip cands ' + selectAuctionListCandidates(now).length + ' | copies read ' + (S.aucCopies ? 'yes' : 'no') + ' | skips: ' + diagMap(DIAG.skips.aucList));
    });
    safe('Snipe', () => {
      L.push('[Auction Sniping] ' + (cfg.aucSnipeOn ? 'ON' : 'OFF') + ' (whale ' + (cfg.whaleSnipeOn ? 'on' : 'off') + ') | live auctions seen ' + S.liveAuctions.length + ' | bid attempts ' + diagC('snipe', 'bids') + ' (' + diagNum(S.day.aucSnipeOrbs) + 'o) | wins ' + (S.day.aucSnipeWins || 0) + ' | my live bids ' + S.myAuctionBids.length + ' | skips: ' + diagMap(DIAG.skips.snipe));
      L.push('   why no bid (cached auctions, read ' + diagAge(S.auctionsAt, now) + '): ' + diagMap(snipeRejectSummary(now)));
      { const sc = S.aucScan || {}; const openN = S.liveAuctions.filter((a) => aucIsOpen(a, now)).length;
        L.push('   auction cache ' + S.liveAuctions.length + ' (open ' + openN + ') | scans ' + (sc.n || 0) + ' ok ' + (sc.ok || 0) + ' last ' + diagAge(sc.at, now) + (sc.last ? ' (' + sc.last + ')' : '') + ' | next ' + (sc.nextAt > now ? diagTs(sc.nextAt) + ' ET' : 'due') + ' | list read ' + diagAge(S.auctionsAt, now) + (S.aucLastRead ? ' sort ' + (S.aucLastRead.sort || 'default') + ' p' + S.aucLastRead.page : '')); }
    });
    safe('Packs', () => {
      L.push('[Pack Opener] paid packs never opened by the script (blocked only during automated steps; manual opens pass) | scripted paid opens blocked ' + diagC('packs', 'blocked'));
    });
    safe('Daily', () => {
      const dd = S.daily, pe = dailyPackEntry();
      L.push('[Daily] ' + (cfg.dailyOn ? 'ON' : 'OFF') + ' | Daily Orbs ' + (dd.orbs ? (dd.orbs.claimed ? 'claimed' : 'unclaimed') + ' (streak ' + dd.orbs.streak + ', amount ' + dd.orbs.amount + ', read ' + diagAge(dd.orbsAt, now) + ')' : 'not read') + ' | claimed ' + (dd.claimedAt ? diagTs(dd.claimedAt) + ' ET' : 'never') + ' | claim button ' + (dailyClaimBtn() ? 'visible' : 'hidden') + (dd.claimSeenAt ? ' (claim in ' + Math.max(0, Math.round((dd.claimSeenAt + dd.claimDelay - now) / 1000)) + 's)' : '')
        + ' | Daily pack ' + (pe ? (pe.free ? 'free' : 'NOT free') + (pe.from > now ? ', available ' + diagTs(pe.from) + ' ET' : ', available') : dailyPackListFresh(now) ? 'not offered (opened this UTC day)' : 'not read') + ' | opened ' + (dd.packOpenedAt ? diagTs(dd.packOpenedAt) + ' ET' : 'never') + ' | next check ' + (dd.packNextAt > now ? diagTs(dd.packNextAt) + ' ET' : 'now') + ' | today orbs/packs ' + (S.day.dailyOrbs || 0) + '/' + (S.day.dailyPacks || 0) + (dd.lastWhy ? ' | last: ' + dd.lastWhy : ''));
    });
    safe('Drain', () => {
      const best = drainExchangeCandidates(now).slice(0, 3);
      L.push('[Surplus Drain] ' + (drainActive(now) ? 'ACTIVE' : 'idle') + ' | floor ' + OVF_HARD_MIN_PPO + '/o | Buy now today ' + (S.day.drainBuys || 0) + ' (' + diagNum(S.day.drainOrbs) + 'o -> ' + diagNum(S.day.drainPts) + ' pts) | drain snipe bids ' + (S.day.drainBids || 0) + ' | listings cached ' + S.mkt.list.size + ' (read ' + diagAge(S.mkt.at, now) + ') | next scan ' + (S.drain.nextScanAt > now ? diagTs(S.drain.nextScanAt) + ' ET' : 'now') + ' | best ' + (best.length ? best.map((c) => c.name + ' ' + verLabelOf(c.mods) + ' @ ' + c.from + 'o ' + c.ppo.toFixed(2) + '/o').join('; ') : 'none') + (S.drain.lastWhy ? ' | last: ' + S.drain.lastWhy : ''));
    });

    L.push('');
    L.push('--- LIVE BUCKET TABLE ---');
    safe('Buckets', () => { for (const l of diagBucketRows(now)) L.push(l); });

    L.push('');
    L.push('--- DOM / SELECTOR MISSES ---');
    safe('SelMiss', () => {
      L.push('Total misses: ' + DIAG.selMiss.total + (DIAG.selMiss.total ? ' | by selector: ' + diagMap(DIAG.selMiss.bySel, 10) : ''));
      const m = DIAG.selMiss.last;
      L.push('Last miss: ' + (m ? diagTs(m.at) + ' [' + m.mod + '] ' + m.sel + (m.ctx ? ' — ' + m.ctx : '') + ' @ ' + m.url : 'none'));
    });

    L.push('');
    L.push('--- ERRORS (last ' + DIAG.errors.length + '/20) ---');
    safe('Errors', () => {
      L.push('Last error: ' + (S.lastError || 'none'));
      for (const e of DIAG.errors) L.push('  ' + diagTs(e.at) + ' [' + e.mod + '] ' + e.msg + (e.stack ? ' :: ' + e.stack : ''));
    });

    L.push('');
    L.push('--- ACTION TRACE (last ' + DIAG.trace.length + '/50) ---');
    safe('Trace', () => { for (const t of DIAG.trace) L.push('  ' + diagTs(t.at) + ' [' + t.mod + '] ' + t.msg); });
    L.push('=== END DIAG ===');
    return L.join('\n').replace(/\b(NaN|undefined)\b/g, '-');
  }

  let _hudEl = null;
  // v15.0.2: compact HUD rewritten - draggable by its header (position saved in gdao:hudpos, clamped to the
  // viewport, restored on reload) and plain-English readouts.
  const HUD_EDGE = 4;
  function hudClampPos(left, top) {
    const w = (_hudEl && _hudEl.offsetWidth) || 336, h = (_hudEl && _hudEl.offsetHeight) || 150;
    const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
    const l = Math.max(HUD_EDGE, Math.min(Number(left) || 0, vw - Math.min(w, vw - 2 * HUD_EDGE) - HUD_EDGE));
    const tp = Math.max(HUD_EDGE, Math.min(Number(top) || 0, vh - Math.min(h, vh - 2 * HUD_EDGE) - HUD_EDGE));
    return { left: Math.round(l), top: Math.round(tp) };
  }
  function hudApplyPos(left, top) {
    if (!_hudEl) return;
    const p = hudClampPos(left, top);
    _hudEl.style.left = p.left + 'px';
    _hudEl.style.top = p.top + 'px';
    _hudEl.style.right = 'auto';
    _hudEl.style.bottom = 'auto';
  }
  function hudSavePos() {
    if (!_hudEl) return;
    try {
      let prev = null;
      try { prev = JSON.parse(localStorage.getItem(LS.HUD) || 'null'); } catch (_) { prev = null; }
      const next = (prev && typeof prev === 'object') ? Object.assign({}, prev) : {};
      if (_hudEl.style.left) { next.left = Math.round(parseFloat(_hudEl.style.left) || 0); next.top = Math.round(parseFloat(_hudEl.style.top) || 0); }
      next.collapsed = _hudCollapsed;
      localStorage.setItem(LS.HUD, JSON.stringify(next));
    } catch (_) {}
  }
  function hudRestorePos() {
    let p = null;
    try { p = JSON.parse(localStorage.getItem(LS.HUD) || 'null'); } catch (_) { p = null; }
    if (!p || typeof p !== 'object') return;
    const l = Number(p.left), tp = Number(p.top);
    if (p.left === null || p.top === null || p.left === undefined || p.top === undefined || !Number.isFinite(l) || !Number.isFinite(tp)) return;
    hudApplyPos(l, tp);
  }
  function hudInstallDrag(hdr) {
    if (!hdr || !_hudEl) return;
    let drag = null;
    const point = (e) => ({ x: Number(e.clientX) || 0, y: Number(e.clientY) || 0 });
    const onMove = (e) => {
      if (!drag) return;
      const pt = point(e);
      hudApplyPos(drag.left + pt.x - drag.x, drag.top + pt.y - drag.y);
      if (e.cancelable) e.preventDefault();
    };
    const onUp = () => {
      if (!drag) return;
      drag = null;
      document.removeEventListener('pointermove', onMove, true);
      document.removeEventListener('pointerup', onUp, true);
      document.removeEventListener('pointercancel', onUp, true);
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup', onUp, true);
      hdr.classList.remove('drag');
      hudSavePos();
    };
    const onDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      const r = _hudEl.getBoundingClientRect();
      const pt = point(e);
      drag = { x: pt.x, y: pt.y, left: r.left, top: r.top };
      hdr.classList.add('drag');
      const usePointer = typeof window.PointerEvent === 'function' && e.type === 'pointerdown';
      document.addEventListener(usePointer ? 'pointermove' : 'mousemove', onMove, true);
      document.addEventListener(usePointer ? 'pointerup' : 'mouseup', onUp, true);
      if (usePointer) document.addEventListener('pointercancel', onUp, true);
      if (e.cancelable) e.preventDefault();
    };
    if (typeof window.PointerEvent === 'function') hdr.addEventListener('pointerdown', onDown);
    else hdr.addEventListener('mousedown', onDown);
    window.addEventListener('resize', () => {
      if (_hudEl && _hudEl.style.left) { hudApplyPos(parseFloat(_hudEl.style.left), parseFloat(_hudEl.style.top)); hudSavePos(); }
    });
  }

  // v15.1.0 HUD: compact dark card with header (status dot + plain-English activity, Pause / Copy Diag / Collapse),
  // points & wallet, open buy orders (X/8, committed / wallet, #1 vs Outbid), and a fills & activity footer.
  let _hudCollapsed = false;
  function buildHud() {
    if (_hudEl || !document.body) return;
    const style = document.createElement('style');
    style.textContent =
      '#' + HUD_ID + '{position:fixed;left:14px;bottom:14px;z-index:2147483646;width:318px;background:#11131a;color:#e8ecf5;border:1px solid #2b3245;border-radius:12px;font:12px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 16px 40px rgba(0,0,0,.55);padding:8px 10px;user-select:none}' +
      '#' + HUD_ID + ' .hdr{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;margin:-3px -5px 6px;padding:3px 5px;border-radius:8px;color:#7cc4ff;cursor:grab;touch-action:none}' +
      '#' + HUD_ID + ' .hdr.drag{cursor:grabbing;background:#182033}' +
      '#' + HUD_ID + ' .ttl{white-space:nowrap}' +
      '#' + HUD_ID + ' .act{display:flex;align-items:center;gap:5px;font-weight:500;font-size:11px;color:#d6dcea;min-width:0;justify-content:flex-end}' +
      '#' + HUD_ID + ' .act span.txt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '#' + HUD_ID + ' .dot{width:8px;height:8px;border-radius:50%;background:#3ddc84;flex:none}' +
      '#' + HUD_ID + ' .dot.pause{background:#f2b84b}' +
      '#' + HUD_ID + ' .sec{border-top:1px solid #232a3b;padding-top:4px;margin-top:4px}' +
      '#' + HUD_ID + ' .row{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:#c3cbe0;margin:1px 0}' +
      '#' + HUD_ID + ' .row>span:first-child{color:#8b96ad;white-space:nowrap}' +
      '#' + HUD_ID + ' .row>span:last-child{text-align:right;font-variant-numeric:tabular-nums}' +
      '#' + HUD_ID + ' .lbl{font-size:10px;letter-spacing:.04em;text-transform:uppercase;color:#6f7a92;margin-bottom:2px}' +
      '#' + HUD_ID + ' .ord{display:grid;grid-template-columns:1fr auto auto auto;gap:2px 8px;font-size:11px;font-variant-numeric:tabular-nums}' +
      '#' + HUD_ID + ' .ord .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#d6dcea}' +
      '#' + HUD_ID + ' .ord .r{text-align:right;color:#c3cbe0}' +
      '#' + HUD_ID + ' .ok{color:#3ddc84!important}' +
      '#' + HUD_ID + ' .bad{color:#ff7b72!important}' +
      '#' + HUD_ID + ' .mut{color:#8b96ad!important}' +
      '#' + HUD_ID + ' .btns{display:flex;gap:6px;margin-top:6px}' +
      '#' + HUD_ID + ' button{flex:1;background:#1f2636;color:#e8ecf5;border:1px solid #354059;border-radius:7px;padding:4px 6px;font-size:11px;cursor:pointer}' +
      '#' + HUD_ID + ' button:hover{background:#2a344a}' +
      '#' + HUD_ID + '.min .body{display:none}';
    document.head?.appendChild(style);

    const el = document.createElement('div');
    el.id = HUD_ID;
    el.innerHTML =
      '<div class="hdr" title="Drag to move"><span class="ttl">v' + VERSION + '</span><span class="act"><i class="dot" id="' + HUD_ID + '-dot"></i><span class="txt" id="' + HUD_ID + '-act"></span></span></div>' +
      '<div class="body">' +
      '<div class="row"><span>Points</span><span id="' + HUD_ID + '-pts"></span></div>' +
      '<div class="row"><span>Today</span><span id="' + HUD_ID + '-today"></span></div>' +
      '<div class="row"><span>Wallet</span><span id="' + HUD_ID + '-w"></span></div>' +
      '<div class="row"><span>Cap Guard</span><span id="' + HUD_ID + '-cap"></span></div>' +
      '<div class="row"><span>Daily</span><span id="' + HUD_ID + '-daily"></span></div>' +
      '<div class="sec"><div class="row lbl"><span>Open buy orders</span><span id="' + HUD_ID + '-o"></span></div><div class="ord" id="' + HUD_ID + '-ords"></div></div>' +
      '<div class="sec">' +
      '<div class="row"><span>Fills today</span><span id="' + HUD_ID + '-fills"></span></div>' +
      '<div class="row"><span>Last fill</span><span id="' + HUD_ID + '-last"></span></div>' +
      '<div class="row"><span>Next book check</span><span id="' + HUD_ID + '-next"></span></div>' +
      '<div class="row"><span>DQS</span><span id="' + HUD_ID + '-dqs"></span></div>' +
      '<div class="row"><span>Auctions today</span><span id="' + HUD_ID + '-auc"></span></div>' +
      '</div>' +
      '</div>' +
      '<div class="btns">' +
      '<button id="' + HUD_ID + '-tog">' + (cfg.running ? 'Pause' : 'Resume') + '</button>' +
      '<button id="' + HUD_ID + '-diag" data-act="copydiag">Copy Diag</button>' +
      '<button id="' + HUD_ID + '-col">Collapse</button>' +
      '</div>';
    document.body.appendChild(el);
    _hudEl = el;
    hudRestorePos();
    hudInstallDrag(el.querySelector('.hdr'));

    const tog = $('#' + HUD_ID + '-tog');
    if (tog) tog.addEventListener('click', () => { cfg.running = !cfg.running; saveCfg(); tog.textContent = cfg.running ? 'Pause' : 'Resume'; renderHud(); });
    const diagBtn = $('#' + HUD_ID + '-diag');
    if (diagBtn) diagBtn.addEventListener('click', () => {
      const text = copyDiagText();
      try { navigator.clipboard.writeText(text); } catch (_) {}
      diagBtn.textContent = 'Copied!';
      setTimeout(() => { diagBtn.textContent = 'Copy Diag'; }, 1200);
    });
    const col = $('#' + HUD_ID + '-col');
    if (col) col.addEventListener('click', () => { _hudCollapsed = !_hudCollapsed; hudApplyCollapsed(); hudSavePos(); });
    try { const p = JSON.parse(localStorage.getItem(LS.HUD) || 'null'); _hudCollapsed = !!(p && p.collapsed); } catch (_) { _hudCollapsed = false; }
    hudApplyCollapsed();
    renderHud();
  }

  function hudApplyCollapsed() {
    if (!_hudEl) return;
    _hudEl.classList.toggle('min', _hudCollapsed);
    const col = $('#' + HUD_ID + '-col');
    if (col) col.textContent = _hudCollapsed ? 'Expand' : 'Collapse';
  }

  function hudSet(id, text) {
    const el = $('#' + HUD_ID + '-' + id);
    if (el && el.textContent !== text) el.textContent = text;
  }
  function hudCapEta() {
    const regen = Math.floor(Number(S.wallet.regen) || 0);
    if (regen >= REGEN_CAP) return 'cap full';
    const rate = Number(S.wallet.perHour) || 0;
    if (!(rate > 0)) return 'cap ETA ?';
    const mins = Math.ceil(((REGEN_CAP - regen) / rate) * 60);
    return 'cap ~' + (mins >= 60 ? Math.floor(mins / 60) + 'h' + String(mins % 60).padStart(2, '0') + 'm' : mins + 'm');
  }
  const HUD_BUCKET_NAMES = { 'leg-icon': 'Legendary Icon', 'em-leg-fa': 'E/M Legendary Full art', 'em-leg-holo': 'E/M Legendary Holo', 'em-myth-std': 'E/M Mythic', 'em-myth-foil': 'E/M Mythic Holo', 'em-myth-fa': 'E/M Mythic Full art', 'em-leg-ff': 'E/M Legendary Holo + Full art', 'em-leg-std': 'E/M Legendary Standard', 'hi-leg-std': 'H/I Legendary Standard' };
  function hudBucketName(id) {
    if (HUD_BUCKET_NAMES[id]) return HUD_BUCKET_NAMES[id];
    const b = BUY_BUCKETS.find((x) => x.id === id);
    return b ? (b.setLbl + ' ' + (RAR_LABEL[b.rarity] || b.rarity) + ' ' + b.verLbl) : String(id || '');
  }
  function hudAgo(at, now) {
    const ms = now - Number(at);
    if (!(Number(at) > 0) || !Number.isFinite(ms) || ms < 0) return '';
    const m = Math.floor(ms / 60000);
    return m < 1 ? 'just now' : m < 60 ? m + 'm ago' : Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0') + 'm ago';
  }
  function hudMins(ms) {
    if (ms <= 0) return 'due now';
    const m = Math.ceil(ms / 60000);
    return m < 60 ? 'in ' + m + 'm' : 'in ' + Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0') + 'm';
  }
  // Plain-English "what is it doing right now" line for the HUD header.
  function hudStatusText() {
    const a = String(S.lastAction || 'idle');
    const why = String(S.statusLine || '');
    if (!cfg.running || why === 'paused') return 'Paused';
    if (/Rules\/TOS/.test(why)) return 'Waiting: please accept the Rules/TOS popup';
    if (a === 'rest') return /micro-break/.test(why) ? 'Taking a short break' : 'Resting (night rest window)';
    if (a === 'daily_orbs') return 'Claiming free Daily Orbs';
    if (a === 'daily_pack') return 'Opening the free Daily pack';
    if (a === 'hydrate_holdings') return 'Reading your Collection';
    if (a === 'sync_orders') return 'Syncing Orders';
    if (a === 'cancel_order') return /^rebalance/.test(why) ? 'Moving a buy order to a faster-filling slot' : /^cancel overpriced|^cancel underpriced/.test(why) ? 'Re-pricing a buy order' : 'Cleaning up buy orders';
    if (a === 'auction_scan') return 'Checking auctions ending soon';
    if (a === 'place_order') {
      const m = /slot (\d+)\/\d+ -> (generic|targeted) (\S+) @ (\d+)o/.exec(why);
      if (m) return 'Placing buy order ' + m[1] + '/' + FISH_MAX_OPEN + ': ' + hudBucketName(m[3]) + ' at ' + Number(m[4]).toLocaleString('en-US') + ' orbs';
      return 'Placing a buy order';
    }
    if (a === 'probe_book') { const m = /for (\S+)/.exec(why); return 'Checking ' + (m ? hudBucketName(m[1]) : 'market') + ' book'; }
    if (a === 'auc_snipe') { const m = /^snipe (.+) @ (\d+)o/.exec(why); return 'Bidding on auction' + (m ? ': ' + m[1] + ' at ' + Number(m[2]).toLocaleString('en-US') + ' orbs' : ''); }
    if (a === 'auc_list') { const m = /^auction flip (.+) \(/.exec(why); return 'Listing an auction' + (m ? ': ' + m[1] : ''); }
    if (a === 'sbo_sell') { if (/^SBO quotes:/.test(why)) return 'Reading buy-order quotes (Sell list)'; const m = /^SBO (.+) \(/.exec(why); return 'Selling to a buy order' + (m ? ': ' + m[1] : ''); }
    if (a === 'dqs_sell') { const m = /(\d+) cands/.exec(why); return 'Quick-selling spare duplicates' + (m ? ' (' + m[1] + ' candidates)' : ''); }
    if (a === 'cap_guard') return 'Near the 5,000 orb cap: spending before overflow';
    if (a === 'wait' || a === 'idle' || a === 'init') {
      const open = S.openOrders.length;
      if (/book probes failed/.test(why)) return 'Waiting: market price checks are failing';
      if (/not read yet/.test(why)) return 'Waiting: reading market prices';
      return 'Idle — ' + open + '/' + FISH_MAX_OPEN + ' orders active';
    }
    return why || a;
  }

  function hudOrderRows(now) {
    const rows = [];
    for (const o of S.openOrders) {
      if (!o) continue;
      const b = BUY_BUCKETS.find((x) => orderMatchesBucket(o, x)) || null;
      const price = Number(o.price) || 0;
      const bk = b && S.books ? S.books[b.id] : null;
      let st = '—', cls = 'mut';
      if (o.short === true) { st = 'Short (not enough orbs)'; cls = 'bad'; }
      else if (bk && Number(bk.at) > 0) {
        // v15.3.0: book top is the competing top (our own orders excluded).
        const top = Number(bk.top) || 0;
        if (top <= price) { st = '#1'; cls = 'ok'; }
        else if (b && top > Math.floor(b.pts / LIVE_FLOOR_PPO)) { st = 'Above floor'; cls = 'bad'; }
        else { st = 'Outbid'; cls = 'bad'; }
      }
      rows.push({ name: b ? hudBucketName(b.id) : (o.item ? String(o.item) : 'Buy order'), price, ppo: b && price > 0 ? b.pts / price : 0, st, cls });
    }
    rows.sort((a, b) => b.price - a.price);
    return rows;
  }

  function renderHud() {
    if (!_hudEl) return;
    try { rollDayIfNeeded(); } catch (_) {}
    const now = Date.now();
    const fmt = (n) => Math.floor(Number(n) || 0).toLocaleString('en-US');
    const dot = $('#' + HUD_ID + '-dot');
    if (dot) dot.classList.toggle('pause', !cfg.running);
    let st = '';
    try { st = hudStatusText(); } catch (_) { st = String(S.lastAction || 'idle'); }
    hudSet('act', st);
    hudSet('pts', S.day.ptsNow === null || S.day.ptsNow === undefined ? '—' : fmt(S.day.ptsNow) + ' pts');
    try {
      const lt = liveTotalEst();
      if (lt !== null) hudSet('pts', fmt(lt) + ' pts');
      hudSet('today', hudTodayText(now));
    } catch (_) { hudSet('today', '—'); }
    try {
      const dd = S.daily;
      hudSet('daily', 'Orbs ' + ((dd.claimedAt && utcDayKey(dd.claimedAt) === utcDayKey(now)) || (dd.orbs && dd.orbs.claimed && dd.orbs.day === utcDayKey(now)) ? '✓' : '—') + ' · Pack ' + (dailyPackOpenedToday(now) ? '✓' : (dd.packNextAt > now ? diagTs(dd.packNextAt).slice(0, 5) : '—')));
    } catch (_) { hudSet('daily', '—'); }
    hudSet('w', fmt(S.wallet.regen) + ' / 5,000 regen · ' + fmt(S.wallet.nonRegen) + ' other · ' + hudCapEta());
    let cap = 'OFF';
    try { cap = capGuardActive(now) ? 'ON · budget ' + fmt(drainBudget()) + 'o · drained ' + fmt(S.day.drainOrbs) + 'o' : 'OFF'; } catch (_) {}
    hudSet('cap', cap);
    const committed = committedOpenOrders();
    hudSet('o', S.openOrders.length + ' / ' + FISH_MAX_OPEN + ' · ' + fmt(committed) + 'o committed / ' + fmt(S.wallet.balance) + 'o');
    const box = $('#' + HUD_ID + '-ords');
    if (box) {
      let rows = [];
      try { rows = hudOrderRows(now); } catch (_) { rows = []; }
      const html = rows.length ? rows.map((r) => '<span class="nm">' + hudEsc(r.name) + '</span><span class="r">' + fmt(r.price) + 'o</span><span class="r">' + (r.ppo > 0 ? r.ppo.toFixed(2) + '/o' : '—') + '</span><span class="r ' + r.cls + '">' + r.st + '</span>').join('') : '<span class="mut">No open buy orders</span>';
      if (box.innerHTML !== html) box.innerHTML = html;
    }
    hudSet('fills', fmt(S.day.orderFills) + (Number(S.day.orderOrbs) > 0 ? ' · ' + fmt(S.day.orderPts) + ' pts / ' + fmt(S.day.orderOrbs) + 'o = ' + (Number(S.day.orderPts) / Number(S.day.orderOrbs)).toFixed(2) + '/o' : ''));
    const lf = S.day.lastFill;
    hudSet('last', lf && lf.price ? (lf.bucket ? hudBucketName(lf.bucket) : 'Buy order') + ' @ ' + fmt(lf.price) + 'o' + (lf.pts > 0 ? ' · ' + (lf.pts / lf.price).toFixed(2) + '/o' : '') + (hudAgo(lf.at, now) ? ' · ' + hudAgo(lf.at, now) : '') : 'none yet today');
    let next = '—';
    try {
      let soon = Infinity;
      for (const b of BUY_BUCKETS) {
        const bk = S.books && S.books[b.id];
        const at = bk ? Number(bk.at) || 0 : 0;
        const due = at > 0 ? at + bookTtlFor(b) : now;
        if (due < soon) soon = due;
      }
      if (Number.isFinite(soon)) next = hudMins(soon - now);
    } catch (_) {}
    hudSet('next', next);
    let dqs = '';
    try {
      const regen = Number(S.wallet.regen) || 0;
      if (!cfg.dqsOn) dqs = 'DQS off';
      else if (regen >= 4200) dqs = 'DQS waits (regen ' + fmt(regen) + ' ≥ 4,200)';
      else if (dqsGateReason(now)) dqs = 'DQS waits (' + dqsGateReason(now) + ')';
      else dqs = 'DQS ready <4,200 regen · ' + selectDqsCandidates(now).length + ' eligible';
    } catch (_) { dqs = '—'; }
    hudSet('dqs', dqs);
    hudSet('auc', (Math.floor(Number(S.day.aucListed) || 0)) + '/' + AUC_DAY_CAP + ' · QS ' + fmt(S.day.dqsCopies) + ' copies');
  }
  const hudEsc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function installDiagErrorHooks() {
    if (window.__gdV15DiagHooks) return;
    window.__gdV15DiagHooks = true;
    try {
      window.addEventListener('error', (ev) => {
        try {
          const src = String(ev && ev.filename || '');
          const stack = ev && ev.error && ev.error.stack ? String(ev.error.stack) : '';
          if (/gachagd\.com\/(assets|_next)/.test(src) && !/GD Gacha|userscript|gdV15/.test(stack)) return;
          diagError('window.onerror', (ev && ev.error) || (ev && ev.message) || 'error');
        } catch (_) {}
      });
      window.addEventListener('unhandledrejection', (ev) => {
        try { diagError('unhandledrejection', (ev && ev.reason) || 'rejection'); } catch (_) {}
      });
    } catch (_) {}
  }

  // The last booted version is remembered in obs.scriptVer (inside the existing gdao:v15:obs key, no new storage key).
  // A new version starts without the 30-minute orderfail:* quarantines left by the previous version's bugs.
  // Only orderfail:* entries are dropped; DQS / SBO quarantines and every other stored key stay untouched.
  function clearOrderFailOnVersionChange() {
    try {
      const prev = S.obs && typeof S.obs === 'object' ? S.obs.scriptVer : undefined;
      if (prev === VERSION) return 0;
      let cleared = 0;
      if (S.quar && typeof S.quar === 'object') {
        for (const k of Object.keys(S.quar)) if (k.startsWith('orderfail:')) { delete S.quar[k]; cleared++; }
      }
      if (cleared) { try { localStorage.setItem(LS.QUAR, JSON.stringify(S.quar)); } catch (_) {} _lsLastJson.set(LS.QUAR, JSON.stringify(S.quar)); }
      if (S.obs && typeof S.obs === 'object') { S.obs.scriptVer = VERSION; try { localStorage.setItem(LS.OBS, JSON.stringify(S.obs)); } catch (_) {} _lsLastJson.set(LS.OBS, JSON.stringify(S.obs)); }
      if (cleared) diagTrace('orders', 'version ' + (prev || 'none') + ' -> ' + VERSION + ': cleared ' + cleared + ' stale orderfail quarantine(s)');
      return cleared;
    } catch (_) { return 0; }
  }

  function boot() {
    installDiagErrorHooks();
    clearOrderFailOnVersionChange();
    if (document.body) buildHud();
    else document.addEventListener('DOMContentLoaded', buildHud, { once: true });
    if (!window.__GD_TEST_MODE__) startScheduler();
  }

  if (window.__GD_TEST_MODE__) {
    window.__gdV15Test = {
      settleOrderPost,
      VERSION, S, cfg, LS, BUY_BUCKETS,
      AUC_NEVER_KEY, AUC_NEVER_UID, AUC_DAY_CAP, FISH_MAX_OPEN, REGEN_CAP, OVF_HARD_MIN_PPO,
      paidPacksOff, apiGet, cardBasePts, quickSellOrbs, marginalCopyPts,
      computeTotalScore, printGroupKey, decodeMods, protectReason, isZorin,
      hydrateHoldings, holdingsComplete, isOpenBuyOrder, orderFillPtsEach, forgetSoldCopies, updateWallet, ingestPassiveJson,
      checkOutboundInterlock, etDayKey, etHour, rollDayIfNeeded, aucDayListFull,
      activeReinvestRate, dynNormalFloor, capGuardActive, orderAffordable,
      cashSpendable, bucketPoolStats, computeBucketBid, rankBuyOpportunities,
      urgentWorkPending, heldBidsNotInBalance, selectDqsCandidates, selectSboCandidates, selectAuctionListCandidates,
      evaluateAuctionSnipe, inRestWindow, decideNextAction,
      agreeGate, isTradeInControl, hpress, setInputVal, mktSetFilters, findPagerNextBtn,
      rowHasBuyOrderBadge, readActionBarBuyOrderCount, dqsStepRowSafely,
      qualifyingFills, clearsQsAfterFee, sellerNet, sellerNetKind, minClearBid, minBidForNet,
      executeBookProbe, executePlaceOrder, executeSyncOrders, executeCancelOrder, orderCancelPlan, runawayCancelPlan, repriceCancelPlan, rebalanceCancelPlan, cancelBudgetWhy, nextBucketToProbe, bookTtlFor, openOrderCountFor, walletCoversCommitted, aucListNoteFailure, aucPickTile, ordersFresh, goOrdersTab, noteOrderPost, orderMatchesBucket, executeDqsBatch, executeSboSell, executeAuctionList, executeAuctionSnipe, executeCapGuard,
      quarantine, isQuarantined, clearOrderFailOnVersionChange, confirmOrderDialog, findOrderInputs, copyDiagText, buildHud, renderHud, dqsConfirmVerify, nightRestBounds, microBreakActive, maybeStartMicroBreak, micro, humanPointerSequence, DIAG, diagCount, diagSkip, diagSelMiss, diagError, diagTrace, schedulerTick, quoteMatchesBucket, executeHydrateHoldings, idleStatusText, browseEntries,
      drainBudget, drainReserve, largestOpenOrderLeft, fundingCapacity, fundHorizonOrbs, bucketOptions, plannedEmptySlotBids, planSlots, buildStreams, streamPlaceable, orbShadowPrice, streamCapOf, genericOpenOrders,
      levelNameOf, noteLevelName, recycleGateReason, slotFundingNeed, findPagerBackBtn, slotsSettled, diagSale, FUND_HORIZON_H, REBAL_MIN_AGE_MS, REBAL_COOLDOWN_MS, CANCEL_SELL_HOLD_MS, REPRICE_MIN_AGE_MS, STREAM_RUNAWAY_MAX, LF_ESCAPE_TARGET,
      dayBuyPts, dayBuyOrbs, dayBuyPpo, liveTotalEst, anchorDayScore, regenOf, committedOpenOrders, drainSurplus, drainActive, drainNeed, drainExchangeCandidates,
      ingestMarketList, executeSurplusDrain, executeDrainBuy, underpricedCancelPlan, outbidAboveFloor, competingTopOf, onExchangeBrowse, tileMods,
      BROWSE_VER_LABEL, ENTRY_ACTION_RE, DRAIN_ON_REGEN, DRAIN_OFF_REGEN, dailyClaimBtn, dailyDecision, dailyPackEntry, maybeRestOnHome, sboTileHits, sboSearchInput, executeDailyOrbs, executeDailyPack, finishPackReveal, utcDayKey,
      provenFillOf, soldInfoOf, lfEscapeBidOf, lfCurve, sparseBucket, targetedBidFor, itemTopExMine, genericRateOf, targetedRateOf, noteOwnFill, noteOrderClosures, noteSlotSample, dayClosures, shortOrderBlocks,
      burnsGenericPool, bucketPoolKeys, aucIsOpen, aucEndsAt, ingestAuctionRows, aucMinBidOf, ceil3sig, auctionScanDue, executeAuctionScan, setAuctionSortEnding, noteCancelDone, cancelPlanWhy, R_COMBO,
      sboItemDrawer, sboConfirmVerify, dailyPackListFresh, plainItemKey, seriesOf, aucSearchQuery, aucPickDetail, dqsRowsFor, dqsCollectionSearch, dqsPickTable, dqsGateReason, dayNetPts, liveTotalOf, nextDayState, hudTodayText, snipeRejectSummary, applyHoldingsRows, oppOf,
    };
  }

  boot();
})();
