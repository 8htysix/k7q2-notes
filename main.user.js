// ==UserScript==
// @name         GD Gacha - Auto Opener (Points + Signed)
// @namespace    http://tampermonkey.net/
// @version      16.4.0
// v16.4.0 (Dec 26 2026): slots 32 -> 48 (overflow above the 20 + 6 premium lane derived from the cap, em-leg-std only; harvest cap = overflow + (20 - hi-leg-std open) - core; detector + mid uptime at 32); E/M Legendary Standard tape cache persisted in gdao:v16:riq (<= 48 h quotes, 7-day sales, top 6 buys; <= 256 KB) and the untaped probe ranked by the Dec 20-24 owned-level 7-day flow prior, 1 probe per 5 min while a non-premium slot is free and regen >= 2,500 (10 min otherwise); Icon fill-dip grace (no collapse / 2 h cooldown for 15 min after an own fill when cash + its price >= 2,000); cheap-order coverage lambda from the live em-leg-std KPI (>= 100 slot-h, floor 0.05; 0.085 before); orders-read shape guard (25 / 50 / 100 rows or page / next / total fields freeze new placements until a second read agrees); Surplus Drain Icon view first at the pin when the best in-budget buy is < 1.00/o, quality budget for >= 1.15/o buys without the 600o pad (bal - held stays >= max(1,500, largest open order)), sub-1.00/o filler deferred below regen 4,950 while a >= 1.15/o listing is within budget + 15 min regen; count-0 targeted search misses log name hits / subtitles and hold 30 min -> 6 h -> 24 h (rarity mismatch 24 h); buy-order cancels hold DQS / SBO only when the replacement needs more cash than the wallet; Copy Diag short-order detail, line-1 binder, live max, grouped slot rows above 32, [v16.4] line. Hard locks unchanged.
// v16.3.0 (Dec 26 2026): post-Icon slot growth - while regen >= 4,400 the targeted Legendary Icon target goes one above the cash ladder and the Icons already open (up to 6) when cash >= 2,356o and coverage room >= 2,356o (every cash / short-order line unchanged); E/M Legendary Standards: candidates from a <= 48 h sale tape (no 30-min book needed; the fresh per-print top and sale tape are verified at placement, verifyPrintTop), at most 1 untaped print probe per 10 min (no seller <= P in 7 d on the fresh tape -> print held 6 h), levels David already owns strictly first (zero-copy levels only in the 4 core slots while generic Holo / Full Art still fill); slots 26 -> 32, slots 27-32 an overflow for E/M Legendary Standards only (premium slots the Icon target + generic Holo / Full Art caps still want stay reserved; harvest 8 -> 14, active extra 2 -> 6, V16F_STD_MAX 18; Copy Diag lists 36 slot rows, runaway cleanup above 32, uptime at 32 / 26 / 20); coverage counts orders <= 200o at expected 8 h spend (0.085 fills/h) under a hard cap raw committed <= cash + 22,000; buried cheap targeted Standards are no longer cancelled while a non-premium slot is free (cancel budget kept for Icons); every order rejection at >= 26 open is logged with its raw reply (server-limit detector, Copy Diag); Surplus Drain Buy-now purchases no longer count as buy-order fills in the closed-order ring (closures today, Icon fills 24 h, bucket fills, own-fill evidence). Hard locks unchanged.
// v16.2.3 (Dec 26 2026): nightly deep-dive bug fixes - per-card bid data no longer expires while cap guard is active (refresh_market_bids now runs ahead of cap_guard when due, still after snipes, rest and 429 backoff; live "No card bid data" at regen 4,399); generic buy-order cancels (reprice / duplicate / generic_off) match the live glued Orders card cell "Legendary Holo cardsEasy & Medium · New levels only" (the "cards" word-boundary check rejected every generic row: reprice cancel "order row not found" x18, backoff x5); Copy Diag "Icon fills 24 h" counts filled leg-icon orders from the closed-order ring (was always 0; dead list + never-called recorder deleted); the icon_sitter rotation cancel logs as "rotate Icon ..." instead of "cancel duplicate"; with an own generic fill, a competing bid below min-clear (it nets a seller no more than quick-sell) no longer counts as a competing top, so a 67o bid stops pulling the evidence-backed generic E/M Holo 495 / Full Art 540 down to 383 / 460 (the reprice those cancels were chasing). Slots, sizing and every hard lock unchanged.
// v16.2.2 (Dec 25 2026): hotfix - stale per-card bid data ("No card bid data" on open targeted orders while SBO/DQS is idle): when >= 1 targeted buy order is open and the passive /api/market/bids read is missing or >= 20 min old (+0-2 min jitter), a read-only refresh_market_bids step opens the Collection page (the live site loads /api/market/bids when the Collection page mounts; the Exchange Sell tab only loads /api/market/sellable), leaving and re-entering Collection when it is already open, and waits up to 6 s for the site's own bids read; a miss backs off 5 -> 10 -> 15 min, a fresh read resets it. Runs after order sync, before outbid cancels; never during rest, a 429 backoff or ahead of an imminent snipe / cap guard. No clicks besides nav links. Copy Diag Data line shows bids-refresh tries / ok / misses. All hard locks unchanged.
// v16.2.1 (Dec 25 2026): hotfix - DQS top-up loop: Collection search gets the card name trimmed (live q=COPYCAT+ found nothing), a top-up / arbitrage session carries backup candidates (up to 12, same trim score) so a not-found / locked / ambiguous / list-only card is replaced in the SAME session, picks stop at the orbs needed and never oversell past them, not-found cards are quarantined 6 h when other rows appeared and 30 min even when none did, ambiguous rows quarantined 6 h; targeted E/M Legendary Full Art / Holo retired (DEAD_TGT_MAX 2 -> 0: none planned or placed, open ones rotate out under the existing >= 3 h rotation rule). All hard locks unchanged.
// v16.2.0 (Dec 25 2026): slot redeploy + 26 slots (David 8:3x AM ET "go ahead and push") - targeted E/M Legendary Full Art / Holo (0 fills in ~119 slot-h) capped at 2 combined and planned last; excess open ones rotate out one cancel at a time under the shared cancel budget (>= 3 h old, unfilled, only when a better stream is slot-blocked); em-leg-std takes up to 2 more active-tape prints (4 -> 6) below the 16-print harvest pool; buy-order slots 20 -> 26 with slots 21-26 reserved for active-tape targeted Legendary Icons and the generic E/M Legendary Holo / Full Art streams; a server open-order-limit reply at >= 20 open learns the cap for 24 h (effectiveMaxOpen, in Copy Diag) and every slot count / all-slots-listed gate follows it; Browse book probe settles up to 8 s more on a late render; By card same-name search (Megalovania) reads the selected level from its card instead of waiting for an item read the site had cached. Pricing, ladders, coverage 22,000o, Icon 2-10, cap guard and all hard locks unchanged.
// v16.1.2 (Dec 24 2026): hotfix - a filled targeted buy order marks its exact print owned at once (in-memory holdings + persisted 24 h filled-print ledger), so the same print is never re-ordered before the next full Collection read (live: The Yangire 110500920 re-placed after its fill); targeted candidate pools and the targeted placer both refuse an owned or recently filled print.
// v16.1.1 (Dec 24 2026): hotfix - at regen >= 4,900 the drain lifts the 4,000o top-up band and lets >= 0.80/o buys use the wallet down to live bids + max(1,500, largest open order) so cap guard unpins regen (band kept below the pin); 3 competing-top-above-cap placement failures in a row hold that targeted bucket 15 min (orderfail:targeted:<bucket>); cap guard refreshes a stale Tier-1 book before a Tier-2 placement.
// v16.1.0 (Dec 24 2026): max points + max fill frequency (David 12:32 / 12:35 PM ET; 4:00 PM ET live test: quick-sell orbs land in the balance at once) on the v16.0.3 hotfix - Legendary Icons ranked by recent seller flow (captured sale tapes, 24 h + 72 h, sales <= 2,451o; unmeasured prints only while no measured print sells) with a sit penalty for unfilled slot-hours (6 h halves the rate); an unfilled Icon open >= 60 min is rotated to a >= 1.5x higher-flow Icon at <= its price + 100 (72 h concede, cancel budget); the Icon book probe opens unmeasured candidates first; 2-10 targeted Icons: Icon #3 opens at cash >= 4,000 and each further Icon needs 2,400o more of cash + duplicate quick-sell reserve (extras are never cancelled when the reserve shrinks, only not re-placed); open orders may run ahead of cash by 8 h regen + the duplicate reserve (<= 22,000o; 3,500o without direct sale credit; cfg.coverageOn = false restores the v16.0.1 wallet rule); DQS / SBO keep the wallet in the 4,000-4,200 band while an Icon-size order is open (top-up loss <= min(recycle cap, 0.85 pts/orb), never a last copy, no sale over 5,000, sessions trimmed to the copies that raise the most orbs per slot) and DQS funds a >= 0.88/o drain buy above the budget; drain single buy up to wallet - bids - max(1,500, largest open order + 600), below the pin never under committed - coverage, cheapest first on every view; generic E/M Legendary Holo 495o / Full Art 540o while no competing bid, 2 Holo streams; E/M Mythic Holo / Full Art generic stay retired; HUD order rows judge a card-specific order against that card's own competing top and show the card name (the 'Above floor' display bug); cfg.saleCreditDirect = false closes every sale-funded mode if the site ever moves sale proceeds to the refill queue; Copy Diag keeps book-vanish records and own auction-lot settle wallet reads.
// v16.0.3 (Dec 24 2026): hotfix - per-card DQS / SBO sell only to fund a buy-order slot the wallet cannot fund (no more pre-fund / regen >= 3,000 / pin-forecast deadlock; paused only while regen is pinned >= 4,900, all 20 slots listed or the wallet already funds them); Hard & Insane Legendary Standard targeted orders check that print's fresh competing top before placing; an opened-level name mismatch holds only that print; drain may overspend past committed orders from regen 4,400 (0, ramping to 800o below 4,900; non-regen + 800 at >= 4,900), never below live bids + the largest open order.
// v16.0.2 (Dec 24 2026): deep dive - targeted cancel matcher accepts the live glued "<name>Standard · <Rarity>" Orders label; targeted search waits for late results and a count-0 miss holds only that print; open orders re-read every 2 min; auction scan runs inside cap guard; script snipe bids recorded for the wins counter; targeted E/M Legendary Holo / Full Art re-enabled for every missing print incl. zero-copy levels; rounded cap-guard regen; cashSpendable formula in Copy Diag.
// v16.0.1 (Dec 23 2026): wallet-backed buy orders - a new order is placed only when the wallet covers all open orders + the new one (no regen horizon, open orders always counted), Icon target 4-6 enforced live.
// v16.0.0: mechanical upgrade (Dec 23 2026) on v15.3.2 - em-leg-std 154-165 per-print lane + one-time <154 migration (DD87), no bucket-top floor in targeted pricing (DD89), Legendary Icon priced by the v16 ladder 2,356 -> 2,401 -> 2,451 with 6 h sit-second / 72 h concede and no private daily cancel cap (DD165/DD7), 24h 11:00-13:29 ET auction seller ladder + miss release (DD99), SBO confirm-modal quote-drift guard (DD84), central pre/post forbidden-button check in hpress (DD72/DD106), one Daily Orbs claim rule that never holds the streak claim past reset + 4 h and never on a stale wallet + server-confirmed claims + persisted daily state + free Daily pack never blocked after 6 PM ET by a live auction bid (DD100/DD113/DD135), midnight ET rollover fixes (DD119), storage bounds (DD118), DQS sessions 30/day; every hard lock unchanged (Zorin, Paid Packs OFF, no Trade-in / bulk SBO / Rules / P2P clicks, 0 extra API calls, 4 auctions per ET day, generic leg-icon OFF, no daily buy-order cancel cap, SBO <= 0.85 pts/orb, sniper 15-60 s, 20 slots); release-gate fixes: targeted bids use the fee-aware min clear (hi-leg-std 154o, never a 151o bid the executor refuses), a fee-check refusal is recorded + quarantined 30 min, generic cut lanes (leg-icon) are never ranked or placed.
// v15.3.2: Check 1-6 Copy Diag bundle + David's confirmed changes (Dec 23 2026) - (1) generic Legendary Icon cut (David 2:25 PM ET): leg-icon is targeted-only, any open generic spec|legendary|icon|any order is cancelled without the rebalance limits (targeted icon orders never touched), bids >= 1,500o get no listFirst escape premium (targeted icons price at the competing top + 1) and an own fill no longer floors the bid above the competing top (no 2,301 -> 2,531 ratchet); (2) cancel path: polls for the Orders "Buy orders" list tab (re-opens Orders once), pages the list, matches targeted rows by level id / leading level name + version + rarity, per-order backoff 1 / 3 / 10 / 60 min and "slot redeployed" only after the cancel is confirmed; (3) sniper only in the final minute (> 15 s and <= 60 s left) with leftSec on every attempt, and the Copy Diag counter shows attempts, bids placed today and their orbs from one source; (4) targeted em-leg-std needs a fresh competing top on the print itself and is capped at 4 open; same-name search hits are told apart by level id (thumbnail key or the site's own item read) or that print alone is held 6 h; (5) the sniper never bids against its own top bid (server row myBid not outbid, or a just-placed bid the site has not shown yet); (6) a targeted row whose level name only shares our name's prefix ("X 2" / another known level) is never taken for ours, and "Trade-in" spellings, labels behind a leading icon glyph, and whitespace-only text with a banned aria-label are refused like "Trade in"; (7) SBO loss hard-capped at <= 0.85 pts/orb (DQS_DUPE_MAX_LOSS) in both the selector and the live re-check - live 15:52 ET v15.3.1 sold ARF (Legendary Standard) for 150o net at 1.18 pts/orb lost under the old max(0.45, reinvest - 0.25) = ~1.4 cap; (8) no daily buy-order cancel cap (David, Dec 23 2026 3:58 PM ET: the 24/day limit is gone) - the 15 min cooldown, 3 per rolling hour, 10 min DQS/SBO hold and 25 s cancel interlock stay.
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
// @noframes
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
  // v16 (DD62 S-1): never run inside an embedded iframe - only the top-level gachagd.com page may run a scheduler.
  try { if (window.top !== window.self) return; } catch (_) { return; }
  if (window.__gdOpenerRunning) return;
  window.__gdOpenerRunning = true;

  const VERSION = '16.4.0';
  const HUD_ID = 'gdao-v15-hud';
  const SOURCE_URL = 'https://raw.githubusercontent.com/8htysix/k7q2-notes/main/main.user.js';

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. HARD STANDING SAFETY INVARIANTS (NEVER WEAKEN)
  // ═══════════════════════════════════════════════════════════════════════════
  const AUC_NEVER_KEY = '134541844';
  const AUC_NEVER_UID = '7e7d0014-8b67-4013-bde9-75add2ea0727';
  const PAID_PACKS_OFF = true;
  const AUC_DAY_CAP = 4;
  const FISH_BASE_OPEN = 20;             // v16.2.0: non-premium streams never hold more than 20 slots (declared first: FISH_STD_OVERFLOW derives from it)
  const FISH_MAX_OPEN = 48;              // v16.4.0: 32 -> 48; slots 21-26 premium lane, slots 27-48 overflow for targeted E/M Legendary Standards only
  const FISH_PREMIUM_LANE = 6;           // v16.3.0: the 6 slots above FISH_BASE_OPEN stay the premium lane (Icons, generic E/M Legendary Holo / Full Art)
  const FISH_STD_OVERFLOW = FISH_MAX_OPEN - FISH_BASE_OPEN - FISH_PREMIUM_LANE;   // v16.4.0: derived from the cap (22 at 48); em-leg-std only (never hi-leg-std or any other stream)
  const OPEN_CAP_PROBE_AT = 32;          // v16.4.0: the previous cap - every POST /api/market/orders rejection at >= 32 open is logged (server-limit detector); mid uptime counter
  const OPEN_CAP_LEARN_TTL_MS = 24 * 3600000;   // v16.2.0: a server open-order limit learned at >= 20 open is kept 24 h
  const DEAD_TGT_IDS = Object.freeze(['em-leg-fa', 'em-leg-holo']);   // v16.2.0: targeted E/M Legendary FA / Holo - 0 fills in ~119 slot-h
  const DEAD_TGT_MAX = 0;                // v16.2.1: 2 -> 0 (David, Dec 25 2026 10:38 AM ET) - targeted E/M Leg FA / Holo retired: none planned or placed, open ones rotate out
  const DEAD_TGT_ROT_MIN_AGE_MS = 3 * 3600000;  // v16.2.0: an excess one is rotated out only after 3 h unfilled
  const PROBE_SETTLE_MS = 8000;          // v16.2.0: Browse book probe settle window after the first 6 s read
  // v15.3.1: live 12:58-12:59 ET on v15.3.0 two generic placements (leg-icon 2,531o, em-leg-fa 600o) got no POST reply within 5 s although the leg-icon order did land;
  // wait up to 12 s for the site's own POST /api/market/orders reply before calling a placement unverified (still re-reads Orders, never re-posts).
  const ORDER_POST_WAIT_MS = 12000;
  const TARGET_TOP_MAX_AGE_MS = 30 * 60000; // v15.3.1: a competing top for a targeted order counts only if captured within 30 min
  // v15.3.2: sniper close window = the final minute (David, Dec 23 2026): bid only with > 15 s and <= 60 s left.
  
  
  // v15.3.2: bids >= 1,500o (Legendary Icon) get no listFirst escape premium - they price at the competing top + 1 (David, Dec 23 2026).
  const LF_PREMIUM_NONE_FROM = 1500;
  // v15.3.2: cancel path - poll for the Orders list tab, page the list, per-order backoff (1 / 3 / 10 min, then 60 min).
  const CANCEL_TAB_WAIT_MS = 8000;
  const ORDERS_LIST_MAX_PAGES = 4;
  const CANCEL_BACKOFF_MS = [60000, 3 * 60000, 10 * 60000, 60 * 60000];
  const CANCEL_GLOBAL_PAUSE_MS = 60000;
  // v15.3.2: generic streams David cut (targeted orders of these buckets stay on); an open generic order on them is cancelled.
  const GENERIC_CUT_IDS = ['leg-icon'];
  // v16.1: E/M Mythic Holo (em-myth-foil) and Mythic Full Art (em-myth-fa) generic orders stay retired (David, Dec 19 2026: Mythic Holo
  // had zero fills; 7 unowned levels left). v16.0.x only kept them out through the wallet rule; v16.1's coverage would fund them.
  const V161_RETIRED_GENERIC = Object.freeze(['em-myth-foil', 'em-myth-fa']);
  const PRINT_HOLD_MS = 6 * 3600000;       // a print whose search hit cannot be told apart is held 6 h (that print only)
  // v15.3.0 value-based slot allocator: a stream is one generic bucket (cap 2 for em-leg-holo, else 1) or one targeted print (cap 1).
  // Open orders are cancelled for a better stream only under these cancel-thrash limits, and every cancel holds DQS/SBO for 10 min.
  const REBAL_MIN_AGE_MS = 45 * 60000;
  const REBAL_COOLDOWN_MS = 15 * 60000;
  const REBAL_MAX_PER_H = 3;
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
  // v16.0.0 (DD12): the drain budget, not the trigger, was the binding factor; on at 4,400 (night 4,350), off at <= 4,200.
  const DRAIN_ON_REGEN = 4400;
  const DRAIN_OFF_REGEN = 4200;
  const DRAIN_NIGHT_DELTA = 50;          // night on-level = 4,350
  const DRAIN_TARGET_REGEN = 4250;       // drainNeed / low-lane reserve floor (v15 value, decoupled from DRAIN_OFF_REGEN)
  // Tiered pts/orb floor by regen, linear between points; 1.25 below 4,400, 0.65 (OVF_HARD_MIN_PPO) at >= 4,850.
  const DRAIN_FLOOR_PTS = [[4400, 1.25], [4600, 1.00], [4750, 0.80], [4850, 0.65]];
  const DRAIN_HI_PPO = 0.80;             // >= 0.80/o lane (v16.0.2: still capped by the surplus over every open order) ...
  const DRAIN_KEEP_MIN = 1500;           // ... down to live bids + max(1,500, largest open order)
  const V161_VANISH_MIN = 3;            // v16.1 (Pass 8): an Orders read that loses >= 3 open orders with no script cancel is recorded
  const V161_FILL_PAD = 600;             // v16.1: drain floor and DQS top-up trigger = live bids + largest open order + 600
  const V161_BAND_LOW = 4000, V161_BAND_HIGH = 4200;   // v16.1: with an Icon-size order open DQS / SBO refill the wallet to 4,200 below 4,000
  const V161_BAND_ORDER_MIN = 1000;      // (800o under the 5,000 regen cap); an open order >= 1,000o (Icon) switches the band on; the drain keeps >= 4,000
  const DRAIN_UNPIN_REGEN = 4900;        // at regen >= 4,900 sub-0.80 buys get budget >= min(hi budget, non-regen + 800)
  const DRAIN_UNPIN_EXTRA = 800;         // must exceed the 325-375o std price (300 was too small in the DD12 sim)
  const DRAIN_LOW_MAX_PRICE = 1000;      // sub-0.80 buys capped at 1,000o each (blocks the 07:37 ET 6,000o @0.676 Icon dump)
  const DRAIN_ICON_DEAD_LAM = 0.8;       // unowned Legendary Icon: drain only if order-lane lam <= 0.8/day, by card key, no open order on it
  const DRAIN_ICON_LAM_WINDOW_D = 7;     // /market/bids 'sales' is the site's 7-day window
  const FUND_HORIZON_HIGH_H = 4;         // open orders may commit wallet + 4 h of regen while regen >= 4,200 (FUND_HORIZON_H 2 otherwise)
  const FUND_HIGH_AT_REGEN = 4200;
  const HOLO_STREAM_CAP = 2;             // v16.1 (Pass 7): at most 2 generic em-leg-holo streams - a 3rd at 575 added no fills
  // Legendary / Icon / Extreme sorted Cheapest (site Sort option value "low", label "Cheapest") puts the 3,288-3,499o wall on page 1.
  const DRAIN_ICON_VIEW = { rarity: 'legendary', verLbl: 'Icon', setLbl: 'Extreme', sort: 'low' };
  // v16.1 arbitrage: a >= 0.88/o listing (<= 4,000o) above the drain budget lets DQS sell duplicates (loss <= min(recycle cap, listing pts/orb - 0.25)) to buy it.
  const V161_ARB_MIN_PPO = 0.88, V161_ARB_MAX_PRICE = 4000, V161_ARB_TTL_MS = 15 * 60000, V161_ARB_MARGIN = 0.25;
  const BROWSE_SORT_LOW = 'low';
  // v16.4.0 Surplus Drain: D1 Icon view first at the pin, D2 quality-first budget, D3 filler deferral (zero extra requests).
  const V164_DRAIN_Q_PPO = 1.15;               // D2 / D3: a >= 1.15/o buy may use the wallet down to live bids + max(1,500, largest open order)
  const V164_DRAIN_ICON_FIRST_PPO = 1.00;      // D1: best in-budget buy below 1.00/o at regen >= DRAIN_UNPIN_REGEN -> scan the Icon view first
  const V164_DRAIN_ICON_VIEW_MS = 10 * 60000;  // D1: ... when the Icon view was not scanned in the last 10 min
  const V164_DRAIN_FILLER_PPO = 1.00;          // D3: filler = a buy below 1.00/o ...
  const V164_DRAIN_FILLER_REGEN = 4950;        // D3: ... deferred below regen 4,950 ...
  const V164_DRAIN_WAIT_MS = 15 * 60000;       // D3: ... while a >= 1.15/o listing is within its budget + 15 min of regen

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
  const DQS_DAY_SESS_CAP = 30;
  const SBO_DAY_CAP = 60;
  const BANNED_CONTROL_RE = /^(Trade[\s-]?in\b|Sell duplicates\b|Sell all\b|Sell\s+[\d,]+\s+to\s+buy\s+orders?\b)|Trade[\s-]?in (duplicates|custom)/i;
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

  // v16.0.0 (DD67): exact marginal points - copy k of a print scores cardBasePts / sqrt(k), unrounded; the server rounds only
  // the collection total (6/6 archived collections exact). Math.round per copy is for display only (marginalPtsShown).
  function marginalCopyPts(card, copyIndex) {
    const k = Math.max(1, Math.floor(Number(copyIndex) || 1));
    return cardBasePts(card) / Math.sqrt(k);
  }
  function marginalPtsShown(card, copyIndex) { return Math.round(marginalCopyPts(card, copyIndex)); }
  // Raw points of n consecutive copies fromCopy .. fromCopy + n - 1 of one print.
  function marginalRunPts(card, fromCopy, n) {
    const a = Math.max(1, Math.floor(Number(fromCopy) || 1));
    const m = Math.max(0, Math.floor(Number(n) || 0));
    if (!m) return 0;
    const base = cardBasePts(card);
    let t = 0;
    for (let i = 0; i < m; i++) t += base / Math.sqrt(a + i);
    return t;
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
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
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
  // v16.0.0 (DD27 F6): a failed localStorage write is never silent. Quota errors (QuotaExceededError / NS_ERROR_DOM_QUOTA_REACHED)
  // and any other setItem failure are counted per key, reported through diagError (at most once per key per 60 s) and shown on
  // the Copy Diag 'LS:' line. A failed write leaves _lsLastJson unset, so the next write of that key retries it.
  const LS_FAIL_DIAG_MS = 60000;
  const _lsFail = { quota: 0, other: 0, byKey: {}, last: null, diagAt: {} };
  function lsIsQuotaErr(e) {
    const n = String((e && e.name) || '');
    const c = Number(e && e.code);
    return n === 'QuotaExceededError' || n === 'NS_ERROR_DOM_QUOTA_REACHED' || c === 22 || c === 1014 || /quota/i.test(String((e && e.message) || ''));
  }
  function lsNoteFail(key, e, bytes) {
    try {
      const quota = lsIsQuotaErr(e);
      const now = Date.now();
      const k = String(key);
      if (quota) _lsFail.quota++; else _lsFail.other++;
      _lsFail.byKey[k] = (_lsFail.byKey[k] || 0) + 1;
      _lsFail.last = { at: now, key: k, quota, bytes: Number(bytes) || 0, msg: String((e && (e.name || e.message)) || e).slice(0, 120) };
      if (now - (_lsFail.diagAt[k] || 0) >= LS_FAIL_DIAG_MS) {
        _lsFail.diagAt[k] = now;
        const err = new Error((quota ? 'localStorage QUOTA FULL' : 'localStorage write failed') + ' on ' + k + ' (' + Math.round((Number(bytes) || 0) / 1024) + ' KB): ' + _lsFail.last.msg + ' [fails: quota ' + _lsFail.quota + ', other ' + _lsFail.other + ']');
        try { diagError(quota ? 'ls-quota' : 'ls-write', err); } catch (_) {}
        try { console.warn('[GD] ' + err.message); } catch (_) {}
      }
    } catch (_) {}
  }
  function lsSetNow(key, json) {
    try {
      localStorage.setItem(key, json);
      _lsLastJson.set(key, json);
      return true;
    } catch (e) {
      lsNoteFail(key, e, (String(key).length + String(json).length) * 2);
      return false;
    }
  }
  function lsFlush(key) {
    const keys = key === undefined ? Array.from(_lsPending.keys()) : [key];
    for (const k of keys) {
      const p = _lsPending.get(k);
      if (!p) continue;
      _lsPending.delete(k);
      clearTimeout(p.timer);
      if (_lsLastJson.get(k) !== p.json) lsSetNow(k, p.json);
      _lsLastWrite.set(k, Date.now());
    }
  }
  // v16 (DD62 S-2/S-5, carried in DD27 F6 by DD83): safety state (day counters, cancel log / sell hold) is written synchronously,
  // bypassing the 5 s debounce, and cancels any older pending debounced copy of the same key so it can never overwrite the fresh
  // write. Failures go through DD27 lsSetNow / lsNoteFail (quota telemetry). A passive (non-leader) tab never writes safety state.
  function lsWriteNow(key, val) {
    if (!GDH().canWrite(key)) return false;
    let json;
    try { json = JSON.stringify(val); } catch (e) { lsNoteFail(key, e, 0); return false; }
    if (typeof json !== 'string') return false;
    const pend = _lsPending.get(key);
    if (pend) { clearTimeout(pend.timer); _lsPending.delete(key); }
    const ok = _lsLastJson.get(key) === json ? true : lsSetNow(key, json);
    _lsLastWrite.set(key, Date.now());
    if (ok) GDH().noteFlush();
    return ok;
  }
  function lsWrite(key, val) {
    if (!GDH().canWrite(key)) return false;   // v16 (DD62 S-5): passive-tab write gate
    let json;
    try { json = JSON.stringify(val); } catch (e) { lsNoteFail(key, e, 0); return false; }
    if (typeof json !== 'string') return false;
    const now = Date.now();
    const last = _lsLastWrite.get(key) || 0;
    const pend = _lsPending.get(key);
    if (pend) { pend.json = json; return true; }
    if (window.__GD_TEST_MODE__ || now - last >= LS_DEBOUNCE_MS) {
      _lsLastWrite.set(key, now);
      return _lsLastJson.get(key) === json ? true : lsSetNow(key, json);
    }
    const entry = { json, timer: 0 };
    entry.timer = setTimeout(() => lsFlush(key), LS_DEBOUNCE_MS - (now - last));
    _lsPending.set(key, entry);
    return true;
  }
  // v16.0.0 (DD27 F4): openLog minutes accrued since the last 5-min books save are persisted when the tab hides or unloads.
  function lsPersistOnHide() {
    try { openLogPersistIfDirty(Date.now()); } catch (_) {}
    try { riqSave(Date.now(), true); } catch (_) {}   // v16.4.0 (U1): tape cache
    lsFlush();
  }
  try {
    window.addEventListener('pagehide', () => lsPersistOnHide());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') lsPersistOnHide(); });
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
    coverageOn: true,         // v16.1: open orders may total wallet + 8 h regen + the duplicate quick-sell reserve (<= 22,000 ahead; 3,500 without saleCreditDirect; false = v16.0.1 wallet rule)
    saleCreditDirect: true,   // v16.1: quick-sell / sell-to-buy-order proceeds land in the balance at once (David's live test, Dec 24 4:00 PM ET); false closes every sale-funded mode
    topupBandOn: true,        // v16.1: with an Icon-size order open DQS / SBO keep the wallet at 4,000-4,200 and the drain spends only above 4,000
  };

/*__GDH_CORE__*/
function gdStateHardening(env) {
  'use strict';
  const W = env.win;
  const store = () => W.localStorage;
  const nowMs = () => Date.now();
  const K = { CAPS: 'gdao:v16:caps', LEAD: 'gdao:v16:leader', LOCK: 'gdao-scheduler' };
  const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const C = env.consts;                    // { AUC_DAY_CAP, SBO_DAY_CAP, DQS_DAY_SESS_CAP, DQS_DAY_COPY_CAP, CANCEL_SELL_HOLD_MS, LS }
  const T = Object.assign({ idbMs: 3000, holdingsMs: 15000, execMs: 180000, lockStaleMs: 185000, zombieMs: 10 * 60000,
    leaseMs: 15000, beatMs: 5000, carryMaxAgeMs: 6 * 3600000, holdMaxMs: C.CANCEL_SELL_HOLD_MS, quarMaxMs: 7 * 86400000,
    futureSlackMs: 60000, counterMax: 1e9, fillSeenMax: 300 }, env.timing || {});
  const MONO = ['driftCopies', 'aucNightTries', 'aucNightWins', 'aucListed', 'sboCopies', 'dqsSessions', 'dqsCopies', 'sboOrbs', 'sboLoss', 'dqsOrbs', 'dqsLoss',
    'orderFills', 'orderOrbs', 'orderPts', 'drainBuys', 'drainOrbs', 'drainPts', 'capHits', 'dailyOrbs', 'dailyPacks'];
  const H = {
    tabId: Math.random().toString(36).slice(2, 10) + '-' + (nowMs() % 1e6).toString(36),
    role: 'unknown', via: '', frame: false, repairs: 0, repairFields: {}, wdTrips: 0, wdLast: '', deadline: {},
    rollbacks: 0, reserves: 0, reanchors: 0, merges: 0, siteAuc: null, siteAucAt: 0, lastFlushAt: 0,
    lockSince: 0, lockSeenAt: 0, zombieUntil: 0, liveStep: null, beat: 0, pending: [], staleSkips: 0,
  };
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const num0 = (v) => { const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v; return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null; };
  const cnt0 = (v) => { const n = num0(v); return n === null ? null : Math.min(n, T.counterMax); };   // counters only (timestamps are ms, never clamped here)
  const addDays = (dk, n) => new Date(Date.parse(dk + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10);
  function repaired(field, n) { H.repairs += n || 1; H.repairFields[field] = (H.repairFields[field] || 0) + (n || 1); }
  function rawRead(key) { try { const s = store().getItem(key); if (!s) return null; const v = JSON.parse(s); return isObj(v) ? v : null; } catch (_) { return null; } }
  function rawWrite(key, val) { try { store().setItem(key, JSON.stringify(val)); H.lastFlushAt = nowMs(); return true; } catch (_) { return false; } }

  // ---------- S-4 day schema sanitizer ----------
  function sanitizeDay(raw, dk, now) {
    const t = Number.isFinite(now) ? now : nowMs();
    if (!isObj(raw) || !DAY_RE.test(String(raw.k || ''))) { if (raw !== null && raw !== undefined) repaired('day:shape'); return null; }
    const d = env.freshDayState(raw.k);
    for (const [f, def] of Object.entries(d)) {
      if (typeof def === 'number') {
        const v = /At$|Ms$/.test(f) ? num0(raw[f]) : cnt0(raw[f]);
        if (v === null) { if (raw[f] !== undefined || MONO.includes(f)) repaired(f); d[f] = 0; } else { if (v !== raw[f]) repaired(f); d[f] = v; }
      }
    }
    for (const f of ['ptsStart', 'ptsNow']) { const v = num0(raw[f]); if (raw[f] !== null && raw[f] !== undefined && v === null) repaired(f); d[f] = v; }
    d.ptsStartVerified = raw.ptsStartVerified === true;
    if (raw.ptsStartVerified !== undefined && typeof raw.ptsStartVerified !== 'boolean') repaired('ptsStartVerified');
    d.ptsStartSrc = ['read', 'carry', 'none'].includes(raw.ptsStartSrc) ? raw.ptsStartSrc : (d.ptsStartVerified ? 'read' : (d.ptsStart === null ? 'none' : 'carry'));
    if (d.ptsStartAt > t + T.futureSlackMs) { d.ptsStartAt = t; repaired('ptsStartAt'); }
    d.savedAt = num0(raw.savedAt) || 0;
    if (d.savedAt > t + T.futureSlackMs) { d.savedAt = t; repaired('savedAt'); }
    d.cancels = {};
    if (isObj(raw.cancels)) { for (const [k, v] of Object.entries(raw.cancels)) { const n = num0(v); if (n !== null && k !== '__proto__') d.cancels[k] = n; else repaired('cancels'); } }
    else if (raw.cancels !== undefined) repaired('cancels');
    const c0 = env.freshDayState(raw.k).closures;
    if (isObj(raw.closures)) { for (const f of Object.keys(c0)) { if (f === 'lifeH') d.closures.lifeH = Array.isArray(raw.closures.lifeH) ? raw.closures.lifeH.filter((x) => num0(x) !== null).slice(-200) : []; else d.closures[f] = num0(raw.closures[f]) || 0; } }
    else { d.closures = c0; if (raw.closures !== undefined) repaired('closures'); }
    d.fillSeen = {};
    if (isObj(raw.fillSeen)) { const ents = Object.entries(raw.fillSeen).filter(([k, v]) => k !== '__proto__' && num0(v) !== null).slice(-T.fillSeenMax); for (const [k, v] of ents) d.fillSeen[k] = Math.floor(num0(v)); }
    else if (raw.fillSeen !== undefined) repaired('fillSeen');
    // DD119 F1: v16 per-day maps / objects survive a reload (the number loop already covers the numeric v16 fields)
    const numMap = (v, f) => { const o = {}; if (isObj(v)) { for (const [k, x] of Object.entries(v).slice(-500)) { const n = cnt0(x); if (k !== '__proto__' && n !== null) o[k] = n; else repaired(f); } } else if (v !== undefined) repaired(f); return o; };
    d.driftByItem = numMap(raw.driftByItem, 'driftByItem');
    d.sboByItem = numMap(raw.sboByItem, 'sboByItem');
    d.fillCopies = Object.assign({ c1: 0, c2: 0, c3: 0 }, numMap(raw.fillCopies, 'fillCopies'));
    d.lastFill = isObj(raw.lastFill) && num0(raw.lastFill.at) !== null && raw.lastFill.at <= t + T.futureSlackMs ? raw.lastFill : null;
    d.fillPtsRepaired = raw.fillPtsRepaired === true;
    d.aucIds = Array.isArray(raw.aucIds) ? raw.aucIds.map(String).slice(-20) : [];
    return d;
  }

  // ---------- cap ledger: synchronous, cross-tab, per-ET-day monotonic safety counters ----------
  function ledgerRead(dk) {
    const raw = rawRead(K.CAPS); const days = {};
    if (raw && isObj(raw.days)) {
      const lo = dk ? addDays(dk, -3) : '0000', hi = dk ? addDays(dk, 2) : '9999';
      for (const [k, v] of Object.entries(raw.days)) {
        if (!DAY_RE.test(k) || !isObj(v) || k < lo || k > hi) continue;
        days[k] = { auc: num0(v.auc) || 0, sbo: num0(v.sbo) || 0, dqsS: num0(v.dqsS) || 0, dqsC: num0(v.dqsC) || 0, obsAuc: num0(v.obsAuc) || 0, aucIds: Array.isArray(v.aucIds) ? v.aucIds.map(String).slice(-20) : [] };
      }
    }
    return days;
  }
  function ledgerOf(dk) { return ledgerRead(dk)[dk] || { auc: 0, sbo: 0, dqsS: 0, dqsC: 0, obsAuc: 0, aucIds: [] }; }
  function ledgerMutate(dk, fn) {
    const days = ledgerRead(dk);
    const e = days[dk] || (days[dk] = { auc: 0, sbo: 0, dqsS: 0, dqsC: 0, obsAuc: 0, aucIds: [] });
    fn(e);
    for (const f of ['auc', 'sbo', 'dqsS', 'dqsC', 'obsAuc']) e[f] = Math.max(0, Math.min(T.counterMax, Number(e[f]) || 0));
    rawWrite(K.CAPS, { v: 1, days, at: nowMs() });
    return e;
  }
  // Absorb a (sanitized) day's safety counters into the ledger: max() only, never lowers.
  function ledgerAbsorb(d) {
    if (!d || !DAY_RE.test(String(d.k || ''))) return;
    const cur = ledgerOf(d.k);
    const localAuc = num0(d.aucListed) || 0;   // DD83: read once (AUC-1)
    if (cur.auc >= localAuc && cur.sbo >= d.sboCopies && cur.dqsS >= d.dqsSessions && cur.dqsC >= d.dqsCopies) return;
    ledgerMutate(d.k, (e) => { e.auc = Math.max(e.auc, d.aucListed); e.sbo = Math.max(e.sbo, d.sboCopies); e.dqsS = Math.max(e.dqsS, d.dqsSessions); e.dqsC = Math.max(e.dqsC, d.dqsCopies); });
  }
  // Raise a day's safety counters to the ledger (and to the same-day copy another tab stored).
  function mergeSafety(d) {
    if (!d || !d.k) return d;
    const e = ledgerOf(d.k);
    const before = d.aucListed + d.sboCopies + d.dqsSessions + d.dqsCopies;
    // DD83: aucListed is never raised here (AUC-1: +1-only counter); aucCount() / aucDayListFull read max(local, ledger, site).
    d.sboCopies = Math.max(num0(d.sboCopies) || 0, e.sbo);
    d.dqsSessions = Math.max(num0(d.dqsSessions) || 0, e.dqsS);
    d.dqsCopies = Math.max(num0(d.dqsCopies) || 0, e.dqsC);
    if (d.aucListed + d.sboCopies + d.dqsSessions + d.dqsCopies !== before) H.merges++;
    return d;
  }
  function mergeFromOther(d, o) {
    if (!d || !isObj(o) || o.k !== d.k) return false;
    let ch = false;
    for (const f of MONO) { const v = num0(o[f]); if (v !== null && v > (Number(d[f]) || 0)) { d[f] = v; ch = true; } }
    if (isObj(o.fillSeen)) { if (!isObj(d.fillSeen)) d.fillSeen = {}; for (const [id, v] of Object.entries(o.fillSeen)) { const n = num0(v); if (n !== null && id !== '__proto__' && !(Number(d.fillSeen[id]) >= n)) { d.fillSeen[id] = Math.floor(n); ch = true; } } }
    if (ch) H.merges++;
    return ch;
  }

  // ---------- boot load / ET roll (S-4, S-6, S-7, clock skew) ----------
  function loadDay(now) {
    const t = Number.isFinite(now) ? now : nowMs();
    const dk = env.etDayKey(t);
    const raw = rawRead(C.LS.DAY);
    const d = sanitizeDay(raw, dk, t);
    if (d) ledgerAbsorb(d);
    if (d && d.k === dk) { mergeSafety(d); return d; }
    return nextDayState(d, dk, t);
  }
  function nextDayState(prev, dk, now) {
    const t = Number.isFinite(now) ? now : nowMs();
    const p = prev ? sanitizeDay(prev, dk, t) : null;
    if (p) ledgerAbsorb(p);
    const next = env.freshDayState(dk);
    next.ptsStartSrc = 'none'; next.savedAt = 0; next.aucIds = [];
    const yesterday = addDays(dk, -1);
    const age = p && p.savedAt > 0 ? t - p.savedAt : 0;
    const fresh = !!p && p.k === yesterday && age <= T.carryMaxAgeMs;
    if (fresh) {
      const carry = env.liveTotalOf(p);
      if (carry !== null && carry > 0) { next.ptsStart = carry; next.ptsNow = carry; next.ptsStartVerified = false; next.ptsStartSrc = 'carry'; next.ptsStartAt = t; }
      if (isObj(p.fillSeen)) { const ents = Object.entries(p.fillSeen).slice(-T.fillSeenMax); for (const [k, v] of ents) next.fillSeen[k] = v; }  // S-6 midnight fill carry
    } else if (p && p.k !== dk) H.staleSkips++;
    return mergeSafety(next);
  }
  // S-7: a carried / missing start is re-anchored once on the first complete Collection read of the day.
  function anchorStart(d, score, buyPts, sellLoss, now) {
    const start = Number(d.ptsStart);
    const bad = d.ptsStart === null || d.ptsStart === undefined || !Number.isFinite(start) || d.ptsStartVerified !== true || d.ptsStartSrc === 'carry' || start < score * 0.5;
    if (!bad) return false;
    d.ptsStart = Math.round(score - ((Number(buyPts) || 0) - (Number(sellLoss) || 0)));
    d.ptsStartVerified = true; d.ptsStartSrc = 'read'; d.ptsStartAt = Number.isFinite(now) ? now : nowMs();
    H.reanchors++;
    return true;
  }
  function stampForWrite(d) { if (d) { d.savedAt = nowMs(); mergeSafety(d); const o = rawRead(C.LS.DAY); if (o && o.k === d.k) mergeFromOther(d, sanitizeDay(o, d.k, nowMs()) || {}); } return d; }

  // ---------- S-8..S-10 LOW boot clamps ----------
  function sanitizeObs(o, now) {
    const t = Number.isFinite(now) ? now : nowMs();
    const ob = isObj(o) ? o : {};
    const arr = (f, max, keep) => { const v = ob[f]; if (v !== undefined && !Array.isArray(v)) repaired('obs.' + f); ob[f] = (Array.isArray(v) ? v : []).filter(keep || (() => true)).slice(-max); };
    arr('cancelLog', 100, (e) => isObj(e) && Number.isFinite(Number(e.at)) && Number(e.at) > 0 && Number(e.at) <= t + T.futureSlackMs);
    arr('cancelIds', 300, (x) => typeof x === 'string' || typeof x === 'number');
    arr('closedSeen', 300); arr('closureRing', 300); arr('buyNowIds', 300, (x) => typeof x === 'string' || typeof x === 'number'); arr('vanish', 20, isObj); arr('aucSettle', 20, isObj); arr('fills24h', 500, (x) => x !== null && x !== undefined);
    const hold = Number(ob.sellHoldUntil);
    if (!Number.isFinite(hold) || hold < 0) { if (ob.sellHoldUntil !== undefined && ob.sellHoldUntil !== 0) repaired('obs.sellHoldUntil'); ob.sellHoldUntil = 0; }
    else if (hold > t + T.holdMaxMs) { ob.sellHoldUntil = t + T.holdMaxMs; repaired('obs.sellHoldUntil'); }
    for (const f of ['bookChecks', 'bookOk', 'outbids', 'dqsOk', 'dqsAbort', 'slotSamples', 'slot4Samples', 'lastFillAt', 'lastOrderSyncAt', 'lastSlotAt']) {
      if (ob[f] === undefined) continue; const v = num0(ob[f]); if (v === null) { ob[f] = 0; repaired('obs.' + f); } else if (/At$/.test(f) && v > t + T.futureSlackMs) { ob[f] = t; repaired('obs.' + f); } else ob[f] = v;
    }
    if (ob.abortReasons !== undefined && !isObj(ob.abortReasons)) { ob.abortReasons = {}; repaired('obs.abortReasons'); }
    return ob;
  }
  function sanitizeQuar(q, now) {
    const t = Number.isFinite(now) ? now : nowMs(); const out = {};
    if (!isObj(q)) return out;
    for (const [k, v] of Object.entries(q)) { if (k === '__proto__') continue; const n = Number(v); if (!Number.isFinite(n) || n <= t) { if (!Number.isFinite(n)) repaired('quar'); continue; } out[k] = Math.min(n, t + T.quarMaxMs); if (n > t + T.quarMaxMs) repaired('quar'); }
    return out;
  }
  function sanitizeBooks(b, now) {
    const t = Number.isFinite(now) ? now : nowMs(); const out = {};
    if (!isObj(b)) return out;
    for (const [k, v] of Object.entries(b)) {
      if (k === '__proto__' || !isObj(v)) { repaired('books'); continue; }
      if (v.at !== undefined && !(Number(v.at) <= t + T.futureSlackMs)) { v.at = 0; repaired('books.at'); }
      if (v.ownFills !== undefined) { const ok = Array.isArray(v.ownFills) ? v.ownFills.filter((f) => isObj(f) && Number(f.at) > 0 && Number(f.at) <= t + T.futureSlackMs) : []; if (!Array.isArray(v.ownFills) || ok.length !== v.ownFills.length) repaired('books.ownFills'); v.ownFills = ok; }
      out[k] = v;
    }
    return out;
  }
  function sanitizeCfg(defaults, stored) {
    const cfg = {};
    for (const [k, def] of Object.entries(defaults)) {
      const v = isObj(stored) && Object.prototype.hasOwnProperty.call(stored, k) ? stored[k] : undefined;
      if (v === undefined) { cfg[k] = isObj(def) ? Object.assign({}, def) : def; continue; }
      const okType = def === null || typeof v === typeof def && (typeof v !== 'number' || Number.isFinite(v) && v >= 0) && (Array.isArray(def) === Array.isArray(v));
      if (!okType) { repaired('cfg.' + k); cfg[k] = isObj(def) ? Object.assign({}, def) : def; continue; }
      if (isObj(def)) { const o = {}; for (const [ik, iv] of Object.entries(v)) if (ik !== '__proto__' && typeof iv === 'number' && Number.isFinite(iv) && iv >= 0 && iv < 1e6) o[ik] = iv; else repaired('cfg.' + k); cfg[k] = o; }
      else cfg[k] = v;
    }
    // HUD-set keys that have no default (e.g. idleHomeOn) survive when they are plain primitives.
    if (isObj(stored)) for (const [k, v] of Object.entries(stored)) {
      if (k in cfg || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (typeof v === 'boolean' || typeof v === 'string' && v.length < 200 || typeof v === 'number' && Number.isFinite(v)) cfg[k] = v;
    }
    return cfg;
  }

  // ---------- S-2 / S-5 reserve -> commit / rollback ----------
  // reserve() raises the day counter AND the ledger synchronously before the confirm press; rollback() only on a verified
  // failure (press never landed, interlock refused our own POST, or the site answered with an error). A crash keeps the count.
  function reserve(kind, opt) {
    const S = env.getS(); const d = S.day; const o = opt || {};
    const tok = { id: H.tabId + ':' + (++H.reserves), kind, k: d.k, at: nowMs(), state: 'reserved', n: 0, c: 0 };
    if (kind === 'auc') { tok.n = 1; }   // DD83: executeAuctionList does S.day.aucListed = (S.day.aucListed || 0) + 1 just before reserve('auc')
    else if (kind === 'sbo') { tok.n = Math.max(1, Math.floor(o.copies || 1)); d.sboCopies = (num0(d.sboCopies) || 0) + tok.n; }
    else if (kind === 'dqs') { tok.n = 1; tok.c = Math.max(0, Math.floor(o.copies || 0)); d.dqsSessions = (num0(d.dqsSessions) || 0) + 1; d.dqsCopies = (num0(d.dqsCopies) || 0) + tok.c; }
    else if (kind === 'cancel') {
      if (!Array.isArray(S.obs.cancelLog)) S.obs.cancelLog = [];
      tok.entry = { at: tok.at, kind: String(o.kind || 'cancel'), id: String(o.id || ''), pending: true };
      S.obs.cancelLog.push(tok.entry);
      if (o.hold !== false) S.obs.sellHoldUntil = Math.max(Number(S.obs.sellHoldUntil) || 0, tok.at + C.CANCEL_SELL_HOLD_MS);   // v16.4.0 (R1): hold only when the replacement needs it
      env.writeNow(C.LS.OBS, S.obs);
      H.pending.push(tok); return tok;
    } else throw new Error('reserve: unknown kind ' + kind);
    ledgerMutate(d.k, (e) => { if (kind === 'auc') e.auc = Math.max(e.auc, d.aucListed); if (kind === 'sbo') e.sbo = Math.max(e.sbo, d.sboCopies); if (kind === 'dqs') { e.dqsS = Math.max(e.dqsS, d.dqsSessions); e.dqsC = Math.max(e.dqsC, d.dqsCopies); } });
    env.writeNow(C.LS.DAY, stampForWrite(d));
    H.pending.push(tok);
    return tok;
  }
  function commit(tok, extra) {
    if (!tok || tok.state !== 'reserved') return false;
    tok.state = 'committed';
    const S = env.getS();
    if (tok.kind === 'cancel') { tok.entry.pending = false; if (extra && extra.id) tok.entry.id = String(extra.id); env.writeNow(C.LS.OBS, S.obs); }
    else if (tok.kind === 'auc' && extra && extra.aucId) { const id = String(extra.aucId); ledgerMutate(tok.k, (e) => { if (!e.aucIds.includes(id)) e.aucIds.push(id); e.aucIds = e.aucIds.slice(-20); }); }
    H.pending = H.pending.filter((x) => x !== tok);
    return true;
  }
  function rollback(tok, why) {
    if (!tok || tok.state !== 'reserved') return false;
    tok.state = 'rolledback'; tok.why = String(why || '');
    const S = env.getS(); const d = S.day;
    H.rollbacks++; H.pending = H.pending.filter((x) => x !== tok);
    if (tok.kind === 'cancel') {
      S.obs.cancelLog = (S.obs.cancelLog || []).filter((e) => e !== tok.entry);
      env.writeNow(C.LS.OBS, S.obs); return true;   // the sell hold stays (conservative)
    }
    if (d.k === tok.k) {
      // DD83: a reserved auction listing is never un-counted (fail-closed: a verified refusal keeps its +1)
      if (tok.kind === 'sbo') d.sboCopies = Math.max(0, d.sboCopies - tok.n);
      if (tok.kind === 'dqs') { d.dqsSessions = Math.max(0, d.dqsSessions - 1); d.dqsCopies = Math.max(0, d.dqsCopies - tok.c); }
    }
    ledgerMutate(tok.k, (e) => { if (tok.kind === 'sbo') e.sbo -= tok.n; if (tok.kind === 'dqs') { e.dqsS -= 1; e.dqsC -= tok.c; } });
    if (d.k === tok.k) { d.savedAt = nowMs(); env.writeNow(C.LS.DAY, d); }
    return true;
  }
  // A completed cancel turns its own pending entry (same kind, <= 60 s) into the final record instead of adding a second one.
  function claimPendingCancel(kind, id, now) {
    const S = env.getS();
    const log = Array.isArray(S.obs.cancelLog) ? S.obs.cancelLog : (S.obs.cancelLog = []);
    for (let i = log.length - 1; i >= 0; i--) { const e = log[i]; if (e && e.pending && e.kind === kind && now - Number(e.at) <= 60000) { e.pending = false; e.id = String(id); H.pending = H.pending.filter((x) => x.entry !== e); return true; } }
    return false;
  }

  // ---------- site ground truth for the 4/day auction cap ----------
  const createdOf = (a) => Date.parse((a && (a.createdAt || a.created_at || a.created || a.startedAt || a.startAt)) || '');
  function noteMyAuctions(list, now) {
    if (!Array.isArray(list)) return;
    const t = Number.isFinite(now) ? now : nowMs(); const dk = env.etDayKey(t);
    const ids = list.filter((a) => isObj(a) && a.id !== undefined && Number.isFinite(createdOf(a)) && env.etDayKey(createdOf(a)) === dk).map((a) => String(a.id));
    H.siteAuc = ids.length; H.siteAucAt = t;
    const e = ledgerOf(dk);
    const union = new Set(e.aucIds.concat(ids));
    if (ids.length > e.obsAuc || union.size > e.aucIds.length) ledgerMutate(dk, (x) => { x.obsAuc = Math.max(x.obsAuc, ids.length); x.aucIds = Array.from(new Set(x.aucIds.concat(ids))).slice(-20); });
  }
  function onAuctionPost(tok, ok, status, data) {
    if (!tok) return;
    if (ok) { const id = data && (data.id || (data.auction && data.auction.id)); if (id !== undefined && id !== null) commit(tok, { aucId: id }); else tok.posted = true; }
    else if (status >= 400 && status < 500) rollback(tok, 'site refused listing HTTP ' + status);   // verified refusal only (5xx / network = unknown, keep)
  }
  function aucCount() {
    const S = env.getS(); const d = S.day; const e = ledgerOf(d.k);
    return Math.max(num0(d.aucListed) || 0, e.auc, e.obsAuc, e.aucIds.length);
  }
  const aucFull = (now) => aucCount(now) >= AUC_DAY_CAP;   // DD83: the IIFE hard-lock const itself
  // The armed POST of a reserved listing counts itself once: full only if the OTHER listings already reach the cap.
  function aucFullForArm(arm) {
    const own = arm && arm.tok && arm.tok.state === 'reserved' ? 1 : 0;
    const S = env.getS(); const e = ledgerOf(S.day.k);
    const others = Math.max((num0(S.day.aucListed) || 0) - own, e.auc - own, e.obsAuc, e.aucIds.length);
    return others >= AUC_DAY_CAP;
  }

  // ---------- S-3 watchdogs ----------
  function withDeadline(p, ms, label, fallback, onLate) {
    let timer = 0, done = false;
    return new Promise((resolve) => {
      timer = setTimeout(() => { if (done) return; done = true; H.deadline[label] = (H.deadline[label] || 0) + 1; resolve(fallback); }, ms);
      Promise.resolve(p).then((v) => { if (done) { if (onLate) { try { onLate(v); } catch (_) {} } return; } done = true; clearTimeout(timer); resolve(v); },
        () => { if (done) return; done = true; clearTimeout(timer); resolve(fallback); });
    });
  }
  function trip(action, why, zombieP) {
    const S = env.getS();
    H.wdTrips++; H.wdLast = String(action) + ' (' + why + ') @' + new Date(nowMs()).toISOString().slice(11, 19) + 'Z';
    S.sellArm = null; S.sellNowArm = null; S.orderArm = null; S.cancelArm = null; S.aucListArm = null; S.aucBidArm = null;   // DD83: literal arm clears (ZOR-4)
    S.busy = false; S.navLock = false; H.lockSince = 0; H.lockSeenAt = 0;
    // Cool-off: while the abandoned step may still wake up, no new step starts, hpress refuses every click and unarmed market
    // POSTs count as scripted; it ends when that promise settles or after zombieMs. Paid-pack opens by David are NOT blocked (busy=false).
    if (zombieP) { H.zombieUntil = nowMs() + T.zombieMs; Promise.resolve(zombieP).then(() => { H.zombieUntil = 0; }, () => { H.zombieUntil = 0; }); }
    try { env.diagError('watchdog', new Error(action + ': ' + why)); } catch (_) {}
  }
  async function guardStep(action, run) {
    let timer = 0; let tripped = false;
    const p = Promise.resolve().then(run);
    p.catch(() => {});
    H.liveStep = p; p.then(() => { if (H.liveStep === p) H.liveStep = null; }, () => { if (H.liveStep === p) H.liveStep = null; });
    const r = await new Promise((resolve, reject) => {
      timer = setTimeout(() => { tripped = true; resolve('trip'); }, T.execMs);
      p.then(() => { clearTimeout(timer); resolve('ok'); }, (e) => { clearTimeout(timer); reject(e); });
    });
    if (tripped) trip(action, 'step exceeded ' + Math.round(T.execMs / 1000) + ' s', p);
    return r;
  }
  // Called at the top of every tick: true = proceed. A navLock older than lockStaleMs (owner hung or unknown) is force-released.
  function tickGate(now) {
    const S = env.getS(); const t = Number.isFinite(now) ? now : nowMs();
    if (H.frame || H.role === 'passive' || H.role === 'pending') return false;
    if (zombieActive(t)) return false;
    if (!S.navLock) { H.lockSeenAt = 0; return true; }
    const since = H.lockSince || H.lockSeenAt || (H.lockSeenAt = t);
    if (t - since >= T.lockStaleMs) { const z = H.liveStep; trip('navLock', 'held ' + Math.round((t - since) / 1000) + ' s', z); return !z; }
    return false;
  }
  function lockTaken(now) { H.lockSince = Number.isFinite(now) ? now : nowMs(); H.lockSeenAt = 0; }
  function lockReleased() { H.lockSince = 0; H.lockSeenAt = 0; }
  const busyStale = (now) => { const S = env.getS(); const since = H.lockSince || H.lockSeenAt; return !!S.busy && since > 0 && (now || nowMs()) - since >= T.lockStaleMs; };
  function zombieActive(now) { return (now || nowMs()) < H.zombieUntil; }

  // ---------- S-1 single scheduler: frame bailout + Web Locks leader + storage-lease fallback ----------
  function inFrame() { try { return W.top !== W.self; } catch (_) { return true; } }
  let onLeader = null;
  function becomeLeader(via) { const was = H.role; H.role = 'leader'; H.via = via; if (was !== 'leader' && onLeader) { try { onLeader(); } catch (e) { env.diagError('leader', e); } } }
  function leaseTick() {
    if (H.via === 'locks' || H.frame) return H.role;
    const t = nowMs(); const cur = rawRead(K.LEAD);
    const mine = cur && cur.id === H.tabId;
    if (!cur || mine || !(t - Number(cur.at) < T.leaseMs) || Number(cur.at) > t + T.leaseMs) {
      rawWrite(K.LEAD, { id: H.tabId, at: t });
      const chk = rawRead(K.LEAD);
      if (chk && chk.id === H.tabId) { becomeLeader('lease'); return H.role; }
    }
    if (H.role === 'leader' && !mine) env.diagError('leader', new Error('lease taken by another tab - stepping down'));
    H.role = 'passive'; H.via = 'lease';
    return H.role;
  }
  function electLeader(cb) {
    onLeader = cb || null;
    if (inFrame()) { H.frame = true; H.role = 'passive'; return H.role; }
    const locks = W.navigator && W.navigator.locks;
    if (locks && typeof locks.request === 'function' && !env.forceLease) {
      H.via = 'locks'; H.role = 'pending';
      try {
        locks.request(K.LOCK, { ifAvailable: true }, (lock) => {
          if (lock) { becomeLeader('locks'); return new Promise(() => {}); }   // held until this tab closes / crashes
          H.role = 'passive';
          locks.request(K.LOCK, () => { becomeLeader('locks'); return new Promise(() => {}); }).catch(() => {});
          return undefined;
        }).catch(() => { H.via = 'lease'; leaseTick(); });
      } catch (_) { H.via = 'lease'; leaseTick(); }
    } else { H.via = 'lease'; leaseTick(); }
    if (H.via === 'lease' && !env.testMode) H.beat = setInterval(leaseTick, T.beatMs);
    try {
      W.addEventListener('pagehide', () => { if (H.via === 'lease' && H.role === 'leader') { try { const c = rawRead(K.LEAD); if (c && c.id === H.tabId) store().removeItem(K.LEAD); } catch (_) {} } });
      W.addEventListener('storage', (e) => {
        if (!e || e.key !== C.LS.DAY || !e.newValue) return;
        try { const S = env.getS(); const o = sanitizeDay(JSON.parse(e.newValue), S.day.k, nowMs()); if (o) mergeFromOther(S.day, o); } catch (_) {}
      });
    } catch (_) {}
    return H.role;
  }
  const isLeader = () => H.role === 'leader';
  // Passive tabs keep the fetch hooks + HUD but never write shared script state (cfg / HUD position excepted).
  const canWrite = (key) => H.role !== 'passive' || key === C.LS.CFG || key === C.LS.HUD;

  function diagLine(now) {
    const t = Number.isFinite(now) ? now : nowMs();
    const S = env.getS(); const e = ledgerOf(S.day.k);
    const rf = Object.entries(H.repairFields).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + v).join(', ');
    const dl = Object.entries(H.deadline).map(([k, v]) => k + ' ' + v).join(', ');
    return 'State: ' + (H.frame ? 'frame (bailed)' : H.role) + (H.via ? ' via ' + H.via : '') + ' | watchdog trips ' + H.wdTrips + (H.wdLast ? ' (last ' + H.wdLast + ')' : '') +
      (dl ? ' | deadlines ' + dl : '') + ' | day repairs ' + H.repairs + (rf ? ' (' + rf + ')' : '') +
      ' | auc local ' + (num0(S.day.aucListed) || 0) + '/ledger ' + e.auc + '/site ' + (H.siteAuc === null ? '?' : H.siteAuc + ' (' + Math.round((t - H.siteAucAt) / 60000) + 'm)') + ' of ' + C.AUC_DAY_CAP +
      ' | reserves ' + H.reserves + ' rollbacks ' + H.rollbacks + ' pending ' + H.pending.length + ' | start ' + (S.day.ptsStartSrc || '?') + (H.reanchors ? ' re-anchored ' + H.reanchors : '') + (H.staleSkips ? ' stale carries skipped ' + H.staleSkips : '') + (zombieActive(t) ? ' | COOL-OFF ' + Math.round((H.zombieUntil - t) / 1000) + 's' : '') +
      ' | LS flush ' + (H.lastFlushAt ? Math.round((t - H.lastFlushAt) / 1000) + 's ago' : 'never');
  }

  return { H, T, K, sanitizeDay, sanitizeObs, sanitizeQuar, sanitizeBooks, sanitizeCfg, loadDay, nextDayState, anchorStart, stampForWrite,
    ledgerOf, ledgerAbsorb, mergeSafety, mergeFromOther, reserve, commit, rollback, claimPendingCancel, noteMyAuctions, onAuctionPost,
    aucCount, aucFull, aucFullForArm, withDeadline, guardStep, trip, tickGate, lockTaken, lockReleased, busyStale, zombieActive,
    electLeader, leaseTick, isLeader, canWrite, inFrame, diagLine, noteFlush: () => { H.lastFlushAt = nowMs(); } };
}
  let _GDH = null;
  let _gdhS = null;   // bound to S in boot(); every getS() caller runs after boot
  function GDH() {
    if (_GDH) return _GDH;
    _GDH = gdStateHardening({
      win: window, testMode: !!window.__GD_TEST_MODE__, forceLease: !!(window.__GD_TEST_MODE__ && window.__gdH_forceLease),
      timing: window.__GD_TEST_MODE__ && window.__gdH_timing ? window.__gdH_timing : undefined,
      consts: { AUC_DAY_CAP, SBO_DAY_CAP, DQS_DAY_SESS_CAP, DQS_DAY_COPY_CAP, CANCEL_SELL_HOLD_MS, LS },
      freshDayState, liveTotalOf, etDayKey, getS: () => { if (!_gdhS) throw new Error('GDH: state not bound yet'); return _gdhS; },
      diagError: (m, e) => { try { diagError(m, e); } catch (_) {} },
      writeNow: (k, v) => lsWriteNow(k, v),
    });
    return _GDH;
  }
  let cfg = GDH().sanitizeCfg(DEFAULT_CFG, lsRead(LS.CFG, {}));
  function saveCfg() { lsWrite(LS.CFG, cfg); }

  function freshDayState(dayKey) {
    return {
      k: dayKey || etDayKey(),
      ptsStart: null, ptsNow: null, orbsSpent: 0, ptsGained: 0,
      orderFills: 0, orderOrbs: 0, orderPts: 0,
      dqsSessions: 0, dqsCopies: 0, dqsOrbs: 0, dqsLoss: 0,
      sboCopies: 0, sboOrbs: 0, sboLoss: 0,
      aucListed: 0, aucSoldOrbs: 0, aucSnipeWins: 0, aucSnipeOrbs: 0, aucSnipeBids: 0, aucSnipeBidOrbs: 0,
      capHits: 0,
      // v15.2.0: cap-guard surplus drain buys, matched fill-average inputs, daily claims
      drainBuys: 0, drainOrbs: 0, drainPts: 0, drainBids: 0,
      ptsStartAt: 0, buyPtsAtCol: 0, sellLossAtCol: 0, ptsStartVerified: false,
      dailyOrbs: 0, dailyPacks: 0,
      // v15.3.0: cancels by kind, short-order minutes, closed-order outcomes (G3 / G4)
      cancels: {}, shortMs: 0,
      driftCopies: 0, driftByItem: {}, sboByItem: {}, aucNightTries: 0, aucNightWins: 0, aucListVerified: 0, aucSnipeConfirmed: 0,   // DD119 F1
      fillCopies: { c1: 0, c2: 0, c3: 0 }, lastFill: null, fillPtsRepaired: false,
      closures: { filled: 0, expired: 0, failed: 0, cancelledUs: 0, cancelledOther: 0, lifeH: [] },
      // Per buy-order id -> fills already counted today (HUD "Today" pts/orb denominator).
      fillSeen: {},
    };
  }

  function loadDay(now) {
    const d = GDH().loadDay(Number.isFinite(now) ? now : Date.now());   // sanitize + ledger merge + clock-skew safe roll
    lsWriteNow(LS.DAY, GDH().stampForWrite(d));
    return d;
  }
  // v15.2.1: the ET-midnight roll starts the new day from the previous day's freshest live total (Collection read +
  // buys / fills - sold-copy points since that read), so "since day start" counts from midnight, not from the next read.
  function liveTotalOf(d) {
    if (!d || d.ptsNow === null || d.ptsNow === undefined || !Number.isFinite(Number(d.ptsNow))) return null;
    const buy = Math.max(0, (Number(d.orderPts) || 0) + (Number(d.drainPts) || 0));
    const loss = Math.max(0, (Number(d.dqsLoss) || 0) + (Number(d.sboLoss) || 0));
    return Math.round(Number(d.ptsNow) + Math.max(0, buy - (Number(d.buyPtsAtCol) || 0)) - Math.max(0, loss - (Number(d.sellLossAtCol) || 0)));
  }
  // v16 (DD62 S-6/S-7): carry only from yesterday's state saved <= 6 h ago, marked 'carry' (re-anchored once on the first
  // complete Collection read); yesterday's fillSeen is carried so a fill landing across midnight is counted exactly once.
  function nextDayState(prev, dk, now) { return GDH().nextDayState(prev, dk, Number.isFinite(now) ? now : Date.now()); }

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
    bidsRefreshTryAt: 0,     // v16.2.2: last refresh_market_bids attempt
    bidsRefreshBefore: 0,    // S.bidsAt when that attempt started
    bidsRefreshMisses: 0,    // consecutive attempts that did not advance S.bidsAt
    bidsRefreshTries: 0,
    bidsRefreshOk: 0,
    bidsRefreshJitterMs: 0,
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
    books: GDH().sanitizeBooks(lsRead(LS.BOOKS, {})),
    learn: lsRead(LS.LEARN, {}),
    quar: GDH().sanitizeQuar(lsRead(LS.QUAR, {})),
    obs: GDH().sanitizeObs(lsRead(LS.OBS, {
      bookChecks: 0, bookOk: 0, outbids: 0, fills24h: [],
      dqsOk: 0, dqsAbort: 0, abortReasons: {},
      slotSamples: 0, slot4Samples: 0,
      lastFillAt: 0, lastOrderSyncAt: 0,
      cancelLog: [], cancelIds: [], sellHoldUntil: 0, closedSeen: [], closureRing: [],
    })),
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
  // v16.0.0 (DD27 F3): selector-miss keys are normalised (URLs and paths, parenthesised detail, digit runs) and capped at
  // SELMISS_MAX_KEYS including one shared overflow bucket, so a tab left open for weeks keeps a short, stable Copy Diag line.
  const SELMISS_MAX_KEYS = 60;
  const SELMISS_OVERFLOW_KEY = '(other selectors)';
  function selMissKey(mod, sel) {
    const s = String(sel == null ? '' : sel)
      .replace(/https?:\/\/[^\s'"]+/g, '<url>')
      .replace(/(^|[\s@=:'"(])\/[\w\-.~%/]*(?:\?[^\s'")]*)?/g, '$1<url>')
      .replace(/\?[\w\-.~%]+=[^\s'")]*/g, '<url>')
      .replace(/\([^)]*\)/g, '(~)')
      .replace(/\d[\d,.]*/g, '#')
      .replace(/\s+/g, ' ')
      .trim();
    return (String(mod || '?') + ': ' + s).slice(0, 100);
  }
  function diagSelMiss(mod, sel, ctx) {
    try {
      DIAG.selMiss.total++;
      const map = DIAG.selMiss.bySel;
      let k = selMissKey(mod, sel);
      if (!(k in map) && Object.keys(map).length >= SELMISS_MAX_KEYS - (SELMISS_OVERFLOW_KEY in map ? 0 : 1)) k = SELMISS_OVERFLOW_KEY;
      map[k] = (map[k] || 0) + 1;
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
  function saveDay() { lsWriteNow(LS.DAY, GDH().stampForWrite(S.day)); }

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
    if (s && typeof s === 'object' && !Array.isArray(s)) return s;
    // v16.0.0 (G89 HOLO-495): closed generic rows arrive as item 'spec|<rarity>|<combo>|<set>' without a spec object.
    if (typeof o.item === 'string' && o.item.startsWith('spec|')) { const p = o.item.split('|'); if (p[1]) return { rarity: p[1], combo: p[2] || '', set: p[3] || null }; }
    return null;
  }
  // v16.0.0 (DD67): every buy-order fill is credited the exact marginal value of the copy it adds (base / sqrt(copy#)), not the
  // first-copy face value. Generic orders carry skipOwned:true (outbound interlock), so a generic fill is always copy 1 of an
  // unowned print. A targeted fill is copy c0 + filledBefore, c0 = owned copies of that print when the order was placed (or first
  // seen unfilled) + 1, kept per item in S.obs.placeCopy (one open order per print). Orders first seen already filled infer c0
  // from the current holdings (owned - filled + 1, never below 1).
  const PLACE_COPY_MAX = 80;
  const ledgerPts = (x) => Math.round((Number(x) || 0) * 1000) / 1000;
  function printOwnedN(card) {
    try {
      const h = S.holdingsByPrint && S.holdingsByPrint.get(printGroupKey(card));
      return Math.max(0, Math.floor(Number(h && h.n) || 0));
    } catch (_) { return 0; }
  }
  function bucketPrintCard(bucket, key) {
    return { key: String(key), rarity: bucket.rarity, modifiers: bucket.combo ? String(bucket.combo).split('+') : [] };
  }
  // Points the next fill on this bucket adds: first-copy face value for a generic (unowned-only) stream, the exact next-copy
  // marginal of the print for a targeted one.
  function bucketPtsFor(bucket, key) {
    if (!bucket) return 0;
    if (key === undefined || key === null || key === '') return bucket.pts;
    const card = bucketPrintCard(bucket, key);
    return marginalCopyPts(card, printOwnedN(card) + 1);
  }
  function orderPrintCard(o) {
    if (!o || typeof o !== 'object') return null;
    const sp = orderSpecOf(o);
    if (sp && typeof sp.rarity === 'string') {
      // Same version normalisation as orderMatchesBucket: the site may spell foil 'holo' (v15 scored such a spec as Standard).
      const combo = (Array.isArray(sp.combo) ? sp.combo : String(sp.combo || '').split('+')).filter(Boolean).map((x) => (x === 'holo' ? 'foil' : x)).join('+');
      return { anyPrint: true, card: { rarity: sp.rarity, modifiers: combo ? combo.split('+') : [] } };
    }
    if (typeof o.item === 'string' && o.item.startsWith('plain|')) {
      const parts = o.item.split('|');
      const key = parts[1];
      const combo = parts[2] || '';
      let rarity = (o.card && typeof o.card.rarity === 'string' && o.card.rarity) || '';
      if (!rarity) { const b = BUY_BUCKETS.find((x) => x.combo === combo && orderMatchesBucket(o, x)); if (b) rarity = b.rarity; }
      if (!rarity) { const owned = S.holdings.find((c) => String(c.key) === String(key) && c.rarity); if (owned) rarity = owned.rarity; }
      if (rarity && key) return { anyPrint: false, card: { key: String(key), rarity, modifiers: combo ? combo.split('+') : [] } };
      return null;
    }
    if (o.card && typeof o.card.rarity === 'string') return { anyPrint: false, card: { key: o.card.key, rarity: o.card.rarity, modifiers: decodeMods(o.card.modifiers ?? o.card.mods ?? []) } };
    return null;
  }
  function placeCopyMap() {
    if (!S.obs.placeCopy || typeof S.obs.placeCopy !== 'object' || Array.isArray(S.obs.placeCopy)) S.obs.placeCopy = {};
    return S.obs.placeCopy;
  }
  // Called when a targeted order is placed (settleOrderPost) or first seen unfilled: copy# its first fill will add.
  function notePlacedCopy(o, at) {
    try {
      if (!o || typeof o.item !== 'string' || !o.item.startsWith('plain|')) return 0;
      const pc = orderPrintCard(o);
      if (!pc || pc.anyPrint) return 0;
      const m = placeCopyMap();
      const c = printOwnedN(pc.card) + 1;
      m[o.item] = { c, at: Number(at) > 0 ? Number(at) : Date.now() };
      const keys = Object.keys(m);
      if (keys.length > PLACE_COPY_MAX) keys.sort((x, y) => (Number(m[x].at) || 0) - (Number(m[y].at) || 0)).slice(0, keys.length - PLACE_COPY_MAX).forEach((k) => { delete m[k]; });
      saveObs();
      return c;
    } catch (_) { return 0; }
  }
  // Copy# the fill after filledBefore fills of this order adds.
  function fillCopyStart(o, filledBefore) {
    const pc = orderPrintCard(o);
    if (!pc || pc.anyPrint) return 1;
    const fb = Math.max(0, Math.floor(Number(filledBefore) || 0));
    const rec = placeCopyMap()[String(o.item)];
    const created = Date.parse(o.createdAt || o.created || '');
    const fresh = rec && Number(rec.c) >= 1 && !(Number.isFinite(created) && Number(rec.at) < created - 120000);
    if (fresh) return Math.floor(Number(rec.c)) + fb;
    const filledNow = Math.max(0, Math.floor(Number(o.filled) || 0));
    return Math.max(1, printOwnedN(pc.card) - filledNow + 1) + fb;
  }
  // Raw points of k fills that follow filledBefore fills of this order.
  function orderFillPts(o, filledBefore, k) {
    try {
      const pc = orderPrintCard(o);
      if (!pc) return 0;
      return marginalRunPts(pc.card, fillCopyStart(o, filledBefore), k);
    } catch (_) { return 0; }
  }
  // Points the NEXT fill of this buy order adds (exact marginal, unrounded); 0 when unknown.
  function orderFillPtsEach(o) {
    return orderFillPts(o, o && Number(o.filled) > 0 ? Math.floor(Number(o.filled)) : 0, 1);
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
      const seenBeforeFills = Object.assign({}, seen);   // v16.1.2: fill deltas as they were before this read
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
          pts += orderFillPts(o, 0, Math.max(0, Math.floor(Number(seen[id]) || 0)));
        }
        if (pts > 0) { day.orderPts = ledgerPts(pts); day.fillPtsRepaired = true; changed = true; }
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
          // v16.0.0 (DD67): an order first seen unfilled pins the copy# its first fill adds (unless placement already did).
          if (filled === 0 && typeof o.item === 'string' && !placeCopyMap()[o.item]) notePlacedCopy(o, Date.now());
        }
        if (filled > base && price > 0) {
          const k = filled - base;
          day.orbsSpent = dayOrbsSpent() + k * price;
          day.orderOrbs = (Number(day.orderOrbs) || 0) + k * price;
          day.orderFills = (Number(day.orderFills) || 0) + k;
          const c0 = fillCopyStart(o, base);
          const addPts = orderFillPts(o, base, k);
          day.orderPts = ledgerPts((Number(day.orderPts) || 0) + addPts);
          if (!day.fillCopies || typeof day.fillCopies !== 'object') day.fillCopies = { c1: 0, c2: 0, c3: 0 };
          for (let i = 0; i < k; i++) { const ci = c0 + i; day.fillCopies[ci <= 1 ? 'c1' : ci === 2 ? 'c2' : 'c3']++; }
          changed = true;
          try {
            const fb = BUY_BUCKETS.find((b) => orderMatchesBucket(o, b));
            day.lastFill = { at: Date.now(), price, bucket: fb ? fb.id : '', pts: Math.round(addPts / k), copy: c0, n: k };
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
      noteTargetedFillsOwned(data, seenBeforeFills);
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
  // v16.1 (Pass 8 §42): the whole buy-order book vanished 4 times in 13 h with no fills and cancelled-other 0. An Orders read that
  // drops >= V161_VANISH_MIN real open orders our own cancels and fills do not explain is kept as a persisted record (last 20).
  function noteOrderVanish(prev, next, closed, now) {
    try {
      const real = (o) => !!o && o.id != null && !String(o.id).startsWith('local-') && !o.localPending;
      const nextIds = new Set((next || []).filter(real).map((o) => String(o.id)));
      const ours = new Set(obsList('cancelIds', 300).map(String));
      const cl = new Map((Array.isArray(closed) ? closed : []).filter((o) => o && typeof o === 'object' && o.id != null).map((o) => [String(o.id), o]));
      const gone = prev.filter((o) => real(o) && !nextIds.has(String(o.id)) && !ours.has(String(o.id)));
      let filled = 0, cancelled = 0, other = 0, missing = 0;
      for (const o of gone) { const c = cl.get(String(o.id)); if (!c) missing++; else { const st = closedStatusOf(c); if (st === 'filled') filled++; else if (st === 'cancelled') cancelled++; else other++; } }
      if (gone.length - filled < V161_VANISH_MIN) return null;
      const w = S.wallet || {};
      const rec = { at: now, before: prev.filter(real).length, after: nextIds.size, gone: gone.length, filled, cancelled, other, missing, bal: Math.floor(Number(w.balance) || 0), pend: Math.floor(Number(w.pending) || 0), items: gone.slice(0, 6).map((o) => String(o.item || '').slice(0, 48) + '@' + (Number(o.price) || 0)) };
      obsList('vanish', 20).push(rec);
      saveObs();
      diagTrace('orders', 'book vanish: ' + rec.gone + ' open orders gone (' + filled + ' filled, ' + cancelled + ' cancelled, ' + other + ' other, ' + missing + ' not in closed), no script cancel');
      return rec;
    } catch (_) { return null; }
  }
  function noteOrderClosures(closed) {
    if (!Array.isArray(closed) || !closed.length) return false;
    const seen = obsList('closedSeen', 300);   // kept (last 300) so a v15.3.x rollback still dedupes
    const ring = obsList('closureRing', 300);
    const ourCancels = new Set(obsList('cancelIds', 300).map(String));
    const buyNow = new Set(obsList('buyNowIds', 300).map(String));   // v16.3.0: Surplus Drain Buy-now purchases
    const now = Date.now();
    const seenT = closedSeenLedger(now, seen);
    let changed = false;
    for (const o of closed) {
      if (!o || typeof o !== 'object' || o.side !== 'buy' || o.id === undefined || o.id === null) continue;
      const id = String(o.id);
      if (seenT[id] !== undefined) continue;
      seen.push(id);
      const created = Date.parse(o.createdAt || o.created || '') || 0;
      const ts = Date.parse(o.closedAt || '') || Date.parse(o.updatedAt || '') || created;   // DD82: closedAt ?? updatedAt ?? createdAt
      seenT[id] = ts > 0 ? Math.min(now, ts) : now;
      if (!(ts > 0)) continue;                                   // no timestamp at all: recorded, never counted
      const closedAt = Math.min(now, ts);
      if (now - closedAt > CLOSED_LEDGER_MAX_AGE_MS) continue;   // older than the ledger horizon: never today
      // v16.3.0: a Surplus Drain Buy now closes as a filled buy order on the site; it is recorded as 'buynow' (never a buy-order fill: closures,
      // Icon fills 24 h, bucket fills and own-fill evidence counted the 06:39 ET Dec 26 Graceful Icon drain buy as an Icon order fill).
      const st0 = closedStatusOf(o), st = st0 === 'filled' && buyNow.has(id) ? 'buynow' : st0;
      const us = ourCancels.has(id);
      const b = BUY_BUCKETS.find((x) => orderMatchesBucket(o, x));
      if (st === 'filled' && b && (Number(o.filled) || 0) > 0) noteOwnFill(b, Number(o.price) || 0, !isTargetedOrder(o), 1, closedAt, id, true);
      if (now - closedAt <= FILL_WINDOW_MS) ring.push({ id, b: b ? b.id : String(o.item || ''), p: Number(o.price) || 0, st, c: created, z: closedAt, f: Number(o.filled) || 0, q: Number(o.qty) || 1, us });
      if (etDayKey(closedAt) === S.day.k || etDayKey(closedAt + 30 * 60000) === S.day.k) {   // DD119 F6
        const c = dayClosures();
        if (st === 'filled') c.filled++;
        else if (st === 'buynow') c.buyNow = (Number(c.buyNow) || 0) + 1;
        else if (st === 'expired') { c.expired++; if (created > 0) c.lifeH.push(Math.round((closedAt - created) / 360000) / 10); }
        else if (st === 'failed') c.failed++;
        else if (st === 'cancelled') { if (us) c.cancelledUs++; else c.cancelledOther++; }
        if (c.lifeH.length > 50) c.lifeH = c.lifeH.slice(-50);
        changed = true;
      }
    }
    S.obs.closedSeen = seen.slice(-300);
    S.obs.closedSeenT = seenT;
    S.obs.closureRing = ring.filter((r) => r && now - Number(r.z) <= FILL_WINDOW_MS).slice(-300);
    saveObs();
    return changed;
  }
  // v16.0.0 DD82 (G85 CLOSE-REPLAY): closed-row ids -> closure time, pruned by age only (9 days, no count cap), so a 300-id overflow or a
  // reload never re-counts an old row. Seeded once from the legacy 300-id list.
  const CLOSED_LEDGER_MAX_AGE_MS = 9 * 86400000;
  function closedSeenLedger(now, legacy) {
    let m = S.obs.closedSeenT;
    if (!m || typeof m !== 'object' || Array.isArray(m)) { m = {}; for (const id of (legacy || [])) m[String(id)] = now; }
    for (const id of Object.keys(m)) { const t = Number(m[id]); if (!(t > 0) || now - t > CLOSED_LEDGER_MAX_AGE_MS) delete m[id]; }
    return m;
  }
  function saveBooks() { lsWrite(LS.BOOKS, S.books); }
  function saveLearn() { lsWrite(LS.LEARN, S.learn); }
  function saveQuar() { lsWrite(LS.QUAR, S.quar); }
  function saveObs() { lsWrite(LS.OBS, S.obs); }

  function rollDayIfNeeded(now) {
    const dk = etDayKey(now);
    if (S.day.k !== dk) {
      S.day = nextDayState(S.day, dk, Number.isFinite(now) ? now : Date.now());
      saveDay();
    }
    return S.day;
  }

  function aucDayListFull(now) {
    rollDayIfNeeded(now);
    if ((S.day.aucListed || 0) >= AUC_DAY_CAP) return true;
    try { return GDH().aucFull(now) === true; } catch (_) { return (S.day.aucListed || 0) >= AUC_DAY_CAP; }   // v16 (DD62): max(local, cross-tab ledger, site); DD83: local cap first, fail-closed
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
      const db = await GDH().withDeadline(new Promise((resolve) => {
        let aborted = false;
        try {
          const req = indexedDB.open('gdg-versions');
          req.onupgradeneeded = () => { aborted = true; try { req.transaction && req.transaction.abort(); } catch (_) {} };
          req.onsuccess = () => resolve(aborted ? null : req.result);
          req.onerror = () => resolve(null);
          req.onblocked = () => resolve(null);
        } catch (_) { resolve(null); }
      }), GDH().T.idbMs, 'idb-open', null, (late) => { try { if (late) late.close(); } catch (_) {} });
      if (!db) return 0;
      try {
        if (!db.objectStoreNames || !db.objectStoreNames.contains('batches')) return 0;
        const rows = await GDH().withDeadline(new Promise((resolve) => {
          try {
            const tx = db.transaction('batches', 'readonly');
            const g = tx.objectStore('batches').getAll();
            tx.oncomplete = () => resolve(Array.isArray(g.result) ? g.result : []);
            tx.onerror = () => resolve([]);
            tx.onabort = () => resolve([]);
          } catch (_) { resolve([]); }
        }), GDH().T.idbMs, 'idb-getAll', []);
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
    if (GDH().anchorStart(d, score, dayBuyPts(), Math.max(0, (Number(d.dqsLoss) || 0) + (Number(d.sboLoss) || 0)), Date.now())) {
      log('day start anchored at ' + d.ptsStart + ' (complete Collection read, minus today\'s buys / plus today\'s sell losses)');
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
      reapplyFilledPrints();
      diagTrace('holdings', 'partial holdings read: ' + missing + '/' + rows.length + ' rows missing version metadata');
      return false;
    }
    S.colPartial = false;
    S.holdMissing = 0;
    S.pendingHoldings = null;
    reapplyFilledPrints();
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
    if (holdingsComplete()) {   // v16.0.0 DD82 (G71): a shrink beyond recorded disposals + max(5, 5%) waits for a second read >= 60 s later
      const prevT = S.holdings.reduce((a, h) => a + (Number(h.n) || 0), 0);
      const nextT = rows.reduce((a, h) => a + (h ? Math.max(1, Number(h.n) || 1) : 0), 0);
      const g = IO.holdingsReplyOk(prevT, nextT, 0, Number(S.holdDisposed) || 0, true);
      if (!g.ok) { S.pendingHoldings = { j: payload, at: Date.now() }; diagCount('holdings', 'shrinkHeld'); diagTrace('holdings', 'reply held: ' + g.why); return false; }
    }
    S.holdDisposed = 0;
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
    const ledgerBefore = new Map();   // v16.1.2: real (Collection-backed) copies of ledger prints before this disposal
    try { for (const pk of Object.keys(filledPrintLedger(Date.now()))) { const h = S.holdingsByPrint instanceof Map ? S.holdingsByPrint.get(pk) : null; if (h && !h.filledLedger) ledgerBefore.set(pk, true); } } catch (_) {}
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
    S.holdDisposed = (Number(S.holdDisposed) || 0) + removed;   // v16.0.0: disposals since the last applied snapshot (shrink guard allowance)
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
    try {
      const m = filledPrintLedger(Date.now());
      let ch = false;
      for (const pk of ledgerBefore.keys()) {
        const h = S.holdingsByPrint.get(pk);
        if ((!h || h.filledLedger) && m[pk]) { const at = Number(typeof m[pk] === 'object' ? m[pk].at : m[pk]) || Date.now(); m[pk] = { at, gone: Date.now() }; ch = true; }
      }
      if (ch) saveObs();
    } catch (_) {}
    reapplyFilledPrints();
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
  // v16.0.0 (DD27 F5): a row with no parseable endsAt leaves the cache AUC_NOEND_TTL_MS after its last read (_at), instead of
  // surviving until the 3,000-row FIFO cap.
  const AUC_NOEND_TTL_MS = 30 * 60000;
  // v16.0.0 (DD27 F2): S.recentItemQuotes is a refresh-ordered LRU capped at RIQ_MAX entries. A refreshed item is deleted and
  // re-inserted (it moves to the newest end); the oldest entry is evicted only when a NEW item would exceed the cap. 1,500 sits
  // above the ~1,066-print targeted universe, so the 2,356o seller-band and fill-velocity readers never lose a live quote.
  const RIQ_MAX = 1500;
  // v16.4.0 (U1): the quote / sale-tape cache survives reloads and updates in gdao:v16:riq (= V16_LS.RIQ). riqPut marks it dirty; at most
  // one write per 2 min (plus pagehide) stores every quote <= 48 h old in compact form - recent sales {p, at} <= 7 d (newest 20), the top 6
  // buys, weekSales, at and the small numeric fields the readers use. Over RIQ_LS_MAX_BYTES the oldest quotes are dropped; a failed write
  // retries once at half size. On boot quotes older than 48 h are dropped and the rest restored oldest-first under RIQ_MAX (a live quote is
  // never overwritten). Every reader still gates on q.at (30 min top / 6 h book / 48 h tape), so a restored quote only feeds what its age allows.
  const RIQ_LS_KEY = 'gdao:v16:riq';
  const RIQ_LS_SAVE_MS = 2 * 60000;
  const RIQ_LS_MAX_AGE_MS = 48 * 3600000;
  const RIQ_LS_TAPE_MS = 7 * 86400000;
  const RIQ_LS_TAPE_KEEP = 20;
  const RIQ_LS_MAX_BYTES = 256 * 1024;
  let _riqDirty = false, _riqSavedAt = 0;
  function riqPut(key, val) {
    const m = S.recentItemQuotes;
    const k = String(key);
    if (m.has(k)) m.delete(k);
    else while (m.size >= RIQ_MAX) m.delete(m.keys().next().value);
    m.set(k, val);
    _riqDirty = true;
    try { riqSave(Number(val && val.at) || Date.now(), false); } catch (e) { diagError('riq-save', e); }
    return m.size;
  }
  const riq2 = (v) => Math.round((Number(v) || 0) * 100) / 100;
  // Compact form of one quote, or null when it is older than 48 h (or dated in the future).
  function riqCompact(q, now) {
    const at = Math.floor(Number(q && q.at) || 0);
    if (!(at > 0) || now - at > RIQ_LS_MAX_AGE_MS || at > now + 60000) return null;
    const rec = (Array.isArray(q.recent) ? q.recent : []).filter((x) => x && Number(x.p) > 0 && Number(x.at) > 0 && at - Number(x.at) <= RIQ_LS_TAPE_MS)
      .sort((a, b) => Number(b.at) - Number(a.at)).slice(0, RIQ_LS_TAPE_KEEP).map((x) => [riq2(x.p), Math.floor(Number(x.at) / 1000)]);
    const buys = (Array.isArray(q.buys) ? q.buys : []).slice(0, 6).map((b) => [riq2(b && b.price), Math.max(1, Math.floor(Number(b && b.qty) || 1))]).filter((b) => b[0] > 0);
    return [at, Math.floor(Number(q.weekSales) || 0), rec, buys, riq2(q.sold), Math.floor(Number(q.sales) || 0), riq2(q.est), riq2(q.quick), riq2(q.volume), Math.floor(Number(q.recentN) || 0), String(q.rarity || '').slice(0, 12), String(q.difficulty || '').slice(0, 12)];
  }
  function riqExpand(item, e, now) {
    if (!/^[a-z]+\|/.test(String(item)) || !Array.isArray(e) || e.length < 4) return null;
    const at = Math.floor(Number(e[0]) || 0);
    if (!(at > 0) || now - at > RIQ_LS_MAX_AGE_MS || at > now + 60000) return null;
    const recent = (Array.isArray(e[2]) ? e[2] : []).filter((x) => Array.isArray(x) && Number(x[0]) > 0 && Number(x[1]) > 0).map((x) => ({ p: Number(x[0]), at: Math.floor(Number(x[1])) * 1000 }))
      .filter((x) => at - x.at <= RIQ_LS_TAPE_MS);
    const buys = (Array.isArray(e[3]) ? e[3] : []).filter((x) => Array.isArray(x) && Number(x[0]) > 0).slice(0, 6).map((x) => ({ price: Number(x[0]), qty: Math.max(1, Math.floor(Number(x[1]) || 1)) }));
    return { item: String(item), quick: Number(e[7]) || 0, rarity: String(e[10] || ''), difficulty: String(e[11] || ''), sold: Number(e[4]) || 0, est: Number(e[6]) || 0, topBuy: buys.length ? buys[0].price : 0,
      sales: Math.floor(Number(e[5]) || 0), volume: Number(e[8]) || 0, recentN: Math.floor(Number(e[9]) || 0), recent, weekSales: Math.floor(Number(e[1]) || 0), buys, at, ls: true };
  }
  // Writes the cache (throttled unless force). Newest quotes first; trimmed to RIQ_LS_MAX_BYTES; one half-size retry on a failed write.
  function riqSave(now, force) {
    const t = Number(now) || Date.now();
    if (!_riqDirty) return false;
    if (!force && t - _riqSavedAt < RIQ_LS_SAVE_MS) return false;
    if (!GDH().canWrite(RIQ_LS_KEY)) return false;
    _riqSavedAt = t; _riqDirty = false;
    const ents = [];
    for (const [k, q] of S.recentItemQuotes) { const e = riqCompact(q, t); if (e) ents.push([k, e]); }
    ents.sort((a, b) => b[1][0] - a[1][0]);
    const pack = (arr) => ({ v: 1, at: t, q: Object.fromEntries(arr) });
    let keep = ents, bytes = JSON.stringify(pack(keep)).length;
    while (bytes > RIQ_LS_MAX_BYTES && keep.length > 0) { keep = keep.slice(0, Math.floor(keep.length * 0.8)); bytes = JSON.stringify(pack(keep)).length; }
    let ok = lsWrite(RIQ_LS_KEY, pack(keep));
    const st = S.riqLs && typeof S.riqLs === 'object' ? S.riqLs : (S.riqLs = { fails: 0 });
    if (!ok) { st.fails = (Number(st.fails) || 0) + 1; keep = keep.slice(0, Math.floor(keep.length / 2)); bytes = JSON.stringify(pack(keep)).length; ok = lsWriteNow(RIQ_LS_KEY, pack(keep)); }
    Object.assign(st, { at: t, n: keep.length, of: ents.length, bytes, ok: !!ok });
    return !!ok;
  }
  // Boot: restore quotes <= 48 h old (oldest first, so LRU order holds); a dropped entry marks the cache dirty so the next write prunes it.
  function riqLoad(now) {
    const t = Number(now) || Date.now();
    const st = S.riqLs && typeof S.riqLs === 'object' ? S.riqLs : (S.riqLs = { fails: 0 });
    st.loaded = 0; st.dropped = 0; st.loadedAt = t;
    const r = lsRead(RIQ_LS_KEY, null);
    const q = r && r.q && typeof r.q === 'object' && !Array.isArray(r.q) ? r.q : null;
    if (!q) return 0;
    const ents = [];
    for (const k of Object.keys(q)) { const v = riqExpand(k, q[k], t); if (v) ents.push(v); else st.dropped++; }
    ents.sort((a, b) => a.at - b.at);
    const m = S.recentItemQuotes;
    for (const v of ents) { if (m.has(v.item)) continue; if (m.size >= RIQ_MAX) { st.dropped++; continue; } m.set(v.item, v); st.loaded++; }
    if (st.dropped > 0) _riqDirty = true;
    return st.loaded;
  }
  // v16.4.0 (U7): orders-read shape guard. A GET /api/market/mine reply with exactly 25 / 50 / 100 open rows, or with page / next / total
  // fields, may be one page of a paged list (a silent page past 32 open would read as a book vanish). New placements freeze until a second
  // read at least 20 s later agrees (same open rows by id, no total above the rows). Cancels, fills and every other reader are unchanged.
  const V164_SHAPE_ROWS = Object.freeze([25, 50, 100]);
  const V164_SHAPE_FIELDS = Object.freeze(['page', 'next', 'total']);
  const V164_SHAPE_AGREE_MIN_MS = 20000;
  function v164OrdersShapeCheck(data, open, now) {
    const rows = open.length;
    const fields = V164_SHAPE_FIELDS.filter((f) => Object.prototype.hasOwnProperty.call(data, f) && data[f] !== null && data[f] !== undefined && data[f] !== false);
    const total = Number(data.total);
    const rowHit = V164_SHAPE_ROWS.includes(rows);
    const why = (rowHit ? 'rows ' + rows : '') + (fields.length ? (rowHit ? ', ' : '') + 'fields ' + fields.join('/') + (Number.isFinite(total) ? ' (total ' + total + ')' : '') : '');
    const sig = rows + ':' + open.map((o) => String(o && o.id !== undefined && o.id !== null ? o.id : '?')).sort().join(',');
    const prev = S.ordersShapeGuard && typeof S.ordersShapeGuard === 'object' ? S.ordersShapeGuard : null;
    if (!why) {
      if (prev && prev.frozen) diagTrace('orders', 'orders-read shape guard: normal read (' + rows + ' rows) - new placements resume');
      S.ordersShapeGuard = { frozen: false, why: '', sig, at: now, n: prev ? Number(prev.n) || 0 : 0, agreedAt: 0 };
      return S.ordersShapeGuard;
    }
    const truncated = Number.isFinite(total) && total > rows;
    const agree = !!prev && !!prev.why && prev.sig === sig && now - (Number(prev.at) || 0) >= V164_SHAPE_AGREE_MIN_MS && !truncated;
    const n = (prev ? Number(prev.n) || 0 : 0) + (agree || (prev && prev.why && prev.sig === sig) ? 0 : 1);
    S.ordersShapeGuard = { frozen: !agree, why, sig, at: prev && prev.why && prev.sig === sig ? Number(prev.at) || now : now, n, agreedAt: agree ? (prev.agreedAt || now) : 0, total: Number.isFinite(total) ? total : null };
    if (!agree && !(prev && prev.frozen && prev.sig === sig)) diagTrace('orders', 'orders-read shape guard: ' + why + (truncated ? ' - total ' + total + ' > ' + rows + ' rows (paged list)' : '') + ' - new placements frozen until a second read agrees');
    else if (agree && prev.frozen) diagTrace('orders', 'orders-read shape guard: second read agrees (' + why + ', same ' + rows + ' open ids) - new placements resume');
    return S.ordersShapeGuard;
  }
  function v164ShapeFrozen() { const g = S.ordersShapeGuard; return g && g.frozen ? String(g.why || 'unverified shape') : ''; }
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
    for (const [id, a] of cache) { const e = aucEndsAt(a); if (Number.isFinite(e) ? e < now - 60000 : now - (Number(a && a._at) || 0) > AUC_NOEND_TTL_MS) cache.delete(id); }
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
    if (path === '/api/wallet' || data.wallet) { updateWallet(data.wallet || data); try { v161AucSettleWallet(now); } catch (e) { diagError('aucSettle', e); } }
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
        const prevOpen = S.ordersAt > 0 && Array.isArray(S.openOrders) ? S.openOrders.slice() : null;
        S.openOrders = mergePendingOrders(open.filter(isOpenBuyOrder), data, now);
        if (prevOpen) noteOrderVanish(prevOpen, S.openOrders, data.closed, now);
        S.ordersAt = now;
        S.ordersNeedSync = false;
        S.obs.lastOrderSyncAt = now;
        const sg = v164OrdersShapeCheck(data, open, now);   // v16.4.0 (U7)
        S.ordersShape = { open: open.length, buy: S.openOrders.length, closed: Array.isArray(data.closed) ? data.closed.length : -1, suspect: sg.why, frozen: sg.frozen };
      } else {
        S.ordersShape = { bad: Object.keys(data).slice(0, 8).join(',') };
      }
      noteOrderFills(data);
    }
    if (path === '/api/market/bids') { S.marketBids = data; S.bidsAt = now; }
    if (path === '/api/market/auctions/mine' && data && typeof data === 'object' && !Array.isArray(data)) { try { teleIngestAuctionsMine(data, now); } catch (e) { diagError('aucMine', e); } }   // DD99/DD130: settlement + unsold misses, mine only
    if (path === '/api/market/auctions' || path === '/api/market/auctions/mine') {
      const list = Array.isArray(data.auctions) ? data.auctions : (Array.isArray(data.items) ? data.items : (Array.isArray(data) ? data : null));
      if (list) { ingestAuctionRows(list, path, url, now); if (path === '/api/market/auctions/mine') GDH().noteMyAuctions(list, now); }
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
      riqPut(String(data.item), {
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
      // v16.1: keep the sale tape of every Legendary Icon print the page itself opened (seller-flow ranking survives reloads).
      if (/^plain\|\d+\|icon\|1$/.test(String(data.item))) { try { v161NoteIconTape(String(data.item), S.recentItemQuotes.get(String(data.item)), now); } catch (e) { diagError('iconFlow', e); } }
    }
    // v15.2.0: free Daily Orbs widget state (site header: GET /api/daily-orbs -> { claimed, streak, amount }; the Claim button POSTs it).
    if (path === '/api/daily-orbs') ingestDailyOrbsReply(method, data, now);   // v16 (DD135 V16-D1): server confirmation sets claimSrc/src for executeDailyOrbs
    // v15.2.0: pack catalog (Home page GET /api/packs) - only used to find the FREE Daily pack (id daily, price 0, daily:true).
    if (path === '/api/packs' && method === 'GET' && Array.isArray(data)) { S.packs = data.filter((p) => p && typeof p === 'object' && p.id); S.packsAt = now; }
    if (method === 'POST' && /^\/api\/packs\/daily\/open$/.test(path) && !data.error) {
      S.daily.packOpenedAt = now;
      rollDayIfNeeded(now); S.day.dailyPacks = (Number(S.day.dailyPacks) || 0) + 1; saveDay();
      noteDailyPackOpened(now);   // v16: UTC-day pack counter + persisted daily state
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

  function checkOutboundInterlock(path, method, init, url, pre) {
    if (pre && pre.why) return pre.why;   // DD82: fail-closed Zorin body verdict / malformed path, computed by the hook (any method)
    if (method !== 'POST') return null;
    let body = null;
    try {
      if (pre && pre.obj) body = pre.obj;   // DD82: any body type (string / URLSearchParams / FormData / buffer), parsed once
      else if (typeof init?.body === 'string' && init.body) body = JSON.parse(init.body);
    } catch (_) { body = null; }

    // v15.2.0: the script itself never opens a paid pack (blocked while it is executing a step, S.busy). David's own manual
    // pack opens (S.busy false) pass - v15.0.0-15.1.0 blocked his "Open \u00b7 75" / bulk opens too. A scripted free open must be price 0.
    if (/^\/api\/packs\/[^/]+\/open/.test(path)) {
      // v16.0.0 (ADV-PAID-SPOOF): a scripted open is free only when the URL path id AND any body.pack id are both free packs.
      const pathPackId = (/^\/api\/packs\/([^/]+)\/open/.exec(path) || [])[1] || '';
      const bodyPackId = body && body.pack !== undefined && body.pack !== null ? String(body.pack) : null;
      const freePack = /^(daily|discord-5000)$/i.test(pathPackId) && (bodyPackId === null || /^(daily|discord-5000)$/i.test(bodyPackId));
      if (S.busy && !(() => { try { return GDH().busyStale(Date.now()) === true; } catch (_) { return false; } })() && paidPacksOff() && !freePack) {   // DD83: fail-closed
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
        if ((S.busy || GDH().zombieActive()) && !armed) return 'blocked by GD Opener: unarmed order cancel during an automated step';
      } }
    if (path === '/api/market/orders' && (S.busy || GDH().zombieActive()) && !S.orderArm) return 'blocked by GD Opener: unarmed buy order during an automated step';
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
      if ((() => { try { return GDH().aucFullForArm(S.aucListArm) === true; } catch (_) { return (S.day.aucListed || 0) >= AUC_DAY_CAP; } })()) return 'blocked by GD Opener: 4 auctions/day ET cap reached';   // DD83: fail-closed
      if (Date.now() > S.aucListArm.until) return 'blocked by GD Opener: expired auction list arm';
    }
    return null;
  }

  // ===== v16 splice: dd82_hardened_io_snippet.js (DD82, wired in place by DD130) =====
  // dd82_hardened_io_snippet.js - Deep Dive 82 (Dec 23 2026) drop-in for GachaGD v16.0.0.
  // Hardened fetch-hook & IO guards. Fixes the 5 DD36 IO/security gap families:
  //   (1) ZORIN-REQ / ZORIN-BODY  fail-closed Zorin lock for string / Request / URLSearchParams / Blob / FormData /
  //       ArrayBuffer / TypedArray / DataView / stream bodies on every sell / list / trade / quick-sell path.
  //   (2) PATH-NORM               canonical URL path normalizer (safe decode loop, // collapse, lowercase, trailing /, dot segments).
  //   (3) OOO-MINE / OOO-HOLD / PARTIAL-HOLD / OOO-MKT / OOO-WALLET  monotonic request epochs + mutation fences + shrink guard.
  //   (4) WAL-DEC / WAL-SUFFIX / WAL-PLAUS / BAR-NULL / BAR-COPY   strict orb-text parser, plausibility gate, null-not-0 bar reader.
  //   (5) CLOSE-UNDATED / CLOSE-REPLAY / CLOSE-TIME / MIDNIGHT-GAP  per-order unit fill ledger (time-pruned, no 300-id FIFO), ET-day safe.
  // Paste gdHardenedIO at the /*__GDIO_CORE__*/ marker inside the userscript IIFE. Pure module: it never calls fetch or
  // any other network API itself; the only network call is the page's own request passed through origFetch by the hook.
  // ═══════════════════════════════════════════════════════════════════════════
  function gdHardenedIO(env) {
    'use strict';
    const E = env || {};
    const nowMs = typeof E.now === 'function' ? E.now : () => Date.now();
    const ZKEY = String(E.zorinKey);
    const ZUID = String(E.zorinUid).toLowerCase();
    const ZNEEDLES = [ZKEY, ZUID, ZUID.replace(/-/g, ''), 'zorin'];
    const etDayKey = typeof E.etDayKey === 'function' ? E.etDayKey : (ts) => {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ts));
      const g = (t) => (p.find((x) => x.type === t) || {}).value;
      return g('year') + '-' + g('month') + '-' + g('day');
    };
    const census = { blocked: {}, stale: {}, walletRejects: 0, barNull: 0, shrinkRejects: 0, malformed: 0 };
    const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
    const tagOf = (v) => Object.prototype.toString.call(v).slice(8, -1);

    // ─── (2) canonical path ───────────────────────────────────────────────
    function safeDecode(s) {
      let cur = String(s);
      for (let i = 0; i < 4; i++) {
        if (!/%[0-9a-f]{2}/i.test(cur)) return { s: cur, ok: true };
        let next;
        try { next = decodeURIComponent(cur); } catch (_) { return { s: cur, ok: false }; }
        if (next === cur) return { s: cur, ok: true };
        cur = next;
      }
      return { s: cur, ok: !/%[0-9a-f]{2}/i.test(cur) };
    }
    function resolveDots(p) {
      const out = [];
      for (const seg of p.split('/')) {
        if (seg === '.' || seg === '') continue;
        if (seg === '..') { out.pop(); continue; }
        out.push(seg);
      }
      return '/' + out.join('/');
    }
    // canonUrl(input) -> { url, host, path (lowercase canonical), pathCase (canonical, original case for ids), ok }
    function canonUrl(input) {
      let raw = '';
      try {
        if (typeof input === 'string') raw = input;
        else if (input && typeof input === 'object' && typeof input.url === 'string') raw = input.url;
        else if (input && typeof input === 'object' && typeof input.href === 'string') raw = input.href;
        else raw = String(input);
      } catch (_) { raw = ''; }
      let host = '', pathname = '', search = '';
      try {
        const base = (E.win && E.win.location && E.win.location.href) || 'https://gachagd.com/';
        const u = new URL(raw, base);
        host = u.host.toLowerCase(); pathname = u.pathname; search = u.search;
      } catch (_) {
        const m = /^(?:[a-z]+:)?\/\/([^/?#]*)([^?#]*)(\?[^#]*)?/i.exec(raw) || [];
        host = String(m[1] || '').toLowerCase(); pathname = m[2] !== undefined ? m[2] : raw.split(/[?#]/)[0]; search = m[3] || '';
      }
      const d = safeDecode(pathname.replace(/\\/g, '/'));
      let pc = resolveDots(d.s.replace(/[\u0000-\u001f\s]+$/g, '').replace(/;[^/]*/g, ''));
      if (pc.length > 1) pc = pc.replace(/\/+$/, '');
      const ok = d.ok && !/[\u0000-\u001f]/.test(d.s);
      if (!ok) census.malformed++;
      return { url: raw, host, path: pc.toLowerCase(), pathCase: pc, search, ok };
    }
    function methodOf(input, init) {
      let m = '';
      try { m = (init && init.method) || (input && typeof input === 'object' && input.method) || 'GET'; } catch (_) { m = 'GET'; }
      return String(m).trim().toUpperCase() || 'GET';
    }
    const isMutating = (m) => !(m === 'GET' || m === 'HEAD' || m === 'OPTIONS');

    // ─── (1) synchronous body reader (never awaits, never consumes the body) ──
    function bytesToText(u8) { try { return new TextDecoder('utf-8').decode(u8); } catch (_) { return null; } }
    function readBodySync(input, init) {
      let body, fromRequest = false;
      if (init && typeof init === 'object' && Object.prototype.hasOwnProperty.call(init, 'body')) body = init.body;
      else if (input && typeof input === 'object' && typeof input.url === 'string') { fromRequest = true; try { body = input.body; } catch (_) { body = {}; } }
      if (body === undefined || body === null) return { kind: 'none', text: '', readable: true };
      if (fromRequest) return { kind: 'request', text: null, readable: false };     // Request streams cannot be read synchronously
      if (typeof body === 'string') return { kind: 'string', text: body, readable: true };
      if (typeof body === 'number' || typeof body === 'boolean') return { kind: 'scalar', text: String(body), readable: true };
      const tag = tagOf(body);
      try {
        if (tag === 'URLSearchParams') return { kind: 'usp', text: body.toString(), readable: true };
        if (tag === 'ArrayBuffer' || tag === 'SharedArrayBuffer') { const t = bytesToText(new Uint8Array(body)); return { kind: 'buffer', text: t, readable: t !== null }; }
        if (ArrayBuffer.isView(body)) { const t = bytesToText(new Uint8Array(body.buffer, body.byteOffset, body.byteLength)); return { kind: 'view', text: t, readable: t !== null }; }
        if (tag === 'FormData') {
          const parts = []; let readable = true;
          for (const [k, v] of body.entries()) { if (typeof v === 'string') parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); else { readable = false; parts.push(encodeURIComponent(k) + '=<blob>'); } }
          return { kind: 'form', text: parts.join('&'), readable };
        }
        if (tag === 'Blob' || tag === 'File') return { kind: 'blob', text: null, readable: false };
      } catch (_) { return { kind: 'error', text: null, readable: false }; }
      return { kind: 'opaque:' + tag, text: null, readable: false };       // ReadableStream / unknown object
    }
    function bodyObject(info) {
      if (!info || !info.readable || info.text === null) return null;
      const t = String(info.text).trim();
      if (!t) return null;
      if (info.kind === 'usp' || info.kind === 'form' || (t[0] !== '{' && t[0] !== '[' && /^[^=&\s]+=/.test(t))) {
        const o = {};
        try { for (const [k, v] of new URLSearchParams(t)) { if (o[k] === undefined) o[k] = v; else o[k] = [].concat(o[k], v); } } catch (_) { return null; }
        return o;
      }
      try { const j = JSON.parse(t); return j && typeof j === 'object' ? j : null; } catch (_) { return null; }
    }
    function mentionsZorin(text) {
      if (text === null || text === undefined) return false;
      const variants = [String(text)];
      const d = safeDecode(String(text).replace(/\+/g, ' ')); variants.push(d.s);
      try { const j = JSON.parse(String(text)); variants.push(JSON.stringify(j)); } catch (_) {}
      for (const v of variants) { const l = v.toLowerCase(); if (ZNEEDLES.some((n) => l.includes(n))) return true; }
      return false;
    }
    // Paths where a body can never move a card out of the account.
    const READONLY_RE = /^\/api\/market\/(quote|spec-quote|sale-quote|fill-quote|prices)(\/|$)/;
    const BID_RE = /^\/api\/market\/auctions\/[^/]+\/bid$/;
    // Namespaces where a POST can dispose of a card (sell / quick-sell / sell-now / sale / auction list / trade / trade-in / p2p / gift).
    const CARD_NS_RE = /^\/api\/(cards|market|trade|trades|trade-in|tradein|offers|p2p|gift|gifts|auctions|collection|holdings|inventory|craft|burn|recycle)(\/|$)/;
    // zorinVerdict(path, method, info, search) -> null (pass) or a block reason. Fail-closed: unreadable body on a card path blocks.
    function zorinVerdict(path, method, info, search) {
      if (!isMutating(method)) return null;
      if (READONLY_RE.test(path) || BID_RE.test(path)) return null;
      const obj = bodyObject(info);
      const named = mentionsZorin(info && info.text) || mentionsZorin(search || '');
      if (named) {
        if (path === '/api/market/buy' && obj && !obj.uid && !obj.uids) return null;
        if (path === '/api/market/orders' && obj && String(obj.side || '').toLowerCase() === 'buy' && !(obj.uid || obj.uids || obj.groups)) return null;
        return 'blocked by GD Opener: Zorin protection lock';
      }
      if (info && !info.readable && CARD_NS_RE.test(path)) return 'blocked by GD Opener: Zorin lock fail-closed (unreadable ' + info.kind + ' body)';
      return null;
    }

    // ─── (3) monotonic request epochs ─────────────────────────────────────
    let seq = 0;
    const lastApplied = { orders: 0, holdings: 0, browse: 0, wallet: 0 };
    const fence = { orders: 0, holdings: 0, browse: 0, wallet: 0 };
    function readKindOf(path, method) {
      if (method !== 'GET') return null;
      if (path === '/api/market/mine') return 'orders';
      if (path === '/api/holdings' || path === '/api/collection') return 'holdings';
      if (path === '/api/market') return 'browse';
      if (path === '/api/wallet') return 'wallet';
      return null;
    }
    // Which cached views a completed mutation invalidates (any reply whose request started before the fence is stale).
    function mutationKindsOf(path, method) {
      if (!isMutating(method)) return [];
      if (/^\/api\/market\/orders(\/[^/]+\/cancel)?$/.test(path)) return ['orders', 'wallet'];
      if (/^\/api\/(cards\/sell|market\/sale|market\/sell-now)$/.test(path)) return ['holdings', 'wallet', 'browse'];
      if (path === '/api/market/buy' || /^\/api\/market\/listings\/[^/]+\/buy$/.test(path)) return ['holdings', 'wallet', 'browse'];
      if (path === '/api/market/auctions' || BID_RE.test(path)) return ['holdings', 'wallet'];
      if (/^\/api\/packs\/[^/]+\/open$/.test(path) || path === '/api/daily-orbs' || /^\/api\/daily-orbs\//.test(path)) return ['holdings', 'wallet'];
      if (CARD_NS_RE.test(path)) return ['holdings', 'wallet', 'orders'];
      return [];
    }
    const epochs = {
      begin() { return ++seq; },
      mutated(kinds) { const s = ++seq; for (const k of kinds || []) if (k in fence) fence[k] = s; return s; },
      // A reply is fresh only if its request started after the newest applied reply of that kind AND after every
      // completed mutation that changes that view. accept() records it; peek() checks without recording (async re-check).
      peek(kind, ep) { if (!(kind in lastApplied) || !(ep > 0)) return true; return ep > lastApplied[kind] && ep > fence[kind]; },
      accept(kind, ep) {
        if (!(kind in lastApplied) || !(ep > 0)) return true;
        if (ep > lastApplied[kind] && ep > fence[kind]) { lastApplied[kind] = ep; return true; }
        bump(census.stale, kind); return false;
      },
      snapshot() { return { seq, lastApplied: Object.assign({}, lastApplied), fence: Object.assign({}, fence) }; },
    };
    // Holdings shrink guard: a reply that drops more copies than recorded disposals explain is held back until the same
    // total is confirmed by a second, later read >= 60 s apart (never stuck forever, never published on a single partial read).
    let shrinkPending = null;
    function holdingsReplyOk(prevTotal, nextTotal, missingVersions, disposedSince, completeNow) {
      if (completeNow && missingVersions > 0) { census.shrinkRejects++; return { ok: false, why: 'missing-versions' }; }
      const prev = Number(prevTotal) || 0, next = Number(nextTotal) || 0, gone = Math.max(0, Number(disposedSince) || 0);
      if (!completeNow || prev <= 0) { shrinkPending = null; return { ok: true }; }
      const allowed = gone + Math.max(5, Math.ceil(prev * 0.05));
      if (prev - next <= allowed) { shrinkPending = null; return { ok: true }; }
      const t = nowMs();
      if (shrinkPending && shrinkPending.total === next && t - shrinkPending.at >= 60000) { shrinkPending = null; return { ok: true, why: 'confirmed-shrink' }; }
      if (!shrinkPending || shrinkPending.total !== next) shrinkPending = { total: next, at: t };
      census.shrinkRejects++;
      return { ok: false, why: 'shrink ' + prev + '->' + next + ' (allowed ' + allowed + ')' };
    }

    // ─── (4) strict orb text parser + plausibility + action bar ───────────
    // parseOrbText("4,731.26") -> 4731, "4.7k" -> 4700, "1.2M" -> 1200000, "4,731 +1,200/h" -> 4731, "" -> null.
    function parseOrbText(s) {
      if (s === null || s === undefined) return null;
      const t = String(s).replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\u2212/g, '-');
      const m = /(^|[^\d.,])(\d{1,3}(?:,\d{3})+|\d{1,3}(?: \d{3})+(?!\d)|\d+)(?:\.(\d+))?\s*([kKmM])?(?![a-zA-Z])/.exec(' ' + t);
      if (!m) return null;
      const lead = m[1];
      if (lead === '-') return null;
      const after = (' ' + t).slice(m.index + m[0].length);
      if (/^\d|^,\d/.test(after)) return null;                 // malformed grouping such as "4,7311" -> fail closed
      const intPart = Number(m[2].replace(/[ ,]/g, ''));
      const frac = m[3] ? Number('0.' + m[3]) : 0;
      let v = intPart + frac;
      const suf = (m[4] || '').toLowerCase();
      if (suf === 'k') v *= 1e3; else if (suf === 'm') v *= 1e6;
      if (!Number.isFinite(v) || v < 0) return null;
      return Math.floor(v + 1e-9);
    }
    // Header wallet gate: prev = last accepted wallet { balance, pending, cap, perHour, at }. Returns { ok, balance, patch } where
    // patch keeps pending / cap / perHour from the last API wallet (a scrape never zeroes pending).
    let walletPending = null;
    function acceptHeaderWallet(text, prev) {
      const n = parseOrbText(text);
      if (n === null) { census.walletRejects++; return { ok: false, why: 'unparsed' }; }
      const p = prev && Number.isFinite(Number(prev.balance)) ? Number(prev.balance) : null;
      const t = nowMs();
      const keep = prev ? { pending: prev.pending, cap: prev.cap, perHour: prev.perHour } : {};
      const HARD_MAX = Number(E.walletHardMax) || 2000000;
      let implausible = n > HARD_MAX;
      if (p !== null && p > 0 && !implausible) {
        const ratio = n / p;
        const sepArtifact = [10, 100, 1000].some((r) => Math.abs(ratio - r) / r < 0.03 || Math.abs(ratio - 1 / r) / (1 / r) < 0.03);
        const dtH = Math.max(0, (t - (Number(prev.at) || t)) / 3600000);
        const maxUp = Math.max(20000, p * 3) + (Number(prev.perHour) || 1000) * dtH;
        implausible = sepArtifact || n - p > maxUp;
      }
      if (implausible) {
        // Accept only if three later reads agree within 1 % across >= 30 s (a real big sale settles; a mis-scrape flickers).
        if (walletPending && Math.abs(walletPending.n - n) <= Math.max(1, n * 0.01)) { walletPending.hits++; } else walletPending = { n, hits: 1, at: t };
        if (walletPending.hits >= 3 && t - walletPending.at >= 30000) { walletPending = null; return { ok: true, balance: n, patch: Object.assign({ balance: n }, keep), why: 'confirmed' }; }
        census.walletRejects++;
        return { ok: false, why: 'implausible ' + n + ' vs ' + p };
      }
      walletPending = null;
      return { ok: true, balance: n, patch: Object.assign({ balance: n }, keep) };
    }
    const BAR_RE = /(^|\D)(\d[\d,]*)\s+to\s+buy\s+orders?\b/i;
    // barText: the action bar's text, or null when the bar is missing / detached. Never reads outside the bar.
    function buyOrderCountFromBar(barText) {
      if (barText === null || barText === undefined) { census.barNull++; return null; }
      const m = BAR_RE.exec(String(barText));
      if (!m) { census.barNull++; return null; }
      const n = Number(m[2].replace(/,/g, ''));
      return Number.isFinite(n) ? n : null;
    }

    // ─── (5) fill ledger: per-order counted units, time-pruned (no id-count FIFO) ─
    const LEDGER_KEY = E.ledgerKey || 'gdao:v16:fills';
    const KEEP_MS = 9 * 86400000;
    const store = E.store || null;
    let L = { ids: {}, days: {} };
    try { const raw = store && store.getItem(LEDGER_KEY); if (raw) { const j = JSON.parse(raw); if (j && typeof j.ids === 'object' && typeof j.days === 'object') L = j; } } catch (_) { L = { ids: {}, days: {} }; }
    function saveLedger() { try { if (store) store.setItem(LEDGER_KEY, JSON.stringify(L)); } catch (_) {} }
    function tsOf(v) { if (typeof v === 'number' && Number.isFinite(v)) return v; const n = Date.parse(v || ''); return Number.isFinite(n) ? n : 0; }
    function dayRec(k) { return L.days[k] || (L.days[k] = { fillUnits: 0, filled: 0, expired: 0, failed: 0, cancelled: 0, orbs: 0 }); }
    function closedStatus(o) {
      const st = String(o.status || '').toLowerCase();
      if (st === 'canceled' || st === 'cancelled') return 'cancelled';
      if (st === 'filled' || st === 'expired' || st === 'failed') return st;
      return (Number(o.filled) || 0) >= (Number(o.qty) || 1) ? 'filled' : (st || 'unknown');
    }
    // ingestOrders({ open, closed }) -> { newUnits: [{ id, units, day, at, price }], closures: n }
    function ingestOrders(data) {
      const t = nowMs(); const out = { newUnits: [], closures: 0 };
      const seenRow = (o) => o && typeof o === 'object' && String(o.side || 'buy') === 'buy' && o.id !== undefined && o.id !== null;
      const credit = (id, o, units, at) => { const day = etDayKey(at); const d = dayRec(day); d.fillUnits += units; d.orbs += units * (Number(o.price) || 0); out.newUnits.push({ id, units, day, at, price: Number(o.price) || 0 }); };
      for (const o of (data && Array.isArray(data.open) ? data.open : [])) {
        if (!seenRow(o)) continue;
        const id = String(o.id); const f = Math.max(0, Number(o.filled) || 0);
        const rec = L.ids[id] || (L.ids[id] = { u: 0, first: t, z: 0, st: '' });
        rec.seen = t;
        if (f > rec.u) { const at = Math.min(t, tsOf(o.lastFillAt) || tsOf(o.updatedAt) || t); credit(id, o, f - rec.u, at); rec.u = f; }
      }
      for (const o of (data && Array.isArray(data.closed) ? data.closed : [])) {
        if (!seenRow(o)) continue;
        const id = String(o.id); const f = Math.max(0, Number(o.filled) || 0);
        const z = Math.min(t, tsOf(o.closedAt) || tsOf(o.updatedAt) || tsOf(o.createdAt) || tsOf(o.created));
        let rec = L.ids[id];
        if (!z) { if (!rec) L.ids[id] = { u: f, first: t, z: 0, st: 'undated', seen: t }; continue; }   // no timestamp at all: record, never count
        if (!rec) rec = L.ids[id] = { u: 0, first: t, z: 0, st: '' };
        rec.seen = t;
        if (f > rec.u) { credit(id, o, f - rec.u, z); rec.u = f; }
        if (!rec.st || rec.st === 'undated') {
          rec.st = closedStatus(o); rec.z = z; out.closures++;
          const d = dayRec(etDayKey(z));
          if (rec.st === 'filled') d.filled++; else if (rec.st === 'expired') d.expired++; else if (rec.st === 'failed') d.failed++; else if (rec.st === 'cancelled') d.cancelled++;
        }
      }
      // Prune by age only: an id leaves the ledger once both its closure and its last sighting are > 9 days old. A row that
      // reappears after pruning is dated from its own timestamps, so it lands on its own (old) ET day, never today.
      for (const id of Object.keys(L.ids)) { const r = L.ids[id]; if (t - Math.max(Number(r.seen) || 0, Number(r.z) || 0, Number(r.first) || 0) > KEEP_MS) delete L.ids[id]; }
      const minDay = etDayKey(t - KEEP_MS);
      for (const k of Object.keys(L.days)) if (k < minDay) delete L.days[k];
      saveLedger();
      return out;
    }
    function dayStats(k) { return Object.assign({ fillUnits: 0, filled: 0, expired: 0, failed: 0, cancelled: 0, orbs: 0 }, L.days[k || etDayKey(nowMs())] || {}); }

    // ─── fetch hook ───────────────────────────────────────────────────────

    return {
      canonUrl, safeDecode, methodOf, isMutating, readBodySync, bodyObject, mentionsZorin, zorinVerdict,
      epochs, readKindOf, mutationKindsOf, holdingsReplyOk,
      parseOrbText, acceptHeaderWallet, buyOrderCountFromBar,
      ingestOrders, dayStats, ledgerSize: () => Object.keys(L.ids).length,
      census,
    };
  }


  const IO = gdHardenedIO({ zorinKey: AUC_NEVER_KEY, zorinUid: AUC_NEVER_UID, win: window, now: () => Date.now(), etDayKey: (t) => etDayKey(t), store: null });
  // ===== end dd82 =====
  const origFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
  if (origFetch && !window.__gdV15FetchHooked) {
    window.__gdV15FetchHooked = true;
    window.fetch = function (input, init) {
      let url = '', method = 'GET';
      try {
        url = typeof input === 'string' ? input : (input && input.url) || String(input);
        method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      } catch (_) {}
      let pre = null;
      try { const c = IO.canonUrl(input); const info = IO.readBodySync(input, init); pre = { path: c.path, pathCase: c.pathCase, search: c.search, ok: c.ok, method, body: info, obj: IO.bodyObject(info), epoch: 0 }; } catch (_) { pre = null; }
      const path = pre ? pre.path : url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];   // DD82 PATH-NORM: canonical (decoded, dot-resolved, lowercased)
      if (pre) { try { pre.why = (method !== 'GET' && method !== 'HEAD' && !pre.ok && /^\/api(\/|$)/.test(pre.path)) ? 'blocked by GD Opener: malformed request path' : IO.zorinVerdict(pre.path, method, pre.body, pre.search); } catch (_) { pre.why = method === 'GET' || method === 'HEAD' ? null : 'blocked by GD Opener: request could not be inspected'; } }   // DD82 ZORIN-REQ/BODY
      else if (method !== 'GET' && method !== 'HEAD') pre = { why: 'blocked by GD Opener: request could not be inspected' };
      const blockWhy = checkOutboundInterlock(path, method, init, url, pre);
      if (blockWhy) { try { const nk = path.replace(/\/[0-9a-f-]{6,}|\/\d+/gi, '/:id'); IO.census.blocked[nk] = (IO.census.blocked[nk] || 0) + 1; } catch (_) {} }   // DD118 N6: id-normalised key
      if (blockWhy) {
        S.interlockBlocked++;
        if (path === '/api/market/auctions' && method === 'POST' && S.aucListArm && S.aucListArm.tok) GDH().rollback(S.aucListArm.tok, blockWhy);
        warn(blockWhy);
        return Promise.reject(new TypeError(blockWhy));
      }
      let reqBody = '';
      try { reqBody = typeof init?.body === 'string' ? init.body : ''; } catch (_) { reqBody = ''; }
      const aucTok = path === '/api/market/auctions' && method === 'POST' && S.aucListArm ? S.aucListArm.tok || null : null;
      const ep = IO.epochs.begin();
      const mk = IO.mutationKindsOf(path, method);
      const p = origFetch(input, init);
      if (p && typeof p.then === 'function' && path.startsWith('/api/')) {
        p.then((res) => {
          try {
            if (mk.length && res && res.ok) IO.epochs.mutated(mk);
            if (aucTok) { const st = res ? Number(res.status) || 0 : 0; if (res && res.ok && typeof res.clone === 'function') res.clone().json().then((j) => GDH().onAuctionPost(aucTok, true, st, j)).catch(() => GDH().onAuctionPost(aucTok, true, st, null)); else GDH().onAuctionPost(aucTok, false, st, null); }
            if (path === '/api/market/orders' && method === 'POST') noteOrderPost(res, reqBody);
            if (method === 'POST' && /^\/api\/market\/orders\/[^/]+\/cancel$/.test(path)) noteOrderCancel(pre && pre.pathCase ? pre.pathCase : path, res);
            if (res && Number(res.status) === 429) noteRateLimit(path, Date.now());   // v16.0.0 G82/G83: passive 429 census + backoff
            if (!res || !res.ok || typeof res.clone !== 'function') return;
            const rk = IO.readKindOf(path, method);
            res.clone().json().then((j) => { if (rk && !IO.epochs.accept(rk, ep)) return; ingestPassiveJson(path, method, j, url); }).catch(() => {});   // DD82 OOO-*: an older read never overwrites a newer one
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
    { id: 'leg-icon',      set: 'any',         setLbl: 'Any',           rarity: 'legendary', combo: 'icon',          verLbl: 'Icon',           diff: 'Extreme', qs: 2250, pts: cardBasePts({ rarity: 'legendary', modifiers: ['icon'] }),           generic: false, targeted: true,  tier: 1 },
    { id: 'em-leg-fa',     set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'legendary', combo: 'full-art',      verLbl: 'Full art',       diff: 'Easy',    qs: 450,  pts: cardBasePts({ rarity: 'legendary', modifiers: ['full-art'] }),       generic: true,  targeted: true,  tier: 1, noTopBid: 540 },
    { id: 'em-leg-holo',   set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'legendary', combo: 'foil',          verLbl: 'Foil',           diff: 'Easy',    qs: 375,  pts: cardBasePts({ rarity: 'legendary', modifiers: ['foil'] }),           generic: true,  targeted: true,  tier: 1, noTopBid: 495 },
    { id: 'em-myth-std',   set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'mythic',    combo: '',              verLbl: 'Standard',       diff: 'Easy',    qs: 375,  pts: cardBasePts({ rarity: 'mythic',    modifiers: [] }),                 generic: true,  targeted: true,  tier: 1 },
    { id: 'em-myth-foil',  set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'mythic',    combo: 'foil',          verLbl: 'Foil',           diff: 'Easy',    qs: 1875, pts: cardBasePts({ rarity: 'mythic',    modifiers: ['foil'] }),           generic: true,  targeted: true,  tier: 1, sparseMinClear: true },
    { id: 'em-myth-fa',    set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'mythic',    combo: 'full-art',      verLbl: 'Full art',       diff: 'Easy',    qs: 2250, pts: cardBasePts({ rarity: 'mythic',    modifiers: ['full-art'] }),       generic: true,  targeted: true,  tier: 1, sparseMinClear: true },
    { id: 'em-leg-ff',     set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'legendary', combo: 'foil+full-art', verLbl: 'Foil + Full art',diff: 'Easy',    qs: 2250, pts: cardBasePts({ rarity: 'legendary', modifiers: ['foil', 'full-art'] }), generic: true,  targeted: true,  tier: 2, sparseMinClear: true },
    { id: 'em-leg-std',    set: 'easy-medium', setLbl: 'Easy & Medium', rarity: 'legendary', combo: '',              verLbl: 'Standard',       diff: 'Easy',    qs: 75,   pts: cardBasePts({ rarity: 'legendary', modifiers: [] }),                 generic: false, targeted: true,  tier: 2, verifyPrintTop: true, targetedMax: 4 },
    { id: 'hi-leg-std',    set: 'hard-insane', setLbl: 'Hard & Insane', rarity: 'legendary', combo: '',              verLbl: 'Standard',       diff: 'Hard',    qs: 150,  pts: cardBasePts({ rarity: 'legendary', modifiers: [] }),                 generic: false, targeted: true,  tier: 2, verifyPrintTop: true },
  ];

  // v16.1.2: post-fill duplicate guard. A filled targeted (plain| / special|) buy order marks its exact unsigned print owned
  // right away: in S.holdingsByPrint / S.holdingsByKey, and in the persisted ledger S.obs.filledPrints (pk -> { at, gone }),
  // which survives a reload and a stale / partial Collection read for 24 h. Our own SBO / DQS disposal of the last copy sets gone.
  const FILLED_PRINT_MAX_AGE_MS = 24 * 3600000;
  const FILLED_PRINT_MAX = 200;
  function filledPrintLedger(now) {
    if (!S.obs || typeof S.obs !== 'object') S.obs = {};
    let m = S.obs.filledPrints;
    if (!m || typeof m !== 'object' || Array.isArray(m)) m = S.obs.filledPrints = {};
    const t = Number(now) || Date.now();
    const atOf = (pk) => Number(m[pk] && typeof m[pk] === 'object' ? m[pk].at : m[pk]) || 0;
    for (const pk of Object.keys(m)) {
      const at = atOf(pk);
      if (pk === '__proto__' || !(at > 0) || t - at > FILLED_PRINT_MAX_AGE_MS) delete m[pk];
    }
    const keys = Object.keys(m);
    if (keys.length > FILLED_PRINT_MAX) {
      keys.sort((a, b) => atOf(a) - atOf(b));
      for (const pk of keys.slice(0, keys.length - FILLED_PRINT_MAX)) delete m[pk];
    }
    return m;
  }
  // Exact print key "<key>:<rarity>:<combo>:-
  function targetedOrderPrintKey(o) {
    if (!o || typeof o.item !== 'string') return null;
    const p = o.item.split('|');
    if ((p[0] !== 'plain' && p[0] !== 'special') || !p[1]) return null;
    if (p.length >= 4 && Number(p[3]) > 1) return null;
    const combo = String(p[2] || '').split('+').filter(Boolean).map((x) => (x === 'holo' ? 'foil' : x)).join('+');
    const key = String(p[1]);
    let rarity = (o.card && typeof o.card.rarity === 'string' && o.card.rarity) || '';
    if (!rarity) { const b = BUY_BUCKETS.find((x) => x.targeted && x.combo === combo && orderMatchesBucket(o, x)); if (b) rarity = b.rarity; }
    if (!rarity) { const rs = [...new Set(BUY_BUCKETS.filter((x) => x.targeted && x.combo === combo).map((x) => x.rarity))]; if (rs.length === 1) rarity = rs[0]; }
    if (!rarity) { const owned = (Array.isArray(S.holdings) ? S.holdings : []).find((c) => c && String(c.key) === key && c.rarity); if (owned) rarity = owned.rarity; }
    if (!rarity) return null;
    return key + ':' + rarity + ':' + combo + ':-';
  }
  function creditFilledPrintToHoldings(pk) {
    if (!(S.holdingsByPrint instanceof Map)) S.holdingsByPrint = new Map();
    if (!(S.holdingsByKey instanceof Map)) S.holdingsByKey = new Map();
    if (S.holdingsByPrint.has(pk)) return;
    const bits = pk.split(':');
    S.holdingsByPrint.set(pk, { card: { key: bits[0], rarity: bits[1], modifiers: bits[2] ? bits[2].split('+') : [], name: bits[0], uid: 'fill:' + pk }, n: 1, filledLedger: true });
    S.holdingsByKey.set(bits[0], (Number(S.holdingsByKey.get(bits[0])) || 0) + 1);
  }
  const ledgerAt = (e) => Number(e && typeof e === 'object' ? e.at : e) || 0;
  const ledgerGone = (e) => !!(e && typeof e === 'object' && e.gone);
  function noteFilledPrint(pk, at, isNewFill) {
    if (!pk) return false;
    const now = Date.now();
    const m = filledPrintLedger(now);
    const e = m[pk];
    const t = Number(at) > 0 ? Math.min(now, Number(at)) : now;
    // Disposed by our own sale: only a fill that happened after the disposal marks it again.
    if (ledgerGone(e) && !(isNewFill && t > Number(e.gone))) return false;
    m[pk] = { at: ledgerGone(e) ? t : Math.max(ledgerAt(e), t), gone: 0 };
    creditFilledPrintToHoldings(pk);
    return true;
  }
  function isRecentlyFilledPrint(pk, now) {
    if (!pk) return false;
    const e = filledPrintLedger(now)[pk];
    return !!e && !ledgerGone(e);
  }
  // After any holdings rebuild: ledger prints still count as owned unless our own sale disposed them.
  function reapplyFilledPrints() {
    try {
      const m = filledPrintLedger(Date.now());
      for (const pk of Object.keys(m)) if (!ledgerGone(m[pk])) creditFilledPrintToHoldings(pk);
    } catch (_) {}
  }
  // Orders-tab rows: every targeted order with filled > 0 (new fill, or an already counted / closed filled row).
  function noteTargetedFillsOwned(data, seenBefore) {
    try {
      if (!data || typeof data !== 'object') return;
      const now = Date.now();
      const seen = seenBefore && typeof seenBefore === 'object' ? seenBefore : {};
      let changed = false;
      const rows = (Array.isArray(data.open) ? data.open.map((o) => [o, false]) : []).concat(Array.isArray(data.closed) ? data.closed.map((o) => [o, true]) : []);
      for (const [o, closed] of rows) {
        if (!o || typeof o !== 'object' || String(o.side || 'buy') !== 'buy') continue;
        const filled = Math.max(0, Math.floor(Number(o.filled) || 0));
        if (!(filled > 0)) continue;
        const pk = targetedOrderPrintKey(o);
        if (!pk) continue;
        const id = o.id === undefined || o.id === null ? '' : String(o.id);
        const known = id && Object.prototype.hasOwnProperty.call(seen, id);
        const isNewFill = known ? filled > Math.max(0, Math.floor(Number(seen[id]) || 0)) : false;
        let at = Date.parse(o.lastFillAt || '') || (closed ? Date.parse(o.closedAt || '') : 0) || Date.parse(o.updatedAt || '') || 0;
        if (!at && isNewFill) at = now;
        if (!at && !closed) at = Date.parse(o.createdAt || o.created || '') || 0;
        if (!at && known === false && closed) {
          // First sight of a closed filled row without a close time: only if it was created inside the horizon.
          at = Date.parse(o.createdAt || o.created || '') || 0;
        }
        if (!at) continue;                                   // undated old row: never guess it is recent
        if (now - at > FILLED_PRINT_MAX_AGE_MS) continue;     // older than the ledger horizon
        const before = JSON.stringify(filledPrintLedger(now)[pk] || null);
        const did = noteFilledPrint(pk, at, isNewFill || known === false);
        if (did && JSON.stringify(filledPrintLedger(now)[pk] || null) !== before) changed = true;
      }
      if (changed) saveObs();
    } catch (e) { try { diagError('filled-prints', e); } catch (_) {} }
  }
  // v15.3.0 per-level seller arrival constants r_combo (fills / level / hour), fitted on the Dec 23 2026 generic fills over the
  // 60 E/M zero-copy and 8 Extreme zero-copy icon levels; cfg.rCombo overrides per bucket id. No E/M golden supply exists (removed).
  const UNKNOWN_POOL_LEVELS = 10;
  const R_COMBO = { 'leg-icon': 0.012, 'em-leg-fa': 0.0032, 'em-leg-holo': 0.0097, 'em-myth-std': 0.003, 'em-myth-foil': 0.0024, 'em-myth-fa': 0.0008, 'em-leg-ff': 0.0005, 'em-leg-std': 0.004, 'hi-leg-std': 0.004 };
  function rComboOf(bucket) {
    const o = cfg.rCombo && typeof cfg.rCombo === 'object' ? Number(cfg.rCombo[bucket.id]) : NaN;
    return Number.isFinite(o) && o >= 0 ? o : (R_COMBO[bucket.id] || 0.002);
  }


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

  

  // v16.0.0 (DD12) cap guard: on at regen >= 4,400 (night 4,350), held until regen <= 4,200; capHits counts entries.
  function capGuardActive(now) {
    if (!cfg.capGuardOn) { S.capOn = false; return false; }
    const regen = S.wallet.regen || 0;
    const onAt = isNightEt(now) ? DRAIN_ON_REGEN - DRAIN_NIGHT_DELTA : DRAIN_ON_REGEN;
    if (regen >= onAt) {
      if (!S.capOn) { S.capOn = true; try { rollDayIfNeeded(now); S.day.capHits = (Number(S.day.capHits) || 0) + 1; saveDay(); } catch (_) {} }
    } else if (regen <= DRAIN_OFF_REGEN) S.capOn = false;
    return S.capOn === true;
  }
  // Pure core (no S, no DOM): the drain floor for a regen level.
  function v16DrainFloorAt(regen) {
    const r = Number(regen) || 0, P = DRAIN_FLOOR_PTS;
    if (r <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++) {
      if (r <= P[i][0]) { const a = P[i - 1], b = P[i]; return Math.max(OVF_HARD_MIN_PPO, a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0])); }
    }
    return Math.max(OVF_HARD_MIN_PPO, P[P.length - 1][1]);
  }
  // Pure core: both drain budgets for a wallet state st = { balance, regen, nonRegen, held, committed, largest, horizon }.
  //   hi (ppo >= 0.80): wallet - live bids - max(1,500, largest open order)   (lost-fill guard: the next fill stays payable; v16.1: no surplus cap)
  //   v16.0.2 (live 01:06:05 ET cap-guard drain bought QUA10 @ 765o with hi budget ~2,120o = wallet - largest open 2,356o; by 01:10
  //   the wallet 3,792o was below the 4,455o committed to 9 open orders): both budgets are capped by the surplus
  //   wallet - live bids - committed open orders, the same hard wallet rule v16.0.1 applies to new buy orders.
  //   lo (ppo <  0.80): max(surplus, wallet - reserve) while regen > off, reserve = max(4,250, bids + largest, committed + bids - horizon);
  //                     at regen >= 4,900 at least min(hi, non-regen + 800) so a buy can reach regen orbs (the site spends non-regen first).
  //   v16.0.3: both may also dip past the surplus by the 4,400 -> 4,900 overspend ramp below (floor: live bids + largest open order).
  function v16DrainBudgetsCore(st) {
    const bal = Math.max(0, Math.floor(Number(st.balance) || 0)), held = Math.max(0, Number(st.held) || 0);
    const largest = Math.max(0, Number(st.largest) || 0), committed = Math.max(0, Number(st.committed) || 0);
    const regen = Number(st.regen) || 0, nonRegen = Math.max(0, Number(st.nonRegen) || 0), horizon = Math.max(0, Number(st.horizon) || 0);
    const surplus = Math.max(0, bal - held - committed);
    // v16.1 (David 11:43 AM ET overspend + 12:32 PM ET duplicates top the wallet up): a >= 0.80/o buy may use the wallet down to live
    // bids + max(1,500, largest open order + 600) - the next fill stays payable and the drain never trips a DQS top-up by itself;
    // the v16.0.2 surplus cap now applies to sub-0.80 buys only.
    let hi = Math.max(0, bal - held - Math.max(DRAIN_KEEP_MIN, largest > 0 ? largest + V161_FILL_PAD : 0));
    const reserve = Math.max(DRAIN_TARGET_REGEN, held + largest + (largest > 0 ? V161_FILL_PAD : 0), committed + held - horizon);
    let lo = Math.max(0, bal - committed - held);
    if (regen > DRAIN_OFF_REGEN) lo = Math.max(lo, bal - reserve);
    if (regen >= DRAIN_UNPIN_REGEN) lo = Math.max(lo, Math.min(hi, nonRegen + DRAIN_UNPIN_EXTRA));
    lo = Math.max(0, Math.min(lo, hi, surplus));
    // v16.0.3 overspend ramp (David, Dec 24 2026 11:43 AM ET: let the drain overspend versus the orbs committed in the wallet).
    // v16.0.2 only dipped past the surplus at regen >= 4,900, so from 4,400 to 4,900 the drain sat at 0o whenever the wallet was
    // under the open orders (live 11:35-11:39 ET: wallet 4,607 < committed 4,876, budget 0) and then could buy only near the
    // 0.65/o pin floor. Non-regen orbs are spent first, so regen leaves the cap only after non-regen + DRAIN_UNPIN_EXTRA is spent.
    // From regen DRAIN_ON_REGEN (4,400) the drain may spend past the surplus: 0 at 4,400 ramping to DRAIN_UNPIN_EXTRA (800o) just
    // under 4,900, then the full unpin amount (non-regen + 800) at DRAIN_UNPIN_REGEN (4,900) as in v16.0.2. The early dip is small and
    // only takes high-floor buys (1.25/o at 4,400, 1.00/o at 4,600, 0.80/o at 4,750; e.g. 320o at 4,600, 560o at 4,750).
    // Never below live bids + the largest open order (the next fill stays payable); new buy orders still need cash >= committed + bid.
    if (regen >= DRAIN_ON_REGEN) {
      // Below the pin the dip is at most the ramped 800o (sale-funded non-regen orbs stay for the buy orders they were sold for).
      const unpinNeed = regen >= DRAIN_UNPIN_REGEN ? nonRegen + DRAIN_UNPIN_EXTRA
        : Math.floor(DRAIN_UNPIN_EXTRA * (regen - DRAIN_ON_REGEN) / (DRAIN_UNPIN_REGEN - DRAIN_ON_REGEN));
      if (surplus < unpinNeed) {
        const relief = Math.max(0, Math.min(unpinNeed, bal - held - largest - (largest > 0 ? V161_FILL_PAD : 0)));   // v16.1: + the fill pad
        hi = Math.max(hi, relief);
        lo = Math.max(lo, relief);
      }
    }
    // v16.1 (Pass 8): below the pin (regen < 4,900) the drain never pushes cash under committed - coverage; that would block the
    // next buy-order placement. At the pin, wasted regen wins and the v16.0.2 relief above stands.
    if (regen < DRAIN_UNPIN_REGEN && Number.isFinite(Number(st.cover))) {
      hi = Math.max(0, Math.min(hi, bal - held - Math.max(0, committed - Math.max(0, Number(st.cover)))));
      lo = Math.min(lo, hi);
    }
    // v16.1 band: while DQS / SBO keep the wallet at 4,000-4,200 for Icon fills, the drain only spends above 4,000 (cash), so a drain
    // buy never pulls orbs that a duplicate sale would then replace at a loss (sell -> drain loop). Below the pin only.
    // v16.1.1 (live 17:54 ET Dec 24: pinned 5,000/5,000 with a 2,356o Icon open, band left hi = 1,000o and Surplus Drain found nothing
    // >= 0.65/o under 1,000o): at regen >= 4,900 the band is lifted and >= 0.80/o buys may use the wallet down to live bids +
    // max(1,500, largest open order) - the lost-fill floor without the 600o pad (5,000 - 2,356 = 2,644o) - so the drain unpins regen
    // below 4,200 where cap guard turns off. With no band the v16.1 budgets are unchanged. Sub-0.80 buys keep their 1,000o per-buy cap (v16DrainBudgetForCore).
    if (regen >= DRAIN_UNPIN_REGEN && Number(st.band) > 0) {
      hi = Math.max(hi, Math.max(0, bal - held - Math.max(DRAIN_KEEP_MIN, largest)));
    } else if (Number(st.band) > 0) {
      hi = Math.max(0, Math.min(hi, bal - held - Number(st.band)));
      lo = Math.min(lo, hi);
    }
    // v16.4.0 (D2): quality-first budget for >= 1.15/o buys while cap guard is on - the wallet down to live bids + max(1,500, largest open
    // order), the lost-fill floor without the 600o pad, the band lifted; below the pin the coverage cap above still applies. The next open
    // fill stays payable (bal - held - price >= largest open order). Every other buy keeps hi / lo.
    let hiq = hi;
    if (st.capGuard === true) {
      let q = Math.max(0, bal - held - Math.max(DRAIN_KEEP_MIN, largest));
      if (regen < DRAIN_UNPIN_REGEN && Number.isFinite(Number(st.cover))) q = Math.max(0, Math.min(q, bal - held - Math.max(0, committed - Math.max(0, Number(st.cover)))));
      hiq = Math.max(hi, q);
    }
    return { hi, lo, reserve, hiq };
  }
  // Pure core: the budget one candidate may use (sub-0.80 buys are also capped at 1,000o per buy).
  function v16DrainBudgetForCore(b, ppo) { return ppo >= V164_DRAIN_Q_PPO && Number(b.hiq) > b.hi ? Number(b.hiq) : ppo >= DRAIN_HI_PPO ? b.hi : Math.min(b.lo, DRAIN_LOW_MAX_PRICE); }   // v16.4.0 (D2)
  // Pure core: '' when a buy of price for gain pts is allowed at this state, else the reason.
  function v16DrainBuyWhyCore(st, price, gain) {
    const p = Number(price) || 0, g = Number(gain) || 0;
    if (!(p > 0) || !(g > 0)) return 'no price / points';
    const ppo = g / p, floor = v16DrainFloorAt(st.regen);
    if (ppo < floor - 1e-9) return ppo.toFixed(2) + '/o below drain floor ' + floor.toFixed(2) + ' at regen ' + Math.round(Number(st.regen) || 0);
    if (ppo < DRAIN_HI_PPO && p > DRAIN_LOW_MAX_PRICE) return 'price ' + p + 'o above the ' + DRAIN_LOW_MAX_PRICE + 'o cap for sub-' + DRAIN_HI_PPO + '/o buys';
    const bud = v16DrainBudgetForCore(v16DrainBudgetsCore(st), ppo);
    if (p > bud) return 'price ' + p + 'o above drain budget ' + bud + 'o';
    return '';
  }
  function fundHorizonH() { return ((S.wallet.regen || 0) >= FUND_HIGH_AT_REGEN || diurnalPrefundActive(Date.now())) ? FUND_HORIZON_HIGH_H : FUND_HORIZON_H; }   // DD83: + DD9 pre-fund 4 h
  function fundHorizonOrbs() { return Math.round(Math.max(0, Math.min(2000, Number(S.wallet.perHour) || 0)) * fundHorizonH()); }
  function drainState() {
    const bal = Math.floor(S.wallet.balance || 0), regen = S.wallet.regen || 0;
    const nr = Number(S.wallet.nonRegen);
    return { balance: bal, regen, nonRegen: Number.isFinite(nr) ? nr : Math.max(0, bal - regen), held: heldBidsNotInBalance(), committed: committedOpenOrders(), largest: largestOpenOrderLeft(), horizon: fundHorizonOrbs(), cover: v161DrainCover(),
      band: cfg.saleCreditDirect === true && cfg.topupBandOn !== false && largestOpenOrderLeft() >= V161_BAND_ORDER_MIN ? V161_BAND_LOW : 0, capGuard: S.capOn === true };   // v16.1: the drain keeps the top-up band
  }
  function drainFloorPts() { return v16DrainFloorAt(S.wallet.regen || 0); }
  function drainReserve() { return v16DrainBudgetsCore(drainState()).reserve; }
  function drainBudgetFor(ppo) { return v16DrainBudgetForCore(v16DrainBudgetsCore(drainState()), Number(ppo) || 0); }
  // Largest budget any candidate could use (HUD / Copy Diag / drainActive); a buy is always checked with drainBudgetFor(ppo).
  function drainBudget() { const b = v16DrainBudgetsCore(drainState()); return Math.max(b.hi, b.lo, Number(b.hiq) || 0); }   // v16.4.0: + the D2 quality budget
  function drainActive(now) { return cfg.drainOn !== false && capGuardActive(now) && ordersFresh(now) && drainBudget() > 0; }
  function drainNeed() { return (S.wallet.regen || 0) > DRAIN_OFF_REGEN ? Math.min(drainBudget(), Math.max(0, Math.floor(S.wallet.balance || 0) - DRAIN_TARGET_REGEN)) : 0; }
  function drainBuyWhy(price, gain) { return v16DrainBuyWhyCore(drainState(), price, gain); }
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
  // Cap-guard surplus: wallet minus committed open orders minus live auction bids. v16.0.2: both drain budgets are capped by it.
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

  // v16.1: what open orders may total - cash + coverage (8 h regen + duplicate reserve, <= 3,500 ahead); the v16FundingGate line 3.
  function fundingCapacity() { return Math.max(0, Math.floor(S.wallet.balance || 0) - heldBidsNotInBalance() + v161CoverExtra(Date.now())); }
  
  // v15.3.0 (G3): an open order flagged short ("Not enough orbs") cannot fill; no new order is placed while the wallet minus
  // bids not yet in the balance is below a short order's price (the short one is paid first). Short never triggers selling.
  function shortOrderBlocks() {
    const cash = Math.floor(S.wallet.balance || 0) - heldBidsNotInBalance();
    return S.openOrders.some((o) => o && o.short === true && cash < (Number(o.price) || 0));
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
    const zeroOk = (!bucket.generic && !genericCoversSetRarity(bucket)) || bucket.id === 'em-leg-holo' || bucket.id === 'em-leg-fa' || bucket.id === 'em-leg-std';   // v16.0.2: targeted E/M orders may buy any missing print, zero-copy levels included
    let unownedExact = 0, unownedLevel = 0;
    const targetedKeys = [], zeroKeys = [];
    for (let i = 0; i < pool.length; i++) {
      const k = pool[i];
      const pk = k + ':' + bucket.rarity + ':' + bucket.combo + ':-';
      const hasExact = S.holdingsByPrint.has(pk) || isRecentlyFilledPrint(pk, Date.now());   // v16.1.2: exact unsigned print only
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
  // v16.0.0 (DD105 R6): the sell-side loss cap must stay strictly below every buy floor, or buy n+1 / sell n churn becomes profitable.
  const V16_BUY_SELL_SEPARATED = DQS_DUPE_MAX_LOSS < Math.min(1.30, LIVE_FLOOR_PPO);
  if (!V16_BUY_SELL_SEPARATED) warn('DD105 R6: DQS_DUPE_MAX_LOSS >= buy floor - buy and sell modules refused');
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
  // v15.3.2: largest listFirst escape premium over a base bid: none for premium bids (live 14:21 ET the escape put generic icon at
  // 2,531o over a 2,300o top, 1.60/o vs 1.76/o); below 1,500o the escape stays bounded only by floor(pts / 1.35).
  function lfPremiumCapOf(base) { return Math.floor(Number(base) || 0) >= LF_PREMIUM_NONE_FROM ? 0 : Infinity; }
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
    // v15.3.2: an own fill is evidence, not a floor - with a fresh competing top the bid is that top + 1 (live 14:27 ET our own
    // 2,531o icon fill ratcheted the base above the 2,300o top); with no competitor the lowest own fill stands.
    // v16.2.3: on the noTopBid streams (generic E/M Legendary Holo / Full Art) with an own generic fill, a competing bid below min-clear nets a seller no more
    // than quick-sell, so it never takes a seller from us and is not a competing top (live Dec 25-26: a 67o bid dropped the generic
    // 495 / 540 to min-clear 383 / 460 and queued reprice cancels on the evidence-backed orders). Every other bucket is unchanged.
    const compTop = bucket.noTopBid > 0 && topEx < base0.minClear ? 0 : topEx;
    base0.compTop = compTop;
    if (proven > 0) { base = compTop > 0 ? Math.max(compTop + 1, base0.minClear) : proven; basis = compTop > 0 ? 'own fill, top+1' : (topEx > 0 ? 'own fill (top ' + topEx + 'o under min-clear)' : 'own fill'); }
    else if (minFill > 0) { base = topEx > 0 ? Math.max(minFill, topEx + 1) : minFill; basis = 'sale'; }
    else if (cfg.minClearSparseOn !== false && bucket.generic && bucket.sparseMinClear === true && sparseBucket(bucket, items, now, bk)) { base = Math.max(base0.minClear, topEx > 0 ? topEx + 1 : 0); basis = 'min-clear (sparse)'; }
    else return Object.assign(base0, { bid: 0, ppo: 0, eligible: false, why: 'no own fill and no recent real sale above QS ' + bucket.qs + 'o after fee - not guessing a bid' });
    // v16.1: with no competing bid the site's Sell sheet routes a card to our order whenever its net beats quick-sell, whatever the
    // price (E/M holo @495 filled 0.307/slot-h vs 0.177 @575, Dec 23). Generic E/M Legendary Holo / Full Art then bid noTopBid
    // (holo 495, FA 540; never under min-clear); a competing top brings back the own-fill / sale / top+1 basis above.
    if (bucket.noTopBid > 0 && bucket.generic && !((proven > 0 ? compTop : topEx) > 0) && src.fresh && base > bucket.noTopBid) { base = Math.max(base0.minClear, bucket.noTopBid); basis += ', no competing top -> ' + base; }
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
        const lfMax = Math.min(hardCeil, base + lfPremiumCapOf(base));
        if (lb > base) {
          bid = Math.max(base, Math.min(lb, lfMax));
          if (bid > base) escape = cv.esc(bid);
          if (lb > bid) lfSuppressedPct = Math.round((1 - escape) * 100);
        }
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
    if (emlsIsStd(bucket)) return emLegStdMod().bidFor(key, now);
    const hardCeil = Math.floor(bucketPtsFor(bucket, key) / LIVE_FLOOR_PPO);
    const item = itemOf(bucket, key);
    const info = soldInfoOf(item, now);
    const ti = v16TiMod();
    if (ti.DEAD_TARGETED.includes(bucket.id)) return { bid: 0, item, info, why: 'targeted ' + bucket.id + ' is off in v16 (no per-print seller flow; the generic lane owns it)' };
    const tb = ti.targetedBid(bucket, key, now);   // DD165: per-print competing top ex-mine (never S.books[b.id]); Icon ladder 2,356 -> 2,401 -> 2,451
    if (!(tb.bid > 0)) return { bid: 0, item, info, why: tb.why || 'no v16 targeted price' };
    let bid = tb.bid;
    // v16.0.2: re-enabled targeted E/M Legendary Holo / Full Art bid at least the bucket's own proven price (the price its generic
    // orders fill at, e.g. Holo 575o / Full Art 600o), never only the fee-clear minimum; still capped by the print's 1.35/o ceiling.
    if (bucket.id === 'em-leg-holo' || bucket.id === 'em-leg-fa') {
      const bp = computeBucketBid(bucket, now, { plan: true });
      if (bp && bp.eligible && bp.bid > bid) bid = Math.min(Math.floor(bp.bid), tb.ceil);
      if (bid > tb.ceil) return { bid: 0, item, info, why: 'bucket price above the print ceiling ' + tb.ceil + 'o' };
    }
    const q = S.recentItemQuotes && S.recentItemQuotes.get(item);
    if (q && Array.isArray(q.buys) && (Number(q.at) || 0) <= now && now - (Number(q.at) || 0) <= OB_TGT_LADDER_MAX_AGE_MS) {
      const mine = S.openOrders.filter((o) => o && String(o.item || '') === item).map((o) => Number(o.price) || 0);
      const op = obTargetedPrice(bucket, { printBuys: q.buys, printAt: q.at, mine, now, tier: ti.tierOf(key), item });   // DD7 OB-2 / OB-7 on the fresh print ladder
      if (!op.eligible) return { bid: 0, item, info, why: op.why };
      const g = obTieGuard(bid, obCompeting(q.buys, mine), tb.ceil);   // never join an occupied level on the print
      if (!(g.price > 0)) return { bid: 0, item, info, why: g.why || 'tie guard above the ceiling' };
      bid = g.price;
    }
    if (bid > hardCeil) return { bid: 0, item, info, why: 'competing top above the ' + LIVE_FLOOR_PPO + '/o cap' };
    if (!clearsQsAfterFee(bucket, bid)) return { bid: 0, item, info, why: bid + 'o does not clear QS ' + bucket.qs + 'o after fee' };   // never offer a bid the executor refuses
    return { bid, item, info, src: 'v16' };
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
  // ── v16.1 Legendary Icon seller flow (David, Dec 24 2026 12:34 PM ET: rank Icons by actual recent seller flow, rotate off sitters) ──
  // v16.0.x ranked Icons by the /market/bids "sales" count (not a recent window): Oblivion / Natural Disaster read s15 = 108 pts/h while
  // their orders sat 7.6-9.2 h unfilled, and Green Bullet took the one funded slot on a cold-data tie. v16.1 rate (fills/h):
  //   tape (the print's own /api/market/item sale list, captured passively, <= 72 h old): 0.5 x sales<=2,451o in 24 h / 24
  //     + 0.5 x sales<=2,451o in 72 h / 72 (a full 20-sale tape shorter than 72 h uses its own span);
  //   no tape: the old map rate x 0.6, never above 0.03/h (a measured print always outranks a guess);
  //   sit penalty: rate x 24 / (24 + unfilled slot-hours this print sat in the last 72 h).
  const V161_FLOW_KEY = 'gdao:v161:iconFlow';
  const V161_FLOW_MAX_P = 2451, V161_TAPE_MAX_AGE_MS = 72 * 3600000, V161_TAPE_KEEP = 90, V161_TAPE_FRESH_MS = 6 * 3600000;
  const V161_SIT_PRIOR_H = 6, V161_SIT_KEEP_MS = 72 * 3600000;
  const V161_NO_TAPE_MULT = 0.6, V161_NO_TAPE_MAX = 0.03;
  const V161_ROT_MIN_AGE_MS = 60 * 60000, V161_ROT_MULT = 1.5, V161_ROT_ADD = 0.01, V161_ROT_MIN_LAM = 0.03, V161_ROT_PRICE_SLACK = 100;
  let _v161Flow = null, _v161FlowSavedAt = 0, _v161SitAt = 0;
  function v161FlowState() {
    if (_v161Flow) return _v161Flow;
    const r = lsRead(V161_FLOW_KEY, null);
    const st = { tapes: {}, sit: {} };
    if (r && typeof r === 'object') {
      if (r.tapes && typeof r.tapes === 'object' && !Array.isArray(r.tapes)) for (const k of Object.keys(r.tapes)) {
        const v = r.tapes[k];
        if (!/^plain\|\d+\|icon\|1$/.test(k) || !v || !(Number(v.at) > 0) || !Array.isArray(v.s)) continue;
        st.tapes[k] = { at: Number(v.at), n: Math.max(0, Math.floor(Number(v.n) || 0)), s: v.s.filter((x) => Array.isArray(x) && x.length === 2).map((x) => [Math.floor(Number(x[0]) || 0), Math.floor(Number(x[1]) || 0)]).slice(0, 25) };
      }
      if (r.sit && typeof r.sit === 'object' && !Array.isArray(r.sit)) for (const k of Object.keys(r.sit)) {
        const v = r.sit[k];
        if (!/^\d+$/.test(k) || !v) continue;
        const h = Number(v.h), at = Number(v.at);
        if (Number.isFinite(h) && h > 0 && Number.isFinite(at) && at > 0) st.sit[k] = { h: Math.min(72, h), at };
      }
    }
    _v161Flow = st;
    return st;
  }
  function v161FlowPrune(now) {
    const st = v161FlowState();
    const tk = Object.keys(st.tapes).filter((k) => now - st.tapes[k].at <= V161_TAPE_MAX_AGE_MS).sort((a, b) => st.tapes[b].at - st.tapes[a].at);
    const keep = new Set(tk.slice(0, V161_TAPE_KEEP));
    for (const k of Object.keys(st.tapes)) if (!keep.has(k)) delete st.tapes[k];
    for (const k of Object.keys(st.sit)) if (now - st.sit[k].at > V161_SIT_KEEP_MS) delete st.sit[k];
  }
  function v161FlowSave(now, force) {
    if (!force && now - _v161FlowSavedAt < 5 * 60000) return;
    _v161FlowSavedAt = now;
    v161FlowPrune(now);
    try { lsWrite(V161_FLOW_KEY, v161FlowState()); } catch (_) {}
  }
  function v161NoteIconTape(item, q, now) {
    if (!q || !/^plain\|\d+\|icon\|1$/.test(String(item))) return;
    const st = v161FlowState();
    const rec = Array.isArray(q.recent) ? q.recent : [];
    st.tapes[String(item)] = { at: Number(q.at) || now, n: Math.max(rec.length, Math.floor(Number(q.recentN) || 0)), s: rec.filter((x) => x && x.p > 0 && x.at > 0).slice(0, 25).map((x) => [Math.floor(x.p), Math.floor(x.at / 1000)]) };
    v161FlowSave(now, false);
  }
  // null = no tape within 72 h.
  function v161IconTapeRate(item, now) {
    const t = v161FlowState().tapes[String(item)];
    if (!t || !(now - t.at <= V161_TAPE_MAX_AGE_MS)) return null;
    const all = t.s.map((x) => ({ p: x[0], at: x[1] * 1000 })).filter((x) => x.at > 0 && x.at <= t.at + 60000);
    const cap = all.filter((x) => x.p > 0 && x.p <= V161_FLOW_MAX_P);
    const c24 = cap.filter((x) => t.at - x.at <= 24 * 3600000).length, c72 = cap.filter((x) => t.at - x.at <= 72 * 3600000).length;
    let span = 72;
    if (t.n >= 20 && all.length) { const h = (t.at - Math.min(...all.map((x) => x.at))) / 3600000; if (h < 72) span = Math.max(6, h); }
    const rate = 0.5 * c24 / Math.min(24, span) + 0.5 * c72 / span;
    return { rate, c24, c72, at: t.at };
  }
  function v161IconSitH(key, now) { const e = v161FlowState().sit[String(key)]; return e && now - e.at <= V161_SIT_KEEP_MS ? e.h : 0; }
  // Scheduler tick: every open, unfilled targeted Icon order accrues sit hours on its print (fills make the print owned instead).
  function v161IconSitTick(now) {
    const dt = _v161SitAt > 0 ? Math.max(0, Math.min(120000, now - _v161SitAt)) : 0;
    _v161SitAt = now;
    if (!(dt > 0) || !ordersFresh(now)) return;
    const st = v161FlowState();
    for (const o of S.openOrders) {
      if (!o || (Number(o.filled) || 0) > 0) continue;   // the plain|key|icon|1 match below is the targeted-Icon test
      const m = /^plain\|(\d+)\|icon\|1$/.exec(String(o.item || ''));
      if (!m) continue;
      const e = st.sit[m[1]] && now - st.sit[m[1]].at <= V161_SIT_KEEP_MS ? st.sit[m[1]] : { h: 0, at: now };
      st.sit[m[1]] = { h: Math.min(72, e.h + dt / 3600000), at: now };
    }
    v161FlowSave(now, false);
  }
  function v161IconFlow(bucket, item, key, info, avgSales, now) {
    const tape = v161IconTapeRate(item, now);
    const rate = tape ? tape.rate : Math.min(V161_NO_TAPE_MAX, targetedRateOf(bucket, info, avgSales) * V161_NO_TAPE_MULT);
    const sit = v161IconSitH(key, now);
    return { lam: Math.max(0.0005, rate * V161_SIT_PRIOR_H / (V161_SIT_PRIOR_H + sit)), rate, src: tape ? 'tape' : (info ? 'map' : 'none'), sit, c24: tape ? tape.c24 : null, c72: tape ? tape.c72 : null };
  }
  // Book probe order for the leg-icon book: unowned candidate prints with no tape in 6 h first, then measured candidates, then the rest.
  function v161ProbeOrder(bucket, entries, now) {
    if (!bucket || bucket.id !== 'leg-icon' || !Array.isArray(entries) || entries.length < 2) return entries;
    let want;
    try { want = new Set(bucketPoolStats(bucket).targetedKeys.map(String)); } catch (_) { return entries; }
    const st = v161FlowState();
    const rank = (el) => {
      let k = '';
      try { const art = el && el.querySelector ? el.querySelector('article[data-key]') : null; k = art ? String(art.getAttribute('data-key') || '') : ''; } catch (_) { k = ''; }
      if (!k || !want.has(k)) return 2;
      const t = st.tapes[itemOf(bucket, k)];
      return t && now - t.at <= V161_TAPE_FRESH_MS ? 1 : 0;
    };
    return entries.map((el, i) => ({ el, i, r: rank(el) })).sort((a, b) => (a.r - b.r) || (a.i - b.i)).map((x) => x.el);
  }
  function v161IconFlowDiag(now) {
    try {
      const b = BUY_BUCKETS.find((y) => y.id === 'leg-icon');
      const pl = planSlots(now, true);
      const fmt = (x) => (x.targetName || x.targetKey || '?') + '@' + x.bid + ' ' + (x.lam || 0).toFixed(3) + '/h' + (x.flow ? ' [' + x.flow.src + (x.flow.src === 'tape' ? ' 24h ' + x.flow.c24 + ' 72h ' + x.flow.c72 : '') + (x.flow.sit > 0 ? ' sat ' + x.flow.sit.toFixed(1) + 'h' : '') + ']' : '');
      const open = pl.streams.filter((x) => x.order && x.mode === 'targeted' && x.bucket === b);
      const cands = pl.streams.filter((x) => !x.order && x.mode === 'targeted' && x.bucket === b).sort((p, q) => q.lam - p.lam);
      const st = v161FlowState();
      return '[v16.1 Icon flow] tapes ' + Object.keys(st.tapes).length + ' | sitting prints ' + Object.keys(st.sit).length + ' | open ' + open.length + ': ' + (open.map(fmt).join('; ') || '-')
        + ' | best unopened: ' + (cands.slice(0, 6).map(fmt).join('; ') || '-') + ' | sitter plan: ' + ((() => { const p = v161IconSitterPlan(now, pl); return p ? p.why : 'none'; })());
    } catch (e) { return '[v16.1 Icon flow] diag error ' + (e && e.message); }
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
      if (!book && !emlsIsStd(b)) continue;
      const stats = bucketPoolStats(b);
      const priced = pricing.eligible && pricing.bid > 0 && pricing.ppo >= LIVE_FLOOR_PPO - 1e-9;
      const genericOk = priced && !!b.generic && !GENERIC_CUT_IDS.includes(b.id) && !V161_RETIRED_GENERIC.includes(b.id) && !isQuarantined('orderfail:generic:' + b.id, now) && (stats.total === 0 || stats.unownedLevel > 0);
      const genRate = genericOk ? genericRateOf(b, pricing, stats, now) : 0;
      const targets = [];
      let unnamed = 0, tAvg = 0;
      if (emlsIsStd(b)) {
        if (cfg.targetedOn && b.targeted && !isQuarantined('orderfail:targeted:' + b.id, now)) targets.push(...emLegStdMod().candidates(now, stats, c));
      } else if (cfg.targetedOn && b.targeted && !isQuarantined('orderfail:targeted:' + b.id, now) && stats.targetedKeys.length > 0) {
        const raw = [];
        let sum = 0, n = 0;
        for (const k of stats.targetedKeys) {
          const item = itemOf(b, k);
          if (S.openOrders.some((o) => o && o.item && String(o.item) === item)) continue;
          if (!levelNameOf(k)) { unnamed++; continue; }
          if (isQuarantined('orderfail:print:' + item, now)) continue;
          if (b.id === 'leg-icon' && v16TiMod().isConceded(k, now)) continue;   // DD165: 72 h concede after a rotate
          const tb = targetedBidFor(b, k, now, book.bk);
          if (!(tb.bid > 0)) continue;
          // v15.3.2: cheap targeted buckets (em-leg-std) are never bid blind on a print: they need a fresh competing top on that print
          // (live: 12 em-leg-std orders went out at 125o under unseen 250o tops - 0 fills in 8.7 slot-h). v16.0.3: hi-leg-std
          // (verifyPrintTop) is checked at placement instead, on the print's own fresh /api/market/item ladder (executePlaceOrder).
          if (b.needPrintTop && targetedCompetingTop(item, now) === null) continue;
          const isListed = listed.has(k + '|' + b.rarity + '|' + b.combo);
          // A print with no seller-flow data at all (no fresh /market/bids map, no item quote) and no live listing is never bid blind.
          if (!tb.info && !isListed && !(b.id === 'leg-icon' && v161IconTapeRate(item, now))) continue;
          if (tb.info) { sum += Number(tb.info.sales) || 0; n++; }
          raw.push({ key: String(k), item, bid: tb.bid, info: tb.info, listed: isListed });
        }
        const avg = n ? sum / n : 0;
        tAvg = avg;
        for (const t of raw) {
          t.sales = t.info ? Number(t.info.sales) || 0 : 0;
          if (b.id === 'leg-icon') { t.flow = v161IconFlow(b, t.item, t.key, t.info, avg, now); t.lam = t.flow.lam; }
          else t.lam = targetedRateOf(b, t.info, avg);
          t.pts = bucketPtsFor(b, t.key);
          t.score = t.lam * (t.pts - c * t.bid);
        }
        // v16.1 (Pass 8): once any Icon print has a measured tape with capturable sales, unmeasured prints are never placed (Green Bullet 08:28).
        const measured = b.id === 'leg-icon' ? raw.filter((t) => t.flow && t.flow.src === 'tape' && t.flow.c72 > 0) : [];
        const active = measured.length ? measured : raw.filter((t) => t.sales > 0 || t.listed);
        targets.push(...(active.length ? active : raw).sort((x, y) => (y.score - x.score) || (x.bid - y.bid)));
      }
      out.push({ b, stats, pricing, book, genericOk, genRate, targets, tAvg, named: targets.map((t) => t.key), unnamed, open: openOrderCountFor(b) });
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
          streams.push({ key: 'G:' + b.id + ':' + k, mode: 'generic', bucket: b, x, k, overCap: k >= cap, order: o, bid: x.pricing.bid, price, lam, pts: b.pts, score: lam * (b.pts - c * price), fresh: x.pricing.fresh === true, unowned: x.stats.unownedLevel });
          if (o) placed.add(o);
        }
      }
      for (const t of x.targets) streams.push({ key: 'T:' + t.item, mode: 'targeted', bucket: b, x, k: 0, overCap: false, order: null, bid: t.bid, price: t.bid, lam: t.lam, flow: t.flow || null, pts: t.pts, score: t.score, fresh: emlsIsStd(b) ? t.fresh === true : (x.pricing.fresh === true || (!!x.book && x.book.fresh)), targetKey: t.key, targetName: levelNameOf(t.key), sales: t.sales, unowned: x.targets.length, probe: t.probe === true, ownedLevel: t.ownedLevel !== false });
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
          const okey = String(o.item).split('|')[1];
          // v16.1 (Pass 8 §43): an open Icon is scored with the candidates' own formula (same sales average, same pts) so a swap never churns.
          const isIcon = b.id === 'leg-icon';
          const flow = isIcon ? v161IconFlow(b, String(o.item), okey, soldInfoOf(String(o.item), now), x.tAvg, now) : null;
          const lam = flow ? flow.lam : targetedRateOf(b, soldInfoOf(String(o.item), now), avg);
          const tp = isIcon ? bucketPtsFor(b, okey) : (orderFillPtsEach(o) || bucketPtsFor(b, okey));
          streams.push({ key: 'T:' + String(o.item), mode: 'targeted', bucket: b, x, k: 0, overCap: false, order: o, bid: price, price, lam, flow, pts: tp, score: lam * (tp - c * price), fresh: true, targetKey: String(o.item).split('|')[1] });
          continue;
        }
      }
      unknownOpen.push(o);
    }
    return { streams, unknownOpen, c, opts };
  }
  const orderLeft = (o) => (Number(o.price) || 0) * Math.max(0, Math.max(1, Number(o.qty) || 1) - Math.max(0, Number(o.filled) || 0));
  // ── v16.2.0 slot classes and server cap ──
  // FISH_MAX_OPEN (26) slots, clamped by a server open-order limit learned at runtime (effectiveMaxOpen). Non-premium streams hold at
  // most FISH_BASE_OPEN (20); the slots above that only take premium streams: targeted Legendary Icons with a measured sale tape (an
  // open Icon order always counts as premium) and the generic E/M Legendary Holo / Full Art streams (6.6-6.7 fills per slot-day).
  function openCapLearned(now) {
    const L = S.obs && S.obs.openCapLearned;
    if (!L || typeof L !== 'object') return 0;
    const cap = Math.floor(Number(L.cap) || 0), at = Number(L.at) || 0, t = Number(now) || Date.now();
    if (!(cap >= FISH_BASE_OPEN && cap < FISH_MAX_OPEN) || !(at > 0) || at > t + 60000 || t - at >= OPEN_CAP_LEARN_TTL_MS) return 0;
    return cap;
  }
  function effectiveMaxOpen(now) { const c = openCapLearned(now); return c > 0 ? c : FISH_MAX_OPEN; }
  function baseOpenCap(now) { return Math.min(FISH_BASE_OPEN, effectiveMaxOpen(now)); }
  // A POST /api/market/orders reply that names an open-order limit (never a 429 / "slow down" rate limit).
  function isOpenCapError(err, status) {
    const e = String(err || '');
    if (Number(status) === 429 || /rate.?limit|slow down|too many requests/i.test(e)) return false;
    if (/price|\bbids?\b|amount|\borbs?\b|balance|insufficient|funds|expired|not found/i.test(e)) return false;
    return /\b(too many|max(imum)?|limit(ed)?|at most|up to)\b[^.]{0,30}\b((open|active|buy)\s+)*orders\b/i.test(e) || /\b((open|active|buy)\s+)*orders?\s+(limit|cap|maximum)\b/i.test(e);
  }
  // Learns the server cap at the current open count (>= 20 only: 20 open orders are proven live), or at a number the reply names
  // (20 <= n < open). One record, 24 h TTL, persisted in S.obs; placement stops at it at once (no retry loop, no error spam).
  function noteOpenCapLimit(now, err, status) {
    const open = S.openOrders.length;
    if (open < FISH_BASE_OPEN) return 0;
    const m = /\b(\d{2,3})\b/.exec(String(err || ''));
    const named = m ? Number(m[1]) : 0;
    const cap = Math.max(FISH_BASE_OPEN, Math.min(FISH_MAX_OPEN - 1, named >= FISH_BASE_OPEN && named < open ? named : open));
    S.obs.openCapLearned = { cap, at: Number(now) || Date.now(), open, status: Number(status) || 0, err: String(err || '').slice(0, 120) };
    saveObs();
    diagTrace('orders', 'server open-order limit at ' + open + ' open (HTTP ' + (Number(status) || 0) + '): slot cap ' + cap + ' for 24 h');
    return cap;
  }
  function isDeadTgtBucket(b) { return !!b && DEAD_TGT_IDS.includes(b.id); }
  function isDeadTgtStream(x) { return !!x && x.mode === 'targeted' && isDeadTgtBucket(x.bucket); }
  function isPremiumStream(x) {
    if (!x || !x.bucket) return false;
    if (x.mode === 'generic') return x.bucket.id === 'em-leg-holo' || x.bucket.id === 'em-leg-fa';
    if (x.bucket.id !== 'leg-icon') return false;
    if (x.order) return true;
    return !!x.flow && x.flow.src === 'tape' && Number(x.flow.c72) > 0;
  }
  function isTgtOrder(o) { return !!o && typeof o.item === 'string' && /^(plain|special)\|/.test(o.item); }   // = isTargetedOrder (hoisted for the slot helpers)
  function isPremiumOrder(o) {
    if (!o) return false;
    const b = BUY_BUCKETS.find((y) => orderMatchesBucket(o, y));
    if (!b) return false;
    return isTgtOrder(o) ? b.id === 'leg-icon' : (b.id === 'em-leg-holo' || b.id === 'em-leg-fa');
  }
  // v16.3.0: the overflow above FISH_BASE_OPEN + FISH_PREMIUM_LANE (slots 27-32) takes targeted E/M Legendary Standards only; a learned
  // server cap shrinks it first. Premium slots the Icon target + generic Holo / Full Art caps still want are never handed to the overflow.
  // v16.4.0: while regen is pinned (>= DRAIN_UNPIN_REGEN) and the surplus drain has orbs to spend, the em-leg-std expansion pauses: the
  // overflow keeps its v16.3.0 width (6) and no new harvest stream opens (v164StdHarvestMax holds at the open count). A placement commits
  // orbs but spends none, so harvesting more cheap orders first would leave the pin wasting regen. Open orders keep their slots
  // (planSlots); the full widths come back once the drain brings regen under the pin.
  const V164_PIN_STD_OVERFLOW = 6;
  function v164RegenPinHold() { return (Number(S.wallet.regen) || 0) >= DRAIN_UNPIN_REGEN && cfg.drainOn !== false && drainNeed() > 0; }
  function stdOverflowCap(now) {
    const full = Math.max(0, Math.min(FISH_STD_OVERFLOW, effectiveMaxOpen(now) - FISH_BASE_OPEN - FISH_PREMIUM_LANE));
    return v164RegenPinHold() ? Math.min(full, V164_PIN_STD_OVERFLOW) : full;
  }
  function isStdOverflowStream(x) { return !!x && x.mode === 'targeted' && !!x.bucket && x.bucket.id === 'em-leg-std'; }
  function premiumWanted(now) {
    const holo = BUY_BUCKETS.find((b) => b.id === 'em-leg-holo'), fa = BUY_BUCKETS.find((b) => b.id === 'em-leg-fa');
    // v16.4.0: Icons count at the larger of the live target and what the cash ladder funds now without the 2 h re-open cooldown
    // (pure, no state write), so em-leg-std overflow never takes the slots Icons re-open into once a cooldown ends.
    const t = Number(now) || Date.now();
    const soon = v16IconTargetCore({ cash: v16Cash(), regen2h: v16Regen2h(), coverExtra: v161CoverExtra(t), iconReserve: v161IconReserve(t), k: V16F_ICON_MIN, shrunkAt: 0, lowSince: 0, now: t, regen: 0, coverRoom: 0, iconOpen: 0, lastFill: null });
    const iconK = Math.max(v16IconCapNow(now), Math.min(V16F_ICON_MAX, Math.max(0, Math.floor(Number(soon && soon.k) || 0))));
    return iconK + (holo ? streamCapOf(holo) : 0) + (fa ? streamCapOf(fa) : 0);
  }
  function premiumReserve(now, minus) {
    let prem = 0;
    for (const o of S.openOrders) if (o && o !== minus && isPremiumOrder(o)) prem++;
    return Math.max(0, premiumWanted(now) - prem);
  }
  // Physical free slots for a placement right now (minus: an open order about to be cancelled; overflow: an em-leg-std placement).
  function slotRoom(premium, now, minus, overflow) {
    let open = 0, nonPrem = 0;
    for (const o of S.openOrders) { if (!o || o === minus) continue; open++; if (!isPremiumOrder(o)) nonPrem++; }
    const all = effectiveMaxOpen(now) - open;
    if (premium) return all;
    const base = Math.min(all, baseOpenCap(now) - nonPrem);
    const ovf = overflow === true ? stdOverflowCap(now) : 0;
    if (!(ovf > 0)) return base;
    return Math.max(base, Math.min(all - premiumReserve(now, minus), baseOpenCap(now) + ovf - nonPrem));
  }
  function slotRoomFor(x, now, minus) { return slotRoom(isPremiumStream(x), now, minus, isStdOverflowStream(x)); }
  // v16.3.0 (P6): any order rejection at >= OPEN_CAP_PROBE_AT open is kept (count + last raw reply) so a server cap worded any way shows in Copy Diag.
  function noteRejectAtCap(now, err, status) {
    const open = S.openOrders.length;
    const r = S.obs.capProbe && typeof S.obs.capProbe === 'object' && !Array.isArray(S.obs.capProbe) ? S.obs.capProbe : { n: 0 };
    r.n = (Math.floor(Number(r.n)) || 0) + 1;
    r.last = { at: Number(now) || Date.now(), open, status: Number(status) || 0, err: String(err || '').slice(0, 160), capLike: isOpenCapError(err, status) };
    S.obs.capProbe = r;
    saveObs();
    diagTrace('orders', 'server-limit detector: rejection #' + r.n + ' at ' + open + ' open (HTTP ' + r.last.status + (r.last.capLike ? ', open-order-limit wording' : '') + '): ' + r.last.err);
    return r.n;
  }
  function v1620SlotDiag(now, pl) {
    const L = S.obs && S.obs.openCapLearned, lc = openCapLearned(now);
    const prem = S.openOrders.filter((o) => isPremiumOrder(o)).length;
    const deadOpen = S.openOrders.filter((o) => isTgtOrder(o) && DEAD_TGT_IDS.some((id) => orderMatchesBucket(o, BUY_BUCKETS.find((b) => b.id === id)))).length;
    const pg = S.obs && S.obs.probeLag && typeof S.obs.probeLag === 'object' ? S.obs.probeLag : { n: 0, ok: 0 };
    const cp = S.obs && S.obs.capProbe && typeof S.obs.capProbe === 'object' ? S.obs.capProbe : null;
    return '[v16.2 slots] cap ' + FISH_MAX_OPEN + ' | effective ' + effectiveMaxOpen(now) + (lc ? ' (server limit learned ' + diagTs(Number(L.at)) + ' ET at ' + L.open + ' open, HTTP ' + L.status + ': ' + String(L.err || '').slice(0, 60) + '; expires ' + diagTs(Number(L.at) + OPEN_CAP_LEARN_TTL_MS) + ' ET)' : L && L.cap ? ' (server limit record expired)' : ' (no server limit seen)')
      + ' | non-premium ' + (S.openOrders.length - prem) + '/' + baseOpenCap(now) + ' | premium ' + prem + ' | room premium ' + slotRoom(true, now) + ' / other ' + slotRoom(false, now)
      + ' | targeted E/M Leg FA+Holo open ' + deadOpen + '/' + DEAD_TGT_MAX + (pl && pl.deadExcess && pl.deadExcess.size ? ' (' + pl.deadExcess.size + ' to rotate out)' : '') + ' | rotated today ' + ((S.day.cancels && S.day.cancels.dead_tgt_rotate) || 0)
      + ' | em-leg-std cap ' + emLegStdMod().stdCapFor(now) + ' | em-leg-std overflow ' + Math.max(0, S.openOrders.length - prem - baseOpenCap(now)) + '/' + stdOverflowCap(now) + ' (premium reserve ' + premiumReserve(now) + ')'
      + ' | rejections at >= ' + OPEN_CAP_PROBE_AT + ' open ' + (cp && cp.n ? cp.n + (cp.last ? ' (last ' + diagTs(Number(cp.last.at)) + ' ET at ' + cp.last.open + ' open, HTTP ' + cp.last.status + ': ' + String(cp.last.err || '').slice(0, 60) + ')' : '') : 0)
      + ' | probe late-render recovered ' + (Number(pg.ok) || 0) + '/' + (Number(pg.n) || 0);
  }
  // Desired set D: the best streams by score (over-cap extras never), each funded under the funding rule; non-premium streams take
  // at most baseOpenCap() of the effectiveMaxOpen() slots. ignoreFunding: the wallet-free plan (what the empty slots would take if
  // orbs were there) for the DQS/SBO funding gate.
  function planSlots(now, ignoreFunding) {
    const bs = buildStreams(now);
    let slots = effectiveMaxOpen(now) - bs.unknownOpen.length;
    // v16.3.0: open non-premium orders keep their slots; a NEW non-premium stream needs a slot under the 20 base, except em-leg-std,
    // which may also take the overflow (slots 27-32) as long as the premium slots still wanted stay free.
    const npBase = baseOpenCap(now), npMax = npBase + stdOverflowCap(now);
    let npUsed = S.openOrders.filter((o) => o && !isPremiumOrder(o)).length;
    let premLeft = premiumReserve(now);
    // v16.1: the funded plan is backed by the coverage (wallet - bids not yet in the balance + 8 h regen + the duplicate quick-sell
    // reserve), replacing the v16.0.1 wallet-alone rule; each placement still needs the cash lines of v16FundingGate (orderAffordable).
    // v16.3.0 (P4): orders <= 200o count at their expected 8 h spend (v16CoverCost); raw committed stays <= cash + 22,000 (rawBudget).
    let budget = ignoreFunding ? Infinity : v16Cash() + v161CoverExtra(now) - bs.unknownOpen.reduce((a, o) => a + v16CoverCostOf(o), 0);
    let rawBudget = ignoreFunding ? Infinity : v16RawCommitCap(v16Cash()) - bs.unknownOpen.reduce((a, o) => a + orderLeft(o), 0);
    // The live Icon target (2-10, v16.1) caps targeted Legendary Icon orders, open + planned.
    const iconB = BUY_BUCKETS.find((b) => b.id === 'leg-icon');
    const iconK = v16IconCapNow(now);
    let iconN = iconB ? S.openOrders.filter((o) => o && isTargetedOrder(o) && orderMatchesBucket(o, iconB)).length : 0;
    const isNewIcon = (x) => !x.order && x.mode === 'targeted' && x.bucket.id === 'leg-icon';
    const D = [];
    const sorted = bs.streams.filter((x) => !x.overCap && x.score > 0).sort((a, b) => (b.score - a.score) || ((a.order ? 0 : 1) - (b.order ? 0 : 1)) || (a.bid - b.bid));
    // v15.3.1: a new stream that is not orderAffordable right now (cashSpendable / committed funding / short-order block) never takes a
    // slot or funding in the funded plan, so cheaper placeable streams fill the open slots instead of waiting behind it. Open orders stay.
    const placeableNow = (x) => !!x.order || orderAffordable(x.bid);
    // v15.3.2: a targeted bucket with targetedMax takes no new print once its cap (em-leg-std: emLegStdMod().stdCapFor) is open or planned.
    const tCount = new Map();
    for (const o of S.openOrders) { if (!isTargetedOrder(o)) continue; const b = BUY_BUCKETS.find((y) => y.targetedMax > 0 && orderMatchesBucket(o, y)); if (b) tCount.set(b.id, (tCount.get(b.id) || 0) + 1); }
    const stdCap = emLegStdMod().stdCapFor(now);
    const tMaxOf = (b) => (emlsIsStd(b) ? stdCap : b.targetedMax);
    const overTMax = (x) => !x.order && x.mode === 'targeted' && x.bucket.targetedMax > 0 && (tCount.get(x.bucket.id) || 0) >= tMaxOf(x.bucket);
    const takeT = (x) => { if (!x.order && x.mode === 'targeted' && x.bucket.targetedMax > 0) tCount.set(x.bucket.id, (tCount.get(x.bucket.id) || 0) + 1); };
    // v16.2.0: targeted E/M Legendary Full Art / Holo - at most DEAD_TGT_MAX open + planned. Open ones above the cap (lowest score first)
    // leave D and are rotated out by deadTgtRotatePlan; new ones are planned only after every other stream (never ahead of Icons,
    // generic Holo / FA or active targeted standards).
    const deadOpen = bs.streams.filter((x) => x.order && isDeadTgtStream(x)).sort((a, b) => (b.score - a.score) || (String(a.order.id) < String(b.order.id) ? -1 : 1));
    const deadExcess = new Set(deadOpen.slice(DEAD_TGT_MAX).map((x) => x.order));
    let deadN = deadOpen.length - deadExcess.size;
    const npRoom = (x) => {
      if (isPremiumStream(x) || x.order || npUsed < npBase) return true;
      return isStdOverflowStream(x) && npUsed < npMax && slots - premLeft > 0;
    };
    const take = (x) => { D.push(x); slots--; if (isPremiumStream(x)) { if (!x.order) premLeft = Math.max(0, premLeft - 1); } else if (!x.order) npUsed++; takeT(x); if (isNewIcon(x)) iconN++; if (!x.order && isDeadTgtStream(x)) deadN++; };
    const order = emLegStdMod().orderStreams(sorted, now);
    const deferred = [], deadLater = [];
    for (const x of order) {
      if (slots <= 0) break;
      if (x.order && deadExcess.has(x.order)) continue;
      if (overTMax(x)) continue;
      if (isNewIcon(x) && iconN >= iconK) continue;
      if (!x.order && isDeadTgtStream(x)) { deadLater.push(x); continue; }
      if (!npRoom(x)) continue;
      if (!ignoreFunding && !placeableNow(x)) { deferred.push(x); continue; }
      const cost = x.order ? v16CoverCostOf(x.order) : v16CoverCost(x.bid, 1), raw = x.order ? orderLeft(x.order) : x.bid;
      if (!x.order && (cost > budget || raw > rawBudget)) continue;   // v16.0.1: an open order is committed whether or not it fits - it always uses budget
      take(x); budget -= cost; rawBudget -= raw;
    }
    for (const x of deadLater) {
      if (slots <= 0 || deadN >= DEAD_TGT_MAX) break;
      if (!npRoom(x) || !streamPlaceable(x, now)) continue;
      if (!ignoreFunding && !placeableNow(x)) continue;
      if (v16CoverCost(x.bid, 1) > budget || x.bid > rawBudget) continue;
      take(x); budget -= v16CoverCost(x.bid, 1); rawBudget -= x.bid;
    }
    // Slots the placeable streams left empty still list the deferred (unaffordable) streams, best score first, so Copy Diag
    // and rankBuyOpportunities keep showing them as affordable:false; they are never placed while unaffordable.
    for (const x of deferred) {
      if (slots <= 0) break;
      if (overTMax(x) || !npRoom(x)) continue;
      if (isNewIcon(x) && iconN >= iconK) continue;
      take(x);
    }
    return Object.assign(bs, { D, deadExcess });
  }
  function streamPlaceable(s, now) {
    if (!s || s.order || !s.fresh || !(s.bid > 0)) return false;
    if (isQuarantined('orderfail:' + s.mode + ':' + s.bucket.id, now)) return false;
    if (s.mode === 'generic') return genericOpenOrders(s.bucket).length < streamCapOf(s.bucket);
    return !!s.targetKey && !!s.targetName && !isQuarantined('orderfail:print:' + itemOf(s.bucket, s.targetKey), now) && !S.openOrders.some((o) => o && String(o.item || '') === itemOf(s.bucket, s.targetKey));
  }
  function oppOf(s) {
    const sp = Number(s.pts) > 0 ? s.pts : s.bucket.pts;
    return { mode: s.mode, bucket: s.bucket, bid: s.bid, pts: sp, ppo: sp / s.bid, livePpo: sp / s.bid, unowned: s.unowned, targetKey: s.targetKey, targetName: s.targetName, ev: s.score, lam: s.lam, open: openOrderCountFor(s.bucket), stream: s.key };
  }
  // Placement order: the best-scoring stream of D that is not open yet (fresh book, cap free); unaffordable entries stay listed
  // (affordable:false) and are skipped by the scheduler.
  function rankBuyOpportunities(now) {
    const pl = planSlots(now, false);
    return pl.D.filter((s) => streamPlaceable(s, now)).map((s) => Object.assign(oppOf(s), { premium: isPremiumStream(s), stdOverflow: isStdOverflowStream(s), probe: s.probe === true, affordable: orderAffordable(s.bid) && slotRoomFor(s, now) > 0 }));
  }
  // Bids the empty slots would take (wallet-free plan), best score first.
  function plannedEmptySlotBids(now) {
    const free = effectiveMaxOpen(now) - S.openOrders.length;
    if (free <= 0) return [];
    const pl = planSlots(now, true);
    return pl.D.filter((s) => !s.order && slotRoomFor(s, now) > 0).slice(0, free).map((s) => Math.round(s.bid));
  }
  // Generic open-order hours per bucket per ET day (G3: short orders do not count as live), for the generic fill-rate estimate.
  // v16.0.0 (DD27 F4): openLog keeps the newest OPENLOG_KEEP_DAYS ET days on every new-day write (not only at boot), and openLog
  // persists the books key at most every OPENLOG_SAVE_MS (was 60 s: about 80% fewer full books writes; the 7-day generic fill-rate
  // math is unchanged). Minutes accrued since the last save are flushed on pagehide / hidden tab (lsPersistOnHide).
  const OPENLOG_KEEP_DAYS = 8;
  const OPENLOG_SAVE_MS = 5 * 60000;
  let _openLogDirty = false;
  function openLogTrim(ol, keep) {
    const ks = Object.keys(ol).sort();
    const drop = ks.length - Math.max(0, keep);
    for (let i = 0; i < drop; i++) delete ol[ks[i]];
    return Math.max(0, drop);
  }
  function openLogPersistIfDirty(now) {
    if (!_openLogDirty) return false;
    _openLogDirty = false;
    S.obs.openLogSavedAt = Number(now) || Date.now();
    saveBooks();
    return true;
  }
  function noteSlotSample(now) {
    const last = Number(S.obs.lastSlotAt) || 0;
    S.obs.lastSlotAt = now;
    const dt = last > 0 ? Math.max(0, Math.min(120000, now - last)) : 0;
    const shortN = S.openOrders.filter((o) => o && o.short === true).length;
    if (S.openOrders.length - shortN >= effectiveMaxOpen(now)) S.obs.slot4Samples++;
    if (S.openOrders.length - shortN >= baseOpenCap(now)) S.obs.slotBaseSamples = (Number(S.obs.slotBaseSamples) || 0) + 1;   // v16.2.0: 20-slot uptime kept comparable
    if (S.openOrders.length - shortN >= Math.min(OPEN_CAP_PROBE_AT, effectiveMaxOpen(now))) S.obs.slot26Samples = (Number(S.obs.slot26Samples) || 0) + 1;   // v16.4.0: 32-slot uptime (the previous cap; obs key name kept so a v16.3.0 rollback reads it)
    { const live = S.openOrders.length - shortN;   // v16.4.0 (Diag): live (non-short) max today + peak since this version booted
      if (live > (Number(S.day.liveMax) || 0)) S.day.liveMax = live;
      if (!S.obs.livePeak || typeof S.obs.livePeak !== 'object' || S.obs.livePeak.v !== VERSION) S.obs.livePeak = { v: VERSION, n: 0, at: now };
      if (live > (Number(S.obs.livePeak.n) || 0)) { S.obs.livePeak.n = live; S.obs.livePeak.at = now; } }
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
      if (!(dk in bk.openLog)) openLogTrim(bk.openLog, OPENLOG_KEEP_DAYS - 1);
      bk.openLog[dk] = (Number(bk.openLog[dk]) || 0) + dt;
      touched = true;
    }
    if (touched) _openLogDirty = true;
    if (_openLogDirty && now - (Number(S.obs.openLogSavedAt) || 0) >= OPENLOG_SAVE_MS) openLogPersistIfDirty(now);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. HIGH-VELOCITY ORB GENERATION (DQS-v2, LIVE SBO, AUCTION FLIP SELLER)
  // ═══════════════════════════════════════════════════════════════════════════
  function isQuarantined(id, now) {
    const until = S.quar[id];
    return Number.isFinite(until) && until > (now || Date.now());
  }

  // v16.0.0 (DD27 F1): S.quar is garbage-collected. Every quarantine() write and the boot sweep drop expired timestamp entries.
  // Auction-listing strike counters (auclistn:*) are {n, at} records that expire QUAR_STRIKE_TTL_MS after their latest strike,
  // and only the newest QUAR_STRIKE_MAX are kept. Bare-number v15 strikes are migrated in place (their 7-day clock starts now).
  // isQuarantined() is unchanged: only a finite numeric timestamp in the future is an active quarantine.
  const QUAR_STRIKE_PREFIX = 'auclistn:';
  const QUAR_STRIKE_MAX = 100;
  const QUAR_STRIKE_TTL_MS = 7 * 24 * 3600000;
  function quarStrikeOf(v, now) {
    if (v && typeof v === 'object') {
      const n = Math.floor(Number(v.n) || 0);
      const at = Number(v.at);
      return { n: n > 0 ? n : 0, at: Number.isFinite(at) && at > 0 ? at : now };
    }
    const n = Number(v);
    return { n: Number.isFinite(n) && n >= 1 && n < 1e6 ? Math.floor(n) : 0, at: now };
  }
  function quarPrune(now) {
    const t = Number(now) || Date.now();
    if (!S.quar || typeof S.quar !== 'object' || Array.isArray(S.quar)) { S.quar = {}; return 1; }
    let removed = 0;
    const strikes = [];
    for (const k of Object.keys(S.quar)) {
      const v = S.quar[k];
      if (k.startsWith(QUAR_STRIKE_PREFIX)) {
        const s = quarStrikeOf(v, t);
        if (!(s.n > 0) || t - s.at > QUAR_STRIKE_TTL_MS) { delete S.quar[k]; removed++; continue; }
        if (!v || typeof v !== 'object' || v.n !== s.n || v.at !== s.at) S.quar[k] = s;
        strikes.push([k, s.at]);
        continue;
      }
      if (!(typeof v === 'number' && Number.isFinite(v) && v > t)) { delete S.quar[k]; removed++; }
    }
    if (strikes.length > QUAR_STRIKE_MAX) {
      strikes.sort((a, b) => a[1] - b[1]);
      for (const [k] of strikes.slice(0, strikes.length - QUAR_STRIKE_MAX)) { delete S.quar[k]; removed++; }
    }
    return removed;
  }
  function quarStrike(key, now) {
    const t = Number(now) || Date.now();
    const s = quarStrikeOf(S.quar[key], t);
    const n = (s.n > 0 && t - s.at <= QUAR_STRIKE_TTL_MS ? s.n : 0) + 1;
    S.quar[key] = { n, at: t };
    return n;
  }
  function quarantine(id, ms) {
    const now = Date.now();
    S.quar[id] = now + (ms || 6 * 3600000);
    quarPrune(now);
    saveQuar();
  }
  function quarBootSweep(now) {
    const removed = quarPrune(Number(now) || Date.now());
    saveQuar();   // also persists migrated {n, at} strikes; lsWrite skips an identical payload
    if (removed) diagTrace('quar', 'boot sweep dropped ' + removed + ' expired quarantine / strike entr' + (removed === 1 ? 'y' : 'ies'));
    return removed;
  }

  // v15.2.4 (David, Dec 23 2026 8:33 AM ET): DQS and SBO exist only to make orbs for listing buy orders. They hard-stop when all
  // FISH_MAX_OPEN slots are listed, when no qualifying bucket has an empty slot to fund, when the wallet (minus live bids) already
  // covers the open orders plus the planned cheap-first bids of the empty slots, and at regen >= 4,200 (regen-pin safety).
  function slotFundingNeed(now) {
    return committedOpenOrders() + plannedEmptySlotBids(now).reduce((a, b) => a + b, 0);
  }
  // v15.3.0: also closed for 10 min after any buy-order cancel (a rebalance / reprice leaves a momentary free slot that must never open
  // selling). Short orders count as listed slots and never open selling.
  
  function dqsGateReason(now) {
    if (nearEtMidnight(now)) return 'ET midnight quiet band';   // DD119 F5
    if (!cfg.dqsOn) return 'DQS off';
    if (S.colPartial) return 'Collection read incomplete';
    if (S.day.dqsCopies >= DQS_DAY_COPY_CAP || S.day.dqsSessions >= DQS_DAY_SESS_CAP) return 'daily cap';
    { const rg = recycleGateReason(now, 'dqs'); if (rg) return rg; }
    if (now < (S.dqsNextAt || 0)) return 'backoff until ' + diagTs(S.dqsNextAt) + ' ET';
    return '';
  }
  

  // v15.3.2: SBO never gives up more than DQS_DUPE_MAX_LOSS (0.85) pts per orb received, whatever the reinvest rate or cfg says
  // (v15.3.1 allowed max(0.45, reinvest - 0.25) = ~1.4/o at a 1.66/o reinvest rate).
  function sboMaxLossPerOrb(rRate) {
    const cfgCap = Number(cfg.dqsDupeMaxLoss);
    return Math.min(DQS_DUPE_MAX_LOSS, Number.isFinite(cfgCap) && cfgCap > 0 ? cfgCap : DQS_DUPE_MAX_LOSS, Math.max(0.45, (Number(rRate) || 0) - 0.25));
  }
  


  function aucListQuarKey(c) { return 'auclist:' + printGroupKey(c); }

  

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
  // v15.3.2: our own bid is still the top on this auction (the site's myBid not outbid, or a just-placed bid it has not shown yet).
  // A snipe there would only raise our own price, so it is never a candidate.
  function aucMyTopBid(auc) {
    if (!auc) return false;
    const mb = auc.myBid;
    if (mb && (typeof mb !== 'object' || String(mb.status || '') !== 'outbid')) return true;
    const id = String(auc.id);
    return (S.myAuctionBids || []).some((b) => b && String(b.id) === id && b.myBid && String(b.myBid.status || '') !== 'outbid');
  }
  

  // v15.3.2: bids placed today and their orbs from the same day counters (v15.3.1 showed 'bid attempts 0 (1,328o)': a per-boot
  // count next to a per-day orb sum). Orbs bid earlier today by a build without the day count are shown apart.
  
  // v15.2.1 Copy Diag only (no requests): why the cached auctions were not bid on.
  

  // Night rest: 01:00-03:00 ET with per-ET-day seeded jitter (start +0..20 min, end -0..20 min), stable for the whole day.
  function nightRestBounds(now) {
    const k = etDayKey(now);
    let h = 2166136261;
    for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    const startOff = h % 21;
    const endOff = (h >>> 8) % 21;
    return { startMin: 60 + startOff, endMin: 180 - endOff, startOff, endOff };
  }
  function nearEtMidnight(now) { const m = etMinuteOfDay(now); return m >= 1438 || m < 2; }   // DD119 F5: 23:58:00-00:01:59 ET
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
  

  // Daytime micro-breaks: 90-240 s pauses only when nothing productive is pending, so no orbs or points are lost.
  const micro = { until: 0, nextOkAt: 0, count: 0, totalMs: 0 };
  // v15.2.4: the slots are settled when all effectiveMaxOpen() are open or no affordable bucket can take another order right now.
  function slotsSettled(now) {
    if (S.openOrders.length >= effectiveMaxOpen(now)) return true;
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
    diagTrace('rest', 'micro-break ' + Math.round(dur / 1000) + 's (' + S.openOrders.length + '/' + effectiveMaxOpen(now) + ' slots settled, no pending work)');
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
    const cap = effectiveMaxOpen(now);
    if (open >= cap) return 'all ' + open + '/' + cap + ' slots filled · watching';
    let ranked = [];
    try { ranked = rankBuyOpportunities(now); } catch (_) { ranked = []; }
    parts.push(open + '/' + cap + ' slots open');
    { const sf = v164ShapeFrozen(); if (sf) parts.push('orders-read shape check: ' + sf + ' (new placements wait for a second read)'); }   // v16.4.0 (U7)
    if (!ranked.length) {
      const t1 = BUY_BUCKETS.filter((b) => b.tier === 1);
      const failed = t1.filter((b) => { const bk = S.books[b.id]; return bk && bk.failAt && (!bk.at || bk.failAt > bk.at); });
      const noBook = t1.filter((b) => !bookFreshFor(b, now));
      if (failed.length) parts.push(failed.length + ' T1 book probes failed (last: ' + ((S.obs.lastProbeFail && S.obs.lastProbeFail.why) || 'unknown') + ')');
      else if (noBook.length) parts.push(noBook.length + ' T1 books not read yet');
      else parts.push('no bucket qualifies at the live floor');
    } else if (!ranked.some((x) => x.affordable)) parts.push('ranked buckets unaffordable (' + v164BinderWhy(now, ranked) + ')');
    if (!holdingsComplete()) parts.push('holdings incomplete');
    return parts.join(' · ');
  }
  // v16.4.0 (Diag): which line keeps the best ranked placement out ("ranked buckets unaffordable"), e.g. "line 1: cash 1669o < largest
  // single fill 2356o (short leg-icon x4 @2356)". Read-only (v16FundingGate on the live fund state).
  function v164BinderWhy(now, ranked) {
    const best = (ranked || []).find((x) => x && x.bid > 0);
    if (!best) return 'nothing ranked';
    const cash = v16Cash();
    const shorts = S.openOrders.filter((o) => o && o.short === true);
    const sh = shorts.length ? ' (short ' + v164ShortGroups(shorts) + ')' : '';
    if (shortOrderBlocks()) { const top = shorts.reduce((m, o) => Math.max(m, Number(o.price) || 0), 0); return 'line 1: cash ' + cash + 'o < short order ' + top + 'o' + sh; }
    if (slotRoom(best.premium === true, now, undefined, best.stdOverflow === true) <= 0) return 'no ' + (best.premium === true ? '' : 'non-premium ') + 'slot room' + sh;
    const g = v16FundingGate(v16FundState(), best.bid, best.lam, v16LaneOfBucketId(best.bucket ? best.bucket.id : '', best.mode === 'targeted'));
    if (g.ok) return 'funding lines pass for ' + best.bid + 'o' + sh;
    const line = /^cash -?\d+o < largest single fill/.test(g.why) ? 'line 1' : /^open orders /.test(g.why) ? 'coverage line' : /^hard cap/.test(g.why) ? 'hard cap' : 'line 2';
    return line + ': ' + g.why + sh;
  }
  function v164ShortGroups(shorts) {
    const g = new Map();
    for (const o of shorts) { const b = BUY_BUCKETS.find((y) => orderMatchesBucket(o, y)); const k = (b ? b.id : 'other') + '|' + Math.round(Number(o.price) || 0); g.set(k, (g.get(k) || 0) + 1); }
    return [...g.entries()].map(([k, n]) => k.split('|')[0] + ' x' + n + ' @' + k.split('|')[1]).join(', ');
  }
  // Short orders by bucket and price, and the time regen needs to make them live again.
  function v164ShortDetail(now) {
    void now;
    const shorts = S.openOrders.filter((o) => o && o.short === true);
    if (!shorts.length) return '';
    const cash = v16Cash(), need = shorts.reduce((m, o) => Math.max(m, Number(o.price) || 0), 0), ph = Math.max(0, Number(S.wallet && S.wallet.perHour) || 0);
    const eta = cash >= need ? 'cash ' + cash + ' covers them (live on the next Orders read)' : ph > 0 ? 'cash ' + cash + ' -> ' + need + ' in ~' + Math.ceil(((need - cash) / ph) * 60) + ' min at regen rate' : 'cash ' + cash + ' -> ' + need + ' (no regen rate read)';
    return ' [' + v164ShortGroups(shorts) + '] | ' + eta;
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

  // v16.0.0 (G82/G83): a 429 on any /api/ response (the page's own calls; zero extra requests) pauses every UI step for 60 s,
  // doubling for each further 429 within 10 min, capped at 15 min.
  function noteRateLimit(path, now) {
    const r = S.rl || (S.rl = { n: 0, last: 0, until: 0, streak: 0 });
    r.streak = now - (r.last || 0) <= 10 * 60000 ? (r.streak || 0) + 1 : 1;
    r.last = now; r.n = (r.n || 0) + 1;
    const ms = Math.min(15 * 60000, 60000 * Math.pow(2, Math.min(4, r.streak - 1)));
    r.until = Math.max(r.until || 0, now + ms);
    diagCount('net', 'http429'); diagTrace('net', '429 on ' + String(path).slice(0, 60) + ' -> backoff ' + Math.round(ms / 1000) + 's');
  }
  function decideNextAction(now) {
    sanitizeBooks();
    if (!cfg.running) return { action: 'idle', why: 'paused' };
    if (agreeGate()) return { action: 'idle', why: 'Rules/TOS gate open — manual action required' };
    if (S.rl && now < (S.rl.until || 0)) return { action: 'wait', why: '429 rate-limit backoff until ' + diagTs(S.rl.until) + ' ET (' + (S.rl.n || 0) + ' x 429 since boot)' };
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
      if (bestSnipe) return { action: 'auc_snipe', cand: bestSnipe, why: 'snipe ' + bestSnipe.auc.card.name + ' @ ' + bestSnipe.minBid + 'o (' + bestSnipe.ppo.toFixed(2) + '/o, ' + Math.round(bestSnipe.leftMs / 1000) + 's left)' };
    }
    // v16.2.3: per-card bid data expires after 30 min; cap guard used to return first and starve the refresh (live 00:10 ET: Cap Guard
    // ACTIVE at regen 4,399 with bids 24 min old -> "No card bid data"). The read-only refresh now runs ahead of cap guard when due.
    const bidsDue = cfg.buyOrdersOn && ordersFresh(now) && bidsRefreshDue(now);
    const bidsPlan = (tail) => ({ action: 'refresh_market_bids', why: 'per-card bid data ' + (Number(S.bidsAt) > 0 ? diagAge(S.bidsAt, now) : 'never read') + ' with targeted orders open - re-reading Collection page' + tail });
    if (capGuardActive(now)) {
      if (bidsDue) return bidsPlan(' (cap guard active)');
      const sur = drainBudget();
      return { action: 'cap_guard', why: 'regen ' + Math.round(Number(S.wallet.regen) || 0) + '/5000 — orders first, then surplus drain ' + sur.toLocaleString('en-US') + 'o at >= ' + drainFloorPts().toFixed(2) + '/o (off at ' + DRAIN_OFF_REGEN + ')' };
    }
    // v15.0.4: know the real open buy orders before placing / counting slots (cold start read "orders synced never", open 0/4).
    if (cfg.buyOrdersOn && !ordersFresh(now) && now >= (S.ordersSyncNextAt || 0)) {
      return { action: 'sync_orders', why: !S.ordersAt ? 'open buy orders never synced - reading Orders tab' : S.ordersNeedSync ? 'confirming open buy orders after a placement - reading Orders tab' : 'open buy orders read is stale - reading Orders tab' };
    }
    // v16.2.2: refresh stale per-card bid data before outbid cancels / placement read it (after sync and snipe).
    if (bidsDue) return bidsPlan('');
    if (cfg.buyOrdersOn && ordersFresh(now) && now >= (S.dupCancelNextAt || 0)) {
      const cp = orderCancelPlan(now);
      if (cp) return { action: 'cancel_order', plan: cp, why: cancelPlanWhy(cp) };
    }
    if (cfg.buyOrdersOn && ordersFresh(now) && S.openOrders.length < effectiveMaxOpen(now) && !v164ShapeFrozen()) {   // v16.4.0 (U7): a frozen shape skips placement so the tick falls through to the other actions
      const ranked = rankBuyOpportunities(now).filter((x) => x.affordable);
      if (ranked.length) {
        return { action: 'place_order', opp: ranked[0], why: 'slot ' + (S.openOrders.length + 1) + '/' + effectiveMaxOpen(now) + ' -> ' + ranked[0].mode + ' ' + ranked[0].bucket.id + ' @ ' + ranked[0].bid + 'o' };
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
    if (!S.colPartial) {
      // v16.1: the regen < 4,200 wait deadlocked selling (cap guard holds regen at 4,200-5,000); v161SellGate decides every pause now.
      if ((S.wallet.regen || 0) < 4200) {
        const aucCands = selectAuctionListCandidates(now);
        if (aucCands.length) return { action: 'auc_list', cand: aucCands[0], why: 'auction flip ' + aucCands[0].card.name + ' (~+' + aucCands[0].netExpected + 'o)' };
      }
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
      // v15.3.2: a leading icon glyph is ignored and whitespace-only text falls back to the aria-label.
      const norm = (v) => String(v || '').replace(/\s+/g, ' ').trim().replace(/^[^A-Za-z0-9]+/, '');
      const t = norm(el.textContent) || norm(el.getAttribute && el.getAttribute('aria-label'));
      return BANNED_CONTROL_RE.test(t);
    } catch (_) { return false; }
  }

  async function hpress(el) {
    if (GDH().zombieActive()) return false;   // v16 (DD62 S-3): watchdog cool-off
    if (!el || !el.isConnected || el.disabled) return false;
    if (isTradeInControl(el) || dd72Forbidden(el, 'pre')) {   // DD72: central forbidden-button guard (pre-pace)
      S.tradeInRefused++;
      warn('refused to press banned control: ' + txt(el));
      return false;
    }
    if (cfg.humanPace) await sleep(rnd(80, 240));
    if (!el.isConnected || el.disabled) return false;
    S.lastPressAt = Date.now();
    try { humanPointerSequence(el); } catch (_) {}
    if (!el.isConnected || el.disabled) return false;
    if (dd72Forbidden(el, 'post')) { S.tradeInRefused++; warn('refused to press banned control (post-pace re-check): ' + txt(el)); return false; }   // DD72/DD106: the label can change during the pace
    try { el.click(); } catch (_) { return false; }
    S.humanClicks = (S.humanClicks || 0) + 1;
    return true;
  }

  // ===== v16 splice: dd72_dom_resilience_snippet.js (DD72, wired by DD130) =====
  // DD72 (Dec 23 2026): v16 DOM resilience drop-in - forbidden-click central guard, modal settlement, SPA-navigation verify,
  // detached-node retry, bounded waits. Pure DOM reads + the caller's own press primitive; zero network, zero new API calls.
  // Splice: paste inside the main IIFE after hpress/waitFor; in hpress replace "if (isTradeInControl(el))" with
  // "if (dd72Forbidden(el, 'pre'))" and add "if (dd72Forbidden(el, 'post')) return false;" right before el.click().

  const DD72 = { refused: 0, byRule: {}, last: null, detachRetries: 0, settleTimeouts: 0, navTimeouts: 0 };

  const DD72_ZW_RE = /[\u200B-\u200D\u2060\uFEFF\u00AD]/g;
  const DD72_DASH_RE = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;
  function dd72Norm(s) {
    let t = String(s == null ? '' : s);
    try { t = t.normalize('NFKC'); } catch (_) { /* old engine */ }
    t = t.replace(DD72_ZW_RE, '').replace(DD72_DASH_RE, '-').replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' ');
    t = t.replace(/\s+/g, ' ').trim();
    // Strip leading icon glyphs / emoji / bullets so "\u{1F501} Trade-in" reads as "Trade-in".
    t = t.replace(/^[^\p{L}\p{N}+\-\u2212]+/u, '').trim();
    return t;
  }

  // Each rule: [id, regex] tested against every label of the element and of its interactive ancestors.
  function dd72LabelRule(lab) {
    if (/\btrade[\s-]*in\b/i.test(lab)) return 'trade-in';
    if (/\bsell\s+(?:all\s+)?(?:my\s+|your\s+)?(?:duplicates?|dupes?)\b/i.test(lab)) return 'sell-duplicates';
    if (/^(?:quick[\s-]*)?sell\s+all\b/i.test(lab)) return 'sell-all';
    if (/^sell\b.*\bto\s+(?:the\s+)?buy[\s-]*orders?\b/i.test(lab)) return 'bulk-sbo';
    if (/\b(?:fill|sell\s+into)\s+(?:all\s+)?buy[\s-]*orders?\b/i.test(lab)) return 'bulk-sbo';
    if (/\b(?:agree|accept|acknowledge|consent)\b.*\b(?:rules|terms|tos)\b/i.test(lab)) return 'rules-tos';
    if (/\b(?:rules|terms|tos)\b.*\b(?:agree|accept|acknowledge|consent)\b/i.test(lab)) return 'rules-tos';
    if (/^(?:accept|decline|reject|counter)(?:\s+(?:trade|offer|trade offer|proposal|request))?$/i.test(lab)) return 'p2p';
    if (/\b(?:accept|decline|reject|counter|send|propose)\s+(?:the\s+)?(?:trade|offer)s?\b/i.test(lab)) return 'p2p';
    if (/^trades?$/i.test(lab)) return 'p2p';
    if (/^open\b(?!\s*[-\u00B7\u2022:|]?\s*free$).*?[\d,]+\s*(?:o|orbs?)?$/i.test(lab)) return 'paid-pack';
    if (/\bbuy\s+(?:[\d,]+\s+)?packs?\b/i.test(lab)) return 'paid-pack';
    if (/^open\s+(?:[\d,]+\s+)?(?:more\s+)?packs?\b/i.test(lab)) return 'paid-pack';
    return '';
  }
  const DD72_HREF_RE = /^\/?(?:trade|trades|rules|terms|tos)(?:[/?#]|$)|\/(?:trade|trades|rules|terms|tos)(?:[/?#]|$)/i;
  const DD72_CTX_RE = { tos: /\b(?:rules|terms|tos)\b/i, agree: /\b(?:agree|accept|acknowledge|consent)\b/i, trade: /\b(?:trade offer|incoming trade|trade request|offers? you|wants to trade)\b/i, bulk: /\btrade[\s-]*in\b|\bsell\s+(?:all\s+)?duplicates\b|\bsell\s+all\b/i };
  const DD72_AFFIRM_RE = /^(?:i\s+)?(?:agree|accept|acknowledge|consent|continue|confirm|yes|ok|okay|sell|trade|submit)\b/i;
  const DD72_INTERACTIVE = 'button, a, [role="button"], [role="menuitem"], [role="menuitemcheckbox"], [role="option"], [role="tab"], [role="link"], [role="checkbox"], [role="switch"], label, summary, input';

  function dd72Labels(el) {
    const out = [];
    const add = (v) => { const n = dd72Norm(v); if (n) out.push(n); };
    add(el.textContent);
    if (el.getAttribute) {
      add(el.getAttribute('aria-label'));
      add(el.getAttribute('title'));
      add(el.getAttribute('data-action'));
      const lb = el.getAttribute('aria-labelledby');
      if (lb && el.ownerDocument) for (const id of lb.split(/\s+/)) { const r = el.ownerDocument.getElementById(id); if (r) add(r.textContent); }
    }
    if (typeof el.value === 'string' && /^(input|button)$/i.test(el.tagName || '')) add(el.value);
    return out;
  }

  function dd72DialogRule(dt) {
    if (DD72_CTX_RE.tos.test(dt) && DD72_CTX_RE.agree.test(dt)) return 'rules-tos-dialog';
    if (DD72_CTX_RE.trade.test(dt)) return 'p2p-dialog';
    if (DD72_CTX_RE.bulk.test(dt)) return 'bulk-dialog';
    return '';
  }

  // Returns { forbidden, rule, label }. Fails CLOSED: anything unreadable is treated as forbidden.
  function isForbiddenButton(el) {
    try {
      if (!el || el.nodeType !== 1) return { forbidden: true, rule: 'not-an-element', label: '' };
      const chain = [];
      for (let n = el, depth = 0; n && n.nodeType === 1 && depth < 8; n = n.parentElement, depth++) {
        if (n === el || n.matches(DD72_INTERACTIVE)) chain.push(n);
      }
      for (const n of chain) {
        for (const lab of dd72Labels(n)) { const id = dd72LabelRule(lab); if (id) return { forbidden: true, rule: id, label: lab.slice(0, 80) }; }
        const href = n.getAttribute && n.getAttribute('href');
        if (href && DD72_HREF_RE.test(href)) return { forbidden: true, rule: 'forbidden-href', label: href.slice(0, 80) };
      }
      // Context: an affirmative control or any checkbox inside a Rules/TOS, P2P-trade or bulk/Trade-in dialog.
      const dlg = el.closest('[role="dialog"], [role="alertdialog"], dialog');
      if (dlg) {
        const dt = dd72Norm(dlg.textContent);
        const isBox = el.matches('input[type="checkbox"], [role="checkbox"], [role="switch"]') || !!el.closest('[role="checkbox"], [role="switch"]');
        const own = dd72Labels(el.closest('button, a, [role="button"], input') || el)[0] || '';
        const negative = /^(?:cancel|close|back|no|dismiss)$/i.test(own);
        if (DD72_AFFIRM_RE.test(own) || isBox) {
          const rule = negative ? '' : dd72DialogRule(dt);
          return rule ? { forbidden: true, rule, label: own.slice(0, 80) } : { forbidden: false, rule: '', label: '' };
        }
      }
      return { forbidden: false, rule: '', label: '' };
    } catch (_) {
      return { forbidden: true, rule: 'guard-error', label: '' };
    }
  }

  // Called by hpress twice: before the human pace sleep ('pre') and immediately before el.click() ('post'),
  // because React reuses button nodes and a label can change during the 80-240 ms pace.
  function dd72Forbidden(el, phase) {
    const r = isForbiddenButton(el);
    if (!r.forbidden) return false;
    DD72.refused++;
    DD72.byRule[r.rule] = (DD72.byRule[r.rule] || 0) + 1;
    DD72.last = { at: Date.now(), rule: r.rule, label: r.label, phase: phase || 'pre' };
    return true;
  }

  function dd72Shown(el) {
    if (!el || !el.isConnected) return false;
    if (el.closest && el.closest('[hidden], [aria-hidden="true"], [inert]')) return false;
    try { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; } catch (_) { return false; }
  }

  function dd72Sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

  function dd72Sig(el) {
    if (!el) return '';
    let s = dd72Norm(el.textContent);
    try { for (const b of el.querySelectorAll('button, input')) s += '|' + dd72Norm(b.textContent || b.value) + (b.disabled ? ':d' : ':e'); } catch (_) { /* detached */ }
    return s;
  }

  // Polls (no reliance on mutations) until find() returns a connected, shown element whose text + button state has been
  // identical for quietMs and verify(el) passes. Re-finds every tick, so a re-rendered (detached) node is replaced.
  // Bounded: hard deadline AND tick cap. Refuses a dialog that is a forbidden kind (bulk / Trade-in / TOS / P2P).
  async function waitModalSettled(find, opts) {
    const o = Object.assign({ timeoutMs: 8000, quietMs: 250, pollMs: 120, verify: null, refuseForbiddenDialog: true }, opts || {});
    const t0 = Date.now();
    const maxTicks = Math.ceil(o.timeoutMs / Math.max(10, o.pollMs)) + 3;
    let node = null, sig = '', since = 0, detaches = 0, lastWhy = 'not found', ticks = 0;
    while (ticks++ < maxTicks && Date.now() - t0 <= o.timeoutMs) {
      let el = null;
      try { el = find(); } catch (e) { el = null; lastWhy = 'find threw: ' + String((e && e.message) || e).slice(0, 60); }
      if (node && el !== node && !node.isConnected) { detaches++; DD72.detachRetries++; }
      if (el && dd72Shown(el)) {
        const s = dd72Sig(el);
        if (el !== node || s !== sig) { node = el; sig = s; since = Date.now(); lastWhy = 'settling'; }
        else if (Date.now() - since >= o.quietMs) {
          if (o.refuseForbiddenDialog && el.matches && el.matches('[role="dialog"], [role="alertdialog"], dialog')) {
            const dt = dd72Norm(el.textContent);
            if (DD72_CTX_RE.bulk.test(dt) || (DD72_CTX_RE.tos.test(dt) && DD72_CTX_RE.agree.test(dt)) || DD72_CTX_RE.trade.test(dt)) {
              return { ok: false, el: null, why: 'forbidden dialog kind', ms: Date.now() - t0, detaches, ticks };
            }
          }
          let v = { ok: true, why: '' };
          if (o.verify) { try { v = o.verify(el) || { ok: false, why: 'verify returned nothing' }; } catch (e) { v = { ok: false, why: 'verify threw' }; } }
          if (v.ok) return { ok: true, el, why: '', ms: Date.now() - t0, detaches, ticks };
          lastWhy = 'verify: ' + (v.why || 'failed');
          since = Date.now(); // re-verify only after another quiet window
        }
      } else if (el) { lastWhy = 'not shown'; node = null; sig = ''; }
      else if (node) { node = null; sig = ''; lastWhy = 'detached'; }
      await dd72Sleep(o.pollMs);
    }
    DD72.settleTimeouts++;
    return { ok: false, el: null, why: 'timeout (' + lastWhy + ')', ms: Date.now() - t0, detaches, ticks };
  }

  // DD5 waitStable successor: root re-resolved on every check (an SPA swap of <main> no longer freezes it), pred/fresh
  // exceptions are caught, and a polling fallback re-checks even when no mutation arrives (fresh() can flip on network data).
  function dd72WaitStable(pred, opts) {
    // v16.0.0: poll-only (v15 perf rule: no MutationObserver). pred() is re-evaluated every pollMs (>= 150 ms) against the live DOM, so an
    // SPA swap of <main> cannot freeze it; a value counts once it has stayed truthy (same node, when it is a node) for quietMs.
    const o = Object.assign({ timeoutMs: 6000, quietMs: 120, pollMs: 150, fresh: null }, opts || {});
    const gap = Math.max(150, Number(o.pollMs) || 150);
    return new Promise((resolve) => {
      const t0 = Date.now(); let cand = null, since = 0;
      const val = () => { try { return (!o.fresh || o.fresh()) ? pred() : null; } catch (_) { return null; } };
      const idOf = (v) => (v && typeof v === 'object' && v.nodeType) ? v : (v ? 1 : null);
      const tick = () => {
        const v = val(), id = idOf(v);
        if (id !== null) {
          if (cand !== id) { cand = id; since = Date.now(); }
          else if (Date.now() - since >= o.quietMs) { resolve(v); return; }
        } else { cand = null; since = 0; }
        if (Date.now() - t0 >= o.timeoutMs) { resolve(null); return; }
        setTimeout(tick, gap);
      };
      tick();
    });
  }

  // Re-resolves the element right before pressing; a node detached between lookup and press is never pressed.
  async function dd72PressFresh(resolve, press, opts) {
    const o = Object.assign({ retries: 2, gapMs: 150 }, opts || {});
    for (let i = 0; i <= o.retries; i++) {
      let el = null;
      try { el = resolve(); } catch (_) { el = null; }
      if (el && el.isConnected && dd72Shown(el) && !el.disabled) {
        if (dd72Forbidden(el, 'fresh')) return { ok: false, why: 'forbidden control' };
        let ok = false;
        try { ok = !!(await press(el)); } catch (_) { ok = false; }
        if (ok) return { ok: true, el, tries: i + 1 };
        if (el.isConnected) return { ok: false, why: 'press refused' };
      }
      DD72.detachRetries++;
      if (i < o.retries) await dd72Sleep(o.gapMs);
    }
    return { ok: false, why: 'element missing or detached after ' + (o.retries + 1) + ' tries' };
  }

  // Tab / section switch that is verified: pressed and then aria-selected / aria-pressed read back true and settle.
  async function dd72OpenTab(findTab, press, opts) {
    const o = Object.assign({ timeoutMs: 8000, quietMs: 200, pollMs: 120, attempts: 2 }, opts || {});
    const on = (t) => !!t && (t.getAttribute('aria-selected') === 'true' || t.getAttribute('aria-pressed') === 'true' || t.getAttribute('data-state') === 'active');
    for (let a = 0; a < o.attempts; a++) {
      const got = await waitModalSettled(findTab, { timeoutMs: o.timeoutMs, quietMs: o.quietMs, pollMs: o.pollMs, refuseForbiddenDialog: false });
      if (!got.ok) { if (a + 1 < o.attempts) continue; return { ok: false, why: 'tab never rendered (' + got.why + ')' }; }
      if (on(got.el)) return { ok: true, el: got.el, pressed: false };
      const pr = await dd72PressFresh(findTab, press, { retries: 1, gapMs: o.pollMs });
      if (!pr.ok) continue;
      const sel = await waitModalSettled(() => { const t = findTab(); return on(t) ? t : null; }, { timeoutMs: Math.min(o.timeoutMs, 4000), quietMs: o.quietMs, pollMs: o.pollMs, refuseForbiddenDialog: false });
      if (sel.ok) return { ok: true, el: sel.el, pressed: true };
    }
    return { ok: false, why: 'tab did not become selected' };
  }

  // SPA navigation: press, then require the URL predicate AND a settled ready element (old page's nodes are not accepted
  // because readyOk must return a node that is connected under the current <main>).
  async function dd72Navigate(findLink, press, urlOk, readyOk, opts) {
    const o = Object.assign({ timeoutMs: 9000, quietMs: 250, pollMs: 120 }, opts || {});
    if (!urlOk(location)) {
      const pr = await dd72PressFresh(findLink, press, { retries: 1, gapMs: o.pollMs });
      if (!pr.ok) return { ok: false, why: 'nav link: ' + pr.why };
      const t0 = Date.now(), cap = Math.ceil(o.timeoutMs / o.pollMs) + 2;
      for (let i = 0; i < cap && !urlOk(location) && Date.now() - t0 < o.timeoutMs; i++) await dd72Sleep(o.pollMs);
      if (!urlOk(location)) { DD72.navTimeouts++; return { ok: false, why: 'url did not change' }; }
    }
    const ready = await waitModalSettled(() => { try { const r = readyOk(); return r && r.isConnected ? r : null; } catch (_) { return null; } }, { timeoutMs: o.timeoutMs, quietMs: o.quietMs, pollMs: o.pollMs, refuseForbiddenDialog: false });
    if (!ready.ok) { DD72.navTimeouts++; return { ok: false, why: 'page not ready (' + ready.why + ')' }; }
    return { ok: true, el: ready.el };
  }

  // Copy Diag: names WHY a buy-order row lookup failed instead of a bare "order row not found".
  // rows: [{cells:[card, price, filledQty, status, ...], key:string|null}], v: {price, filled, qty, name, key, verWords:[], rarity}
  function dd72ClassifyRowMiss(rows, v, ctx) {
    const c = Object.assign({ page: 1, hasNextPage: false, listTab: true }, ctx || {});
    if (!c.listTab) return { reason: 'list-tab-missing' };
    if (!rows || !rows.length) return { reason: c.hasNextPage ? 'list-empty-page' : 'list-empty' };
    const num = (s) => Number(String(s || '').replace(/up to/i, '').replace(/[^\d]/g, '')) || 0;
    const open = rows.filter((r) => /^open$/i.test(String(r.cells[3] || '').trim()));
    const price = open.filter((r) => num(r.cells[1]) === Number(v.price));
    const fq = price.filter((r) => { const m = /^(\d+)\s*(?:\/|\bof\b)\s*(\d+)$/i.exec(String(r.cells[2] || '').trim()); return m && Number(m[1]) === (Number(v.filled) || 0) && Number(m[2]) === (Number(v.qty) || 1); });
    const keyed = fq.filter((r) => r.key && r.key === String(v.key));
    if (keyed.length) return { reason: 'matched-by-key', count: keyed.length };
    const nm = String(v.name || '').toLowerCase().trim();
    if (!nm && fq.every((r) => !r.key)) return { reason: 'identity-unknown', count: fq.length, hint: 'no level name and no data-key on rows' };
    const named = fq.filter((r) => nm && dd72Norm(r.cells[0]).toLowerCase().startsWith(nm));
    if (named.length) return { reason: 'version-or-rarity-mismatch', count: named.length };
    if (!price.length) return { reason: c.hasNextPage ? 'not-on-page-' + c.page : 'price-mismatch', count: 0 };
    if (!fq.length) return { reason: 'filled-qty-mismatch', count: price.length };
    return { reason: c.hasNextPage ? 'not-on-page-' + c.page : 'name-mismatch', count: fq.length };
  }

  function dd72DiagLine() {
    const rules = Object.keys(DD72.byRule).map((k) => k + '=' + DD72.byRule[k]).join(', ') || 'none';
    return '[DOM guard] refused ' + DD72.refused + ' (' + rules + ') | detach retries ' + DD72.detachRetries + ' | settle timeouts ' + DD72.settleTimeouts + ' | nav timeouts ' + DD72.navTimeouts + (DD72.last ? ' | last ' + DD72.last.rule + ' "' + DD72.last.label + '" (' + DD72.last.phase + ')' : '');
  }

  // ===== end dd72 =====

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
        await GDH().withDeadline(S.holdingsJob, GDH().T.holdingsMs, 'holdings-job', false);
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
    // v16.0.0 DD82 (G80/G81): only the action bar's own text is read (never document.body); a missing bar or changed copy -> null.
    return IO.buyOrderCountFromBar(bar ? dqsDomText(bar) : null);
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
    if (!hasBar() && boBefore === null) return { stepped: 0, aborted: true, why: 'action bar unreadable - fail-closed abort' };   // v16.0.0: null never reads as 0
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
    if (boAfter !== null && !(boAfter > boBefore)) return { stepped, aborted: false, why: 'ok' };   // null (unreadable bar) -> step back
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
    } else { const b2 = boNow(); if (b2 === null || b2 > boBefore) return { stepped: 0, aborted: true, why: 'rollback failed — fail-closed abort' }; }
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
  // v16.1.1: consecutive 'competing top above the cap' targeted placement failures per bucket (live 17:42-17:51 ET Dec 24: hi-leg-std
  // failed 19 times in a row, one print held each time, starving stale Tier-1 book probes and Surplus Drain). 3 in a row hold the
  // targeted bucket 15 min through the existing orderfail:targeted:<bucket> quarantine; a placed targeted order in that bucket or a
  // completed book probe of it resets the count.
  const V1611_TOPCAP_FAILS = new Map();
  function v1611ResetTopCapFails(bucketId) { V1611_TOPCAP_FAILS.delete(String(bucketId)); }
  function v1611NoteTopCapFail(bucketId) {
    const id = String(bucketId), n = (V1611_TOPCAP_FAILS.get(id) || 0) + 1;
    if (n < 3) { V1611_TOPCAP_FAILS.set(id, n); return n; }
    V1611_TOPCAP_FAILS.delete(id);
    quarantine('orderfail:targeted:' + id, 15 * 60000);
    diagTrace('orders', 'targeted ' + id + ': ' + n + ' competing-top-above-cap failures in a row - bucket held 15 min');
    return n;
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
      const emptyShown = () => !!byText(document, 'p, div, span', /^No cards$/i);
      let entries = await waitFor(() => { const e = entriesFor(); return !stale() && e.length ? e : null; }, 6000) || [];
      // v16.2.0 (live Dec 24-25: one-off 'no Browse tiles or rows rendered' on em-leg-fa / em-myth-std / hi-leg-std / leg-icon that read
      // fine on the next probe): a slow filter re-render can leave the list empty or stale past 6 s. Settle up to PROBE_SETTLE_MS more
      // (DOM reads only, no click), stopping early on 'No cards' or a page change; a list still stale at the end fails as loading.
      if (!entries.length && onExchangeBrowse() && !emptyShown()) {
        const t1 = Date.now();
        const got = await waitFor(() => { if (!onExchangeBrowse() || emptyShown()) return { e: [] }; const e = entriesFor(); return !stale() && e.length ? { e } : null; }, PROBE_SETTLE_MS);
        entries = got ? got.e : [];
        S.obs.probeLag = Object.assign({ n: 0, ok: 0 }, S.obs.probeLag && typeof S.obs.probeLag === 'object' ? S.obs.probeLag : {});
        S.obs.probeLag.n++;
        if (entries.length) { S.obs.probeLag.ok++; diagTrace('probe', bucket.id + ': Browse list rendered ' + Math.round((Date.now() - t1) / 100) / 10 + ' s after the 6 s read - recovered'); }
      }
      if (!entries.length) {
        if (!onExchangeBrowse()) return probeFail(bucket, 'page left Exchange > Browse before reading - nothing clicked', true);
        if (emptyShown()) return probeFail(bucket, 'Browse shows "No cards" for ' + bucket.id + ' filters', true);
        if (stale()) return probeFail(bucket, 'Browse list still loading after ' + Math.round((6000 + PROBE_SETTLE_MS) / 1000) + ' s (stale render)', false);
        return probeFail(bucket, multiVer ? 'no ' + bucket.verLbl + ' tiles on the ' + verLbl + ' Browse page' : 'no Browse tiles or rows rendered (cards/list view, ' + Math.round((6000 + PROBE_SETTLE_MS) / 1000) + ' s)', true);
      }
      const scan = browseVolumeScan();

      const quotes = [];
      let opened = 0, noQuote = 0, mismatched = 0;
      const tried = new Set();
      for (let pg = 0; pg < 3 && quotes.length < 6; pg++) {
        entries = v161ProbeOrder(bucket, entriesFor(), Date.now());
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
      v1611ResetTopCapFails(bucket.id);   // v16.1.1: a completed fresh probe resets the bucket's competing-top failure count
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
  // v16.0.2 (live 00:26:38 ET generic Holo 008de961 filled, but the 00:27 / 00:30 diags still counted it open: committed 4,106o vs wallet 3,702o): re-read every 2 min.
  const ORDERS_SYNC_TTL = 2 * 60000;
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
      if (S.openOrders.length >= OPEN_CAP_PROBE_AT) noteRejectAtCap(Date.now(), err, post.status);   // v16.3.0 (P6)
      if (isOpenCapError(err, post.status) && S.openOrders.length >= FISH_BASE_OPEN) noteOpenCapLimit(Date.now(), err, post.status);   // v16.2.0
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
    notePlacedCopy(o, Date.now());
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
  // Every other kind needs the cancel budget: no cancel in the last 15 min, <= 3 per rolling hour (no daily cap since v15.3.2).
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
    return '';
  }
  const orderAgeMs = (o, now) => { const t = Date.parse((o && (o.createdAt || o.created_at || o.created)) || ''); return Number.isFinite(t) ? now - t : -1; };
  function genericBucketOf(o) {
    const sp = orderSpecOf(o) || o;
    return BUY_BUCKETS.find((b) => b.generic && orderMatchesBucket(o, b) && String(sp.set || 'any') === b.set) || null;
  }
  // v15.3.2: per-order cancel backoff (live 14:23 / 14:25 ET the same buried order was retried after ~2 min with no backoff of its own).
  // Each failed cancel holds THAT order 1 / 3 / 10 min, then 60 min; other orders stay cancellable. The executor's re-check passes allowId.
  const noHold = () => false;
  function cancelFailsMap() { const m = S.obs.cancelFails; if (!m || typeof m !== 'object' || Array.isArray(m)) S.obs.cancelFails = {}; return S.obs.cancelFails; }
  function cancelHeld(o, now, allowId) {
    if (!o || o.id == null) return false;
    const id = String(o.id);
    if (allowId != null && id === String(allowId)) return false;
    const e = cancelFailsMap()[id];
    return !!e && now < (Number(e.next) || 0);
  }
  function noteCancelFail(id, now) {
    const m = cancelFailsMap();
    const k = String(id);
    const n = (Number(m[k] && m[k].n) || 0) + 1;
    const wait = CANCEL_BACKOFF_MS[Math.min(n, CANCEL_BACKOFF_MS.length) - 1];
    m[k] = { n, next: now + wait, at: now };
    for (const x of Object.keys(m)) if (x !== k && now - (Number(m[x] && m[x].at) || 0) > 24 * 3600000) delete m[x];
    saveObs();
    return wait;
  }
  function clearCancelFail(id) { const m = cancelFailsMap(); if (m[String(id)]) { delete m[String(id)]; saveObs(); } }
  // v15.3.2 (David, Dec 23 2026 2:25 PM ET): generic Legendary Icon is cut. An open generic order on a cut stream (spec legendary | icon |
  // any) is cancelled without the rebalance limits; targeted (by-card plain|) icon orders never match here.
  function genericOffCancelPlan(now, held = noHold) {
    for (const o of S.openOrders) {
      const k = genericSpecKey(o);
      if (!k || !realOrderId(o) || held(o)) continue;
      const sp = orderSpecOf(o) || o;
      const bucket = BUY_BUCKETS.find((b) => GENERIC_CUT_IDS.includes(b.id) && !b.generic && orderMatchesBucket(o, b) && String(sp.set || 'any') === b.set);
      if (bucket) return { kind: 'generic_off', key: k, victim: o, bucket };
    }
    return null;
  }
  function runawayCancelPlan(now, pl, held = noHold) {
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
    const victim = pool.filter((o) => (Number(o.filled) || 0) === 0 && !held(o)).sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))[0];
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
  function underpricedCancelPlan(now, held = noHold) {
    for (const o of S.openOrders) {
      const k = genericSpecKey(o);
      if (!k || !realOrderId(o) || (Number(o.filled) || 0) > 0 || held(o)) continue;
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
  function repriceCancelPlan(now, held = noHold) {
    for (const o of S.openOrders) {
      const k = genericSpecKey(o);
      if (!k || !realOrderId(o) || (Number(o.filled) || 0) > 0 || held(o)) continue;
      if (orderAgeMs(o, now) < REPRICE_MIN_AGE_MS) continue;
      const bucket = genericBucketOf(o);
      if (!bucket) continue;
      const pr = computeBucketBid(bucket, now);
      const price = Number(o.price) || 0;
      if (pr.eligible && pr.fresh && pr.bid > 0 && price >= pr.bid * 1.08 && price - pr.bid > 15) return { kind: 'reprice', key: k, victim: o, bucket, target: pr.bid };
    }
    return null;
  }
  function rebalanceCancelPlan(now, pl, held = noHold) {
    if (cfg.rebalanceOn === false) return null;
    const inD = new Set(pl.D.map((s) => s.key));
    const victims = pl.streams.filter((s) => s.order && !held(s.order) && !inD.has(s.key) && s.mode === 'generic' && genericSpecKey(s.order) && realOrderId(s.order)
      && (Number(s.order.filled) || 0) === 0 && orderAgeMs(s.order, now) >= REBAL_MIN_AGE_MS).sort((a, b) => a.score - b.score);
    if (!victims.length) return null;
    const v = victims[0];
    const left = orderLeft(v.order);
    const capAfter = fundingCapacity() - (committedOpenOrders() - left);
    const cash = cashSpendable();
    const best = pl.D.filter((s) => !s.order && streamPlaceable(s, now) && s.bid <= capAfter && s.bid <= cash && !shortOrderBlocks() && slotRoomFor(s, now, v.order) > 0)
      .sort((a, b) => b.score - a.score)[0];
    if (!best) return null;
    if (!(best.score >= REBAL_SCORE_MULT * Math.max(0, v.score) + REBAL_SCORE_ADD)) return null;
    return { kind: 'rebalance', key: genericSpecKey(v.order), victim: v.order, bucket: v.bucket, target: best.bid, victimScore: v.score, bestScore: best.score, best: best.key };
  }
  // Sitter rotation (cancel budget: 15 min cooldown, <= 3/h): the lowest-flow unfilled targeted Icon open >= 60 min is cancelled when an
  // unopened Icon candidate has >= max(0.03, 1.5 x its flow + 0.01) fills/h at <= its price + 100o; the sitter is conceded 72 h.
  // (Pass 7: all 6 Icon fills since Dec 23 came 17-85 min after placement; open orders and candidates share v161IconFlow, so no churn.)
  function v161IconSitterPlan(now, pl, held = noHold) {
    if (cfg.iconRotateOn === false) return null;
    const icons = pl.streams.filter((x) => x.order && x.mode === 'targeted' && x.bucket.id === 'leg-icon' && realOrderId(x.order) && !held(x.order)
      && (Number(x.order.filled) || 0) === 0 && orderAgeMs(x.order, now) >= V161_ROT_MIN_AGE_MS).sort((a, b) => a.lam - b.lam);
    if (!icons.length) return null;
    const v = icons[0];
    const vp = Number(v.order.price) || 0;
    const best = pl.streams.filter((x) => !x.order && x.mode === 'targeted' && x.bucket.id === 'leg-icon' && streamPlaceable(x, now) && x.bid > 0 && x.bid <= vp + V161_ROT_PRICE_SLACK)
      .sort((a, b) => b.lam - a.lam)[0];
    if (!best || !(best.lam >= Math.max(V161_ROT_MIN_LAM, V161_ROT_MULT * v.lam + V161_ROT_ADD))) return null;
    return { kind: 'icon_sitter', key: String(v.order.item), victim: v.order, bucket: v.bucket, target: best.bid, targeted: true, rotate: true, victimLam: v.lam, bestLam: best.lam, best: best.key,
      why: 'Icon sat ' + (orderAgeMs(v.order, now) / 3600000).toFixed(1) + ' h unfilled at ' + v.lam.toFixed(3) + '/h; ' + (best.targetName || best.key) + ' flows ' + best.lam.toFixed(3) + '/h' };
  }
  // v16.2.0 dead-slot rotation (cancel budget: 15 min cooldown, <= 3/h): an open, unfilled targeted E/M Legendary Full Art / Holo order
  // outside D (over the DEAD_TGT_MAX cap, lowest score first), >= 3 h old, is cancelled only when the best placeable stream of D that
  // is not another targeted FA / Holo scores higher, is payable now, has no free slot of its class, and gets one once the victim is gone.
  function deadTgtRotatePlan(now, pl, held = noHold) {
    if (cfg.deadTgtRotateOn === false) return null;
    const inD = new Set(pl.D.map((x) => x.key));
    const victims = pl.streams.filter((x) => x.order && isDeadTgtStream(x) && !inD.has(x.key) && realOrderId(x.order) && !held(x.order)
      && (Number(x.order.filled) || 0) === 0 && orderAgeMs(x.order, now) >= DEAD_TGT_ROT_MIN_AGE_MS).sort((a, b) => (a.score - b.score) || (orderAgeMs(b.order, now) - orderAgeMs(a.order, now)));
    if (!victims.length || shortOrderBlocks()) return null;
    const v = victims[0];
    const cash = cashSpendable();
    const best = pl.D.filter((x) => !x.order && !isDeadTgtStream(x) && streamPlaceable(x, now) && x.bid > 0 && x.bid <= cash && x.score > Math.max(0, v.score)
      && slotRoomFor(x, now) <= 0 && slotRoomFor(x, now, v.order) > 0).sort((a, b) => b.score - a.score)[0];
    if (!best) return null;
    return { kind: 'dead_tgt_rotate', key: String(v.order.item), victim: v.order, bucket: v.bucket, target: best.bid, targeted: true, victimScore: v.score, bestScore: best.score, best: best.key,
      why: 'targeted ' + v.bucket.id + ' sat ' + (orderAgeMs(v.order, now) / 3600000).toFixed(1) + ' h unfilled (cap ' + DEAD_TGT_MAX + '); slot -> ' + (best.targetName || best.key) };
  }
  // allowId: the executor's re-check of its own victim ignores that order's backoff (the scheduler never picks a held order).
  function orderCancelPlan(now, allowId) {
    if (!ordersFresh(now)) return null;
    const held = (o) => cancelHeld(o, now, allowId);
    const off = genericOffCancelPlan(now, held);
    if (off) return off;
    const pl = planSlots(now, false);
    const run = runawayCancelPlan(now, pl, held);
    if (run) return run;
    if (cancelBudgetWhy(now)) return null;
    return underpricedCancelPlan(now, held) || repriceCancelPlan(now, held) || rebalanceCancelPlan(now, pl, held) || targetedOutbidCancelPlan(now, held) || v161IconSitterPlan(now, pl, held) || deadTgtRotatePlan(now, pl, held) || emLegStdMod().migrationPlan(now, held);
  }
  // v15.3.1 targeted outbid (David, Dec 23 2026): an open, unfilled targeted order whose print has a fresh competing top above
  // its price is cancelled under the shared cancel budget; next tick it is re-placed at the winning bid (targetedBidFor beats the
  // competing top by +1, listFirst escape included) when that stays within floor(pts / 1.35), otherwise the slot goes to the next
  // best stream (targetedBidFor returns 0 for a print whose competing top cannot be beaten inside the cap).
  function createGdV16EmLegStd(ctx) {
    'use strict';
    const S = ctx.S;
    const C = Object.freeze({   // v16: constants frozen, no runtime cfg override (none is passed live)
      BUCKET_ID: 'em-leg-std',
      FLOOR: 154,
      CAP: 165,
      CORE_SLOTS: 4,
      HARVEST_MAX: FISH_BASE_OPEN + FISH_STD_OVERFLOW - 4,   // v16.4.0: static ceiling (38 at 48 slots); the live cap is ctx.harvestMax(now) = overflow + (20 - hi-leg-std open) - core
      HARVEST_POOL_MIN: 16,
      ACTIVE_EXTRA: 6,          // v16.3.0: 2 -> 6 - below the harvest pool, up to 6 more prints with recent sellers in band (4 -> 10)
      BOOK_MAX_AGE_MS: 30 * 60000,
      TAPE_MAX_AGE_MS: 6 * 3600000,
      TAPE_CAND_MAX_AGE_MS: 48 * 3600000,   // v16.3.0 (P2): a candidate needs a sale tape <= 48 h old (fresh top + tape re-read at placement)
      PRICE_BOOK_MAX_AGE_MS: 6 * 3600000,   // v16.3.0: planning price from a <= 6 h per-print book when no <= 30 min one exists
      PROBE_GAP_MS: 10 * 60000,             // v16.3.0: at most 1 untaped print probe every 10 min ...
      PROBE_FAST_GAP_MS: 5 * 60000,         // v16.4.0 (U1): ... every 5 min while a non-premium slot is free and regen >= 2,500 (ctx.probeFast)
      PROBE_NOSELL_HOLD_MS: 6 * 3600000,    // v16.3.0: no seller <= P in 7 d on the fresh tape -> print held 6 h
      PROBE_LAM: 0.0125,                    // v16.3.0: probe rate prior (= V16F_LAM.std)
      SELLER_WINDOW_MS: 7 * 86400000,
      MIG_COOLDOWN_MS: 15 * 60000,
      MIG_MAX_PER_H: 2,
      CANCEL_MAX_PER_H: 3,
      SELL_HOLD_MS: 10 * 60000,
      NO_CANCEL_AT_OR_BELOW: 200,
      KPI_TICK_MAX_MS: 5 * 60000,
      ZORIN_KEY: AUC_NEVER_KEY,   // DD130 ZOR-1: single source
    });
    const MIG_KIND = 'std_migrate';
    const trace = (t) => { try { if (ctx.diagTrace) ctx.diagTrace('emls', t); } catch (_) { /* diag only */ } };
    const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
    const bucket = () => (typeof ctx.bucket === 'function' ? ctx.bucket() : ctx.bucket) || null;
    const itemOfKey = (key) => 'plain|' + String(key) + '||1';
    const keyOfItem = (item) => String(item || '').split('|')[1] || '';
    const save = () => { try { if (ctx.saveObs) ctx.saveObs(); } catch (_) { /* persisted by the next save */ } };
    function obs() { if (!S.obs || typeof S.obs !== 'object') S.obs = {}; return S.obs; }
    function migState() {
      const o = obs();
      let m = o.dd76Mig;
      if (!m || typeof m !== 'object' || Array.isArray(m)) { m = { at: 0, ids: [], done: [] }; o.dd76Mig = m; }
      if (!Array.isArray(m.ids)) m.ids = [];
      if (!Array.isArray(m.done)) m.done = [];
      m.ids = m.ids.map(String).slice(0, 60); m.done = m.done.map(String).slice(-60); m.at = num(m.at);
      return m;
    }
    function kpi() {
      const o = obs();
      let k = o.dd76Kpi;
      if (!k || typeof k !== 'object' || Array.isArray(k)) { k = { since: 0, last: 0, slotMs: 0, fills: 0, open: [] }; o.dd76Kpi = k; }
      k.since = num(k.since); k.last = num(k.last); k.slotMs = Math.max(0, num(k.slotMs)); k.fills = Math.max(0, Math.floor(num(k.fills)));
      if (!Array.isArray(k.open)) k.open = [];
      return k;
    }

    // ── identity ──
    function isStdOrder(o) {
      if (!o || typeof o.item !== 'string' || !/^plain\|/.test(o.item)) return false;
      const p = o.item.split('|');
      if ((p[2] || '') !== '') return false;
      const b = bucket();
      return !!b && (ctx.orderMatchesBucket ? !!ctx.orderMatchesBucket(o, b) : true);
    }
    const openStd = () => (Array.isArray(S.openOrders) ? S.openOrders : []).filter((o) => isStdOrder(o));
    const ownsPrint = (key) => !!(S.holdingsByPrint && S.holdingsByPrint.has && S.holdingsByPrint.has(String(key) + ':legendary::-')) || isRecentlyFilledPrint(String(key) + ':legendary::-', Date.now());
    // v16.3.0: David owns the level in some version (zero-copy levels are the generic Holo / Full Art pool).
    const ownsLevel = (key) => { const m = S.holdingsByKey; if (!m || !m.has) return false; return m.has(key) || m.has(String(key)) || (Number.isFinite(Number(key)) && m.has(Number(key))); };

    // ── per-print book (never the generic bucket book) ──
    function mineOn(item) { return (Array.isArray(S.openOrders) ? S.openOrders : []).filter((o) => o && String(o.item || '') === item).map((o) => Math.floor(num(o.price))); }
    // Competitor levels on one print, our own order(s) on it removed once each. null = no per-print book <= maxAge (30 min) old.
    function printBook(item, now, maxAge) {
      const age = num(maxAge) > 0 ? num(maxAge) : C.BOOK_MAX_AGE_MS;
      const levels = new Set();
      let top = 0, fresh = false;
      const q = S.recentItemQuotes && S.recentItemQuotes.get ? S.recentItemQuotes.get(item) : null;
      if (q && Array.isArray(q.buys) && now - num(q.at) <= age && num(q.at) <= now + 60000) {
        fresh = true;
        const left = mineOn(item);
        for (const b of q.buys) {
          const p = Math.floor(num(b && b.price));
          if (!(p > 0)) continue;
          const i = left.indexOf(p);
          if (i >= 0) { left.splice(i, 1); continue; }
          levels.add(p); if (p > top) top = p;
        }
      }
      if (ctx.targetedCompetingTop) {
        const t = ctx.targetedCompetingTop(item, now);
        if (t !== null && t !== undefined) { fresh = true; const p = Math.floor(num(t)); if (p > 0) { levels.add(p); if (p > top) top = p; } }
      }
      if (ctx.itemTopExMine && fresh) { const p = Math.floor(num(ctx.itemTopExMine(item, now))); if (p > 0) { levels.add(p); if (p > top) top = p; } }
      return fresh ? { top, levels } : null;
    }
    // P for one print, or { bid: 0, why }.
    function priceFor(item, now, maxAge) {
      const bk = printBook(item, now, maxAge);
      if (!bk) return { bid: 0, why: 'no per-print book <= ' + Math.round((num(maxAge) > 0 ? num(maxAge) : C.BOOK_MAX_AGE_MS) / 60000) + ' min old' };
      let P = Math.max(C.FLOOR, bk.top + 1);
      while (bk.levels.has(P) && P <= C.CAP) P++;
      if (P > C.CAP) return { bid: 0, top: bk.top, why: 'per-print top ' + bk.top + 'o needs ' + P + 'o > cap ' + C.CAP + 'o' };
      return { bid: P, top: bk.top };
    }
    // 7-day sellers strictly below P from the print's own captured tape (DD76 thinning when the site shows only the last 20).
    function sellersBelow(item, P, now, maxAge) {
      const q = S.recentItemQuotes && S.recentItemQuotes.get ? S.recentItemQuotes.get(item) : null;
      if (!q || !Array.isArray(q.recent) || now - num(q.at) > (num(maxAge) > 0 ? num(maxAge) : C.TAPE_MAX_AGE_MS)) return null;
      const rec = q.recent.filter((x) => x && num(x.p) > 0 && num(x.at) > 0 && now - num(x.at) <= C.SELLER_WINDOW_MS && num(x.at) <= now + 60000);
      const wk = num(q.weekSales);
      const thin = q.recent.length >= 20 && wk > rec.length && rec.length > 0 ? wk / rec.length : 1;
      return rec.filter((x) => num(x.p) < P).length * thin;
    }
    // targetedBidFor replacement for the std bucket.
    function bidFor(key, now) {
      const item = itemOfKey(key);
      const pr = priceFor(item, now);
      const info = ctx.soldInfoOf ? ctx.soldInfoOf(item, now) : null;
      if (!(pr.bid > 0)) return { bid: 0, item, info, why: pr.why };
      return { bid: pr.bid, item, info, std: 1 };
    }
    // v16.3.0 (P2): untaped-print probe state (persisted in S.obs.emlsProbe).
    function probeState() {
      const o = obs();
      let p = o.emlsProbe;
      if (!p || typeof p !== 'object' || Array.isArray(p)) { p = { at: 0, n: 0, held: 0 }; o.emlsProbe = p; }
      p.at = num(p.at); p.n = Math.max(0, Math.floor(num(p.n))); p.held = Math.max(0, Math.floor(num(p.held)));
      return p;
    }
    function probeGap(now) { return ctx.probeFast && ctx.probeFast(now) ? C.PROBE_FAST_GAP_MS : C.PROBE_GAP_MS; }
    function probeDue(now) { const at = probeState().at; return !(at > 0) || at > now + 60000 || now - at >= probeGap(now); }
    function noteProbe(now) { const p = probeState(); p.at = num(now) || Date.now(); p.n++; save(); }
    function noteProbeHeld() { const p = probeState(); p.held++; save(); }
    // v16.3.0: no probe while the em-leg-std bucket book is missing or illiquid (zero-sale buckets are never ranked).
    const bucketLive = () => { const bk = S.books && S.books[C.BUCKET_ID]; return !!bk && typeof bk === 'object' && num(bk.at) > 0 && bk.liquid !== false; };
    const zeroLevelsOk = (now) => (ctx.genericFills24h ? num(ctx.genericFills24h(now)) === 0 : false);   // generic Holo / FA dry for 24 h
    // Flow-aware picker: every qualifying unowned print, levels David owns first, best first; at most 1 untaped probe (last).
    // v16.3.0 (P2): a candidate needs a sale tape <= 48 h old with a seller below P (no 30-min book needed); P comes from the <= 30 min
    // book, else a <= 6 h book, else the floor - the print's fresh top and tape are re-read at placement (verifyPrintTop).
    // v16.4.0 (U1): the probe goes to the untaped owned-level print with the best Dec 20-24 7-day-flow prior rank (ctx.probeRank; keys
    // only, no prices), then key order; out.probeQueue = untaped prints that could be probed (they count toward the pool).
    function candidates(now, stats, c) {
      const b = bucket();
      const out = [];
      out.probeQueue = 0;
      if (!b) return out;
      const keys = stats && Array.isArray(stats.targetedKeys) ? stats.targetedKeys : [];
      const shadow = num(c) > 0 ? num(c) : 0.8;
      const zeroOk = zeroLevelsOk(now), wantProbe = probeDue(now) && bucketLive();
      const rankOf = (k) => { const r = ctx.probeRank ? Number(ctx.probeRank(k)) : Infinity; return Number.isFinite(r) && r >= 0 ? r : Infinity; };
      let probe = null, queue = 0;
      for (const k0 of keys) {
        const k = String(k0);
        if (k === C.ZORIN_KEY || ownsPrint(k)) continue;
        const item = itemOfKey(k);
        if ((Array.isArray(S.openOrders) ? S.openOrders : []).some((o) => o && String(o.item || '') === item)) continue;
        if (ctx.levelNameOf && !ctx.levelNameOf(k)) continue;
        if (ctx.isQuarantined && ctx.isQuarantined('orderfail:print:' + item, now)) continue;
        let pr = priceFor(item, now);
        const exact = pr.bid > 0;
        if (!exact) {
          if (pr.top !== undefined) continue;   // fresh per-print top above the cap
          pr = priceFor(item, now, C.PRICE_BOOK_MAX_AGE_MS);
          if (!(pr.bid > 0)) { if (pr.top !== undefined) continue; pr = { bid: C.FLOOR, top: 0 }; }
        }
        if (!(pr.bid >= C.FLOOR && pr.bid <= C.CAP)) continue;
        const owned = ownsLevel(k0);
        const sellers = sellersBelow(item, pr.bid, now, C.TAPE_CAND_MAX_AGE_MS);
        if (sellers === null) {
          // untaped print: probe queue - owned levels only (zero-copy too once generic Holo / FA are dry); owned first, then prior rank
          if (owned || zeroOk) queue++;
          if (wantProbe && (owned || zeroOk)) {
            const rank = owned ? rankOf(k) : Infinity;
            if (!probe || (owned && !probe.ownedLevel) || (owned === probe.ownedLevel && rank < probe.priorRank)) {
              probe = { key: k, item, bid: pr.bid, top: pr.top, info: ctx.soldInfoOf ? ctx.soldInfoOf(item, now) : null, listed: false, sales: 0, sellers: 0, lam: C.PROBE_LAM, score: C.PROBE_LAM * (num(b.pts) - shadow * pr.bid), fresh: true, ownedLevel: owned, probe: true, exact, priorRank: rank };
            }
          }
          continue;
        }
        if (!(sellers > 0)) continue;
        const lam = sellers / 168;
        out.push({ key: k, item, bid: pr.bid, top: pr.top, info: ctx.soldInfoOf ? ctx.soldInfoOf(item, now) : null, listed: false, sales: sellers, sellers, lam, score: lam * (num(b.pts) - shadow * pr.bid), fresh: true, ownedLevel: owned, probe: false, exact });
      }
      out.sort((x, y) => ((x.ownedLevel ? 0 : 1) - (y.ownedLevel ? 0 : 1)) || (y.score - x.score) || (x.bid - y.bid) || (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
      if (probe) out.push(probe);
      out.probeQueue = queue;
      return out;
    }
    // Qualifying pool left = unowned prints we hold an in-band order on + every placeable candidate.
    function poolLeft(now, stats, c) {
      const open = openStd().filter((o) => !ownsPrint(keyOfItem(o.item)) && num(o.price) >= C.FLOOR && num(o.price) <= C.CAP).length;
      const cs = candidates(now, stats, c);
      // v16.4.0 (U1): the untaped probe queue counts toward the pool (the queued probe itself once)
      return open + cs.filter((x) => !x.probe).length + Math.max(cs.some((x) => x.probe) ? 1 : 0, num(cs.probeQueue));
    }
    function slotCaps(now, stats, c) {
      const st = stats || (ctx.bucketPoolStats && bucket() ? ctx.bucketPoolStats(bucket()) : null);
      const pool = poolLeft(now, st, c);
      // v16.4.0 (U2): harvest cap derived from the slot cap (ctx.harvestMax), never above the static HARVEST_MAX
      const hmax = Math.max(0, Math.min(C.HARVEST_MAX, ctx.harvestMax ? Math.floor(num(ctx.harvestMax(now))) : C.HARVEST_MAX));
      const harvest = pool >= C.HARVEST_POOL_MIN ? hmax : Math.max(0, Math.min(C.ACTIVE_EXTRA, hmax, pool - C.CORE_SLOTS));
      return { core: C.CORE_SLOTS, harvest, total: C.CORE_SLOTS + harvest, pool, hmax };
    }
    // Slot order for planSlots: open orders and the first CORE std streams keep their rank; further NEW std streams (harvest) go after
    // every other stream, and only up to the cap. v16.3.0 (P2): the new std streams fill those positions owned-level prints first, the
    // untaped probe after them; a zero-copy level takes a core slot only (harvest too once generic Holo / FA are dry 24 h). Pure.
    function orderStreams(sorted, now, caps) {
      kpiTick(now);
      const cap = caps || slotCaps(now, null, 0.8);
      const isStd = (s) => !!s && s.mode === 'targeted' && !!s.bucket && s.bucket.id === C.BUCKET_ID;
      const zeroOk = zeroLevelsOk(now);
      const rank = (s) => (s.ownedLevel === false ? 2 : 0) + (s.probe === true ? 1 : 0);
      const queue = sorted.filter((s) => isStd(s) && !s.order).sort((a, b) => rank(a) - rank(b));   // stable: score order kept inside a tier
      let used = openStd().length;
      const head = [], tail = [];
      for (const s0 of sorted) {
        if (!isStd(s0) || s0.order) { head.push(s0); continue; }
        const s = queue.shift();
        if (used >= cap.total) continue;
        if (used < cap.core) { head.push(s); used++; continue; }
        if (s.ownedLevel === false && !zeroOk) continue;
        tail.push(s); used++;
      }
      return head.concat(tail);
    }
    const stdCapFor = (now) => slotCaps(now, null, 0.8).total;

    // ── cancels ──
    // Steady state: never cancel a std order (targeted outbid / buried paths call this and skip).
    function steadyCancelAllowed(o) { return !(isStdOrder(o) && num(o.price) <= C.NO_CANCEL_AT_OR_BELOW); }
    function migSnapshot(now) {
      const m = migState();
      if (m.at > 0) return m;
      if (ctx.ordersFresh && !ctx.ordersFresh(now)) return null;
      m.at = now;
      m.ids = openStd().filter((o) => num(o.price) > 0 && num(o.price) < C.FLOOR && (!ctx.realOrderId || ctx.realOrderId(o))).map((o) => String(o.id));
      save();
      trace('v16 boot: ' + m.ids.length + ' legacy em-leg-std order(s) < ' + C.FLOOR + 'o queued for one-time migration');
      return m;
    }
    function migBudgetWhy(now) {
      const log = (ctx.cancelLog ? ctx.cancelLog(now) : []).filter((e) => e && num(e.at) > 0);
      const last = log.reduce((a, e) => Math.max(a, num(e.at)), 0);
      if (last && now - last < C.MIG_COOLDOWN_MS) return 'cooldown';
      const hr = log.filter((e) => now - num(e.at) <= 3600000);
      if (hr.length >= C.CANCEL_MAX_PER_H) return 'hourly total';
      if (hr.filter((e) => e.kind === MIG_KIND).length >= C.MIG_MAX_PER_H) return 'hourly migration';
      if (now < num(obs().sellHoldUntil)) return 'sell hold';
      if (S.sellArm || S.sellNowArm || S.cancelArm) return 'arm active';
      return '';
    }
    function migrationVictims(now, held) {
      const m = migState();
      const ids = new Set(m.ids);
      const h = typeof held === 'function' ? held : () => false;
      return openStd().filter((o) => ids.has(String(o.id)) && num(o.price) > 0 && num(o.price) < C.FLOOR && num(o.filled) === 0 && (!ctx.realOrderId || ctx.realOrderId(o)) && !h(o))
        .map((o) => {
          const bk = printBook(String(o.item), now);
          const buried = !!bk && bk.top > num(o.price);
          const t = Date.parse(o.createdAt || o.created_at || o.created || '');
          return { o, buried, age: Number.isFinite(t) ? now - t : 0 };
        })
        .sort((a, b) => ((b.buried ? 1 : 0) - (a.buried ? 1 : 0)) || (num(a.o.price) - num(b.o.price)) || (b.age - a.age) || (String(a.o.id) < String(b.o.id) ? -1 : 1));
    }
    // Called LAST in orderCancelPlan (every other planner, Icons included, returned null). Deterministic, so the executor's re-plan matches.
    function migrationPlan(now, held) {
      kpiTick(now);
      const m = migSnapshot(now);
      if (!m || !m.ids.length) return null;
      if (ctx.ordersFresh && !ctx.ordersFresh(now)) return null;
      const v = migrationVictims(now, held);
      if (!v.length) return null;
      if (migBudgetWhy(now)) return null;
      const o = v[0].o;
      const pr = priceFor(String(o.item), now);
      return { kind: MIG_KIND, key: String(o.item), victim: o, bucket: bucket(), target: pr.bid || 0, buried: v[0].buried, sellHoldMs: C.SELL_HOLD_MS, targeted: true };
    }
    function noteMigrated(id) { const m = migState(); const s = String(id); if (!m.done.includes(s)) m.done.push(s); save(); }

    // ── KPI / Copy Diag ──
    function kpiTick(now) {
      const k = kpi();
      if (!k.since) k.since = now;
      const open = openStd();
      if (k.last > 0 && now > k.last) k.slotMs += Math.min(C.KPI_TICK_MAX_MS, now - k.last) * open.length;
      const nowIds = new Set(open.map((o) => String(o.id)));
      for (const e of k.open) {
        if (!e || nowIds.has(String(e.id))) continue;
        if (ownsPrint(e.key)) k.fills++;
        else if (String(e.id) && migState().ids.includes(String(e.id)) && !migState().done.includes(String(e.id))) noteMigrated(e.id);
      }
      k.open = open.slice(0, 40).map((o) => ({ id: String(o.id), key: keyOfItem(o.item) }));
      k.last = now;
    }
    function diagLine(now) {
      const open = openStd();
      const hist = { lt154: 0, p154: 0, p155_159: 0, p160_165: 0, gt165: 0 };
      let sell = 0, sellKnown = 0;
      for (const o of open) {
        const p = num(o.price);
        if (p < C.FLOOR) hist.lt154++; else if (p === C.FLOOR) hist.p154++; else if (p <= 159) hist.p155_159++; else if (p <= C.CAP) hist.p160_165++; else hist.gt165++;
        const s = sellersBelow(String(o.item), p, now);
        if (s !== null) { sell += s; sellKnown++; }
      }
      const k = kpi();
      const slotH = k.slotMs / 3600000;
      const st = ctx.bucketPoolStats && bucket() ? ctx.bucketPoolStats(bucket()) : null;
      const caps = slotCaps(now, st, 0.8);
      const cs = candidates(now, st, 0.8), pst = probeState();
      const m = migState();
      const dead = hist.lt154;
      return '[v16 std] open ' + open.length + '/' + caps.total + ' (core ' + Math.min(open.length, caps.core) + '/' + caps.core + ', harvest ' + Math.max(0, open.length - caps.core) + '/' + caps.harvest + ')'
        + ' | P hist <154:' + hist.lt154 + ' 154:' + hist.p154 + ' 155-159:' + hist.p155_159 + ' 160-165:' + hist.p160_165 + ' >165:' + hist.gt165
        + ' | sellers<P/7d ' + (Math.round(sell * 10) / 10) + ' on ' + sellKnown + '/' + open.length + ' known'
        + ' | fills/open-slot-h ' + (slotH > 0 ? (k.fills / slotH).toFixed(3) : 'n/a') + ' (' + k.fills + ' in ' + slotH.toFixed(1) + ' slot-h)'
        + ' | dead(<154) ' + dead + ' | pool left ' + caps.pool + ' (owned-level ' + cs.filter((x) => x.ownedLevel && !x.probe).length + ', zero-copy ' + cs.filter((x) => !x.ownedLevel && !x.probe).length + (zeroLevelsOk(now) ? ' harvest ok' : ' core only') + ')'
        + ' | probe ' + (probeDue(now) ? 'due' : 'next ' + Math.ceil((pst.at + probeGap(now) - now) / 60000) + 'm') + ' (tries ' + pst.n + ', no-seller holds ' + pst.held + ', gap ' + Math.round(probeGap(now) / 60000) + 'm, queue ' + num(cs.probeQueue) + (cs.some((x) => x.probe) ? ', queued ' + cs.find((x) => x.probe).key + (Number.isFinite(cs.find((x) => x.probe).priorRank) ? ' prior #' + (cs.find((x) => x.probe).priorRank + 1) : '') : '') + ')'
        + ' | harvest cap ' + caps.hmax
        + ' | migration ' + (m.at ? m.done.length + '/' + m.ids.length + ' done' : 'waiting for fresh Orders') + (migBudgetWhy(now) && dead ? ' (' + migBudgetWhy(now) + ')' : '');
    }

    return { C, MIG_KIND, isStdOrder, printBook, priceFor, sellersBelow, bidFor, candidates, poolLeft, slotCaps, stdCapFor, orderStreams, probeState, probeGap, probeDue, noteProbe, noteProbeHeld, ownsLevel,
      steadyCancelAllowed, migrationPlan, migrationVictims, migBudgetWhy, migState, noteMigrated, kpiTick, diagLine };
  }
  function emlsIsStd(b) { return !!b && b.id === 'em-leg-std'; }
  // v16.3.0: generic E/M Legendary Holo + Full Art buy-order fills in the last 24 h (closed-order ring; Buy-now purchases excluded).
  function v163GenericFills24h(now) {
    const t = Number(now) || Date.now();
    return obsList('closureRing', 300).filter((e) => e && (e.b === 'em-leg-holo' || e.b === 'em-leg-fa') && e.st === 'filled' && t - Number(e.z) >= 0 && t - Number(e.z) < 86400000).length;
  }
  let _emLegStd = null;
  // v16.0.0: DD165 targeted-Icon module, instantiated once (pricing + outbid state). competingTopExMine never counts our own orders.
  let _v16Ti = null;
  function v16TiMod() {
    if (!_v16Ti) _v16Ti = createGdV16TargetedIcons({ S, cfg, levelNameOf, now: () => Date.now(),
      competingTopExMine: (item, t) => Math.max(Number(itemTopExMine(item, t)) || 0, Number(targetedCompetingTop(item, t)) || 0), minClearBid,
      warn: (m) => { try { diagTrace('orders', 'v16 icons: ' + m); } catch (_) {} }, diagCount: (m, k, n) => { try { diagCount(m, k, n); } catch (_) {} } });
    return _v16Ti;
  }
  function emLegStdMod() {
    if (!_emLegStd) _emLegStd = createGdV16EmLegStd({ S, bucket: () => BUY_BUCKETS.find((b) => emlsIsStd(b)), targetedCompetingTop, itemTopExMine, soldInfoOf, bucketPoolStats, levelNameOf, isQuarantined, orderMatchesBucket, realOrderId, ordersFresh, cancelLog: cancelLogRecent, saveObs, diagTrace, genericFills24h: v163GenericFills24h, probeFast: v164ProbeFast, harvestMax: v164StdHarvestMax, probeRank: v164ProbeRank });
    return _emLegStd;
  }
  // v16.4.0 (U1): 5-min probe gap while a non-premium slot (em-leg-std overflow included) is free and regen >= 2,500.
  const V164_PROBE_FAST_REGEN = 2500;
  let _v164ProbeFastMemo = null;   // the answer is reused for 2 s at the same regen / open book (candidates() runs several times per tick)
  function v164ProbeFast(now) {
    const t = Number(now) || Date.now();
    const rg = Number(S.wallet && S.wallet.regen) || 0, oo = S.openOrders, on = Array.isArray(oo) ? oo.length : 0;
    if (_v164ProbeFastMemo && Math.abs(t - _v164ProbeFastMemo.at) < 2000 && _v164ProbeFastMemo.rg === rg && _v164ProbeFastMemo.oo === oo && _v164ProbeFastMemo.on === on) return _v164ProbeFastMemo.v;
    let v = false;
    try { v = rg >= V164_PROBE_FAST_REGEN && slotRoom(false, t, undefined, true) > 0; } catch (_) { v = false; }
    _v164ProbeFastMemo = { at: t, v, rg, oo, on };
    return v;
  }
  // v16.4.0 (U2): em-leg-std harvest cap = em-leg-std overflow + (non-premium base - open hi-leg-std) - core slots.
  function v164StdHarvestMax(now) {
    const hi = BUY_BUCKETS.find((b) => b.id === 'hi-leg-std');
    const hiOpen = hi ? S.openOrders.filter((o) => o && isTargetedOrder(o) && orderMatchesBucket(o, hi)).length : 0;
    const n = Math.max(0, stdOverflowCap(now) + Math.max(0, baseOpenCap(now) - hiOpen) - emLegStdMod().C.CORE_SLOTS);
    if (!v164RegenPinHold()) return n;
    const em = BUY_BUCKETS.find((b) => b.id === 'em-leg-std');   // regen pin: hold at the harvest streams already open
    const emOpen = em ? S.openOrders.filter((o) => o && isTargetedOrder(o) && orderMatchesBucket(o, em)).length : 0;
    return Math.min(n, Math.max(0, emOpen - emLegStdMod().C.CORE_SLOTS));
  }
  // v16.4.0 (U1): static probe prior - owned-level E/M Legendary Standard print keys with >= 1 sale <= 154o in 7 d on the Dec 20-24 tapes,
  // most such sales first (93 prints / 368 sales; keys only, no prices - placement re-reads the fresh top and tape). Ownership is re-checked live.
  const V164_STD_PROBE_PRIOR = Object.freeze([
    '66098858', '1326086', '126977935', '14850167', '26245696', '3273541', '3332936', '78364516', '85234817', '97906220', '1023387', '11317271',
    '59391556', '60722591', '106517747', '14019412', '146173235', '83158255', '90348209', '112770258', '22390740', '36346514', '70059', '20511156',
    '38514054', '5817047', '61417747', '78251336', '113049620', '135573480', '146171740', '16036032', '16295215', '29704376', '85182933', '95436164',
    '42403591', '114989264', '127950287', '42242421', '47611766', '897987', '100701456', '109432148', '110681124', '13699836', '25559054', '36670741',
    '5098465', '62964138', '63232525', '97493518', '70444933', '102571230', '123893384', '146119098', '379772', '58188520', '104138684', '122585439',
    '13295439', '146120577', '3471703', '39387387', '57730', '64240771', '71177632', '80063520', '81742215', '90251922', '98439428', '143308401',
    '21686349', '8693225', '125070012', '125385088', '13037894', '13831713', '145748548', '21777915', '61348317', '80433444', '83323273', '848722',
    '97812307', '566659', '10411548', '110610038', '114222375', '37842055', '43010906', '47594736', '98625553'
  ]);
  let _v164PriorIdx = null;
  function v164ProbeRank(key) {
    if (!_v164PriorIdx) { _v164PriorIdx = new Map(); V164_STD_PROBE_PRIOR.forEach((k, i) => { if (!_v164PriorIdx.has(k)) _v164PriorIdx.set(k, i); }); }
    const i = _v164PriorIdx.get(String(key));
    return i === undefined ? Infinity : i;
  }
  const TARGETED_OUTBID_KINDS = ['targeted_outbid', 'targeted_outbid_above_floor', 'std_migrate', 'icon_sitter', 'dead_tgt_rotate'];   // v16.1: icon_sitter = targeted Icon rotation; v16.2.0: dead_tgt_rotate = excess targeted E/M Legendary FA / Holo
  function targetedOutbidCancelPlan(now, held = noHold) {
    for (const o of S.openOrders) {
      if (!o || !isTargetedOrder(o) || !realOrderId(o) || (Number(o.filled) || 0) > 0 || held(o) || !emLegStdMod().steadyCancelAllowed(o)) continue;
      const bucket = BUY_BUCKETS.find((b) => b.targeted && orderMatchesBucket(o, b));
      if (!bucket) continue;
      const item = String(o.item);
      const top = targetedCompetingTop(item, now);
      const price = Number(o.price) || 0;
      if (top === null || !(price > 0) || !(top > price)) continue;
      const ceil = Math.floor((orderFillPtsEach(o) || bucketPtsFor(bucket, item.split('|')[1])) / LIVE_FLOOR_PPO);
      const key = item;
      // v16.3.0 (P5): a buried cheap targeted Standard (<= 200o) costs nothing to leave open; it is cancelled only when no non-premium slot
      // (overflow included) is free, so the shared 3/h cancel budget stays with the Icon reprices.
      const keepCheap = bucket.id !== 'leg-icon' && price <= emLegStdMod().C.NO_CANCEL_AT_OR_BELOW && slotRoom(false, now, undefined, true) > 0;
      if (top >= ceil) { if (keepCheap) continue; return { kind: 'targeted_outbid_above_floor', key, victim: o, bucket, target: 0, top, ceil, targeted: true }; }
      const key2 = item.split('|')[1];
      if (bucket.id === 'leg-icon') {
        const rp = v16TiMod().repriceFor(bucket, key2, price, now);
        if (rp.action === 'reprice' && rp.bid > price && rp.bid <= ceil && clearsQsAfterFee(bucket, rp.bid)) return { kind: 'targeted_outbid', key, victim: o, bucket, target: rp.bid, top, ceil, targeted: true };
        if (rp.action === 'cancel') return { kind: 'targeted_outbid_above_floor', key, victim: o, bucket, target: 0, top, ceil, targeted: true, rotate: true, why: rp.why || '' };
        continue;   // keep / sit second: no cancel
      }
      const bk = S.books[bucket.id];
      const tb = targetedBidFor(bucket, key2, now, bk && typeof bk === 'object' ? bk : null);
      if (tb.bid > price && tb.bid <= ceil && clearsQsAfterFee(bucket, tb.bid)) return { kind: 'targeted_outbid', key, victim: o, bucket, target: tb.bid, top, ceil, targeted: true };
      if (!(tb.bid > 0)) { if (keepCheap) continue; return { kind: 'targeted_outbid_above_floor', key, victim: o, bucket, target: 0, top, ceil, targeted: true, why: tb.why || '' }; }
    }
    return null;
  }
  function cancelPlanWhy(cp) {
    const at = cp.key + ' @ ' + cp.victim.price + 'o';
    if (cp.kind === 'underpriced') return 'cancel underpriced ' + at + ' (' + cp.why + '; bid now ' + cp.target + 'o)';
    if (cp.kind === 'outbid_above_floor') return 'cancel buried ' + at + ' (competing top ' + cp.top + 'o > 1.35 cap ' + cp.ceil + 'o)';
    if (cp.kind === 'reprice') return 'cancel overpriced ' + at + ' (bid now ' + cp.target + 'o, re-placed next tick)';
    if (cp.kind === 'std_migrate') return 'migrate legacy em-leg-std ' + at + ' (< 154o, one-time v16' + (cp.buried ? ', buried' : '') + '; re-placed at ' + (cp.target ? cp.target + 'o' : 'the next qualifying print') + ')';
    if (cp.kind === 'targeted_outbid') return 'cancel outbid targeted ' + at + ' (competing top ' + cp.top + 'o, re-placed at ' + cp.target + 'o next tick)';
    if (cp.kind === 'targeted_outbid_above_floor') return cp.top >= cp.ceil
      ? 'cancel buried targeted ' + at + ' (competing top ' + cp.top + 'o >= 1.35 cap ' + cp.ceil + 'o; slot freed only once the cancel confirms)'
      : 'cancel outbid targeted ' + at + ' (competing top ' + cp.top + 'o; not re-placed: ' + (cp.why || 'no qualifying bid on this print') + '; slot freed only once the cancel confirms)';
    if (cp.kind === 'generic_off') return 'cancel generic ' + at + ' (generic ' + (cp.bucket ? cp.bucket.id : '?') + ' stream is off - targeted orders only)';
    if (cp.kind === 'dead_tgt_rotate') return 'rotate out ' + at + ' (' + cp.why + ')';
    if (cp.kind === 'icon_sitter') return 'rotate Icon ' + at + ' (' + cp.why + '; re-placed on ' + cp.best + ' at ' + cp.target + 'o)';
    if (cp.kind === 'rebalance') return 'rebalance ' + at + ' (' + Math.round(cp.victimScore) + ' pts/h) -> ' + cp.best + ' (' + Math.round(cp.bestScore) + ' pts/h)';
    return 'cancel duplicate ' + at + ' (' + cp.count + ' open of this spec' + (cp.open > FISH_MAX_OPEN ? '; ' + cp.open + ' open > ' + FISH_MAX_OPEN + ' slots' : '') + ')';
  }
  function noteCancelDone(kind, id, now, hold) {
    if (!GDH().claimPendingCancel(kind, id, now)) obsList('cancelLog', 100).push({ at: now, kind, id: String(id) });
    obsList('cancelIds', 300).push(String(id));
    if (hold !== false) S.obs.sellHoldUntil = Math.max(Number(S.obs.sellHoldUntil) || 0, now + CANCEL_SELL_HOLD_MS);   // v16.4.0 (R1)
    else S.day.cancelHoldSkipped = (Number(S.day.cancelHoldSkipped) || 0) + 1;
    if (!S.day.cancels || typeof S.day.cancels !== 'object') S.day.cancels = {};
    S.day.cancels[kind] = (Number(S.day.cancels[kind]) || 0) + 1;
    lsWriteNow(LS.OBS, S.obs); saveDay();
  }
  // v16.4.0 (R1): a buy-order cancel closes DQS / SBO for CANCEL_SELL_HOLD_MS only when its replacement needs more cash than the wallet
  // holds (line 1: cash >= max(replacement bid, largest other open order)). A cancel with no named replacement keeps the hold.
  function v164CancelNeedsSellHold(plan, now) {
    void now;
    if (!plan) return true;
    const target = Math.floor(Number(plan.target) || 0);
    if (!(target > 0)) return true;
    const vid = plan.victim ? String(plan.victim.id) : '';
    let largest = 0;
    for (const o of S.openOrders) {
      if (!o || o === plan.victim || (vid && String(o.id) === vid)) continue;
      const q = Math.max(1, Number(o.qty) || 1), f = Math.max(0, Number(o.filled) || 0);
      if (q - f > 0) largest = Math.max(largest, Number(o.price) || 0);
    }
    return v16Cash() < Math.max(target, largest);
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
  // ── v16.0.0 (Deep Dive 60): Orders -> Buy orders single-row matcher & cancel guard ─────────────────────────────────────────
  // Live v15.3.1 14:23 / 14:44 ET: both targeted cancels (plain|146120577, plain|106517747 @ 125o, Standard) missed with
  // 'order row not found' while generic duplicate cancels worked 2/2. Causes: the exact "<name> Standard · <Rarity>" label, no
  // pager / scroll walk, a one-shot read right after the list switch. v15.3.2 loosened the label but still allowed wrong-row hits:
  // prefix names ("Megalovania" accepted "Megalovania 2 · Epic"), a homonym row on an earlier page, any 3+ digit href number read
  // as a level id, strip-all-non-digits prices ("125 (was 110)" -> 125110), and no re-check of the row between match and press.
  // Rules here (all fail-closed, zero network calls of its own):
  //   identity  level id from data-key / data-level-id / data-level / data-item / level href (conflicting ids reject the row);
  //             without an id the card cell must be the exact level name followed ONLY by version / rarity / difficulty /
  //             "standard" tokens, version set == the print's version set, exactly the print's rarity, strict price / bought / Open
  //   unique    targeted: exactly 1 row and 1 order; without a row id, no other open order whose name collides at the same
  //             price / bought, and the "Buy orders · N" count must equal the known open orders (else re-sync, nothing clicked)
  //   settle    the table must be unchanged for CXL_SETTLE_MS before matching (bounded), then scroll steps / pager pages
  //   stale     right before the press the row must still be attached, show the same cells, still match, still own the button,
  //             with the Buy orders list still selected; else one bounded re-find, then fail into the per-order backoff
  //   locks     25 s cancelArm limited to the victim id (targeted) or the interchangeable identical generic orders, 10 min DQS/SBO
  //             sell hold from arming, shared cancel budget re-checked right before arming (duplicate / generic_off stay exempt)
  const CXL_SETTLE_MS = 450;
  const CXL_SETTLE_MAX_MS = 5000;
  const CXL_SCROLL_STEPS = 8;
  const CXL_REFIND_MAX = 1;
  const CXL_INTERLOCK_MS = 25000;
  const CXL_BUDGET_EXEMPT = ['duplicate', 'generic_off'];
  const CXL_VER_WORDS = ['full art', 'holo', 'foil', 'icon', 'gold'];
  const CXL_DIFF_WORDS = ['easy', 'medium', 'normal', 'harder', 'hard', 'insane', 'extreme', 'demon', 'auto'];
  function cxlNorm(s) {
    return String(s == null ? '' : s).normalize('NFKC').replace(/[\u200b-\u200d\u2060\ufeff]/g, '').toLowerCase()
      .replace(/[·•・|]/g, ' · ').replace(/\s+/g, ' ').trim();
  }
  // "up to Orbs 2,351" -> 2351. Exactly one number token (comma groups of 3 only); any other text or a second number -> NaN.
  function cxlPrice(cell) {
    const s = cxlNorm(cell).replace(/^up to\b/, ' ').replace(/\borbs?\b/g, ' ');
    const nums = s.match(/\d{1,3}(?:,\d{3})+(?!\d)|\d+/g) || [];
    if (nums.length !== 1) return NaN;
    if (s.replace(nums[0], '').replace(/[\s·]/g, '') !== '') return NaN;
    return Number(nums[0].replace(/,/g, ''));
  }
  function cxlBought(cell) {
    const q = /^(\d+)\s*(?:\/|of)\s*(\d+)$/.exec(cxlNorm(cell));
    return q ? { filled: Number(q[1]), qty: Number(q[2]) } : null;
  }
  function cxlIdToken(v) {
    const t = String(v == null ? '' : v).match(/\d{3,}/g) || [];
    return t.length === 1 ? t[0] : '?';
  }
  // Level id named by the row: null (none), the id, or '!conflict' (two different ids / an unreadable id attribute).
  function rowLevelIdOf(tr) {
    const ids = new Set();
    for (const el of $$('[data-key], [data-level-id], [data-level], [data-item]', tr)) {
      for (const a of ['data-key', 'data-level-id', 'data-level', 'data-item']) if (el.hasAttribute(a)) ids.add(cxlIdToken(el.getAttribute(a)));
    }
    for (const a of $$('a[href]', tr)) {
      const h = String(a.getAttribute('href') || '');
      const m = /(?:^|\/)(?:levels?|cards?|items?)\/(\d{3,})(?=[/?#]|$)/i.exec(h) || /[?&](?:level|levelId|level_id|item|key)=(?:plain(?:%7C|\|))?(\d{3,})(?=[&#|%]|$)/i.exec(h);
      if (m) ids.add(m[1]);
    }
    if (!ids.size) return null;
    if (ids.size > 1 || ids.has('?')) return '!conflict';
    return [...ids][0];
  }
  // Card-cell text after the level name: only version / rarity / difficulty / "standard" tokens may remain.
  function cxlSuffixParse(rest) {
    let r = ' ' + cxlNorm(rest).replace(/[·,:;()[\]+\-–—/&]/g, ' ').replace(/\s+/g, ' ') + ' ';
    const take = (w) => { let hit = false; r = r.replace(new RegExp(' ' + escRe(w) + '(?= )', 'g'), () => { hit = true; return ' '; }); return hit; };
    const ver = new Set(), rar = new Set();
    for (const w of CXL_VER_WORDS) if (take(w)) ver.add(w === 'foil' ? 'holo' : w);
    for (const w of Object.values(RAR_LABEL).map((x) => String(x).toLowerCase())) if (take(w)) rar.add(w);
    const std = take('standard');
    for (const w of CXL_DIFF_WORDS) take(w);
    return { ok: r.trim() === '', ver, rar, std };
  }
  function cxlNeedVer(combo, b) {
    if (!combo) return [];
    const lbl = ORDERS_SITE_VER[combo] !== undefined ? ORDERS_SITE_VER[combo] : (b && b.verLbl);
    return cxlNorm(lbl).split(/\s*\+\s*/).filter(Boolean).map((w) => (w === 'foil' ? 'holo' : w));
  }
  function cxlVerRarOk(p, need, rarLbl, hasAttr) {
    if (p.ver.size !== need.length || !need.every((w) => p.ver.has(w))) return false;
    if (need.length && p.std) return false;
    if (hasAttr) return p.rar.size === 0 || (p.rar.size === 1 && p.rar.has(rarLbl));
    return p.rar.size === 1 && p.rar.has(rarLbl);
  }
  function cxlRowFacts(tr) {
    const c = rowCells(tr);
    if (c.length < 5) return null;
    const rarEl = tr.querySelector('[data-rarity]');
    return {
      cells: c, sig: c.join(' | '), card: cxlNorm(c[0]), price: cxlPrice(c[1]), bought: cxlBought(c[2]), open: cxlNorm(c[3]) === 'open',
      id: rowLevelIdOf(tr), rarAttr: rarEl ? String(rarEl.getAttribute('data-rarity') || '').toLowerCase() : null,
    };
  }
  function cxlTailOk(f, v) {
    return f.price === (Number(v.price) || 0) && !!f.bought && f.bought.filled === (Number(v.filled) || 0) && f.bought.qty === (Number(v.qty) || 1) && f.open;
  }
  function cxlOrderName(o) {
    const parts = String((o && o.item) || '').split('|');
    return cxlNorm((o && o.card && o.card.name) || (parts[1] ? levelNameOf(parts[1]) : '') || '');
  }
  function dupRowMatches(tr, plan) {
    const v = plan && plan.victim, b = plan && plan.bucket;
    if (!b || !v) return false;
    const f = cxlRowFacts(tr);
    if (!f || !cxlTailOk(f, v)) return false;
    const sp = orderSpecOf(v) || v;
    const card = f.card;
    const rar = String(sp.rarity || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!rar) return false;
    // v16.2.3: the live generic row glues the set caption to "cards" ("legendary holo cardseasy & medium · new levels only", l86s
    // row dump Dec 23 23:06 ET), so a word boundary after "cards" rejected every generic row. The cell must START with the
    // rarity label, then optional version words, then "cards" (anything after it is the set caption, checked below).
    const rarLblN = cxlNorm(RAR_LABEL[rar] || rar);
    if (!new RegExp('^' + escRe(rarLblN) + ' (?:[a-z +]+ )?cards').test(card)) return false;
    if (f.rarAttr !== null) { if (f.rarAttr !== rar) return false; }
    else if (!new RegExp('(^|[^a-z])' + rar + '([^a-z]|$)').test(card)) return false;
    const verLbl = cxlNorm(ORDERS_SITE_VER[b.combo] !== undefined ? ORDERS_SITE_VER[b.combo] : b.verLbl);
    if (b.combo && !card.includes(verLbl + ' cards')) return false;
    if (!b.combo && /(^|[^a-z])(icon|holo|full art|gold) cards([^a-z]|$)/.test(card)) return false;
    if (b.set !== 'any' && !card.includes(cxlNorm(b.setLbl))) return false;
    return true;
  }
  // v16.0.2 (live 00:32:10 ET: cancel targeted_outbid VVV @ 154 failed 'order row not found' while the row dump showed
  // "VVVStandard · Legendary"): the live Orders card cell glues the level name to its version / rarity label (no space, no separator).
  // Accept the name followed directly by a suffix made ONLY of version / rarity / difficulty / "standard" tokens; "Megalovania" still
  // never matches "Megalovania 2…" because the remainder must parse cleanly.
  function cxlNamedGlued(card, name) {
    if (!name || !card.startsWith(name) || card.length === name.length) return false;
    return cxlSuffixParse(card.slice(name.length)).ok;
  }
  function targetedRowMatches(tr, plan) {
    const v = plan && plan.victim, b = plan && plan.bucket;
    if (!b || !v || !v.item) return false;
    const parts = String(v.item).split('|');
    if (parts[0] !== 'plain' || !/^\d{3,}$/.test(parts[1] || '')) return false;
    const f = cxlRowFacts(tr);
    if (!f || !cxlTailOk(f, v)) return false;
    const key = parts[1];
    if (f.id !== null && f.id !== key) return false;
    const rarLbl = String(RAR_LABEL[b.rarity] || '').toLowerCase();
    if (!rarLbl) return false;
    if (f.rarAttr !== null && f.rarAttr !== String(b.rarity).toLowerCase()) return false;
    const need = cxlNeedVer(parts[2] || '', b);
    const name = cxlOrderName(v);
    const named = !!name && (f.card === name || f.card.startsWith(name + ' ') || cxlNamedGlued(f.card, name));
    if (f.id === key) return cxlVerRarOk(cxlSuffixParse(named ? f.card.slice(name.length) : f.card), need, rarLbl, f.rarAttr !== null);
    if (!named) return false;
    const p = cxlSuffixParse(f.card.slice(name.length));
    return p.ok && cxlVerRarOk(p, need, rarLbl, f.rarAttr !== null);
  }
  // Two level names collide when equal, or when one is the other plus only version / rarity / difficulty tokens.
  function cxlNamesCollide(a, b) {
    if (!a || !b || a === b) return true;
    const s = a.length <= b.length ? a : b, l = a.length <= b.length ? b : a;
    return l.startsWith(s + ' ') && cxlSuffixParse(l.slice(s.length)).ok;
  }
  // Other open targeted orders whose row could read exactly like the victim's (same price / bought, colliding name).
  function cxlTwins(plan) {
    const v = plan.victim, nm = cxlOrderName(v);
    return S.openOrders.filter((o) => o && realOrderId(o) && isTargetedOrder(o) && String(o.id) !== String(v.id) &&
      (Number(o.price) || 0) === (Number(v.price) || 0) && (Number(o.filled) || 0) === (Number(v.filled) || 0) &&
      (Number(o.qty) || 1) === (Number(v.qty) || 1) && cxlNamesCollide(nm, cxlOrderName(o)));
  }
  // Orders -> "Buy orders" list switch: exact label with an optional count (never "Sell N to buy orders").
  const buyOrdersListTab = () => $$('main [role="tab"], main button').find((x) => !x.closest('#' + HUD_ID) && shown(x) && /^buy orders(?: · \d+)?$/.test(cxlNorm(txt(x)))) || null;
  function cxlTabCount() {
    const bo = buyOrdersListTab();
    const m = bo ? /^buy orders · (\d+)$/.exec(cxlNorm(txt(bo))) : null;
    return m ? Number(m[1]) : null;
  }
  const cxlTabSelected = (bo) => !!bo && (bo.getAttribute('aria-selected') === 'true' || pressed(bo));
  async function openBuyOrdersList() {
    let bo = await waitFor(buyOrdersListTab, CANCEL_TAB_WAIT_MS);
    if (!bo) {
      await pace(800, 1500);
      if (!(await goOrdersTab(Date.now()))) return null;
      bo = await waitFor(buyOrdersListTab, CANCEL_TAB_WAIT_MS);
    }
    if (!bo) return null;
    if (!cxlTabSelected(bo)) { await pace(400, 900); await hpress(bo); await pace(900, 1600); }
    return (await waitFor(() => cxlTabSelected(buyOrdersListTab()), 3000)) ? buyOrdersListTab() : null;
  }
  const cxlRows = () => $$('main table tbody tr').filter((tr) => !tr.closest('#' + HUD_ID) && shown(tr));
  const cxlTableSig = () => cxlRows().map((tr) => rowCells(tr).join(' | ')).join(' || ');
  // Waits until the list has rendered and stayed identical for CXL_SETTLE_MS (bounded by maxMs).
  async function cxlSettle(maxMs) {
    const end = Date.now() + maxMs;
    let last = cxlTableSig(), since = Date.now();
    while (Date.now() < end) {
      await sleep(120);
      const s = cxlTableSig();
      if (s !== last) { last = s; since = Date.now(); } else if (s && Date.now() - since >= CXL_SETTLE_MS) return true;
    }
    return false;
  }
  function cxlScroller() {
    const table = $('main table');
    for (let el = table && table.parentElement; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      let oy = '';
      try { oy = getComputedStyle(el).overflowY; } catch (_) { oy = ''; }
      if (/(auto|scroll)/.test(oy) && el.scrollHeight > el.clientHeight + 2) return el;
    }
    // v16.4.0 (live 12:53 / 12:56 / 13:13 ET: cancel targeted_outbid of an Icon read "order row not found (1 page(s), 0 scroll(s))" with
    // 25 orders open - no inner overflow box around the table, so the scan never scrolled the rows the page renders further down):
    // the page's own scrolling element is the fallback scroller.
    const se = document.scrollingElement || document.documentElement;
    return se && se.scrollHeight > se.clientHeight + 2 ? se : null;
  }
  // Rows naming the plan's order: settle, then scroll steps (virtualised lists) and the list's own pager, all bounded.
  async function findCancelRows(plan, rowMatch) {
    const match = () => cxlRows().filter((tr) => rowMatch(tr, plan));
    const out = { rows: [], pages: 1, scrolls: 0, settled: await cxlSettle(CXL_SETTLE_MAX_MS) };
    out.rows = match();
    let pageScrolls = 0;
    while (!out.rows.length) {
      const sc = cxlScroller();
      if (sc && pageScrolls < CXL_SCROLL_STEPS && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2) {
        sc.scrollTop = Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + Math.max(120, Math.round(sc.clientHeight * 0.8)));
        pageScrolls++; out.scrolls++;
        await pace(250, 600); await cxlSettle(2000);
        out.rows = match();
        continue;
      }
      if (out.pages >= ORDERS_LIST_MAX_PAGES) break;
      const nb = findPagerNextBtn($('main') || document);
      if (!nb || nb.closest('[role="dialog"], [role="alertdialog"]') || isTradeInControl(nb)) break;
      const sig = cxlTableSig();
      await pace(700, 1300);
      if (!(await hpress(nb))) break;
      out.pages++; pageScrolls = 0;
      await waitFor(() => cxlTableSig() !== sig, 4000);
      await cxlSettle(2000);
      const sc2 = cxlScroller();
      if (sc2) sc2.scrollTop = 0;
      out.rows = match();
    }
    return out;
  }
  function cxlRowDump() {
    const rows = cxlRows(), tab = cxlTabCount();   // v16.4.0: row count vs the tab count, so a partial render shows in Copy Diag
    return ('rows ' + rows.length + (tab !== null ? ' of tab ' + tab : '') + ': ' + rows.slice(0, 3).map((tr) => rowCells(tr).slice(0, 4).map((x) => x.slice(0, 60)).join(' / ')).join(' ;; ')).slice(0, 400);
  }
  function cxlNote(kind, vid, extra) {
    diagCount('orders', 'cxl_' + kind);
    S.cxlLast = Object.assign({ at: Date.now(), kind, id: String(vid || '') }, extra || {});
  }
  function cxlCancelBtn(row) {
    const b = $$('button', row).filter((x) => /^cancel$/i.test(txt(x)) && !x.disabled && shown(x) && !isTradeInControl(x));
    return b.length === 1 ? b[0] : null;
  }
  // v15.3.0: every buy-order cancel kind (duplicate / generic_off / underpriced / outbid_above_floor / reprice / rebalance / targeted)
  // runs here. v16.0.0 (DD60): single-row identity, uniqueness, settle / scroll / pager, stale-row guard and bounded re-find above.
  async function executeCancelOrder(plan) {
    if (!plan || !plan.victim || !realOrderId(plan.victim)) return false;
    // v15.3.1: targeted orders may be cancelled ONLY by the targeted outbid path; every other kind stays generic-only.
    const tgt = TARGETED_OUTBID_KINDS.includes(plan.kind);
    if (tgt ? !isTargetedOrder(plan.victim) : (!genericSpecKey(plan.victim) || isTargetedOrder(plan.victim))) return false;
    const rowMatch = tgt ? targetedRowMatches : dupRowMatches;
    if (!ordersFresh(Date.now())) { S.ordersNeedSync = true; return false; }
    if (S.cancelArm && Date.now() < (Number(S.cancelArm.until) || 0)) { diagSkip('orders', plan.kind + ' cancel: another cancel is armed'); return false; }
    const budgeted = !CXL_BUDGET_EXEMPT.includes(plan.kind);
    const overBudget = () => { const why = budgeted ? cancelBudgetWhy(Date.now()) : ''; if (why) { diagSkip('orders', plan.kind + ' cancel: budget ' + why); cxlNote('budget', plan.victim.id); } return !!why; };
    if (overBudget()) return false;
    const vid = String(plan.victim.id);
    const sellHold = v164CancelNeedsSellHold(plan, Date.now());   // v16.4.0 (R1)
    if (!sellHold) diagTrace('orders', plan.kind + ' cancel: no DQS/SBO hold (cash ' + v16Cash() + 'o covers the ' + plan.target + 'o replacement)');
    const key = tgt ? String(plan.victim.item).split('|')[1] : '';
    let found = null;
    const fail = (why, kind) => {
      const t = Date.now();
      const wait = noteCancelFail(vid, t);
      const dump = kind === 'miss' ? cxlRowDump() : '';
      cxlNote(kind || 'fail', vid, found ? { why, pages: found.pages, scrolls: found.scrolls, settled: found.settled } : { why });
      S.lastError = 'cancel ' + plan.kind + ' ' + plan.key + ': ' + why;
      warn(S.lastError + ' (order ' + vid + ' retried in ' + Math.round(wait / 60000) + 'm; its slot stays counted as open)');
      diagSkip('orders', plan.kind + ' cancel: ' + why); diagTrace('orders', plan.kind + ' cancel failed: ' + why + ' - order ' + vid + ' held ' + Math.round(wait / 60000) + 'm, slot not freed');
      if (dump) diagTrace('orders', 'cancel row dump (' + (found ? found.pages + ' page(s), ' + found.scrolls + ' scroll(s)' : 'no scan') + '): ' + dump);
      if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('orders', why);
      S.dupCancelNextAt = t + CANCEL_GLOBAL_PAUSE_MS;
      return false;
    };
    // One pass: find, re-plan, and prove the single row. Returns { row, btn, sig, allowed, live } or { why, kind }.
    const pick = async () => {
      found = await findCancelRows(plan, rowMatch);
      const again = orderCancelPlan(Date.now(), vid);
      if (!again || again.kind !== plan.kind || String(again.victim.id) !== vid) return { why: 'no longer planned', kind: 'replan' };
      const live = tgt ? S.openOrders.filter((o) => o && String(o.item || '') === String(plan.victim.item) && realOrderId(o)) : S.openOrders.filter((o) => genericSpecKey(o) === plan.key && realOrderId(o));
      const samePrice = live.filter((o) => (Number(o.price) || 0) === (Number(plan.victim.price) || 0) && (Number(o.filled) || 0) === (Number(plan.victim.filled) || 0) && (Number(o.qty) || 1) === (Number(plan.victim.qty) || 1));
      const rows = found.rows.filter((tr) => tr.isConnected && shown(tr) && rowMatch(tr, plan));
      if (!rows.length) return { why: 'order row not found (' + plan.key + ' @ ' + plan.victim.price + 'o, ' + found.pages + ' page(s), ' + found.scrolls + ' scroll(s)' + (found.settled ? '' : ', list never settled') + ')', kind: 'miss' };
      if (tgt) {
        if (rows.length !== 1 || samePrice.length !== 1 || String(samePrice[0].id) !== vid) return { why: 'could not match the targeted row 1-to-1 (' + rows.length + ' rows, ' + samePrice.length + ' orders)', kind: 'ambiguous' };
        if (rowLevelIdOf(rows[0]) !== key) {
          const twins = cxlTwins(plan);
          if (twins.length) return { why: 'ambiguous targeted row: ' + twins.length + ' other open order(s) can read the same - nothing clicked', kind: 'ambiguous' };
          const n = cxlTabCount(), m = S.openOrders.filter((o) => o && realOrderId(o)).length;
          if (n === null || n !== m) { S.ordersNeedSync = true; return { why: 'Buy orders list out of sync (tab ' + n + ' vs ' + m + ' known) - nothing clicked', kind: 'sync' }; }
        }
      } else if (rows.length !== samePrice.length) return { why: 'could not match rows to orders (' + rows.length + ' rows, ' + samePrice.length + ' orders)', kind: 'ambiguous' };
      const row = rows[rows.length - 1];
      const btn = cxlCancelBtn(row);
      if (!btn) return { why: 'no single Cancel button on the order row', kind: 'fail' };
      return { row, btn, sig: rowCells(row).join(' | '), allowed: new Set(tgt ? [vid] : samePrice.map((o) => String(o.id))), live };
    };
    const still = (p) => p.row.isConnected && shown(p.row) && rowCells(p.row).join(' | ') === p.sig && rowMatch(p.row, plan) &&
      p.btn.isConnected && p.row.contains(p.btn) && !p.btn.disabled && cxlTabSelected(buyOrdersListTab());
    try {
      if (!(await goOrdersTab(0))) return fail('Orders tab not reachable');
      // v15.0.5: the live list switch is a [role="tab"] TabItem ("Buy orders · 11"), marked active with aria-selected.
      if (!(await openBuyOrdersList())) return fail('no "Buy orders" list tab (polled ' + Math.round((2 * CANCEL_TAB_WAIT_MS) / 1000) + ' s, Orders re-opened once)');
      let p = null, pressedOk = false, seq = 0;
      let cTok = null;   // v16 (DD62 S-5, rebased onto DD60 by DD83): crash-proof cancel reservation token
      for (let attempt = 0; attempt <= CXL_REFIND_MAX && !pressedOk; attempt++) {
        p = await pick();
        if (!p.row) {
          if (p.kind === 'replan') { diagTrace('orders', plan.kind + ' cancel: ' + plan.key + ' @ ' + plan.victim.price + 'o no longer planned - nothing clicked'); return false; }
          return fail(p.why, p.kind);
        }
        if (overBudget()) return false;
        seq = S.cancelSeq || 0;
        S.cancelArm = { ids: p.allowed, until: Date.now() + CXL_INTERLOCK_MS };
        // DQS / SBO stay closed from the moment a Cancel is armed (the slot is re-placed on a following tick).
        if (sellHold) { S.obs.sellHoldUntil = Math.max(Number(S.obs.sellHoldUntil) || 0, Date.now() + CANCEL_SELL_HOLD_MS); lsWriteNow(LS.OBS, S.obs); }   // v16 (DD62 S-5): synchronous; v16.4.0 (R1): only when needed
        try {
          await pace(600, 1200);
          if (!still(p) || !(Date.now() < S.cancelArm.until)) { cxlNote('stale', vid); diagTrace('orders', plan.kind + ' cancel: row changed before the press (re-render) - nothing clicked, re-finding'); continue; }
          cTok = GDH().reserve('cancel', { kind: plan.kind, id: plan.victim && plan.victim.id, hold: sellHold });   // v16 (DD62 S-5): counted BEFORE the press
          if (!(await hpress(p.btn))) { GDH().rollback(cTok, 'Cancel button not pressed'); return fail('Cancel button not pressed'); }
          pressedOk = true;
          await waitFor(() => (S.cancelSeq || 0) > seq, 8000);
        } finally { S.cancelArm = null; }
      }
      if (!pressedOk) return fail('row kept changing under the press (' + (CXL_REFIND_MAX + 1) + ' tries) - nothing clicked', 'stale');
      const r = S.lastCancel;
      if (!((S.cancelSeq || 0) > seq && r && r.ok && p.allowed.has(String(r.id)))) {
        if ((S.cancelSeq || 0) > seq && r && !r.ok) GDH().rollback(cTok, 'cancel refused');   // v16 (DD62 S-5): no answer / unexpected id = keep the count
        S.ordersNeedSync = true;
        return fail(r && (S.cancelSeq || 0) > seq ? 'cancel refused (' + (r.error || ('HTTP ' + r.status)) + (p.allowed.has(String(r.id)) ? '' : ', unexpected id ' + r.id) + ')' : 'no answer from the cancel');
      }
      S.openOrders = S.openOrders.filter((o) => String(o && o.id) !== String(r.id));
      S.pendingOrders = (S.pendingOrders || []).filter((q) => String(q.order && q.order.id) !== String(r.id));
      S.ordersNeedSync = true;
      S.dupCancelNextAt = 0;
      clearCancelFail(vid); clearCancelFail(r.id);
      cxlNote('ok', r.id, { pages: found ? found.pages : 1, scrolls: found ? found.scrolls : 0 });
      diagCount('orders', 'cancelled');
      diagCount('orders', 'cancelled_' + plan.kind);
      noteCancelDone(plan.kind, r.id, Date.now(), sellHold);
      if (plan.kind === 'outbid_above_floor') {
        const bk = S.books[plan.bucket.id];
        if (bk && typeof bk === 'object') { bk.watchUntil = Date.now() + 6 * 3600000; saveBooks(); }
      }
      log('Cancelled ' + cancelPlanWhy(plan).replace(/^cancel /, '') + ' - order ' + r.id + ' confirmed, slot freed (' + (p.live.length - 1) + ' left of this spec)');
      diagTrace('orders', 'cancelled ' + plan.kind + ' ' + plan.key + ' ' + r.id + ' confirmed - slot redeployed (' + (p.live.length - 1) + ' left)');
      if (plan.rotate && plan.bucket && plan.bucket.id === 'leg-icon') { try { v16TiMod().noteIconCancel(String(plan.key).split('|')[1], Date.now(), true); } catch (_) {} }   // DD165: concede that print 72 h
      return true;
    } catch (e) { diagError('order-cancel', e); return fail(String(e && e.message || e)); }
  }

  // Live UI Executor 2: Place Buy Order (Generic skipOwned OR Targeted print order), fail-closed at every step
  async function executePlaceOrder(opp) {
    if (!opp || !orderAffordable(opp.bid)) return false;
    { const sf = v164ShapeFrozen(); if (sf) { diagSkip('orders', 'orders-read shape unverified - new placements frozen until a second read agrees'); diagTrace('orders', 'placement held: orders read ' + sf + ' (shape guard, waiting for a second read that agrees)'); return false; } }   // v16.4.0 (U7)
    // v15.3.1: every placement re-counts the currently open orders of its stream right before acting (generic stream cap
    // holo 2 / others 1; one targeted order per print), so a stale plan can never push a stream over its cap.
    { const room = slotRoom(opp.premium === true, Date.now(), undefined, opp.stdOverflow === true); if (room <= 0) { diagSkip('orders', (opp.premium === true ? 'all ' + effectiveMaxOpen(Date.now()) + ' slots open' : baseOpenCap(Date.now()) + ' non-premium slots in use') + ' (re-counted before placing)'); return false; } }
    if (opp.mode === 'generic' && genericOpenOrders(opp.bucket).length >= streamCapOf(opp.bucket)) { diagSkip('orders', 'generic stream ' + opp.bucket.id + ' already at its cap ' + streamCapOf(opp.bucket) + ' (re-counted before placing)'); return false; }
    if (opp.mode === 'targeted' && opp.targetKey && S.openOrders.some((o) => o && String(o.item || '') === 'plain|' + opp.targetKey + '|' + opp.bucket.combo + '|1')) { diagSkip('targeted', 'print already has an open order (re-counted before placing)'); return false; }
    if (opp.mode === 'targeted' && opp.targetKey && opp.bucket) { const fpk = String(opp.targetKey) + ':' + opp.bucket.rarity + ':' + opp.bucket.combo + ':-'; if ((S.holdingsByPrint instanceof Map && S.holdingsByPrint.has(fpk)) || isRecentlyFilledPrint(fpk, Date.now())) { diagSkip('targeted', 'print already owned or filled in the last 24 h (post-fill dupe guard): ' + fpk); return false; } }   // v16.1.2
    if (!walletCoversCommitted(opp.bid)) { diagSkip('orders', 'wallet would be over-committed by this order'); return false; }
    // v15.0.4: never place while the real open-order list is unknown or stale, when 4 are open, or on a bucket already open.
    if (!ordersFresh(Date.now())) { S.ordersNeedSync = true; diagSkip('orders', 'open orders not synced'); diagTrace('orders', 'placement held: open buy orders not synced yet'); return false; }
    if (slotRoom(opp.premium === true, Date.now(), undefined, opp.stdOverflow === true) <= 0) { diagSkip('orders', 'no ' + (opp.premium === true ? '' : 'non-premium ') + 'slot free (' + S.openOrders.length + '/' + effectiveMaxOpen(Date.now()) + ' open)'); return false; }
    // v15.3.0: generic stream cap (2 for em-leg-holo, else 1); targeted orders only collide with an open order on the same print.
    if (opp.mode === 'generic' && genericOpenOrders(opp.bucket).length >= streamCapOf(opp.bucket)) { diagSkip('orders', 'generic stream already at its cap'); return false; }
    if (opp.mode === 'targeted' && opp.targetKey && S.openOrders.some((o) => o && String(o.item || '') === 'plain|' + opp.targetKey + '|' + opp.bucket.combo + '|1')) { diagSkip('targeted', 'print already has an open order'); return false; }
    const price = Math.round(opp.bid);
    if (!(price > 0) || (Number(opp.pts) > 0 ? opp.pts : opp.bucket.pts) / price < LIVE_FLOOR_PPO - 1e-9) return false;
    const note = (why) => { S.lastError = 'order ' + opp.mode + ' ' + opp.bucket.id + ': ' + why; warn(S.lastError); diagSkip(opp.mode === 'targeted' ? 'targeted' : 'orders', why); diagTrace('orders', 'fail ' + opp.mode + ' ' + opp.bucket.id + ': ' + why); if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('orders', why); quarantine('orderfail:' + opp.mode + ':' + opp.bucket.id, 30 * 60000); };
    // GAC-169: a bid that fails the fee check is recorded (lastError, Copy Diag skip, 30 min quarantine) instead of a silent per-tick skip.
    if (!clearsQsAfterFee(opp.bucket, price)) { note('bid ' + price + 'o does not clear QS ' + opp.bucket.qs + 'o after fee (seller nets ' + sellerNet(price) + 'o)'); return false; }
    // Generic leg-icon (GENERIC_CUT_IDS) is permanently OFF: a generic placement on a cut lane is refused even if a bucket flag was flipped.
    if (opp.mode === 'generic' && GENERIC_CUT_IDS.includes(opp.bucket.id)) { diagSkip('orders', 'generic ' + opp.bucket.id + ' is permanently off'); return false; }
    if (opp.mode === 'generic' && V161_RETIRED_GENERIC.includes(opp.bucket.id)) { diagSkip('orders', 'generic ' + opp.bucket.id + ' is retired (David, Dec 19)'); return false; }
    // v16.0.1: the live Icon target (4-6) is a hard cap on open targeted Legendary Icon orders.
    if (opp.mode === 'targeted' && isDeadTgtBucket(opp.bucket) && S.openOrders.filter((o) => o && isTargetedOrder(o) && DEAD_TGT_IDS.some((id) => orderMatchesBucket(o, BUY_BUCKETS.find((b) => b.id === id)))).length >= DEAD_TGT_MAX) { diagSkip('targeted', 'targeted E/M Legendary FA / Holo cap ' + DEAD_TGT_MAX + ' reached'); return false; }
    if (opp.mode === 'targeted' && opp.bucket.id === 'leg-icon') { const k = v16IconCapNow(Date.now()); const n = S.openOrders.filter((o) => o && isTargetedOrder(o) && orderMatchesBucket(o, opp.bucket)).length; if (n >= k) { diagSkip('targeted', 'Icon target ' + k + ' reached (' + n + ' open)'); return false; } }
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
      if (opp.probe === true && emlsIsStd(opp.bucket)) emLegStdMod().noteProbe(Date.now());   // v16.3.0 (P2): <= 1 untaped print probe / 10 min
      const name = levelNameOf(opp.targetKey);
      if (!name) { note('level name unknown for ' + opp.targetKey); return false; }
      if (!(await goExchangeBuy('By card'))) { note('By card panel not reachable'); return false; }
      const panel = buyPanel();
      const searchInp = panel && panel.querySelector('input[type="search"], input[placeholder="Search levels"]');
      if (!searchInp) { note('Search levels input missing'); return false; }
      const rarLab = RAR_LABEL[opp.bucket.rarity] || opp.bucket.rarity;
      const want = String(name).trim().toLowerCase();
      // v16.0.2 / v16.0.3: a per-print miss (count-0 search, opened level name mismatch) holds only this print for 30 min; the
      // targeted bucket stays open (live 10:56:45 ET Dec 24: a name mismatch had paused all hi-leg-std targeted orders for 30 min).
      const holdPrint30 = (why) => {
        const missItem = itemOf(opp.bucket, opp.targetKey);
        quarantine('orderfail:print:' + missItem, 30 * 60000);
        S.lastError = 'order targeted ' + opp.bucket.id + ': ' + why; warn(S.lastError + ' - print held 30 min');
        diagSkip('targeted', why); diagTrace('orders', 'fail targeted ' + opp.bucket.id + ': ' + why + ' - print ' + missItem + ' held 30 min (bucket stays open)');
        diagSelMiss('orders', why);
      };
      const exactHits = () => {
        const pn = buyPanel() || panel;
        return $$('button[class*="bo-res"]', pn).filter((b) => shown(b)).filter((b) => {
          const grow = b.querySelector('[class*="grow"]') || b;
          const sm = grow.querySelector('small');
          let nm = txt(grow);
          if (sm) nm = nm.replace(txt(sm), '');
          nm = nm.replace(/\s+/g, ' ').trim().toLowerCase();
          return nm === want && new RegExp('\\b' + rarLab + '\\b', 'i').test(sm ? txt(sm) : '');
        });
      };
      // v16.4.0 (section 1c): on a count-0 miss, the rendered results (DOM reads only) - name-only hits (rarity test dropped) and their
      // subtitles tell a rarity mismatch (24 h hold, S.obs.rarityMismatch) from a missing name (30 min -> 6 h -> 24 h per print).
      const resultRows = () => {
        const pn = buyPanel() || panel;
        return $$('button[class*="bo-res"]', pn).filter((b) => shown(b)).map((b) => {
          const grow = b.querySelector('[class*="grow"]') || b;
          const sm = grow.querySelector('small');
          let nm = txt(grow);
          if (sm) nm = nm.replace(txt(sm), '');
          return { name: nm.replace(/\s+/g, ' ').trim(), sub: (sm ? txt(sm) : '').replace(/\s+/g, ' ').trim() };
        });
      };
      const holdSearchMiss = (why) => {
        const missItem = itemOf(opp.bucket, opp.targetKey);
        const rows = resultRows();
        const nameHits = rows.filter((r) => r.name.toLowerCase() === want);
        const rarRe = new RegExp('\\b' + rarLab + '\\b', 'i');
        const mismatch = nameHits.length > 0 && !nameHits.some((r) => rarRe.test(r.sub));
        const st = v164SearchMissNote(missItem, mismatch, Date.now(), nameHits.map((r) => r.sub));
        const detail = ' (name hits ' + nameHits.length + (nameHits.length ? ': ' + nameHits.slice(0, 4).map((r) => r.sub || '-').join(', ') : '') + ')';
        const holdLbl = st.holdMs >= 3600000 ? Math.round(st.holdMs / 3600000) + ' h' : Math.round(st.holdMs / 60000) + ' min';
        quarantine('orderfail:print:' + missItem, st.holdMs);
        S.lastError = 'order targeted ' + opp.bucket.id + ': ' + why + detail; warn(S.lastError + ' - print held ' + holdLbl);
        diagSkip('targeted', why.replace(/ for .*$/, ''));
        diagTrace('orders', 'search miss ' + missItem + ' held ' + holdLbl + (mismatch ? ' (rarity mismatch)' : ' (miss #' + st.n + ')') + ' | ' + opp.bucket.id + detail + ' | results ' + rows.length + (rows.length ? ' [' + rows.slice(0, 6).map((r) => r.name.slice(0, 24) + (r.sub ? ' (' + r.sub + ')' : '')).join('; ') + ']' : '') + ' | ' + why.slice(0, 60));   // hold + kind first: diagTrace keeps 220 chars
        diagSelMiss('orders', why);
      };
      // v16.0.2 (live 23:33:56 Saul Goodman, 23:44:46 VVV, 00:05:56 Mayhem: 'exact search result count 0', yet VVV and Saul Goodman
      // were placed later): one read 0.8-1.4 s after typing missed results that rendered late. Poll up to 4 s for an exact hit, then
      // re-type the name once and poll again (DOM reads only, zero requests of its own).
      let exact = [];
      for (let round = 0; round < 2 && !exact.length; round++) {
        const pn = buyPanel();
        setInputVal((pn && pn.querySelector('input[type="search"], input[placeholder="Search levels"]')) || searchInp, name);
        await pace(800, 1400);
        exact = exactHits();
        const end = Date.now() + 4000;
        while (!exact.length && Date.now() < end) { await sleep(250); exact = exactHits(); }
      }
      const tPick = Date.now();
      const hit = await pickSearchHit(exact, opp, name, exactHits);
      if (!hit.ok) {
        if (!hit.hold && /^exact search result count 0 /.test(hit.why)) { holdSearchMiss(hit.why); return false; }
        if (hit.hold) {
          const heldItem = itemOf(opp.bucket, opp.targetKey);
          quarantine('orderfail:print:' + heldItem, PRINT_HOLD_MS);
          S.lastError = 'order targeted ' + opp.bucket.id + ': ' + hit.why; warn(S.lastError + ' - print held 6 h');
          diagSkip('targeted', hit.why); diagTrace('orders', 'fail targeted ' + opp.bucket.id + ': ' + hit.why + ' - print ' + heldItem + ' held 6 h (bucket stays open)');
          if (DIAG_SEL_MISS_RE.test(hit.why)) diagSelMiss('orders', hit.why);
        } else note(hit.why);
        return false;
      }
      if (hit.by !== 'single') diagTrace('orders', 'targeted ' + name + ': same-name search hit resolved by ' + hit.by);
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
      if (!title || txt(title).trim().toLowerCase() !== want) { holdPrint30('opened level name mismatch'); return false; }
      // v16.0.3 verifyPrintTop (hi-leg-std): never place on a print without a fresh competing top for that print. Opening the level
      // makes the site read /api/market/item (passive, zero requests of our own); live Dec 24 Magma Bound went out at 154o blind and
      // was cancelled 39 s later under a 315o top above its 185o cap. Top above the cap -> hold that print 30 min; top at/above our
      // bid but inside the cap -> skip without a hold so the planner reprices from the fresh ladder on the next tick.
      if (opp.bucket.verifyPrintTop) {
        const pItem = itemOf(opp.bucket, opp.targetKey);
        await waitFor(() => { const q = S.recentItemQuotes.get(pItem); return q && Number(q.at) >= tPick ? q : null; }, 4000);
        const pTop = targetedCompetingTop(pItem, Date.now());   // the open's own read, else a <= 30 min old ladder / bids map
        const pCeil = Math.floor(bucketPtsFor(opp.bucket, opp.targetKey) / LIVE_FLOOR_PPO);
        const pCap = emlsIsStd(opp.bucket) ? Math.min(pCeil, emLegStdMod().C.CAP) : pCeil;   // v16.3.0: em-leg-std keeps its 165o cap
        if (pTop === null) { holdPrint30('no fresh competing top read for the print'); return false; }
        if (pTop + 1 > pCap) { holdPrint30('competing top ' + pTop + 'o above the ' + (pCap < pCeil ? 'em-leg-std' : LIVE_FLOOR_PPO + '/o') + ' cap ' + pCap + 'o'); v1611NoteTopCapFail(opp.bucket.id); return false; }
        // v16.3.0 (P2): an E/M Legendary Standard goes out only when the print's own fresh sale tape shows a seller at or below the bid in 7 d;
        // none -> the print is held 6 h (probe or 48 h-tape candidate alike).
        if (emlsIsStd(opp.bucket)) {
          const sl = emLegStdMod().sellersBelow(pItem, price + 1, Date.now());
          if (sl === null) { holdPrint30('no fresh sale tape read for the print'); return false; }
          if (!(sl > 0)) { quarantine('orderfail:print:' + pItem, emLegStdMod().C.PROBE_NOSELL_HOLD_MS); emLegStdMod().noteProbeHeld(); diagSkip('targeted', 'no seller <= bid in 7 d (print held 6 h)'); diagTrace('orders', 'targeted em-leg-std ' + name + ': no seller <= ' + price + 'o in 7 d on the fresh tape' + (opp.probe === true ? ' (probe)' : '') + ' - print held 6 h'); return false; }
        }
        if (pTop >= price) { diagSkip('targeted', 'competing top ' + pTop + 'o >= bid ' + price + 'o (repriced next tick)'); diagTrace('orders', 'targeted ' + opp.bucket.id + ' ' + name + ': fresh top ' + pTop + 'o >= bid ' + price + 'o - not placed, repriced next tick'); return false; }
      }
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
        v164SearchMissClear(item);   // v16.4.0 (section 1c): a placed print restarts its miss escalation
        v1611ResetTopCapFails(opp.bucket.id);   // v16.1.1
        return true;
      } finally {
        S.orderArm = null;
      }
    }
    return false;
  }
  // v16.4.0 (section 1c): per-print count-0 search-miss escalation (S.obs.searchMiss { n, at }, reset after 48 h quiet; newest 60 kept)
  // and rarity mismatches (S.obs.rarityMismatch, newest 40). The hold is the normal orderfail:print quarantine, so candidates() and the
  // targeted planner skip the print for its duration.
  const V164_MISS_HOLDS_MS = Object.freeze([30 * 60000, 6 * 3600000, 24 * 3600000]);
  const V164_MISS_RESET_MS = 48 * 3600000;
  const V164_RARITY_HOLD_MS = 24 * 3600000;
  function v164ObsMap(f, max) {
    let m = S.obs[f];
    if (!m || typeof m !== 'object' || Array.isArray(m)) { m = {}; S.obs[f] = m; }
    const ks = Object.keys(m);
    if (ks.length > max) for (const k of ks.sort((a, b) => (Number(m[a] && m[a].at) || 0) - (Number(m[b] && m[b].at) || 0)).slice(0, ks.length - max)) delete m[k];
    return m;
  }
  function v164SearchMissNote(item, mismatch, now, subs) {
    const t = Number(now) || Date.now();
    const m = v164ObsMap('searchMiss', 60);
    const prev = m[item];
    const n = (prev && t - (Number(prev.at) || 0) <= V164_MISS_RESET_MS ? Math.max(0, Math.floor(Number(prev.n) || 0)) : 0) + 1;
    m[item] = { n, at: t };
    let holdMs = V164_MISS_HOLDS_MS[Math.min(n, V164_MISS_HOLDS_MS.length) - 1];
    if (mismatch) {
      holdMs = V164_RARITY_HOLD_MS;
      const rm = v164ObsMap('rarityMismatch', 40);
      rm[item] = { at: t, subs: (Array.isArray(subs) ? subs : []).slice(0, 4).map((s) => String(s).slice(0, 40)) };
    }
    v164ObsMap('searchMiss', 60); v164ObsMap('rarityMismatch', 40);
    saveObs();
    return { n, holdMs, mismatch: !!mismatch };
  }
  function v164SearchMissClear(item) { const m = S.obs.searchMiss; if (m && typeof m === 'object' && !Array.isArray(m) && m[item]) { delete m[item]; saveObs(); } }
  // v15.3.2: same-name levels (live 14:1x ET: Megalovania x2, Shadow temple x1 'exact search result count 2'). The hit naming this
  // level id wins - its thumbnail data-key, else the site's own item read (S.pageItem from /api/market/item, passive) after pressing
  // a hit (<= 3 hits). Anything unresolved holds that print alone for 6 h (hold: true); the bucket stays open.
  const hitKeyOf = (btn) => { const el = btn && btn.querySelector('[data-key]'); return el ? String(el.getAttribute('data-key') || '') : null; };
  const itemKeyPart = (item) => String(item || '').split('|')[1] || '';
  // v16.2.0 (live Dec 24-25: Megalovania 34211041 'exact search result count 2 - no hit read back'): the By card list auto-selects its
  // first result and caches each level's item read, so pressing an already-selected or cached hit fires no /api/market/item read and the
  // v15.3.2 loop never confirmed it (a hit pressed after a re-render could also be a detached button). Each hit is re-read from the live
  // list by index (hitsNow), pressed unless already selected, and identified by the selected level's own card in the right-hand panel
  // (data-key, shown only for the selected level), else by a fresh item read. DOM reads only; an unresolved name still holds 6 h.
  const hitIsOn = (btn) => !!btn && [...(btn.classList || [])].some((c) => /(^|_)on(_|$)/.test(c));
  const panelLevelKey = (pn) => { const el = pn && pn.querySelector('[class*="bo-right"] [data-key]'); return el ? String(el.getAttribute('data-key') || '') : null; };
  async function pickSearchHit(exact, opp, name, hitsNow) {
    const want = String(opp.targetKey);
    if (!exact.length) return { ok: false, why: 'exact search result count 0 for ' + name };
    if (exact.every((b) => hitKeyOf(b) !== null)) {
      const mine = exact.filter((b) => hitKeyOf(b) === want);
      if (mine.length !== 1) return { ok: false, hold: true, why: 'search hits for ' + name + ' do not name level ' + want + ' (' + exact.length + ' hits, ' + mine.length + ' with that id)' };
      if (!(await hpress(mine[0]))) return { ok: false, why: 'search hit not pressed' };
      await pace(800, 1400);
      return { ok: true, by: exact.length > 1 ? 'level id' : 'single' };
    }
    if (exact.length === 1) {
      if (!(await hpress(exact[0]))) return { ok: false, why: 'search hit not pressed' };
      await pace(800, 1400);
      return { ok: true, by: 'single' };
    }
    if (exact.length > 3) return { ok: false, hold: true, why: 'exact search result count ' + exact.length + ' for ' + name };
    const n = exact.length;
    const live = () => { const l = typeof hitsNow === 'function' ? hitsNow() : null; return Array.isArray(l) && l.length ? l : exact; };
    const seen = [];
    for (let i = 0; i < n; i++) {
      const list = live();
      if (list.length !== n) return { ok: false, hold: true, why: 'exact search result count changed ' + n + ' -> ' + list.length + ' for ' + name };
      const b = list[i];
      const t0 = Date.now();
      const seq0 = (S.pageItem && S.pageItem.seq) || 0;
      const pressed = !hitIsOn(b), pk0 = pressed ? panelLevelKey(buyPanel()) : null;   // a pressed hit must change the level card (no stale read)
      if (pressed && !(await hpress(b))) { seen.push('not pressed'); continue; }
      const got = await waitFor(() => {
        const cur = live()[i];
        const pk = cur && hitIsOn(cur) ? panelLevelKey(buyPanel()) : null;
        if (pk && (!pressed || pk !== pk0)) return { key: pk, by: 'level card' };
        if (S.pageItem && (S.pageItem.seq || 0) > seq0 && Number(S.pageItem.at) >= t0) return { key: itemKeyPart(S.pageItem.item), by: 'item read' };
        return null;
      }, 5000);
      await pace(600, 1100);
      if (got && got.key === want) return { ok: true, by: got.by };
      seen.push(got ? got.key : 'no read');
    }
    return { ok: false, hold: true, why: 'exact search result count ' + n + ' for ' + name + ' - no hit read back as level ' + want + ' (read ' + seen.join(', ') + ')' };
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
      diagTrace('orders', 'Orders tab read: ' + S.openOrders.length + '/' + effectiveMaxOpen(Date.now()) + ' open buy orders');
    } else {
      const wait = S.ordersSyncTries <= 1 ? 60 * 1000 : S.ordersSyncTries === 2 ? 3 * 60000 : 10 * 60000;
      S.ordersSyncNextAt = Date.now() + wait;
      S.obs.lastOrdersSyncFail = why;
      if (/missing|not reachable/.test(why)) diagSelMiss('orders', why, location.pathname);
      diagTrace('orders', 'Orders sync failed: ' + why + ' - buy orders held, retry in ' + Math.round(wait / 1000) + 's');
    }
    return ok;
  }

  // v16.2.2: per-card bid data for open targeted orders comes from the passive /api/market/bids capture (S.marketBids / S.bidsAt,
  // TARGET_TOP_MAX_AGE_MS 30 min). Live site bundles (Dec 25 2026): that read is made by the Collection page when it mounts (and by
  // the Collection sell sheet); the Exchange Sell tab loads only /api/market/sellable + sell orders, and Browse loads listings.
  // While SBO/DQS is idle nothing re-opens Collection, so the read ages out and targeted rows show "No card bid data" and
  // targetedOutbidCancelPlan cannot see outbids. refresh_market_bids re-opens Collection read-only (nav links only).
  const BIDS_REFRESH_AGE_MS = 20 * 60000;
  const BIDS_REFRESH_JITTER_MS = 2 * 60000;
  const BIDS_REFRESH_BACKOFF_MS = [5 * 60000, 10 * 60000, 15 * 60000];
  function bidsRefreshBackoffLeft(now) {
    const tries = Number(S.bidsRefreshTryAt) || 0;
    if (!tries) return 0;
    // An attempt whose outcome was never recorded (step cut off) counts as a miss.
    const misses = Math.max(Number(S.bidsRefreshMisses) || 0, (Number(S.bidsAt) || 0) > (Number(S.bidsRefreshBefore) || 0) ? 0 : 1);
    if (!misses) return 0;
    const wait = BIDS_REFRESH_BACKOFF_MS[Math.min(misses, BIDS_REFRESH_BACKOFF_MS.length) - 1];
    return Math.max(0, tries + wait - now);
  }
  function bidsRefreshDue(now) {
    if (!cfg.buyOrdersOn) return false;
    if (!Array.isArray(S.openOrders) || !S.openOrders.some((o) => o && isTargetedOrder(o))) return false;
    const at = Number(S.bidsAt) || 0;
    if (at > 0 && now - at < BIDS_REFRESH_AGE_MS + (Number(S.bidsRefreshJitterMs) || 0)) return false;
    return bidsRefreshBackoffLeft(now) === 0;
  }
  // The Collection page is recognised by its own search box (no location read).
  function onCollectionPage() {
    return !!dqsCollectionSearch() || $$('input[placeholder="Search your collection"], input[aria-label^="Search by level"]').some((i) => !i.closest('#' + HUD_ID) && shown(i));
  }
  async function executeRefreshMarketBids() {
    const t0 = Number(S.bidsAt) || 0;
    S.bidsRefreshTryAt = Date.now();
    S.bidsRefreshBefore = t0;
    S.bidsRefreshTries = (Number(S.bidsRefreshTries) || 0) + 1;
    let ok = false, why = '';
    try {
      if (onCollectionPage()) {
        // Already mounted: the Collection page only reads /api/market/bids when it mounts, so leave and come back.
        const navLink = (re) => $$('a, button').find((el) => !el.closest('#' + HUD_ID) && shown(el) && re.test(txt(el))) || null;
        const away = navLink(/^Market$/i) || navLink(/^(Home|GD Gacha)$/i);
        if (!away || !(await hpress(away))) why = 'could not leave the Collection page';
        else if (!(await waitFor(() => !onCollectionPage(), 8000))) why = 'Collection page did not close';
        else await pace(600, 1200);
      }
      if (!why) {
        if (!(await goCollection())) why = 'Collection page not reachable';
        else {
          await waitFor(() => (Number(S.bidsAt) || 0) > t0, 6000);
          ok = (Number(S.bidsAt) || 0) > t0;
          if (!ok) why = 'Collection page did not deliver /api/market/bids';
        }
      }
    } catch (e) { diagError('bids-refresh', e); why = String(e && e.message || e); }
    if (ok) {
      S.bidsRefreshMisses = 0;
      S.bidsRefreshOk = (Number(S.bidsRefreshOk) || 0) + 1;
      S.bidsRefreshJitterMs = rnd(0, BIDS_REFRESH_JITTER_MS);
      const mb = S.marketBids;
      diagTrace('bids', 'market bids refreshed via Collection page (' + (mb && mb.items && typeof mb.items === 'object' ? Object.keys(mb.items).length : 0) + ' item bids)');
    } else {
      S.bidsRefreshMisses = (Number(S.bidsRefreshMisses) || 0) + 1;
      const wait = BIDS_REFRESH_BACKOFF_MS[Math.min(S.bidsRefreshMisses, BIDS_REFRESH_BACKOFF_MS.length) - 1];
      if (/not reachable/.test(why)) diagSelMiss('bids', why);
      diagTrace('bids', 'market bids refresh missed: ' + why + ' - retry in ' + Math.round(wait / 60000) + ' min');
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
      { const pre = SBOG.preCheck({ cand, sale }); if (!pre.ok) { note(pre.why); await closeMktDialogs(); return false; } }   // DD84: Sell-list -> item-window drift
      const rRate = activeReinvestRate();
      // v15.2.2: the copy given up is priced at the live owned count from the item read; the local stack is not lowered
      // between Collection reads, so back-to-back sales of one print (live: Golden Future 03:08 + 03:09) under-priced the loss.
      const liveHave = Number(mine && mine.have);
      const loss = marginalCopyPts(cand.card, Number.isFinite(liveHave) && liveHave >= 2 ? Math.min(stackN, liveHave) : stackN);
      if (!(expectNet > cand.qs) || !(loss / expectNet <= sboMaxLossPerOrb(rRate))) { note('live payout no longer profitable'); await closeMktDialogs(); return false; }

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
        const g = SBOG.evaluate({ cb, cand, sale, drawer: sboDrawerIdentity(drawer), pageItem: S.pageItem, ptsLost: loss, adaptiveLossCap: Math.max(0.45, rRate - 0.25) });   // DD84: hard min(0.85, adaptive)
        if (!g.ok) { note(g.why); await cancelDialog(cb); return false; }
        if (!S.pageItem || S.pageItem.item !== cand.itemKey || sboItemDrawer(cand) !== drawer) { note('item window changed before confirm'); await cancelDialog(cb); return false; }
        if (!SBOG.stillSame(cb, g)) { note('confirm modal changed before click'); await cancelDialog(cb); return false; }
        const sboTok = GDH().reserve('sbo', { copies: 1 });   // v16 (DD62 S-5)
        if (!(await hpress(sb))) { GDH().rollback(sboTok, 'press failed'); return false; }
        const answered = await waitFor(() => (S.sellNowSeq || 0) > seq, 20000);
        const res = S.lastSellNow;
        if (answered && res && res.ok) {
          const amt = Number(res.amount) || expectNet;
          GDH().commit(sboTok);
          SBOG.notePaid(cand, g, amt);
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
        if (answered && res && res.ok === false) GDH().rollback(sboTok, 'sell refused'); else GDH().commit(sboTok);   // no answer = keep the count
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
  // ===== v16 splice: dd84_sbo_confirm_guard_snippet.js (DD84, wired by DD130) =====
  // ==== GachaGD v16.0.0 drop-in: SBO Confirm-Modal Quote-Drift Guard (Deep Dive 84) ====
  // Live bug (v15.3.1, Dec 23 2026 15:52:39 ET): SBO ARF (Legendary Standard, 2nd copy). Sell-list quote +333o, item-window
  // quote +150o, confirm "Sell now for 153? / You get 150", paid +150o for -177 pts = 1.18 pts/orb lost. v15.3.1 only checked
  // confirm == item window (both 150, so it passed) and capped loss at max(0.45, reinvest - 0.25) ~= 1.4/o.
  //
  // What this module does, immediately before the "Sell now" confirm button is pressed:
  //   1. Parses the payout shown INSIDE the confirm modal (title gross "Sell now for N?" + "You get M"). Anything that is not
  //      exactly one unambiguous integer per field fails closed (modal cancelled, nothing sold).
  //   2. Computes exact post-fee net (min of the site's "You get" and sboNetFromGross(gross)) and exact marginal
  //      lossPpo = ptsLost / modalNetOrbs.
  //   3. Hard-refuses + cancels the modal if (a) lossPpo > min(0.85, adaptiveLossCap), (b) modalNet < quotedNet * 0.85
  //      (>= 15 % Sell-list -> confirm drop, e.g. 333 -> 150), or (c) the item window / item read / modal identity does not
  //      match the intended card, or anything in view is Zorin.
  //   4. Quarantines drifting prints as 'sbo_drift:<itemKey>' (escalating 2 h / 6 h / 24 h) and keeps quoted -> modal drift
  //      counters + a 20-entry ring for Copy Diag (sboDriftDiagLine()).
  //   5. Re-reads the modal right before the click; any change in its text fails closed (TOCTOU).
  // Network budget: zero. No fetch / XHR / GM request / beacon / socket; it only reads DOM the site already rendered and the
  // passive-hook state the caller passes in.
  //
  // Merge (v15.3.2 / v16 executeSboSell, rewrite in place, delete the old checks it supersedes):
  //   const G = createGdV16SboConfirmGuard({ S, isZorin, quarantine, isQuarantined, diagCount, diagTrace, saveDrift: () => lsWrite(...),
  //                                         sboNetFromGross, numOf, flatText, $$, now: () => Date.now() });
  //   - after the item-window read:   const pre = G.preCheck({ cand, sale });            if (!pre.ok) { note(pre.why); return false; }
  //   - replace sboConfirmVerify(cb, sale) and the TOCTOU re-check with:
  //       const g = G.evaluate({ cb, cand, sale, drawer: { name, version, rarity, key } (from sboItemDrawer), pageItem: S.pageItem,
  //                              ptsLost: loss, adaptiveLossCap: sboMaxLossPerOrb(rRate) });
  //       if (!g.ok) { note(g.why); await cancelDialog(cb); return false; }
  //       if (!G.stillSame(cb, g)) { note('confirm modal changed before click'); await cancelDialog(cb); return false; }
  //       await hpress(sb);  ...  on success: G.notePaid(cand, g, amt);
  //   - Copy Diag: add G.sboDriftDiagLine() to the SBO section. Add S.sboDrift to the persisted state (bounded, see SBO_DRIFT_RING).
  function createGdV16SboConfirmGuard(ctx) {
    'use strict';
    const S = ctx.S;
    const HARD_LOSS_CAP = 0.85;            // pts lost per orb received, never exceeded (DQS_DUPE_MAX_LOSS)
    const FALLBACK_LOSS_CAP = 0.45;        // used when the adaptive cap is missing / non-finite (fail toward stricter)
    const DRIFT_MIN_RATIO = 0.85;          // modal net must be >= 85 % of the Sell-list quote
    const FEE_TOL_ABS = 2;                 // site "You get" vs our fee model may differ by <= max(2, 1 % of gross)
    const FEE_TOL_REL = 0.01;
    const DRIFT_QUAR_MS = [2 * 3600000, 6 * 3600000, 24 * 3600000];
    const SBO_DRIFT_RING = 20;
    const ZORIN_KEY = String(ctx.zorinKey);   // DD130 ZOR-1: single source (AUC_NEVER_KEY)
    const ZORIN_RE = /zorin/i;   // no \b: textContent glues siblings ("300Zorin")
    const BULK_RE = /trade[\s\u00a0-]*in|sell duplicates|sell all\b|to buy orders|\bbulk\b/i;
    const INT_RE = /^(?:\d{1,3}(?:,\d{3})+|\d+)$/;
    const nowMs = typeof ctx.now === 'function' ? ctx.now : () => Date.now();
    const flat = (el) => (ctx.flatText ? ctx.flatText(el) : String((el && el.textContent) || '').replace(/\s+/g, ' ').trim());
    const all = (sel, root) => (ctx.$$ ? ctx.$$(sel, root) : Array.from((root && root.querySelectorAll) ? root.querySelectorAll(sel) : []));
    const count = (k, n) => { try { if (ctx.diagCount) ctx.diagCount('sbo', k, n); } catch (_) { /* diag only */ } };
    const trace = (t) => { try { if (ctx.diagTrace) ctx.diagTrace('sbo', t); } catch (_) { /* diag only */ } };
    const netFromGross = (g) => (ctx.sboNetFromGross ? ctx.sboNetFromGross(g)
      : (Math.floor(Number(g) || 0) > 0 ? Math.max(0, Math.floor(g) - Math.max(1, Math.floor(Math.floor(g) * 0.02))) : 0));
    const norm = (s) => String(s === undefined || s === null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase();

    function driftState() {
      const d = S.sboDrift && typeof S.sboDrift === 'object' ? S.sboDrift : (S.sboDrift = {});
      if (!Number.isFinite(d.count)) d.count = 0;
      if (!Number.isFinite(d.refused)) d.refused = 0;
      if (!Number.isFinite(d.postPayDrift)) d.postPayDrift = 0;
      if (!d.byItem || typeof d.byItem !== 'object') d.byItem = {};
      if (!Array.isArray(d.recent)) d.recent = [];
      if (!d.reasons || typeof d.reasons !== 'object') d.reasons = {};
      return d;
    }

    // Strict integer token: "153", "1,234". Rejects "4.7k", "1,234.5", "-150", "15%", "1,23", "", "1 234".
    function strictInt(tok) {
      const t = String(tok || '').trim();
      if (!INT_RE.test(t)) return NaN;
      const n = Number(t.replace(/,/g, ''));
      return Number.isSafeInteger(n) && n > 0 ? n : NaN;
    }

    // Pull exactly one integer that follows 'lead' inside 's'. Any second orb-count number, decimal, suffix or sign = ambiguous.
    function oneIntAfter(s, leadRe) {
      const m = leadRe.exec(s);
      if (!m) return { n: NaN, why: 'missing' };
      const rest = s.slice(m.index + m[0].length);
      // Percent tokens (fee notes such as "(2% fee)") are not payouts; strip them before counting numbers.
      const cleaned = rest.replace(/\(\s*[^()]*%[^()]*\)/g, ' ').replace(/\b\d+(?:\.\d+)?\s*%/g, ' ');
      const re = /[-+]?\d[\d.,]*/g;
      const toks = [];
      let mm;
      while ((mm = re.exec(cleaned)) !== null) toks.push({ raw: mm[0], after: cleaned.slice(mm.index + mm[0].length, mm.index + mm[0].length + 3) });
      if (toks.length !== 1) return { n: NaN, why: toks.length ? 'more than one number' : 'no number' };
      const raw = toks[0].raw;
      if (/^[-+]/.test(raw) || /^\s?[kKmMbB](?![a-zA-Z])/.test(toks[0].after)) return { n: NaN, why: 'signed / suffixed number "' + raw + toks[0].after.trim() + '"' };
      const n = strictInt(raw.replace(/[.,]$/, ''));
      if (!Number.isFinite(n)) return { n: NaN, why: 'not a whole orb count "' + raw + '"' };
      return { n, why: '' };
    }

    // Reads the live confirm (<p>Sell now for N?</p><p>You get M</p> + exactly Cancel / Sell now). Never throws.
    function readModal(cb) {
      let text = '';
      const bad = (why) => ({ ok: false, why: 'confirm unparseable: ' + why, text, keys: [], names: [] });
      try {
        if (!cb) return bad('no modal');
        text = flat(cb);
        if (!text) return bad('empty modal text');
        const aria = norm(cb.getAttribute ? cb.getAttribute('aria-label') : '');
        if (BULK_RE.test(text) || BULK_RE.test(aria)) return { ok: false, why: 'confirm is a bulk / Trade-in dialog', fatal: true, text, keys: [], names: [] };
        const btns = all('button', cb);
        const labels = btns.map((b) => flat(b));
        if (labels.length !== 2 || !labels.includes('Cancel') || labels.filter((l) => /^Sell now$/i.test(l)).length !== 1) return bad('buttons are not exactly Cancel / Sell now');
        const titles = (text.match(/Sell now for/gi) || []).length;
        const gets = (text.match(/You get/gi) || []).length;
        if (titles !== 1) return bad(titles + ' "Sell now for" titles');
        if (gets !== 1) return bad(gets + ' "You get" lines');
        if (/at least|up to|or more|approx|~|\u2248|estimated/i.test(text)) return bad('payout is not exact');
        const tEnd = text.search(/You get/i);
        const tStart = text.search(/Sell now for/i);
        if (!(tStart >= 0 && tEnd > tStart)) return bad('title / payout order');
        const titlePart = text.slice(tStart, tEnd);
        if (!/\?\s*$/.test(titlePart)) return bad('title is not "Sell now for N?"');
        const gross = oneIntAfter(titlePart.replace(/\?\s*$/, ''), /Sell now for/i);
        if (!Number.isFinite(gross.n)) return bad('title gross ' + gross.why);
        let getPart = text.slice(tEnd);
        for (const l of labels) getPart = getPart.split(l).join(' ');
        const net = oneIntAfter(getPart, /You get/i);
        if (!Number.isFinite(net.n)) return bad('payout ' + net.why);
        if (net.n > gross.n) return bad('payout above gross');
        // Identity tokens the modal itself may carry (live modal carries none; v16 site changes may add some).
        const keys = all('[data-key]', cb).map((e) => String(e.getAttribute('data-key') || ''));
        const names = all('h2, h3, b, strong, [data-card-name]', cb).map((e) => flat(e)).filter((s) => s && !/^Sell now|^You get|^Cancel$/i.test(s));
        return { ok: true, text, gross: gross.n, shownNet: net.n, keys, names, labels };
      } catch (e) {
        return bad('read threw ' + String(e && e.message || e).slice(0, 60));
      }
    }

    function zorinIn(x) {
      try {
        if (!x) return false;
        if (ctx.isZorin && ctx.isZorin(x)) return true;
        if (typeof x === 'string') return x.split('|').includes(ZORIN_KEY) || ZORIN_RE.test(x);
        return false;
      } catch (_) { return true; }
    }

    // (c) identity: intended card vs open item window vs item read vs modal tokens. Any Zorin anywhere refuses.
    function identityWhy(cand, drawer, pageItem, modal) {
      const card = cand && cand.card;
      if (!card) return 'identity: no intended card';
      if (zorinIn(card) || zorinIn(cand.itemKey) || zorinIn(cand.siteCard)) return 'identity: Zorin (hard lock)';
      if (drawer && (zorinIn(String(drawer.name || '')) || zorinIn(String(drawer.key || '')))) return 'identity: item window shows Zorin (hard lock)';
      if (pageItem && zorinIn(String(pageItem.item || ''))) return 'identity: item read is Zorin (hard lock)';
      if (modal && (ZORIN_RE.test(modal.text) || modal.text.indexOf(ZORIN_KEY) >= 0 || modal.keys.includes(ZORIN_KEY))) return 'identity: confirm mentions Zorin (hard lock)';
      if (!drawer) return 'identity: item window not isolated';
      if (norm(drawer.name) !== norm(card.name)) return 'identity: item window name "' + drawer.name + '" != "' + card.name + '"';
      const wantRaw = cand.versionLabel !== undefined ? cand.versionLabel : (ctx.verLabelOf ? ctx.verLabelOf(card.modifiers) : '');
      const wantVer = norm(wantRaw);
      if (!wantVer) return 'identity: intended version unknown';
      if (norm(drawer.version) !== wantVer) return 'identity: version "' + drawer.version + '" != "' + wantVer + '"';
      if (drawer.rarity && card.rarity && norm(drawer.rarity) !== norm(card.rarity)) return 'identity: rarity ' + drawer.rarity + ' != ' + card.rarity;
      if (!card.rarity) return 'identity: intended rarity unknown';
      if (drawer.key && card.key && String(drawer.key) !== String(card.key)) return 'identity: item window key differs';
      if (!pageItem || String(pageItem.item) !== String(cand.itemKey)) return 'identity: item read is another item';
      if (modal) {
        if (modal.keys.some((k) => k && String(k) !== String(card.key))) return 'identity: confirm names another card key';
        if (modal.names.some((n) => norm(n) !== norm(card.name))) return 'identity: confirm names another card';
      }
      return '';
    }

    function lossCapOf(adaptive) {
      const a = Number(adaptive);
      return Math.min(HARD_LOSS_CAP, Number.isFinite(a) && a > 0 ? a : FALLBACK_LOSS_CAP);
    }

    function noteDrift(cand, quoted, shown, stage, why) {
      const d = driftState();
      const key = String(cand && cand.itemKey || '?');
      d.count++;
      const e = d.byItem[key] || (d.byItem[key] = { n: 0, name: String(cand && cand.card && cand.card.name || '?') });
      e.n++; e.lastQuoted = quoted; e.lastModal = shown; e.at = nowMs(); e.stage = stage;
      d.recent.push({ at: nowMs(), item: key, name: e.name, quoted, modal: shown, stage, why: String(why || '').slice(0, 80) });
      while (d.recent.length > SBO_DRIFT_RING) d.recent.shift();
      const keys = Object.keys(d.byItem);
      if (keys.length > 200) { keys.sort((a, b) => (d.byItem[a].at || 0) - (d.byItem[b].at || 0)); for (const k of keys.slice(0, keys.length - 200)) delete d.byItem[k]; }
      const ms = DRIFT_QUAR_MS[Math.min(DRIFT_QUAR_MS.length - 1, e.n - 1)];
      try { if (ctx.quarantine) ctx.quarantine('sbo_drift:' + key, ms); } catch (_) { /* state only */ }
      count('quoteDrift');
      count('quoteDrift:' + stage);
      trace(e.name + ': Sell-list quote +' + quoted + 'o -> ' + stage + ' +' + shown + 'o (' + Math.round((1 - shown / Math.max(1, quoted)) * 100) + '% drop) - refused, sbo_drift quarantine ' + Math.round(ms / 3600000) + 'h');
      try { if (ctx.saveDrift) ctx.saveDrift(); } catch (_) { /* state only */ }
    }

    function refuse(cand, why, kind, extra) {
      const d = driftState();
      d.refused++;
      d.reasons[kind] = (d.reasons[kind] || 0) + 1;
      count('confirmGuard:' + kind);
      if (kind !== 'drift') trace('confirm guard refused ' + String(cand && cand.card && cand.card.name || '?') + ': ' + why);
      return Object.assign({ ok: false, why, kind }, extra || {});
    }

    function isDriftQuarantined(cand) {
      try { return !!(ctx.isQuarantined && ctx.isQuarantined('sbo_drift:' + String(cand && cand.itemKey || '?'))); } catch (_) { return true; }
    }

    // Early bail at the item window (before "Sell now" is pressed): same (b) rule, list quote vs item-window net.
    function preCheck(input) {
      const cand = input && input.cand;
      if (!cand || !cand.card) return refuse(cand, 'no candidate', 'input');
      if (isDriftQuarantined(cand)) return refuse(cand, 'print in sbo_drift quarantine', 'quarantined');
      const quoted = Math.round(Number(cand.netBid));
      const win = Number(input.sale && input.sale.net);
      if (!(quoted > 0)) return refuse(cand, 'no Sell-list quote to compare', 'input');
      if (!(win > 0)) return refuse(cand, 'no item-window quote', 'input');
      if (win < quoted * DRIFT_MIN_RATIO) { noteDrift(cand, quoted, win, 'item-window', 'pre'); return refuse(cand, 'quote drift: Sell list +' + quoted + 'o, item window +' + win + 'o', 'drift'); }
      return { ok: true };
    }

    // Full pre-click decision. input: { cb | modal, cand, sale, drawer, pageItem, ptsLost, adaptiveLossCap }
    function evaluate(input) {
      const cand = input && input.cand;
      const modal = input && input.modal ? input.modal : readModal(input && input.cb);
      if (!cand || !cand.card) return refuse(cand, 'no candidate', 'input');
      // Zorin wins over every other reason, even when the modal itself is unreadable.
      let rawKeys = [];
      try { rawKeys = input && input.cb ? all('[data-key]', input.cb).map((e) => String(e.getAttribute('data-key') || '')) : []; } catch (_) { rawKeys = []; }
      const zWhy = identityWhy(cand, input.drawer || null, input.pageItem || null, { text: String(modal.text || ''), keys: (modal.keys || []).concat(rawKeys), names: [] });
      if (/Zorin/.test(zWhy)) return refuse(cand, zWhy, 'zorin', { modal });
      if (!modal.ok) {
        if (modal.fatal) return refuse(cand, modal.why, 'bulk');
        return refuse(cand, modal.why, 'unparseable');
      }
      const idWhy = identityWhy(cand, input.drawer || null, input.pageItem || null, modal);
      if (idWhy) return refuse(cand, idWhy, /Zorin/.test(idWhy) ? 'zorin' : 'identity', { modal });
      if (isDriftQuarantined(cand)) return refuse(cand, 'print in sbo_drift quarantine', 'quarantined', { modal });
      const sale = input.sale || {};
      if (!(Number(sale.price) > 0) || modal.gross !== Number(sale.price)) return refuse(cand, 'confirm gross ' + modal.gross + ' != item-window price ' + sale.price, 'window', { modal });
      if (!(Number(sale.net) > 0) || modal.shownNet !== Number(sale.net)) return refuse(cand, 'confirm payout ' + modal.shownNet + ' != item-window net ' + sale.net, 'window', { modal });
      const modelNet = netFromGross(modal.gross);
      if (Math.abs(modelNet - modal.shownNet) > Math.max(FEE_TOL_ABS, Math.ceil(modal.gross * FEE_TOL_REL))) return refuse(cand, 'confirm payout ' + modal.shownNet + ' does not match gross ' + modal.gross + ' after fee (' + modelNet + ')', 'fee', { modal });
      const modalNet = Math.min(modal.shownNet, modelNet);
      const ptsLost = Number(input.ptsLost);
      if (!(Number.isFinite(ptsLost) && ptsLost >= 0)) return refuse(cand, 'points lost unknown', 'input', { modal });
      const lossPpo = ptsLost / modalNet;
      const cap = lossCapOf(input.adaptiveLossCap);
      const quoted = Math.round(Number(cand.netBid));
      if (!(quoted > 0)) return refuse(cand, 'no Sell-list quote to compare', 'input', { modal });
      const drifted = modalNet < quoted * DRIFT_MIN_RATIO;
      const overLoss = !(lossPpo <= cap);
      if (drifted) noteDrift(cand, quoted, modalNet, 'confirm', overLoss ? 'drift+loss' : 'drift');
      if (drifted || overLoss) {
        const why = (drifted ? 'quote drift: Sell list +' + quoted + 'o, confirm +' + modalNet + 'o' : '') + (drifted && overLoss ? '; ' : '') +
          (overLoss ? 'loss ' + lossPpo.toFixed(3) + ' pts/o > cap ' + cap.toFixed(2) : '');
        return refuse(cand, why, drifted ? 'drift' : 'loss', { modal, modalNet, lossPpo, cap, quoted, drifted, overLoss });
      }
      count('confirmGuard:ok');
      return { ok: true, why: 'single-card Sell now confirm, +' + modalNet + 'o at ' + lossPpo.toFixed(3) + ' pts/o', kind: 'ok', modal, modalNet, lossPpo, cap, quoted };
    }

    // TOCTOU: the modal must read exactly the same right before the click.
    function stillSame(cb, g) {
      if (!g || !g.ok || !g.modal) return false;
      const again = readModal(cb);
      return !!(again.ok && again.text === g.modal.text && again.gross === g.modal.gross && again.shownNet === g.modal.shownNet);
    }

    // After the site answers: a payout below the confirmed net is recorded as post-confirm drift and quarantines the print.
    function notePaid(cand, g, amt) {
      const paid = Number(amt);
      if (!g || !(paid > 0) || !(g.modalNet > 0)) return;
      if (paid < g.modalNet - Math.max(FEE_TOL_ABS, Math.ceil(g.modalNet * FEE_TOL_REL))) {
        driftState().postPayDrift++;
        noteDrift(cand, g.modalNet, paid, 'paid', 'post-confirm');
      }
    }

    function sboDriftDiagLine() {
      const d = driftState();
      const last = d.recent.slice(-3).map((r) => r.name + ' ' + r.quoted + '->' + r.modal + '@' + r.stage).join(', ');
      const rs = Object.keys(d.reasons).sort().map((k) => k + ' ' + d.reasons[k]).join(', ');
      return '[SBO confirm guard] drift ' + d.count + ' (prints ' + Object.keys(d.byItem).length + ', post-pay ' + d.postPayDrift + ') | refused ' + d.refused + (rs ? ' (' + rs + ')' : '') + (last ? ' | last ' + last : '');
    }

    return { readModal, evaluate, preCheck, stillSame, notePaid, sboDriftDiagLine, identityWhy, lossCapOf, strictInt,
      HARD_LOSS_CAP, DRIFT_MIN_RATIO };
  }


  if (!S.sboDrift && S.obs && S.obs.sboGuard && typeof S.obs.sboGuard === 'object') S.sboDrift = S.obs.sboGuard;
  const SBOG = createGdV16SboConfirmGuard({ S, zorinKey: AUC_NEVER_KEY, isZorin, quarantine, isQuarantined, diagCount, diagTrace, sboNetFromGross, flatText, $$, verLabelOf, now: () => Date.now(),
    saveDrift: () => { const d = S.sboDrift || {}; const by = {}; for (const k of Object.keys(d.byItem || {}).slice(-40)) by[k] = d.byItem[k]; S.obs.sboGuard = Object.assign({}, d, { byItem: by }); saveObs(); } });
  // DD84: identity fields of the open item window (h2 name + version line + data-rarity), read from the drawer sboItemDrawer matched.
  function sboDrawerIdentity(drawer) {
    const h = drawer ? $$('h2', drawer)[0] : null;
    const line = h && h.nextElementSibling ? txt(h.nextElementSibling) : '';
    const rEl = h && h.parentElement ? h.parentElement.querySelector('[data-rarity]') : null;
    return { name: h ? txt(h).trim() : '', version: line.split('\u00b7')[0].trim(), rarity: rEl ? rEl.getAttribute('data-rarity') : '', key: null };
  }
  // ===== end dd84 =====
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
    const n = quarStrike(sk, now);                             // {n, at} strike record (never an active quarantine; 7-day TTL, newest 100 kept)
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
      const hD = byText(sh, 'button[aria-pressed]', new RegExp('^' + AUC_DURATION_LABEL + '$'));   // DD99: 24h, fail closed (no 6h / 72h fallback)
      if (!hD) { note('no ' + AUC_DURATION_LABEL + ' option'); return false; }
      if (!pressed(hD)) { await hpress(hD); await pace(500, 900); }
      await pace(600, 1100);
      const t = flatText(sh);
      const listFee = numOf((/paid now\s*([\d,]+)/i.exec(t) || [])[1]);
      const atLeast = numOf((/You get at least\s*([\d,]+)/i.exec(t) || [])[1]);
      if (!(listFee >= 0) || !(atLeast > 0)) { note('site quote unreadable'); return false; }
      const siteNet = atLeast - listFee;
      const qs = quickSellOrbs(cand.card, S.sellCfg);
      const loss = marginalCopyPts(cand.card, stackN);
      if (!(siteNet >= Math.max(qs * 1.2, 1)) || !(loss / siteNet <= Math.min(AUC_LOSS_GATE_MAX, recycleLossCap(Date.now())))) { note('not a points gain at the site quote'); return false; }
      if (numOf(sIn.value) !== start || !pressed(hD)) { note('form changed'); return false; }
      const go = byText(sh, 'button', /^Start auction$/);
      if (!go || go.disabled) { note('Start auction unavailable'); return false; }
      if (aucDayListFull()) { note('4/day cap reached'); return false; }
      await hpress(go);
      const cb = await waitFor(() => $$('[role="alertdialog"]').find((y) => byText(y, 'button', /^Start auction$/)), 6000);
      if (!cb) { note('no confirm box'); return false; }
      const ct = flatText(cb), cfee = numOf((/Listing fee\s*([\d,]+)/i.exec(ct) || [])[1]);
      if (!ct.startsWith('Start auction for ' + cand.card.name + '?') || cfee !== listFee) { note('confirm says "' + ct.slice(0, 70) + '"'); await cancelDialog(cb); return false; }
      if (aucDayListFull()) { note('4/day cap reached before confirm'); await cancelDialog(cb); return false; }
      if (!aucInListWindow(Date.now()) || nearEtMidnight(Date.now())) { note('listing window closed mid-flow'); await cancelDialog(cb); return false; }   // DD99 + DD119 F5
      S.day.aucListed = (S.day.aucListed || 0) + 1;   // DD83: the +1 counter lives in the executor (AUC-1), BEFORE the press
      const aucTok = GDH().reserve('auc');   // v16 (DD62 S-2): ledger + localStorage BEFORE the confirm press
      S.aucListArm = { until: Date.now() + 20000, key: String(cand.card.key), uid, tok: aucTok };
      try {
        if (!(await hpress(byText(cb, 'button', /^Start auction$/)))) { GDH().rollback(aucTok, 'confirm not pressed'); whyFail = 'confirm not pressed'; return false; }
        await pace(1000, 1800);
        if (aucTok.state === 'rolledback') { whyFail = 'listing refused (' + aucTok.why + ')'; return false; }
        GDH().commit(aucTok);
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
    // v16.0.2: this skip used to hold while ANY cached auction ended in 2-10 min and the list was < 30 min old. Other Auctions reads
    // (sort high) keep S.auctionsAt fresh, and 100+ cached lots almost always include one ending in 2-10 min, so scheduled scans stalled
    // (v16.0.0: 1 scan 23:08-00:06; v16.0.1: next scan due from 00:34, still 1 scan at 00:37). Only a fresh Ending-soon scan skips.
    const scanFresh = (Number(sc.at) || 0) > 0 && now - sc.at <= 5 * 60000;
    if (scanFresh && !stale && (S.liveAuctions || []).some((a) => a && !a.mine && aucIsOpen(a, now) && aucEndsAt(a) - now >= 120000 && aucEndsAt(a) - now <= 600000)) return '';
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
  

  // ── v15.2.0 Daily claims (free only) ──
  // Live site (bundle live1219): the header wallet box shows a "Claim · N" button (aria-label "Claim N orbs") while today's
  // free Daily Orbs are unclaimed (UTC day); it POSTs /api/daily-orbs. Home's pack carousel has the free "Daily" pack
  // (/api/packs: id daily, price 0, daily:true); its open button reads exactly "Open · Free" (paid packs read "Open · 75").
  const nextUtcMidnight = (now) => { const d = new Date(now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); };
  function dailyClaimBtn() {
    return $$('button').find((b) => !b.closest('#' + HUD_ID) && !b.closest('[role="dialog"], [role="alertdialog"]') && shown(b) && !b.disabled
      && dailyClaimLabelOk(txt(b).replace(/\s+/g, ' ').trim(), b.getAttribute('aria-label'))) || null;
  }
  // v16 (DD100 B4): the amount may render compact (3K) or with an orb glyph; the aria-label 'Claim N orbs' alone is enough. Never a
  // label that names another action (sell / trade / buy / accept / open / pack / auction / bid / offer / cancel / order).
  function dailyClaimLabelOk(t, aria) {
    if (/\b(trade|sell|buy|accept|open|pack|auction|bid|offer|cancel|order|reward|quest|referral|friend)\b/i.test(t + ' ' + (aria || ''))) return false;
    const ariaOk = !!aria && /^Claim\s+[\d.,]+\s*[KkMm]?\s+orbs?$/i.test(aria);
    const textOk = /^Claim\s*\u00b7?\s*[^A-Za-z0-9\s]*\s*[\d.,]*\d\s*[KkMm]?(?:\s*orbs?)?\s*[^A-Za-z0-9\s]*$/i.test(t);
    return aria ? ariaOk && /^Claim\b/i.test(t) : textOk;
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
  function dailyPackListFresh(now) { return S.packsAt > 0 && (now - S.packsAt) < DAILY_PACKS_FRESH_MS && S.packsAt >= nextUtcMidnight(now) - 86400000 && Array.isArray(S.packs) && S.packs.length > 0; }   // DD135 D3: a pre-reset list is never 'fresh' after the reset
  // The signed-in /api/packs answer leaves the Daily pack out once it was opened this UTC day (live v15.2.0: 6 packs, no
  // "daily", "Daily pack not in the pack list" every 15-120 min). That is not a failure: look again later, never navigate for it.
  
  function dailyPackOpenedToday(now) { return S.daily.packOpenedAt > 0 && utcDayKey(S.daily.packOpenedAt) === utcDayKey(now); }
  
  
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
        dd.packStale = (Number(dd.packStale) || 0) + 1;   // DD100 B3: a stale list is not a pack failure (bounded: the 6th in a UTC day counts)
        if (dd.packStale > 5) return fail('pack list not read on Home');
        dd.packNextAt = Date.now() + 10 * 60000; dd.lastWhy = 'Daily pack: pack list not read on Home - recheck ' + diagTs(dd.packNextAt) + ' ET (not a failure)';
        diagSkip('daily', 'pack list not read on Home'); dailySave(); return false;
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
      dailySave();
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
      if (S.openOrders.length < effectiveMaxOpen(now)) {
        const ranked = rankBuyOpportunities(now).filter((x) => x.affordable);
        if (ranked.length) {
          // v16.1.1: a stale Tier-1 book (leg-icon, em-leg-fa, em-leg-holo, ...) is refreshed before a Tier-2 placement.
          if (!ranked[0].bucket || ranked[0].bucket.tier !== 1) {
            const t1 = nextBucketToProbe(now);
            if (t1 && t1.tier === 1) return await executeBookProbe(t1);
          }
          return await executePlaceOrder(ranked[0]);
        }
      }
      const dl = dailyDecision(now);
      if (dl) return dl.action === 'daily_orbs' ? await executeDailyOrbs() : await executeDailyPack();
      const dr = await executeSurplusDrain(now);
      if (dr !== null) return dr;
    }
    const pb = nextBucketToProbe(Date.now());
    if (pb) return await executeBookProbe(pb);
    // v16.0.2: cap guard returns before the scheduler's auction scan, so scans stalled while it was active (v16.0.0 23:08-00:06: 1 scan).
    { const sc = auctionScanDue(Date.now()); if (sc) return await executeAuctionScan(); }
    return false;
  }

  // Open buy order on the same card key (and, when combo is given, the same version combo). Key-based only: two levels can share
  // a name (live: 'Mayhem'), so names are never used to match.
  function openOrderOnKey(key, combo) {
    const k = String(key);
    return S.openOrders.some((o) => {
      if (!o || typeof o.item !== 'string') return false;
      const p = o.item.split('|');
      return p[1] === k && (combo === undefined || p[2] === combo);
    });
  }
  const isLegIconPlain = (c) => !!c && c.rarity === 'legendary' && modComboStr(c.mods ?? c.modifiers ?? []) === 'icon';
  // '' when an Exchange listing may be drained, else why not. Unowned Legendary Icons belong to the 2,356o order lane (1.72/o):
  // only a 'dead' print (order-lane lam <= 0.8/day from the fresh /market/bids map, by its own item key) with no open order on that
  // card key is drained. No fresh seller-flow data = not drained.
  // Seller-flow data for one print, only when it is really present (soldInfoOf returns 0 sales for a print missing from a fresh
  // /market/bids map, which would make an unranked print look 'dead'; DD12: unranked prints such as Cobwebs stay out until ranked).
  function iconLaneInfoOf(item, now) {
    const mb = S.marketBids;
    if (mb && mb.sold && typeof mb.sold === 'object' && now - (Number(S.bidsAt) || 0) <= SOLD_DATA_MAX_AGE_MS && mb.sold[item] && typeof mb.sold[item] === 'object') return soldInfoOf(item, now);
    const q = S.recentItemQuotes && S.recentItemQuotes.get(item);
    if (q && now - (Number(q.at) || 0) <= SOLD_DATA_MAX_AGE_MS) return { sold: Number(q.sold) || 0, sales: Number(q.sales) || 0 };
    return null;
  }
  function iconDrainBlockWhy(c, now) {
    if (!isLegIconPlain(c)) return '';
    const card = { key: c.key, rarity: c.rarity, modifiers: c.mods ?? c.modifiers };
    const owned = (S.holdingsByPrint.get(printGroupKey(card))?.n) || 0;
    if (openOrderOnKey(c.key)) return 'Icon key ' + c.key + ' has an open buy order';
    if (owned > 0) return '';
    const info = iconLaneInfoOf(String(c.item || plainItemKey(card)), now);
    if (!info) return 'Icon key ' + c.key + ': no fresh order-lane data (unranked)';
    const lam = (Number(info.sales) || 0) / DRAIN_ICON_LAM_WINDOW_D;
    if (lam > DRAIN_ICON_DEAD_LAM) return 'hot Icon key ' + c.key + ' (lam ' + lam.toFixed(2) + '/day > ' + DRAIN_ICON_DEAD_LAM + ')';
    return '';
  }
  // Placement cap for generic streams: em-leg-holo runs 2 streams (v16.1, Pass 7), every other stream 1; the Icon lane is never
  // expanded here. An already-open extra order is kept as an over-cap stream (planner: max(cap, open)).
  function streamCapOf(bucket) { return bucket && bucket.id === 'em-leg-holo' ? HOLO_STREAM_CAP : 1; }
  // Exchange Buy now listings, best pts/orb first (dead Icons, then new prints, then cheaper on ties). Paid packs stay OFF;
  // every read is the page's own request.
  function drainExchangeCandidates(now) {
    const out = [];
    const st = drainState();
    const b = v16DrainBudgetsCore(st);
    const hiMax = Math.max(b.hi, Number(b.hiq) || 0);
    S.v164DrainWait = null;
    if (!(Math.max(hiMax, b.lo) > 0)) return out;
    const floor = v16DrainFloorAt(st.regen);
    const wait15 = Math.round((Math.max(0, Math.min(2000, Number(S.wallet.perHour) || 0)) * V164_DRAIN_WAIT_MS) / 3600000);
    let arb = null, wait = null;
    for (const l of S.mkt.list.values()) {
      if (!l || now - l.at > MKT_LIST_MAX_AGE || !(l.from > 0)) continue;
      // v16.1: a listing above the hi budget is only an arbitrage want (DQS may sell duplicates for it); never bought from here.
      // v16.4.0: also kept when it is within the D2 budget (>= 1.15/o) or a D3 wait (budget + 15 min regen).
      if (l.from > hiMax && l.from > Math.max(V161_ARB_MAX_PRICE, hiMax + wait15)) continue;
      if (isQuarantined('drain:' + l.item, now)) continue;
      if (!drainViewOf(l)) continue;   // the buy reopens the listing's own Browse view (page 1, unsearched) only
      const card = { key: l.key, rarity: l.rarity, modifiers: l.mods };
      if (isZorin(card) || isZorin(l)) continue;
      if (burnsGenericPool(card)) { diagSkip('drain', 'pool-burn guard (zero-copy generic level)'); continue; }
      if (openOrderOnKey(l.key, modComboStr(l.mods || []))) continue;   // our own order lane already wants this print
      const owned = (S.holdingsByPrint.get(printGroupKey(card))?.n) || 0;
      const gain = marginalCopyPts(card, owned + 1);
      const ppo = gain / l.from;
      if (!(ppo >= floor - 1e-9) || !(ppo >= OVF_HARD_MIN_PPO)) continue;
      if (ppo < DRAIN_HI_PPO && l.from > DRAIN_LOW_MAX_PRICE) continue;
      const bud = v16DrainBudgetForCore(b, ppo);
      if (l.from > bud) {
        // v16.4.0 (D3): a >= 1.15/o listing within its budget + 15 min of regen defers sub-1.00/o filler (below regen 4,950).
        if (ppo >= V164_DRAIN_Q_PPO && l.from <= bud + wait15 && !iconDrainBlockWhy(l, now) && (!wait || ppo > wait.ppo)) wait = { item: l.item, name: l.name, price: l.from, ppo, budget: bud, at: now, deferred: 0 };
        if (l.from > b.hi && l.from <= V161_ARB_MAX_PRICE && ppo >= V161_ARB_MIN_PPO && !iconDrainBlockWhy(l, now) && (!arb || ppo > arb.ppo)) arb = { item: l.item, price: l.from, ppo, need: st.held + Math.max(DRAIN_KEEP_MIN, st.largest > 0 ? st.largest + V161_FILL_PAD : 0) + l.from, at: now };
        continue;
      }
      const iw = iconDrainBlockWhy(l, now);
      if (iw) { diagSkip('drain', iw.replace(/ \d+/g, ' #')); continue; }
      out.push(Object.assign({}, l, { gain, ppo, isNew: owned === 0, deadIcon: isLegIconPlain(l) && owned === 0 }));
    }
    out.sort((x, y) => (y.ppo - x.ppo) || ((y.deadIcon ? 1 : 0) - (x.deadIcon ? 1 : 0)) || ((y.isNew ? 1 : 0) - (x.isNew ? 1 : 0)) || (x.from - y.from));
    // v16.1 arbitrage want: the best >= 0.88/o listing above the budget, only while no in-budget buy is at least as good.
    S.v161Arb = arb && !(out.length && out[0].ppo >= arb.ppo) ? arb : null;
    if (wait && !(out.length && out[0].ppo >= wait.ppo)) {
      S.v164DrainWait = wait;
      if ((Number(st.regen) || 0) < V164_DRAIN_FILLER_REGEN) {
        const kept = out.filter((c) => c.ppo >= V164_DRAIN_FILLER_PPO);
        wait.deferred = out.length - kept.length;
        return kept;
      }
    }
    return out;
  }
  // Browse views the drain reads (Exchange only; the Auctions Buy-now view left the rotation, the sniper keeps its own scan):
  // Legendary / Icon / Extreme sorted Cheapest first, then each buy bucket's rarity + version on Any set.
  function drainViews() {
    const seen = new Set([DRAIN_ICON_VIEW.rarity + '|' + DRAIN_ICON_VIEW.verLbl + '|' + DRAIN_ICON_VIEW.setLbl]), out = [Object.assign({}, DRAIN_ICON_VIEW)];
    for (const b of BUY_BUCKETS) {
      const lbl = BROWSE_VER_LABEL[b.combo];
      if (lbl === undefined) continue;
      const k = b.rarity + '|' + lbl + '|Any';
      if (!seen.has(k)) { seen.add(k); out.push({ rarity: b.rarity, verLbl: lbl, setLbl: 'Any', sort: DRAIN_ICON_VIEW.sort }); }   // v16.1: cheapest first on every view
    }
    return out;
  }
  // Browse Sort helper: select the site's own option (never a click on a listing); true when the select shows it.
  async function setBrowseSort(value) {
    const sortSel = $$('select[aria-label="Sort"]').find((s) => !s.closest('#' + HUD_ID) && !s.closest('[role="dialog"]') && shown(s));
    if (!sortSel || ![...sortSel.options].some((o) => o.value === value)) return false;
    if (sortSel.value !== value) { setSelectValue(sortSel, value); await pace(700, 1200); }
    return sortSel.value === value;
  }
  const setBrowseSortLow = () => setBrowseSort(BROWSE_SORT_LOW);
  // Returns null when there is nothing to do (cap guard then refreshes a stale book), else the executor result.
  async function executeSurplusDrain(now) {
    if (!drainActive(now)) { S.drain.lastWhy = !capGuardActive(now) ? 'cap guard off' : 'no drain budget (wallet at the open-order / regen reserve ' + drainReserve() + 'o)'; return null; }
    const best = drainExchangeCandidates(now)[0];
    // v16.4.0 (D1): at regen >= DRAIN_UNPIN_REGEN with the best in-budget buy under 1.00/o and the Icon view not scanned for 10 min, this
    // tick scans the Icon view (one scan, same navigation as a buy) and buys nothing; the next tick buys the best listing it then has.
    const iconFirst = !!best && (Number(S.wallet.regen) || 0) >= DRAIN_UNPIN_REGEN && best.ppo < V164_DRAIN_ICON_FIRST_PPO && now - (Number(S.drain.iconViewAt) || 0) >= V164_DRAIN_ICON_VIEW_MS;
    if (best && !iconFirst) return await executeDrainBuy(best);
    if (!iconFirst && now < (S.drain.nextScanAt || 0)) { S.drain.lastWhy = 'no Exchange listing >= ' + drainFloorPts().toFixed(2) + '/o within budget ' + drainBudget() + 'o' + (S.v164DrainWait && S.v164DrainWait.deferred ? ' (' + S.v164DrainWait.deferred + ' sub-1.00/o deferred for ' + S.v164DrainWait.name + ' @ ' + S.v164DrainWait.price + 'o ' + S.v164DrainWait.ppo.toFixed(2) + '/o)' : ''); return null; }
    S.drain.nextScanAt = now + rnd(4, 7) * 60000;
    const views = drainViews();
    const v = S.drain.view = iconFirst ? 0 : (Math.max(0, Math.floor(Number(S.drain.view) || 0)) + 1) % views.length;
    if (v === 0) S.drain.iconViewAt = now;   // views[0] is DRAIN_ICON_VIEW
    if (iconFirst) { S.drain.iconFirstN = (Number(S.drain.iconFirstN) || 0) + 1; diagTrace('drain', 'Icon view first at regen ' + Math.round(Number(S.wallet.regen) || 0) + ': best in budget ' + best.name + ' @ ' + best.from + 'o ' + best.ppo.toFixed(2) + '/o < ' + V164_DRAIN_ICON_FIRST_PPO.toFixed(2) + ' - nothing bought this tick'); }
    const view = views[v];
    try {
      if (!(await goMarket(null))) return false;
      const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
      if (!ex) { diagSelMiss('drain', 'Exchange tab button missing'); return false; }
      if (!pressed(ex)) { await hpress(ex); await pace(600, 1100); }
      const browse = byText(document, 'button[aria-pressed]', /^Browse$/);
      if (browse && !pressed(browse)) { await hpress(browse); await pace(600, 1100); }
      await closeItemDrawer();
      if (!onExchangeBrowse()) return false;
      const t0 = S.mkt.at;
      if (!(await mktSetFilters(view.rarity, view.verLbl, view.setLbl))) { diagSelMiss('drain', 'Browse filter ' + view.rarity + ' / ' + view.verLbl + ' / ' + view.setLbl + ' unavailable'); return false; }
      if (view.sort && !(await setBrowseSort(view.sort))) diagSelMiss('drain', 'Browse Sort option ' + view.sort + ' unavailable');
      await waitFor(() => S.mkt.at > t0, 5000);
      S.drain.lastWhy = (iconFirst ? 'Icon view first (best in budget ' + best.ppo.toFixed(2) + '/o < ' + V164_DRAIN_ICON_FIRST_PPO.toFixed(2) + '): ' : '') + 'scanned Exchange ' + RAR_LABEL[view.rarity] + ' / ' + view.verLbl + ' / ' + view.setLbl + (view.sort ? ' (' + view.sort + ')' : '') + ' (' + S.mkt.n + ' listings)';
      return true;
    } catch (e) { diagError('drain-scan', e); return false; }
  }
  function v16DrainDiagLine() {
    const st = drainState(), b = v16DrainBudgetsCore(st);
    const w = S.v164DrainWait;
    return '[v16 drain] floor ' + v16DrainFloorAt(st.regen).toFixed(2) + '/o @ regen ' + Math.round(st.regen) + ' | hi budget ' + b.hi + 'o (>= ' + DRAIN_HI_PPO + '/o, keep max(' + DRAIN_KEEP_MIN + ', ' + st.largest + ')) | lo budget ' + b.lo + 'o (reserve ' + b.reserve + 'o, unpin at ' + DRAIN_UNPIN_REGEN + ', cap ' + DRAIN_LOW_MAX_PRICE + 'o) | horizon ' + fundHorizonH() + ' h | holo cap ' + streamCapOf({ id: 'em-leg-holo' })
      + ' | quality budget ' + (Number(b.hiq) || 0) + 'o (>= ' + V164_DRAIN_Q_PPO + '/o, cap guard ' + (st.capGuard ? 'on' : 'off') + ') | Icon view first ' + (Number(S.drain.iconFirstN) || 0) + 'x (Icon view ' + (S.drain.iconViewAt ? diagTs(S.drain.iconViewAt) + ' ET' : 'not scanned') + ')'
      + ' | filler wait ' + (w ? w.name + ' @ ' + w.price + 'o ' + w.ppo.toFixed(2) + '/o (budget ' + w.budget + 'o, deferred ' + w.deferred + ')' : 'none');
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
      { const dw = drainBuyWhy(price, gain); if (dw) return fail(dw, !/budget/.test(dw)); }
      { const iw = iconDrainBlockWhy(c, Date.now()); if (iw) return fail(iw); }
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
        obsList('buyNowIds', 300).push(String(oid)); saveObs();   // v16.3.0: the closed-order ring tells this Buy now apart from a buy-order fill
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

  async function executeDqsBatch(cands, needOrbs) {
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
    const need = Math.max(0, Number(needOrbs) || 0);   // v16.2.1: > 0 only for a top-up / arbitrage session
    let dqsLastInBatch = 0, dqsDupeInBatch = 0;
    const miss = { notFound: [], ambiguous: 0, locked: 0, protected: 0, bo: 0, list: 0 };
    for (let i = 0; i < cands.length; i++) {
      const item = cands[i];
      if (protectReason(item.card) || isZorin(item.card)) { miss.protected++; continue; }
      if (need > 0 && totalOrbs >= need) break;   // v16.2.1: the top-up / arbitrage need is covered - backups stay untouched
      // v16.2.1: a trailing space in the card name reached the Collection search (live q=COPYCAT+) and found nothing.
      setInputVal(searchInp, String(item.card.name || '').trim());
      const rowsM = await dqsWaitRows(item.card);
      if (rowsM.length === 0) { miss.notFound.push(item); continue; }
      if (rowsM.length > 1) { miss.ambiguous++; quarantine('dqs:' + item.card.key + ':' + modComboStr(item.card.modifiers), 6 * 3600000); continue; }
      const row = rowsM[0];
      if (dqsRowLocked(row)) { miss.locked++; quarantine('dqs:' + item.card.key + ':' + modComboStr(item.card.modifiers), 6 * 3600000); continue; }
      const cardId = item.card.key + ':' + modComboStr(item.card.modifiers);
      // v16.2.1: never step more copies than the orbs still needed.
      const wantQty = need > 0 ? Math.min(item.qty, Math.max(1, Math.ceil((need - totalOrbs) / Math.max(1, item.qs)))) : item.qty;
      const stepRes = await dqsStepRowSafely(row, wantQty, dqsActionBar() || document.body, cardId, totalStepped);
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
    // A card whose row never appeared is quarantined 6 h when other rows did appear (the page itself worked). v16.2.1: when no row
    // appeared at all it is still quarantined 30 min - the picking list and the search box were both found, so the Collection Sell
    // Custom UI was open - and the next batch moves on to other cards instead of retrying the same unfindable ones into a backoff.
    const anyRow = cands.length - miss.notFound.length - miss.protected > 0;
    for (const it of miss.notFound) quarantine('dqs:' + it.card.key + ':' + modComboStr(it.card.modifiers), anyRow ? 6 * 3600000 : 30 * 60000);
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
      const dqsTok = GDH().reserve('dqs', { copies: totalStepped });   // v16 (DD62 S-5)
      if (!(await hpress(confirmBtn))) { GDH().rollback(dqsTok, 'confirm press failed'); return bail('confirm press failed'); }
      picking = false;
      S.dqsZeroStreak = 0; S.dqsNextAt = 0;
      GDH().commit(dqsTok);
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
    if (!GDH().tickGate(Date.now())) return;   // passive tab, frame, cool-off, or a live lock (a lock older than 185 s is force-released)
    S.navLock = true;
    GDH().lockTaken(Date.now());
    try {
      const now = Date.now();
      rollDayIfNeeded(now);
      // v15.2.0: uptime counters from the old 4-slot cap read 0% at 8 slots; restart them when the slot cap changes.
      if (S.obs.slotCap !== FISH_MAX_OPEN) { S.obs.slotCap = FISH_MAX_OPEN; S.obs.slotSamples = 0; S.obs.slot4Samples = 0; S.obs.slotBaseSamples = 0; S.obs.slot26Samples = 0; }
      S.obs.slotSamples++;
      try { noteSlotSample(now); } catch (e) { diagError('slot-sample', e); }
      try { v161IconSitTick(now); } catch (e) { diagError('iconFlow', e); }

      try {
        const wEl = $('[data-wallet]');
        if (wEl) {
          // v16.0.0 DD82 (G74-G76): strict orb parser + plausibility gate; the patch keeps pending / cap / perHour from the API wallet.
          if (Date.now() - S.wallet.at > 15000) { const r = IO.acceptHeaderWallet(txt(wEl), S.wallet); if (r.ok && r.balance > 0) updateWallet(r.patch); else if (!r.ok) diagCount('wallet', 'headerReject'); }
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
      await GDH().guardStep(plan.action, async () => {
      if (plan.action === 'auc_snipe' && plan.cand) await executeAuctionSnipe(plan.cand);
      else if (plan.action === 'daily_orbs') await executeDailyOrbs();
      else if (plan.action === 'daily_pack') await executeDailyPack();
      else if (plan.action === 'cap_guard') await executeCapGuard();
      else if (plan.action === 'place_order' && plan.opp) await executePlaceOrder(plan.opp);
      else if (plan.action === 'sync_orders') await executeSyncOrders();
      else if (plan.action === 'refresh_market_bids') await executeRefreshMarketBids();
      else if (plan.action === 'cancel_order' && plan.plan) await executeCancelOrder(plan.plan);
      else if (plan.action === 'auction_scan') await executeAuctionScan();
      else if (plan.action === 'probe_book' && plan.bucket) await executeBookProbe(plan.bucket);
      else if (plan.action === 'hydrate_holdings') await executeHydrateHoldings();
      else if (plan.action === 'auc_list' && plan.cand) await executeAuctionList(plan.cand);
      else if (plan.action === 'sbo_sell' && plan.cand) await executeSboSell(plan.cand);
      else if (plan.action === 'dqs_sell' && plan.cands) {
        // v16.2.1: top-up / arbitrage sessions carry backups and the orb need; fund mode keeps the planned list.
        const dqsB = v161SellGate(Date.now(), 'dqs').mode !== 'fund' ? selectDqsBatch(Date.now()) : null;
        if (dqsB && dqsB.cands.length) await executeDqsBatch(dqsB.cands, dqsB.needOrbs);
        else await executeDqsBatch(plan.cands);
      }
      });

      if (S.busy && location.pathname.startsWith('/market')) S.idleHome = { href: location.href, at: Date.now() };
      else if (['wait', 'rest'].includes(plan.action)) await maybeRestOnHome(Date.now());
      try { checkForUpdate(); } catch (e) { diagError('update', e); }
    } catch (e) {
      diagError('scheduler:' + (S.lastAction || 'tick'), e);
    } finally {
      S.busy = false;
      S.navLock = false;
      GDH().lockReleased();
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
      const ringFills = obsList('closureRing', 300).filter((e) => e && e.b === b.id && e.st === 'filled').length;   // DD143: generic + targeted fills
      const fills = Math.max(Number(ln.fills) || 0, ringFills);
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

  // v16.0.0 (DD27 F6): read-only localStorage footprint for Copy Diag. It only uses length / key() / getItem(); it never writes or
  // removes anything. Pre-v15 gdao keys are reported as legacy (count + size only) and are NEVER auto-deleted (needs David's OK).
  // Sizes are UTF-16 code units of key + value, the unit Firefox's 5,120 KB per-origin quota counts.
  const LS_QUOTA_UNITS = 5 * 1024 * 1024;
  function lsKeyClass(k) {
    if (/^gdao:v1[5-9]:/.test(k) || k === 'gdao:hudpos') return 'script';
    if (k === 'gdao:contents:v2') return 'catalog';
    if (/^gdao[:_]/.test(k)) return 'legacy';
    return 'site';
  }
  function lsFootprint() {
    const out = { total: 0, keys: 0, script: {}, scriptTot: 0, catalog: 0, legacy: 0, legacyN: 0, site: 0, siteN: 0, err: '' };
    try {
      const n = localStorage.length;
      for (let i = 0; i < n; i++) {
        const k = localStorage.key(i);
        if (k == null) continue;
        const sz = k.length + String(localStorage.getItem(k) || '').length;
        out.total += sz; out.keys++;
        const cls = lsKeyClass(k);
        if (cls === 'script') { out.script[k] = sz; out.scriptTot += sz; }
        else if (cls === 'catalog') out.catalog += sz;
        else if (cls === 'legacy') { out.legacy += sz; out.legacyN++; }
        else { out.site += sz; out.siteN++; }
      }
    } catch (e) { out.err = String((e && e.message) || e).slice(0, 80); }
    return out;
  }
  function lsFootprintLine(now) {
    const kb = (u) => (u / 1024).toFixed(u < 10240 ? 1 : 0);
    const f = lsFootprint();
    const pct = Math.round((f.total / LS_QUOTA_UNITS) * 100);
    const sk = Object.keys(f.script).sort((a, b) => f.script[b] - f.script[a]).map((k) => k.replace(/^gdao:(v1[5-9]:)?/, '') + ' ' + kb(f.script[k]));
    const qk = Object.keys(S.quar || {});
    const qs = qk.filter((k) => k.startsWith(QUAR_STRIKE_PREFIX)).length;
    const aucNoEnd = Array.from(S.aucCache.values()).filter((a) => !Number.isFinite(aucEndsAt(a))).length;
    const fl = _lsFail.last;
    return 'LS: ' + kb(f.total) + '/' + kb(LS_QUOTA_UNITS) + ' KB (' + pct + '%' + (pct >= 90 ? ' NEAR QUOTA' : '') + ', ' + f.keys + ' keys)' +
      ' | script ' + kb(f.scriptTot) + ' KB [' + sk.join(', ') + '] | quar ' + qk.length + ' keys (' + qs + ' strikes)' +
      ' | catalog ' + kb(f.catalog) + ' KB | legacy gdao ' + f.legacyN + ' keys ' + kb(f.legacy) + ' KB (report-only, never auto-deleted)' +
      ' | site ' + f.siteN + ' keys ' + kb(f.site) + ' KB' +
      ' | mem: itemQuotes ' + S.recentItemQuotes.size + '/' + RIQ_MAX + ', aucCache ' + S.aucCache.size + ' (' + aucNoEnd + ' no-end), selMiss keys ' + Object.keys(DIAG.selMiss.bySel).length + '/' + SELMISS_MAX_KEYS +
      ' | write fails ' + (_lsFail.quota + _lsFail.other ? 'QUOTA ' + _lsFail.quota + ', other ' + _lsFail.other + (fl ? ' (last ' + fl.key + ' ' + diagAge(fl.at, now) + ': ' + fl.msg + ')' : '') : '0') +
      (f.err ? ' | scan error: ' + f.err : '');
  }
  function copyDiagText() {
    const now = Date.now();
    const L = [];
    const safe = (label, fn) => { try { fn(); } catch (e) { L.push(label + ': [diag section error: ' + String(e && e.message || e) + ']'); diagError('diag:' + label, e); } };
    rollDayIfNeeded(now);
    const loaderTag = window.__gdLoadedByLoader ? ' (loader)' : '';
    L.push('=== GachaGD Auto v' + VERSION + loaderTag + ' COPY DIAG ===');
    safe('State', () => L.push(GDH().diagLine(now)));
    safe('Header', () => {
      const ptsDelta = dayNetPts();
      L.push('Generated: ' + new Date(now).toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' ET | Uptime: ' + diagDur(now - S.startedAt) + ' | ET day: ' + S.day.k);
      L.push('Page: ' + location.pathname + location.search + ' | Visibility: ' + document.visibilityState);
      L.push('Wallet: ' + diagNum(S.wallet.balance) + ' orbs | regen ' + diagNum(S.wallet.regen) + '/' + REGEN_CAP + ' | non-regen ' + diagNum(S.wallet.nonRegen) + ' | regen rate ~' + diagNum(S.wallet.perHour) + '/h | cashSpendable ' + diagNum(cashSpendable()) + ' (' + ((S.wallet.regen || 0) < 4400 ? 'wallet - live bids - largest open order; display only, placement uses the wallet >= committed + bid rule' : 'wallet - live bids; largest-order reserve skipped at regen >= 4,400') + ') | wallet read ' + diagAge(S.wallet.at, now));
      const lt = liveTotalEst();
      L.push('Points: fill avg ' + (dayBuyOrbs() > 0 ? diagFix(dayBuyPpo()) + '/o (' + diagNum(dayBuyPts()) + ' pts / ' + diagNum(dayBuyOrbs()) + 'o)' : '-') + ' | live total ~' + (lt === null ? '-' : diagNum(lt)) + ' (Collection read ' + (S.day.ptsNow === null ? '-' : diagNum(S.day.ptsNow)) + ') | since day start ' + (ptsDelta >= 0 ? '+' : '') + diagNum(ptsDelta) + ' (anchored ' + (S.day.ptsStartAt ? diagTs(S.day.ptsStartAt) + ' ET' : 'n/a') + ', start ' + (S.day.ptsStart === null ? '-' : diagNum(S.day.ptsStart)) + ') | orbs spent today ' + diagNum(S.day.orbsSpent) + 'o');
      L.push('Rates: reinvest r ' + diagFix(activeReinvestRate()) + '/o | sniper floor ' + SNIPE_MIN_PPO.toFixed(2) + '/o (night ' + SNIPE_NIGHT_MIN_PPO.toFixed(2) + ') | live buy floor ' + LIVE_FLOOR_PPO.toFixed(2) + '/o');
      const ovf = capGuardActive(now);
      try { L.push(v16DiagLine(now)); } catch (e) { L.push('v16 funding: n/a (' + (e && e.message) + ')'); }
      try { L.push(v161IconFlowDiag(now)); } catch (e) { L.push('[v16.1 Icon flow] n/a (' + (e && e.message) + ')'); }
      L.push('Cap guard: ' + (ovf ? 'ACTIVE' : 'idle') + ' (cfg ' + (cfg.capGuardOn ? 'on' : 'off') + ', on at regen >= ' + (isNightEt(now) ? DRAIN_ON_REGEN - 50 : DRAIN_ON_REGEN) + ', off at <= ' + DRAIN_OFF_REGEN + ') | cap-guard entries today ' + (S.day.capHits || 0) + ' | committed open orders ' + diagNum(committedOpenOrders()) + 'o | surplus ' + diagNum(drainSurplus()) + 'o | drain budget ' + diagNum(drainBudget()) + 'o (reserve ' + diagNum(drainReserve()) + 'o) | drain target ' + diagNum(drainNeed()) + 'o | funding capacity ' + diagNum(fundingCapacity()) + 'o');
      const rest = inRestWindow(now);
      L.push('Rest: ' + (rest ? 'RESTING' : 'awake') + ' (cfg ' + (cfg.restOn ? 'on' : 'off') + ', window 01-03 ET with >=3 orders, regen<4400, no live bids) | my live auction bids ' + S.myAuctionBids.length);
      L.push('Run state: ' + (cfg.running ? 'RUNNING' : 'PAUSED') + ' | last action ' + S.lastAction + ' | status: ' + S.statusLine + ' | navLock ' + S.navLock + ' | busy ' + S.busy);
      L.push('Last decision: ' + (DIAG.lastDecision || '-') + (DIAG.lastDecisionAt ? ' (' + diagAge(DIAG.lastDecisionAt, now) + ')' : ''));
      const quar = Object.entries(S.quar || {}).filter(([, t]) => Number(t) > now);
      L.push('Locks: Paid packs OFF=' + paidPacksOff() + ' | Zorin lock ' + AUC_NEVER_KEY + '/' + AUC_NEVER_UID + ' | last-copy DQS ' + (ALLOW_LAST_COPY_DQS ? 'ON (<= ' + DQS_LAST_COPY_MAX_LOSS + '/o)' : 'OFF') +
        ' | auction listings ' + (S.day.aucListed || 0) + '/' + AUC_DAY_CAP + ' | active quarantines ' + quar.length + (quar.length ? ' [' + quar.slice(0, 8).map(([k, t]) => k + ' ' + diagDur(Number(t) - now)).join(', ') + (quar.length > 8 ? ', ...' : '') + ']' : ''));
      L.push('Arms: sell=' + !!S.sellArm + ' sellNow=' + !!S.sellNowArm + ' order=' + !!S.orderArm + ' cancel=' + !!S.cancelArm + ' aucList=' + !!S.aucListArm + ' aucBid=' + !!S.aucBidArm + ' | Interlock blocks ' + S.interlockBlocked + ' | banned controls refused ' + S.tradeInRefused + ' | Rules/TOS gate ' + (agreeGate() ? 'OPEN' : 'closed'));
      L.push(lsFootprintLine(now));
      L.push('Data: holdings ' + (S.colPartial ? 'PARTIAL' : S.holdings.length + ' stacks') + ' (read ' + diagAge(S.colAt, now) + ')' + (S.colPartial && S.holdMissing ? ', ' + S.holdMissing + ' rows missing versions' : '') + (S.colPartial && S.obs.lastHoldingsSyncFail ? ', last sync: ' + S.obs.lastHoldingsSyncFail : '') + ' | orders synced ' + diagAge(S.ordersAt, now) + (S.ordersNeedSync ? ' (re-read pending)' : '') + (S.obs.lastOrdersSyncFail && !ordersFresh(now) ? ' (last sync failed: ' + S.obs.lastOrdersSyncFail + ')' : '') + ' | bids ' + diagAge(S.bidsAt, now) + ' | bids refresh ' + (Number(S.bidsRefreshTries) || 0) + ' tries / ' + (Number(S.bidsRefreshOk) || 0) + ' ok / ' + (Number(S.bidsRefreshMisses) || 0) + ' miss' + (S.bidsRefreshTryAt ? ', last try ' + diagAge(S.bidsRefreshTryAt, now) : '') + (bidsRefreshBackoffLeft(now) > 0 ? ', backoff ' + diagDur(bidsRefreshBackoffLeft(now)) : '') + ' | auctions ' + diagAge(S.auctionsAt, now) + ' | catalog packs ' + Object.keys(S.catalog || {}).length + ' | sellable ' + (S.sellable ? 'yes' : 'no') + ' | update available ' + (S.updateAvail || 'no'));
    });

    L.push('');
    L.push('--- MODULES ---');
    safe('BuyOrders', () => {
      const slotPct = S.obs.slotSamples ? Math.round((100 * S.obs.slot4Samples) / S.obs.slotSamples) : 0;
      const slotCapNow = effectiveMaxOpen(now), basePct = S.obs.slotSamples ? Math.round((100 * (Number(S.obs.slotBaseSamples) || 0)) / S.obs.slotSamples) : 0;
      const p26 = S.obs.slotSamples ? Math.round((100 * (Number(S.obs.slot26Samples) || 0)) / S.obs.slotSamples) : 0;
      L.push('[Buy Orders] ' + (cfg.buyOrdersOn ? 'ON' : 'OFF') + ' | open ' + S.openOrders.length + '/' + slotCapNow + ' | ' + slotCapNow + '-slot uptime ' + slotPct + '% | ' + (slotCapNow > OPEN_CAP_PROBE_AT ? OPEN_CAP_PROBE_AT + '-slot uptime ' + p26 + '% | ' : '') + baseOpenCap(now) + '-slot uptime ' + basePct + '% of ' + S.obs.slotSamples + ' samples | live max today ' + (Number(S.day.liveMax) || 0) + ', peak since deploy ' + (S.obs.livePeak && S.obs.livePeak.v === VERSION ? Number(S.obs.livePeak.n) || 0 : 0) + ' | fills today ' + (S.day.orderFills || 0) + ' (' + diagNum(S.day.orderOrbs) + 'o -> ' + diagNum(S.day.orderPts) + ' pts exact sqrt-k; copy 1st/2nd/3+ ' + ((S.day.fillCopies && S.day.fillCopies.c1) || 0) + '/' + ((S.day.fillCopies && S.day.fillCopies.c2) || 0) + '/' + ((S.day.fillCopies && S.day.fillCopies.c3) || 0) + ') | placed G/T ' + diagC('orders', 'placedGeneric') + '/' + diagC('targeted', 'placedTargeted') + ' | cancelled ' + diagC('orders', 'cancelled') + ' (above-floor ' + diagC('orders', 'cancelledAboveFloor') + ')');
      if (S.openOrders.length <= OPEN_CAP_PROBE_AT) {
        for (const o of S.openOrders) {
          try {
            L.push('   slot: ' + String(o.id || o.orderId || '?') + ' ' + String(o.item || (o.spec ? JSON.stringify(o.spec) : '')) + ' @ ' + (o.price ?? o.maxPrice ?? '?') + 'o qty ' + (o.qty ?? o.remaining ?? '?') + (o.filled !== undefined ? ' filled ' + o.filled : ''));
          } catch (_) { L.push('   slot: [unreadable]'); }
        }
      } else {
        // v16.4.0 (Diag): above 32 open, one row per bucket / mode (count, price range, short, filled, first ids) keeps Copy Diag compact.
        const grp = new Map();
        for (const o of S.openOrders) {
          try {
            const bk = BUY_BUCKETS.find((y) => orderMatchesBucket(o, y));
            const k = (bk ? bk.id : 'other') + (isTargetedOrder(o) ? ' targeted' : ' generic');
            let e = grp.get(k);
            if (!e) { e = { n: 0, lo: Infinity, hi: 0, short: 0, filled: 0, ids: [] }; grp.set(k, e); }
            const p = Number(o.price ?? o.maxPrice) || 0;
            e.n++; e.lo = Math.min(e.lo, p); e.hi = Math.max(e.hi, p); if (o.short === true) e.short++; e.filled += Math.max(0, Number(o.filled) || 0);
            if (e.ids.length < 3) e.ids.push(String(o.id || o.orderId || '?').slice(0, 8));
          } catch (_) {}
        }
        L.push('   slots: ' + S.openOrders.length + ' open > ' + OPEN_CAP_PROBE_AT + ' - grouped by bucket');
        for (const [k, e] of [...grp.entries()].sort((a, b) => b[1].n - a[1].n)) L.push('   slot group: ' + k + ' x' + e.n + ' @ ' + (e.lo === e.hi ? e.hi : e.lo + '-' + e.hi) + 'o' + (e.short ? ' | short ' + e.short : '') + (e.filled ? ' | filled ' + e.filled : '') + ' | ids ' + e.ids.join(', ') + (e.n > e.ids.length ? ', ...' : ''));
      }
      const pe = plannedEmptySlotBids(now);
      const pl = planSlots(now, false);
      const shortN = S.openOrders.filter((o) => o && o.short === true).length;
      try { L.push('   ' + emLegStdMod().diagLine(now)); } catch (e) { L.push('   [v16 std] unreadable: ' + String(e && e.message || e)); }
      try { L.push('   ' + v1620SlotDiag(now, pl)); } catch (e) { L.push('   [v16.2 slots] unreadable: ' + String(e && e.message || e)); }
      try { L.push('   ' + v164DiagLine(now)); } catch (e) { L.push('   [v16.4] unreadable: ' + String(e && e.message || e)); }
      L.push('   slot plan (v15.3.0 streams, orb shadow ' + orbShadowPrice() + '): D ' + (pl.D.length ? pl.D.map((s) => (s.mode === 'generic' ? 'G:' + s.bucket.id + (s.k ? '#' + (s.k + 1) : '') : 'T:' + s.bucket.id + ':' + (s.targetName || s.targetKey)) + '@' + Math.round(s.order ? s.price : s.bid) + (s.order ? '' : '*') + '(' + Math.round(s.score) + ')').join(' ') : 'none') + ' (* = not open yet; score = surplus pts/h) | unknown open ' + pl.unknownOpen.length);
      L.push('   empty-slot plan ' + (pe.length ? pe.join('+') + ' = ' + diagNum(pe.reduce((a, b) => a + b, 0)) + 'o' : 'none') + ' | funding capacity ' + diagNum(fundingCapacity()) + 'o (wallet - bids not yet in balance ' + heldBidsNotInBalance() + 'o + coverage ' + v161CoverExtra(now) + 'o) | committed ' + diagNum(committedOpenOrders()) + 'o (coverage-weighted ' + diagNum(v16CoverCommitted(v16OpenBook())) + 'o)');
      { const cz = S.day.cancels || {}; const hold = Number(S.obs.sellHoldUntil) || 0; const cb = cancelBudgetWhy(now);
        L.push('   cancels today ' + (Object.keys(cz).length ? Object.entries(cz).map(([k, v]) => k + ' ' + v).join(', ') : 'none') + ' | last 24h ' + cancelLogRecent(now).length + ' | cancel budget ' + (cb || 'open') + ' | DQS/SBO cancel hold ' + (now < hold ? 'until ' + diagTs(hold) + ' ET' : 'off') + ' | rebalance ' + (cfg.rebalanceOn === false ? 'OFF' : 'on')); }
      { const held = Object.entries(cancelFailsMap()).filter(([, e]) => e && now < (Number(e.next) || 0));
        const cutOpen = S.openOrders.filter((o) => genericSpecKey(o) && BUY_BUCKETS.some((b) => GENERIC_CUT_IDS.includes(b.id) && orderMatchesBucket(o, b))).length;
        const ph = Object.keys(S.quar || {}).filter((k) => k.startsWith('orderfail:print:') && isQuarantined(k, now));
        const capped = BUY_BUCKETS.filter((b) => b.targetedMax > 0).map((b) => b.id + ' ' + S.openOrders.filter((o) => isTargetedOrder(o) && orderMatchesBucket(o, b)).length + '/' + (emlsIsStd(b) ? emLegStdMod().stdCapFor(now) : b.targetedMax));
        L.push('   cancel backoff ' + (held.length ? held.slice(0, 6).map(([id, e]) => id.slice(0, 8) + ' x' + e.n + ' until ' + diagTs(e.next)).join(', ') : 'none') + ' | generic cut ' + GENERIC_CUT_IDS.join(',') + ' (open generic ' + cutOpen + ') | targeted caps ' + (capped.join(', ') || 'none') + ' | print holds ' + ph.length + (ph.length ? ' [' + ph.slice(0, 4).map((k) => k.slice(16)).join(', ') + ']' : '')); }
      L.push('   short now ' + shortN + v164ShortDetail(now) + ' / short-minutes today ' + Math.round((Number(S.day.shortMs) || 0) / 60000) + ' (short orders count as listed slots, never open selling; uptime counts live non-short only)');
      { const c = dayClosures(); const lh = c.lifeH.slice().sort((a, b) => a - b); const med = lh.length ? lh[Math.floor(lh.length / 2)] : null;
        L.push('   closures today: filled ' + c.filled + ' | expired ' + c.expired + (med !== null ? ' (median life ' + med + ' h)' : '') + ' | failed ' + c.failed + ' | cancelled-by-us ' + c.cancelledUs + ' | cancelled-other ' + c.cancelledOther + ' | Surplus Drain Buy now (not buy-order fills) ' + (Number(c.buyNow) || 0) + ' | 7-day ring ' + obsList('closureRing', 300).length); }
      { const v = obsList('vanish', 20); const e = v[v.length - 1];
        L.push('   book vanish records (Orders read lost >= ' + V161_VANISH_MIN + ' open orders, no script cancel) ' + v.length + (e ? ' | last ' + diagTs(e.at) + ' ET ' + e.before + ' -> ' + e.after + ' open (gone ' + e.gone + ': filled ' + e.filled + ', cancelled ' + e.cancelled + ', other ' + e.other + ', not in closed ' + e.missing + ') bal ' + e.bal + ' pend ' + e.pend + ' | ' + e.items.join(', ') : '')); }
      { const a = obsList('aucSettle', 20); const e = a[a.length - 1];
        L.push('   own auction-lot settles ' + a.length + (e ? ' | last ' + diagTs(e.at) + ' ET (ends ' + (e.endsAt > 0 ? diagTs(e.endsAt) + ' ET' : '?') + ') gross ' + e.gross + ' net ' + e.net + ' | at settle bal ' + e.bal + ' pend ' + e.pend + (e.after ? ' | next wallet read ' + diagTs(e.after.at) + ' ET bal ' + e.after.bal + ' pend ' + e.after.pend : ' | no wallet read after yet') : '')); }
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
      L.push('[Auction Sniping] ' + (cfg.aucSnipeOn ? 'ON' : 'OFF') + ' (whale ' + (cfg.whaleSnipeOn ? 'on' : 'off') + ') | live auctions seen ' + S.liveAuctions.length + ' | window ' + snipeWinLabel() + ' | attempts ' + diagC('snipe', 'attempts') + ' since boot | bids placed today ' + snipeBidsText() + ' | wins ' + (S.day.aucSnipeWins || 0) + ' | my live bids ' + S.myAuctionBids.length + ' | skips: ' + diagMap(DIAG.skips.snipe));
      L.push('   why no bid (cached auctions, read ' + diagAge(S.auctionsAt, now) + '): ' + diagMap(snipeRejectSummary(now)));
      { const sc = S.aucScan || {}; const openN = S.liveAuctions.filter((a) => aucIsOpen(a, now)).length;
        L.push('   auction cache ' + S.liveAuctions.length + ' (open ' + openN + ') | scans ' + (sc.n || 0) + ' ok ' + (sc.ok || 0) + ' last ' + diagAge(sc.at, now) + (sc.last ? ' (' + sc.last + ')' : '') + ' | next ' + (sc.nextAt > now ? diagTs(sc.nextAt) + ' ET' : 'due') + ' | list read ' + diagAge(S.auctionsAt, now) + (S.aucLastRead ? ' sort ' + (S.aucLastRead.sort || 'default') + ' p' + S.aucLastRead.page : '')); }
    });
    safe('RateLimit', () => { const r = S.rl || {}; L.push('[Rate limit] 429 responses since boot ' + (r.n || 0) + (r.until > now ? ' | backoff until ' + diagTs(r.until) + ' ET' : ' | no backoff') + (r.last ? ' | last ' + diagAge(r.last, now) : '')); });
    safe('Packs', () => {
      L.push('[Pack Opener] paid packs never opened by the script (blocked only during automated steps; manual opens pass) | scripted paid opens blocked ' + diagC('packs', 'blocked'));
    });
    safe('Daily', () => {
      const dd = S.daily, pe = dailyPackEntry();
      try { L.push(dd72DiagLine()); } catch (e) { L.push('[DOM guard] unreadable: ' + String(e && e.message || e)); }
      try { L.push(lamDiagLine(now)); } catch (e) { L.push('[lambda24 Cap] unreadable: ' + String(e && e.message || e)); }
      L.push('[Daily] ' + (cfg.dailyOn ? 'ON' : 'OFF') + ' | Daily Orbs ' + (dd.orbs ? (dd.orbs.claimed ? 'claimed' : 'unclaimed') + ' (streak ' + dd.orbs.streak + ', amount ' + dd.orbs.amount + ', read ' + diagAge(dd.orbsAt, now) + ')' : 'not read') + ' | claimed ' + (dd.claimedAt ? diagTs(dd.claimedAt) + ' ET' : 'never') + ' | claim button ' + (dailyClaimBtn() ? 'visible' : 'hidden') + (dd.claimSeenAt ? ' (claim in ' + Math.max(0, Math.round((dd.claimSeenAt + dd.claimDelay - now) / 1000)) + 's)' : '')
        + ' | Daily pack ' + (pe ? (pe.free ? 'free' : 'NOT free') + (pe.from > now ? ', available ' + diagTs(pe.from) + ' ET' : ', available') : dailyPackListFresh(now) ? 'not offered (opened this UTC day)' : 'not read') + ' | opened ' + (dd.packOpenedAt ? diagTs(dd.packOpenedAt) + ' ET' : 'never') + ' | next check ' + (dd.packNextAt > now ? diagTs(dd.packNextAt) + ' ET' : 'now') + ' | today orbs/packs ' + (S.day.dailyOrbs || 0) + '/' + (S.day.dailyPacks || 0) + (dd.lastWhy ? ' | last: ' + dd.lastWhy : ''));
    });
    safe('Drain', () => {
      const best = drainExchangeCandidates(now).slice(0, 3);
      L.push('[Surplus Drain] ' + (drainActive(now) ? 'ACTIVE' : 'idle') + ' | floor ' + drainFloorPts().toFixed(2) + '/o | Buy now today ' + (S.day.drainBuys || 0) + ' (' + diagNum(S.day.drainOrbs) + 'o -> ' + diagNum(S.day.drainPts) + ' pts) | drain snipe bids ' + (S.day.drainBids || 0) + ' | listings cached ' + S.mkt.list.size + ' (read ' + diagAge(S.mkt.at, now) + ') | next scan ' + (S.drain.nextScanAt > now ? diagTs(S.drain.nextScanAt) + ' ET' : 'now') + ' | best ' + (best.length ? best.map((c) => c.name + ' ' + verLabelOf(c.mods) + ' @ ' + c.from + 'o ' + c.ppo.toFixed(2) + '/o').join('; ') : 'none') + (S.drain.lastWhy ? ' | last: ' + S.drain.lastWhy : ''));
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
      lsSetNow(LS.HUD, JSON.stringify(next));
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
    if (a === 'refresh_market_bids') return 'Refreshing card bid data';
    if (a === 'sync_orders') return 'Syncing Orders';
    if (a === 'cancel_order') return /^rebalance/.test(why) ? 'Moving a buy order to a faster-filling slot' : /^cancel overpriced|^cancel underpriced/.test(why) ? 'Re-pricing a buy order' : 'Cleaning up buy orders';
    if (a === 'auction_scan') return 'Checking auctions ending soon';
    if (a === 'place_order') {
      const m = /slot (\d+)\/\d+ -> (generic|targeted) (\S+) @ (\d+)o/.exec(why);
      if (m) return 'Placing buy order ' + m[1] + '/' + effectiveMaxOpen(Date.now()) + ': ' + hudBucketName(m[3]) + ' at ' + Number(m[4]).toLocaleString('en-US') + ' orbs';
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
      return 'Idle — ' + open + '/' + effectiveMaxOpen(Date.now()) + ' orders active';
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
      const item = String(o.item || '');
      const tgt = /^plain\|[^|]+\|/.test(item);
      const pts = orderFillPtsEach(o) || (b ? b.pts : 0);
      // v16.1 (David 1:17 PM ET, "Above floor" display bug): a card-specific order is judged against that card's own competing top
      // (targetedCompetingTop, our own orders excluded); only generic orders use the bucket book. Display only.
      const top = tgt ? targetedCompetingTop(item, now) : (bk && Number(bk.at) > 0 ? Number(bk.top) || 0 : null);
      let st = '—', cls = 'mut';
      if (o.short === true) { st = 'Short (not enough orbs)'; cls = 'bad'; }
      else if (top !== null) {
        if (top <= price) { st = '#1'; cls = 'ok'; }
        else if (pts > 0 && top > Math.floor(pts / LIVE_FLOOR_PPO)) { st = 'Above floor'; cls = 'bad'; }
        else { st = 'Outbid'; cls = 'bad'; }
      } else if (tgt) st = 'No card bid data';
      const key = tgt ? item.split('|')[1] : '';
      const cardName = key ? (levelNameOf(key) || key) : '';
      rows.push({ name: b ? hudBucketName(b.id) + (cardName ? ' · ' + cardName : '') : (item || 'Buy order'), price, ppo: b && price > 0 ? (orderFillPtsEach(o) || b.pts) / price : 0, st, cls });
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
    hudSet('o', S.openOrders.length + ' / ' + effectiveMaxOpen(Date.now()) + ' · ' + fmt(committed) + 'o committed / ' + fmt(S.wallet.balance) + 'o');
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
      else dqs = 'DQS ready (' + (v161SellGate(now, 'dqs').mode || '-') + ') · ' + selectDqsCandidates(now).length + ' eligible';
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
      if (cleared) lsSetNow(LS.QUAR, JSON.stringify(S.quar));
      if (S.obs && typeof S.obs === 'object') { S.obs.scriptVer = VERSION; lsSetNow(LS.OBS, JSON.stringify(S.obs)); }
      if (cleared) diagTrace('orders', 'version ' + (prev || 'none') + ' -> ' + VERSION + ': cleared ' + cleared + ' stale orderfail quarantine(s)');
      return cleared;
    } catch (_) { return 0; }
  }

  function boot() {
    _gdhS = S;
    installDiagErrorHooks();
    clearOrderFailOnVersionChange();
    quarBootSweep(Date.now());
    try { riqLoad(Date.now()); } catch (e) { diagError('riq-load', e); }   // v16.4.0 (U1)
    reapplyFilledPrints();   // v16.1.2
    if (document.body) buildHud();
    else document.addEventListener('DOMContentLoaded', buildHud, { once: true });
    GDH().electLeader(window.__GD_TEST_MODE__ ? null : startScheduler);   // Web Locks leader (storage-lease fallback); passive tabs never schedule
  }

  
  // ===== v16 splice: dd32_migration_and_g101_snippet.js =====
// ════════════════════════════════════════════════════════════════════════════════════════════════
// v16.0.0 STORAGE MIGRATION, ROLLBACK CONTRACT & cashSpendable HYSTERESIS (Deep Dive 50) - drop-in for main.user.js
// Implements DD32 blueprint §14 (migration & rollback contract) and M7 (a)/(c) (cashSpendable hysteresis + Diag line).
//
// PLACEMENT (TDZ-safe): paste this block in section 3 right AFTER etDayKey/etHour and BEFORE "const S = {" (v15.3.2 L450).
// Then, still before "const S = {", add exactly one line:
//     const V16_MIG = migrateStorageV16(localStorage, { now: Date.now(), version: VERSION, etDayKey });
// The migration runs before S loads any key, so S boots on already-migrated storage. It uses ONLY its own parameters and
// the constants in this block (no teleBlank / lsWrite / S / cfg). Calling DD8's teleBlank here would read TELE_* consts
// before they are initialized (TDZ ReferenceError, the same class of bug that shipped once already). DD8's own
// "let TELE = teleSane(lsRead(TELE_KEY, null))" builds the blank TELE when this step removed an unusable payload.
// After S exists: if (V16_MIG.resetDupCancel) { S.dupCancelFails = 0; S.dupCancelNextAt = 0; }
//                 diagTrace('storage', V16_MIG.line);
// Replace cashSpendable() (v15.3.1 L1596-1607 / v15.3.2 L1610-1621) with the 3-line wrapper at the bottom of this file.
// Add S.cashResv = { on: null, flips: 0, at: 0 } to the S literal (memory only, no storage key).
//
// Zero network: this block has no network primitive at all (marker counts are unchanged by the merge). No key renames,
// no repurposed fields, v15 keys cfg/books/learn/ledger/hudpos are never written. Hard locks (Zorin, Paid Packs OFF,
// Trade-in/bulk-SBO/Rules, P2P, 4/day auction cap, 20-slot cap) are not touched by this block.
// ════════════════════════════════════════════════════════════════════════════════════════════════

const V16_VERSION = '16.0.0';
// v15 keys: names and meaning frozen. v15.3.1 must be able to boot on anything v16 writes.
const V15_LS_KEYS = ['gdao:v15:cfg', 'gdao:v15:day', 'gdao:v15:books', 'gdao:v15:learn', 'gdao:v15:quar', 'gdao:v15:ledger', 'gdao:v15:obs', 'gdao:hudpos'];
// The ONLY v16 keys. Every v16 drop-in must use these names (the merge renames the drop-ins' local constants to these).
// v15.3.x never reads any gdao:v16:* key, so rollback needs no storage wipe.
const V16_LS = {
  TELE: 'gdao:v16:tele',          // DD8 telemetry (hard cap 24 KB)
  LAM24: 'gdao:v16:lam24',        // DD2/DD35 adaptive lambda24
  OB: 'gdao:v16:ob',              // DD7/DD39 order-book game theory
  ICON_ALLOC: 'gdao:v16:iconAlloc', // DD11/DD47 icon allocator
  CAD: 'gdao:v16:cad',            // DD25/DD30 cadence + holiday
  DIURNAL: 'gdao:v16:diurnal',    // DD9/DD45 diurnal scheduler (drop-in said 'gdo.diurnal.v1')
  SBO_DRIFT: 'gdao:v16:sboDrift', // DD17/DD41 dupe router (drop-in said 'gdg:v16:sboDrift')
  SBO_STRIKES: 'gdao:v16:sboStrikes', // DD17/DD41 (drop-in said 'gdg:v16:sboStrikes')
  BRIDGE: 'gdao:v16:bridge',      // DD38 icon-depletion bridge funding
  DTEL: 'gdao:v16:dtel',          // DD57 v16 Copy Diag telemetry
  CAPS: 'gdao:v16:caps',          // DD62 (dd14) crash-proof day-cap ledger
  LEADER: 'gdao:v16:leader',      // DD62 (dd14) single-leader tab lease (removed on pagehide)
  SCARCITY_RING: 'gdao:v16:scarcityRing', // DD58 (dd24) scarcity ring
  VINTAGE_PROBE: 'gdao:v16:vintageProbe', // DD58 (dd24) <= 1/day vintage probe memo
  RIQ: 'gdao:v16:riq',            // v16.4.0 (U1) per-print quote / sale-tape cache (own cap V16_RIQ_MAX_BYTES, outside the 64 KB total)
};
// Drop-in prototype names -> canonical names. Adopted once if a dev build ever wrote them.
const V16_LS_ALIASES = { 'gdo.diurnal.v1': V16_LS.DIURNAL, 'gdg:v16:sboDrift': V16_LS.SBO_DRIFT, 'gdg:v16:sboStrikes': V16_LS.SBO_STRIKES, 'gdg:v16:scarcityRing': V16_LS.SCARCITY_RING, 'gdg:v16:vintageProbe': V16_LS.VINTAGE_PROBE };
const V16_TELE_MAX_BYTES = 24 * 1024;
const V16_KEY_MAX_BYTES = 8 * 1024;    // every other v16 key
const V16_TOTAL_MAX_BYTES = 64 * 1024; // all gdao:v16:* together
const V16_RIQ_MAX_BYTES = 320 * 1024;  // v16.4.0: gdao:v16:riq (the writer keeps it <= 256 KB); not counted in the 64 KB total
const V16_CLOSED_SEEN_MAX = 300;       // same cap v15.3.x uses (it must keep working after a rollback)
const V16_CLOSURE_IDS_MAX = 400;

function v16Bytes(s) {
  const str = String(s == null ? '' : s);
  let n = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c < 0x80) n += 1; else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i++; } else n += 3;
  }
  return n;
}
function v16ReadKey(store, key) {
  let raw = null;
  try { raw = store.getItem(key); } catch (e) { return { present: false, ok: false, raw: null, val: null, err: 'read: ' + (e && e.name || e) }; }
  if (raw === null || raw === undefined) return { present: false, ok: true, raw: null, val: null, err: '' };
  try {
    const val = JSON.parse(raw);
    if (!val || typeof val !== 'object') return { present: true, ok: false, raw, val: null, err: 'not an object' };
    return { present: true, ok: true, raw, val, err: '' };
  } catch (_) { return { present: true, ok: false, raw, val: null, err: 'bad JSON' }; }
}
function v16Plain(o) { return o && typeof o === 'object' && !Array.isArray(o); }
// Trims the largest array (keeps its newest tail) until the payload fits. Returns null when it still cannot fit.
function v16FitBytes(obj, maxBytes) {
  let x = JSON.parse(JSON.stringify(obj));
  let trims = 0;
  let json = JSON.stringify(x);
  while (v16Bytes(json) > maxBytes && trims < 80) {
    let best = null;
    const walk = (o, depth) => {
      if (!o || typeof o !== 'object' || depth > 5) return;
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (Array.isArray(v)) { if (v.length > 0 && (!best || v.length > best.arr.length)) best = { parent: o, key: k, arr: v }; }
        else if (v && typeof v === 'object') walk(v, depth + 1);
      }
    };
    walk(x, 0);
    if (!best) break;
    best.parent[best.key] = best.arr.length <= 1 ? [] : best.arr.slice(-Math.floor(best.arr.length / 2));
    trims++;
    if (v16Plain(x.persist)) x.persist.trims = (Number(x.persist.trims) || 0) + 1;
    json = JSON.stringify(x);
  }
  return v16Bytes(json) <= maxBytes ? { val: x, json, bytes: v16Bytes(json), trims } : null;
}
function v16SetItem(store, key, json, rep) {
  try { store.setItem(key, json); rep.wrote.push(key); return true; } catch (e) { rep.errors.push('write ' + key + ': ' + (e && e.name || e)); return false; }
}
function v16RemoveItem(store, key, rep) {
  try { store.removeItem(key); rep.removed.push(key); return true; } catch (e) { rep.errors.push('remove ' + key + ': ' + (e && e.name || e)); return false; }
}

// v15.3.x -> v16.0.0. Additive and idempotent: a second boot of the same version is a strict no-op (0 writes).
// After a rollback (v15.3.1 rewrites obs.scriptVer) a later v16 boot runs the steps again, and every step is safe to repeat.
function migrateStorageV16(store, env) {
  const now = Number(env && env.now) || Date.now();
  const version = String(env && env.version || V16_VERSION);
  const dayKeyOf = env && typeof env.etDayKey === 'function' ? env.etDayKey : null;
  const rep = { ran: false, from: 'none', to: version, wrote: [], removed: [], errors: [], notes: [], resetDupCancel: false,
    orderfailCleared: 0, cancelFailsCleared: 0, closureIdsSeeded: 0, closFix: null, teleBytes: 0, teleTrims: 0, teleAction: 'none',
    aliasesAdopted: 0, overCap: [], unknownV16: [], v16Bytes: 0, line: '' };
  try {
    const obsR = v16ReadKey(store, 'gdao:v15:obs');
    const obs = obsR.ok && obsR.val ? obsR.val : null;
    const prev = obs && obs.scriptVer !== undefined ? String(obs.scriptVer) : 'none';
    rep.from = prev;
    const done = obs && prev === version && v16Plain(obs.v16mig) && obs.v16mig.v === version;
    if (done) { rep.line = 'storage: v16 migration already applied (' + version + ', run ' + (obs.v16mig.n || 1) + ') - 0 writes'; return rep; }
    rep.ran = true;
    if (obsR.present && !obsR.ok) rep.notes.push('gdao:v15:obs unreadable (' + obsR.err + '): left byte-identical, v15 defaults apply');

    // Step 1: orderfail:* quarantines (existing behavior). DQS / SBO / drain quarantines stay (step 5).
    const quarR = v16ReadKey(store, 'gdao:v15:quar');
    if (quarR.ok && quarR.val) {
      const q = quarR.val;
      for (const k of Object.keys(q)) if (k.startsWith('orderfail:')) { delete q[k]; rep.orderfailCleared++; }
      if (rep.orderfailCleared) v16SetItem(store, 'gdao:v15:quar', JSON.stringify(q), rep);
    } else if (quarR.present && quarR.err === 'not an object') {
      // Valid JSON but not an object (e.g. 'null'): v15 lsRead already treats it as {}; persist that so the audit agrees.
      v16SetItem(store, 'gdao:v15:quar', '{}', rep);
    }

    // Step 2: closures. Day counter and its dedupe ids now live in the same write (S.day.closures.ids).
    // obs.closedSeen is KEPT (capped 300): v15.3.1 dedupes closed rows with it, so dropping it would let a rollback
    // recount every closed row on its first Orders read (the exact 2x bug, re-created by the downgrade).
    const dayR = v16ReadKey(store, 'gdao:v15:day');
    let obsDirty = false;
    if (dayR.ok && dayR.val && dayKeyOf) {
      const day = dayR.val;
      const today = dayKeyOf(now);
      if (day.k === today) {
        let dayDirty = false;
        if (!v16Plain(day.closures)) { day.closures = { filled: 0, expired: 0, failed: 0, cancelledUs: 0, cancelledOther: 0, lifeH: [] }; dayDirty = true; }
        const c = day.closures;
        for (const f of ['filled', 'expired', 'failed', 'cancelledUs', 'cancelledOther']) if (!Number.isFinite(Number(c[f]))) { c[f] = 0; dayDirty = true; } else if (typeof c[f] !== 'number') { c[f] = Number(c[f]); dayDirty = true; }
        if (!Array.isArray(c.lifeH)) { c.lifeH = []; dayDirty = true; }
        const ids = Array.isArray(c.ids) ? c.ids.map(String) : [];
        if (!Array.isArray(c.ids)) dayDirty = true;
        const idSet = new Set(ids);
        const seen = obs && Array.isArray(obs.closedSeen) ? new Set(obs.closedSeen.map(String)) : new Set();
        const ring = obs && Array.isArray(obs.closureRing) ? obs.closureRing : [];
        for (const r of ring) {
          if (!r || r.id === undefined || r.id === null) continue;
          const id = String(r.id);
          if (idSet.has(id) || !seen.has(id)) continue;
          const z = Number(r.z) || 0;
          if (z > 0 && dayKeyOf(z) === today) { idSet.add(id); ids.push(id); rep.closureIdsSeeded++; dayDirty = true; }
        }
        if (ids.length > V16_CLOSURE_IDS_MAX) { ids.splice(0, ids.length - V16_CLOSURE_IDS_MAX); dayDirty = true; }
        c.ids = ids;
        // One-time 2x / +offset repair, at most once per ET day (marker c.fix.k). v15.3.x dated undated closed rows as
        // "now", so 'filled' ran ahead of the real fills (live: 36 vs 17). A filled closure always carries >= 1 counted
        // fill, so filled <= orderFills holds for every real day; clamp to it. A min() cannot inflate and is repeat-safe.
        if (!(v16Plain(c.fix) && c.fix.k === today)) {
          const fills = Number(day.orderFills);
          const before = c.filled;
          if (Number.isFinite(fills) && fills >= 0 && before > fills) c.filled = Math.floor(fills);
          c.fix = { k: today, from: before, to: c.filled, at: now };
          rep.closFix = { from: before, to: c.filled };
          dayDirty = true;
        }
        if (dayDirty) v16SetItem(store, 'gdao:v15:day', JSON.stringify(day), rep);
      }
    } else if (dayR.present && !dayR.ok) rep.notes.push('gdao:v15:day unreadable (' + dayR.err + '): left byte-identical');
    // Same normalization v15 obsList() applies on read (non-array -> []), done once here so the audit and v16 agree.
    if (obs) for (const f of ['closedSeen', 'closureRing', 'cancelIds', 'cancelLog', 'fills24h', 'vanish', 'aucSettle', 'buyNowIds']) if (obs[f] !== undefined && !Array.isArray(obs[f])) { obs[f] = []; obsDirty = true; }
    if (obs && obs.cancelFails !== undefined && !v16Plain(obs.cancelFails)) { obs.cancelFails = {}; obsDirty = true; }
    if (obs && Array.isArray(obs.closedSeen) && obs.closedSeen.length > V16_CLOSED_SEEN_MAX) { obs.closedSeen = obs.closedSeen.slice(-V16_CLOSED_SEEN_MAX); obsDirty = true; }

    // Step 3: stale cancel backoff. Expired per-id entries (v15.3.2 obs.cancelFails) are dropped; live ones stay.
    // The global dupCancel* backoff is memory-only in v15 (S.dupCancelFails / S.dupCancelNextAt): the caller resets it.
    if (obs && v16Plain(obs.cancelFails)) {
      for (const id of Object.keys(obs.cancelFails)) {
        const e = obs.cancelFails[id];
        if (!e || !(Number(e.next) > now)) { delete obs.cancelFails[id]; rep.cancelFailsCleared++; obsDirty = true; }
      }
    }
    rep.resetDupCancel = true;

    // Step 4: v16 keys. Adopt prototype aliases, cap tele at 24 KB (trim oldest), cap every other key, cap the total.
    for (const [alias, canon] of Object.entries(V16_LS_ALIASES)) {
      const a = v16ReadKey(store, alias);
      if (!a.present) continue;
      const c = v16ReadKey(store, canon);
      if (!c.present && a.ok) { if (v16SetItem(store, canon, a.raw, rep)) rep.aliasesAdopted++; }
      v16RemoveItem(store, alias, rep);
    }
    const teleR = v16ReadKey(store, V16_LS.TELE);
    if (teleR.present && !teleR.ok) { v16RemoveItem(store, V16_LS.TELE, rep); rep.teleAction = 'unusable payload removed (' + teleR.err + '); DD8 teleSane builds a blank TELE'; }
    else if (teleR.present) {
      const b = v16Bytes(teleR.raw);
      if (b > V16_TELE_MAX_BYTES) {
        const fit = v16FitBytes(teleR.val, V16_TELE_MAX_BYTES);
        if (fit) { if (v16SetItem(store, V16_LS.TELE, fit.json, rep)) { rep.teleTrims = fit.trims; rep.teleBytes = fit.bytes; rep.teleAction = 'trimmed ' + b + ' -> ' + fit.bytes + ' B'; } }
        else { v16RemoveItem(store, V16_LS.TELE, rep); rep.teleAction = 'over cap and untrimmable: removed (blank TELE)'; }
      } else { rep.teleBytes = b; rep.teleAction = 'ok ' + b + ' B'; }
    } else rep.teleAction = 'absent (DD8 creates it on first save)';
    const canonSet = new Set(Object.values(V16_LS));
    let total = 0;
    const sizes = [];
    try {
      const n = Number(store.length) || 0;
      const keys = [];
      for (let i = 0; i < n; i++) { const k = store.key(i); if (k) keys.push(k); }
      for (const k of keys) {
        if (!k.startsWith('gdao:v16:')) continue;
        if (!canonSet.has(k)) { rep.unknownV16.push(k); continue; }
        let raw = null; try { raw = store.getItem(k); } catch (_) {}
        const b = v16Bytes(raw);
        const cap = k === V16_LS.TELE ? V16_TELE_MAX_BYTES : k === V16_LS.RIQ ? V16_RIQ_MAX_BYTES : V16_KEY_MAX_BYTES;
        if (b > cap) { rep.overCap.push(k + ' ' + b + 'B'); v16RemoveItem(store, k, rep); continue; }
        if (k === V16_LS.RIQ) { rep.riqBytes = b; continue; }   // v16.4.0: its own cap, outside the module total
        sizes.push([k, b]); total += b;
      }
    } catch (e) { rep.errors.push('scan: ' + (e && e.name || e)); }
    // Over the total budget: drop the largest non-tele module state first (each module re-inits from its defaults).
    sizes.sort((x, y) => y[1] - x[1]);
    for (const [k, b] of sizes) { if (total <= V16_TOTAL_MAX_BYTES) break; if (k === V16_LS.TELE) continue; v16RemoveItem(store, k, rep); rep.overCap.push(k + ' (total budget)'); total -= b; }
    rep.v16Bytes = total;

    // Step 5: DQS / SBO / drain quarantines: untouched by design.
    // Step 6: stamp and log. scriptVer is the existing v15 field (v15.3.1 rewrites it on a downgrade, which re-arms this).
    if (obs) {
      const prevMig = v16Plain(obs.v16mig) ? obs.v16mig : null;
      obs.scriptVer = version;
      obs.v16mig = { v: version, from: prev, at: now, n: (prevMig && Number(prevMig.n) || 0) + 1 };
      obsDirty = true;
    } else if (!obsR.present) {
      // Fresh install: write only the marker fields; v15/v16 loaders fill every other obs field from their defaults.
      v16SetItem(store, 'gdao:v15:obs', JSON.stringify({ scriptVer: version, v16mig: { v: version, from: 'none', at: now, n: 1 } }), rep);
    }
    if (obs && obsDirty) v16SetItem(store, 'gdao:v15:obs', JSON.stringify(obs), rep);
    rep.line = 'storage: migrated ' + prev + '\u2192' + version + ' | orderfail cleared ' + rep.orderfailCleared +
      ' | closures ids +' + rep.closureIdsSeeded + (rep.closFix ? ' | closures filled ' + rep.closFix.from + '\u2192' + rep.closFix.to : '') +
      ' | stale cancel backoff ' + rep.cancelFailsCleared + ' | tele ' + rep.teleAction + ' | v16 keys ' + rep.v16Bytes + ' B' +
      (rep.aliasesAdopted ? ' | aliases adopted ' + rep.aliasesAdopted : '') + (rep.overCap.length ? ' | over cap ' + rep.overCap.join(', ') : '') +
      (rep.errors.length ? ' | errors ' + rep.errors.length : '');
  } catch (e) {
    rep.errors.push('migrate: ' + (e && e.message || e));
    rep.line = 'storage: migration aborted (' + (e && e.message || e) + ') - v15 storage left as read';
  }
  return rep;
}

// Rollback contract audit (read-only). Copy Diag "Storage" line + G100/G58 gate: every v15 key still parses as the
// shape v15.3.1 expects, only canonical v16 keys exist, tele <= 24 KB.
function v16StorageAudit(store, etDayKeyFn, now) {
  const out = { ok: true, problems: [], v16Keys: [], teleBytes: 0 };
  for (const k of V15_LS_KEYS) {
    const r = v16ReadKey(store, k);
    if (r.present && !r.ok) { out.ok = false; out.problems.push(k + ' ' + r.err); }
  }
  const day = v16ReadKey(store, 'gdao:v15:day').val;
  if (day && day.closures !== undefined && (!v16Plain(day.closures) || !Array.isArray(day.closures.lifeH))) { out.ok = false; out.problems.push('day.closures shape'); }
  const obs = v16ReadKey(store, 'gdao:v15:obs').val;
  if (obs) for (const f of ['closedSeen', 'closureRing', 'cancelIds', 'cancelLog', 'fills24h', 'vanish', 'aucSettle', 'buyNowIds']) if (obs[f] !== undefined && !Array.isArray(obs[f])) { out.ok = false; out.problems.push('obs.' + f + ' not array'); }
  const canon = new Set(Object.values(V16_LS));
  const n = Number(store.length) || 0;
  for (let i = 0; i < n; i++) {
    const k = store.key(i);
    if (!k) continue;
    if (k.startsWith('gdao:v16:')) { out.v16Keys.push(k); if (!canon.has(k)) { out.ok = false; out.problems.push('unregistered ' + k); } }
    if (Object.prototype.hasOwnProperty.call(V16_LS_ALIASES, k)) { out.ok = false; out.problems.push('alias ' + k); }
  }
  const t = store.getItem(V16_LS.TELE);
  out.teleBytes = v16Bytes(t || '');
  if (out.teleBytes > V16_TELE_MAX_BYTES) { out.ok = false; out.problems.push('tele ' + out.teleBytes + ' B > 24 KB'); }
  void etDayKeyFn; void now;
  return out;
}

// ── cashSpendable hysteresis (M7 a + c) ──────────────────────────────────────────────────────────────────────────
// v15: the largest-open-order reserve is held only while regen < 4,400, so one tick at 4,399/4,400 swings
// cashSpendable by the whole Icon bid (2,301o) and placement flickers. v16: release at regen >= 4,400, re-arm only
// below 4,250. Same reservation rule, no flicker inside 4,250-4,399.
const CASH_RESV_RELEASE_REGEN = 4400;
const CASH_RESV_REARM_REGEN = 4250;
function v16OrbNum(x) {
  if (typeof x === 'number') return Number.isFinite(x) ? x : 0;
  const s = String(x == null ? '' : x).replace(/[\s,]/g, '').toLowerCase();
  const m = s.match(/^(-?\d+(?:\.\d+)?)(k)?$/);
  if (!m) return 0;
  return Number(m[1]) * (m[2] ? 1000 : 1);
}
// latch = { on: null|bool, flips, at }. null = first read: armed iff regen < release (v15-identical start).
function cashReserveLatch(latch, regen, now) {
  const r = Number(regen) || 0;
  if (latch.on !== true && latch.on !== false) { latch.on = r < CASH_RESV_RELEASE_REGEN; latch.at = now || 0; return latch.on; }
  if (latch.on && r >= CASH_RESV_RELEASE_REGEN) { latch.on = false; latch.flips = (latch.flips || 0) + 1; latch.at = now || 0; }
  else if (!latch.on && r < CASH_RESV_REARM_REGEN) { latch.on = true; latch.flips = (latch.flips || 0) + 1; latch.at = now || 0; }
  return latch.on;
}
// inp: { balance, regen, aucRes, openOrders, latch, now }. balance may be the passive raw number or HUD text.
function cashSpendableParts(inp) {
  const bal = Math.floor(v16OrbNum(inp.balance));
  const aucRes = Math.max(0, Math.floor(Number(inp.aucRes) || 0));
  let largest = 0;
  const oo = Array.isArray(inp.openOrders) ? inp.openOrders : [];
  for (let i = 0; i < oo.length; i++) { const p = Number(oo[i] && oo[i].price) || 0; if (p > largest) largest = p; }
  const on = cashReserveLatch(inp.latch, inp.regen, inp.now);
  const reserve = on ? largest : 0;
  return { bal, aucRes, largest, on, reserve, regen: Number(inp.regen) || 0, value: Math.max(0, bal - aucRes - reserve) };
}
function cashSpendableDiagLine(p) {
  const f = (n) => Math.round(Number(n) || 0).toLocaleString('en-US');
  const res = p.on ? 'reserve(' + f(p.largest) + ', armed: regen ' + f(p.regen) + ' < ' + f(CASH_RESV_RELEASE_REGEN) + ')'
    : 'reserve(skipped: regen\u2265' + f(CASH_RESV_RELEASE_REGEN) + ', re-arm <' + f(CASH_RESV_REARM_REGEN) + '; largest ' + f(p.largest) + ')';
  return 'cashSpendable = floor(bal) ' + f(p.bal) + ' \u2212 aucRes ' + f(p.aucRes) + ' \u2212 ' + res + ' = ' + f(p.value);
}
// In main.user.js (replaces v15 cashSpendable; orderAffordable / walletCoversCommitted / shortOrderBlocks unchanged):
//   function cashSpendableNow() { return cashSpendableParts({ balance: S.wallet.balance, regen: S.wallet.regen, aucRes: heldBidsNotInBalance(), openOrders: S.openOrders, latch: S.cashResv, now: Date.now() }); }
//   function cashSpendable() { return cashSpendableNow().value; }
//   Copy Diag (after the Wallet line):  L.push('   ' + cashSpendableDiagLine(cashSpendableNow()) + ' | reserve flips ' + (S.cashResv.flips || 0));

// (CommonJS export trailer stripped for userscript)


  // ===== v16 splice: dd19_parser_hardening_snippet.js =====
// ==== GachaGD v16.0.0 drop-in: passive parser hardening + free-telemetry module (Deep Dive 34, from Deep Dive 19) ====
// Paste inside the main IIFE in place of: the passive hook block, checkOutboundInterlock, isOpenBuyOrder,
// readActionBarBuyOrderCount, and the tick's [data-wallet] scrape. Delete those v15.3.1 bodies (no stacking).
// Network budget: this module calls the captured original exactly once (the hook passthrough) and never creates a request.
// After merge the script totals stay: hook passthrough + update check = 2 original calls; the rejecting API stub stays the only one.
// ctx: { S, diagCount, diagSelMiss, warn, AUC_NEVER_KEY, AUC_NEVER_UID, paidPacksOff, aucDayListFull,
//        noteOrderPost, noteOrderCancel, ingestLegacy, VERSION, doc, now, perfNow }
/* v16.0.0: createGdV16Parsers removed - not instantiated in this build (returns in v16.1 with its wiring) */
// ==== end v16.0.0 drop-in ====


  // ===== v16 splice: dd8_telemetry_v16_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════
// v16.0.0 TELEMETRY ENGINE (Deep Dive 8) - drop-in block for main.user.js
// Paste inside the userscript IIFE right after the DIAG helpers (after diagSale, ~L563 of v15.3.1).
// Zero network calls: every input is a reply the site already fetched (captured by ingestPassiveJson)
// or a timing the script itself measured. One localStorage key, hard-capped (TELE_MAX_BYTES), quota-safe.
// Depends on (all already in v15.3.1): S, cfg, lsRead, lsWrite, saveDay, etDayKey, BUY_BUCKETS, orderMatchesBucket,
// isTargetedOrder, diagTs, diagError, diagTrace, levelNameOf, modComboStr, sleep, aucEndsAt, aucIsOpen, ordersFresh,
// cashSpendable, drainBudget, heldBidsNotInBalance.
// ═══════════════════════════════════════════════════════════════════════════
const TELE_KEY = 'gdao:v16:tele';
const TELE_SCHEMA = 1;
const TELE_FILL_MAX = 50;            // per-fill ledger ring
const TELE_SALE_MAX = 50;            // per-SBO / DQS sale ledger ring
const TELE_SETTLED_MAX = 300;        // auction ids already settled (dedupe ring)
const TELE_MYBID_MAX = 40;           // auction ids the SCRIPT bid on (script vs manual attribution)
const TELE_PEND_MAX = 10;            // pending local snipe bids kept across a reload
const TELE_SLOT_DAYS = 8;            // per-bucket slot-hour days kept (7-day window + today)
const TELE_MAX_BYTES = 24000;        // hard cap on the serialized key (~24 KB of the ~5 MB origin quota)
const TELE_SLOT_DT_CAP_MS = 15 * 60000; // tick gaps above this are counted as unobserved, not as open time
// Latency histogram edges (ms). Counts per bin; percentiles are read from the cumulative histogram.
const TELE_LAT_EDGES = [50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000, 12000, 20000];
const TELE_STEPS = ['bo-tab', 'bo-row', 'search', 'exchange', 'auc-tile', 'auc-dialog', 'bid-confirm', 'order-confirm', 'orders-read', 'sell-confirm'];

function teleBlank() {
  return {
    v: TELE_SCHEMA,
    fills: [],        // [{t, id, b, m, it, lv, p, pts, ppo, ttf, src}]
    sales: [],        // [{t, r, nm, ra, ve, n, o, pts, cpo}]
    lat: {},          // step -> {h:[bins..], n, to, max, sum, lastAt}
    slot: {},         // dayKey -> bucketId -> {g, t, f, fg, ft, gap}
    slotAt: 0, slotSavedAt: 0,
    auc: { settled: [], myBids: [], pend: [] },
    rej: { d: '', c: {} },   // snipe reject reason codes for the ET day: code -> count
    rejSeen: {},             // auction id -> last code (bounded 200), so a lot is counted once per code per day
    persist: { ok: 1, fails: 0, lastBytes: 0, trims: 0, lastErr: '' },
  };
}
function teleSane(x) {
  const t = teleBlank();
  if (!x || typeof x !== 'object' || x.v !== TELE_SCHEMA) return t;
  if (Array.isArray(x.fills)) t.fills = x.fills.filter((f) => f && typeof f === 'object').slice(-TELE_FILL_MAX);
  if (Array.isArray(x.sales)) t.sales = x.sales.filter((f) => f && typeof f === 'object').slice(-TELE_SALE_MAX);
  if (x.lat && typeof x.lat === 'object') for (const k of Object.keys(x.lat)) {
    const s = x.lat[k];
    if (s && Array.isArray(s.h) && s.h.length === TELE_LAT_EDGES.length + 1) t.lat[k] = { h: s.h.map((v) => Math.max(0, Math.floor(Number(v) || 0))), n: Number(s.n) || 0, to: Number(s.to) || 0, max: Number(s.max) || 0, sum: Number(s.sum) || 0, lastAt: Number(s.lastAt) || 0 };
  }
  if (x.slot && typeof x.slot === 'object') for (const dk of Object.keys(x.slot).sort().slice(-TELE_SLOT_DAYS)) if (x.slot[dk] && typeof x.slot[dk] === 'object') t.slot[dk] = x.slot[dk];
  t.slotAt = Number(x.slotAt) || 0; t.slotSavedAt = Number(x.slotSavedAt) || 0;
  const a = x.auc || {};
  t.auc.settled = Array.isArray(a.settled) ? a.settled.map(String).slice(-TELE_SETTLED_MAX) : [];
  t.auc.myBids = Array.isArray(a.myBids) ? a.myBids.filter((b) => b && b.id !== undefined).slice(-TELE_MYBID_MAX) : [];
  t.auc.pend = Array.isArray(a.pend) ? a.pend.filter((b) => b && b.id !== undefined).slice(-TELE_PEND_MAX) : [];
  if (x.rej && typeof x.rej === 'object' && typeof x.rej.d === 'string' && x.rej.c && typeof x.rej.c === 'object') t.rej = { d: x.rej.d, c: x.rej.c };
  if (x.rejSeen && typeof x.rejSeen === 'object') { const ks = Object.keys(x.rejSeen).slice(-200); for (const k of ks) t.rejSeen[k] = String(x.rejSeen[k]); }
  if (x.persist && typeof x.persist === 'object') t.persist = Object.assign(t.persist, x.persist);
  return t;
}
let TELE = teleSane(lsRead(TELE_KEY, null));

// Bounded, quota-safe save. Trims the oldest half of the big rings until the payload fits TELE_MAX_BYTES,
// then hands it to the existing debounced lsWrite. A direct setItem probe runs at most once per 10 min so a
// QuotaExceededError (which lsWrite swallows) is detected and the rings are halved instead of failing silently.
let _teleProbeAt = 0;
function teleTrimOnce(t) {
  const half = (arr, min) => arr.slice(-Math.max(min, Math.floor(arr.length / 2)));
  t.fills = half(t.fills, 10); t.sales = half(t.sales, 10);
  t.auc.settled = half(t.auc.settled, 50);
  const days = Object.keys(t.slot).sort();
  if (days.length > 3) delete t.slot[days[0]];
  const rk = Object.keys(t.rejSeen); for (const k of rk.slice(0, Math.floor(rk.length / 2))) delete t.rejSeen[k];
  t.persist.trims = (t.persist.trims || 0) + 1;
}
function teleSave(now) {
  try {
    now = now || Date.now();
    let json = JSON.stringify(TELE);
    for (let i = 0; i < 6 && json.length > TELE_MAX_BYTES; i++) { teleTrimOnce(TELE); json = JSON.stringify(TELE); }
    TELE.persist.lastBytes = json.length;
    if (now - _teleProbeAt > 10 * 60000) {
      _teleProbeAt = now;
      try { localStorage.setItem(TELE_KEY, json); TELE.persist.ok = 1; }
      catch (e) {
        TELE.persist.fails = (TELE.persist.fails || 0) + 1; TELE.persist.ok = 0; TELE.persist.lastErr = String((e && e.name) || e).slice(0, 40);
        teleTrimOnce(TELE); teleTrimOnce(TELE);
        json = JSON.stringify(TELE);
        TELE.persist.lastBytes = json.length;
        try { localStorage.setItem(TELE_KEY, json); TELE.persist.ok = 1; } catch (_) { /* memory-only this session; Copy Diag shows persist FAIL */ }
        return;
      }
    }
    lsWrite(TELE_KEY, TELE);
  } catch (e) { try { diagError('tele-save', e); } catch (_) {} }
}

// ── 1. Per-fill ledger ──────────────────────────────────────────────────────
// Called from noteOrderFills (L696-709) once per order id with k new fills, and from noteOrderClosures for a filled
// closure the live path never saw (src 'close'). ttf = time-to-fill from the order's createdAt to the best fill time
// known: closedAt when the row has one (exact for qty-1 orders), else the detection time (an upper bound; src 'det').
function teleNoteFill(o, k, bucketId, ptsEach, now, src) {
  try {
    now = now || Date.now();
    const created = Date.parse(o.createdAt || o.created || '') || 0;
    const closed = Date.parse(o.closedAt || '') || 0;
    const at = closed > 0 && closed <= now ? closed : now;
    const price = Math.floor(Number(o.price) || 0);
    const item = String(o.item || '');
    const parts = item.split('|');
    const lv = parts[0] === 'plain' && parts[1] ? (levelNameOf(parts[1]) || parts[1]) : '';
    const mode = isTargetedOrder(o) ? 'T' : 'G';
    const id = o.id === undefined || o.id === null ? '' : String(o.id);
    const n = Math.max(1, Math.floor(Number(k) || 1));
    for (let i = 0; i < Math.min(n, 5); i++) {
      TELE.fills.push({ t: at, id, b: bucketId || '', m: mode, it: item.slice(0, 60), lv: String(lv).slice(0, 40), p: price,
        pts: Math.round(Number(ptsEach) || 0), ppo: price > 0 ? Math.round((Number(ptsEach) || 0) / price * 100) / 100 : 0,
        ttf: created > 0 ? Math.max(0, at - created) : -1, src: closed > 0 ? (src === 'close' ? 'close' : 'closedAt') : (src || 'det') });
    }
    if (TELE.fills.length > TELE_FILL_MAX) TELE.fills = TELE.fills.slice(-TELE_FILL_MAX);
    if (bucketId) teleSlotFill(bucketId, mode, n, at);
    teleSave(now);
  } catch (e) { try { diagError('tele-fill', e); } catch (_) {} }
}

// ── 2. Per-SBO / per-DQS sale ledger ────────────────────────────────────────
// Called next to every diagSale (L4075 SBO, L5130 DQS). cpo = points given up per orb gained (lower is better).
function teleNoteSale(route, card, n, orbs, pts, now) {
  try {
    now = now || Date.now();
    const o = Math.round(Number(orbs) || 0), p = Math.round(Number(pts) || 0);
    TELE.sales.push({ t: now, r: String(route), nm: String((card && (card.name || card.key)) || '?').slice(0, 40), ra: String((card && card.rarity) || '-'),
      ve: modComboStr((card && card.modifiers) || []) || 'standard', n: Math.max(1, Math.round(Number(n) || 1)), o, pts: p, cpo: o > 0 ? Math.round((p / o) * 1000) / 1000 : 0 });
    if (TELE.sales.length > TELE_SALE_MAX) TELE.sales = TELE.sales.slice(-TELE_SALE_MAX);
    teleSave(now);
  } catch (e) { try { diagError('tele-sale', e); } catch (_) {} }
}

// ── 3. Per-step UI wait latency histogram ───────────────────────────────────
function teleLat(step, ms, ok, now) {
  try {
    const k = String(step || 'other').slice(0, 16);
    const s = TELE.lat[k] || (TELE.lat[k] = { h: new Array(TELE_LAT_EDGES.length + 1).fill(0), n: 0, to: 0, max: 0, sum: 0, lastAt: 0 });
    const v = Math.max(0, Math.round(Number(ms) || 0));
    if (!ok) s.to++;
    else {
      let i = 0; while (i < TELE_LAT_EDGES.length && v > TELE_LAT_EDGES[i]) i++;
      s.h[i]++; s.n++; s.sum += v; if (v > s.max) s.max = v;
    }
    s.lastAt = now || Date.now();
  } catch (_) {}
}
// Percentile from the histogram: upper edge of the bin holding the q-th sample (capped at the observed max).
function teleLatPct(s, q) {
  if (!s || !(s.n > 0)) return null;
  const want = Math.max(1, Math.ceil(q * s.n));
  let c = 0;
  for (let i = 0; i < s.h.length; i++) { c += s.h[i]; if (c >= want) return i < TELE_LAT_EDGES.length ? Math.min(TELE_LAT_EDGES[i], s.max) : s.max; }
  return s.max;
}
// Drop-in replacement for waitFor (L2627-2635; delete the old one). The optional 3rd arg names the step;
// unnamed calls behave exactly as before.
async function waitFor(fn, timeoutMs, step) {
  const t0 = Date.now();
  const deadline = t0 + (timeoutMs || 8000);
  while (Date.now() < deadline) {
    const v = fn();
    if (v) { if (step) teleLat(step, Date.now() - t0, true); return v; }
    await sleep(150);
  }
  if (step) teleLat(step, Date.now() - t0, false);
  return null;
}

// ── 4. Per-bucket slot-hours & fill velocity ────────────────────────────────
// Time-weighted (not tick-counted): every scheduler tick adds the real elapsed time to each open, non-short order's
// bucket, split generic / targeted. Gaps above TELE_SLOT_DT_CAP_MS (tab asleep, long freeze) are booked as 'gap' so the
// denominator is never inflated by unobserved time; a reload continues from the persisted slotAt.
function teleSlotDay(dk) {
  if (!TELE.slot[dk]) {
    TELE.slot[dk] = {};
    const days = Object.keys(TELE.slot).sort();
    while (days.length > TELE_SLOT_DAYS) delete TELE.slot[days.shift()];
  }
  return TELE.slot[dk];
}
function teleSlotRow(day, bid) { return day[bid] || (day[bid] = { g: 0, t: 0, f: 0, fg: 0, ft: 0, gap: 0 }); }
function teleSlotSample(now) {
  try {
    now = now || Date.now();
    const last = Number(TELE.slotAt) || 0;
    TELE.slotAt = now;
    if (!(last > 0) || now <= last) return;
    const dt = now - last;
    const day = teleSlotDay(etDayKey(now));
    for (const o of (S.openOrders || [])) {
      if (!o || o.short === true) continue;
      const b = BUY_BUCKETS.find((y) => orderMatchesBucket(o, y));
      const row = teleSlotRow(day, b ? b.id : '?');
      if (dt > TELE_SLOT_DT_CAP_MS) { row.gap += dt; continue; }
      if (isTargetedOrder(o)) row.t += dt; else row.g += dt;
    }
    if (now - (Number(TELE.slotSavedAt) || 0) > 60000) { TELE.slotSavedAt = now; teleSave(now); }
  } catch (e) { try { diagError('tele-slot', e); } catch (_) {} }
}
function teleSlotFill(bid, mode, n, at) {
  const row = teleSlotRow(teleSlotDay(etDayKey(at)), bid);
  row.f += n; if (mode === 'T') row.ft += n; else row.fg += n;
}
// Fills per slot-hour over the last N ET days (today included). Returns per bucket {gH, tH, fg, ft, gapH, gRate, tRate}.
function teleVelocity(days) {
  const out = {};
  for (const dk of Object.keys(TELE.slot).sort().slice(-(days || 7))) {
    const d = TELE.slot[dk];
    for (const bid of Object.keys(d)) {
      const r = d[bid], o = out[bid] || (out[bid] = { gH: 0, tH: 0, fg: 0, ft: 0, gapH: 0 });
      o.gH += (Number(r.g) || 0) / 3600000; o.tH += (Number(r.t) || 0) / 3600000; o.gapH += (Number(r.gap) || 0) / 3600000;
      o.fg += Number(r.fg) || 0; o.ft += Number(r.ft) || 0;
    }
  }
  for (const bid of Object.keys(out)) { const o = out[bid]; o.gRate = o.gH > 0.25 ? o.fg / o.gH : null; o.tRate = o.tH > 0.25 ? o.ft / o.tH : null; }
  return out;
}

// ── 5. Auction settlement from GET /api/market/auctions/mine (already fetched by the Orders section) ──
// Live Market bundle (or(), Xn(), Jn(), Gn()): reply = { bids:[row], selling:[row], inBids, skew }.
//   selling row: { id, card, status 'open'|'sold'|'cancelled'|other, sold?, price, top (null = no bids), bids, endsAt, createdAt }
//   bids row:    { id, card, status, sold?, price, endsAt, myBid:{ status 'top'|'outbid'|..., amount } }
// The site shows a closed bid row as lost when myBid.status === 'outbid', otherwise myBid.status (top = won).
// Fee: the v15.3.0 fee note says auction sales pay 5% (min 1). VERIFY on the first live settlement against the wallet delta.
const AUC_SELL_FEE = (g) => Math.max(1, Math.ceil(g * 0.05));
function teleIsSettled(id) { return TELE.auc.settled.indexOf(String(id)) >= 0; }
function teleMarkSettled(id) { TELE.auc.settled.push(String(id)); if (TELE.auc.settled.length > TELE_SETTLED_MAX) TELE.auc.settled = TELE.auc.settled.slice(-TELE_SETTLED_MAX); }
function teleNoteScriptBid(auc, amt, now) {
  now = now || Date.now();
  const id = String(auc.id);
  const e = Number(aucEndsAt(auc));
  TELE.auc.myBids = TELE.auc.myBids.filter((b) => String(b.id) !== id).concat([{ id, a: Math.floor(amt), at: now }]).slice(-TELE_MYBID_MAX);
  TELE.auc.pend = TELE.auc.pend.filter((b) => String(b.id) !== id).concat([{ id, endsAt: Number.isFinite(e) ? e : now + 120000, a: Math.floor(amt), at: now, nm: String((auc.card && auc.card.name) || '').slice(0, 40) }]).slice(-TELE_PEND_MAX);
  const d = S.day;
  // v16.0.2: the snipe executor already counts this sent bid in S.day.aucSnipeBids; counting again doubled 'bids placed today'.
  d.aucSnipeBidVol = (Number(d.aucSnipeBidVol) || 0) + Math.floor(amt);
  saveDay();
  teleSave(now);
}
// Boot: restore still-running local bids so heldBidsNotInBalance() keeps reserving them after a reload.
function teleRestorePendingBids(now) {
  now = now || Date.now();
  TELE.auc.pend = TELE.auc.pend.filter((b) => Number(b.endsAt) > now - 60000);
  for (const b of TELE.auc.pend) {
    if (S.myAuctionBids.some((x) => x && String(x.id) === String(b.id))) continue;
    S.myAuctionBids.push({ id: b.id, status: 'open', endsAt: Number(b.endsAt), card: { name: b.nm }, myBid: { status: 'top', amount: b.a }, localPending: true, placedAt: Number(b.at) || now });
  }
}
// v16.1 (Pass 9 §49): own auction-lot settles with the wallet balance / pending at settle and on the first wallet read after it, so
// Copy Diag shows whether lot proceeds land in the balance or the refill queue (existing passive reads only).
function v161AucSettleNote(r, gross, net, now) {
  try {
    const w = S.wallet || {};
    const ea = typeof r.endsAt === 'number' ? r.endsAt : (Date.parse(r.endsAt || '') || 0);
    obsList('aucSettle', 20).push({ at: now, id: String(r.id), endsAt: ea, gross, net, bal: Math.floor(Number(w.balance) || 0), pend: Math.floor(Number(w.pending) || 0), wAt: Number(w.at) || 0, after: null });
    saveObs();
  } catch (_) { /* diag only */ }
}
function v161AucSettleWallet(now) {
  const a = S.obs && Array.isArray(S.obs.aucSettle) ? S.obs.aucSettle : null;
  const e = a && a.length ? a[a.length - 1] : null;
  if (!e || typeof e !== 'object' || e.after || !(now - Number(e.at) <= 30 * 60000)) return;
  const w = S.wallet || {};
  if (!(Number(w.at) > Number(e.wAt))) return;
  e.after = { at: now, bal: Math.floor(Number(w.balance) || 0), pend: Math.floor(Number(w.pending) || 0) };
  saveObs();
}
function teleIngestAuctionsMine(data, now) {
  const res = { sold: 0, unsold: 0, won: 0, lost: 0, net: 0, spent: 0 };
  try {
    now = now || Date.now();
    if (!data || typeof data !== 'object') return res;
    S.aucMineReads = (S.aucMineReads || 0) + 1;
    if (Number.isFinite(Number(data.skew))) S.aucSkew = Number(data.skew);
    if (data.inBids !== undefined) S.aucInBids = Number(data.inBids) || 0;
    const d = S.day;
    // v16.0.0 (G87): the reply carries our lots as selling[] or as auctions[] rows flagged mine:true.
    const sellingRows = Array.isArray(data.selling) ? data.selling : (Array.isArray(data.auctions) ? data.auctions.filter((x) => x && x.mine === true) : []);
    for (const r of sellingRows) {
      if (!r || r.id === undefined || r.status === 'open' || teleIsSettled('s:' + r.id)) continue;
      teleMarkSettled('s:' + r.id);
      if (r.status === 'sold') {
        const gross = Math.floor(Number(r.sold ?? (r.top && r.top.amount) ?? r.price) || 0);
        const net = Math.max(0, gross - AUC_SELL_FEE(gross));
        d.aucSoldN = (Number(d.aucSoldN) || 0) + 1;
        d.aucSoldGross = (Number(d.aucSoldGross) || 0) + gross;
        d.aucSoldOrbs = (Number(d.aucSoldOrbs) || 0) + net;
        res.sold++; res.net += net;
        diagTrace('aucList', 'settled SOLD ' + String((r.card && r.card.name) || r.id) + ' ' + gross + 'o gross, ~' + net + 'o net');
        v161AucSettleNote(r, gross, net, now);
      } else {
        d.aucUnsoldN = (Number(d.aucUnsoldN) || 0) + 1; res.unsold++;
        if (r.card) aucNoteUnsold(r.card, now);   // DD99 miss ladder
        diagTrace('aucList', 'settled ' + String(r.status || 'ended') + ' (no sale) ' + String((r.card && r.card.name) || r.id));
      }
    }
    for (const r of (Array.isArray(data.bids) ? data.bids : [])) {
      if (!r || r.id === undefined || r.status === 'open' || !r.myBid || teleIsSettled('b:' + r.id)) continue;
      teleMarkSettled('b:' + r.id);
      const mine = TELE.auc.myBids.find((b) => String(b.id) === String(r.id));
      const who = mine ? 'script' : 'manual';
      const won = r.status === 'sold' && r.myBid.status !== 'outbid';
      if (won) {
        const paid = Math.floor(Number(r.sold ?? r.myBid.amount ?? r.price) || 0);
        if (who === 'script') { d.aucSnipeWins = (Number(d.aucSnipeWins) || 0) + 1; d.aucSnipeSpent = (Number(d.aucSnipeSpent) || 0) + paid; }
        else { d.aucManualWins = (Number(d.aucManualWins) || 0) + 1; }
        res.won++; res.spent += paid;
        diagTrace('snipe', 'settled WON (' + who + ') ' + String((r.card && r.card.name) || r.id) + ' @ ' + paid + 'o');
      } else {
        if (who === 'script') d.aucSnipeLost = (Number(d.aucSnipeLost) || 0) + 1;
        res.lost++;
      }
      TELE.auc.pend = TELE.auc.pend.filter((b) => String(b.id) !== String(r.id));
    }
    if (res.sold || res.unsold || res.won || res.lost) { saveDay(); teleSave(now); }
  } catch (e) { try { diagError('tele-aucmine', e); } catch (_) {} }
  return res;
}

// ── 6. Snipe rejection reason codes (replaces the "below floor / over budget" catch-all) ──
// evaluateAuctionSnipe(auc, now, why) fills why.code; snipeRejectSummary counts codes per scan of the cache, and the
// scheduler path calls teleSnipeReject once per auction id per code per ET day for the persistent daily tally.
const SNIPE_WHY = {
  'mine': 'own listing', 'self-top': 'already top bidder', 'no-card': 'no card data', 'closed': 'closed',
  'win-early': 'not in bid window yet', 'win-late': 'too close to end', 'no-min': 'no min bid',
  'floor': 'min bid above floor ceiling', 'budget-reserve': 'affordable only without the largest-order reserve',
  'budget-bids': 'held auction bids use the cash', 'budget-drain': 'over the cap-guard drain budget', 'budget-cash': 'over wallet cash',
  'poolburn': 'drain lot would burn a generic pool level', 'trap': 'trap filter (bidders / extensions)',
};
function teleSnipeReject(auc, code, now) {
  try {
    const dk = etDayKey(now);
    if (TELE.rej.d !== dk) { TELE.rej = { d: dk, c: {} }; TELE.rejSeen = {}; }
    const id = String(auc && auc.id);
    if (TELE.rejSeen[id] === code) return;
    TELE.rejSeen[id] = code;
    const ks = Object.keys(TELE.rejSeen); if (ks.length > 200) for (const k of ks.slice(0, ks.length - 200)) delete TELE.rejSeen[k];
    TELE.rej.c[code] = (Number(TELE.rej.c[code]) || 0) + 1;
  } catch (_) {}
}
// Budget split used by the reject classifier: which part of cashSpendable() (L1596-1607) blocked the bid.
function teleBudgetCode(minBid, drain) {
  const bal = Math.floor(S.wallet.balance || 0);
  const held = heldBidsNotInBalance();
  const cash = cashSpendable();
  if (drain && minBid <= cash && minBid > drainBudget()) return 'budget-drain';
  if (minBid <= bal - held) return 'budget-reserve';   // only the largest-open-order hold-back (L1600-1605) blocked it
  if (minBid <= bal) return 'budget-bids';
  return 'budget-cash';
}

// ── 7. Auction scan state (one source of truth for auctionScanDue and Copy Diag "next") ──
// v15.3.1 Diag printed "next due" whenever the 5-8 min timer had passed, even while L4364 (orders not fresh) or the
// L4368 hold-back (a cached lot 2-10 min from its end) kept the scan from running.
// Scan hold-back (not the sniper window): a cached open lot ending 2-10 min out defers the Auctions re-read until 2 min before it ends.
const AUC_SCAN_HOLD_MIN_MS = 2 * 60000, AUC_SCAN_HOLD_MAX_MS = 10 * 60000;
function auctionScanState(now, aucNow) {
  const sc = S.aucScan || (S.aucScan = { at: 0, nextAt: 0, n: 0, ok: 0, last: '' });
  if (!cfg.aucSnipeOn || cfg.aucScanOn === false) return { due: false, why: 'off' };
  if (now < (sc.nextAt || 0)) return { due: false, why: 'timer', at: sc.nextAt };
  if (!ordersFresh(now)) return { due: false, why: 'held: orders not fresh' };
  const t = aucNow === undefined ? now : aucNow;
  const stale = now - (Number(S.auctionsAt) || 0) > 30 * 60000;
  if (!stale) {
    let soonest = Infinity;
    for (const a of (S.liveAuctions || [])) {
      if (!a || a.mine || !aucIsOpen(a, t)) continue;
      const left = aucEndsAt(a) - t;
      if (left >= AUC_SCAN_HOLD_MIN_MS && left <= AUC_SCAN_HOLD_MAX_MS && left < soonest) soonest = left;
    }
    if (soonest < Infinity) return { due: false, why: 'held: cached lot ends in ' + Math.round(soonest / 1000) + 's (hold-back)', at: t + soonest - AUC_SCAN_HOLD_MIN_MS };
  }
  return { due: true, why: 'read Auctions (Ending soon) - list read ' + (S.auctionsAt ? Math.round((now - S.auctionsAt) / 60000) + 'm ago' : 'never') };
}

// ── 8. Copy Diag section ────────────────────────────────────────────────────
function teleDiagLines(now) {
  const L = [];
  const pct = (s, q) => { const v = teleLatPct(s, q); return v === null ? '-' : v; };
  const fl = TELE.fills;
  const todayK = etDayKey(now);
  const fT = fl.filter((f) => etDayKey(f.t) === todayK);
  const ttfs = fl.filter((f) => f.ttf >= 0).map((f) => f.ttf).sort((a, b) => a - b);
  const med = ttfs.length ? ttfs[Math.floor(ttfs.length / 2)] : null;
  L.push('[Fill ledger] ring ' + fl.length + '/' + TELE_FILL_MAX + ' | today ' + fT.length + ' (G ' + fT.filter((f) => f.m === 'G').length + ' / T ' + fT.filter((f) => f.m === 'T').length + ')'
    + ' | median time-to-fill ' + (med === null ? '-' : Math.round(med / 60000) + 'm') + ' over ' + ttfs.length);
  for (const f of fl.slice(-12)) L.push('   ' + diagTs(f.t) + ' ' + f.m + ' ' + f.b + (f.lv ? ' ' + f.lv : '') + ' @' + f.p + 'o +' + f.pts + ' (' + f.ppo + '/o) ttf ' + (f.ttf >= 0 ? Math.round(f.ttf / 60000) + 'm' : '-') + ' [' + f.src + ']');
  const sl = TELE.sales, sT = sl.filter((x) => etDayKey(x.t) === todayK);
  const agg = (r) => { const a = sT.filter((x) => x.r === r); const o = a.reduce((s, x) => s + x.o, 0), p = a.reduce((s, x) => s + x.pts, 0); return r + ' ' + a.length + ' (+' + o + 'o -' + p + ' pts, ' + (o > 0 ? (p / o).toFixed(3) : '-') + ' pts/o cost)'; };
  L.push('[Sale ledger] ring ' + sl.length + '/' + TELE_SALE_MAX + ' | today in ring: ' + agg('SBO') + ' | ' + agg('DQS'));
  for (const x of sl.slice(-8)) L.push('   ' + diagTs(x.t) + ' ' + x.r + ' ' + x.nm + ' (' + x.ra + ' ' + x.ve + ') x' + x.n + ' +' + x.o + 'o -' + x.pts + ' (' + x.cpo + ' pts/o)');
  const steps = Object.keys(TELE.lat).sort((a, b) => TELE_STEPS.indexOf(a) - TELE_STEPS.indexOf(b));
  L.push('[UI latency] ' + (steps.length ? steps.map((k) => { const s = TELE.lat[k]; return k + ' n' + s.n + ' p50 ' + pct(s, 0.5) + ' p95 ' + pct(s, 0.95) + ' max ' + s.max + (s.to ? ' TO ' + s.to : ''); }).join(' | ') : 'no samples'));
  const v7 = teleVelocity(7), v1 = teleVelocity(1);
  const ids = Object.keys(v7).sort();
  L.push('[Slot velocity] fills per slot-hour, today / 7d (G = generic, T = targeted; gap = unobserved hours)');
  const f3 = (x) => (x === null || x === undefined ? '-' : x.toFixed(3));
  for (const bid of ids) {
    const a = v1[bid] || {}, b = v7[bid];
    L.push('   ' + bid.padEnd(13) + ' G ' + (a.gH || 0).toFixed(1) + 'h/' + (a.fg || 0) + 'f=' + f3(a.gRate) + ' | 7d ' + b.gH.toFixed(1) + 'h/' + b.fg + 'f=' + f3(b.gRate)
      + ' || T ' + (a.tH || 0).toFixed(1) + 'h/' + (a.ft || 0) + 'f=' + f3(a.tRate) + ' | 7d ' + b.tH.toFixed(1) + 'h/' + b.ft + 'f=' + f3(b.tRate) + (b.gapH > 0.05 ? ' | gap ' + b.gapH.toFixed(1) + 'h' : ''));
  }
  const d = S.day;
  L.push('[Auction settle] listings sold ' + (d.aucSoldN || 0) + ' (' + (d.aucSoldGross || 0) + 'o gross, ~' + (d.aucSoldOrbs || 0) + 'o net) unsold ' + (d.aucUnsoldN || 0)
    + ' | snipes bids ' + (d.aucSnipeBids || 0) + ' (bid volume ' + (d.aucSnipeBidVol || 0) + 'o) won ' + (d.aucSnipeWins || 0) + ' (' + (d.aucSnipeSpent || 0) + 'o paid) lost ' + (d.aucSnipeLost || 0)
    + ' | manual wins ' + (d.aucManualWins || 0) + ' | /auctions/mine reads ' + (S.aucMineReads || 0) + ' | server skew ' + (Number.isFinite(S.aucSkew) ? S.aucSkew + 'ms' : '-') + ' | pending local bids kept ' + TELE.auc.pend.length);
  L.push('[Snipe rejects today] ' + (Object.keys(TELE.rej.c).length ? Object.entries(TELE.rej.c).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + '=' + n).join('; ') : 'none'));
  L.push('[Telemetry store] ' + TELE_KEY + ' ' + (TELE.persist.lastBytes || 0) + ' B / cap ' + TELE_MAX_BYTES + ' | persist ' + (TELE.persist.ok ? 'ok' : 'FAIL (' + TELE.persist.lastErr + ')') + ' | quota fails ' + (TELE.persist.fails || 0) + ' | trims ' + (TELE.persist.trims || 0));
  return L;
}
// One compact machine-readable line for the 8-hour deep-dive parser (no card names; ~1-3 KB).
function teleDiagJson(now) {
  const v7 = teleVelocity(7);
  const lat = {};
  for (const k of Object.keys(TELE.lat)) { const s = TELE.lat[k]; lat[k] = [s.n, teleLatPct(s, 0.5), teleLatPct(s, 0.95), s.max, s.to]; }
  const vel = {};
  for (const b of Object.keys(v7)) { const o = v7[b]; vel[b] = [Math.round(o.gH * 100) / 100, o.fg, Math.round(o.tH * 100) / 100, o.ft]; }
  const d = S.day;
  return 'TELE_JSON ' + JSON.stringify({ v: TELE_SCHEMA, at: now, day: d.k, fills: d.orderFills || 0, ledger: TELE.fills.length, sales: TELE.sales.length, lat, vel,
    auc: [d.aucSoldN || 0, d.aucSoldOrbs || 0, d.aucUnsoldN || 0, d.aucSnipeBids || 0, d.aucSnipeWins || 0, d.aucSnipeSpent || 0, d.aucSnipeLost || 0], rej: TELE.rej.c, bytes: TELE.persist.lastBytes || 0 });
}

// ── 9. Closed-order timestamp (fixes "closures today: filled 36" vs 17 real fills) ──
// v15.3.1 L769 used closedAt || updatedAt || NOW. The /api/market/mine closed rows often carry no closedAt (the site's
// own Orders table renders closedAt ?? createdAt), so every undated historical row seen for the first time was booked as
// closing "now", i.e. today: on the v15.3.0 first boot (12:48 PM ET) 19 older closed rows landed in today's count and in
// the 7-day ring with a fake timestamp. Replacement for L768-769: never invent "now"; an undated row is dated by
// createdAt (the site's rule) and flagged, and only a real closedAt can put a row into today's closure counts.
function closureTimeOf(o, now) {
  const closed = Date.parse(o && o.closedAt || '') || 0;
  if (closed > 0) return { z: Math.min(now, closed), src: 'closedAt' };
  const upd = Date.parse(o && o.updatedAt || '') || 0;
  if (upd > 0) return { z: Math.min(now, upd), src: 'updatedAt' };
  const created = Date.parse(o && (o.createdAt || o.created) || '') || 0;
  if (created > 0) return { z: Math.min(now, created), src: 'createdAt' };
  return { z: 0, src: 'none' };
}
// Today's closure counter rule (replaces L775): a row counts toward today only when its close time is real
// (closedAt / updatedAt) and falls on today's ET day, or when it is undated but was still OPEN in an earlier read
// this ET day (we watched it close today). Everything else is history: ring only (if dated), never today's line.
function closureCountsToday(o, tz, now, openSeenToday) {
  if (tz.src === 'closedAt' || tz.src === 'updatedAt') return etDayKey(tz.z) === etDayKey(now);
  return !!(openSeenToday && openSeenToday.has(String(o.id)));
}

// ── 10. Snipe evaluation with reason codes (replaces L2317-2361; delete the old evaluateAuctionSnipe + snipeRejectSummary) ──
// Behavior is unchanged except (a) every rejection names its cause in why.code and (b) the B1 self-raise guard
// (never outbid our own top bid). Window constants stay at the v15.3.1 values here; the v16 builder sets them.


  // ===== v16 splice: dd57_diag_v16_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════
// v16.0.0 COMPACT COPY DIAG TELEMETRY (Deep Dive 57) - drop-in block for main.user.js
// Paste inside the userscript IIFE after the DIAG helpers (after diagTrace / diagSale, ~L563 of v15.3.1),
// create once:   const V16T = createGdV16DiagTelemetry({ ...wiring below... });
// Copy Diag:     in copyDiagText(), right after the [Surplus Drain] module line:
//                  safe('V16', () => { for (const l of V16T.lines(now)) L.push(l); });
// Scheduler:     in schedulerTick():  V16T.tick(now);   (regen cap / pin minutes + wasted regen orbs)
// lsWrite catch: V16T.noteQuotaError(key, e);           (DD27 F6: quota errors are no longer swallowed)
// Sniper:        on every attempt / bid / fail:  V16T.noteSnipe(leftSec, 'bid' | 'fail' | 'skip' | 'win');
//
// Contract: ZERO network calls (no fetch / XHR / GM_xmlhttpRequest anywhere in this block), no DOM clicks, no
// order / sale / cancel side effects. It only reads in-memory state through the ctx getters below and
// localStorage lengths (read-only for every key it does not own; legacy pre-v15 gdao_* keys are NEVER deleted).
// One owned key, gdao:v16:dtel (< 1 KB, quota-safe). Every line is "V16 <name>: k=v k=v ..." (<= 180 chars) so
// parse_diag_anomalies_v16.mjs can read it; a getter that is missing prints n/a, a getter that throws prints
// err=<msg> on its own line and never breaks the rest of Copy Diag.
// ═══════════════════════════════════════════════════════════════════════════
const V16T_SCHEMA = 'v16t1';
const V16T_KEY = 'gdao:v16:dtel';
const V16T_LINE_MAX = 180;
const V16T_LS_SCAN_MS = 5 * 60000;           // localStorage size scan at most every 5 min
const V16T_LS_QUOTA_CHARS = 5 * 1024 * 1024; // Firefox per-origin localStorage quota (~5 M chars)
const V16T_TICK_DT_CAP_MS = 2 * 60000;       // tick gaps above 2 min are unobserved (reload / sleep), never counted
const V16T_SNIPE_RING = 40;                  // last sniper attempts kept for the leftSec summary
const V16T_QUOTA_RL_MS = 60000;              // diagError('ls-quota') at most once a minute
const V16T_OWN_PREFIXES = ['gdao:v15:', 'gdao:v16:', 'gdao:contents:', 'gdo.', 'gdao:'];
const V16T_LEGACY_RE = /^gdao_/;             // pre-v15 keys (~0.77 M chars on l86s): report-only

/* v16.0.0: createGdV16DiagTelemetry removed - not instantiated in this build (returns in v16.1 with its wiring) */

// Reference wiring for main.user.js v16.0.0. Names marked [DDn] exist in that drop-in today; names marked [ADAPTER] are
// 4 one-line count helpers to add at merge time (they only read state the drop-ins already keep). Any getter that is not
// wired prints "n/a", and the parser flags V16_SOURCE_MISSING on a v16 build, so a wiring gap can never hide silently.
// const V16T = createGdV16DiagTelemetry({
//   now: () => Date.now(), etDayKey, lsRead, lsWrite, diagError, storage: window.localStorage,
//   src: {
//     wallet: () => ({ regen: S.wallet.regen, cap: REGEN_CAP, perHour: S.wallet.perHour, pinLine: DRAIN_ON_REGEN }),          // [v15.3.2]
//     lam: () => ({ lam24: computeLambda24(Date.now()), cap: recycleLossCap(Date.now()), capMin: LAM_CAP_MIN, capMax: LAM_CAP_MAX, // [DD2]
//                   unfunded: lamState().unfunded, gateOpenAt: lamState().gateOpenAt, aucListed: S.day.aucListed || 0, aucCap: AUC_DAY_CAP }),
//     regen: () => ({ regen: S.wallet.regen, cap: REGEN_CAP, pinFcstMin: regenForecast(Date.now(), FORECAST_HORIZON_MIN).pinMin,      // [DD9]
//                     prefund: diurnalPrefundActive(Date.now()) }),
//     fund: () => { const f = v16FundState(); return { cash: f.cash, regen2h: f.regen2h, held: f.held, largestOpen: f.largestOpen,     // [DD11]
//                   expSpend: f.expSpend, bridgeBuf: v16bWallet() - f.largestOpen, iconK: v16IconState().k }; },                       // [DD38] [DD11]
//     icon48: () => V16H.tgtIconKpi48h(Date.now()),   // [DD79] dd79_telemetry_helpers_snippet.js over DD16.5 S.tiKpi: { fills48, exp48, open, fillable, tgtMinOpen, unownedLeft }
//     snipe: () => ({ winLo: snipeWin().lo, winHi: snipeWin().hi, wins: S.day.snipeWins || 0, whale: V16H.whaleBadgeCounts(Date.now()) }), // [DD1] + [DD79] over DD22 badges
//     rival: () => { const r = V16H.obRivalClassCounts(Date.now()), cb = V16H.obCancelBudgetState(Date.now()); return r && cb ? Object.assign({}, r, { cancels: cb }) : null; }, // [DD79] x2
//   },
// });


  // ===== v16 splice: dd2_adaptive_cap_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════
// v16.0.0 ADAPTIVE λ24 LOSS CAP + STD-DUPE AUCTION HOLDBACK + SMART DAILY CLAIM (Deep Dive 35)
// Drop-in block for main.user.js (inside the userscript IIFE). Zero network calls: every input is state the script already
// holds (wallet, open orders, planSlots streams, S.day drain counters, passive /api/daily-orbs + /api/packs replies).
// REPLACES in v15.3.1 (delete the old bodies, paste these in their place):
//   selectDqsCandidates (L2166), selectSboCandidates (L2212), selectAuctionListCandidates (L2257),
//   dailyPackNotOffered (L4486), dailyDecision (L4495), executeDailyOrbs (L4515),
//   the '/api/daily-orbs' branch of the passive JSON hook (L1292-1301) -> ingestDailyOrbsReply(method, data, now, status).
// ADDS: lamTick(now) - call once per scheduler tick next to noteSlotSample(now); noteDailyPackOpened(now) - call in the
//   '/api/packs/daily/open' POST branch (L1304); lamDiagLine(now) - push into Copy Diag.
// DELETE: cfg.dqsDupeMaxLoss / DQS_DUPE_MAX_LOSS (superseded by recycleLossCap; the old 0.85 cfg value would clamp the cap).
// Depends on (all in v15.3.1): S, cfg, FISH_MAX_OPEN, AUC_NEVER_KEY, DQS_LAST_COPY_MAX_LOSS, ALLOW_LAST_COPY_DQS, SBO_DAY_CAP,
//   lsRead, lsWrite, etDayKey, etHour, utcDayKey, nextUtcMidnight, rnd, planSlots, committedOpenOrders, heldBidsNotInBalance,
//   recycleGateReason, rollDayIfNeeded, saveDay, protectReason, isZorin, isQuarantined, quickSellOrbs, plainItemKey,
//   printGroupKey, marginalCopyPts, modComboStr, sboNetFromGross, sellerNetKind, aucDayListFull, aucListQuarKey,
//   activeReinvestRate, aucEndsAt, agreeGate, dailyClaimBtn, dailyPackEntry, dailyPackListFresh, dailyPackOpenedToday,
//   pace, hpress, waitFor, txt, diagTs, diagCount, diagSkip, diagTrace, diagSelMiss, DIAG_SEL_MISS_RE, log.
// Hard locks untouched: Zorin (protectReason + isZorin on every sell path), Paid Packs OFF (daily pack path unchanged:
// free/daily:true/price 0 only), AUC_DAY_CAP via aucDayListFull, sell-only-to-fund (recycleGateReason on DQS/SBO; auction
// lane needs the gate open within the last 6 h), no Trade-in / bulk-SBO / Rules / P2P code.
// ═══════════════════════════════════════════════════════════════════════════

// ── A. λ24 orb shadow price and the adaptive recycle loss cap ──
const LAM_KEY = 'gdao:v16:lam24';
const LAM_DEFAULT = 0.86;            // drain pts/orb: value of a surplus orb when nothing is measured yet
const LAM_PRIOR_ORBS = 300;          // pseudo-orbs at LAM_DEFAULT so a few unmet orbs cannot swing the cap to 0.95 alone
const LAM_CAP_MARGIN = 0.25, LAM_CAP_MIN = 0.30, LAM_CAP_MAX = 0.95;
const LAM_R_MIN = 1.30, LAM_R_MAX = 2.20, LAM_R_COLD = 1.50, LAM_R_MIN_ORBS = 500;
const LAM_SLOT_RATE_DEFAULT = 0.058; // fills per slot-hour: 17 fills / 14.6 h / 20 slots (Dec 23 live)
const LAM_SLOT_RATE_MIN = 0.005, LAM_SLOT_RATE_MAX = 1.0;
const LAM_TICK_DT_CAP_MS = 120000;   // tick gaps above 2 min count as unobserved (reload / sleep), same as noteSlotSample
const LAM_BINS = 24, HOUR_MS = 3600000;
const AUC_GATE_WINDOW_MS = 6 * HOUR_MS; // auction listing only if the recycle gate (an empty slot needs funding) fired in 6 h
const AUC_LOSS_GATE_MAX = 0.55;         // v16 lock auctionSell.lossGate = min(0.55, recycleLossCap)
const SBO_LOSS_CAP_MAX = 0.85;          // v16 lock recycling.sboCap = min(0.85, dqsCap)
// Directional diurnal fill curve (Deep Dive 2/4): trough 0.62x at 5 AM ET, peak 1.43x at 1 PM ET, mean 1.0.
const LAM_DIURNAL = (() => {
  const raw = [];
  for (let h = 0; h < 24; h++) {
    const x = (h - 5 + 24) % 24;     // hours since the 5 AM trough
    raw.push(x <= 8 ? 0.62 + (1.43 - 0.62) * (x / 8) : 1.43 - (1.43 - 0.62) * ((x - 8) / 16));
  }
  const m = raw.reduce((a, b) => a + b, 0) / 24;
  return raw.map((v) => v / m);
})();

function lamBlank() { return { v: 1, bins: [], lastAt: 0, dayK: '', dO: 0, dP: 0, gateOpenAt: 0, unfunded: 0, savedAt: 0 }; }
function lamSane(x) {
  const t = lamBlank();
  if (!x || typeof x !== 'object' || x.v !== 1 || !Array.isArray(x.bins)) return t;
  t.bins = x.bins.filter((b) => b && Number.isFinite(b.h) && Number.isFinite(b.dO) && Number.isFinite(b.dP) && Number.isFinite(b.uO))
    .map((b) => ({ h: b.h, dO: Math.max(0, b.dO), dP: Math.max(0, b.dP), uO: Math.max(0, b.uO) })).slice(-LAM_BINS);
  for (const k of ['lastAt', 'dO', 'dP', 'gateOpenAt']) t[k] = Number.isFinite(Number(x[k])) ? Number(x[k]) : 0;
  t.dayK = typeof x.dayK === 'string' ? x.dayK : '';
  return t;
}
function lamState() { if (!S.lam) S.lam = lamSane(lsRead(LAM_KEY, null)); return S.lam; }
function lamSave(now, force) {
  const L = lamState();
  if (!force && now - (L.savedAt || 0) < 60000) return;
  L.savedAt = now;
  try { lsWrite(LAM_KEY, { v: 1, bins: L.bins, lastAt: L.lastAt, dayK: L.dayK, dO: L.dO, dP: L.dP, gateOpenAt: L.gateOpenAt }); } catch (_) {}
}
function lamBin(now) {
  const L = lamState(), h = Math.floor(now / HOUR_MS);
  L.bins = L.bins.filter((b) => b.h > h - LAM_BINS && b.h <= h);
  let b = L.bins.find((x) => x.h === h);
  if (!b) { b = { h, dO: 0, dP: 0, uO: 0 }; L.bins.push(b); L.bins.sort((p, q) => p.h - q.h); }
  return b;
}
// r: today's order pts/orb (ET day), clamped 1.30-2.20, 1.50 until 500 order orbs.
function lamOrderRate() {
  const o = Number(S.day && S.day.orderOrbs) || 0, p = Number(S.day && S.day.orderPts) || 0;
  if (o >= LAM_R_MIN_ORBS && p > 0) return Math.max(LAM_R_MIN, Math.min(LAM_R_MAX, p / o));
  return LAM_R_COLD;
}
// Learned fills per slot-hour of the planned stream (planSlots' own Bayesian lam), shaped by the ET hour.
function lamSlotRate(s, now) {
  const base = s && Number.isFinite(Number(s.lam)) && Number(s.lam) > 0 ? Number(s.lam) : LAM_SLOT_RATE_DEFAULT;
  return Math.max(LAM_SLOT_RATE_MIN, Math.min(LAM_SLOT_RATE_MAX, base)) * LAM_DIURNAL[etHour(now)];
}
// Planned empty slots (best score first, same plan as the recycle gate) that the spendable wallet cannot pay for right now.
function lamUnfundedSlots(now) {
  const free = effectiveMaxOpen(now) - S.openOrders.length;
  if (free <= 0) return [];
  let planned;
  try { planned = planSlots(now, true).D.filter((s) => !s.order && slotRoomFor(s, now) > 0).slice(0, free); } catch (_) { return []; }
  let room = Math.floor(S.wallet.balance || 0) - heldBidsNotInBalance() - committedOpenOrders();
  const out = [];
  for (const s of planned) {
    const bid = Math.round(Number(s.bid) || 0);
    if (!(bid > 0)) continue;
    if (room >= bid) { room -= bid; continue; }
    out.push({ id: s.bucket && s.bucket.id ? s.bucket.id : '?', bid, rate: lamSlotRate(s, now) });
  }
  return out;
}
// Once per scheduler tick: drain orbs/pts from the Cap Guard counters (delta, ET-day-roll safe), unfunded slot-time x
// learned fill rate x bid (unmet orbs), and the last time the recycle gate was open (an empty slot needed funding).
function lamTick(now) {
  const L = lamState();
  rollDayIfNeeded(now);
  const dk = S.day.k || etDayKey(now);
  const curO = Number(S.day.drainOrbs) || 0, curP = Number(S.day.drainPts) || 0;
  if (L.dayK !== dk) { L.dayK = dk; L.dO = 0; L.dP = 0; }   // new ET day: S.day counters restarted at 0
  const b = lamBin(now);
  const dO = Math.max(0, curO - L.dO), dP = Math.max(0, curP - L.dP);
  b.dO += dO; b.dP += dP; L.dO = curO; L.dP = curP;
  const dt = L.lastAt > 0 ? Math.max(0, Math.min(LAM_TICK_DT_CAP_MS, now - L.lastAt)) : 0;
  L.lastAt = now;
  const un = lamUnfundedSlots(now);
  L.unfunded = un.length;
  if (dt > 0) for (const u of un) b.uO += (dt / HOUR_MS) * u.rate * u.bid;
  let gate = 'x';
  try { gate = recycleGateReason(now); } catch (_) {}
  if (gate === '') L.gateOpenAt = now;
  lamSave(now, false);
  return { dO, dP, unfunded: un.length, uO: b.uO };
}
function lamTotals(now) {
  const L = lamState(), h = Math.floor(now / HOUR_MS);
  let dO = 0, dP = 0, uO = 0;
  for (const b of L.bins) if (b.h > h - LAM_BINS && b.h <= h) { dO += b.dO; dP += b.dP; uO += b.uO; }
  return { dO, dP, uO };
}
// λ24 = (drainOrbs24 x drainPpo24 + unmetOrbs24 x r + prior x 0.86) / (drainOrbs24 + unmetOrbs24 + prior); 0.86 cold.
function computeLambda24(now) {
  const t = lamTotals(now);
  const ppo = t.dO > 0 ? Math.max(0.30, Math.min(LAM_R_MAX, t.dP / t.dO)) : LAM_DEFAULT;
  const r = lamOrderRate();
  const lam = (t.dO * ppo + t.uO * r + LAM_PRIOR_ORBS * LAM_DEFAULT) / (t.dO + t.uO + LAM_PRIOR_ORBS);
  return Number.isFinite(lam) ? lam : LAM_DEFAULT;
}
function recycleLossCap(now) {
  return Math.max(LAM_CAP_MIN, Math.min(LAM_CAP_MAX, computeLambda24(now) - LAM_CAP_MARGIN));
}

// ── B. Std duplicate auction holdback (reserve auction-grade dupes from SBO/DQS; last copy and Zorin always kept) ──
// v16 param lock (recycling.holdback): Legendary Std Extreme/Impossible only (the 17 Extreme copies, Deep Dive 17/32); the
// Hard/Insane/Easy/Medium Legendary Std copies go back to DQS/SBO. Mythic Std: Extreme/Impossible only (Easy/Medium have no
// auction premium over SBO).
const AUC_HOLD_LEG_DIFFS = ['Extreme', 'Impossible'];
const AUC_HOLD_MYTH_DIFFS = ['Extreme', 'Impossible'];
// v16 param lock recycling.holdback.mythicFaFoil: Mythic foil / full-art copies are never DQS'd or sold to buy orders.
function mythicFaFoil(card) { if (!card || String(card.rarity || '').toLowerCase() !== 'mythic') return false; const m = card.modifiers ?? card.mods ?? []; return Array.isArray(m) && m.some((x) => x === 'foil' || x === 'holo' || x === 'full-art'); }
function aucHoldbackClass(card) {
  if (!card || !cfg.aucSellOn || cfg.aucHoldbackOn === false) return '';
  if (isZorin(card) || String(card.key) === AUC_NEVER_KEY) return '';
  if (card.signature || card.misprint || card.artistCopy) return '';
  if (aucMissesOf(card, Date.now()) >= AUC_MAX_MISSES) return '';   // DD99: 3 unsold lots -> back to DQS/SBO under the lambda cap
  if (modComboStr(card.modifiers ?? card.mods ?? []) !== '') return '';
  const rar = String(card.rarity || '').toLowerCase(), dif = String(card.difficulty || '');
  if (rar === 'legendary' && (!AUC_HOLD_LEG_DIFFS || AUC_HOLD_LEG_DIFFS.includes(dif))) return 'L';
  if (rar === 'mythic' && AUC_HOLD_MYTH_DIFFS.includes(dif)) return 'M';
  return '';
}
function aucHoldbackInventory() {
  const out = { L: 0, M: 0, prints: 0 };
  for (const v of S.holdingsByPrint.values()) {
    const c = v && v.card, n = Number(v && v.n) || 0;
    const k = aucHoldbackClass(c);
    if (!k || n < 2 || protectReason(c)) continue;
    out[k] += n - 1; out.prints++;
  }
  return out;
}

// ── C. Sell selectors (v15.3.1 bodies with the λ24 cap and the holdback) ──
function dqsCandidatePool(now) {
  if (!cfg.dqsOn || S.colPartial) return null;
  rollDayIfNeeded(now);
  if (S.day.dqsCopies >= DQS_DAY_COPY_CAP || S.day.dqsSessions >= DQS_DAY_SESS_CAP) return null;
  const gate = v161SellGate(now, 'dqs');
  if (gate.why) return null;
  if (now < (S.dqsNextAt || 0)) return null;
  const rRate = activeReinvestRate();
  const cap = recycleLossCap(now);
  const fundMode = gate.mode === 'fund';
  const maxDupeLoss = fundMode ? cap : Math.min(cap, gate.maxLoss);
  const maxLastLoss = Math.min(DQS_LAST_COPY_MAX_LOSS, Number(cfg.dqsLastCopyMaxLoss) || DQS_LAST_COPY_MAX_LOSS, cap);
  const cands = [];
  for (let i = 0; i < S.holdings.length; i++) {
    const c = S.holdings[i];
    if (protectReason(c, now) || isZorin(c)) continue;
    if (aucHoldbackClass(c) || mythicFaFoil(c)) continue;   // auction-grade Std dupe (4/day lane) / Mythic FA-foil (never recycled)
    if (isQuarantined('dqs:' + c.key + ':' + modComboStr(c.modifiers), now)) continue;
    const qs = quickSellOrbs(c, S.sellCfg);
    if (qs <= 0) continue;
    const itemKey = plainItemKey(c);
    const liveBid = S.marketBids && S.marketBids.items ? Number(S.marketBids.items[itemKey] || 0) : 0;
    if (liveBid > qs * 1.05) continue;
    const stackN = (S.holdingsByPrint.get(printGroupKey(c))?.n) || c.n;
    let sellQty = 0, totalLoss = 0;
    for (let k = stackN; k >= 1; k--) {
      const isLast = (k === 1);
      if (isLast && (!ALLOW_LAST_COPY_DQS || !fundMode)) break;   // v16.1: top-up / arbitrage never sell a last copy
      const loss = marginalCopyPts(c, k);
      if ((loss / qs) <= (isLast ? maxLastLoss : maxDupeLoss)) { sellQty++; totalLoss += loss; } else break;
    }
    if (sellQty > 0) {
      const totalOrbs = sellQty * qs;
      cands.push({ card: c, qty: sellQty, qs, totalOrbs, totalLoss, lossPerOrb: totalLoss / totalOrbs, netGainPts: totalOrbs * rRate - totalLoss, includesLast: (stackN - sellQty) === 0, cap });
    }
  }
  cands.sort((a, b) => (a.lossPerOrb - b.lossPerOrb) || (b.totalOrbs - a.totalOrbs));
  // v16.0.0 dead-sale guard: a session (the first DQS_SESSION_CANDS cands) runs only when its orbs make an empty slot affordable
  // now; otherwise the copies wait (regen keeps closing the gap, so the same sale later funds a slot instead of a dead balance).
  if (cands.length && fundMode) { const orbs = cands.slice(0, DQS_SESSION_CANDS).reduce((a, c) => a + c.totalOrbs, 0); if (!saleFundsSlot(now, orbs)) { saleHoldTrace('dqs', now, orbs); return null; } }
  return { cands, fundMode, need: fundMode ? 0 : Math.max(0, gate.target - gate.cash) };
}
function selectDqsCandidates(now) {
  const pool = dqsCandidatePool(now);
  if (!pool) return [];
  // v16.1 top-up / arbitrage: the session sells only the orbs the mode needs (cheapest loss first), never a bank that pins regen.
  if (pool.cands.length && !pool.fundMode) return v161TrimSession(pool.cands, pool.need);
  return pool.cands;
}
const DQS_SESSION_CANDS = 12;   // dqs_sell takes cands.slice(0, 12)
// v16.1: cut a DQS candidate list to the copies that raise need orbs. A session holds at most 12 cands and the day has 30 sessions,
// so each pick minimises loss/orb + V161_TRIM_SLOT_PTS / orbs raised (a 9o common no longer fills a slot a 120o copy could take:
// the old 0.05-band order spent whole sessions on 108-180o and could burn the day's DQS budget on one top-up).
const V161_TRIM_SLOT_PTS = 12;
function v161TrimSession(cands, need) {
  const out = [];
  const pool = cands.slice();
  let got = 0;
  while (got < need && out.length < DQS_SESSION_CANDS && pool.length) {
    const left = need - got;
    let bi = -1, bs = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const c = pool[i], qs = Math.max(1, Number(c.qs) || 0);
      const q = Math.max(1, Math.min(c.qty, Math.ceil(left / qs)));
      const sc = (Number(c.totalLoss) || 0) / Math.max(1, Number(c.totalOrbs) || 0) + V161_TRIM_SLOT_PTS / Math.max(1, Math.min(q * qs, left));
      if (sc < bs || (sc === bs && bi >= 0 && qs > pool[bi].qs)) { bs = sc; bi = i; }
    }
    if (bi < 0) break;
    const c = pool.splice(bi, 1)[0];
    const q = Math.max(1, Math.min(c.qty, Math.ceil(left / Math.max(1, c.qs))));
    const per = c.totalLoss / Math.max(1, c.qty);
    out.push(q === c.qty ? c : Object.assign({}, c, { qty: q, totalOrbs: q * c.qs, totalLoss: per * q, lossPerOrb: per / Math.max(1, c.qs), includesLast: false, netGainPts: q * c.qs * (Number(c.netGainPts) + c.totalLoss) / Math.max(1, c.totalOrbs) - per * q }));
    got += q * c.qs;
  }
  return out;
}
// v16.2.1: the DQS session handed to executeDqsBatch. Fund mode: the pool as before (needOrbs 0, no orb cap). Top-up / arbitrage:
// the v161TrimSession picks first (same order, same reduced quantities), then backup candidates - the rest of the pool in the same
// trim-score order, each with its full sellable quantity - up to DQS_SESSION_CANDS in all, so a pick whose row is not found, locked,
// ambiguous or list-only is replaced in the same session. executeDqsBatch stops at needOrbs and caps each pick to the orbs still needed.
function selectDqsBatch(now) {
  const pool = dqsCandidatePool(now);
  if (!pool || !pool.cands.length) return { cands: [], needOrbs: 0 };
  if (pool.fundMode) return { cands: pool.cands.slice(0, DQS_SESSION_CANDS), needOrbs: 0 };
  const head = v161TrimSession(pool.cands, pool.need);
  const idOf = (c) => c.card.key + ':' + modComboStr(c.card.modifiers);
  const used = new Set(head.map(idOf));
  const out = head.slice(0, DQS_SESSION_CANDS);
  // one entry per print: holdings can list the same print on several rows, and a backup that repeats a pick is no backup
  const seen = new Set(used);
  const rest = pool.cands.filter((c) => { const id = idOf(c); if (seen.has(id)) return false; seen.add(id); return true; });
  while (out.length < DQS_SESSION_CANDS && rest.length) {
    let bi = 0, bs = Infinity;
    for (let i = 0; i < rest.length; i++) {
      const c = rest[i], qs = Math.max(1, Number(c.qs) || 0);
      const sc = (Number(c.totalLoss) || 0) / Math.max(1, Number(c.totalOrbs) || 0) + V161_TRIM_SLOT_PTS / Math.max(1, Math.min(c.qty * qs, Math.max(1, pool.need)));
      if (sc < bs || (sc === bs && qs > rest[bi].qs)) { bs = sc; bi = i; }
    }
    out.push(rest.splice(bi, 1)[0]);
  }
  return { cands: out, needOrbs: pool.need };
}
// True when crediting +orbs to the wallet makes at least one ranked empty-slot buy order affordable (same orderAffordable test the
// scheduler uses). Pure what-if: S.wallet is restored before returning; no DOM, no network.
function saleFundsSlot(now, orbs) {
  const w = S.wallet, b0 = w.balance, n0 = w.nonRegen, add = Math.max(0, Math.floor(Number(orbs) || 0));
  if (!(add > 0)) return false;
  try { w.balance = (Number(b0) || 0) + add; if (Number.isFinite(Number(n0))) w.nonRegen = Number(n0) + add; return rankBuyOpportunities(now).some((x) => x.affordable); }
  catch (_) { return false; }
  finally { w.balance = b0; w.nonRegen = n0; }
}
let _saleHoldAt = 0;
function saleHoldTrace(kind, now, orbs) { if (now - _saleHoldAt < 10 * 60000) return; _saleHoldAt = now; diagCount(kind, 'holdNoSlot'); diagTrace(kind, 'hold: +' + Math.round(orbs) + 'o would fund no empty slot yet (dead-sale guard)'); }
function selectSboCandidates(now) {
  if (nearEtMidnight(now)) return [];   // DD119 F5
  if (!cfg.sboOn || S.colPartial) return [];
  rollDayIfNeeded(now);
  const gate = v161SellGate(now, 'sbo');
  if (S.day.sboCopies >= SBO_DAY_CAP || gate.why) return [];
  if (now < (S.sboNextAt || 0)) return [];
  const rRate = activeReinvestRate();
  const maxLossPerOrb = Math.min(SBO_LOSS_CAP_MAX, recycleLossCap(now), gate.mode === 'fund' ? Infinity : gate.maxLoss);   // v16 lock: SBO shares the λ24 cap, never above 0.85 (v16.1 top-up / arb: gate.maxLoss)
  const out = [];
  const sellable = S.sellable && Array.isArray(S.sellable.items) && (now - S.sellable.at) < 30 * 60000 ? S.sellable.items : null;
  if (!sellable) {
    for (let i = 0; i < S.holdings.length; i++) {
      const c = S.holdings[i];
      if (protectReason(c, now) || isZorin(c) || aucHoldbackClass(c) || mythicFaFoil(c)) continue;
      const n = (S.holdingsByPrint.get(printGroupKey(c)) || {}).n || c.n;
      if (n >= 2) return [{ probe: true, card: c, itemKey: plainItemKey(c), qs: quickSellOrbs(c, S.sellCfg) }];
    }
    return [];
  }
  for (const it of sellable) {
    if (!it || typeof it.item !== 'string' || !it.item.startsWith('plain|') || !it.card) continue;
    const key = String(it.item.split('|')[1] || ''), combo = String(it.item.split('|')[2] || '');
    const c = S.holdings.find((h) => plainItemKey(h) === it.item && String(h.key) === key && modComboStr(h.modifiers) === combo);
    if (!c || protectReason(c, now) || isZorin(c) || isZorin(it.card)) continue;
    if (aucHoldbackClass(c) || mythicFaFoil(c)) continue;
    if (isQuarantined('sbo:' + it.item, now)) continue;
    if (S.sboSoldAt && S.sboSoldAt[it.item] >= S.sellable.at) continue;
    if ((Number(it.count) || 0) < 2) continue;
    const stackN = (S.holdingsByPrint.get(printGroupKey(c)) || {}).n || c.n;
    if (!(stackN >= 2)) continue;
    const netBid = sboNetFromGross(it.sellNow);
    if (!(netBid > 0)) continue;
    const qs = quickSellOrbs(c, S.sellCfg);
    if (!(netBid > qs)) continue;
    const loss = marginalCopyPts(c, stackN), lossPerOrb = loss / netBid;
    if (lossPerOrb <= maxLossPerOrb) out.push({ card: c, itemKey: it.item, grossBid: Number(it.sellNow), netBid, qs, loss, lossPerOrb, netGainPts: netBid * rRate - loss });
  }
  out.sort((a, b) => (a.lossPerOrb - b.lossPerOrb) || (b.netGainPts - a.netGainPts));
  if (gate.mode !== 'fund') return out;   // v16.1 top-up: one card per action, the gate re-checks before every sell
  { const keep = out.filter((c) => c.probe || saleFundsSlot(now, c.netBid)); if (keep.length < out.length && !keep.length) saleHoldTrace('sbo', now, out[0].netBid); return keep; }   // v16.0.0 dead-sale guard
}
// DD99 (wired by DD130): 4/day auction SELLER lane, 24h lots in the 11:00-13:29 ET window, class-ref ladder, 3-miss release.

// 7-day class references (union.json sales history, Dec 16-23: legendary Std Extreme 3,446 sales median 311 / all-time 8,507
// median 325; mythic Std Extreme 10,512 sales median 1,840). Only classes with a proven auction market are listed.
const AUC_CLASS_REF = Object.freeze({ 'legendary|Extreme': 311, 'legendary|Impossible': 311, 'mythic|Extreme': 1840, 'mythic|Impossible': 1840 });
const AUC_LADDER = Object.freeze({ legendary: [1.45, 1.29, 1.13], mythic: [1.25, 1.15, 1.05] }); // start x ref by prior misses
const AUC_START_MAX_X = 2.0;                 // never start above 2x ref (72h/2x+ lots: 0/5 sold in the ended sample)
const AUC_MAX_MISSES = 3;                    // after 3 unsold lots the copy leaves the holdback for 7 days
const AUC_MISS_RELEASE_MS = 7 * 24 * 3600000;
const AUC_LIST_WIN = Object.freeze({ fromMin: 11 * 60, toMin: 13 * 60 + 30 }); // 24h lots listed 11:00-13:29 ET close 11:00-13:29 ET
const AUC_DURATION_LABEL = '24h';            // fail closed if the site's 24h button is missing (no 6h / 72h fallback)

function aucClassKey(card) {
  const rar = String(card && card.rarity || '').toLowerCase(), dif = String(card && card.difficulty || '');
  return rar + '|' + dif;
}
// Reference price: passive per-print quote (recentItemQuotes, already filled by passive /api/market/item reads) blended 50/50
// with the class ref and clamped to [0.85, 1.6] x class ref so one odd print sale cannot drive the start.
function auctionRef(card) {
  const cls = AUC_CLASS_REF[aucClassKey(card)];
  if (!cls) return 0;
  const q = S.recentItemQuotes && S.recentItemQuotes.get(plainItemKey(card));
  const own = q ? Number(q.sold > 0 ? q.sold : q.est) || 0 : 0;
  const ref = own > 0 ? 0.5 * own + 0.5 * cls : cls;
  return Math.round(Math.max(0.85 * cls, Math.min(1.6 * cls, ref)));
}
// Lowest start whose own auction net (sold at the start, 5% sale fee + 1% list fee, min 10) passes the loss gate AND the
// site-quote rule (net >= 1.2 x quick-sell). Legendary Std Extreme copy 2 (loss 177.1): 349. Copy 3 (loss 144.6): 326.
function aucGateMinStart(loss, qs, cap) {
  const need = Math.max(loss / cap, 1.2 * qs);
  let s = Math.max(1, Math.floor(need));
  while (sellerNetKind(s, 'auction', s) < need && s < 1e7) s++;
  return s;
}
function aucMissState() {   // DD130: persisted with S.obs (LS.OBS), bounded to 60 prints
  if (!S.obs.aucMiss || typeof S.obs.aucMiss !== 'object') S.obs.aucMiss = {};
  S.aucMiss = S.obs.aucMiss;
  return S.aucMiss;
}
function aucMissesOf(card, now) {
  const m = aucMissState()[printGroupKey(card)];
  if (!m) return 0;
  if (m.n >= AUC_MAX_MISSES && now - (m.at || 0) > AUC_MISS_RELEASE_MS) { delete aucMissState()[printGroupKey(card)]; return 0; }
  return m.n || 0;
}
// Call from the passive mine:true auction ingest (teleIngestAuctionsMine) when one of OUR lots ends unsold.
function aucNoteUnsold(card, now) {
  const k = printGroupKey(card), st = aucMissState();
  st[k] = { n: ((st[k] && st[k].n) || 0) + 1, at: now };
  const ks = Object.keys(st); if (ks.length > 60) { ks.sort((a, b) => (st[a].at || 0) - (st[b].at || 0)); for (const x of ks.slice(0, ks.length - 60)) delete st[x]; }
  saveObs();
}
function aucEtMinuteOfDay(now) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(now));
  const g = (t) => Number((p.find((x) => x.type === t) || {}).value);
  return g('hour') * 60 + g('minute');
}
function aucInListWindow(now) { const m = aucEtMinuteOfDay(now); return m >= AUC_LIST_WIN.fromMin && m < AUC_LIST_WIN.toMin; }

function selectAuctionListCandidates(now) {
  if (!cfg.aucSellOn || S.colPartial || aucDayListFull(now)) return [];
  if (nearEtMidnight(now)) return [];   // DD119 F5: 23:58-00:01 ET quiet band for capped disposals
  if (now < (S.aucListNextAt || 0)) return [];
  if (!aucInListWindow(now)) return [];                                         // DD99: closes land on the 11-13 ET bidder peak
  if (!(now - (lamState().gateOpenAt || 0) <= AUC_GATE_WINDOW_MS)) return [];   // sell only to fund empty slots (unchanged)
  const rRate = activeReinvestRate();
  const cap = Math.min(AUC_LOSS_GATE_MAX, recycleLossCap(now));
  const out = [], seen = new Set();
  for (let i = 0; i < S.holdings.length; i++) {
    const c = S.holdings[i];
    if (protectReason(c, now) || isZorin(c)) continue;
    const pk = printGroupKey(c);
    if (seen.has(pk)) continue;
    seen.add(pk);                                                               // max 1 lot per print per pass
    if (!aucHoldbackClass(c)) continue;                                         // only the proven classes (Std Extreme/Impossible)
    if (isQuarantined(aucListQuarKey(c), now)) continue;
    const stackN = (S.holdingsByPrint.get(pk)?.n) || c.n;
    if (!(stackN >= 2)) continue;                                               // last copy always kept
    const misses = aucMissesOf(c, now);
    if (misses >= AUC_MAX_MISSES) continue;                                     // released to the DQS/SBO pool (see aucHoldbackClass)
    const ref = auctionRef(c);
    if (!(ref > 0)) continue;
    const qs = quickSellOrbs(c, S.sellCfg);
    const loss = marginalCopyPts(c, stackN);
    const lad = AUC_LADDER[String(c.rarity || '').toLowerCase()] || AUC_LADDER.legendary;
    const floor = aucGateMinStart(loss, qs, cap);
    const startPrice = Math.round(Math.max(floor, Math.min(AUC_START_MAX_X * ref, lad[Math.min(misses, lad.length - 1)] * ref)));
    if (startPrice > AUC_START_MAX_X * ref) continue;                           // gate floor above 2x ref: no realistic buyer
    const netAtStart = sellerNetKind(startPrice, 'auction', startPrice);
    const lossPerOrb = loss / netAtStart;
    if (!(lossPerOrb <= cap) || !(netAtStart >= 1.2 * qs)) continue;
    out.push({ card: c, itemKey: plainItemKey(c), startPrice, ref, misses, netExpected: netAtStart, qs, loss, lossPerOrb, netGainPts: netAtStart * rRate - loss, held: aucHoldbackClass(c) });
  }
  out.sort((a, b) => (b.misses - a.misses) || (b.netGainPts - a.netGainPts));   // relists first, then best gain
  return out;
}

// ── D. Daily claims: smart Daily Orbs (fund an empty slot, hard 6:30 PM ET deadline), UTC claim day, D1-D6 fixes ──
const DAILY_DEADLINE_ET_H = 18, DAILY_DEADLINE_ET_M = 30;
const DAILY_DEADLINE_PRE_RESET_MS = 30 * 60000;
const DAILY_UNCONFIRMED_RECHECK_MIN = [2, 5];
const DAILY_PACK_BID_GRACE_MS = 90 * 60000, DAILY_PACK_BID_END_GAP_MS = 10 * 60000;
// ET wall-clock h:m on the ET calendar date of ts, as a timestamp (DST safe).
function etWallTs(ts, h, m) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date(ts));
  const g = (t) => Number(p.find((x) => x.type === t).value);
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'), g('second'));
  const off = asUtc - Math.floor(ts / 1000) * 1000;        // ET minus UTC (-5 h EST, -4 h EDT)
  return Date.UTC(g('year'), g('month') - 1, g('day'), h, m) - off;
}
// The claim for the current UTC day (resets 00:00 UTC = 7 PM EST / 8 PM EDT) must be in by the earlier of 6:30 PM ET on the
// reset's ET date and 30 min before the reset.
function dailyClaimDeadline(now) {
  const reset = nextUtcMidnight(now);
  return Math.min(reset - DAILY_DEADLINE_PRE_RESET_MS, etWallTs(reset - 1, DAILY_DEADLINE_ET_H, DAILY_DEADLINE_ET_M));
}
// D1 / D6: every per-claim-day counter rolls on the UTC day, never on the ET day, and never waits for a reload.
function dailyRollUtc(now) {
  const dd = S.daily, k = utcDayKey(now);
  if (dd.utcDay === k) return false;
  // v16.0.0: a Claim button first seen inside the new UTC day keeps its humanized delay (a first boot / reload no longer restarts it).
  dd.utcDay = k; dd.packTriedDay = k; dd.packFails = 0; dd.packStale = 0; dd.orbsFails = 0; dd.utcOrbs = 0; dd.utcPacks = 0;
  if (!(dd.claimSeenAt > 0 && dd.claimSeenAt <= now && utcDayKey(dd.claimSeenAt) === k)) dd.claimSeenAt = 0;
  if ((dd.orbsNextAt || 0) > now) dd.orbsNextAt = Math.min(dd.orbsNextAt, now + rnd(2, 20) * 60000);
  if ((dd.packNextAt || 0) > now + 20 * 60000) dd.packNextAt = now + rnd(2, 20) * 60000;
  return true;
}
// D3: the freshest SERVER read wins over the local stamp; a POST answer or a later GET claimed:true counts as claimed.
function dailyOrbsClaimedToday(now) {
  const dd = S.daily, k = utcDayKey(now);
  const srv = dd.orbs && dd.orbs.day === k ? dd.orbs : null;
  const localAt = dd.claimedAt > 0 && utcDayKey(dd.claimedAt) === k ? dd.claimedAt : 0;
  if (srv && srv.src === 'get' && (dd.orbsAt || 0) > localAt) return srv.claimed === true;
  if (localAt) return true;
  return !!(srv && srv.claimed === true);
}
// Smart claim: an empty planned slot the wallet cannot fund right now, and regen not near the cap.
function dailyNeedsOrbsNow(now) {
  if (S.colPartial || (S.wallet.regen || 0) >= 4200) return false;
  if (S.openOrders.length >= effectiveMaxOpen(now)) return false;
  return lamUnfundedSlots(now).length > 0;
}
// v16.0.0 (DD135): the ONE Daily Orbs rule (replaces DD35 / DD9 / DD100 R1). The streak claim is held at most 4 h after the 00:00 UTC
// reset (7 PM EST / 8 PM EDT) and never on a wallet read older than 10 min; inside that window it is claimed as soon as an empty slot
// needs funding or regen <= 3,000 with non-regen <= 500 (DD100 R1: the site spends non-regen first). The 6:30 PM ET deadline stays
// only as the last resort (it can no longer be reached by a hold).
const DAILY_HOLD_MAX_MS = 4 * HOUR_MS;
const DAILY_WALLET_FRESH_MS = 10 * 60000;
const DAILY_CLAIM_REGEN_MAX = 3000, DAILY_CLAIM_NONREGEN_MAX = 500;
function dailyHoldUntil(now) { return nextUtcMidnight(now) - 86400000 + DAILY_HOLD_MAX_MS; }
function dailyClaimWhy(now) {
  if (cfg.smartDailyOn === false) return 'claim now (smart claim off)';
  if (now >= dailyClaimDeadline(now)) return 'deadline ' + diagTs(dailyClaimDeadline(now)) + ' ET reached';
  if (now >= dailyHoldUntil(now)) return 'hold window over (reset + 4 h)';
  const w = S.wallet || {}, wAt = Number(w.at) || 0;
  if (!(wAt > 0) || now - wAt > DAILY_WALLET_FRESH_MS || !Number.isFinite(Number(w.regen))) return 'wallet read stale or unknown (never hold blind)';
  const regen = Number(w.regen), nonRegen = Number.isFinite(Number(w.nonRegen)) ? Number(w.nonRegen) : Math.max(0, (Number(w.balance) || 0) - regen);
  if (regen <= DAILY_CLAIM_REGEN_MAX && nonRegen <= DAILY_CLAIM_NONREGEN_MAX) return 'regen ' + Math.round(regen) + ' <= ' + DAILY_CLAIM_REGEN_MAX + ', non-regen ' + Math.round(nonRegen) + ' <= ' + DAILY_CLAIM_NONREGEN_MAX;
  if (dailyNeedsOrbsNow(now)) return 'an empty slot needs funding';
  return '';
}
function dailyPackNotOffered(now) {
  const dd = S.daily;
  dd.packNextAt = nextUtcMidnight(now) + rnd(2, 20) * 60000;   // D5: the pack cannot return before the UTC reset
  const why = 'Daily pack not offered in the pack list (already opened this UTC day) - recheck ' + diagTs(dd.packNextAt) + ' ET';
  if (dd.lastWhy !== why) diagTrace('daily', why);
  dd.lastWhy = why;
  diagCount('daily', 'notOffered');
}
// D4: live sniper bids hold the pack open, except in the last 90 min before the reset when no bid ends within 10 min.
// DD113: from 6:00 PM ET (and never later than 1 h before the UTC reset) a live auction bid can never block the free Daily pack.
function dailyPackDeadline(now) { const reset = nextUtcMidnight(now); return Math.min(reset - HOUR_MS, etWallTs(reset - 1, 18, 0)); }
function dailyPackBidsBlock(now) {
  const bids = Array.isArray(S.myAuctionBids) ? S.myAuctionBids : [];
  if (!bids.length) return false;
  if (now >= dailyPackDeadline(now)) return false;
  if (now < nextUtcMidnight(now) - DAILY_PACK_BID_GRACE_MS) return true;
  return bids.some((b) => { const e = aucEndsAt(b); return !Number.isFinite(e) || (e >= now && e - now <= DAILY_PACK_BID_END_GAP_MS); });
}
function dailyDecision(now) {
  if (!cfg.dailyOn || agreeGate()) return null;
  const dd = S.daily;
  dailyRestore(now);
  dailyRollUtc(now);
  if (!dailyOrbsClaimedToday(now) && now >= (dd.orbsNextAt || 0)) {
    const btn = dailyClaimBtn();
    const why = btn ? dailyClaimWhy(now) : '';
    if (btn && why) {
      const late = now >= dailyClaimDeadline(now);
      if (!dd.claimSeenAt) { dd.claimSeenAt = now; dd.claimDelay = (late ? rnd(5, 30) : rnd(20, 180)) * 1000; }
      if (now - dd.claimSeenAt >= dd.claimDelay) return { action: 'daily_orbs', why: 'claim free Daily Orbs (' + txt(btn).replace(/\s+/g, ' ').trim() + ') - ' + why };
    } else {
      dd.claimSeenAt = 0;
      if (btn) dd.lastWhy = 'Daily Orbs held: regen high and no slot needs funding (claims by ' + diagTs(dailyHoldUntil(now)) + ' ET at the latest)';
    }
  }
  if (!dailyPackBidsBlock(now) && now >= (dd.packNextAt || 0) && !dailyPackOpenedToday(now) && (dd.packFails || 0) < 4) {
    const pe = dailyPackEntry();
    if (!pe && dailyPackListFresh(now)) { dailyPackNotOffered(now); return null; }
    if (pe && pe.from > now) { dd.packNextAt = pe.from + rnd(60, 240) * 1000; dd.lastWhy = 'Daily pack available ' + diagTs(pe.from) + ' ET'; return null; }
    if (pe && !pe.free) { dd.packNextAt = now + 6 * 3600000; dd.lastWhy = 'Daily pack is not free (price ' + pe.raw.price + ') - skipped'; return null; }
    return { action: 'daily_pack', why: 'open the free Daily pack' };
  }
  return null;
}
// D2: success only on the server's answer (a 2xx POST /api/daily-orbs seen by the hook, or a newer GET claimed:true).
// A button that merely vanished (route change, re-render, dialog) is rechecked in 2-5 min. Backoff never passes the deadline.
async function executeDailyOrbs() {
  const dd = S.daily;
  const backoffAt = (mins) => {
    const t = Date.now(), dl = dailyClaimDeadline(t);
    const want = t + mins * 60000;
    return t < dl - 2 * HOUR_MS ? Math.min(want, dl) : Math.min(want, t + 5 * 60000);
  };
  const fail = (why) => {
    dd.orbsFails = (dd.orbsFails || 0) + 1;
    dd.orbsNextAt = backoffAt(dd.orbsFails <= 1 ? 15 : dd.orbsFails === 2 ? 30 : 120);
    dd.lastWhy = 'Daily Orbs: ' + why; diagSkip('daily', why); diagTrace('daily', 'Daily Orbs claim failed: ' + why);
    if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('daily', why);
    return false;
  };
  dailyRollUtc(Date.now());
  const btn = dailyClaimBtn();
  dd.orbsNextAt = backoffAt(15);
  if (!btn) { dd.claimSeenAt = 0; return fail('Claim button not found'); }
  const before = Date.now();
  await pace(400, 900);
  if (!(await hpress(btn))) return fail('Claim button not pressed');
  const confirmed = () => (dd.claimedAt >= before && dd.claimSrc === 'post') || (dd.orbs && dd.orbs.src === 'get' && dd.orbs.claimed === true && dd.orbsAt >= before);
  const ok = await waitFor(confirmed, 8000);
  dd.claimSeenAt = 0;
  if (!ok) {
    if (!dailyClaimBtn()) {
      const m = rnd(DAILY_UNCONFIRMED_RECHECK_MIN[0], DAILY_UNCONFIRMED_RECHECK_MIN[1] + 1);
      dd.orbsNextAt = Math.min(Date.now() + m * 60000, backoffAt(m));
      dd.lastWhy = 'Daily Orbs: button gone but no server confirmation - recheck ' + diagTs(dd.orbsNextAt) + ' ET';
      diagCount('daily', 'orbsUnconfirmed'); diagTrace('daily', dd.lastWhy);
      return false;
    }
    return fail('no server confirmation of the Daily Orbs claim');
  }
  dd.orbsFails = 0; dd.orbsNextAt = nextUtcMidnight(Date.now()) + rnd(2, 20) * 60000;
  dd.lastWhy = 'Daily Orbs claimed ' + diagTs(dd.claimedAt || Date.now()) + ' ET (server confirmed)';
  diagCount('daily', 'orbsClaimed');
  log('Claimed free Daily Orbs');
  return true;
}
// Replacement for the '/api/daily-orbs' branch of the passive hook. status: HTTP status of the page's own response.
function ingestDailyOrbsReply(method, data, now, status) {
  if (!data || typeof data !== 'object') return;
  const ok2xx = status === undefined || (Number(status) >= 200 && Number(status) < 300);
  const dd = S.daily;
  dailyRollUtc(now);
  if (method === 'GET' && typeof data.claimed === 'boolean' && ok2xx) {
    dd.orbs = { claimed: data.claimed, streak: Number(data.streak) || 0, amount: Number(data.amount) || 0, day: utcDayKey(now), src: 'get' };
    dd.orbsAt = now;
    // DD135: a claimed:true read 0-15 s after the UTC reset with no claim of ours this UTC day = the client clock is ahead of the server.
    if (data.claimed === true && now - (nextUtcMidnight(now) - 86400000) <= 15000 && !(dd.claimedAt > 0 && utcDayKey(dd.claimedAt) === utcDayKey(now))) { dd.skewSuspectAt = now; diagTrace('daily', 'SUSPECT stale claimed read right after the UTC reset (client clock ahead?) - a manual reload re-reads it'); diagCount('daily', 'skewSuspect'); }
  } else if (method === 'POST' && ok2xx && !data.error && data.claimed !== false) {
    dd.orbs = Object.assign({}, dd.orbs || {}, { claimed: true, day: utcDayKey(now), src: 'post' });
    dd.orbsAt = now; dd.claimedAt = now; dd.claimSrc = 'post';
    dd.utcOrbs = (Number(dd.utcOrbs) || 0) + 1;
    rollDayIfNeeded(now); S.day.dailyOrbs = (Number(S.day.dailyOrbs) || 0) + 1; saveDay();
    dailySave();
  }
}
function noteDailyPackOpened(now) { dailyRollUtc(now); S.daily.utcPacks = (Number(S.daily.utcPacks) || 0) + 1; dailySave(); }
// DD100 B2: the per-UTC-day claim state survives a reload (claimedAt / packOpenedAt / counters / fails), so a reload never re-claims
// blind and Copy Diag keeps the claim history. Only the current UTC day is restored.
let _dailyRestored = false;   // persisted inside LS.OBS (S.obs.daily): no new storage key
function dailySave() {
  const dd = S.daily;
  try { S.obs.daily = { v: 1, utcDay: dd.utcDay || utcDayKey(Date.now()), claimedAt: Number(dd.claimedAt) || 0, claimSrc: dd.claimSrc || '', packOpenedAt: Number(dd.packOpenedAt) || 0, utcOrbs: Number(dd.utcOrbs) || 0, utcPacks: Number(dd.utcPacks) || 0, packFails: Number(dd.packFails) || 0, packStale: Number(dd.packStale) || 0, orbsFails: Number(dd.orbsFails) || 0, streak: dd.orbs ? Number(dd.orbs.streak) || 0 : 0, at: Date.now() }; saveObs(); } catch (_) {}
}
function dailyRestore(now) {
  if (_dailyRestored) return;
  _dailyRestored = true;
  const p = S.obs && S.obs.daily;
  if (!p || typeof p !== 'object' || p.utcDay !== utcDayKey(now)) return;
  const dd = S.daily, n = (x) => (Number.isFinite(Number(x)) && Number(x) >= 0 ? Number(x) : 0);
  const inDay = (t) => n(t) > 0 && n(t) <= now + 60000 && utcDayKey(n(t)) === p.utcDay;
  dd.utcDay = p.utcDay; dd.packTriedDay = p.utcDay;
  if (inDay(p.claimedAt) && !(dd.claimedAt > p.claimedAt)) { dd.claimedAt = n(p.claimedAt); dd.claimSrc = String(p.claimSrc || ''); }
  if (inDay(p.packOpenedAt) && !(dd.packOpenedAt > p.packOpenedAt)) dd.packOpenedAt = n(p.packOpenedAt);
  dd.utcOrbs = Math.max(n(dd.utcOrbs), n(p.utcOrbs)); dd.utcPacks = Math.max(n(dd.utcPacks), n(p.utcPacks));
  dd.packFails = Math.min(4, Math.max(n(dd.packFails), n(p.packFails))); dd.packStale = Math.max(n(dd.packStale), n(p.packStale)); dd.orbsFails = Math.max(n(dd.orbsFails), n(p.orbsFails));
}

// ── E. Copy Diag line ──
function lamDiagLine(now) {
  const t = lamTotals(now), lam = computeLambda24(now), cap = recycleLossCap(now), inv = aucHoldbackInventory(), dd = S.daily;
  const gateAge = lamState().gateOpenAt ? Math.round((now - lamState().gateOpenAt) / 60000) + 'm ago' : 'never';
  return '[λ24 Cap] λ24 ' + lam.toFixed(3) + ' | cap ' + cap.toFixed(3) + ' | drain24 ' + Math.round(t.dO) + 'o @' + (t.dO > 0 ? (t.dP / t.dO).toFixed(2) : '-')
    + ' | unmet24 ' + Math.round(t.uO) + 'o @r ' + lamOrderRate().toFixed(2) + ' | unfunded slots ' + (lamState().unfunded || 0) + ' | recycle gate open ' + gateAge
    + ' | auction holdback ' + (inv.L + inv.M) + ' (' + inv.L + ' L / ' + inv.M + ' M Ext-Imp)'
    + ' | UTC claim day ' + (dd.utcDay || '-') + ' (resets 7 PM EST) orbs/packs ' + (dd.utcOrbs || 0) + '/' + (dd.utcPacks || 0)
    + ' | Daily Orbs ' + (dailyOrbsClaimedToday(now) ? 'claimed' : 'pending, deadline ' + diagTs(dailyClaimDeadline(now)) + ' ET');
}


  // ===== v16 splice: dd11_expected_spend_funding_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// v16.0.0 EXPECTED-SPEND FUNDING RULE + EXPECTED-SPEND DRAIN RESERVE + DYNAMIC 2->6 TARGETED ICON PORTFOLIO (Deep Dive 47)
// Drop-in block for main.user.js (inside the userscript IIFE). Zero network calls, zero DOM access: every input is state the
// script already holds (S.wallet, S.openOrders, planSlots/buildStreams lam + score, the existing cancel log).
//
// WHY (Deep Dive 11 + allocator stress test S4-4b/4d): the v15.2.4 rule "committed <= wallet + 2 h regen" with the drain floor
// "committed - 2 h regen" holds the balance above the 5,000 regen cap whenever the book commits more than ~7,400o, so regen
// PINS (I=2 Icons 40% pinned, I=6 78% pinned, 0 placements for 3 h in S4-4b). Open buy orders hold no orbs until they fill,
// so v16 funds the EXPECTED 2-hour spend of the book instead of its face value.
//
// REPLACES in v15.3.1 (delete the old bodies, paste these in their place):
//   drainReserve (L1554), drainBudget (L1557), walletCoversCommitted (L1581), orderAffordable (L1590).
//   planSlots (L2051) budget accounting: delete "let budget = ... fundingCapacity() ..." and the "cost > budget" check; the
//     funded plan now comes from v16RankFromStreams(now, bs) (lane-ordered, expected-spend funded, Icon-first).
//   rankBuyOpportunities (L2087) body -> return v16RankFromStreams(now, buildStreams(now)).opps;
// KEEPS unchanged: cashSpendable (snipes/drain buys spend immediately, so they still keep the largest open order payable),
//   fundingCapacity (diag), shortOrderBlocks, the shared cancel budget (cancelBudgetWhy), recycleGateReason, drainSurplus (diag).
// ADDS hooks:
//   - orderCancelPlan: after the targeted-outbid branch, before rebalance: const ic = v16IconShrinkCancelPlan(now, pl); if (ic) return ic;
//     (kind 'icon_shrink' -> same executor path, Orders-tab single-row verification, 10 min sell hold, noteCancelDone)
//   - Copy Diag: L.push(v16DiagLine(now));
// Depends on (all in v15.3.1): S, BUY_BUCKETS, orderMatchesBucket, isTargetedOrder, heldBidsNotInBalance, fundHorizonOrbs,
//   shortOrderBlocks, cancelBudgetWhy, cancelLogRecent, orderAgeMs, realOrderId, lsRead, lsWrite, DRAIN_OFF_REGEN, REGEN_CAP, FISH_MAX_OPEN,
//   streamPlaceable, isQuarantined.
// Hard locks untouched: generic leg-icon is never planned (lane 'icon' is targeted-only; a generic leg-icon stream is dropped
// with reason 'generic leg-icon OFF lock'), 1.35/o floor on every first-copy lane (bid <= floor(pts / 1.35) checked per
// candidate), FISH_MAX_OPEN 20, Zorin / Paid Packs / AUC_DAY_CAP / Trade-in / bulk-SBO / Rules / P2P code not touched.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════

// ── A. constants ──
const V16F_H = 2;                                  // expected-spend horizon, hours (= FUND_HORIZON_H)
const V16F_DRAIN_FLOOR = DRAIN_TARGET_REGEN;        // 4,250 (DD83: DD12 owns DRAIN_OFF_REGEN = 4,200; keep the 4,250 floor)
const V16F_PIN_CEIL = REGEN_CAP - 250;             // 4,750: the expected-spend part of the reserve never holds the balance at the cap
const V16F_ICON_BID = 2356, V16F_ICON_CEIL = 2451; // v16 lock (DD51): flat Icon ceiling 2,451 (walls 2,401 / 2,451)
const V16F_ICON_MIN = 2, V16F_ICON_MAX = 10;  // v16.1: 2 targeted Icons, up to 10 while cash + the duplicate quick-sell reserve funds them
const V16F_ICON_OPEN_BASE = 4000, V16F_ICON_OPEN_STEP = 2400; // v16.1: Icon #k (k >= 3) opens while cash >= 4,000 and cash + reserve >= 4,000 + 2,400 x (k - 3)
const V161_COVER_AHEAD_MAX = 22000;                // v16.1: open orders at most 22,000o ahead of cash (8 h regen + the duplicate reserve back them)
const V161_COVER_AHEAD_NOSALE = 3500;              // v16.1: 3,500o ahead when sales do not credit the balance (saleCreditDirect off)
const V161_COVER_H = 8;                             // v16.1 coverage: 8 h of regen
const V161_SALE_RESERVE_MAX = 20000;               // v16.1 coverage: duplicate quick-sell reserve cap
const V161_TOPUP_BUFFER = 1500;                    // v16.1 top-up (no Icon-size order open): one session refills to largest open order + 600 + 1,500
const V161_TOPUP_MIN_SALE = 300;                   // a band top-up raises >= 300o (regen covers smaller gaps); the next-fill top-up has no minimum
const V161_TOPUP_LOSS_MAX = 0.85;                  // top-up loss cap (pts lost per orb raised); an Icon fill earns ~1.72 pts/orb
const V161_ARB_MIN_SESS_LEFT = 6;                  // v16.1: arbitrage stops with < 6 DQS sessions left today (kept for top-ups)
const V16F_ICON_SHRINK_CASH = 2000;                // collapse to V16F_ICON_MIN only when cash < 2,000 (Deep Dive 11: 4,000 churns 6-7 cancels/day)
const V16F_ICON_REOPEN_MS = 2 * 3600000;           // after any dip under 2,000, no re-expansion for 2 h (kills the 1,999 <-> 2,100 flap)
const V16F_ICON_CANCEL_AFTER_MS = 120 * 60000;     // a collapse cancels extra Icons only after cash stayed < 2,000 for 2 h (sustained drought)
const V16F_HOLO_BID = 495, V16F_HOLO_SLOTS = 2;
const V16F_FA_BID = 540, V16F_FA_SLOTS = 2;
const V16F_STD_BID = 154, V16F_STD_MIN = 6, V16F_STD_MAX = FISH_BASE_OPEN + FISH_STD_OVERFLOW;   // v16.4.0: tracks the slot cap (42 at 48: core 4 + harvest ceiling 38)
const V163_ICON_REGEN_AT = 4400;                  // v16.3.0 (P1): regen at which the Icon target may go one above the cash ladder
const V163_ICON_REGEN_MAX = 6;                    // v16.3.0 (P1): ... up to 6 targeted Icons
const V163_CHEAP_COVER_MAX = 200;                 // v16.3.0 (P4): orders <= 200o count at expected 8 h spend in the coverage line
const V163_CHEAP_COVER_LAM = 0.085;               // v16.3.0 (P4): fills/h per cheap order (v16.1.0-v16.2.3 ring: 23 Standard fills in 273 slot-h)
// v16.4.0 (U4): the cheap-order lambda comes from the live em-leg-std KPI (fills per open slot-hour, S.obs.dd76Kpi) once it has >= 100
// slot-h, floored at 0.05; the 0.085 prior until then. The raw cap (cash + 22,000) is unchanged.
const V164_COVER_LAM_FLOOR = 0.05, V164_COVER_LAM_MIN_SLOT_H = 100;
function v164CheapCoverLam() {
  const k = S.obs && S.obs.dd76Kpi;
  const slotH = k && typeof k === 'object' ? Math.max(0, Number(k.slotMs) || 0) / 3600000 : 0;
  if (!(slotH >= V164_COVER_LAM_MIN_SLOT_H)) return V163_CHEAP_COVER_LAM;
  const f = Math.max(0, Math.floor(Number(k.fills) || 0)) / slotH;
  return Number.isFinite(f) ? Math.max(V164_COVER_LAM_FLOOR, f) : V163_CHEAP_COVER_LAM;
}
// v16.4.0 (U5): an own buy-order fill that closed <= 15 min ago with cash + its price >= 2,000 is a fill dip, not a drought.
const V164_ICON_DIP_GRACE_MS = 15 * 60000;
const V16F_FLOOR_PPO = 1.35;
// Per-order fills/hour when no live stream lam is known (Deep Dive 11 calibration: Holo 0.55/h and FA 0.20/h pool-shared
// over 2 orders, Icon ~2 fills/day over ~3 slots, em-leg-std ~2.4 fills/day over 8 slots, unknown generic 0.21/h).
const V16F_LAM = Object.freeze({ icon: 0.03, holo: 0.275, fa: 0.10, std: 0.0125, other: 0.21 });
const V16F_STATE_KEY = 'gdao:v16:iconAlloc';

// ── B. pure core (no S access; unit-tested directly) ──
function v16LaneOfBucketId(id, targeted) {
  if (id === 'leg-icon') return targeted ? 'icon' : 'icon-generic';
  if (id === 'em-leg-holo') return 'holo';
  if (id === 'em-leg-fa') return 'fa';
  if (id === 'em-leg-std') return targeted ? 'std' : 'other';
  return 'other';
}
function v16LamOr(lam, lane) {
  const v = Number(lam);
  return Number.isFinite(v) && v >= 0 ? Math.min(v, 5) : (V16F_LAM[lane] !== undefined ? V16F_LAM[lane] : V16F_LAM.other);
}
// Expected orbs the book spends in the next H hours: sum of price x min(qty left, lam x H). Each order spends at most its qty left.
function v16ExpectedSpend(book, H) {
  const h = H > 0 ? H : V16F_H;
  let s = 0;
  for (const b of book || []) {
    if (!b) continue;
    const q = Math.max(0, Number(b.qtyLeft === undefined ? 1 : b.qtyLeft) || 0);
    if (!(q > 0)) continue;
    s += (Number(b.price) || 0) * Math.min(q, v16LamOr(b.lam, b.lane) * h);
  }
  return Math.round(s);
}
// v16.3.0 (P4): coverage cost of an order: full price above 200o; at or below 200o its expected 8 h spend price x min(qty left, lam x 8 h).
function v16CoverCost(price, qtyLeft) {
  const p = Math.max(0, Number(price) || 0), q = qtyLeft === undefined ? 1 : Math.max(0, Number(qtyLeft) || 0);
  if (!(p > 0) || !(q > 0)) return 0;
  if (p > V163_CHEAP_COVER_MAX || cfg.coverageOn === false) return p * q;   // coverage off: the strict wallet rule counts every order in full
  return Math.round(p * Math.min(q, v164CheapCoverLam() * V161_COVER_H));
}
function v16CoverCostOf(o) { if (!o) return 0; const q = Math.max(1, Number(o.qty) || 1), f = Math.max(0, Number(o.filled) || 0); return v16CoverCost(Number(o.price) || 0, Math.max(0, q - f)); }
function v16RawCommitCap(cash) { return Math.floor(Number(cash) || 0) + V161_COVER_AHEAD_MAX; }   // v16.3.0 (P4): hard cap on raw committed
function v16CoverCommitted(book) { let s = 0; for (const b of book || []) if (b) s += v16CoverCost(b.price, b.qtyLeft === undefined ? 1 : b.qtyLeft); return Math.round(s); }
function v16LargestOpen(book) {
  let m = 0;
  for (const b of book || []) if (b && (b.qtyLeft === undefined || b.qtyLeft > 0)) m = Math.max(m, Number(b.price) || 0);
  return m;
}
// Expected-spend funding gate. A new order at bid (fill rate lamNew/h) may be placed iff
//   (1) cash >= largestSingleFill                                   (the next single fill is payable right now), and
//   (2) cash + 2 h regen >= largestSingleFill + expected2hBookSpend (open book + the new order).
// largestSingleFill = max(bid, largest open bid). cash = balance - auction bids not yet in the balance.
function v16FundingGate(st, bid, lamNew, lane) {
  const b = Number(bid) || 0;
  if (!(b > 0)) return { ok: false, why: 'no bid', single: 0, need: 0, have: 0 };
  const cash = Math.floor(Number(st.cash) || 0);
  const regen2h = Math.max(0, Number(st.regen2h) || 0);
  const single = Math.max(b, Number(st.largestOpen) || 0);
  const exp = Math.max(0, Number(st.expSpend) || 0) + Math.round(b * Math.min(1, v16LamOr(lamNew, lane || 'other') * V16F_H));
  const need = single + exp, have = cash + regen2h;
  if (cash < single) return { ok: false, why: 'cash ' + cash + 'o < largest single fill ' + single + 'o', single, need, have };
  // v16.1 coverage line (replaces the v16.0.1 wallet-covers-all rule; David Dec 24 12:32 PM ET: spare duplicates top the wallet up):
  // every open order + this one <= cash + coverExtra (8 h regen + the duplicate quick-sell reserve). Lines 1-2 keep the next fills payable.
  // v16.3.0 (P4): committed / this order count cheap (<= 200o) orders at expected 8 h spend; committedRaw keeps the hard cap raw <= cash + 22,000.
  if (st.committed !== undefined && st.committed !== null) {
    const com = Math.max(0, Math.floor(Number(st.committed) || 0)), cover = cash + Math.max(0, Math.floor(Number(st.coverExtra) || 0)), bc = v16CoverCost(b, 1);
    if (com + bc > cover) return { ok: false, why: 'open orders ' + com + 'o + this ' + bc + 'o > coverage ' + cover + 'o (wallet + 8 h regen + sale reserve)', single, need: com + bc, have: cover };
    if (st.committedRaw !== undefined && st.committedRaw !== null) { const raw = Math.max(0, Math.floor(Number(st.committedRaw) || 0)); if (raw + b > v16RawCommitCap(cash)) return { ok: false, why: 'hard cap: open orders ' + raw + 'o + this ' + b + 'o > cash ' + cash + 'o + ' + V161_COVER_AHEAD_MAX + 'o', single, need: raw + b, have: v16RawCommitCap(cash) }; }
  }
  if (have < need) return { ok: false, why: 'cash + 2 h regen ' + have + 'o < largest fill ' + single + ' + expected 2 h spend ' + exp + 'o', single, need, have };
  return { ok: true, why: '', single, need, have };
}
// Expected-spend drain reserve: max(4,250, largest open bid + expected 2 h book spend), the expected part capped at 4,750 so the
// reserve itself can never hold the balance at the 5,000 regen cap; never below live auction bids + the largest open bid.
function v16DrainReserveCore(st) {
  const held = Math.max(0, Number(st.held) || 0), big = Math.max(0, Number(st.largestOpen) || 0), exp = Math.max(0, Number(st.expSpend) || 0);
  return Math.max(V16F_DRAIN_FLOOR, Math.min(V16F_PIN_CEIL, held + big + exp), held + big);
}
// Dynamic Icon slot target with hysteresis. st: { cash, regen2h, k, shrunkAt, lowSince, now }.
// Returns { k, shrunkAt, lowSince, shrinking, why }. The target drops to 2 the moment cash < 2,000 (extras are not re-placed as they
// fill); open extras are cancelled only once cash has stayed < 2,000 for 2 h. Every dip restarts the 2 h re-open cooldown.
function v16IconOpenNeed(slot) { return V16F_ICON_OPEN_BASE + V16F_ICON_OPEN_STEP * (slot - 3); }
function v16IconTargetCore(st) {
  const now = Number(st.now) || 0;
  const cash = Math.floor(Number(st.cash) || 0);
  const power = cash + Math.max(0, Math.floor(Number(st.iconReserve) || 0));   // v16.1: cash + the duplicate quick-sell reserve (0 without direct sale credit)
  let k = Math.min(V16F_ICON_MAX, Math.max(V16F_ICON_MIN, Math.floor(Number(st.k) || V16F_ICON_MIN)));
  let shrunkAt = Number(st.shrunkAt) || 0;
  if (cash < V16F_ICON_SHRINK_CASH) {
    // v16.4.0 (U5): fill-dip grace - our own fill paid just now (<= 15 min) pulled cash under 2,000 and cash + that fill's price is >= 2,000:
    // hold the pre-fill target, no collapse and no shrunkAt stamp. A real drought / flap (no recent own fill) still collapses as before.
    const lf = st.lastFill && typeof st.lastFill === 'object' ? st.lastFill : null;
    const lfAt = lf ? Number(lf.at) || 0 : 0, lfP = lf ? Math.floor(Number(lf.price) || 0) : 0;
    if (lfAt > 0 && now >= lfAt && now - lfAt <= V164_ICON_DIP_GRACE_MS && cash + lfP >= V16F_ICON_SHRINK_CASH) {
      return { k, shrunkAt, lowSince: 0, shrinking: false, grace: true, why: 'fill-dip grace: own fill ' + lfP + 'o ' + Math.round((now - lfAt) / 60000) + 'm ago, cash ' + cash + 'o + fill >= ' + V16F_ICON_SHRINK_CASH + ' -> hold ' + k + ' Icons' };
    }
    const lowSince = Number(st.lowSince) > 0 ? Number(st.lowSince) : now;
    return { k: V16F_ICON_MIN, shrunkAt: now, lowSince, shrinking: true, why: 'cash ' + cash + 'o < ' + V16F_ICON_SHRINK_CASH + ' -> Icons collapse to ' + V16F_ICON_MIN };
  }
  if (shrunkAt && now - shrunkAt < V16F_ICON_REOPEN_MS) return { k, shrunkAt, lowSince: 0, shrinking: false, why: 'hold ' + k + ' (re-open cooldown ' + Math.ceil((V16F_ICON_REOPEN_MS - (now - shrunkAt)) / 60000) + 'm)' };
  // v16.1: the target follows cash + reserve both ways (a lower target only stops re-placing; open extras are cancelled only by the
  // sustained cash < 2,000 collapse). Icon #3 also needs cash >= 4,000 itself.
  k = V16F_ICON_MIN;
  while (k < V16F_ICON_MAX && cash >= V16F_ICON_OPEN_BASE && power >= v16IconOpenNeed(k + 1)) k++;
  // v16.3.0 (P1): while regen >= 4,400 (orbs would spill into Surplus Drain at ~1.06/o), one Icon above the ladder and above the Icons
  // already open, up to 6, when cash >= one Icon bid and coverage room (cash + coverage - committed) >= one Icon bid. A lower target later
  // only stops re-placing (open Icons are never cancelled by it); the cash < 2,000 collapse and the 2 h re-open cooldown come first.
  const regen = Math.floor(Number(st.regen) || 0);
  if (regen >= V163_ICON_REGEN_AT && k < V163_ICON_REGEN_MAX && cash >= V16F_ICON_BID) {
    const room = Math.floor(Number(st.coverRoom) || 0), open = Math.max(0, Math.floor(Number(st.iconOpen) || 0));
    const kr = Math.min(V163_ICON_REGEN_MAX, Math.max(k, open) + (room >= V16F_ICON_BID ? 1 : 0));
    if (kr > k) return { k: kr, shrunkAt, lowSince: 0, shrinking: false, why: 'regen ' + regen + ' >= ' + V163_ICON_REGEN_AT + ': ' + kr + ' Icons (cash ladder ' + k + ', ' + open + ' open, coverage room ' + room + 'o)' };
  }
  return { k, shrunkAt, lowSince: 0, shrinking: false, why: k > V16F_ICON_MIN ? 'cash ' + cash + 'o + reserve ' + (power - cash) + 'o funds ' + k + ' Icons' : 'base ' + V16F_ICON_MIN + ' Icons' };
}
const v16FloorOk = (bid, pts) => !(Number(pts) > 0) || bid <= Math.floor(Number(pts) / V16F_FLOOR_PPO);

// Full 20-slot plan. inp: { now, cash, regen2h, held, slots (FISH_MAX_OPEN), open: [{lane, price, lam, qtyLeft, key}],
//   iconCands / holoCands / faCands / stdCands: [{key, bid, lam, pts, score}] (best first; holo/fa generic specs),
//   iconState: { k, shrunkAt, fills: [ts] } }.
// Lanes in priority order: Icon (2 first, then #3..#10 as cash + reserve allow) -> Holo 2x495 -> FA 2x540 -> em-leg-std 6-8 @154 filler.
// Every planned placement is added to a virtual book before the next is evaluated; while the Icon lane wants an order it cannot
// place yet, that order sits in the virtual book too, so no lower lane can take the funding or the slot an Icon needs.
function v16AllocatePlan(inp) {
  const now = Number(inp.now) || 0;
  const book = (inp.open || []).filter((b) => b && (b.qtyLeft === undefined || b.qtyLeft > 0)).map((b) => Object.assign({}, b));
  const cnt = (lane) => book.filter((b) => b.lane === lane).length;
  const st0 = inp.iconState || {};
  const tgt = v16IconTargetCore({ cash: inp.cash, regen2h: inp.regen2h, coverExtra: inp.coverExtra, iconReserve: inp.iconReserve, k: st0.k, shrunkAt: st0.shrunkAt, lowSince: st0.lowSince, now, lastFill: inp.lastFill });
  const out = { iconTarget: tgt.k, iconWhy: tgt.why, shrinking: tgt.shrinking, shrunkAt: tgt.shrunkAt, lowSince: tgt.lowSince, placements: [], blocked: [], iconCancel: 0 };
  let free = Math.max(0, (Number(inp.slots) || 20) - book.length);
  const iconOpen = cnt('icon');
  const iconWant = Math.max(0, tgt.k - iconOpen);
  if (tgt.shrinking && iconOpen > V16F_ICON_MIN && now - tgt.lowSince >= V16F_ICON_CANCEL_AFTER_MS) out.iconCancel = iconOpen - V16F_ICON_MIN;
  const used = new Set(book.map((b) => b.key).filter(Boolean));
  const state = () => ({ cash: inp.cash, regen2h: inp.regen2h, coverExtra: inp.coverExtra, largestOpen: v16LargestOpen(book), expSpend: v16ExpectedSpend(book), committed: book.reduce((a, b) => a + (Number(b.price) || 0) * Math.max(1, Number(b.qtyLeft) || 1), 0) });
  const tryPlace = (lane, c) => {
    if (free <= 0) { out.blocked.push({ lane, key: c.key, why: 'no free slot' }); return false; }
    const g = v16FundingGate(state(), c.bid, c.lam, lane);
    if (!g.ok) { out.blocked.push({ lane, key: c.key, why: g.why }); return false; }
    out.placements.push({ lane, key: c.key, bid: c.bid, lam: c.lam });
    book.push({ lane, key: c.key, price: c.bid, lam: c.lam, qtyLeft: 1, planned: true });
    used.add(c.key); free--;
    return true;
  };
  // 1. Icons (targeted only, exact unowned prints, <= ceiling, <= floor(pts / 1.35); no pace cap - DD51 hardPacingCap none).
  let iconPending = 0;
  if (iconWant > 0) {
    {
      const cands = (inp.iconCands || []).filter((c) => c && c.isGenericStream !== true && !used.has(c.key) && c.bid > 0 && c.bid <= V16F_ICON_CEIL && v16FloorOk(c.bid, c.pts));
      let placed = 0;
      for (const c of cands) {
        if (placed >= iconWant) break;
        if (tryPlace('icon', c)) placed++;
        else break; // the best Icon is not fundable now: hold its funding + slot, never skip to a lower lane's benefit
      }
      // Wanted Icons not placeable yet (funding or slot) are reserved in the virtual book so lower lanes never take their funding or slot.
      const short = iconWant - placed;
      if (short > 0 && cands.length > placed) {
        iconPending = Math.min(short, cands.length - placed, free);
        for (let i = 0; i < iconPending; i++) book.push({ lane: 'icon', key: '(reserved Icon ' + (i + 1) + ')', price: V16F_ICON_BID, lam: V16F_LAM.icon, qtyLeft: 1, virtual: true });
        free = Math.max(0, free - iconPending);
      }
    }
  }
  // Headroom: slots the Icon lane still wants (its live target) are never handed to the filler lane.
  const iconHeadroom = Math.max(0, tgt.k - cnt('icon'));
  // 2-3. Holo 2x495, FA 2x540 (generic streams; the cand list carries one entry per order to place).
  for (const [lane, cap, cands] of [['holo', V16F_HOLO_SLOTS, inp.holoCands], ['fa', V16F_FA_SLOTS, inp.faCands]]) {
    for (const c of cands || []) {
      if (cnt(lane) >= cap) break;
      if (!c || !(c.bid > 0) || !v16FloorOk(c.bid, c.pts)) continue;
      if (!tryPlace(lane, c)) break;
    }
  }
  // 4. em-leg-std filler: 6-8 slots, only inside slots the Icon lane can never need, and never if it breaks an Icon's funding.
  const stdCap = Math.max(V16F_STD_MIN, Math.min(V16F_STD_MAX, (Number(inp.slots) || 20) - Math.max(tgt.k, cnt('icon')) - V16F_HOLO_SLOTS - V16F_FA_SLOTS));
  for (const c of inp.stdCands || []) {
    if (cnt('std') >= stdCap) break;
    if (!c || used.has(c.key) || !(c.bid > 0) || !v16FloorOk(c.bid, c.pts)) continue;
    if (free - 1 < iconHeadroom) { out.blocked.push({ lane: 'std', key: c.key, why: 'slot reserved for Icon growth (' + iconHeadroom + ')' }); break; }
    if (!tryPlace('std', c)) break;
  }
  out.book = book; out.reserved = iconPending;
  out.expSpend = v16ExpectedSpend(book.filter((b) => !b.virtual));
  return out;
}

// ── C. live wrappers (read S; replace the v15.3.1 bodies) ──
function v16Cash() { return Math.floor(Number(S.wallet.balance) || 0) - heldBidsNotInBalance(); }
function v16Regen2h() { return fundHorizonOrbs(); }
function v16LaneOf(o) {
  const b = BUY_BUCKETS.find((y) => orderMatchesBucket(o, y));
  return v16LaneOfBucketId(b ? b.id : '', isTargetedOrder(o));
}
// lamByItem: optional Map item|specKey -> live stream lam (planSlots streams); falls back to the lane defaults.
function v16OpenBook(lamByItem) {
  const out = [];
  for (const o of S.openOrders) {
    if (!o) continue;
    const q = Math.max(1, Number(o.qty) || 1), f = Math.max(0, Number(o.filled) || 0);
    if (q - f <= 0) continue;
    const lane = v16LaneOf(o);
    const key = String(o.item || o.id || '');
    const lam = lamByItem && lamByItem.has(key) ? lamByItem.get(key) : undefined;
    out.push({ lane, key, id: o.id, price: Number(o.price) || 0, qtyLeft: q - f, lam, order: o });
  }
  return out;
}
function v16FundState(lamByItem) {
  const book = v16OpenBook(lamByItem);
  return { cash: v16Cash(), regen2h: v16Regen2h(), coverExtra: v161CoverExtra(Date.now()), iconReserve: v161IconReserve(Date.now()), held: heldBidsNotInBalance(), largestOpen: v16LargestOpen(book), expSpend: v16ExpectedSpend(book), committed: v16CoverCommitted(book), committedRaw: committedOpenOrders(), book };
}
function walletCoversCommitted(bidPrice, lam, lane) {
  const st = v16FundState();
  return v16FundingGate(st, bidPrice, lam, lane || 'other').ok;
}
function orderAffordable(bidPrice, lam, lane) {
  if (!(bidPrice > 0) || !(S.wallet.balance > 0)) return false;
  if (shortOrderBlocks()) return false;
  return walletCoversCommitted(bidPrice, lam, lane);
}
// Icon allocator state (persisted: k, collapse time).
let V16F_STATE = null;
function v16IconState() {
  if (!V16F_STATE) {
    const r = lsRead(V16F_STATE_KEY, null);
    V16F_STATE = { k: V16F_ICON_MIN, shrunkAt: 0, lowSince: 0 };
    if (r && typeof r === 'object') {
      V16F_STATE.k = Math.min(V16F_ICON_MAX, Math.max(V16F_ICON_MIN, Math.floor(Number(r.k) || V16F_ICON_MIN)));
      V16F_STATE.shrunkAt = Number(r.shrunkAt) || 0;
      V16F_STATE.lowSince = Number(r.lowSince) || 0;
    }
  }
  return V16F_STATE;
}
// v16.0.1: live Icon target (4-6) from v16IconTargetCore on the current wallet, persisted like the allocator state.
function v16IconCapNow(now) {
  const ist = v16IconState();
  const iconB = BUY_BUCKETS.find((b) => b.id === 'leg-icon');
  const iconOpen = iconB ? S.openOrders.filter((o) => o && isTargetedOrder(o) && orderMatchesBucket(o, iconB)).length : 0;
  const coverRoom = v16Cash() + v161CoverExtra(now) - v16CoverCommitted(v16OpenBook());   // v16.3.0 (P1): what the coverage line still admits
  const t = v16IconTargetCore({ cash: v16Cash(), regen2h: v16Regen2h(), coverExtra: v161CoverExtra(now), iconReserve: v161IconReserve(now), k: ist.k, shrunkAt: ist.shrunkAt, lowSince: ist.lowSince, now: Number(now) || Date.now(), regen: Number(S.wallet && S.wallet.regen) || 0, coverRoom, iconOpen, lastFill: v164LastOwnFill(now) });
  if (t.k !== ist.k || t.shrunkAt !== ist.shrunkAt || t.lowSince !== ist.lowSince) { ist.k = t.k; ist.shrunkAt = t.shrunkAt; ist.lowSince = t.lowSince; v16SaveIconState(); }
  if (t.grace) S.v164IconGraceAt = Number(now) || Date.now();
  return Math.max(0, Math.min(V16F_ICON_MAX, Math.floor(Number(t.k) || V16F_ICON_MIN)));
}
function v16SaveIconState() { const s = v16IconState(); lsWrite(V16F_STATE_KEY, { k: s.k, shrunkAt: s.shrunkAt, lowSince: s.lowSince }); }
// v16.4.0 (U5): the latest own buy-order fill (noteOrderFills: S.day.lastFill { at, price }), or null.
function v164LastOwnFill(now) {
  void now;
  const lf = S.day && S.day.lastFill;
  return lf && typeof lf === 'object' && Number(lf.at) > 0 ? { at: Number(lf.at), price: Number(lf.price) || 0 } : null;
}
// v16.4.0 Copy Diag line: tape cache, probe gap, cheap-cover lambda, orders-read shape guard, Icon fill-dip grace, R1 holds, search-miss holds.
function v164DiagLine(now) {
  const t = Number(now) || Date.now();
  const r = S.riqLs || {};
  const k = S.obs && S.obs.dd76Kpi, slotH = k ? Math.max(0, Number(k.slotMs) || 0) / 3600000 : 0, lam = v164CheapCoverLam();
  const g = S.ordersShapeGuard;
  const sm = S.obs && S.obs.searchMiss && typeof S.obs.searchMiss === 'object' ? Object.keys(S.obs.searchMiss).length : 0;
  const rm = S.obs && S.obs.rarityMismatch && typeof S.obs.rarityMismatch === 'object' ? Object.keys(S.obs.rarityMismatch) : [];
  return '[v16.4] tape cache ' + S.recentItemQuotes.size + ' in memory, saved ' + (r.at ? (Number(r.n) || 0) + '/' + (Number(r.of) || 0) + ' (' + Math.round((Number(r.bytes) || 0) / 1024) + ' KB, ' + diagTs(r.at) + ' ET' + (r.ok === false ? ', WRITE FAILED' : '') + ')' : 'not yet') + ', boot restored ' + (Number(r.loaded) || 0) + ' (dropped ' + (Number(r.dropped) || 0) + ')' + (r.fails ? ', write fails ' + r.fails : '')
    + ' | std probe gap ' + Math.round(emLegStdMod().probeGap(t) / 60000) + 'm'
    + ' | cheap-cover lambda ' + lam.toFixed(3) + (slotH >= V164_COVER_LAM_MIN_SLOT_H ? ' (live KPI ' + (Number(k.fills) || 0) + ' fills / ' + slotH.toFixed(1) + ' slot-h)' : ' (prior until ' + V164_COVER_LAM_MIN_SLOT_H + ' slot-h; ' + slotH.toFixed(1) + ')')
    + ' | orders-read shape ' + (g && g.frozen ? 'FROZEN (' + g.why + ')' : g && g.why ? 'agreed (' + g.why + ')' : 'normal') + (g && g.n ? ', suspect reads ' + g.n : '')
    + ' | Icon fill-dip grace ' + (S.v164IconGraceAt ? 'last ' + diagTs(S.v164IconGraceAt) + ' ET' : 'not used')
    + ' | cancel sell holds skipped today ' + (Number(S.day.cancelHoldSkipped) || 0)
    + ' | search-miss prints ' + sm + ', rarity mismatch ' + rm.length + (rm.length ? ' [' + rm.slice(0, 3).join(', ') + ']' : '');
}
// v16.2.3: Legendary Icon fills in the last 24 h, read from the closed-order ring (noteOrderClosures records every closed buy order once
// by id through its persisted seen ledger, so reloads never replay a fill). Diagnostics only.
function v16IconFills24h(now) {
  const t = Number(now) || Date.now();
  return obsList('closureRing', 300).filter((e) => e && e.b === 'leg-icon' && e.st === 'filled' && t - Number(e.z) >= 0 && t - Number(e.z) < 86400000)
    .reduce((n, e) => n + Math.max(1, Math.floor(Number(e.f) || 1)), 0);
}
// Adapter from buildStreams(now) to the lane plan. Returns { plan, opps } with opps in placement order (rankBuyOpportunities shape).
function v16RankFromStreams(now, bs) {
  const lamByItem = new Map();
  for (const s of bs.streams) if (s.order) lamByItem.set(String(s.order.item || s.order.id || ''), s.lam);
  const fs = v16FundState(lamByItem);
  const live = bs.streams.filter((s) => !s.order && !s.overCap && s.score > 0 && streamPlaceable(s, now));
  const toC = (s) => ({ key: s.mode === 'targeted' ? 'T:' + s.targetKey : s.key, bid: s.bid, lam: s.lam, pts: s.bucket.pts, score: s.score, isGenericStream: s.mode === 'generic', s });
  const by = (lane) => live.filter((s) => v16LaneOfBucketId(s.bucket.id, s.mode === 'targeted') === lane).sort((a, b) => b.score - a.score).map(toC);
  const ist = v16IconState();
  const plan = v16AllocatePlan({ now, cash: fs.cash, regen2h: fs.regen2h, coverExtra: fs.coverExtra, iconReserve: fs.iconReserve, held: fs.held, slots: FISH_MAX_OPEN,
    open: fs.book, iconCands: by('icon'), holoCands: by('holo'), faCands: by('fa'), stdCands: by('std'), iconState: ist, lastFill: v164LastOwnFill(now) });
  if (plan.iconTarget !== ist.k || plan.shrunkAt !== ist.shrunkAt || plan.lowSince !== ist.lowSince) { ist.k = plan.iconTarget; ist.shrunkAt = plan.shrunkAt; ist.lowSince = plan.lowSince; v16SaveIconState(); }
  const blocked = shortOrderBlocks();
  const opps = plan.placements.map((p) => {
    const s = live.find((x) => (x.mode === 'targeted' ? 'T:' + x.targetKey : x.key) === p.key);
    return s ? { mode: s.mode, bucket: s.bucket, bid: s.bid, ppo: s.bucket.pts / s.bid, livePpo: s.bucket.pts / s.bid, targetKey: s.targetKey, targetName: s.targetName, ev: s.score, lam: s.lam, lane: p.lane, affordable: !blocked } : null;
  }).filter(Boolean);
  S.v16LastPlan = { at: now, iconTarget: plan.iconTarget, why: plan.iconWhy, reserved: plan.reserved, expSpend: plan.expSpend, blocked: plan.blocked.slice(0, 4), placements: plan.placements.length };
  return { plan, opps };
}
// Collapse cancel: only after cash stayed < 2,000 for 2 h, the lowest-score unfilled Icon above the base 2, under the shared cancel budget.
function v16IconShrinkCancelPlan(now, pl) {
  if (v16Cash() >= V16F_ICON_SHRINK_CASH) return null;
  const ist = v16IconState();
  if (!(ist.lowSince > 0) || now - ist.lowSince < V16F_ICON_CANCEL_AFTER_MS) return null;
  const icons = pl.streams.filter((s) => s.order && s.mode === 'targeted' && s.bucket.id === 'leg-icon');
  if (icons.length <= V16F_ICON_MIN) return null;
  if (cancelBudgetWhy(now)) return null;
  const v = icons.filter((s) => realOrderId(s.order) && (Number(s.order.filled) || 0) === 0).sort((a, b) => a.score - b.score)[0];
  if (!v) return null;
  return { kind: 'icon_shrink', key: String(v.order.item), victim: v.order, bucket: v.bucket, victimScore: v.score, why: 'cash ' + v16Cash() + 'o < ' + V16F_ICON_SHRINK_CASH + ': Icons ' + icons.length + ' -> ' + V16F_ICON_MIN };
}
function v16DiagLine(now) {
  try {
    const fs = v16FundState(), ist = v16IconState(), lp = S.v16LastPlan || {};
    const sg = v161SellGate(now, 'dqs'), ar = v161ArbWant(now);
    return 'v16 funding: cash ' + fs.cash + 'o | committed open ' + fs.committedRaw + 'o (coverage-weighted ' + fs.committed + 'o: <= ' + V163_CHEAP_COVER_MAX + 'o orders at ' + V163_CHEAP_COVER_LAM + '/h x ' + V161_COVER_H + ' h; hard cap cash + ' + V161_COVER_AHEAD_MAX + ') | coverage ' + (fs.cash + fs.coverExtra) + 'o (wallet + 8 h regen ' + v161RegenCover() + 'o' + (cfg.saleCreditDirect === true ? ' + sale reserve ' + v161SaleReserve(now) + 'o' : ', no sale reserve: sales credit the refill queue') + '; new orders while committed + bid <= coverage) | sell ' + (sg.why ? 'closed (' + sg.why + ')' : 'OPEN ' + sg.mode + (sg.target ? ' to ' + sg.target + 'o' : '')) + ' | arb ' + (ar ? ar.price + 'o @' + ar.ppo.toFixed(2) + '/o' : '-') + ' | 2 h regen ' + fs.regen2h + 'o | largest open ' + fs.largestOpen + 'o | expected 2 h spend ' + fs.expSpend
      + 'o | drain reserve ' + v16DrainReserveCore(fs) + 'o | Icons target ' + ist.k + ' (' + (lp.why || '-') + ') | Icon fills 24 h ' + v16IconFills24h(now) + ' (no pace cap)'
      + (lp.blocked && lp.blocked.length ? ' | blocked: ' + lp.blocked.map((b) => b.lane + ' ' + b.why).join('; ') : '');
  } catch (e) { return 'v16 funding: diag error ' + (e && e.message); }
}


  // ===== v16 splice: dd38_bridge_funding_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// v16.0.0 FUNDING-ORDER BRIDGE CONTROLLER (Deep Dive 53, from Deep Dive 38's bridge core / P4 policy)
// Drop-in block for main.user.js (inside the userscript IIFE). ZERO network calls, ZERO DOM access, ZERO timers: every input
// is state the script already holds (S.wallet, S.openOrders, buildStreams lam, S.day.aucListed, the fill ledger, Cap Guard drain).
//
// WHY (DD38, 90 d x 50 seeds x 5,000 leaderboard trials): the "Icon cliff" is a liquidity cliff. Icons are a STOCK (an unbought
// print can still be bought later, when it only displaces 0.86/o drain); Holo/FA/std seller flow is PERISHABLE (missed today =
// gone). So perishable lanes fund first and Icons soak up the residual orbs. Bridge core = +2.8k pts/day d1-15, +1.3k d16-30;
// P4 (bridge + fast-loop sniper + 2nd flip slot) = +119.4k pts / 90 d, held #2 to d90 92.8% -> 95.4%.
//
// WHAT IT DOES
//   1. Funding order (v16bFundGateCore / v16bFundingOrderCore): Holo 495o, FA 600o/540o, em-leg-std 154o, hi-leg-std 174o (and
//      every other first-copy lane) fund whenever wallet - bid >= 0, with NO Icon reserve subtracted. A Targeted Icon needs
//      cash - bid >= 700o, EXCEPT when the raw balance >= 4,700 - 300 = 4,400 (near Cap Guard drain): then the buffer is 0 so orbs
//      never spill to 0.86/o drain while a liquid Icon is open. Perishable placements are always ordered ahead of Icons.
//   2. 6 h EV/slot-day re-ranker (v16bRerankCore) across FISH_MAX_OPEN (20) slots:
//        perishable  ev = lam_eff x (pts - 1.0 x bid)         (generic Holo/FA: lam_eff = min(rSlot, cap - k x rSlot) x remaining)
//        Icon        ev = min(lam, 3) x (4,055 - 0.86 x 2,356) x 0.5   ("can buy later" deferred-stock discount)
//        flip        ev = 900 (1st slot), 600 (2nd slot, only when the switch-over gate passes)
//      NO hard N/day Icon pacing cap (DD38: a 5/day cap is neutral, a T* exhaust target costs -1.4k/day early).
//   3. Switch-over (v16bSwitchCore): iconLiquidFlow = sum of lam of the top-3 unowned Icon prints. < 1.5/day -> Icon slots
//      drop to the residual tier (only slots no positive non-Icon lane wants), freed slots go to the next-best lanes, and the
//      2nd Mythic Extreme Std flip slot is evaluated (>= 0.5 fills/day at >= 30% ROI, AND room for its relist inside
//      AUC_DAY_CAP (4)). Hysteresis: reverts only at >= 1.8/day.
//   4. Copy Diag KPIs (v16bDiagLine): unowned Icons left, top-3 Icon velocity, per-lane fills/24 h, drain orbs/24 h, drain share
//      of regen and a ">50% of 24 h regen to drain" ALARM, plus the last re-rank plan.
//
// REPLACES / COMPOSES in v15.3.1 (+ the DD47 expected-spend block):
//   - planSlots/v16RankFromStreams: run the stream list through v16bRerankFromStreams(now, bs) every 6 h (or on a switch-over
//     transition) and use its picks as the desired set; the per-placement check becomes
//       orderAffordable(bid, lam, lane) && v16bFundGate(lane, bid).ok      (DD47 expected-spend gate AND the bridge order)
//   - DELETE the DD47 rolling "<= 5 Icon fills / 24 h" pace gate (V16F_ICON_PACE_N / v16PaceCount use in v16IconTargetCore):
//     DD38 proved it neutral-to-negative; this block has no pacing cap by design.
// ADDS hooks:
//   - fill ledger (after noteOwnFill): v16bNoteFill(v16bLaneOfBucketId(bucket.id, isTargetedOrder(o)), Date.now(), n);
//   - Cap Guard drain buy (L4814, after S.day.drainOrbs += price): v16bNoteDrain(price, Date.now());
//   - Copy Diag (copyDiagText): L.push(v16bDiagLine(Date.now()));
// Hard locks untouched: generic leg-icon is never ranked or funded (lane 'icon-generic' -> dropped 'generic leg-icon OFF lock');
// AUC_DAY_CAP is only READ (v16bAuctionRoom); 1.35/o floor checked per candidate; Zorin / Paid Packs / Trade-in / bulk-SBO /
// Rules / P2P code not touched; no cancels are issued by this block (the shared cancel budget is unchanged).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════

// ── A. constants ──
const V16B_DRAIN_AT = DRAIN_ON_REGEN;               // 4,700 Cap Guard drain trigger
const V16B_NEAR_DRAIN = 300;                        // Icons fill freely once wallet >= 4,400
const V16B_ICON_BUFFER = 700;                       // Icon residual buffer otherwise
const V16B_RERANK_MS = 6 * 3600000;                 // 6 h slot re-rank
const V16B_LAM_SHADOW = 1.0;                        // orb shadow price for perishable ranking (pts/o)
const V16B_LAM_POST = 0.86;                         // post-depletion marginal orb value (Cap Guard drain pts/o)
const V16B_ICON_DEFER = 0.5;                        // "can buy later" deferred-stock discount
const V16B_ICON_LAM_MAX = 3;                        // min(lam, 3)
const V16B_ICON_PTS = 4055, V16B_ICON_BID = 2356;
const V16B_SWITCH_ON = 1.5, V16B_SWITCH_OFF = 1.8;  // top-3 Icon flow /day (fire < 1.5, revert >= 1.8)
const V16B_FLIP2_MIN_FILLS = 0.5, V16B_FLIP2_MIN_ROI = 0.30;
const V16B_FLIP_EV = [900, 600];
const V16B_FLOOR_PPO = 1.35;
const V16B_REGEN_DAY = 28800;                       // 1,200/h nominal regen (DD38 sim) for the drain-share alarm
const V16B_DRAIN_ALARM = 0.50;
const V16B_WIN_MS = 24 * 3600000, V16B_KEEP_MS = 48 * 3600000, V16B_LEDGER_MAX = 600;
const V16B_STATE_KEY = 'gdao:v16:bridge';
const V16B_LANES = Object.freeze({
  holo:  Object.freeze({ bid: 495, pts: 884,  perishable: true,  rSlot: 5.8, cap: 14, maxSlots: 6 }),
  fa:    Object.freeze({ bid: 600, pts: 1021, perishable: true,  rSlot: 2.6, cap: 6,  maxSlots: 4, altBid: 540 }),
  emstd: Object.freeze({ bid: 154, pts: 250,  perishable: true,  maxSlots: 14 }),
  hi:    Object.freeze({ bid: 174, pts: 250,  perishable: true,  maxSlots: 8 }),
  other: Object.freeze({ bid: 0,   pts: 0,    perishable: true,  maxSlots: 20 }),
  icon:  Object.freeze({ bid: V16B_ICON_BID, pts: V16B_ICON_PTS, perishable: false, maxSlots: 6 }),
  flip:  Object.freeze({ bid: 0, pts: 0, perishable: false, maxSlots: 2 }),
});
const V16B_LANE_LIST = ['holo', 'fa', 'emstd', 'hi', 'other', 'icon', 'flip'];

// ── B. pure core (unit-tested; no S, no DOM, no network) ──
function v16bLaneOfBucketId(id, targeted) {
  if (id === 'leg-icon') return targeted ? 'icon' : 'icon-generic';
  if (id === 'em-leg-holo') return 'holo';
  if (id === 'em-leg-fa') return 'fa';
  if (id === 'em-leg-std') return 'emstd';
  if (id === 'hi-leg-std') return 'hi';
  if (id === 'flip') return 'flip';
  return 'other';
}
function v16bNearDrain(wallet) { return Number(wallet) >= V16B_DRAIN_AT - V16B_NEAR_DRAIN; }
// Funding gate for one placement / fill. cash = spendable orbs (balance - held auction bids not yet in the balance);
// balance = raw orb balance, the number Cap Guard compares with 4,700 (defaults to cash). Open buy orders hold no orbs, so
// perishable lanes never see an Icon reserve. Fail-closed on unreadable numbers. generic leg-icon is never fundable.
// Note: with Icon bids at 2,356 and no held bids, the near-drain waiver cannot bind (4,400 - 2,356 = 2,044 > 700); it binds when
// held sniper/auction bids push cash down while the raw balance sits near the drain trigger (e.g. balance 4,500, held 1,600).
function v16bFundGateCore(lane, bid, wallet, balance) {
  const b = Number(bid), w = Number(wallet), bal = balance === undefined ? w : Number(balance);
  if (lane === 'icon-generic') return { ok: false, reserve: 0, why: 'generic leg-icon OFF lock' };
  if (!Number.isFinite(b) || b <= 0) return { ok: false, reserve: 0, why: 'bad bid' };
  if (!Number.isFinite(w) || w < 0 || !Number.isFinite(bal)) return { ok: false, reserve: 0, why: 'wallet unreadable (fail-closed)' };
  if (lane === 'flip') return { ok: w - b >= 0, reserve: 0, why: w - b >= 0 ? 'flip funded' : 'flip: wallet < bid' };
  if (lane === 'icon') {
    const near = v16bNearDrain(bal);
    const reserve = near ? 0 : V16B_ICON_BUFFER;
    const ok = w - b >= reserve;
    return { ok, reserve, why: ok ? (near ? 'icon: near drain (>= ' + (V16B_DRAIN_AT - V16B_NEAR_DRAIN) + ') buffer waived' : 'icon: residual, ' + V16B_ICON_BUFFER + 'o buffer kept')
                                  : 'icon: wallet ' + Math.floor(w) + ' < bid ' + b + ' + ' + reserve + 'o buffer' };
  }
  const ok = w - b >= 0;
  return { ok, reserve: 0, why: ok ? lane + ': perishable, funds at wallet >= bid' : lane + ': wallet < bid' };
}
// Order a set of desired placements: perishable lanes first (EV order kept within each tier), Icons residual, flips last.
// Every item is gated at the current wallet (placement does not hold orbs). Returns { place, skip }.
function v16bFundingOrderCore(items, wallet, balance) {
  const tier = (l) => (l === 'icon' ? 1 : l === 'flip' ? 2 : 0);
  const ordered = (items || []).map((x, i) => ({ x, i })).sort((a, b) => tier(a.x.lane) - tier(b.x.lane) || (Number(b.x.ev) || 0) - (Number(a.x.ev) || 0) || a.i - b.i).map((y) => y.x);
  const place = [], skip = [];
  for (const it of ordered) {
    const g = v16bFundGateCore(it.lane, it.bid, wallet, balance);
    (g.ok ? place : skip).push({ ...it, why: g.why, reserve: g.reserve });
  }
  return { place, skip };
}
// Sequential fill-time arbitration (used by the tests and the diag "would this fill" view): a fill consumes orbs.
function v16bApplyFillCore(lane, bid, wallet, held) {
  const h = Math.max(0, Number(held) || 0);
  const g = v16bFundGateCore(lane, bid, Number(wallet) - h, Number(wallet));
  return g.ok ? { filled: true, wallet: Number(wallet) - Number(bid), why: g.why } : { filled: false, wallet: Number(wallet), why: g.why };
}
function v16bIconFlow(iconLams) {
  const xs = (iconLams || []).map(Number).filter((v) => Number.isFinite(v) && v > 0).sort((a, b) => b - a);
  return xs.slice(0, 3).reduce((a, b) => a + b, 0);
}
function v16bSwitchCore(prevSwitched, iconLams) {
  const flow = v16bIconFlow(iconLams);
  let switched = !!prevSwitched;
  const EPS = 1e-9;                                // lam comes from sales / days: 0.6 x 3 must count as 1.8
  if (!switched && flow < V16B_SWITCH_ON - EPS) switched = true;
  else if (switched && flow >= V16B_SWITCH_OFF - EPS) switched = false;
  return { switched, flow, changed: switched !== !!prevSwitched };
}
// AUC_DAY_CAP is only read. Room for n more auction listings today.
function v16bAuctionRoom(aucListedToday, n) {
  const used = Math.max(0, Math.floor(Number(aucListedToday) || 0));
  return used + Math.max(1, Math.floor(Number(n) || 1)) <= AUC_DAY_CAP;
}
// 2nd Mythic Extreme Std flip slot gate (DD6): only after switch-over, >= 0.5 fills/day at >= 30% ROI, and both flip relists
// must still fit inside AUC_DAY_CAP today. The 1st flip slot needs one listing of room.
function v16bFlipGateCore(inp) {
  const i = inp || {};
  const out = { slot1: v16bAuctionRoom(i.aucListedToday, 1), slot2: false, why: '' };
  if (!out.slot1) { out.why = 'auction cap ' + AUC_DAY_CAP + '/day reached'; return out; }
  if (!i.switched) { out.why = '2nd flip: Icon switch-over not fired'; return out; }
  if (!(Number(i.flipFillsPerDay) >= V16B_FLIP2_MIN_FILLS)) { out.why = '2nd flip: fills/day ' + (Number(i.flipFillsPerDay) || 0).toFixed(2) + ' < ' + V16B_FLIP2_MIN_FILLS; return out; }
  if (!(Number(i.flipRoi) >= V16B_FLIP2_MIN_ROI)) { out.why = '2nd flip: ROI ' + Math.round((Number(i.flipRoi) || 0) * 100) + '% < 30%'; return out; }
  if (!v16bAuctionRoom(i.aucListedToday, 2)) { out.why = '2nd flip: no room for 2 relists inside ' + AUC_DAY_CAP + '/day'; return out; }
  out.slot2 = true; out.why = '2nd flip slot open'; return out;
}
const v16bFloorOk = (bid, pts) => Number(bid) > 0 && Number(pts) / Number(bid) >= V16B_FLOOR_PPO;
function v16bIconEv(lam) { return Math.min(Math.max(0, Number(lam) || 0), V16B_ICON_LAM_MAX) * (V16B_ICON_PTS - V16B_LAM_POST * V16B_ICON_BID) * V16B_ICON_DEFER; }
// 20-slot re-rank. inp: { slots, holo:{remFrac,bid}, fa:{remFrac,bid}, emstd:[{key,lam,bid,pts}], hi:[...], other:[...],
//   icon:[{key,lam,bid,pts,targeted}], iconGeneric:[...] (always dropped), flip:{fillsPerDay, roi}, aucListedToday, switched }
function v16bRerankCore(inp) {
  const i = inp || {};
  const slots = Math.max(0, Math.min(FISH_MAX_OPEN, Math.floor(Number(i.slots) || FISH_MAX_OPEN)));
  const cand = [], dropped = [];
  const push = (c) => {
    if (c.lane === 'icon-generic') { dropped.push({ ...c, why: 'generic leg-icon OFF lock' }); return; }
    if (c.lane !== 'flip' && !v16bFloorOk(c.bid, c.pts)) { dropped.push({ ...c, why: 'below ' + V16B_FLOOR_PPO + '/o floor' }); return; }
    if (!(c.ev > 0)) { dropped.push({ ...c, why: 'ev <= 0' }); return; }
    cand.push(c);
  };
  for (const g of ['holo', 'fa']) {
    const L = V16B_LANES[g], s = i[g] || {};
    const rem = Math.max(0, Math.min(1, s.remFrac === undefined ? 1 : Number(s.remFrac) || 0));
    const bid = Number(s.bid) || L.bid, pts = Number(s.pts) || L.pts;
    for (let k = 0; k < L.maxSlots; k++) {
      const marg = Math.max(0, Math.min(L.rSlot, L.cap - k * L.rSlot)) * rem;
      push({ lane: g, key: g + ':' + k, bid, pts, lam: marg, ev: marg * (pts - V16B_LAM_SHADOW * bid) });
    }
  }
  for (const g of ['emstd', 'hi', 'other']) {
    const L = V16B_LANES[g];
    const xs = (i[g] || []).slice().sort((a, b) => (Number(b.lam) || 0) - (Number(a.lam) || 0)).slice(0, L.maxSlots);
    for (const t of xs) { const bid = Number(t.bid) || L.bid, pts = Number(t.pts) || L.pts, lam = Math.max(0, Number(t.lam) || 0); push({ lane: g, key: t.key, bid, pts, lam, ev: lam * (pts - V16B_LAM_SHADOW * bid) }); }
  }
  for (const t of i.iconGeneric || []) push({ lane: 'icon-generic', key: t.key, bid: Number(t.bid) || 0, pts: Number(t.pts) || 0, lam: Number(t.lam) || 0, ev: 0 });
  const icons = (i.icon || []).filter((t) => { if (t.targeted === false) { push({ lane: 'icon-generic', key: t.key, bid: t.bid, pts: t.pts, lam: t.lam, ev: 0 }); return false; } return true; })
    .slice().sort((a, b) => (Number(b.lam) || 0) - (Number(a.lam) || 0)).slice(0, V16B_LANES.icon.maxSlots);
  for (const t of icons) push({ lane: 'icon', key: t.key, bid: Number(t.bid) || V16B_ICON_BID, pts: Number(t.pts) || V16B_ICON_PTS, lam: Number(t.lam) || 0, ev: v16bIconEv(t.lam), residual: !!i.switched });
  const fg = v16bFlipGateCore({ switched: i.switched, flipFillsPerDay: i.flip && i.flip.fillsPerDay, flipRoi: i.flip && i.flip.roi, aucListedToday: i.aucListedToday });
  if (fg.slot1) push({ lane: 'flip', key: 'flip:0', bid: 0, pts: 0, lam: 0, ev: V16B_FLIP_EV[0] });
  if (fg.slot2) push({ lane: 'flip', key: 'flip:1', bid: 0, pts: 0, lam: 0, ev: V16B_FLIP_EV[1] });
  // switch-over: Icons move to the residual tier (after every positive non-Icon candidate); otherwise pure EV order.
  cand.sort((a, b) => (a.residual ? 1 : 0) - (b.residual ? 1 : 0) || b.ev - a.ev || String(a.key).localeCompare(String(b.key)));
  const picks = cand.slice(0, slots), plan = {};
  for (const l of V16B_LANE_LIST) plan[l] = 0;
  for (const p of picks) plan[p.lane]++;
  for (const c of cand.slice(slots)) dropped.push({ ...c, why: 'outranked (slot ' + slots + ' full)' });
  return { picks, plan, dropped, flipGate: fg, switched: !!i.switched };
}
// KPI ledger (pure): st = { fills:[{t,lane,n}], drain:[{t,orbs}] }
function v16bTrimCore(st, now) {
  const keep = (x) => Number.isFinite(Number(x.t)) && now - Number(x.t) <= V16B_KEEP_MS && Number(x.t) <= now + 60000;
  st.fills = (st.fills || []).filter(keep).slice(-V16B_LEDGER_MAX);
  st.drain = (st.drain || []).filter(keep).slice(-V16B_LEDGER_MAX);
  return st;
}
function v16bKpiCore(st, now, extra) {
  const e = extra || {}, inWin = (x) => now - Number(x.t) < V16B_WIN_MS && Number(x.t) <= now;
  const fills = {};
  for (const l of V16B_LANE_LIST) fills[l] = 0;
  for (const f of (st.fills || []).filter(inWin)) fills[f.lane] = (fills[f.lane] || 0) + Math.max(1, Number(f.n) || 1);
  const drainOrbs = (st.drain || []).filter(inWin).reduce((a, x) => a + Math.max(0, Number(x.orbs) || 0), 0);
  const regen = Number(e.regenDay) > 0 ? Number(e.regenDay) : V16B_REGEN_DAY;
  const share = drainOrbs / regen;
  return { iconUnownedLeft: Math.max(0, Math.floor(Number(e.iconUnownedLeft) || 0)), iconFlow: v16bIconFlow(e.iconLams), fills, drainOrbs, drainShare: share, alarm: share > V16B_DRAIN_ALARM, switched: !!e.switched };
}
function v16bDiagLineCore(k, plan, lastRerankAt, now) {
  const f = k.fills, pl = plan || {};
  return '[Bridge v16] unowned Icons ' + k.iconUnownedLeft + ' | top-3 Icon flow ' + k.iconFlow.toFixed(2) + '/day (switch-over <' + V16B_SWITCH_ON + ': ' + (k.switched ? 'FIRED - Icons residual' : 'off') + ')' +
    ' | fills/24h holo ' + f.holo + ' · FA ' + f.fa + ' · em-std ' + f.emstd + ' · hi-std ' + f.hi + ' · other ' + f.other + ' · Icon ' + f.icon + ' · flip ' + f.flip +
    ' | drain ' + Math.round(k.drainOrbs) + 'o/24h (' + Math.round(k.drainShare * 100) + '% of regen)' + (k.alarm ? ' ALARM >' + Math.round(V16B_DRAIN_ALARM * 100) + '% to drain' : '') +
    ' | plan ' + V16B_LANE_LIST.filter((l) => pl[l]).map((l) => l + ' ' + pl[l]).join(' · ') +
    ' | re-rank ' + (lastRerankAt ? Math.round((now - lastRerankAt) / 60000) + 'm ago' : 'never') +
    ' | gate: perishable wallet>=bid, Icon +' + V16B_ICON_BUFFER + 'o (0 at >= ' + (V16B_DRAIN_AT - V16B_NEAR_DRAIN) + '), no Icon pace cap';
}

// ── C. thin adapters over v15.3.1 state (no network) ──
function v16bState() {
  if (!S.v16b) { const sv = lsRead(V16B_STATE_KEY, null) || {}; S.v16b = { fills: Array.isArray(sv.fills) ? sv.fills : [], drain: Array.isArray(sv.drain) ? sv.drain : [], switched: !!sv.switched, rerankAt: Number(sv.rerankAt) || 0, plan: sv.plan || null }; }
  return S.v16b;
}
function v16bSave(now) { const s = v16bTrimCore(v16bState(), now); lsWrite(V16B_STATE_KEY, { fills: s.fills, drain: s.drain, switched: s.switched, rerankAt: s.rerankAt, plan: s.plan }); }
function v16bBalance() { const w = Math.floor(Number(S.wallet && S.wallet.balance)); return Number.isFinite(w) ? w : NaN; }
function v16bWallet() { const w = v16bBalance(); return Number.isFinite(w) ? w - heldBidsNotInBalance() : NaN; }
function v16bFundGate(lane, bid) { return v16bFundGateCore(lane, bid, v16bWallet(), v16bBalance()); }
function v16bNoteFill(lane, at, n) { const s = v16bState(); s.fills.push({ t: Number(at) || Date.now(), lane: V16B_LANE_LIST.includes(lane) ? lane : 'other', n: Math.max(1, Number(n) || 1) }); v16bSave(Number(at) || Date.now()); }
function v16bNoteDrain(orbs, at) { const s = v16bState(); s.drain.push({ t: Number(at) || Date.now(), orbs: Math.max(0, Number(orbs) || 0) }); v16bSave(Number(at) || Date.now()); }
function v16bRerankDue(now) { return now - (v16bState().rerankAt || 0) >= V16B_RERANK_MS; }
// bs = buildStreams(now). Unowned Icon prints = targeted leg-icon streams (their lam is the per-print fill rate).
function v16bInputFromStreams(bs, extra) {
  const e = extra || {}, inp = { slots: FISH_MAX_OPEN, holo: e.holo || {}, fa: e.fa || {}, emstd: [], hi: [], other: [], icon: [], iconGeneric: [], flip: e.flip || {}, aucListedToday: S.day && S.day.aucListed };
  for (const st of (bs && bs.streams) || []) {
    const lane = v16bLaneOfBucketId(st.bucket && st.bucket.id, st.mode === 'targeted');
    const row = { key: st.key, lam: Number(st.lam) || 0, bid: Number(st.bid) || 0, pts: Number(st.bucket && st.bucket.pts) || 0, targeted: st.mode === 'targeted', stream: st };
    if (lane === 'icon') inp.icon.push(row); else if (lane === 'icon-generic') inp.iconGeneric.push(row);
    else if (lane === 'emstd' || lane === 'hi' || lane === 'other') inp[lane].push(row);
  }
  return inp;
}
function v16bRerankFromStreams(now, bs, extra) {
  const s = v16bState(), inp = v16bInputFromStreams(bs, extra);
  const sw = v16bSwitchCore(s.switched, inp.icon.map((t) => t.lam));
  if (!sw.changed && !v16bRerankDue(now) && s.plan && s.lastPicks) return { picks: s.lastPicks, plan: s.plan, cached: true, switched: s.switched };
  s.switched = sw.switched; inp.switched = sw.switched;
  const r = v16bRerankCore(inp);
  s.rerankAt = now; s.plan = r.plan; s.lastPicks = r.picks; s.iconFlow = sw.flow; s.iconLeft = inp.icon.length;
  if (sw.changed && typeof diagTrace === 'function') diagTrace('orders', 'bridge switch-over ' + (sw.switched ? 'FIRED' : 'reverted') + ' (top-3 Icon flow ' + sw.flow.toFixed(2) + '/day)');
  v16bSave(now);
  return { ...r, cached: false };
}
function v16bDiagLine(now) {
  const s = v16bState();
  const k = v16bKpiCore(s, now, { iconUnownedLeft: s.iconLeft, iconLams: (s.lastPicks || []).filter((p) => p.lane === 'icon').map((p) => p.lam), switched: s.switched });
  if (Number.isFinite(s.iconFlow)) k.iconFlow = s.iconFlow;
  return v16bDiagLineCore(k, s.plan, s.rerankAt, now);
}


  // ===== v16 splice: dd9_diurnal_scheduler_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════
// v16.0.0 DIURNAL ZERO-WASTE SCHEDULER (Deep Dive 45, spec: Deep Dive 9 §3)
// Drop-in block for main.user.js (inside the userscript IIFE). ZERO network calls: every input is state the script already holds
// (S.wallet from the header scrape / passive /api/wallet, S.openOrders from the Orders tab, buildStreams books, cached auctions,
// S.day counters, S.obs.cancelLog). No request API of any kind is used in this block.
//
// REPLACES in v15.3.1 (delete the old bodies, paste these in their place):
//   fundHorizonOrbs (L1579)  -> 2 h normally, 4 h only while pre-fund mode is on (pre-fund needs the Pin Guard armed)
//   drainBudget     (L1557)  -> v15.2.4 body + Pin Guard floor at regen >= 4,800; full reserve-dipping drain deferred to 4,900 in pre-fund
//   recycleGateReason (L2142)-> destination-aware: DQS/SBO only to fund an empty slot the wallet cannot fund (v16.0.3: regen < 4,900)
//   evaluateAuctionSnipe (L2317) -> regen-tied floor 1.75/o (+ bidder-war filter); 1.40/o only when regen >= 4,300 and pin < 60 min
//   dailyClaimWhy (DD35 section D; v15.3.1 dailyDecision L4502 if DD35 is not merged: gate the claim on diurnalClaimWhy(now) !== '')
// SUPERSEDES: DD35 dailyNeedsOrbsNow (delete; the claim rule is now regen <= 2,500 or the deadline).
// ADDS: regenForecast, diurnalPrefundActive, pinGuardArmed, pinGuardBudget, prefundCancelBudgetWhy, prefundSwapDecision,
//   diurnalSinkCandidates, diurnalSnipeFloor, aucBidderWar, diurnalClaimDeadline, diurnalClaimWhy, diurnalTick, diurnalDiagLines.
//   Scheduler wiring: call diurnalTick(now) once per tick next to noteSlotSample(now); ask prefundSwapDecision(now) right after the
//   v15.3.0 rebalance step and, on {action:'prefund_swap'}, run the existing single-row Orders-tab cancel (it appends to
//   S.obs.cancelLog and sets sellHoldUntil) then place the returned sink through the normal placement path. Push
//   ...diurnalDiagLines(now) into Copy Diag after [Surplus Drain].
// Depends on (v15.3.1, plus SNIPE_MIN_LEFT_MS / SNIPE_MAX_LEFT_MS from v15.3.2): S, cfg, FISH_MAX_OPEN, REGEN_CAP, DRAIN_ON_REGEN, DRAIN_OFF_REGEN, FUND_HORIZON_H, REBAL_COOLDOWN_MS,
//   REBAL_MAX_PER_H, REBAL_MIN_AGE_MS, CANCEL_SELL_HOLD_MS, OVF_HARD_MIN_PPO, etHour, etDayKey, utcDayKey, nextUtcMidnight,
//   lsRead, lsWrite, obsList, heldBidsNotInBalance, committedOpenOrders, drainSurplus, drainReserve, cashSpendable, ordersFresh,
//   inRestWindow, agreeGate, isTargetedOrder, orderSpecOf, genericBucketOf, isZorin, plannedEmptySlotBids, buildStreams,
//   streamPlaceable, aucIsOpen, aucEndsAt, printGroupKey, marginalCopyPts, aucMinBidOf, decodeMods, burnsGenericPool, diagTs.
// Hard locks untouched: Zorin (never a swap victim, never a sink; snipe/drain keep protectReason paths), pack buying stays off (no
// pack code here), the 4/day auction listing cap (not referenced), the banned-control regex (no new clicks: swaps reuse the existing cancel/place executors),
// no Trade-in / bulk-SBO / Rules / P2P code. Cancels: shared S.obs.cancelLog, hard 4 per rolling hour, 15-min cooldown, 24/day.
// ═══════════════════════════════════════════════════════════════════════════

const DIURNAL_LS_KEY = 'gdao:v16:diurnal';   // DD83: canonical V16_LS.DIURNAL (DD32 allowlist; boot migration never wipes it)
const PREFUND_HORIZON_H = 4;           // funding horizon while pre-fund mode is on (normal: FUND_HORIZON_H = 2)
const PREFUND_PIN_TRIGGER_MIN = 150;   // pre-fund turns on when the pin forecast is < 2.5 h away
const PREFUND_HOLD_MS = 30 * 60000;    // ... and holds 30 min after the trigger clears
const PREFUND_CANCEL_MAX_PER_H = REBAL_MAX_PER_H; // DD83: the shared 3/h anti-thrash pace (was a looser private 4/h)
const PREFUND_SINK_MIN_PPO = 1.70;
const PREFUND_ICONS_DEFAULT = 3, PREFUND_ICONS_MAX = 5;
const CLAIM_REGEN_MAX = 2500;
const CLAIM_DEADLINE_ET_H = 18, CLAIM_DEADLINE_ET_M = 30; // 6:30 PM ET hard deadline (UTC claim day resets 7 PM EST / 8 PM EDT)
const CLAIM_DEADLINE_PRE_RESET_MS = 30 * 60000;
const CLAIM_LEAD_MS = 15 * 60000;      // force the claim 15 min early: a 5-30 s human delay + two 1-min failure retries still land before 6:30 PM ET
const FORECAST_STEP_MIN = 10, FORECAST_HORIZON_MIN = 180;
const LEARN_MULT_MIN = 0.5, LEARN_MULT_MAX = 1.5, LEARN_ALPHA = 0.12;
// Deep Dive 9 §1 prior fill-intensity index by ET hour (mean 1.0).
const DIURNAL_PRIOR = [0.66, 0.83, 0.96, 0.63, 0.73, 0.83, 0.94, 1.12, 0.46, 1.10, 1.54, 0.93, 1.38, 2.55, 1.37, 0.83, 0.77, 0.70, 0.69, 0.93, 0.95, 1.01, 0.86, 1.24];
// Deep Dive 9 §2 fill hazard per open slot-hour at index 1.0, by order class (cfg.diurnalLam overrides per class).
const DIURNAL_LAM = { 'icon': 0.222, 'tgt-icon': 0.15, 'holo': 0.26, 'holo2': 0.07, 'fa': 0.11, 'tholo': 0.05, 'std': 0.10, 'other': 0.05 };
const NON_TOP_ICON_MULT = 0.15;

// ── A. Order classes (swap victims vs protected sinks) ──
function diurnalOrderClass(o) {
  if (!o) return 'other';
  const sp = (typeof orderSpecOf === 'function' && orderSpecOf(o)) || o;
  const combo = String(sp.combo || '').toLowerCase(), rarity = String(sp.rarity || '').toLowerCase();
  if (isTargetedOrder(o)) {
    if (combo === 'icon') return 'tgt-icon';
    if (combo === 'foil' && rarity === 'legendary') return 'tholo';
    if (combo === '' || combo === 'std' || combo === 'standard') return 'std';
    return 'other';
  }
  const b = genericBucketOf(o);
  const id = b ? b.id : '';
  if (id === 'leg-icon') return 'icon';
  if (id === 'em-leg-holo') return 'holo';
  if (id === 'em-leg-fa') return 'fa';
  if (id === 'em-leg-std' || id === 'hi-leg-std' || id === 'em-myth-std') return 'std';
  return 'other';
}
function diurnalOrderProtected(o) {
  if (!o) return true;
  try { if (isZorin(orderSpecOf(o) || o)) return true; } catch (_) {}
  try { if (/zorin/i.test(JSON.stringify(o))) return true; } catch (_) { return true; }
  return false;
}
const diurnalOrderLeft = (o) => { const q = Math.max(1, Number(o && o.qty) || 1), f = Math.max(0, Number(o && o.filled) || 0); return Math.max(0, q - f) * (Number(o && o.price) || 0); };
function diurnalLamOf(o, holoRank) {
  const k = diurnalOrderClass(o);
  const tbl = Object.assign({}, DIURNAL_LAM, (cfg.diurnalLam && typeof cfg.diurnalLam === 'object') ? cfg.diurnalLam : {});
  let lam = Number(k === 'holo' && holoRank > 0 ? tbl.holo2 : tbl[k]);
  if (!Number.isFinite(lam) || lam < 0) lam = DIURNAL_LAM.other;
  if ((k === 'icon' || k === 'tgt-icon') && (o.outbid === true || o.isTop === false)) lam *= NON_TOP_ICON_MULT;
  return lam;
}

// ── B. Bounded hourly learner (persisted, corrupt-safe) ──
let _diurnalLearn = null;
function diurnalFresh() { return { v: 1, mult: Array(24).fill(1), expo: Array(24).fill(0), fills: Array(24).fill(0), capMin: Array(24).fill(0), drainO: Array(24).fill(0), n: 0, at: 0 }; }
function diurnalSanitize(raw) {
  const d = diurnalFresh();
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return d;
  for (const f of ['mult', 'expo', 'fills', 'capMin', 'drainO']) {
    if (!Array.isArray(raw[f]) || raw[f].length !== 24) continue;
    d[f] = raw[f].map((x, i) => { const n = Number(x); return Number.isFinite(n) && n >= 0 ? n : d[f][i]; });
  }
  d.mult = d.mult.map((m) => Math.max(LEARN_MULT_MIN, Math.min(LEARN_MULT_MAX, m)));
  d.n = Math.max(0, Math.floor(Number(raw.n) || 0)); d.at = Math.max(0, Number(raw.at) || 0);
  return d;
}
function diurnalLearn() {
  if (!_diurnalLearn) { let raw = null; try { raw = lsRead(DIURNAL_LS_KEY, null); } catch (_) { raw = null; } _diurnalLearn = diurnalSanitize(raw); }
  return _diurnalLearn;
}
// Decision index for an ET hour: prior x learned multiplier, multiplier always clamped to [0.5, 1.5].
function diurnalIdx(h) {
  const m = diurnalLearn().mult[h];
  return DIURNAL_PRIOR[h] * Math.max(LEARN_MULT_MIN, Math.min(LEARN_MULT_MAX, Number.isFinite(m) ? m : 1));
}

// ── C. Regen forecast (10-min steps, 3 h) ──
const PIN_LINE = () => DRAIN_ON_REGEN; // the drain line (4,700): orbs past it are surplus / about to be wasted
function diurnalExpectedOutflowPerH(h) {
  let out = 0, holoRank = 0;
  for (const o of S.openOrders) {
    if (!o || o.short === true) continue;
    const left = diurnalOrderLeft(o); if (!(left > 0)) continue;
    const k = diurnalOrderClass(o);
    out += diurnalLamOf(o, k === 'holo' ? holoRank : 0) * diurnalIdx(h) * (Number(o.price) || 0);
    if (k === 'holo') holoRank++;
  }
  return out;
}
let _fcCache = { key: '', val: null };
function regenForecast(now, horizonMin) {
  const hz = Math.max(FORECAST_STEP_MIN, Math.min(360, Number(horizonMin) || FORECAST_HORIZON_MIN));
  const w = S.wallet || {};
  const key = [Math.floor(now / 60000), hz, w.at, w.regen, w.balance, S.openOrders.length, committedOpenOrders()].join('|');
  if (_fcCache.key === key) return _fcCache.val;
  const cap = Math.min(REGEN_CAP, Number(w.cap) > 0 ? Number(w.cap) : REGEN_CAP);
  let regen = Math.max(0, Number(w.regen) || 0);
  let non = Math.max(0, Number.isFinite(Number(w.nonRegen)) ? Number(w.nonRegen) : (Number(w.balance) || 0) - regen);
  const rate = Math.max(0, Math.min(2000, Number(w.perHour) || 1200));
  let pinMin = Infinity, capMin = Infinity;
  for (let t = 0; t <= hz; t += FORECAST_STEP_MIN) {
    if (regen >= PIN_LINE() && pinMin === Infinity) pinMin = t;
    if (regen >= cap && capMin === Infinity) capMin = t;
    if (pinMin !== Infinity && capMin !== Infinity) break;
    const h = etHour(now + t * 60000);
    regen = Math.min(cap, regen + rate * FORECAST_STEP_MIN / 60);
    const spend = diurnalExpectedOutflowPerH(h) * FORECAST_STEP_MIN / 60;
    const fromNon = Math.min(non, spend); non -= fromNon;
    regen = Math.max(0, regen - (spend - fromNon));
  }
  const val = { pinMin, capMin, regen: Math.round(regen), non: Math.round(non) };
  _fcCache = { key, val };
  return val;
}

// ── D. Pin Guard + Pre-fund mode ──
const _diurnal = { pf: false, pfTrigAt: 0, pfOnAt: 0, pfOffAt: 0, pfEntries: 0, swaps: 0, lastWhy: '' };
function pinGuardArmed() { return cfg.pinGuardOn !== false && cfg.drainOn !== false && !!cfg.capGuardOn; }
function diurnalPrefundActive(now) {
  if (cfg.prefundOn === false || !pinGuardArmed()) { if (_diurnal.pf) { _diurnal.pf = false; _diurnal.pfOffAt = now; } return false; }
  const fc = regenForecast(now, FORECAST_HORIZON_MIN);
  if (fc.pinMin < PREFUND_PIN_TRIGGER_MIN) {
    _diurnal.pfTrigAt = now;
    if (!_diurnal.pf) { _diurnal.pf = true; _diurnal.pfOnAt = now; _diurnal.pfEntries++; }
  } else if (_diurnal.pf && now - _diurnal.pfTrigAt >= PREFUND_HOLD_MS) { _diurnal.pf = false; _diurnal.pfOffAt = now; }
  return _diurnal.pf;
}
function prefundIconCap() {
  const n = Math.floor(Number(cfg.maxPrefundIcons));
  return n === PREFUND_ICONS_MAX ? PREFUND_ICONS_MAX : (Number.isFinite(n) && n >= PREFUND_ICONS_DEFAULT && n <= PREFUND_ICONS_MAX ? n : PREFUND_ICONS_DEFAULT);
}
// Shared cancel log (rebalance, targeted outbid, pre-fund swap). Hard 4 per rolling hour on top of the 15-min cooldown (no daily cap - David, Dec 23 2026).
function prefundCancelBudgetWhy(now) {
  const log = obsList('cancelLog', 100).filter((e) => e && now - Number(e.at) <= 24 * 3600000);
  const last = log.reduce((m, e) => Math.max(m, Number(e.at) || 0), 0);
  if (last && now - last < REBAL_COOLDOWN_MS) return 'cooldown (last cancel ' + Math.round((now - last) / 60000) + 'm ago < 15m)';
  if (log.filter((e) => now - Number(e.at) <= 3600000).length >= PREFUND_CANCEL_MAX_PER_H) return PREFUND_CANCEL_MAX_PER_H + ' cancels in the last hour';
  return '';
}
// Sinks from the existing stream planner (fresh books only, cap free, never Zorin): targeted leg-icon -> em-leg-holo #2 -> em-leg-fa -> holo spill.
function diurnalSinkCandidates(now) {
  const out = [];
  let bs; try { bs = buildStreams(now); } catch (_) { return out; }
  for (const s of (bs && bs.streams) || []) {
    if (!s || s.order || !streamPlaceable(s, now)) continue;
    const id = s.bucket && s.bucket.id;
    let kind = '';
    if (s.mode === 'targeted' && id === 'leg-icon') kind = 'tgt-icon';
    else if (s.mode === 'generic' && id === 'em-leg-holo') kind = 'holo2';
    else if (s.mode === 'generic' && id === 'em-leg-fa') kind = 'fa';
    else if (id === 'em-leg-holo') kind = 'holo-spill';
    if (!kind) continue;
    out.push({ kind, stream: s, bucketId: id, targetKey: s.targetKey || '', targetName: s.targetName || '', price: Math.round(s.bid), pts: Number(s.bucket.pts) || 0 });
  }
  return out;
}
const PREFUND_SINK_RANK = { 'tgt-icon': 0, 'holo2': 1, 'fa': 2, 'holo-spill': 3 };
function prefundSwapDecision(now) {
  const why = (w) => { _diurnal.lastWhy = w; return { action: null, why: w }; };
  if (!pinGuardArmed()) return why('Pin Guard not armed - pre-fund off');
  if (!diurnalPrefundActive(now)) return why('pre-fund off');
  if (inRestWindow(now) || agreeGate()) return why('rest / agree dialog');
  if (!ordersFresh(now)) return why('Orders tab stale');
  const cb = prefundCancelBudgetWhy(now); if (cb) return why(cb);
  const age = (o) => { const t = Date.parse((o && (o.createdAt || o.created_at || o.created)) || ''); return Number.isFinite(t) ? now - t : -1; };
  const victims = S.openOrders.filter((o) => {
    if (!o || o.short === true || diurnalOrderProtected(o)) return false;
    const k = diurnalOrderClass(o);
    if (k !== 'std' && k !== 'tholo') return false;
    if ((Number(o.filled) || 0) > 0) return false;
    return age(o) >= REBAL_MIN_AGE_MS;
  }).sort((a, b) => (age(b) - age(a)) || ((Number(a.price) || 0) - (Number(b.price) || 0)));
  if (!victims.length) return why('no old std / T-holo order to swap');
  const victim = victims[0];
  const iconsOpen = S.openOrders.filter((o) => o && diurnalOrderClass(o) === 'tgt-icon').length;
  const cap = Math.floor(Number(S.wallet.balance) || 0) - heldBidsNotInBalance() + fundHorizonOrbs(now) - committedOpenOrders() + diurnalOrderLeft(victim);
  const sinks = diurnalSinkCandidates(now).filter((s) => {
    if (!(s.price > 0) || !(s.pts / s.price >= PREFUND_SINK_MIN_PPO)) return false;
    if (s.kind === 'tgt-icon' && iconsOpen >= prefundIconCap()) return false;
    if (/zorin/i.test(String(s.targetName || '') + ' ' + String(s.targetKey || ''))) return false;
    return s.price <= cap;
  }).sort((a, b) => (PREFUND_SINK_RANK[a.kind] - PREFUND_SINK_RANK[b.kind]) || (b.pts / b.price - a.pts / a.price));
  if (!sinks.length) return why('no affordable >= ' + PREFUND_SINK_MIN_PPO + '/o sink');
  const sink = sinks[0];
  _diurnal.lastWhy = 'swap ' + diurnalOrderClass(victim) + ' ' + (Number(victim.price) || 0) + 'o -> ' + sink.kind + ' ' + sink.price + 'o';
  return { action: 'prefund_swap', cancel: victim, sink, why: 'pre-fund swap: ' + _diurnal.lastWhy };
}
function diurnalNoteSwap() { _diurnal.swaps++; }

// ── E. Destination-aware card selling gate (DQS / SBO; auction listing keys off it too) ──
// v16.1 selling gate (David, Dec 24 2026 12:32 PM ET: spare duplicates top the wallet up; most points per day is the priority).
// Quick-sell proceeds land in the balance at once (David's live 15o quick-sell, Dec 24 4:00 PM ET). cfg.saleCreditDirect = false
// closes the gate if the site ever moves sale proceeds into the refill queue (pending), where a sale would only replace free regen.
// This replaces the v15.2.4 / v16.0.3 rule "DQS / SBO only fund an empty buy-order slot". Per-card DQS / SBO open in three modes:
//   topup - cash < live bids + largest open order + 600 (V161_FILL_PAD): the next fill must stay payable (even with all 20 slots
//           listed); with an Icon-size order (>= 1,000o) open the wallet is also kept in the 4,000-4,200 band (refill to 4,200 once
//           it is >= 300o under it and below 4,000), else one session refills to largest + 600 + 1,500 (V161_TOPUP_BUFFER);
//   arb   - DQS only: the drain saw a >= 0.88/o listing above its budget (<= 15 min ago); sell until cash covers it + the next fill;
//   fund  - an empty slot is blocked by the cash lines and a sale of <= 5,000o unblocks it (v16.0.3 rule; paused while regen >= 4,900).
// topup sells duplicates under min(recycle loss cap (0.61 live), 0.85); arb under min(cap, listing pts/orb - 0.25);
// neither sells a last copy. Top-up / arb sessions take the biggest-orb copies inside each 0.05 loss band (30 sessions x 12 cands/day).
// Sessions are trimmed to the orbs the mode needs, so sold orbs never pile up into a bank that pins regen.
function v161RegenCover() { return Math.round(Math.max(0, Math.min(2000, Number(S.wallet.perHour) || 0)) * V161_COVER_H); }
let _v161Res = null;
function v161SaleReserve(now) {
  const t = Number(now) || Date.now();
  if (_v161Res && t - _v161Res.at < 10 * 60000 && t >= _v161Res.at) return _v161Res.orbs;
  let orbs = 0, copies = 0;
  try {
    if (cfg.dqsOn && !S.colPartial && Array.isArray(S.holdings)) {
      rollDayIfNeeded(t);
      const left = Math.max(0, DQS_DAY_COPY_CAP - (Number(S.day.dqsCopies) || 0));
      const sessLeft = DQS_DAY_SESS_CAP - (Number(S.day.dqsSessions) || 0);
      const cap = Math.min(recycleLossCap(t), V161_TOPUP_LOSS_MAX);   // the copies a top-up may actually sell
      if (sessLeft >= 3 && left >= 50) {
        const seen = new Set(), opts = [];
        for (let i = 0; i < S.holdings.length; i++) {
          const c = S.holdings[i];
          if (!c || protectReason(c, t) || isZorin(c) || aucHoldbackClass(c) || mythicFaFoil(c)) continue;
          const g = printGroupKey(c);
          if (seen.has(g)) continue;
          seen.add(g);
          const qs = quickSellOrbs(c, S.sellCfg);
          if (!(qs > 0)) continue;
          const n = (S.holdingsByPrint.get(g) || {}).n || c.n;
          let q = 0;
          for (let k = n; k >= 2; k--) { if (marginalCopyPts(c, k) / qs > cap) break; q++; }
          if (q > 0) opts.push({ qs, q });
        }
        // the copies a top-up actually sells: biggest orbs per copy first, inside the day's copy cap and (sessions left x 12) cands
        opts.sort((a, b) => b.qs - a.qs);
        const maxCands = Math.max(0, sessLeft - 2) * DQS_SESSION_CANDS;
        for (let i = 0; i < opts.length && i < maxCands && copies < left; i++) { const q = Math.min(opts[i].q, left - copies); orbs += q * opts[i].qs; copies += q; }
      }
    }
  } catch (_) { orbs = 0; copies = 0; }
  orbs = Math.min(V161_SALE_RESERVE_MAX, Math.floor(orbs * 0.8));   // 80%: quarantined / skipped copies
  _v161Res = { at: t, orbs, copies };
  return orbs;
}
// Open orders run at most V161_COVER_AHEAD_MAX (22,000o) ahead of cash, backed by 8 h regen + the duplicate reserve; without direct
// sale credit only regen backs them, <= V161_COVER_AHEAD_NOSALE (3,500o).
function v161CoverExtra(now) { if (cfg.coverageOn === false) return 0; return cfg.saleCreditDirect === true ? Math.min(V161_COVER_AHEAD_MAX, v161RegenCover() + v161SaleReserve(now)) : Math.min(V161_COVER_AHEAD_NOSALE, v161RegenCover()); }
// The drain's committed - coverage floor counts regen only (<= 3,500o): future duplicate sales never back orbs the drain spends.
function v161DrainCover() { return cfg.coverageOn === false ? 0 : Math.min(V161_COVER_AHEAD_NOSALE, v161RegenCover()); }
function v161IconReserve(now) { return cfg.saleCreditDirect === true && cfg.coverageOn !== false ? v161SaleReserve(now) : 0; }
function v161ArbWant(now) {
  const a = S.v161Arb;
  if (!a || !(now - a.at <= V161_ARB_TTL_MS) || !(a.price > 0)) return null;
  const l = S.mkt && S.mkt.list && typeof S.mkt.list.get === 'function' ? [...S.mkt.list.values()].find((x) => x && x.item === a.item && x.from === a.price) : null;
  return l ? a : null;
}
function v161SellGate(now, kind) {
  const k = kind === 'sbo' ? 'sbo' : 'dqs';
  const regen = Number(S.wallet.regen) || 0;
  const hold = Number(S.obs.sellHoldUntil) || 0;
  if (now < hold) return { why: 'buy-order cancel ' + Math.round((now - (hold - CANCEL_SELL_HOLD_MS)) / 60000) + 'm ago - selling held until ' + diagTs(hold) + ' ET (slot being re-placed)', mode: '' };
  const held = heldBidsNotInBalance();
  const bal = Math.floor(Number(S.wallet.balance) || 0);
  const cash = bal - held;
  // Pass 8: sale proceeds land in the refill queue (wallet pending) - counted as on the way so a top-up never oversells; no sale above 5,000.
  if (bal > REGEN_CAP) return { why: 'balance ' + bal + ' > ' + REGEN_CAP + ' (no sale while the wallet is over the regen cap)', mode: '' };
  if (cfg.saleCreditDirect !== true) return { why: 'sale proceeds go to the refill queue and replace free regen 1:1 (a sale adds no orbs; saleCreditDirect off)', mode: '' };
  const due = cash + Math.max(0, Math.floor(Number(S.wallet.pending) || 0));
  const big = largestOpenOrderLeft();
  const topLoss = Math.min(recycleLossCap(now), V161_TOPUP_LOSS_MAX);
  if (big > 0 && due < big + V161_FILL_PAD) return { why: '', mode: 'topup', target: cfg.topupBandOn !== false && big >= V161_BAND_ORDER_MIN ? Math.max(big + V161_FILL_PAD, V161_BAND_HIGH) : big + V161_FILL_PAD + V161_TOPUP_BUFFER, cash: due, maxLoss: topLoss };
  if (cfg.topupBandOn !== false && big >= V161_BAND_ORDER_MIN && due < V161_BAND_LOW && V161_BAND_HIGH - due >= V161_TOPUP_MIN_SALE) return { why: '', mode: 'topup', target: V161_BAND_HIGH, cash: due, maxLoss: topLoss };
  const arb = v161ArbWant(now);
  const sessLeft = DQS_DAY_SESS_CAP - (Number(S.day && S.day.dqsSessions) || 0);
  if (k === 'dqs' && arb && due + held < arb.need && sessLeft >= V161_ARB_MIN_SESS_LEFT) return { why: '', mode: 'arb', target: arb.need - held, cash: due, maxLoss: Math.min(recycleLossCap(now), arb.ppo - V161_ARB_MARGIN) };
  const slotCap = effectiveMaxOpen(now);
  if (S.openOrders.length >= slotCap) return { why: 'all ' + slotCap + ' buy-order slots listed and cash ' + cash + 'o pays the next fill', mode: '' };
  if (regen >= DRAIN_UNPIN_REGEN) return { why: 'regen ' + Math.round(regen) + ' >= ' + DRAIN_UNPIN_REGEN + ' pinned (no slot sale while regen is wasted)', mode: '' };
  const planned = plannedEmptySlotBids(now);
  if (!planned.length) return { why: 'no qualifying buy-order slot to fund', mode: '' };
  let anyAffordable = false;
  try { anyAffordable = rankBuyOpportunities(now).some((x) => x.affordable); } catch (_) { anyAffordable = false; }
  if (anyAffordable) return { why: 'the next planned buy order is already affordable (' + planned.length + ' empty slot(s))', mode: '' };
  if (!saleFundsSlot(now, REGEN_CAP)) return { why: 'no empty slot becomes affordable even after +' + REGEN_CAP + 'o of sales (dead-sale guard)', mode: '' };
  return { why: '', mode: 'fund', target: 0, cash, maxLoss: Infinity };
}
function recycleGateReason(now, kind) { return v161SellGate(now, kind).why; }

// ── F. Regen-tied snipe floor + bidder-war filter ──

// ── G. Smart daily claim (claim at regen <= 2,500; hard 6:30 PM ET deadline, forced 10 min early) ──
function diurnalEtWallTs(ts, h, m) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date(ts));
  const g = (t) => Number(p.find((x) => x.type === t).value);
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'), g('second'));
  const off = asUtc - Math.floor(ts / 1000) * 1000;
  return Date.UTC(g('year'), g('month') - 1, g('day'), h, m) - off;
}
let _claimDlCache = { reset: 0, dl: 0 };
function diurnalClaimDeadline(now) {
  const reset = nextUtcMidnight(now);
  if (_claimDlCache.reset !== reset) _claimDlCache = { reset, dl: Math.min(reset - CLAIM_DEADLINE_PRE_RESET_MS, diurnalEtWallTs(reset - 1, CLAIM_DEADLINE_ET_H, CLAIM_DEADLINE_ET_M)) };
  return _claimDlCache.dl;
}
function diurnalClaimBackoffAt(now, mins) { return Math.min(now + mins * 60000, Math.max(now + 60000, diurnalClaimDeadline(now) - CLAIM_LEAD_MS)); }

// ── H. Hourly learner tick + Copy Diag ──
const _dTick = { at: 0, hourKey: '', fills0: null, drain0: null, expo: 0, capMs: 0 };
function diurnalHourKey(now) { return etDayKey(now) + 'T' + etHour(now); }
function diurnalTick(now) {
  const L = diurnalLearn();
  const fills = Number(S.day.orderFills) || 0, drainO = Number(S.day.drainOrbs) || 0;
  const hk = diurnalHourKey(now);
  if (!_dTick.hourKey) { Object.assign(_dTick, { at: now, hourKey: hk, fills0: fills, drain0: drainO, expo: 0, capMs: 0 }); diurnalPrefundActive(now); return; }
  const dt = Math.max(0, Math.min(120000, now - _dTick.at));
  _dTick.at = now;
  if (dt > 0) {
    let lam = 0, holoRank = 0;
    for (const o of S.openOrders) { if (!o || o.short === true) continue; const k = diurnalOrderClass(o); lam += diurnalLamOf(o, k === 'holo' ? holoRank : 0); if (k === 'holo') holoRank++; }
    _dTick.expo += lam * dt / 3600000;               // expected fills at index 1.0 (slot-hours x lambda)
    if ((Number(S.wallet.regen) || 0) >= REGEN_CAP - 10) _dTick.capMs += dt;
  }
  if (hk !== _dTick.hourKey) {
    const h = Number(_dTick.hourKey.split('T')[1]);
    const dF = Math.max(0, fills - (_dTick.fills0 ?? fills)), dD = Math.max(0, drainO - (_dTick.drain0 ?? drainO));
    if (h >= 0 && h < 24) {
      const exp = _dTick.expo * DIURNAL_PRIOR[h];
      const a = LEARN_ALPHA * Math.min(1, _dTick.expo / 1.5);
      if (a > 0 && exp > 0) {
        const target = Math.max(LEARN_MULT_MIN, Math.min(LEARN_MULT_MAX, Math.min(4, dF / exp)));
        L.mult[h] = Math.max(LEARN_MULT_MIN, Math.min(LEARN_MULT_MAX, (1 - a) * L.mult[h] + a * target));
      }
      L.expo[h] = Math.round((L.expo[h] * 0.9 + _dTick.expo) * 100) / 100;
      L.fills[h] = Math.round((L.fills[h] * 0.9 + dF) * 100) / 100;
      L.capMin[h] = Math.round((L.capMin[h] * 0.9 + _dTick.capMs / 60000) * 10) / 10;
      L.drainO[h] = Math.round(L.drainO[h] * 0.9 + dD);
      L.n++; L.at = now;
      try { lsWrite(DIURNAL_LS_KEY, L); } catch (_) {}
    }
    Object.assign(_dTick, { hourKey: hk, fills0: fills, drain0: drainO, expo: 0, capMs: 0 });
  }
  diurnalPrefundActive(now);
}
function diurnalDiagLines(now) {
  const L = diurnalLearn(), h = etHour(now), fc = regenForecast(now, FORECAST_HORIZON_MIN);
  const pf = diurnalPrefundActive(now);
  const fmtM = (m) => (m === Infinity ? '>3h' : m + 'm');
  const icons = S.openOrders.filter((o) => o && diurnalOrderClass(o) === 'tgt-icon').length;
  const cancelsH = obsList('cancelLog', 100).filter((e) => e && now - Number(e.at) <= 3600000).length;
  const claimDl = diurnalClaimDeadline(now);
  const out = [];
  out.push('[Diurnal] h' + h + ' idx ' + DIURNAL_PRIOR[h].toFixed(2) + 'x' + L.mult[h].toFixed(2) + ' | pin ' + fmtM(fc.pinMin) + ' cap ' + fmtM(fc.capMin)
    + ' | Pin Guard ' + (pinGuardArmed() ? 'armed (pin relief: DD12 regen >= ' + DRAIN_UNPIN_REGEN + ')' : 'OFF')
    + ' | pre-fund ' + (pf ? 'ON (horizon ' + PREFUND_HORIZON_H + 'h, icons ' + icons + '/' + prefundIconCap() + ', swaps ' + _diurnal.swaps + ', entries ' + _diurnal.pfEntries + ')' : 'off (horizon ' + FUND_HORIZON_H + 'h)')
    + ' | cancels ' + cancelsH + '/' + PREFUND_CANCEL_MAX_PER_H + ' h | snipe floor ' + SNIPE_MIN_PPO.toFixed(2) + '/o (night ' + SNIPE_NIGHT_MIN_PPO.toFixed(2) + ')'
    + ' | claim ' + (dailyClaimWhy(now) || 'held until ' + diagTs(dailyHoldUntil(now)) + ' ET at the latest') + ', deadline ' + diagTs(claimDl) + ' ET'
    + (_diurnal.lastWhy ? ' | last ' + _diurnal.lastWhy : ''));
  const cell = (i) => i + ':' + Math.round(L.fills[i] * 10) / 10 + 'f/' + Math.round(L.capMin[i]) + 'p/' + Math.round(L.drainO[i]) + 'd';
  out.push('[Diurnal 24h fill/pin-min/drain-o] ' + Array.from({ length: 24 }, (_, i) => cell(i)).join(' ') + ' | n ' + L.n);
  return out;
}


  // ===== v16 splice: dd28_endgame_bridge_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════
// DD28 / DD46 ENDGAME BRIDGE — v16.0.0 drop-in (v17 lanes behind flags)  · Dec 23 2026
// 1. 8-unowned-level Icon coverage fix: when generic leg-icon is OFF, Extreme legendary levels David owns in NO version are
//    targeted candidates (zeroOk from the RUNTIME generic state, pack-aware) and get a name (static seed from the pack-contents
//    payload already on disk + passive /api/packs/<p>/cards reads), so the By-card executor can place them. Zero API calls.
// 2. Dynamic Icon first-copy slot taper 6 -> 3 -> 1 (one step per dwell, never skips, never cancels: only gates NEW placements).
// 3. v17 drain-funded 2nd-copy Icon lane: k=2 only (2,867 pts), bid <= 2,356o (1.217/o), auto-off when drain pts/orb > 1.15 or
//    unknown, funded only from orbs headed to the drain after every first-copy (>= 1.35/o) need, max 3 slots. k>=3 hard-forbidden.
// 4. Passive new-level detector + Copy Diag pool-remaining / run-out KPIs.
// Pure logic: no fetch / XHR / DOM / click / cancel. Every input comes from state the script already holds (ctx).
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
const EB = Object.freeze({
  ICON_ID: 'leg-icon',
  FIRST_FLOOR_PPO: 1.35,
  SECOND_MAX_BID: 2356,             // 2,867 / 2,356 = 1.217/o
  SECOND_DRAIN_MAX_PPO: 1.15,       // lane admitted only while drain pts/orb <= this
  SECOND_ADMIT_MARGIN: 0.05,        // and lane ppo >= drain + margin
  SECOND_REENABLE_DWELL_MS: 60 * 60000,
  SECOND_SLOTS: 3,
  COPY_HARD_MAX: 2,                 // never own / order a 3rd copy of a print
  TAPER_STEPS: [6, 3, 1],
  TAPER_START: 3,
  TAPER_SPILL_HI: 14000,            // orbs/day headed to drain
  TAPER_FLOW_HI: 2.0,               // capturable icon fills/day over remaining unowned prints
  TAPER_FLOW_LO: 0.5,
  TAPER_DWELL_MS: 2 * 3600000,
  REOPEN_MS: 24 * 3600000,          // a new Extreme legendary level holds the lane at >= 3 for 24 h
  DRAIN_MIN_ORBS: 1500,             // below this many drained orbs in 24 h the drain pts/orb is "unknown"
  DAY_MS: 24 * 3600000,
  WEEK_MS: 7 * 24 * 3600000,
});
// Extreme legendary level names (key -> name) from the site's own /api/packs/extreme/cards payload (read-only, Dec 23 2026 15:0x ET).
// Used only when no passive source has named the level yet; the executor still verifies the hit by level id + title.
const EB_NAME_SEED = {"7174110":"The Ultimate Phase","8147005":"Down Bass","14977845":"Uprise","15265393":"The Hell Factory","16023141":"A Bizarre Phantasm","17711004":"Conical Depression","18697406":"Retention","20077821":"Red World Rebirth","20159880":"Plasma Pulse III","20321297":"Heartbeat","20329544":"Betrayal of Fate","20761188":"Allegiance","22183448":"WcropoliX","24301797":"Falling Up","25449475":"Fexty","25610878":"aftermath","26157409":"Elite Z Rebirth","27580467":"Hatred","27908448":"Artificial Ideology","30194711":"Niflheim","30219145":"HyperSonic","30586021":"M A N I X","32688321":"Incipient","32969607":"Devil Vortex","33387622":"SubSonic","33498127":"SARY NEVER CLEAR","36449129":"NecropoliX","37398911":"Stalemate Redux","38235367":"Quantum Processing","38754426":"Killbot","40292513":"Spacial Rend","42117203":"Hyper Paracosm","45239692":"The Lost Existence","46763581":"kowareta","48175126":"Idols","48267315":"Visible Ray","48991380":"Maniacal Chains","49072489":"Through The Gates","49291867":"WOW","52113279":"Removed Submission","52303420":"Requiem","52919433":"Arctic Lights","52955167":"Deimos","53443974":"Necromancer","54588072":"INNARDS","54953085":"Thinking Space","55274070":"Freedom08","55547703":"Sunset Sandstorm","55624478":"Ragnarok","56703691":"Ouroboros","57433866":"BuTiTi III","57600307":"Cognition","58161496":"Renevant","58252259":"Ethereal Artifice","58578389":"Khorne","58811846":"Astral Divinity","59209010":"Spectrum Cyclone","59899374":"Prismatic Haze","60284098":"Maybe Possibly Thing","62138313":"Molten Gear","62556400":"Codependence","64658786":"Wasureta","65588448":"Fragile","66291197":"Cybernetic Crescent","68600127":"Silent Club","68688849":"Sonic Wave Rebirth","68848817":"moment","68908396":"Frozen Cave","69010770":"Dark Odyssey","69108628":"Broken Signal","69333212":"Promethean","71025973":"Oblivion","71434979":"Trueffet","71885708":"Graceful","71912451":"RUST","72744364":"Hard Machine","75286957":"Shukketsu","76543324":"Verdant Landscape","78051190":"Night Rider","79771070":"Aerial Gleam","79997992":"Shardscapes","80177488":"Quaoar","81011195":"walter white","81139702":"The Hallucination","82172844":"Cobwebs","82544060":"Mayhem","84325817":"TROLLMACHINE","85133223":"poocubed","85383554":"Stereo Extremeness","87665224":"KOCMOC","88203501":"UNKNOWN","88611404":"NEUTRA","89414220":"MINUSdry","90390075":"Solar Flare","90477539":"Saul Goodman","91351939":"Tunnel of Despair","93091893":"Deimos","93917076":"The Lightning Rod","95435650":"Floating Outskirts","95851008":"Eyes in the Water","96314787":"Deadlier Clubstep","98163412":"The Abyss","98929172":"Death","99195742":"im happy 4 you","99335322":"Terminal Heaven","101478916":"Eon","103998262":"Free Solo","105593215":"ORDINARY","107741051":"Natural Disaster","107805281":"Menace","110500920":"The Yangire","110534288":"Based After Based","110705712":"limbo but uwu ig idk","110815379":"Spectre","110991117":"Waterfall","111113059":"Project BUZZKILL","112412828":"Clarity","112482571":"glungus","113224510":"CaveOfTheScarletSky","113443235":"Apocalyptic Trilogy","113464561":"Lovers Sadness","113599729":"Subterminal Point","113959291":"Silentlocked","114283297":"andromeda","114990369":"Gaggatrondra","115650566":"Controlled Chaos","115705984":"Nullspace","115881666":"Rabbit Hole","119709734":"Meat Tower","120012581":"Defeated Circles","120213958":"fake sunrise","120255728":"Sevvend Clubstep","122391065":"IWannaPlatformerList","125317359":"BRITNEY NO SCLEARS","125430986":"Crime And Punishment","126360881":"i loved you","127997391":"Subsuming Vortex","129207974":"Marathon","130891319":"cognitohazard","131044852":"ANGEL ON A SATELLITE","132898839":"Next Stage","134942736":"Penumbral","135473812":"Monitoring","135661111":"The Bloop","136396693":"Master of Puppets","138615726":"GLUNGUS ADVENTURES","138704906":"Ultra Paracosm","138781722":"KILLSTEALER","142896409":"Green Bullet","143718114":"NervHell","144087103":"Cycles X","145709435":"FOREST OF SPIKES","146066774":"Tung Tung Sahurcles"};

/* v16.0.0: createEndgameBridge removed - not instantiated in this build (returns in v16.1 with its wiring) */
// (CommonJS export trailer stripped for userscript)


  // ===== v16 splice: dd63_drain_dup_guard_snippet.js =====
// ==== GachaGD v16.0.0 drop-in: Duplicate-print / duplicate-level guard for the Cap-Guard drain + drain-priced sniper (Deep Dive 63) ====
// Forensics (v15.2.1 live, Dec 23 2026): 04:35:44 ET the surplus drain bought a 2nd Red World Rebirth Legendary Icon
// (plain|20077821|icon|1) by Buy now at 2,700o = 1.06/o (2nd-copy value 2,867 pts). That cleared the 0.65/o drain floor, so the
// drain treats duplicates as fair targets by design. 04:36:31 ET it tried the same print again (a 3rd copy at 2,341 pts); only
// "listing tile not on the Browse page" stopped it, and that failure wrote the drain:plain|20077821|icon|1 quarantine.
// v15.3.1 / v15.3.2 drainExchangeCandidates, executeDrainBuy and evaluateAuctionSnipe are byte-identical on this path.
//
// Paste inside the main IIFE after marginalCopyPts / printGroupKey / plainItemKey / isZorin and create once:
//   const dupGuard = createGdV16DrainDupGuard({ S, cfg, printGroupKey, plainItemKey, cardBasePts, marginalCopyPts, decodeMods,
//     isZorin, marketRefOf, openOrderItems, etDay, diagTrace });
// Then DELETE the owned / gain / ppo lines in drainExchangeCandidates, executeDrainBuy (after the Buy button price read) and
// evaluateAuctionSnipe, and rewrite them in place on dupGuard.check(...) (see INTEGRATION at the bottom). No stacking.
// Hard locks kept: Zorin is refused again here (on top of the callers' lock); the module never presses anything, never
// cancels, never lists, and never creates a request (no fetch / XHR / GM request / beacon / socket). Its only inputs are
// state the page's own reads already filled (holdings, Browse list, item quotes, Orders tab).
/* v16.0.0: createGdV16DrainDupGuard removed - not instantiated in this build (returns in v16.1 with its wiring) */
// INTEGRATION (v16.0.0, rewrite in place):
//  drainExchangeCandidates: const g = dupGuard.check({ card: { key: l.key, rarity: l.rarity, modifiers: l.mods }, item: l.item,
//    price: l.from, path: 'drain-list', now }); if (!g.ok) continue; push { gain: g.gain, ppo: g.ppo, isNew: !g.dup }.
//  executeDrainBuy, after "const price = numOf(txt(buyBtn))": const g = dupGuard.check({ ..., price, path: 'drain-buynow' });
//    if (!g.ok) return fail('dup guard: ' + g.why, g.code !== 'relock'); then dupGuard.noteAttempt(card) just before hpress(buyBtn);
//    on post.ok: dupGuard.noteAcquired(card, 'drain', c.item) (the local holdingsByPrint +1 is deleted; the ledger replaces it).
//  evaluateAuctionSnipe: const g = dupGuard.check({ card: c, price: minBid, path: drain ? 'drain-snipe' : 'snipe', now });
//    if (!g.ok) return null; maxPay = Math.min(maxPay, g.maxPay); noteAttempt before the bid press; noteAcquired on a win.
//  Orders-tab fill ingest: dupGuard.noteAcquired(fill card, 'order-fill', fill.item) for every new fillSeen id.
//  ctx.marketRefOf(item): { recent: S.recentItemQuotes.get(item)?.recent, est: ...?.est, bestBid: S.marketBids.top[item] } or null.
//  ctx.openOrderItems(): items of open targeted (plain| / special|) orders from the last Orders-tab read.
//  Copy Diag: L.push(dupGuard.diagLine(now)) in the [Surplus Drain] block.
// (CommonJS export trailer stripped for userscript)


  // ===== v16 splice: dd165_targeted_icons_snippet.js =====
// ==== GachaGD v16.0.0 drop-in: Targeted-Icon 4-multiplier engine + rival-ownership tiering (Deep Dive 42, from GAC-165 + DD3 pass 2) ====
// Paste inside the main IIFE. It replaces, in place (delete the v15.3.1 bodies, no stacking):
//   - targetedBidFor (L1886)              -> ti.targetedBid
//   - targetedRateOf (L1958)              -> ti.lamPerHour
//   - the targeted section of bucketOptions (L1985-2002: the "!levelNameOf(k)" skip, the "!tb.info && !isListed" skip and the
//     "active.length ? active : raw" filter that truncated leg-icon to 39-41 of 72 candidates) -> ti.buildTargets
//   - the exact-name row pick in the targeted placer (L3804-3818: "exact.length !== 1" abort on 12 name collisions)
//     -> ti.pickSearchRow + ti.confirmOpenedKey
//   - genericOk for leg-icon                -> ti.genericAllowed (generic leg-icon is permanently false)
// Multipliers: (1) full 72-Icon universe visibility, (2) key-based card lookup, (3) flow-optimal pricing (leg-icon 2,356o = 1.721/o,
// em-leg-std 154o, band ceiling 156o), (4) rival-ownership tiers A/B/C under the v16 flat 2,451o ceiling (wall-jumps 2,401 -> 2,451 on
// outbid only, 6 h sit-second / 72 h concede, <= 6 icon cancels/day, tgtMinOpen 4 / tgtCap 6, 0.49/day pool guard). Dead targeted
// buckets are switched off and the targeted-icon-fills Copy Diag KPI alerts when fills 48 h / expected 48 h < 0.5 or the harvestable
// pool < tgtMinOpen (alert only: it never re-enables generic leg-icon).
// Network budget: this module never calls fetch/XHR and never creates a request. It only reads ctx state the passive hook fills.
// Hard locks untouched: no sell/trade-in/P2P/auction path lives here; it only prices and ranks buy-order candidates.
// ctx: { S, cfg, levelNameOf, ownsExact(key, rarity, combo), poolKeys(bucket), openItems(): Set<item>, competingTopExMine(item, now),
//        liveCapturable7d(item, bid, now) -> number|null, isListed(key, bucket), now, warn, diagCount }
function createGdV16TargetedIcons(ctx) {
  'use strict';
  const S = ctx.S;
  const cfg = ctx.cfg || {};
  const nowMs = ctx.now || (() => Date.now());
  const count = (m, k, n) => { try { if (ctx.diagCount) ctx.diagCount(m, k, n); } catch (_) {} };
  const warn = (m) => { try { if (ctx.warn) ctx.warn(m); } catch (_) {} };
  // Lowest price whose plain seller net (p - max(1, floor(2% p))) beats qs: the executor's own minClearBid (ctx), same formula as fallback.
  const feeMinClear = (qs) => {
    const q = Math.max(0, Math.floor(Number(qs) || 0));
    if (typeof ctx.minClearBid === 'function') { const v = Math.floor(Number(ctx.minClearBid(q)) || 0); if (v > q) return v; }
    let p = q + 1; while (p - Math.max(1, Math.floor(p * 0.02)) <= q) p++;
    return p;
  };

  const TI_SNAPSHOT = '2026-12-23 14:49 ET';
  const LEG_ICON_PTS = 4055;
  const FLOOR_PPO = 1.35;
  // Bid targets: clear the recurring order band (icon 2,350-2,355; em-leg-std 153). Public tape Dec 23: icon sales <= 2,301 in the
  // last 24 h = 10 of 150, <= 2,356 = 98 of 150 (~10x the seller flow for 0.04 pts/o); em-leg-std 154o sees 57% of flow vs 13% at 125o.
  const BID_TARGET = Object.freeze({ 'leg-icon': 2356, 'em-leg-std': 154 });
  // v16 param lock (icons, DD20/DD51): flat 2,451o ceiling for tiers A/B/C (4055 / 2451 = 1.654 >= 1.65 pts/orb). Open at 2,356o
  // (OB-2 tie guard may push it to 2,357 / 2,358), then wall-jump 2,401 -> 2,451 only when a competitor sits at or above us.
  // Outbid above the ceiling: sit second 6 h, then cancel + rotate, and concede that print for 72 h. <= 6 icon cancels / ET day.
  const ICON_CEIL = 2451, ICON_CEIL_MIN_PPO = 1.65;
  const ICON_WALLS = Object.freeze([2401, 2451]);
  const ICON_TIE_GUARD_MAX = 2;               // 2356 taken -> 2357 -> 2358, never further without a wall jump
  const TIER_CEIL = Object.freeze({ A: ICON_CEIL, B: ICON_CEIL, C: ICON_CEIL });
  const TIER_RANK = Object.freeze({ A: 0, B: 1, C: 2 });
  const TIER_WEIGHT = Object.freeze({ A: 1.00, B: 0.97, C: 0.94 }); // sortKey tie-break weights (lock: est*(4055 - 1.35*P) x tier)
  const EM_STD_CEIL = 165;                    // em-leg-std band [154, 165] (DD87 / lock holoFaStd.emLegStd; 250 / 165 = 1.515 pts/orb)
  const TGT_MIN_OPEN = 4, TGT_CAP = 6, TGT_RESERVED_FIRST = 2;
  const SLOT_GATE_BASE = 4500, SLOT_GATE_STEP = 1000, SLOT_COLLAPSE_CASH = 2000, SLOT_NO_REEXPAND_MS = 2 * 3600000;
  const SIT_SECOND_MS = 6 * 3600000, CONCEDE_MS = 72 * 3600000;
  const POOL_GUARD_MIN_LAM_DAY = 0.49;        // harvestable print = est fills/day >= 0.49 (lock poolGuardReleaseBelowFillsPerDay)
  // Targeted lanes with ~zero per-print seller flow at >= 1.50/o (7d public tape): off for targeting. Generic em-leg-fa / em-leg-holo stay.
  // v16.0.2 (David, pool goal Dec 23 23:54 ET): targeted E/M Legendary Holo / Full Art may buy any missing print, zero-copy included.
  const DEAD_TARGETED = Object.freeze(['em-myth-std', 'em-myth-foil', 'em-myth-fa', 'em-leg-ff']);
  const MIN_LAM_DAY = 0.02;    // never 0: an illiquid print stays visible (ranked last) instead of being dropped
  const KPI_WINDOW_MS = 48 * 3600000;
  const KPI_RATIO_MIN = 0.5;   // lock kpiAlert: icon fills 48h / expected fills 48h < 0.5, or harvestable pool < tgtMinOpen
  const KPI_EXP_SAMPLE_MS = 15 * 60000;
  const KPI_ALERT_EVERY_MS = 6 * 3600000;

  // [key, name, rival tier, blended fills/day @2,356 (0.5*n24 + 0.5*n7/7), capturable 7d sales @2,356, standing top]
  // Baked offline from the public tape (zero in-script API calls); refreshed by the 8-hour deep-dive routine.
  const ICON_CATALOG = Object.freeze([
    ["135661111", "The Bloop", 'B', 0.64, 2, 2300],
    ["127997391", "Subsuming Vortex", 'C', 0, 0, 2300],
    ["138704906", "Ultra Paracosm", 'B', 0.64, 2, 2750],
    ["114283297", "andromeda", 'B', 0.71, 3, 2300],
    ["120012581", "Defeated Circles", 'A', 0.21, 3, 2688],
    ["110815379", "Spectre", 'B', 0.36, 5, 2300],
    ["107805281", "Menace", 'C', 0.79, 4, 2300],
    ["130891319", "cognitohazard", 'A', 0.71, 3, 2300],
    ["93917076", "The Lightning Rod", 'B', 0.71, 3, 2300],
    ["113599729", "Subterminal Point", 'A', 0.79, 4, 2300],
    ["87665224", "KOCMOC", 'B', 0, 0, 2300],
    ["95851008", "Eyes in the Water", 'B', 0.79, 4, 2300],
    ["49072489", "Through The Gates", 'A', 2, 7, 2300],
    ["143718114", "NervHell", 'B', 2.21, 10, 2300],
    ["85133223", "poocubed", 'B', 0.36, 5, 2300],
    ["89414220", "MINUSdry", 'B', 0.29, 4, 2300],
    ["96314787", "Deadlier Clubstep", 'B', 1.43, 6, 2300],
    ["81139702", "The Hallucination", 'B', 1.93, 6, 2300],
    ["90477539", "Saul Goodman", 'A', 1.79, 4, 2300],
    ["125317359", "BRITNEY NO SCLEARS", 'B', 1.36, 5, 2500],
    ["114990369", "Gaggatrondra", 'A', 2.6, 8.4, 2300],
    ["90390075", "Solar Flare", 'A', 0.79, 4, 2300],
    ["82544060", "Mayhem", 'B', 2.5, 7, 2300],
    ["81011195", "walter white", 'C', 2, 7, 2300],
    ["110500920", "The Yangire", 'B', 1.43, 6, 2300],
    ["110991117", "Waterfall", 'B', 1.57, 8, 2300],
    ["107741051", "Natural Disaster", 'A', 1.57, 8, 2300],
    ["71025973", "Oblivion", 'A', 1.36, 5, 2300],
    ["76543324", "Verdant Landscape", 'A', 3.74, 10.3, 2300],
    ["75286957", "Shukketsu", 'A', 2.17, 9.5, 2300],
    ["79771070", "Aerial Gleam", 'A', 2.5, 7, 2300],
    ["110705712", "limbo but uwu ig idk", 'A', 3.69, 9.6, 2300],
    ["71885708", "Graceful", 'A', 3.43, 13, 2300],
    ["65588448", "Fragile", 'C', 0.79, 4, 2300],
    ["88611404", "NEUTRA", 'C', 0.71, 3, 2300],
    ["72744364", "Hard Machine", 'C', 1.71, 3, 2300],
    ["69333212", "Promethean", 'B', 0, 0, 2300],
    ["54953085", "Thinking Space", 'C', 0.71, 3, 2300],
    ["57600307", "Cognition", 'A', 2, 7, 2300],
    ["68600127", "Silent Club", 'A', 0.07, 1, 2300],
    ["48267315", "Visible Ray", 'C', 1.71, 3, 2300],
    ["59209010", "Spectrum Cyclone", 'C', 0.71, 3, 2300],
    ["66291197", "Cybernetic Crescent", 'C', 0.07, 1, 2300],
    ["68688849", "Sonic Wave Rebirth", 'C', 0, 0, 2300],
    ["115650566", "Controlled Chaos", 'B', 0.29, 4, 2300],
    ["49291867", "WOW", 'C', 0.07, 1, 2300],
    ["78051190", "Night Rider", 'C', 0, 0, 2300],
    ["58252259", "Ethereal Artifice", 'B', 0.14, 2, 2300],
    ["58811846", "Astral Divinity", 'C', 0.07, 1, 2300],
    ["33387622", "SubSonic", 'C', 0.64, 2, 2300],
    ["52113279", "Removed Submission", 'C', 1.21, 3, 2300],
    ["20329544", "Betrayal of Fate", 'B', 0.57, 1, 2300],
    ["48175126", "Idols", 'C', 0.14, 2, 2300],
    ["15265393", "The Hell Factory", 'A', 0.21, 3, 2300],
    ["16023141", "A Bizarre Phantasm", 'B', 0.64, 2, 2300],
    ["17711004", "Conical Depression", 'C', 0.14, 2, 2300],
    ["54588072", "INNARDS", 'C', 0.29, 4, 2300],
    ["20159880", "Plasma Pulse III", 'C', 0.57, 1, 2300],
    ["30194711", "Niflheim", 'B', 0.07, 1, 2300],
    ["20321297", "Heartbeat", 'C', 0.57, 1, 2300],
    ["18697406", "Retention", 'C', 0.64, 2, 2300],
    ["30586021", "M A N I X", 'B', 0.71, 3, 2300],
    ["7174110", "The Ultimate Phase", 'B', 0.71, 3, 2300],
    ["69108628", "Broken Signal", 'B', 0.57, 1, 2300],
    ["14977845", "Uprise", 'C', 0.07, 1, 2300],
    ["112412828", "Clarity", 'A', 1.43, 6, 2300],
    ["45239692", "The Lost Existence", 'B', 1.29, 4, 2300],
    ["135473812", "Monitoring", 'B', 1.14, 2, 2300],
    ["126360881", "i loved you", 'B', 0, 0, 2300],
    ["125430986", "Crime And Punishment", 'B', 0, 0, 2300],
    ["103998262", "Free Solo", 'C', 0.14, 2, 2300],
    ["98163412", "The Abyss", 'C', 0.14, 2, 2300],
  ].map((r) => Object.freeze({ key: r[0], name: r[1], tier: r[2], lamDay: r[3], n7: r[4], top: r[5] }))); 
  const ICON_BY_KEY = new Map(ICON_CATALOG.map((r) => [r.key, r]));
  // Same-name levels across the legendary + mythic tabs of all three packs (site exact search spans rarity and pack).
  const NAME_COLLISIONS = new Map([
    ["ultra paracosm", [["138704906", 'extreme', 'legendary', 'Extreme'], ["11588490", 'easy-medium', 'mythic', 'Easy']]],
    ["deimos", [["93091893", 'extreme', 'legendary', 'Extreme'], ["52955167", 'extreme', 'legendary', 'Extreme']]],
    ["mayhem", [["82544060", 'extreme', 'legendary', 'Extreme'], ["23208646", 'easy-medium', 'legendary', 'Medium']]],
    ["requiem", [["52303420", 'extreme', 'legendary', 'Extreme'], ["379772", 'easy-medium', 'legendary', 'Easy']]],
    ["m a n i x", [["30586021", 'extreme', 'legendary', 'Extreme'], ["26557207", 'easy-medium', 'legendary', 'Medium']]],
    ["monitoring", [["135473812", 'extreme', 'legendary', 'Extreme'], ["118026710", 'hard-insane', 'legendary', 'Insane']]],
    ["megalovania", [["34211041", 'easy-medium', 'legendary', 'Medium'], ["15427055", 'hard-insane', 'legendary', 'Hard']]],
    ["chaoz airflow", [["8693225", 'easy-medium', 'legendary', 'Medium'], ["3471703", 'easy-medium', 'legendary', 'Medium']]],
    ["the end", [["42242421", 'easy-medium', 'legendary', 'Medium'], ["63915746", 'hard-insane', 'legendary', 'Insane']]],
    ["shiver", [["64246771", 'easy-medium', 'legendary', 'Medium'], ["56210242", 'easy-medium', 'legendary', 'Easy']]],
    ["deadlocked v2", [["12174771", 'easy-medium', 'mythic', 'Medium'], ["14147662", 'hard-insane', 'legendary', 'Insane']]],
    ["shadow temple", [["25347934", 'hard-insane', 'legendary', 'Hard'], ["2891681", 'hard-insane', 'legendary', 'Hard']]],
  ].map((r) => [r[0], r[1].map((k) => ({ key: k[0], pack: k[1], rarity: k[2], diff: k[3] }))]));
  const META_BY_KEY = new Map();
  for (const [name, keys] of NAME_COLLISIONS) for (const m of keys) META_BY_KEY.set(m.key, Object.assign({ name }, m));
  for (const r of ICON_CATALOG) if (!META_BY_KEY.has(r.key)) META_BY_KEY.set(r.key, { key: r.key, name: r.name, pack: 'extreme', rarity: 'legendary', diff: 'Extreme' });

  const normName = (s) => { let t = String(s == null ? '' : s); try { t = t.normalize('NFKC'); } catch (_) {} return t.replace(/\s+/g, ' ').trim().toLowerCase(); };
  const itemOf = (bucket, key) => 'plain|' + key + '|' + bucket.combo + '|1';

  // ---------- policy ----------
  function targetedEnabled(bucket) {
    if (!bucket || !bucket.targeted) return false;
    if (DEAD_TARGETED.includes(bucket.id)) return false;
    return cfg.targetedOn !== false;
  }
  // Generic leg-icon is permanently OFF (v16 lock: never auto-enable, no cfg override).
  function genericAllowed(bucket) {
    if (!bucket || !bucket.generic) return false;
    if (bucket.id === 'leg-icon' || GENERIC_CUT_IDS.includes(bucket.id)) return false;
    return true;
  }
  function tierOf(key) { const r = ICON_BY_KEY.get(String(key)); return r ? r.tier : 'C'; } // unknown icon = treat as contested
  function nameOf(key) { const k = String(key); return (ctx.levelNameOf && ctx.levelNameOf(k)) || (META_BY_KEY.get(k) || {}).name || null; }

  // ---------- multiplier 1: full universe visibility ----------
  // Every baked icon the player does not own as an exact Icon print, plus any live pool key the catalog does not know yet.
  function iconUniverse(bucket) {
    const out = [], seen = new Set();
    const add = (k) => { k = String(k); if (seen.has(k)) return; seen.add(k); if (!ctx.ownsExact(k, bucket.rarity, bucket.combo)) out.push(k); };
    for (const r of ICON_CATALOG) add(r.key);
    const live = ctx.poolKeys ? ctx.poolKeys(bucket) : null;
    if (Array.isArray(live)) for (const k of live) add(k);
    return out;
  }

  // ---------- multiplier 3 + 4: pricing under the flat 2,451o lock, never against our own order ----------
  function hardCeilOf(bucket, key) {
    const floorCeil = Math.floor(bucket.pts / FLOOR_PPO);
    if (bucket.id === 'em-leg-std') return Math.min(floorCeil, EM_STD_CEIL);
    if (bucket.id !== 'leg-icon') return floorCeil;
    return Math.min(floorCeil, TIER_CEIL[tierOf(key)] || ICON_CEIL);
  }
  // Legendary Icon price ladder: 2,356 open (+ tie guard to 2,358), else the first wall strictly above the competing top.
  function iconStepAbove(cTop, minClear) {
    const open = Math.max(BID_TARGET['leg-icon'], minClear);
    if (cTop + 1 <= open) return open;
    if (cTop + 1 <= open + ICON_TIE_GUARD_MAX) return cTop + 1;
    for (const w of ICON_WALLS) if (w > cTop) return w;
    return 0;
  }
  // competing top must exclude our own order (ctx.competingTopExMine) so we never raise against ourselves.
  function targetedBid(bucket, key, now) {
    const item = itemOf(bucket, key);
    const ceil = hardCeilOf(bucket, key);
    const minClear = feeMinClear(bucket.qs);   // fee-aware: hi-leg-std QS 150 -> 154 (151 nets 148 after the 2% fee and is refused)
    const cTop = Math.max(0, Math.floor(Number(ctx.competingTopExMine ? ctx.competingTopExMine(item, now) : 0) || 0));
    let bid;
    if (bucket.id === 'leg-icon') {
      bid = iconStepAbove(cTop, minClear);
      if (!(bid > 0) || bid > ceil) return { bid: 0, item, ceil, cTop, why: 'icon ceiling ' + ceil + 'o <= competing top ' + cTop + 'o' };
    } else {
      const target = BID_TARGET[bucket.id] || minClear;
      bid = Math.max(target, minClear, cTop > 0 ? cTop + 1 : 0);
      if (bid > ceil) return { bid: 0, item, ceil, cTop, why: 'ceiling ' + ceil + 'o < ' + bid + 'o' };
    }
    return { bid, item, ceil, cTop };
  }

  // ---------- outbid state: icon cancel budget, 6 h sit-second, 72 h concede (persisted in S.tiOutbid) ----------
  const etDay = (t) => { try { return new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); } catch (_) { return new Date(t - 5 * 3600000).toISOString().slice(0, 10); } };
  function obState(t) {
    if (!S.tiOutbid || typeof S.tiOutbid !== 'object') S.tiOutbid = {};
    const o = S.tiOutbid;
    if (!o.since || typeof o.since !== 'object') o.since = {};
    if (!o.concede || typeof o.concede !== 'object') o.concede = {};
    delete o.day; delete o.cancels;   // v16.0.0: no private daily Icon cancel cap (shared cancel budget only)
    for (const k of Object.keys(o.since)) if (!(Number(o.since[k]) > 0)) delete o.since[k];
    for (const k of Object.keys(o.concede)) if (!(Number(o.concede[k]) > t)) delete o.concede[k];
    return o;
  }
  // Call once per icon cancel the placer actually executed (reprice cancel or rotate cancel).
  function noteIconCancel(key, now, rotated) {
    const t = Number(now) || nowMs(); const o = obState(t);
    delete o.since[String(key)];
    if (rotated) o.concede[String(key)] = t + CONCEDE_MS;
  }
  function isConceded(key, now) { const t = Number(now) || nowMs(); return Number(obState(t).concede[String(key)]) > t; }
  // An open order needs action only when a competitor (not us) sits at or above it.
  // leg-icon: wall-jump while budget lasts; above the 2,451 ceiling sit second 6 h, then cancel + rotate (72 h concede).
  function repriceFor(bucket, key, openPrice, now) {
    const t = Number(now) || nowMs();
    const tb = targetedBid(bucket, key, t);
    const p = Math.floor(Number(openPrice) || 0);
    if (bucket.id !== 'leg-icon') {
      if (!(tb.bid > 0)) return { action: 'cancel', why: tb.why };
      if (tb.cTop >= p) return { action: 'reprice', bid: tb.bid };
      return { action: 'keep' };
    }
    const o = obState(t), k = String(key);
    if (tb.cTop < p) { delete o.since[k]; return { action: 'keep' }; }
    if (tb.bid > p) {
      delete o.since[k];
      return { action: 'reprice', bid: tb.bid, why: (ICON_WALLS.includes(tb.bid) ? 'wall-jump ' : 'tie guard ') + p + 'o -> ' + tb.bid + 'o' };
    }
    if (!(Number(o.since[k]) > 0)) o.since[k] = t;
    const sat = t - Number(o.since[k]);
    if (sat < SIT_SECOND_MS) return { action: 'sit-second', why: 'outbid above ' + ICON_CEIL + 'o ceiling: sit second ' + Math.round(sat / 60000) + 'm / 6h' };
    return { action: 'cancel', rotate: true, concedeH: CONCEDE_MS / 3600000, why: 'outbid above ' + ICON_CEIL + 'o for 6h: cancel + rotate, concede 72h' };
  }

  // Fill rate in fills/hour for one top order at bid. Prior = baked fills/day at 2,356 (scaled to ~1/10 below the 2,350 band);
  // live capturable 7d sales at <= bid (passively captured) blend in 50/50 when present. Floor MIN_LAM_DAY keeps it visible.
  function lamDayFor(bucket, key, bid, now) {
    let prior;
    const r = ICON_BY_KEY.get(String(key));
    if (bucket.id === 'leg-icon' && r) prior = bid >= 2356 ? r.lamDay : (bid >= 2350 ? r.lamDay * 0.5 : r.lamDay * 0.1);
    else prior = (Number(ctx.rComboOf ? ctx.rComboOf(bucket) : 0.004) || 0.004) * 24;
    const live = ctx.liveCapturable7d ? ctx.liveCapturable7d(itemOf(bucket, key), bid, now) : null;
    const lam = Number.isFinite(live) && live >= 0 ? 0.5 * prior + 0.5 * (live / 7) : prior;
    return Math.max(MIN_LAM_DAY, lam);
  }
  function lamPerHour(bucket, key, bid, now) { return lamDayFor(bucket, key, bid, now) / 24; }

  // Ranking (lock sortKey): harvestable prints (est >= 0.49/day) first, then score = est/h x (pts - c x bid) x tier weight
  // (A 1.00 / B 0.97 / C 0.94; leg-icon uses c = 1.35), then cheaper bid, then key (stable).
  function compareTargets(x, y) {
    const hx = x.harvestable ? 0 : 1, hy = y.harvestable ? 0 : 1;
    return (hx - hy) || (y.score - x.score) || (x.bid - y.bid) || (x.key < y.key ? -1 : x.key > y.key ? 1 : 0);
  }
  // Replaces the targeted half of bucketOptions. Nothing is dropped for missing sold data, missing listing or unknown name.
  // leg-icon drops: n7 = 0 prints with no live capture (unless open), 72 h conceded prints, prints buried above the 2,451 ceiling.
  function buildTargets(bucket, now, c) {
    const t = Number(now) || nowMs();
    const res = { targets: [], skipped: [], universe: 0, harvestable: 0, openExpPerDay: 0 };
    if (!targetedEnabled(bucket)) return res;
    const isIcon = bucket.id === 'leg-icon';
    const keys = isIcon ? iconUniverse(bucket) : (ctx.poolKeys ? (ctx.poolKeys(bucket) || []).map(String).filter((k) => !ctx.ownsExact(k, bucket.rarity, bucket.combo)) : []);
    res.universe = keys.length;
    const open = ctx.openItems ? ctx.openItems() : new Set();
    const cc = isIcon ? FLOOR_PPO : (Number.isFinite(Number(c)) ? Number(c) : FLOOR_PPO);
    for (const k of keys) {
      const item = itemOf(bucket, k);
      if (open.has(item)) {
        if (isIcon) { const lamO = lamDayFor(bucket, k, BID_TARGET['leg-icon'], t); res.openExpPerDay += lamO; if (lamO >= POOL_GUARD_MIN_LAM_DAY) res.harvestable++; }
        res.skipped.push({ key: k, why: 'open' }); continue;
      }
      if (isIcon && isConceded(k, t)) { res.skipped.push({ key: k, why: 'concede 72h' }); continue; }
      const cat = ICON_BY_KEY.get(String(k));
      const live = isIcon && ctx.liveCapturable7d ? ctx.liveCapturable7d(item, BID_TARGET['leg-icon'], t) : null;
      if (isIcon && cat && cat.n7 === 0 && !(Number.isFinite(live) && live > 0)) { res.skipped.push({ key: k, why: 'n7=0' }); continue; }
      const tb = targetedBid(bucket, k, t);
      if (!(tb.bid > 0)) { res.skipped.push({ key: k, why: tb.why }); count('targeted', 'ceilCap'); continue; }
      const lamDay = lamDayFor(bucket, k, tb.bid, t);
      const tier = isIcon ? tierOf(k) : '-';
      const harvestable = !isIcon || lamDay >= POOL_GUARD_MIN_LAM_DAY;
      if (isIcon && harvestable) res.harvestable++;
      const w = isIcon ? (TIER_WEIGHT[tier] || TIER_WEIGHT.C) : 1;
      res.targets.push({ key: k, item, name: nameOf(k), bid: tb.bid, tier, lamDay, lam: lamDay / 24, harvestable, score: (lamDay / 24) * (bucket.pts - cc * tb.bid) * w, listed: !!(ctx.isListed && ctx.isListed(k, bucket)) });
    }
    res.targets.sort(compareTargets);
    if (isIcon) { const k = kpiState(); k.pool = res.harvestable; k.poolAt = t; noteExpected(t, res.openExpPerDay); }
    return res;
  }

  // ---------- slot plan (lock icons: tgtMinOpen 4 / tgtCap 6, #1-2 reserved, #5-6 behind the cash gate) ----------
  // Slot k (5..6) opens only while cash + 2 h regen >= 4500 + 1000 x (k - 3). Above 4 open, collapse back to 4 only when cash < 2000,
  // then no re-expansion for 2 h. Never more than the harvestable pool + already-open orders allow.
  function iconSlotPlan(now, w) {
    const t = Number(now) || nowMs();
    const cash = Math.max(0, Number(w && w.cash) || 0), regen = Math.max(0, Number(w && w.regenPerH) || 0);
    const openN = Math.max(0, Math.floor(Number(w && w.open) || 0));
    if (!S.tiSlots || typeof S.tiSlots !== 'object') S.tiSlots = { noExpandUntil: 0 };
    const st = S.tiSlots; st.noExpandUntil = Number(st.noExpandUntil) > 0 ? Number(st.noExpandUntil) : 0;
    if (openN > TGT_MIN_OPEN && cash < SLOT_COLLAPSE_CASH) { st.noExpandUntil = t + SLOT_NO_REEXPAND_MS; return { target: TGT_MIN_OPEN, collapse: true, reserved: TGT_RESERVED_FIRST, why: 'cash < ' + SLOT_COLLAPSE_CASH + ': collapse to ' + TGT_MIN_OPEN }; }
    let target = TGT_MIN_OPEN;
    if (t >= st.noExpandUntil) { for (let k = TGT_MIN_OPEN + 1; k <= TGT_CAP; k++) { if (cash + 2 * regen >= SLOT_GATE_BASE + SLOT_GATE_STEP * (k - 3)) target = k; else break; } }
    target = Math.min(TGT_CAP, Math.max(target, Math.min(openN, TGT_CAP)));
    return { target, collapse: false, reserved: TGT_RESERVED_FIRST, why: t < st.noExpandUntil ? 'no re-expand (2h)' : 'cash gate' };
  }

  // ---------- multiplier 2: key-based search-row pick (DOM) ----------
  // rows: [{ el, name, sub, keyHint }] read by the placer from button[class*="bo-res"] (name without <small>, <small> text, and any
  // key found in data-* / href / img src). Rarity must match; then key hint; then pack/difficulty words; ambiguity fails closed.
  const RAR_WORD = { legendary: 'Legendary', mythic: 'Mythic', epic: 'Epic', rare: 'Rare' };
  const PACK_WORDS = { extreme: ['Extreme'], 'easy-medium': ['Easy', 'Medium', 'Easy & Medium'], 'hard-insane': ['Hard', 'Insane', 'Hard & Insane'] };
  // DD83: same semantics as the old per-word RegExp (case-insensitive, non-letter boundaries), with no runtime-built RegExp.
  const isAlpha = (ch) => (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z');
  function hasWord(text, w) {
    const t = String(text || '').toLowerCase(), q = String(w || '').toLowerCase();
    if (!q) return false;
    for (let i = t.indexOf(q); i >= 0; i = t.indexOf(q, i + 1)) if ((i === 0 || !isAlpha(t[i - 1])) && (i + q.length >= t.length || !isAlpha(t[i + q.length]))) return true;
    return false;
  }
  function keyHintOf(el) {
    if (!el || typeof el.getAttribute !== 'function') return null;
    for (const a of ['data-key', 'data-level', 'data-id', 'data-item']) { const v = el.getAttribute(a); const m = v && /(\d{3,})/.exec(v); if (m) return m[1]; }
    const nodes = typeof el.querySelectorAll === 'function' ? Array.from(el.querySelectorAll('img[src], a[href], [data-key]')) : [];
    for (const n of nodes) { const v = n.getAttribute('data-key') || n.getAttribute('src') || n.getAttribute('href') || ''; const m = /(?:^|[^\d])(\d{3,})(?:[^\d]|$)/.exec(v); if (m) return m[1]; }
    return null;
  }
  function pickSearchRow(rows, key, bucket) {
    const k = String(key);
    const meta = META_BY_KEY.get(k) || { key: k, name: nameOf(k), pack: bucket.set === 'any' ? 'extreme' : bucket.set, rarity: bucket.rarity, diff: '' };
    const want = normName(meta.name || nameOf(k));
    if (!want) return { row: null, why: 'name unknown' };
    const rar = RAR_WORD[bucket.rarity] || bucket.rarity;
    let c = (rows || []).filter((r) => r && normName(r.name) === want && hasWord(r.sub, rar));
    if (!c.length) return { row: null, why: 'no exact row' };
    const hinted = c.filter((r) => r.keyHint != null && String(r.keyHint) !== '');
    if (hinted.length) {
      const hit = c.filter((r) => String(r.keyHint) === k);
      if (hit.length === 1) return { row: hit[0], how: 'key', confirmKey: false };
      if (hinted.length === c.length) return { row: null, why: 'key ' + k + ' not among ' + hinted.map((r) => r.keyHint).join('/') };
    }
    const twins = (NAME_COLLISIONS.get(want) || []).filter((m) => m.key !== k && m.rarity === bucket.rarity);
    if (c.length === 1 && !twins.length) return { row: c[0], how: 'unique', confirmKey: false };
    // Disambiguate by difficulty (most specific), then pack words, keeping only rows that do not also name a twin's difficulty.
    const words = [meta.diff].filter(Boolean).concat(PACK_WORDS[meta.pack] || []);
    for (const w of words) {
      const twinWords = twins.map((t) => t.diff).filter((d) => d && d !== w);
      if (twins.some((t) => t.diff === w)) continue; // twin shares this word: useless for telling them apart
      const f = c.filter((r) => hasWord(r.sub, w) && !twinWords.some((tw) => hasWord(r.sub, tw)));
      if (f.length === 1) return { row: f[0], how: 'diff:' + w, confirmKey: twins.length > 0 };
    }
    // Same name, same rarity, same difficulty, no key on the rows: only a post-click key confirmation may settle it.
    if (c.length === 1) return { row: c[0], how: 'single-row twin', confirmKey: true };
    return { row: null, why: 'ambiguous ' + c.length + ' rows for ' + want + ' (no key hint)', candidates: c, confirmKey: true };
  }
  // After the row is pressed: the opened panel's key (data-* / img src) or the key of the /api/market/item reply the page itself
  // fetched (seen by the passive hook since 'since') must be our key. Contradiction -> false. No evidence -> only OK when not a twin.
  function confirmOpenedKey(key, evidence, needKey) {
    const k = String(key);
    const seen = (evidence || []).map((x) => (x == null ? '' : String(x))).filter(Boolean);
    if (seen.some((x) => x !== k)) return { ok: false, why: 'opened key ' + seen.find((x) => x !== k) + ' != ' + k };
    if (seen.includes(k)) return { ok: true, how: 'key' };
    return needKey ? { ok: false, why: 'twin name and no key evidence' } : { ok: true, how: 'name' };
  }

  // ---------- KPI: targeted-icon-fills vs expected (lock kpiAlert) ----------
  function kpiState() {
    if (!S.tiKpi || typeof S.tiKpi !== 'object') S.tiKpi = { since: nowMs(), fills: [], exp: [], alertAt: 0, alerting: false };
    const k = S.tiKpi;
    k.since = Number(k.since) > 0 ? Number(k.since) : nowMs();
    k.fills = Array.isArray(k.fills) ? k.fills.map(Number).filter((t) => Number.isFinite(t) && t > 0).slice(-200) : [];
    k.exp = Array.isArray(k.exp) ? k.exp.filter((e) => e && Number(e.at) > 0 && Number.isFinite(Number(e.perDay)) && Number(e.perDay) >= 0).map((e) => ({ at: Number(e.at), perDay: Number(e.perDay) })).slice(-240) : [];
    k.pool = typeof k.pool === 'number' && Number.isFinite(k.pool) && k.pool >= 0 ? k.pool : null;
    k.alertAt = Number(k.alertAt) > 0 ? Number(k.alertAt) : 0;
    k.alerting = k.alerting === true;
    return k;
  }
  // Expected icon fills/day of the open targeted icon orders (sum of est), sampled at most every 15 min, kept 48 h.
  function noteExpected(at, perDay) {
    const k = kpiState(); const t = Number(at) || nowMs(); const v = Number(perDay);
    if (!Number.isFinite(v) || v < 0) return;
    const last = k.exp[k.exp.length - 1];
    if (last && t - last.at < KPI_EXP_SAMPLE_MS) { last.perDay = v; return; }
    k.exp.push({ at: t, perDay: v });
    k.exp = k.exp.filter((e) => t - e.at <= KPI_WINDOW_MS).slice(-240);
  }
  // Call once per newly-closed targeted leg-icon fill (dedupe by order id upstream).
  function noteIconFill(at) { const k = kpiState(); const t = Number(at) || nowMs(); k.fills.push(t); k.fills = k.fills.slice(-200); }
  // opt (optional): { expectedPerDay, harvestable } from the caller; else the last buildTargets snapshots are used.
  function iconKpi(now, opt) {
    const k = kpiState();
    const t = Number(now) || nowMs();
    const f24 = k.fills.filter((x) => t - x <= 24 * 3600000 && x <= t).length;
    const f48 = k.fills.filter((x) => t - x <= KPI_WINDOW_MS && x <= t).length;
    const full = t - k.since >= KPI_WINDOW_MS;
    const perDay = f48 / 2;
    const win = k.exp.filter((e) => t - e.at <= KPI_WINDOW_MS && e.at <= t);
    const optExp = opt && Number.isFinite(Number(opt.expectedPerDay)) ? Number(opt.expectedPerDay) : null;
    const expPerDay = optExp != null ? optExp : (win.length ? win.reduce((s, e) => s + e.perDay, 0) / win.length : null);
    const exp48 = expPerDay != null ? expPerDay * 2 : null;
    const ratio = exp48 != null && exp48 > 0 ? f48 / exp48 : null;
    const pool = opt && Number.isFinite(Number(opt.harvestable)) ? Number(opt.harvestable) : k.pool;
    const lowRatio = full && ratio != null && ratio < KPI_RATIO_MIN;
    const lowPool = pool != null && pool < TGT_MIN_OPEN;
    const low = lowRatio || lowPool;
    let fired = false;
    if (low && (!k.alerting || t - k.alertAt >= KPI_ALERT_EVERY_MS)) {
      k.alertAt = t; fired = true;
      warn('targeted-icon-fills ' + f48 + ' in 48h vs expected ' + (exp48 != null ? exp48.toFixed(1) : '?') + (ratio != null ? ' (ratio ' + ratio.toFixed(2) + ' < ' + KPI_RATIO_MIN + ')' : '') +
        (lowPool ? ', harvestable pool ' + pool + ' < tgtMinOpen ' + TGT_MIN_OPEN : '') + '. Generic leg-icon stays OFF - David decides.');
    }
    k.alerting = low;
    return { f24, f48, perDay, exp48, ratio, pool, windowFull: full, alert: low, lowRatio, lowPool, fired, genericLegIcon: false };
  }
  function diagLine(now, last) {
    const q = iconKpi(now);
    const tiers = { A: 0, B: 0, C: 0 };
    for (const t of (last && last.targets) || []) if (tiers[t.tier] !== undefined) tiers[t.tier]++;
    return '[Targeted Icons] universe ' + ((last && last.universe) || 0) + '/' + ICON_CATALOG.length + ' | cands A' + tiers.A + ' B' + tiers.B + ' C' + tiers.C +
      ' | harvestable ' + (q.pool != null ? q.pool : '?') + ' (>= ' + POOL_GUARD_MIN_LAM_DAY + '/d) | skipped ' + (((last && last.skipped) || []).length) +
      ' | ceil ' + ICON_CEIL + 'o | icon cancels: shared budget' +
      ' | targeted-icon-fills 24h ' + q.f24 + ' 48h ' + q.f48 + ' vs exp ' + (q.exp48 != null ? q.exp48.toFixed(1) : '?') + (q.ratio != null ? ' (ratio ' + q.ratio.toFixed(2) + ')' : '') +
      (q.windowFull ? '' : ', window <48h') + (q.alert ? ' | ALERT' + (q.lowRatio ? ' ratio < ' + KPI_RATIO_MIN : '') + (q.lowPool ? ' pool < ' + TGT_MIN_OPEN : '') : '') +
      ' | generic leg-icon ' + (q.genericLegIcon ? 'ON (David)' : 'OFF') + ' | tier snapshot ' + TI_SNAPSHOT;
  }

  return {
    ICON_CATALOG, NAME_COLLISIONS, BID_TARGET, TIER_CEIL, TIER_RANK, TIER_WEIGHT, DEAD_TARGETED, TI_SNAPSHOT,
    ICON_CEIL, ICON_CEIL_MIN_PPO, ICON_WALLS, EM_STD_CEIL, TGT_MIN_OPEN, TGT_CAP, SIT_SECOND_MS, CONCEDE_MS,
    POOL_GUARD_MIN_LAM_DAY, KPI_RATIO_MIN,
    targetedEnabled, genericAllowed, tierOf, nameOf, iconUniverse, hardCeilOf, targetedBid, repriceFor, lamDayFor, lamPerHour,
    compareTargets, buildTargets, keyHintOf, pickSearchRow, confirmOpenedKey, noteIconFill, iconKpi, diagLine,
    noteIconCancel, isConceded, iconSlotPlan, noteExpected,
  };
}
// ==== end v16.0.0 drop-in ====


  // ===== v16 splice: dd7_orderbook_gametheory_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════
// v16.0.0 ORDER-BOOK GAME THEORY ENGINE (Deep Dive 39, rules OB-1..OB-9) - drop-in block for main.user.js
// Source specs: deep_dive_7_orderbook_gametheory_20261223.md (OB-1..OB-9) and
//               pricing_lock_and_deep_dive_overhaul_spec_20261223.md (pricing lock, 2x495 holo, no ratchet, no listFirst premium).
// Paste inside the userscript IIFE after minClearBid (~L1795 of v15.3.1). It REPLACES (delete in place, git is the rollback):
//   computeBucketBid L1804-1842 ratchet + listFirst branch  -> obLockBase / obPlacePrice
//   targetedBidFor   L1886-1898 (incl. L1894-1895 lb premium) -> obTargetedPrice
//   provenFillOf     L1741-1747                              -> obCleanEvidence
//   underpricedCancelPlan L3511-3528 evidence/lfRaise triggers -> obIsOutbid + obOutbidPlan
//   repriceCancelPlan     L3529-3541                          -> obRepriceDownPlan
//   cancelBudgetWhy / outbid cancel ordering                   -> obCancelTriage
//   v15.3.2 HOLO_LADDER [495,495,575] + ladder cancel code      -> obHoloPlan (2x lockBase + 6h drought +40o step)
// Pure decision functions. ZERO network calls, ZERO DOM clicks, no sells, no auctions, no pack opens, no P2P:
// every input is data the script already holds (Browse/item buys ladders, /api/market/mine, /api/market/bids).
// It never reads or writes BUY_BUCKETS flags (generic leg-icon stays exactly as David set it).
// Depends on (all already in v15.3.1): LIVE_FLOOR_PPO (1.35), minClearBid(qs), lsRead, lsWrite.
// ═══════════════════════════════════════════════════════════════════════════
const OB_KEY = 'gdao:v16:ob';
const OB_SCHEMA = 1;
const OB_MAX_BYTES = 16000;             // hard cap on the persisted state
const OB_PROBE_MIN_PPO = 1.60;          // OB-5: a ceiling probe must still earn >= 1.60 pts/orb
const OB_LF_PREMIUM_MAX = 0;            // listFirst premium is OFF everywhere (no premium code path exists)
const OB_TGT_LADDER_MAX_AGE_MS = 30 * 60000;  // OB-2: targeted orders need a per-print ladder <= 30 min old
const OB_CLASS_DECAY_MS = 24 * 3600000;       // OB-3 class memory
const OB_LEARNED_DECAY_MS = 24 * 3600000;     // OB-5 learnedCeil memory
const OB_DUEL_WINDOW_MS = 6 * 3600000;        // OB-6: "dueled in the last 6 h"
const OB_ZONE_REEVAL_MS = 6 * 3600000;        // OB-7 re-evaluation
const OB_ZONE_QS_RATIO = 1.05;                // OB-7: competingTop / QS <= 1.05 means the margin is gone
const OB_CARPET_MIN_QTY = 5;                  // OB-3 CARPET: same price x qty, qty >= 5 ...
const OB_CARPET_SHARE = 0.30;                 // ... on >= 30% of the sampled prints
const OB_CARPET_MIN_PRINTS = 3;               // below 3 sampled prints, qty >= 5 alone marks a carpet
const OB_COLLECTOR_MAX_QTY = 2;               // OB-3 COLLECTOR: qty <= 2 on a single print / qty-1 generic
const OB_RUN_LEVELS = 3;                      // OB-3/OB-7 stacked run: >= 3 levels ...
const OB_RUN_SPAN_O = 5;                      // ... inside 5o
const OB_ESC_REACT_O = 5;                     // ESCALATOR re-bid window: ourPrice+1..+5
const OB_ESC_PROBES = 2;                      // ... within 2 probes after we held top
const OB_HOLD_AHEAD_QTY = 2;                  // OB-4: <= 2 collector orders ahead -> keep (0 cancels)
const OB_CARPET_AHEAD_QTY = 5;                // OB-4: >= 5 ahead -> reprice or redeploy
const OB_WALL_HI_PRICE = 2000, OB_WALL_STEP_HI = 50, OB_WALL_STEP_LO = 25; // OB-5/OB-6 wall grid
const OB_TGT_STD_NOCANCEL_O = 200;            // OB-9: never spend a cancel on a <= 200o targeted std order
const OB_CANCEL_GAP_MS = 15 * 60000, OB_CANCEL_MAX_H = 3; // shared cancel budget (no daily cap - David, Dec 23 2026 3:58 PM ET)
// v16 param lock (icons): flat 2,451o Legendary Icon ceiling for tiers A/B/C (>= 1.65 pts/orb); the tier-C 2,600o rule is dropped.
const OB_ICON_CEIL = 2451, OB_ICON_CEIL_MIN_PPO = 1.65;
const OB_TIER_CEIL = Object.freeze({ A: OB_ICON_CEIL, B: OB_ICON_CEIL, C: OB_ICON_CEIL });
const OB_HOLO_CAP = 2, OB_HOLO_DROUGHT_MS = 6 * 3600000, OB_HOLO_STEP_O = 40;   // 2 x lockBase, +40o after 6 h dry
const OB_EVIDENCE_MS = 7 * 86400000, OB_EVIDENCE_FRESH_MS = 72 * 3600000;       // clean own-fill window + decay
const OB_REPRICE_MIN_AGE_MS = 60 * 60000, OB_REPRICE_DOWN_PCT = 0.03, OB_REPRICE_DOWN_MIN_O = 15;
const OB_CLASSES = Object.freeze(['CARPET', 'COLLECTOR', 'ESCALATOR', 'DEPTH']);

// ── state ──────────────────────────────────────────────────────────────────
function obBlank() {
  return { v: OB_SCHEMA, cls: {}, learned: {}, duelAt: {}, held: {}, zone: {}, holo: { stepAt: 0 }, cancels: [], ctr: { d: '', c: {} } };
}
let OBS = obBlank();
function obLoad() {
  let s = null;
  try { s = lsRead(OB_KEY, null); } catch (_) { s = null; }
  OBS = (s && typeof s === 'object' && s.v === OB_SCHEMA) ? Object.assign(obBlank(), s) : obBlank();
  if (!Array.isArray(OBS.cancels)) OBS.cancels = [];
  return OBS;
}
function obPrune(now) {
  for (const b of Object.keys(OBS.cls)) {
    for (const p of Object.keys(OBS.cls[b])) if (now - (OBS.cls[b][p].at || 0) > OB_CLASS_DECAY_MS) delete OBS.cls[b][p];
    if (!Object.keys(OBS.cls[b]).length) delete OBS.cls[b];
  }
  for (const b of Object.keys(OBS.learned)) if (now - (OBS.learned[b].at || 0) > OB_LEARNED_DECAY_MS) delete OBS.learned[b];
  for (const b of Object.keys(OBS.duelAt)) if (now - OBS.duelAt[b] > OB_LEARNED_DECAY_MS) delete OBS.duelAt[b];
  for (const k of Object.keys(OBS.zone)) if (now - (OBS.zone[k].at || 0) > OB_ZONE_REEVAL_MS) delete OBS.zone[k];
  for (const k of Object.keys(OBS.held)) if (now - (OBS.held[k].at || 0) > OB_CLASS_DECAY_MS) delete OBS.held[k];
  OBS.cancels = OBS.cancels.filter((t) => now - t < 86400000).slice(-60);
}
function obSave(now) {
  obPrune(now);
  let raw = JSON.stringify(OBS);
  if (raw.length > OB_MAX_BYTES) { OBS.held = {}; OBS.zone = {}; raw = JSON.stringify(OBS); }
  if (raw.length > OB_MAX_BYTES) { OBS.cls = {}; raw = JSON.stringify(OBS); }
  try { return lsWrite(OB_KEY, OBS) !== false; } catch (_) { return false; }
}
function obCount(name, n, now) {
  const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now)); // ET day
  if (OBS.ctr.d !== d) OBS.ctr = { d, c: {} };
  OBS.ctr.c[name] = (OBS.ctr.c[name] || 0) + (n == null ? 1 : n);
}

// ── book primitives ────────────────────────────────────────────────────────
// Integer orbs from a number or a site string ("4,731.26" -> 4731, "125.00" -> 125). Garbage -> 0.
function obInt(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? Math.floor(v) : 0;
  const n = Number(String(v == null ? '' : v).replace(/[,\s]/g, ''));
  return Number.isFinite(n) ? Math.floor(n) : 0;
}
// Normalise a buys ladder ([[price, qty]] or [{price, qty|quantity|count}]) into merged levels sorted high -> low.
function obLevels(buys) {
  const m = new Map();
  for (const b of (Array.isArray(buys) ? buys : [])) {
    if (b == null) continue;
    const p = obInt(Array.isArray(b) ? b[0] : b.price);
    const q0 = Array.isArray(b) ? b[1] : (b.qty != null ? b.qty : (b.quantity != null ? b.quantity : b.count));
    const q = q0 == null ? 1 : obInt(q0);
    if (p <= 0 || q <= 0) continue;
    m.set(p, (m.get(p) || 0) + q);
  }
  return [...m.entries()].map(([p, q]) => ({ p, q })).sort((a, b) => b.p - a.p);
}
// Competing levels: remove one unit per own open order at that price (we are never our own competitor).
function obCompeting(buys, minePrices) {
  const lv = obLevels(buys).map((l) => ({ p: l.p, q: l.q }));
  for (const mp of (Array.isArray(minePrices) ? minePrices : [])) {
    const p = obInt(mp); const l = lv.find((x) => x.p === p);
    if (l) l.q -= 1;
  }
  return lv.filter((l) => l.q > 0);
}
const obTop = (levels) => (levels && levels.length ? levels[0].p : 0);
const obQtyAt = (levels, p) => { const l = (levels || []).find((x) => x.p === p); return l ? l.q : 0; };
const obWallStep = (price) => (price >= OB_WALL_HI_PRICE ? OB_WALL_STEP_HI : OB_WALL_STEP_LO);
const obNextWall = (price) => { const s = obWallStep(price); return (Math.floor(price / s) + 1) * s; };
const obIsRoundWall = (p) => p > 0 && p % 50 === 0;

// OB-2 Tie-Trap Guard: never rest at a price a visible competitor already holds (FIFO would put us last).
// Steps +1 until free; returns 0 when the free price is above ceil.
function obTieGuard(price, levels, ceil) {
  let p = obInt(price), bumps = 0;
  if (p <= 0) return { price: 0, bumps: 0 };
  while (obQtyAt(levels, p) > 0) { p++; bumps++; }
  if (ceil > 0 && p > ceil) return { price: 0, bumps, why: 'tie guard pushed ' + price + 'o -> ' + p + 'o above ceil ' + ceil + 'o' };
  return { price: p, bumps };
}

// A Legendary Icon order: the leg-icon bucket, or any targeted print priced with a rival tier (A/B/C).
function obIsIconCtx(bucket, tier) { return !!(bucket && bucket.id === 'leg-icon') || !!(tier && OB_TIER_CEIL[tier]); }
// Effective ceiling: min(1.35 hard floor, bucket minPpo lock, flat 2,451o icon ceiling for icon orders).
function obCeil(bucket, tier) {
  const pts = Number(bucket && bucket.pts) || 0;
  const hard = Math.floor(pts / LIVE_FLOOR_PPO + 1e-9);
  const lock = Number(bucket && bucket.minPpo) > 0 ? Math.floor(pts / bucket.minPpo + 1e-9) : hard;
  const tc = obIsIconCtx(bucket, tier) ? OB_ICON_CEIL : Infinity;
  return Math.max(0, Math.min(hard, lock, tc));
}
function obProbeCeil(bucket, tier) {
  return Math.min(obCeil(bucket, tier), Math.floor((Number(bucket && bucket.pts) || 0) / OB_PROBE_MIN_PPO + 1e-9));
}

// ── OB-3 Level Classifier ──────────────────────────────────────────────────
// Prices that sit in a stacked run of >= 3 distinct levels inside 5o (penny-war signature).
function obRunPrices(levels) {
  const ps = (levels || []).map((l) => l.p).sort((a, b) => a - b), out = new Set();
  for (let i = 0; i < ps.length; i++) {
    let j = i; while (j + 1 < ps.length && ps[j + 1] - ps[i] <= OB_RUN_SPAN_O) j++;
    if (j - i + 1 >= OB_RUN_LEVELS) for (let k = i; k <= j; k++) out.add(ps[k]);
  }
  return out;
}
// sample = { generic: buys ladder of the bucket book, prints: { item: buys ladder } }. Returns { price: class }.
function obClassify(bucketId, sample, now) {
  const gen = obLevels(sample && sample.generic);
  const prints = sample && sample.prints && typeof sample.prints === 'object' ? Object.values(sample.prints).map(obLevels) : [];
  const nPrints = prints.length;
  const sig = new Map(), seen = new Map();
  for (const lv of prints) for (const l of lv) {
    const k = l.p + 'x' + l.q; sig.set(k, (sig.get(k) || 0) + 1);
    seen.set(l.p, (seen.get(l.p) || 0) + 1);
  }
  const all = new Map();
  for (const l of gen) all.set(l.p, Math.max(all.get(l.p) || 0, l.q));
  for (const lv of prints) for (const l of lv) all.set(l.p, Math.max(all.get(l.p) || 0, l.q));
  const runs = new Set([...obRunPrices(gen)]);
  for (const lv of prints) for (const p of obRunPrices(lv)) runs.add(p);
  const out = {};
  const mem = (OBS.cls[bucketId] = OBS.cls[bucketId] || {});
  for (const [p, qMax] of all) {
    let carpet = false;
    if (qMax >= OB_CARPET_MIN_QTY) {
      if (nPrints >= OB_CARPET_MIN_PRINTS) {
        for (const [k, n] of sig) { const [kp, kq] = k.split('x').map(Number); if (kp === p && kq >= OB_CARPET_MIN_QTY && n / nPrints >= OB_CARPET_SHARE) carpet = true; }
      } else carpet = true;
    }
    const genQ = obQtyAt(gen, p);
    let c;
    if (carpet) c = 'CARPET';
    else if (runs.has(p)) c = 'ESCALATOR';
    else if (mem[p] && mem[p].c === 'ESCALATOR' && now - mem[p].at <= OB_CLASS_DECAY_MS) c = 'ESCALATOR';
    else if ((qMax <= OB_COLLECTOR_MAX_QTY && (seen.get(p) || 0) <= 1) || genQ === 1) c = 'COLLECTOR';
    else c = 'DEPTH';
    out[p] = c;
    if (!(mem[p] && mem[p].c === 'ESCALATOR' && c !== 'CARPET')) mem[p] = { c, at: now };
  }
  return out;
}
function obClassOf(bucketId, price, now) {
  const m = OBS.cls[bucketId] && OBS.cls[bucketId][price];
  return m && now - m.at <= OB_CLASS_DECAY_MS ? m.c : null;
}
// Reactive escalator detector. Call once per probe of a book (generic: key = bucketId, targeted: bucketId|item).
// If we held top and, within 2 probes, a non-carpet level appears at ourPrice+1..+5, mark it ESCALATOR,
// record the duel and raise learnedCeil[bucket].
function obNoteProbe(bucketId, key, levels, ourPrice, now) {
  const top = obTop(levels), h = OBS.held[key];
  ourPrice = obInt(ourPrice);
  if (ourPrice > 0 && ourPrice > top) { OBS.held[key] = { p: ourPrice, at: now, n: 0 }; return { escalated: false, holding: true }; }
  if (!h || h.n >= OB_ESC_PROBES) return { escalated: false, holding: false };
  h.n++;
  let rival = 0;
  for (const l of levels) {
    if (l.p > h.p && l.p <= h.p + OB_ESC_REACT_O && obClassOf(bucketId, l.p, now) !== 'CARPET') rival = Math.max(rival, l.p);
  }
  if (!rival) return { escalated: false, holding: false };
  const mem = (OBS.cls[bucketId] = OBS.cls[bucketId] || {});
  mem[rival] = { c: 'ESCALATOR', at: now };
  OBS.duelAt[bucketId] = now;
  const L = OBS.learned[bucketId];
  OBS.learned[bucketId] = { ceil: Math.max(rival, L && now - L.at <= OB_LEARNED_DECAY_MS ? L.ceil : 0), at: now };
  delete OBS.held[key];
  obCount('duels', 1, now);
  return { escalated: true, rivalPrice: rival };
}
function obLearnedCeil(bucketId, now) {
  const L = OBS.learned[bucketId];
  return L && now - L.at <= OB_LEARNED_DECAY_MS ? L.ceil : 0;
}
function obDueledRecently(bucketId, now) {
  const t = OBS.duelAt[bucketId];
  return !!t && now - t <= OB_DUEL_WINDOW_MS;
}

// ── OB-7 Escalator-Zone Exclusion ──────────────────────────────────────────
function obEscalatorZone(key, levels, qs, now) {
  const z = OBS.zone[key];
  if (z && now - z.at < OB_ZONE_REEVAL_MS) return z.ex;
  const top = obTop(levels), q = Number(qs) || 0;
  const ex = obRunPrices(levels).size >= OB_RUN_LEVELS && q > 0 && top > 0 && top / q <= OB_ZONE_QS_RATIO;
  OBS.zone[key] = { ex, at: now };
  return ex;
}

// ── OB-1 Lowest Winning Price + pricing lock (no self-ratchet, no listFirst premium) ──
// fills: own GENERIC fills of this bucket [{p, base?, at}] (base = lock base stored at placement).
function obCleanEvidence(fills, now) {
  const fs = (Array.isArray(fills) ? fills : []).filter((f) => f && obInt(f.p) > 0 && now - (Number(f.at) || 0) <= OB_EVIDENCE_MS && (Number(f.at) || 0) <= now)
    .sort((a, b) => b.at - a.at);
  if (!fs.length) return { own: 0, ownAt: 0, rawMax: 0, n: 0 };
  const use = fs.filter((f, i) => i === 0 || now - f.at <= OB_EVIDENCE_FRESH_MS);
  let own = Infinity, ownAt = 0;
  for (const f of use) { const v = obInt(f.base) > 0 ? Math.min(obInt(f.base), obInt(f.p)) : obInt(f.p); if (v < own) { own = v; ownAt = f.at; } }
  return { own, ownAt, rawMax: Math.max(...fs.map((f) => obInt(f.p))), n: use.length };
}
// ctx = { levels (competing, ex-mine), fills, saleMin, now, tier }
function obLockBase(bucket, ctx) {
  const now = ctx.now, levels = ctx.levels || [];
  const minClear = minClearBid(bucket.qs);
  const topEx = obTop(levels);
  const ceil = obCeil(bucket, ctx.tier);
  const ev = obCleanEvidence(ctx.fills, now);
  const saleMin = obInt(ctx.saleMin);
  const r = { eligible: false, bid: 0, base: 0, prem: 0, basis: '', ceil, topEx, minClear, tieBumps: 0, ratchetBlocked: 0, premSuppressed: 0, ownClean: ev.own || 0 };
  let base;
  if (topEx > 0) {
    base = Math.max(minClear, topEx + 1); r.basis = 'top+1';
    if (ev.rawMax > base) r.ratchetBlocked = 1;   // own fill above top+1 is NOT a floor (R1 deleted)
  } else {
    const a = [ev.own, saleMin].filter((x) => x > 0 && Number.isFinite(x));
    if (!a.length) return Object.assign(r, { why: 'no clean own fill and no real sale above QS - not guessing a bid' });
    const lo = Math.min(...a);
    base = Math.max(minClear, lo); r.basis = ev.own > 0 && ev.own === lo ? 'clean own fill' : 'sale';
  }
  r.base = base;
  const g = obTieGuard(base, levels, ceil);
  r.tieBumps = g.bumps;
  if (!g.price || base > ceil) return Object.assign(r, { aboveCeil: topEx >= ceil, why: g.why || ('lock base ' + base + 'o above ceil ' + ceil + 'o') });
  return Object.assign(r, { eligible: true, bid: g.price, ppo: bucket.pts / g.price });
}
// Generic placement (fresh or re-placement): OB-1 + OB-2 + OB-7 + tier cap, never a premium.
function obPlacePrice(bucket, ctx) {
  const now = ctx.now;
  if (obEscalatorZone(bucket.id, ctx.levels || [], bucket.qs, now)) return { eligible: false, bid: 0, why: 'OB-7 escalator zone (stacked run, top/QS <= 1.05)' };
  const r = obLockBase(bucket, ctx);
  if (r.ratchetBlocked) obCount('ratchetBlocked', 1, now);
  if (r.tieBumps) obCount('tiesAvoided', 1, now);
  if (!r.eligible && r.aboveCeil) {
    const s = obSitSecond(bucket.id, ctx.levels || [], r.ceil, now);
    if (s.price) return Object.assign(r, { eligible: true, bid: s.price, ppo: bucket.pts / s.price, sitSecond: true, basis: 'sit-second', why: s.why });
  }
  return r;
}
// Sit second: only behind thin non-carpet competition (collectors/escalators, <= 2 units above ceil).
function obSitSecond(bucketId, levels, ceil, now) {
  const above = levels.filter((l) => l.p > ceil);
  const aq = above.reduce((s, l) => s + l.q, 0);
  if (!above.length || aq > OB_HOLD_AHEAD_QTY) return { price: 0 };
  if (above.some((l) => obClassOf(bucketId, l.p, now) === 'CARPET' || l.q >= OB_CARPET_AHEAD_QTY)) return { price: 0 };
  const below = levels.filter((l) => l.p <= ceil);
  const g = obTieGuard(obTop(below) + 1, levels, ceil);
  if (!g.price) return { price: 0 };
  return { price: g.price, why: 'sit second behind ' + aq + ' thin order(s) above ceil ' + ceil + 'o' };
}

// Targeted per-print price: OB-1 over bucket AND print, OB-2 on the print ladder (must be fresh), tier cap, no lb premium.
// ctx = { bucketLevels, printBuys, printAt, mine (our open prices on this print), now, tier, item }
function obTargetedPrice(bucket, ctx) {
  const now = ctx.now;
  if (!Array.isArray(ctx.printBuys) || !(now - (Number(ctx.printAt) || 0) <= OB_TGT_LADDER_MAX_AGE_MS) || (Number(ctx.printAt) || 0) > now)
    return { eligible: false, bid: 0, why: 'OB-2: no fresh per-print ladder (<= 30 min) - not placing blind' };
  const pl = obCompeting(ctx.printBuys, ctx.mine);
  const key = bucket.id + '|' + (ctx.item || '');
  if (obEscalatorZone(key, pl, bucket.qs, now)) return { eligible: false, bid: 0, why: 'OB-7 escalator zone on this print' };
  const ceil = obCeil(bucket, ctx.tier);
  const minClear = minClearBid(bucket.qs);
  const pTop = obTop(pl);
  const base = Math.max(minClear, pTop > 0 ? pTop + 1 : 0);   // DD89 R1: no bucket-level floor
  const g = obTieGuard(base, pl, ceil);
  if (g.bumps) obCount('tiesAvoided', 1, now);
  if (g.price && base <= ceil) return { eligible: true, bid: g.price, base, prem: 0, ceil, tieBumps: g.bumps, ppo: bucket.pts / g.price, basis: 'top+1' };
  const s = obSitSecond(bucket.id, pl, ceil, now);
  if (s.price) return { eligible: true, bid: s.price, base, prem: 0, ceil, sitSecond: true, ppo: bucket.pts / s.price, basis: 'sit-second', why: s.why };
  return { eligible: false, bid: 0, base, ceil, why: (obIsIconCtx(bucket, ctx.tier) && pTop >= OB_ICON_CEIL ? 'icon concede: top ' + pTop + 'o >= ' + OB_ICON_CEIL + 'o flat ceiling (no escalator war)' : 'competing top above ceil ' + ceil + 'o') };
}

// ── OB-4 / OB-5 outbid handling ────────────────────────────────────────────
// Outbid only when a competitor is strictly above us (we never place into a tie, so an equal level joined after us).
// The old "evidence > price" and "lfRaise" raise triggers are deleted.
function obIsOutbid(order, levels) { return obTop(levels) > obInt(order && order.price); }

// OB-5: answer an escalator with a round-wall ceiling probe, or concede by sitting second (0 cancels).
function obEscalatorResponse(bucket, rivalPrice, levels, tier, now) {
  const next = obNextWall(obInt(rivalPrice)) + 1;
  const pc = obProbeCeil(bucket, tier);
  if (next <= pc && bucket.pts / next >= OB_PROBE_MIN_PPO) {
    const g = obTieGuard(next, levels, pc);
    if (g.bumps) obCount('tiesAvoided', 1, now);
    if (g.price) { obCount('probes', 1, now); return { action: 'probe', price: g.price, cancels: 1, why: 'OB-5 wall probe ' + rivalPrice + 'o -> ' + g.price + 'o' }; }
  }
  obCount('concedes', 1, now);
  return { action: 'sit-second', price: 0, cancels: 0, why: 'OB-5 concede: probe ' + next + 'o breaches ' + (obIsIconCtx(bucket, tier) && next > OB_ICON_CEIL ? 'icon ceiling ' + OB_ICON_CEIL : 'ceil ' + pc) + 'o' };
}
// Decide what to do with one OPEN order. order = { id, price, bucketId, item?, targeted, placedAt, meta:{base,prem}, stepped }
// ctx = { levels (competing on the order's own book), fills, saleMin, now, tier, lambda }
function obOutbidPlan(bucket, order, ctx) {
  const now = ctx.now, levels = ctx.levels || [], price = obInt(order.price);
  const key = order.targeted ? bucket.id + '|' + (order.item || '') : bucket.id;
  const esc = obNoteProbe(bucket.id, key, levels, price, now);
  if (!obIsOutbid(order, levels)) return { action: 'hold', cancels: 0, why: 'top of book' };
  const ahead = levels.filter((l) => l.p > price);
  const aheadQty = ahead.reduce((s, l) => s + l.q, 0);
  const cls = ahead.map((l) => obClassOf(bucket.id, l.p, now) || (l.q <= OB_COLLECTOR_MAX_QTY ? 'COLLECTOR' : (l.q >= OB_CARPET_MIN_QTY ? 'CARPET' : 'DEPTH')));
  const top = obTop(levels);
  const base = { aheadQty, top, classes: cls };
  if (ctx.tier && OB_TIER_CEIL[ctx.tier] && top >= OB_ICON_CEIL) { obCount('cancelsSaved', 1, now); return Object.assign(base, { action: 'sit-second', cancels: 0, why: 'icon concede at/above ' + OB_ICON_CEIL + 'o flat ceiling' }); }
  const escalatorAhead = esc.escalated || cls.some((c) => c === 'ESCALATOR');
  if (escalatorAhead) {
    const rival = esc.escalated ? esc.rivalPrice : Math.max(...ahead.filter((l, i) => cls[i] === 'ESCALATOR').map((l) => l.p));
    const r = obEscalatorResponse(bucket, rival, levels, ctx.tier, now);
    if (r.action === 'sit-second') obCount('cancelsSaved', 1, now);
    return Object.assign(base, r, { kind: 'raise' });
  }
  if (aheadQty <= OB_HOLD_AHEAD_QTY && cls.every((c) => c === 'COLLECTOR')) {
    obCount('cancelsSaved', 1, now);
    return Object.assign(base, { action: 'hold-queue', cancels: 0, why: 'OB-4: ' + aheadQty + ' collector order(s) ahead - next in line' });
  }
  const lock = order.targeted
    ? obTargetedPrice(bucket, { printBuys: ctx.printBuys, printAt: ctx.printAt, mine: [price], now, tier: ctx.tier, item: order.item })
    : obLockBase(bucket, { levels, fills: ctx.fills, saleMin: ctx.saleMin, now, tier: ctx.tier });
  if (aheadQty >= OB_CARPET_AHEAD_QTY) {
    if (lock.eligible && !lock.sitSecond) return Object.assign(base, { action: 'reprice', price: lock.bid, cancels: 1, kind: 'raise', why: 'OB-4: carpet ahead (' + aheadQty + ') - reprice to ' + lock.bid + 'o' });
    return Object.assign(base, { action: 'redeploy', price: 0, cancels: 1, kind: 'redeploy', why: 'OB-4: carpet ahead above ceil - cancel and redeploy' });
  }
  if (lock.eligible && !lock.sitSecond) return Object.assign(base, { action: 'reprice-if-idle', price: lock.bid, cancels: 1, kind: 'raise', needsIdle: true, why: 'OB-4: ' + aheadQty + ' ahead - reprice only on an idle budget' });
  obCount('cancelsSaved', 1, now);
  return Object.assign(base, { action: 'sit-second', cancels: 0, why: 'OB-4: cannot clear ' + top + 'o inside ceil - sit' });
}

// ── OB-6 Free repricing at re-placement + OB-8 stay rule ───────────────────
// Re-placement after OUR fill is a new placement: 0 cancels. Dueled in 6 h -> learnedCeil + 1 (if winnable);
// otherwise step down ONE wall from the last price, never below the lowest winning price.
// Uncontested book (no competitor): re-place straight at the clean lock (holo 535 fill -> 495).
function obWallBelow(lastPrice) {
  const s = obWallStep(lastPrice);
  const w = Math.floor((lastPrice - 1) / s) * s;            // 2451 -> 2450, 2380 -> 2350
  return (lastPrice - 1 === w ? w - s : w) + 1;            // 2451 -> 2401, 2401 -> 2351, 2380 -> 2351
}
function obReplacementPrice(bucket, ctx) {
  const now = ctx.now, levels = ctx.levels || [], last = obInt(ctx.lastPrice);
  const lock = obPlacePrice(bucket, ctx);
  if (!lock.eligible) return Object.assign({}, lock, { cancels: 0 });
  let target, basis;
  const lc = obLearnedCeil(bucket.id, now);
  if (obDueledRecently(bucket.id, now) && lc > 0 && lc + 1 <= obProbeCeil(bucket, ctx.tier)) { target = lc + 1; basis = 'learnedCeil+1'; }
  else if (last > 0 && obTop(levels) > 0) { target = obWallBelow(last); basis = 'step-down'; if (target >= last) target = last - 1; }
  else { target = lock.bid; basis = lock.basis; }
  let p = Math.max(lock.bid, target);
  const g = obTieGuard(p, levels, lock.ceil);
  if (g.bumps) obCount('tiesAvoided', 1, now);
  p = g.price || lock.bid;
  if (basis === 'step-down' && p < last) obCount('stepDowns', 1, now);
  return { eligible: true, bid: p, ppo: bucket.pts / p, basis: p === lock.bid && basis === 'step-down' ? 'step-down (floor top+1)' : basis, ceil: lock.ceil, cancels: 0, prem: 0 };
}
// Mid-flight lowering. OB-8 stay rule: a clean order (placed at its lock base, no premium) is NEVER lowered mid-flight
// just because the book fell away - it is lowered for free at its re-placement (OB-6). Only legacy / premium orders
// (pre-lock 575 holo, 2,531 icon) are cleaned up: age >= 60 min and price - lock >= max(15, 3%). Holo step-ups are exempt.
function obRepriceDownPlan(order, lock, now) {
  const price = obInt(order.price);
  if (!lock || !lock.eligible) return { action: 'stay', cancels: 0, why: 'no lock price' };
  if (order.stepped) return { action: 'stay', cancels: 0, why: 'holo drought step-up (exempt)' };
  const m = order.meta || {};
  const clean = obInt(m.base) > 0 && obInt(m.prem) === 0 && price <= obInt(m.base) + (Number(m.tieBumps) || 0) + 0;
  if (clean) return { action: 'stay', cancels: 0, why: 'OB-8 stay rule (clean order; lower at re-placement)' };
  const gap = price - lock.bid;
  if (now - (Number(order.placedAt) || now) >= OB_REPRICE_MIN_AGE_MS && gap >= Math.max(OB_REPRICE_DOWN_MIN_O, Math.ceil(OB_REPRICE_DOWN_PCT * lock.bid)))
    return { action: 'reprice-down', price: lock.bid, cancels: 1, kind: 'down', why: 'legacy premium ' + price + 'o -> lock ' + lock.bid + 'o' };
  return { action: 'stay', cancels: 0, why: 'within 3% / younger than 60 min' };
}

// ── Holo: 2 x lockBase with a 6 h-dry +40o step on ONE order (replaces mixed 495/575) ──
// orders = open holo generic orders [{id, price, placedAt, stepped}]; lock = obLockBase/obPlacePrice result.
function obHoloPlan(bucket, orders, lock, lastFillAt, now) {
  const os = (orders || []).slice().sort((a, b) => obInt(b.price) - obInt(a.price));
  const plan = { cancel: [], place: [], step: null, cancels: 0 };
  if (!lock || !lock.eligible) return Object.assign(plan, { why: 'holo not eligible' });
  // Over cap (legacy ladder): drop the highest-priced extras through the duplicate path.
  while (os.length > OB_HOLO_CAP) { plan.cancel.push(os.shift().id); }
  plan.cancels = plan.cancel.length;
  for (let i = os.length; i < OB_HOLO_CAP; i++) plan.place.push(lock.bid);   // free placements (incl. post-fill re-placement)
  if (os.length === OB_HOLO_CAP && !plan.cancel.length) {
    const since = Math.max(Number(lastFillAt) || 0, ...os.map((o) => Number(o.placedAt) || 0), Number(OBS.holo.stepAt) || 0);
    if (now - since >= OB_HOLO_DROUGHT_MS) {
      const tgt = os.find((o) => o.stepped) || os.slice().sort((a, b) => (a.placedAt || 0) - (b.placedAt || 0))[0];
      const next = obInt(tgt.price) + OB_HOLO_STEP_O;
      const others = os.filter((o) => o !== tgt);
      if (next <= lock.ceil && !others.some((o) => o.stepped)) {
        plan.step = { id: tgt.id, from: obInt(tgt.price), to: next };
        plan.cancels += 1;
        OBS.holo.stepAt = now;
        obCount('holoSteps', 1, now);
      } else plan.why = 'drought but step ' + next + 'o > ceil ' + lock.ceil + 'o - hold';
    }
  }
  return plan;
}
function obHoloNoteFill(now) { OBS.holo.stepAt = 0; obCount('holoFills', 1, now); }

// ── OB-9 Cancel-budget triage ──────────────────────────────────────────────
function obCancelBudgetWhy(now) {
  if (typeof cancelBudgetWhy === 'function') return cancelBudgetWhy(now);   // DD83 / DD75: the one shared budget (cancelLog: 15 min, 3/h, no daily cap)
  const c = OBS.cancels.filter((t) => t <= now);
  const last = c.length ? Math.max(...c) : 0;
  if (last && now - last < OB_CANCEL_GAP_MS) return 'cancel gap ' + Math.ceil((OB_CANCEL_GAP_MS - (now - last)) / 60000) + ' min';
  if (c.filter((t) => now - t < 3600000).length >= OB_CANCEL_MAX_H) return 'hourly cancel cap ' + OB_CANCEL_MAX_H;
  return '';
}
function obBudgetIdle(now) { return !obCancelBudgetWhy(now) && OBS.cancels.filter((t) => now - t < 3600000).length === 0; }
// cands = [{ id, kind:'raise'|'redeploy'|'down'|'step', icon, targeted, std, price (current), newPrice, pts, lambda, dTopShare, aheadClasses, needsIdle }]
function obCancelTriage(cands, now) {
  const blocked = [], ok = [];
  for (const c of (cands || [])) {
    if (!c) continue;
    if (c.targeted && c.std && obInt(c.price) <= OB_TGT_STD_NOCANCEL_O) { blocked.push({ id: c.id, why: 'OB-9: <= ' + OB_TGT_STD_NOCANCEL_O + 'o targeted std' }); continue; }
    if (Array.isArray(c.aheadClasses) && c.aheadClasses.length && c.aheadClasses.every((k) => k === 'COLLECTOR')) { blocked.push({ id: c.id, why: 'OB-9: buried only under collectors' }); continue; }
    const np = obInt(c.newPrice || c.price);
    const ev = (Number(c.lambda) || 0) * ((Number(c.pts) || 0) - LIVE_FLOOR_PPO * np) * (c.dTopShare == null ? 1 : Number(c.dTopShare));
    if (!(ev > 0) && c.kind !== 'down') { blocked.push({ id: c.id, why: 'OB-9: EV/cancel <= 0' }); continue; }
    if (c.needsIdle && !obBudgetIdle(now)) { blocked.push({ id: c.id, why: 'OB-9: needs idle budget' }); continue; }
    ok.push(Object.assign({}, c, { ev }));
  }
  ok.sort((a, b) => ((b.icon && b.kind === 'raise') ? 1 : 0) - ((a.icon && a.kind === 'raise') ? 1 : 0) || b.ev - a.ev || String(a.id).localeCompare(String(b.id)));
  const why = obCancelBudgetWhy(now);
  if (blocked.length) obCount('cancelsSaved', blocked.length, now);
  return { pick: why ? null : (ok[0] || null), ranked: ok, blocked, budgetWhy: why };
}
function obNoteCancel(now) { OBS.cancels.push(now); obCount('cancels', 1, now); }

// ── Copy Diag line (one per bucket) ────────────────────────────────────────
function obDiagLine(bucketId, levels, ourPrice, now) {
  const by = { CARPET: [], COLLECTOR: [], ESCALATOR: [] };
  for (const l of (levels || [])) { const c = obClassOf(bucketId, l.p, now); if (by[c]) by[c].push(c === 'CARPET' ? l.p + '×' + l.q : (c === 'ESCALATOR' ? l.p + ' ×' + l.q : String(l.p))); }
  const ahead = (levels || []).filter((l) => l.p > obInt(ourPrice)).reduce((s, l) => s + l.q, 0);
  const c = OBS.ctr.c || {};
  return 'ob ' + bucketId + ': carpet ' + (by.CARPET.slice(0, 3).join(',') || '-') + ' | collectors ' + (by.COLLECTOR.slice(0, 4).join(',') || '-') +
    ' | escalator ' + (by.ESCALATOR.slice(0, 3).join(',') || '-') + ' | learnedCeil ' + (obLearnedCeil(bucketId, now) || '-') + ' | ahead ' + ahead +
    ' | ties avoided ' + (c.tiesAvoided || 0) + ' | cancels saved ' + (c.cancelsSaved || 0) + ' | probes ' + (c.probes || 0) + ' | concedes ' + (c.concedes || 0) +
    ' | ratchet blocked ' + (c.ratchetBlocked || 0) + ' | prem paid 0o';
}
// ═══ end v16.0.0 ORDER-BOOK GAME THEORY ENGINE ═══


  // DD118 N1/N3: one shared LRU helper (dd19 keeps its own local lruSet)
  function v16LruSet(map, key, val, max) { if (map.has(key)) map.delete(key); map.set(key, val); while (map.size > max) map.delete(map.keys().next().value); }
  // ===== v16 splice: dd17_dupe_router_snippet.js =====
// ==== GachaGD v16.0.0 drop-in: 3-way dupe router (SBO / Auction / DQS / Hold) + safe Rarity-Drift SBO pilot (Deep Dive 41, from Deep Dive 17) ====
// Paste inside the main IIFE and DELETE these v15.3.1 bodies (rewrite in place, no stacking):
//   selectSboCandidates, selectDqsCandidates, selectAuctionListCandidates (the routing parts), the SBO/DQS/auction block of
//   decideNextAction (L2531-2539), executeSboSell, sboItemDrawer, and the '/api/market/sellable' branch of
//   the passive hook (L1256-1259). The '/api/market/item' branch keeps its body and additionally calls router.ingestItem(data, now).
// Hard locks kept: Zorin excluded at candidate selection AND execution (key / uid / name / item string / site card);
// the bulk "Sell X to buy orders" control and any bulk / Trade-in confirm are refused; the last copy of every print group is
// always kept (dupes only, every route); auction listings stay <= AUC_DAY_CAP (4) per ET day.
// Network budget: this module never creates a request (no fetch / XHR / GM request / beacon / socket). Every read is a
// passive hook answer the site already asked for; the executor only drives the site's own UI.
//
// ctx: { S, cfg, now, lsRead, lsWrite, marginalCopyPts, quickSellOrbs, sboNetFromGross, sellerNetKind, plainItemKey,
//        printGroupKey, modComboStr, protectReason, isZorin, isQuarantined, quarantine, recycleGateReason,
//        activeReinvestRate, rollDayIfNeeded, aucDayListFull, saveDay, diagTrace, diagCount, diagSale, log, warn,
//        forgetSoldCopies, liveTotal, AUC_DAY_CAP, SBO_DAY_CAP, DQS_DAY_COPY_CAP, DQS_DAY_SESS_CAP, ui }
// ctx.ui (thin adapter over the v15.3.1 DOM helpers, see makeV16SboUi at the bottom):
//   { gotoSell, ensureOrdersSort, typeSearch(q), clearSearch, nextPage, tileHits(cand), openTile(tile),
//     drawerInfo(cand) -> {el, name, version, rarity} | null, sellOptions(drawerEl) -> [{label, disabled, el}],
//     pressOption(el), confirmInfo() -> {el, title, text, labels[]} | null, confirmSell(info), cancelConfirm(info),
//     closeDialogs, waitFor(fn, ms), pace(a, b) }
// Merge note: v15.3.1 sboTileHits narrows same-name tiles by "Sell list answer order"; in v16 point that fallback at S.sellSearch.items
// (the answer for the page on screen), not S.sellable. Add S.day.sboByItem / driftCopies / driftByItem to the rollDayIfNeeded reset.
/* v16.0.0: createGdV16DupeRouter removed - not instantiated in this build (returns in v16.1 with its wiring) */

// Thin DOM adapter: wraps the v15.3.1 helpers that stay in the script ($$, txt, shown, flatText, goExchangeSeg, setSelectValue,
// sboSearchInput, setInputVal, findPagerNextBtn, hpress, sboTileHits, confirmBox, cancelDialog, closeMktDialogs, waitFor, pace, verLabelOf, HUD_ID).
function makeV16SboUi(h) {
  return {
    gotoSell: () => h.goExchangeSeg('Sell'),
    ensureOrdersSort: async () => { const s = document.querySelector('select[aria-label="Sort"]'); if (s && s.value !== 'orders') { h.setSelectValue(s, 'orders'); await h.pace(500, 1000); } },
    typeSearch: async (q) => { const i = h.sboSearchInput(); if (!i) return false; h.setInputVal(i, String(q)); await h.pace(500, 900); return true; },
    clearSearch: async () => { const i = h.sboSearchInput(); if (i && i.value) { h.setInputVal(i, ''); await h.pace(300, 600); } },
    nextPage: async () => { const b = h.findPagerNextBtn(h.$$('section[class*="grid"]')[0]?.parentElement || document); if (!b) return false; const ok = await h.hpress(b); await h.pace(400, 800); return ok; },
    tileHits: (cand) => h.sboTileHits(cand),
    openTile: (t) => h.hpress(t),
    drawerInfo: (cand) => {
      const ds = h.$$('[role="dialog"], aside').filter((d) => !d.closest('#' + h.HUD_ID) && h.shown(d) && h.$$('h2', d)[0] && h.txt(h.$$('h2', d)[0]).trim().toLowerCase() === String(cand.card.name).trim().toLowerCase());
      const inner = ds.filter((d) => !ds.some((o) => o !== d && d.contains(o)));
      if (inner.length !== 1) return null;
      const hd = h.$$('h2', inner[0])[0];
      const line = hd.nextElementSibling ? h.txt(hd.nextElementSibling) : '';
      const rEl = hd.parentElement && hd.parentElement.querySelector('[data-rarity]');
      return { el: inner[0], name: h.txt(hd), version: line.split('\u00b7')[0].trim(), expectVersion: h.verLabelOf(cand.card.modifiers), rarity: rEl ? rEl.getAttribute('data-rarity') : '' };
    },
    sellOptions: (el) => h.$$('div[class*="sellopt"] button', el).filter((b) => h.shown(b)).map((b) => ({ label: h.txt(b), disabled: !!b.disabled, el: b })),
    pressOption: (el) => h.hpress(el),
    confirmInfo: () => { const b = h.confirmBox(); if (!b) return null; const p = h.$$('p', b)[0]; return { el: b, title: p ? h.flatText(p) : '', text: h.flatText(b), labels: h.$$('button', b).map((x) => h.txt(x)), sellBtn: h.$$('button', b).find((x) => /^Sell now$/i.test(h.txt(x))) }; },
    confirmSell: (info) => h.hpress(info.sellBtn),
    cancelConfirm: (info) => h.cancelDialog(info.el),
    closeDialogs: () => h.closeMktDialogs(),
    waitFor: (fn, ms) => h.waitFor(fn, ms),
    pace: (a, b) => h.pace(a, b),
  };
}

// (CommonJS export trailer stripped for userscript)


  // ===== v16 splice: dd24_scarcity_guard_snippet.js =====
// ==== GachaGD v16.0.0 drop-in: Scarcity & Vintage-Protection guard (Deep Dive 58, from Deep Dive 24) ====
// Purpose: stop DQS / SBO from burning collector value (vintage prints, appreciating Epic std Easy/Medium) for orbs that are
// not the binding constraint, and sell depreciating classes first. Zero-API: every input is a passive payload the site already sent
// (hydrated holdings, S.marketBids, /api/market/item ladders/sales) or a <= 2 KB localStorage ring this module fills from them.
//
// Integration with the Deep Dive 41 3-way dupe router (dd17_dupe_router_snippet.js), rewrite in place, no stacking:
//   1. (DD111/DD130) NEVER change main printGroupKey: main scoring, fill points and the sniper stay on the exact server key. The ':v'
//      vintage split (sg.splitPrintKey) is used ONLY by the dupe router via sg.wrapRouterCtx, so a mixed vintage+plain stack is two
//      groups; every market lookup of a held copy (bid / sold / auction) uses sg.itemKeyOf(card) instead of plainItemKey(card).
//      Equivalent for the router alone: createGdV16DupeRouter(sg.wrapRouterCtx(routerCtx)) and S.holdingsByPrint = sg.buildByPrint(S.holdings).
//   2. routeAll DQS push (router L338): add  && (!ctx.scarcity || ctx.scarcity.dqsAllowed(c, now))
//   3. routeAll SBO push (router L349): add  && (!ctx.scarcity || ctx.scarcity.sboAllowed(c, q.net, now))
//   4. routeAll entries.sort (L373):  entries.sort(ctx.scarcity ? ctx.scarcity.liqCompare : <old comparator>)
//      aucPicks sort (L375):           .sort(ctx.scarcity ? ctx.scarcity.aucCompare : <old comparator>)
//   5. After routeAll: const vp = sg.vintageProbe(R, now); vintage auction probe only into a slot left free AFTER the proven
//      Extreme legendary std picks, <= 1 per ET day, never past AUC_DAY_CAP (4). sg.noteProbeListed(now) once the listing is verified.
//   6. DQS executor: dqsRowsFor(card, table) keeps only rows where sg.dqsRowSafe(rowInfo, card) is true (never ticks a Vintage row).
//   7. Passive hooks: '/api/market/bids' answer -> sg.ingestBidsPayload(data, now); '/api/market/item' sales -> sg.ingestSale(...).
//   8. Copy Diag: push sg.diagLine(now).
// Hard locks: Zorin is PROTECTED before any scoring (no ref / ring read for it); protectReason locks are honoured first; the module
// never creates a request, never clicks, never touches buy orders, packs, trades, P2P, Trade-in or bulk "Sell X to buy orders".
/* v16.0.0: createGdV16ScarcityGuard removed - not instantiated in this build (returns in v16.1 with its wiring) */

// (CommonJS export trailer stripped for userscript)


  // ===== v16 splice: dd22_whale_and_h_ext_snippet.js =====
// ==== GachaGD v16.0.0 drop-in: DD19 parser hardening extension (H8, H10-H13, H15, H16) + DD22 Whale Watch HUD & strict whale auto-snipe (Deep Dive 48) ====
// Paste inside the main IIFE next to createGdV16Parsers (Deep Dive 34). Delete the v15.3.1 bodies it replaces (no stacking):
//   H8  ingestPassiveJson '/api/market/bids' line (L1251) + soldInfoOf body (L1750) + the bids-map half of targetedCompetingTop (L1866)
//   H10 the newest-any quote fallback in the book probe (L3216-3220)
//   H11 the 60 s-after-endsAt only ghost rule (L1186) -> keep it, add detail ingest + page-1 'ending' ghost marking; readers use aucUsable()
//   H12 the narrow-skip of /mine own listings (L1178) + the blind S.day.aucListed++ (L4335) -> noteAucListLocal + reconcileAucListed
//   H13 the insertion-order 300-id prune in noteOrderFills (L713) -> fillBaseFor / fillRecord / pruneFillSeen
//   H15 S.lastSellNow without item (L1267) + the confirm wait (L4067) -> noteSellNowReply + sellNowConfirmed
//   H16 the UTC-only daily-orbs day (L1292) -> noteDailyOrbs + dailyOrbsClaimable
//   DD22 the isWhale expression in evaluateAuctionSnipe (L2332) -> classifyWhaleLot + evaluateWhaleSnipe (whale lots never take the normal path)
// Network budget: this module never creates a request and never calls the captured original fetch. It reads only payloads the
// site already received (passed in by the Deep Dive 34 hook router) and S. It never clicks: the HUD card is display-only.
// ctx: { S, now, etDayKey, utcDayKey, diagCount, decodeMods, gainOf(card), cashSpendable(), drainActive(now), backoffActive(),
//        normalFloor(now), walletCap, snipeWindow:{minSec,maxSec}, doc }
/* v16.0.0: createGdV16WhaleAndHExt removed - not instantiated in this build (returns in v16.1 with its wiring) */
// (CommonJS export trailer stripped for userscript)


  // ===== v16 splice: dd77_sniper_aligned_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════
// v16.0.0 FAST-LOOP AUCTION SNIPER - Deep Dive 40 block, aligned to v16_master_params.json by Deep Dive 77
// Replaces (delete the v15.3.2 bodies, paste this block where evaluateAuctionSnipe lived, right after aucMinBidOf):
//   evaluateAuctionSnipe, snipeRejectSummary, inRestWindow, executeAuctionSnipe, aucMyTopBid, snipeBidsText
//   and the v15.3.2 constants SNIPE_MIN_LEFT_MS / SNIPE_MAX_LEFT_MS (the window lives in snipeWin() only).
// Keeps every DD40 fix: waitStable (data-key / aria-label attrs), memoised collision planner, exact optimal subset solver,
//   strict self-bid guard, exact site minBid with 0 input writes, +120 s extension re-arm, server-confirmed bid state machine,
//   8 s -> 16 s -> dead UI backoff, 3-5 s fast loop armed at window max + 65 s.
// Param lock (v16_master_params.json autoLocked.sniper / davidToggles.sniperWindowSec):
//   baseFloorPpo 1.35 static (dynNormalFloor and the 0.65 drain-snipe path are gone from the sniper; OVF_HARD_MIN_PPO stays for
//   drain Buy now only); night lane >= 1.75, <= 2 bidders, <= 6 bids, lot ends 01-07 ET, 1 win / 3 tries per night, 20-60 s
//   human lead-in; window default 15-60 s (David), cfg.snipeWinWide = true -> 10-120 s; late-exec abort at <= 10 s;
//   orb opportunity cost = lambda24 (DD35) via snipeHooks.lam24, cold 0.86; budget = bal - heldBidsNotInBalance -
//   iconReserveDeficit - max(open order <= 1,000o); one live high-EV bid at a time; collision rank = expected excess per orb.
// Telemetry: S.day.aucSnipeBids / aucSnipeBidOrbs when a bid is sent, aucSnipeOrbs / aucSnipeConfirmed when the server shows it
//   on top, aucSnipeWins when a lot we topped closes; leftSec on every attempt, refusal and bid (Copy Diag trace + last-8 ring).
// Zero network calls: every input is a row the page already fetched (ingestAuctionRows) or DOM the page already rendered.
// Never types into the bid box: the only amount ever confirmed is the site's own minimum (no jump / wall bids).
// Depends on (all in v15.3.2): S, cfg, aucIsOpen, aucEndsAt, aucMinBidOf, printGroupKey, marginalCopyPts, decodeMods,
//   heldBidsNotInBalance, nightRestBounds, etMinuteOfDay, etHour, etDayKey, goMarket, byText, pressed, hpress, pace,
//   setAuctionSortEnding, $, $$, HUD_ID, flatText, numOf, agreeGate, cancelDialog, closeMktDialogs, saveDay, log, warn, rnd,
//   sleep, diagNum, diagSkip, diagTrace, diagCount, diagError, diagSelMiss, DIAG_SEL_MISS_RE.
// Optional v16 wiring (one line each in the merge glue, after the DD35 / icon-reserve drop-ins):
//   snipeHooks.lam24 = computeLambda24;  snipeHooks.iconReserveDeficit = iconReserveDeficit;
// ═══════════════════════════════════════════════════════════════════════════

// ── Shared sniper window: the ONLY place the close window lives (evaluate, execute, plan, arm, Copy Diag all read it) ──
const SNIPE_WIN_FINAL60 = [15, 60];    // default: David's v15.3.2 final minute (> 15 s and <= 60 s left)
const SNIPE_WIN_WIDE = [10, 120];      // cfg.snipeWinWide = true (DD1-P2 / DD26 / DD38 constants; ~1% EV apart with the fast loop)
const SNIPE_LATE_ABORT_SEC = 10;       // executor never presses with <= 10 s left, whatever the window
const SNIPE_ARM_LEAD_SEC = 65;         // fast loop arms at window max + 65 s
const SNIPE_FAST_MS = [3000, 5000];    // fast-loop tick while a qualifying lot is armed
const SNIPE_MIN_PPO = 1.35;            // v16 lock: static base floor, evaluate AND executor
const SNIPE_NIGHT_MIN_PPO = 1.75;      // night rest-interrupt lane floor
const SNIPE_NIGHT_MAX_BIDDERS = 2;     // lane: distinct rival bidders
const SNIPE_NIGHT_MAX_BIDS = 6;        // lane trap filter (arcturus-type 27-bid wars never wake the script)
const SNIPE_NIGHT_HOURS = [1, 7];      // lane: lot must END 01:00-06:59 ET
const SNIPE_NIGHT_MAX_WINS = 1;        // lane: lots won (or held on top) per night
const SNIPE_NIGHT_MAX_TRIES = 3;       // lane: bids sent per night
const SNIPE_NIGHT_LEAD_MS = [20000, 60000]; // lane: human lead-in between waking and the first press
const SNIPE_LAM_COLD = 0.86;           // DD35 lambda24 cold value (drain pts/orb) until snipeHooks.lam24 is wired
const SNIPE_ORDER_RES_MAX = 1000;      // budget keeps back the largest open order priced <= 1,000o
const SNIPE_MAX_LIVE = 1;              // one live high-EV bid at a time
const SNIPE_PLAN_HORIZON_MS = 15 * 60000; // collision planner looks 15 min ahead
const SNIPE_EXT_MS = 120000;           // site rule: a bid inside the last 120 s resets the end to bid + 120 s
const SNIPE_CONFIRM_GRACE_MS = 5000;   // reads older than placedAt + 5 s never judge a bid
const SNIPE_NULL_READS_FAIL = 2;       // two fresh reads without our bid = server did not take it
const SNIPE_MAX_FAILS = 2;             // server-side failures per lot before it is dead for us
const SNIPE_MAX_PREFAILS = 3;          // UI failures (tile / dialog / box) per lot before it is dead (no retry storm)
const SNIPE_MAX_PRESSES = 6;           // confirmed presses per lot (extension wars are also bounded by maxPay)
const SNIPE_LEFT_RING = 8;             // leftSec ring kept for Copy Diag

// Late-bound v16 hooks (no hard dependency: the block lints and runs on v15.3.2 alone).
const snipeHooks = { lam24: null, iconReserveDeficit: null };
function snipeHookNum(fn, now, dflt, lo, hi) {
  if (typeof fn !== 'function') return dflt;
  try { const v = Number(fn(now)); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : dflt; } catch (e) { diagError('snipe-hook', e); return dflt; }
}
function snipeOrbCost(now) { return snipeHookNum(snipeHooks.lam24, now, SNIPE_LAM_COLD, 0.3, 2.2); }
function snipeIconReserve(now) { return Math.floor(snipeHookNum(snipeHooks.iconReserveDeficit, now, 0, 0, 1e7)); }
// v16 lock budget: bal - bids not yet in the balance - icon reserve deficit - the largest open order priced <= 1,000o.
function snipeBudget(now) {
  const bal = Math.floor(Number(S.wallet && S.wallet.balance) || 0);
  let maxOrd = 0;
  for (const o of (S.openOrders || [])) { const p = Number(o && o.price) || 0; if (p <= SNIPE_ORDER_RES_MAX && p > maxOrd) maxOrd = p; }
  const base = Math.max(0, bal - heldBidsNotInBalance() - snipeIconReserve(now) - maxOrd);
  // v16.0.2: a snipe spends orbs immediately, so like the Cap Guard drain it never takes the wallet below the total committed to
  // open buy orders (v16.0.1 rule: the wallet covers every open order). The old reserve kept back only the largest order <= 1,000o.
  const surplus = Math.max(0, bal - heldBidsNotInBalance() - committedOpenOrders());
  return Math.min(base, surplus);
}
// v16.0.2: the sniper may bid only when the open-order list is fresh (read within the 2 min TTL, no re-read pending). The sniper
// is scheduled before the Orders re-read, and during the night rest window / lane wake that re-read can be delayed, so a stale list
// could under-count committed orbs (an order placed but not yet read). Same rule the Cap Guard drain already follows.
function snipeOrdersFresh(now) {
  return S.ordersAt > 0 && !S.ordersNeedSync && (now - S.ordersAt) <= 2 * 60000;
}

function snipeWin() {
  const wide = !!(cfg && cfg.snipeWinWide === true);
  const [lo, hi] = wide ? SNIPE_WIN_WIDE : SNIPE_WIN_FINAL60;
  const minS = Math.max(lo, SNIPE_LATE_ABORT_SEC);
  return { minMs: minS * 1000, maxMs: hi * 1000, armMs: (hi + SNIPE_ARM_LEAD_SEC) * 1000, lo: minS, hi, arm: hi + SNIPE_ARM_LEAD_SEC, mode: wide ? 'wide' : 'final60' };
}
function snipeInWindow(leftMs) { const w = snipeWin(); return leftMs > w.minMs && leftMs <= w.maxMs; }
function snipeWinLabel() { const w = snipeWin(); return w.lo + '-' + w.hi + 's ' + w.mode + ' (arm ' + w.arm + 's, fast ' + SNIPE_FAST_MS[0] / 1000 + '-' + SNIPE_FAST_MS[1] / 1000 + 's)'; }
const snipeLeftSec = (endsAt, now) => Math.round((endsAt - (now || Date.now())) / 1000);
function snipeLeftNote(name, leftSec, what) {
  if (!Array.isArray(S.snipeLeftLog)) S.snipeLeftLog = [];
  S.snipeLeftLog.push({ t: Date.now(), n: String(name || '').slice(0, 40), s: leftSec, w: String(what || '').slice(0, 40) });
  if (S.snipeLeftLog.length > SNIPE_LEFT_RING) S.snipeLeftLog.splice(0, S.snipeLeftLog.length - SNIPE_LEFT_RING);
}

// ── DD5 waitStable: resolves with pred()'s value once truthy AND fresh() AND the subtree is quiet for quietMs; else null ──
async function settleThenAct(pred, opts) { const v = await dd72WaitStable(pred, opts); if (v && cfg.humanPace) await sleep(rnd(180, 450)); return v; }

// ── Row helpers (cached rows only) ──
function aucLastBidAt(auc) {
  let t = 0;
  for (const b of (Array.isArray(auc && auc.bidList) ? auc.bidList : [])) { const x = Date.parse((b && b.at) || ''); if (Number.isFinite(x) && x > t) t = x; }
  return t;
}
// +120 s reset rule: a cached endsAt older than (last bid + 120 s) is stale, so extended lots are re-armed instead of dropped.
function aucEffEndsAt(auc) {
  const e = aucEndsAt(auc);
  if (!Number.isFinite(e)) return e;
  const lb = aucLastBidAt(auc);
  return lb > 0 ? Math.max(e, lb + SNIPE_EXT_MS) : e;
}
function aucDistinctRivals(auc) {
  const list = Array.isArray(auc && auc.bidList) ? auc.bidList : null;
  if (list && list.length) return new Set(list.filter((b) => b && !b.mine).map((b) => String(b.name || b.id || ''))).size;
  const n = Number(auc && auc.bids);
  return Number.isFinite(n) && n > 0 ? n : 0;   // bid count >= distinct bidders: conservative
}
function aucBidCount(auc) {
  const n = Number(auc && auc.bids);
  if (Number.isFinite(n) && n >= 0) return n;
  return Array.isArray(auc && auc.bidList) ? auc.bidList.length : 0;
}
// Strict never-bid-over-self: any sign that we hold (or may hold) the top bid blocks. Only an explicit server 'outbid' re-opens.
function snipeSelfBlock(auc) {
  if (!auc) return 'no row';
  if (auc.mine) return 'my own listing';
  const id = String(auc.id);
  if (auc.myBid && String(auc.myBid.status || '') !== 'outbid') return 'my bid on top';
  const list = Array.isArray(auc.bidList) ? auc.bidList : [];
  const topRow = list.find((b) => b && b.top === true);
  if (topRow && topRow.mine === true) return 'my bid on top';
  if ((S.myAuctionBids || []).some((b) => b && String(b.id) === id && (b.localPending || (b.myBid && String(b.myBid.status || '') !== 'outbid')))) return 'my bid pending';
  return '';
}

// ── Server-confirmed bid state machine: S.snipeSM[id] = { st, amt, placedAt, endsAt, nullReads, fails, prefails, presses, nextAt, why } ──
// st: submitting -> pending -> confirmed | outbid | failed (retry after nextAt) | dead
function snipeSM() { if (!S.snipeSM || typeof S.snipeSM !== 'object') S.snipeSM = {}; return S.snipeSM; }
let _snipeSmVer = 0;
function snipeRec(id) { _snipeSmVer++; const m = snipeSM(); const k = String(id); return m[k] || (m[k] = { st: 'idle', amt: 0, placedAt: 0, endsAt: 0, nullReads: 0, fails: 0, prefails: 0, presses: 0, nextAt: 0, why: '' }); }
function snipeSmBlock(auc, now) {
  const r = snipeSM()[String(auc.id)];
  if (!r) return '';
  if (r.st === 'dead') return 'gave up on lot (' + r.why + ')';
  if (r.st === 'submitting' || r.st === 'pending') return 'awaiting server confirm';
  if (r.st === 'confirmed') return 'my bid on top';
  if (now < (r.nextAt || 0)) return 'retry cooldown';
  if ((r.presses || 0) >= SNIPE_MAX_PRESSES) return 'press cap';
  return '';
}
function snipePreFail(id, why, now) {
  const r = snipeRec(id);
  r.prefails = (r.prefails || 0) + 1; r.why = why;
  r.nextAt = now + 8000 * r.prefails;
  if (r.prefails >= SNIPE_MAX_PREFAILS) r.st = 'dead';
  else if (r.st !== 'outbid') r.st = 'failed';
  return r;
}
function snipeReleaseLocal(id) {
  const k = String(id);
  S.myAuctionBids = (S.myAuctionBids || []).filter((b) => !(b && String(b.id) === k && b.localPending));
}
function snipeServerFail(id, why, now) {
  const r = snipeRec(id);
  r.fails = (r.fails || 0) + 1; r.why = why; r.nullReads = 0;
  r.st = r.fails >= SNIPE_MAX_FAILS ? 'dead' : 'failed';
  r.nextAt = now + rnd(SNIPE_FAST_MS[0], SNIPE_FAST_MS[1]);
  snipeReleaseLocal(id);
  diagCount('snipe', 'serverFail');
  diagTrace('snipe', 'bid not confirmed on lot ' + id + ': ' + why + (r.st === 'dead' ? ' (giving up on this lot)' : ' (retry allowed after ' + Math.round((r.nextAt - now) / 1000) + 's)'));
  return r;
}
// Call at the very end of ingestAuctionRows(list, path, url, now): judges pending bids from rows the page already fetched.
function snipeOnAuctionRows(list, now) {
  _snipeSmVer++;
  const m = snipeSM();
  for (const row of (Array.isArray(list) ? list : [])) {
    if (!row || row.id === undefined || row.id === null) continue;
    const r = m[String(row.id)];
    if (!r || r.st === 'idle' || r.st === 'dead') continue;
    const readAt = Number(row._at) || now;
    const mineTop = (row.myBid && String(row.myBid.status || '') !== 'outbid') || (Array.isArray(row.bidList) && row.bidList.some((b) => b && b.top === true && b.mine === true));
    if (Number.isFinite(aucEndsAt(row))) r.endsAt = aucEffEndsAt(row);
    if (row.status && row.status !== 'open') {
      if (mineTop && r.st !== 'won') {
        S.day.aucSnipeWins = (Number(S.day.aucSnipeWins) || 0) + 1;
        if (r.lane) S.day.aucNightWins = (Number(S.day.aucNightWins) || 0) + 1;
        diagCount('snipe', 'won');
        diagTrace('snipe', 'won lot ' + row.id + ' @ ' + (r.amt || 0) + 'o' + (r.lane ? ' (night lane)' : ''));
        try { saveDay(); } catch (_) {}
      }
      r.st = mineTop ? 'won' : 'ended';
      continue;
    }
    if (mineTop) {
      if (r.st === 'pending' || r.st === 'submitting' || r.st === 'failed') {
        S.day.aucSnipeOrbs = (S.day.aucSnipeOrbs || 0) + (r.amt || 0);
        S.day.aucSnipeConfirmed = (Number(S.day.aucSnipeConfirmed) || 0) + 1;
        diagCount('snipe', 'confirmed');
        try { saveDay(); } catch (_) {}
      }
      r.st = 'confirmed'; r.nullReads = 0;
      continue;
    }
    if (row.myBid && String(row.myBid.status || '') === 'outbid') {
      if (r.st !== 'outbid') { r.st = 'outbid'; r.nullReads = 0; r.nextAt = 0; diagCount('snipe', 'outbid'); diagTrace('snipe', 'outbid on lot ' + row.id + ' - re-armed'); }
      continue;
    }
    if (r.st === 'pending' && readAt >= (r.placedAt || 0) + SNIPE_CONFIRM_GRACE_MS) {
      r.nullReads = (r.nullReads || 0) + 1;
      if (r.nullReads >= SNIPE_NULL_READS_FAIL) snipeServerFail(row.id, 'server rows show no bid of mine', now);
    }
  }
  for (const k of Object.keys(m)) { const r = m[k]; if (r.endsAt && r.endsAt < now - 10 * 60000) delete m[k]; }
}

// ── Night rest-interrupt lane (per ET day: S.day.aucNightTries / aucNightWins persist with the day record) ──
function snipeNightLot(auc, ppo) {
  const e = aucEffEndsAt(auc);
  const h = etHour(e);
  return h >= SNIPE_NIGHT_HOURS[0] && h < SNIPE_NIGHT_HOURS[1] && ppo >= SNIPE_NIGHT_MIN_PPO
    && aucDistinctRivals(auc) <= SNIPE_NIGHT_MAX_BIDDERS && aucBidCount(auc) <= SNIPE_NIGHT_MAX_BIDS;
}
function snipeNightSpent() {
  const live = Object.values(snipeSM()).some((r) => r && r.lane && r.st === 'confirmed');
  if ((Number(S.day.aucNightWins) || 0) >= SNIPE_NIGHT_MAX_WINS || live) return 'night win cap';
  if ((Number(S.day.aucNightTries) || 0) >= SNIPE_NIGHT_MAX_TRIES) return 'night try cap';
  return '';
}
function snipeNightLeadUntil(id) { const m = S.snipeNightLead; return (m && typeof m === 'object' && Number(m[String(id)])) || 0; }
// Lead-in is set when the lane first wakes for a lot; it always ends >= 8 s before the window closes so a late wake still bids.
function snipeNightSetLead(c, now) {
  if (!S.snipeNightLead || typeof S.snipeNightLead !== 'object') S.snipeNightLead = {};
  const k = String(c.auc.id);
  if (S.snipeNightLead[k]) return S.snipeNightLead[k];
  const w = snipeWin();
  const until = Math.min(now + rnd(SNIPE_NIGHT_LEAD_MS[0], SNIPE_NIGHT_LEAD_MS[1]), c.endsAt - w.minMs - 8000);
  S.snipeNightLead[k] = Math.max(now, until);
  for (const id of Object.keys(S.snipeNightLead)) if (S.snipeNightLead[id] < now - 30 * 60000) delete S.snipeNightLead[id];
  _snipeSmVer++;
  return S.snipeNightLead[k];
}
// Any other lot where our bid is (or may be) on top: one live high-EV bid at a time.
function snipeLiveElsewhere(id, now) {
  const k = String(id);
  const ids = new Set();
  for (const b of (S.myAuctionBids || [])) {
    if (!b || String(b.id) === k) continue;
    const e = Date.parse(b.endsAt || '') || Number(b.endsAt) || 0;
    if (e && e < now) continue;
    if (b.localPending || (b.myBid && String(b.myBid.status || '') !== 'outbid')) ids.add(String(b.id));
  }
  const m = snipeSM();
  for (const rk of Object.keys(m)) {
    const r = m[rk];
    if (rk !== k && r && (r.st === 'submitting' || r.st === 'pending' || r.st === 'confirmed') && (!r.endsAt || r.endsAt > now)) ids.add(rk);
  }
  return ids.size >= SNIPE_MAX_LIVE ? ids.size : 0;
}

// opts.mode: 'exec' (default: bid window), 'arm' (min < left <= arm), 'plan' (min < left <= 15 min). opts.laneOnly: night lane only.
function evaluateAuctionSnipe(auc, now, opts) {
  const mode = (opts && opts.mode) || 'exec';
  const lane = !!(opts && opts.laneOnly);
  if (!auc || !aucIsOpen(auc, now) || !auc.card) return null;
  const w = snipeWin();
  const endsAt = aucEffEndsAt(auc);
  const leftMs = endsAt - now;
  const hiMs = mode === 'plan' ? SNIPE_PLAN_HORIZON_MS : mode === 'arm' ? w.armMs : w.maxMs;
  if (!(leftMs > w.minMs && leftMs <= hiMs)) return null;
  if (snipeSelfBlock(auc)) return null;
  if (snipeSmBlock(auc, now)) return null;

  const c = auc.card;
  const ownedN = (S.holdingsByPrint.get(printGroupKey(c))?.n) || 0;
  const gainPts = marginalCopyPts(c, ownedN + 1);
  const minBid = aucMinBidOf(auc);
  if (!(minBid > 0) || !(gainPts > 0)) return null;
  const ppo = gainPts / minBid;
  const mods = decodeMods(c.modifiers ?? c.mods ?? []);
  const isWhale = mods.includes('special') || c.rarity === 'impossible' || (c.rarity === 'mythic' && mods.length >= 2);
  const night = snipeNightLot(auc, ppo);
  if (lane && (!night || snipeNightSpent())) return null;
  // v16 lock: one static floor for every mode (1.35 day, 1.75 while the night lane is the only thing allowed to wake the script).
  const floor = lane ? SNIPE_NIGHT_MIN_PPO : SNIPE_MIN_PPO;
  const maxPay = Math.floor(gainPts / floor);
  if (mode !== 'plan' && !snipeOrdersFresh(now)) return null;
  const budget = snipeBudget(now);
  if (minBid > maxPay || minBid > budget) return null;
  const rivals = aucDistinctRivals(auc);
  const pWin = rivals === 0 ? 0.85 : rivals <= 2 ? 0.65 : 0.4;
  const lam = snipeOrbCost(now);
  const excess = (gainPts - lam * minBid) * pWin;
  return { auc, minBid, maxPay, gainPts, ppo, leftMs, endsAt, isWhale, floor, lane, budget, night, rivals, pWin, lam, excess, density: excess / minBid, inWindow: snipeInWindow(leftMs) };
}

// Collision planner: every qualifying lot ending within 15 min. The approved set is the budget-feasible subset with the most expected
// excess pts (exact search over <= 12 positive-excess lots, else greedy by excess pts per orb), then any lot still affordable is added
// in excess-per-orb order. The bid taken now is the earliest-ending APPROVED lot that is in the bid window.
const SNIPE_EXACT_MAX = 12;
const SNIPE_PLAN_MAX = 40;             // ranked candidates kept per plan (live 15-min horizon holds ~5-30 qualifying lots)
let _snipePlanMemo = null;             // one plan per state per 250 ms: decide, arm, rest and tick read the same plan
function planSnipes(now, opts) {
  const lane = !!(opts && opts.laneOnly);
  const m = _snipePlanMemo;
  if (m && m.lane === lane && Math.abs(now - m.now) < 250 && m.live === S.liveAuctions && m.bids === S.myAuctionBids && m.orders === S.openOrders
    && m.nOrders === S.openOrders.length && m.bal === S.wallet.balance && m.regen === S.wallet.regen && m.sm === S.snipeSM && m.ver === _snipeSmVer
    && m.win === snipeWinLabel() && m.cap === S.capOn && m.nt === S.day.aucNightTries && m.nw === S.day.aucNightWins) return m.plan;
  const plan = planSnipesRaw(now, lane);
  _snipePlanMemo = { lane, now, live: S.liveAuctions, bids: S.myAuctionBids, orders: S.openOrders, nOrders: S.openOrders.length, bal: S.wallet.balance, regen: S.wallet.regen, sm: S.snipeSM, ver: _snipeSmVer, win: snipeWinLabel(), cap: S.capOn, nt: S.day.aucNightTries, nw: S.day.aucNightWins, plan };
  return plan;
}
function planSnipesRaw(now, lane) {
  let all = [];
  for (const a of (S.liveAuctions || [])) { const c = evaluateAuctionSnipe(a, now, { mode: 'plan', laneOnly: lane }); if (c) all.push(c); }
  all.sort((x, y) => (y.density - x.density) || (x.endsAt - y.endsAt));
  if (all.length > SNIPE_PLAN_MAX) all = all.slice(0, SNIPE_PLAN_MAX);
  const budget = all.length ? snipeBudget(now) : 0;
  const pos = all.filter((c) => c.excess > 0);
  let best = [];
  if (pos.length <= SNIPE_EXACT_MAX) {
    let bestVal = -1, bestCost = Infinity, bestMask = 0;
    for (let mask = 0; mask < (1 << pos.length); mask++) {
      let cost = 0, val = 0;
      for (let i = 0; i < pos.length; i++) if (mask & (1 << i)) { cost += pos[i].minBid; val += pos[i].excess; }
      if (cost > budget) continue;
      if (val > bestVal + 1e-9 || (Math.abs(val - bestVal) <= 1e-9 && cost < bestCost)) { bestVal = val; bestCost = cost; bestMask = mask; }
    }
    best = pos.filter((_, i) => bestMask & (1 << i));
  } else {
    let r0 = budget;
    for (const c of pos) if (c.minBid <= r0) { best.push(c); r0 -= c.minBid; }
  }
  const approved = best.slice();
  let room = budget - best.reduce((s, c) => s + c.minBid, 0);
  for (const c of all) if (!approved.includes(c) && c.minBid <= room) { approved.push(c); room -= c.minBid; }
  approved.sort((x, y) => (y.density - x.density) || (x.endsAt - y.endsAt));
  const skipped = all.filter((c) => !approved.includes(c));
  // Bid now: earliest-ending approved lot in the window, unless another lot already holds our one live bid, or (night lane) the
  // human lead-in since waking has not passed yet.
  let hold = '';
  const now2 = approved.filter((c) => {
    if (!c.inWindow) return false;
    if (snipeLiveElsewhere(c.auc.id, now)) { hold = hold || 'one live bid at a time'; return false; }
    if (lane) { const lu = snipeNightLeadUntil(c.auc.id); if (!(lu > 0) || now < lu) { hold = hold || 'night lead-in'; return false; } }
    return true;
  }).sort((x, y) => (x.endsAt - y.endsAt) || (y.density - x.density));
  return { all, approved, skipped, pick: now2[0] || null, hold: now2[0] ? '' : hold, budget };
}
function pickSnipe(now, opts) { return planSnipes(now, opts).pick; }
function snipeArmed(now, opts) {
  const p = planSnipes(now, opts);
  const w = snipeWin();
  return p.approved.filter((c) => c.leftMs <= w.armMs).sort((x, y) => x.endsAt - y.endsAt)[0] || null;
}
// >= 2 approved lots in the next 15 min: hold new non-targeted buy-order placements so the orbs are there (no extra calls).
function snipePreAccumulate(now) { try { return planSnipes(now).approved.length >= 2; } catch (_) { return false; } }
// Scheduler: fast 3-5 s tick while a qualifying lot is armed (or a bid of ours is awaiting confirm inside the arm range).
function snipeTickDelayMs(now, dfltMs) {
  if (!cfg.aucSnipeOn) return dfltMs;
  let fast = false;
  try {
    const w = snipeWin();
    fast = !!snipeArmed(now, { laneOnly: inRestWindowBase(now) });
    if (!fast) fast = Object.values(snipeSM()).some((r) => (r.st === 'pending' || r.st === 'outbid' || r.st === 'failed') && r.endsAt - now > w.minMs && r.endsAt - now <= w.armMs);
  } catch (e) { diagError('snipe-tick', e); }
  return fast ? Math.min(dfltMs, rnd(SNIPE_FAST_MS[0], SNIPE_FAST_MS[1])) : dfltMs;
}

// v16 Copy Diag only (no requests): why the cached auctions were not bid on. Labels come from the shared window.
function snipeRejectSummary(now) {
  const out = {};
  const add = (k) => { out[k] = (out[k] || 0) + 1; };
  const w = snipeWin();
  for (const auc of (S.liveAuctions || [])) {
    if (!auc || !aucIsOpen(auc, now) || !auc.card) { add('closed'); continue; }
    const self = snipeSelfBlock(auc);
    if (self) { add(self); continue; }
    const sm = snipeSmBlock(auc, now);
    if (sm) { add(sm); continue; }
    const leftMs = aucEffEndsAt(auc) - now;
    if (!(leftMs > 0)) { add('ended'); continue; }
    if (leftMs > w.maxMs) { add('not in last ' + w.hi + 's'); continue; }
    if (leftMs <= w.minMs) { add('under ' + w.lo + 's left'); continue; }
    if (snipeLiveElsewhere(auc.id, now)) { add('one live bid at a time'); continue; }
    if (evaluateAuctionSnipe(auc, now)) { add('biddable'); continue; }
    add('below ' + SNIPE_MIN_PPO + '/o floor / over budget');
  }
  return out;
}
function snipeDiagText(now) {
  const sm = {};
  for (const r of Object.values(snipeSM())) sm[r.st] = (sm[r.st] || 0) + 1;
  let plan = { approved: [], skipped: [] };
  try { plan = planSnipes(now); } catch (_) {}
  const left = (Array.isArray(S.snipeLeftLog) ? S.snipeLeftLog : []).map((x) => x.n + ' ' + x.w + ' leftSec ' + x.s).join('; ');
  return 'floor ' + SNIPE_MIN_PPO + '/o static (night lane ' + SNIPE_NIGHT_MIN_PPO + '/o, <=' + SNIPE_NIGHT_MAX_BIDDERS + ' bidders, <=' + SNIPE_NIGHT_MAX_BIDS + ' bids, ends ' + SNIPE_NIGHT_HOURS[0] + '-' + SNIPE_NIGHT_HOURS[1] + ' ET, tonight '
    + (Number(S.day.aucNightTries) || 0) + '/' + SNIPE_NIGHT_MAX_TRIES + ' tries ' + (Number(S.day.aucNightWins) || 0) + '/' + SNIPE_NIGHT_MAX_WINS + ' wins)'
    + ' | orb cost ' + snipeOrbCost(now).toFixed(2) + '/o' + (typeof snipeHooks.lam24 === 'function' ? ' (lambda24)' : ' (lambda24 cold)') + ' | budget ' + diagNum(snipeBudget(now)) + 'o'
    + ' | plan 15m: ' + plan.approved.length + ' approved / ' + plan.skipped.length + ' over budget' + (plan.hold ? ' (hold: ' + plan.hold + ')' : '') + ' | bid states ' + JSON.stringify(sm)
    + (left ? ' | last leftSec: ' + left : '');
}

// ── Night rest: the v15.3.2 rule, plus a lane lot may interrupt it (lead-in starts at the wake) ──
function inRestWindowBase(now) {
  if (!cfg.restOn) return false;
  if (S.myAuctionBids.length > 0) return false;
  if ((S.wallet.regen || 0) >= 4400) return false;
  if (S.openOrders.length < 3) return false;
  const b = nightRestBounds(now);
  const m = etMinuteOfDay(now);
  return m >= b.startMin && m < b.endMin;
}
function inRestWindow(now) {
  if (!inRestWindowBase(now)) return false;
  if (cfg.aucSnipeOn && cfg.nightSnipeOn !== false) {
    let lane = null;
    try { lane = snipeArmed(now, { laneOnly: true }); } catch (e) { diagError('snipe-night', e); }
    if (lane) {
      if (S.nightLaneId !== String(lane.auc.id)) { S.nightLaneId = String(lane.auc.id); diagCount('snipe', 'nightWake'); diagTrace('snipe', 'night lane wakes for ' + lane.auc.card.name + ' (' + lane.ppo.toFixed(2) + '/o, ' + lane.rivals + ' rival(s))'); }
      snipeNightSetLead(lane, now);
      return false;
    }
  }
  return true;
}

// Bids sent today and their orbs, and how many the server confirmed on top (all from the same S.day record).
function snipeBidsText() {
  const n = Number(S.day.aucSnipeBids) || 0, orbs = Number(S.day.aucSnipeBidOrbs) || 0;
  const cn = Number(S.day.aucSnipeConfirmed) || 0, co = Number(S.day.aucSnipeOrbs) || 0;
  return n + ' (' + diagNum(orbs) + 'o) | confirmed on top ' + cn + ' (' + diagNum(co) + 'o)';
}

// ── Live UI Executor: one bid at the site's own minimum, server-confirmed ──
async function executeAuctionSnipe(cand) {
  if (!cand || !cand.auc || !cand.auc.card) return false;
  const a = cand.auc;
  const c = a.card;
  const id = String(a.id);
  // leftSec (v15.3.2, David): exact seconds left on every attempt, refusal and bid, read from the freshest row.
  const leftSec = () => snipeLeftSec(aucEffEndsAt((S.aucCache instanceof Map && S.aucCache.get(id)) || a));
  diagCount('snipe', 'attempts');
  diagTrace('snipe', 'attempt ' + c.name + ' min ' + cand.minBid + 'o max ' + cand.maxPay + 'o (' + (Number(cand.ppo) || 0).toFixed(2) + '/o, floor ' + cand.floor + ', orb cost ' + (Number(cand.lam) || 0).toFixed(2) + ') leftSec ' + leftSec() + ' (' + Math.round((Number(cand.leftMs) || 0) / 1000) + 's at decide, window ' + snipeWinLabel() + ')');
  snipeLeftNote(c.name, leftSec(), 'attempt');
  if (snipeSelfBlock(a)) { diagSkip('snipe', 'self-bid guard: ' + snipeSelfBlock(a)); return false; }
  if (snipeLiveElsewhere(id, Date.now())) { diagSkip('snipe', 'one live bid at a time'); return false; }
  if (cand.lane && snipeNightSpent()) { diagSkip('snipe', snipeNightSpent()); return false; }
  let pressedConfirm = false;
  const note = (why) => {
    const ls = leftSec();
    S.lastError = 'snipe ' + c.name + ': ' + why; warn(S.lastError + ' (leftSec ' + ls + ')'); diagSkip('snipe', why); diagTrace('snipe', 'fail ' + c.name + ': ' + why + ' (leftSec ' + ls + ')');
    snipeLeftNote(c.name, ls, 'refused');
    if (DIAG_SEL_MISS_RE.test(why)) diagSelMiss('snipe', why);
    if (!pressedConfirm) snipePreFail(id, why, Date.now());
  };
  const liveWin = (row) => snipeInWindow(aucEffEndsAt(row) - Date.now());
  try {
    if (!(await goMarket(null))) { note('Market not reachable'); return false; }
    const aucTab = byText(document, 'main button[aria-pressed], button[aria-pressed]', /^Auctions$/);
    if (aucTab && !pressed(aucTab)) { await hpress(aucTab); await pace(700, 1300); }
    await setAuctionSortEnding();
    const mods = decodeMods(c.modifiers ?? c.mods ?? []);
    const tileOf = () => $$('main button article[data-key]').filter((art) => !art.closest('[role="dialog"]') && !art.closest('#' + HUD_ID)
      && art.dataset.key === String(c.key) && (!art.dataset.rarity || art.dataset.rarity === c.rarity)
      && (!art.getAttribute('aria-label') || art.getAttribute('aria-label') === c.name));
    const arts = (await dd72WaitStable(() => { const t = tileOf(); return t.length ? t : null; }, { root: document.body, timeoutMs: 6000 })) || [];
    if (!arts.length) { note('auction tile not found'); return false; }
    const dlgOf = () => $$('[role="dialog"]').find((x) => !x.closest('#' + HUD_ID) && x.getAttribute('aria-label') === c.name && byText(x, 'button', /^Close$/)
      && $('article[data-key]', x) && $('input[aria-label="Your bid"]', x)) || null;
    let dlg = null;
    for (const art of arts.slice(0, 4)) {
      const b = art.closest('button');
      if (!b || !(await hpress(b))) continue;
      dlg = await dd72WaitStable(dlgOf, { root: document.body, timeoutMs: 6000 });
      if (dlg) break;
    }
    if (!dlg) { note('auction window did not open'); return false; }
    const art = $('article[data-key]', dlg);
    if (!art || art.dataset.key !== String(c.key)) { note('window shows another card'); return false; }
    if (mods.includes('special') === false && /Signed #/.test(flatText(dlg)) && !c.signature) { note('window shows a signed copy'); return false; }
    const inp = $('input[aria-label="Your bid"]', dlg);
    if (!inp) { note('bid box missing'); return false; }
    // Fresh row: the dialog's own read (if any) has landed in the cache by now.
    const row = (S.aucCache instanceof Map && S.aucCache.get(id)) || a;
    if (snipeSelfBlock(row)) { note('self-bid guard: ' + snipeSelfBlock(row)); return false; }
    if (!liveWin(row)) { note('outside close window (' + snipeWinLabel() + ')'); return false; }
    // Exact minimum only: the box's default IS the site's minimum. It is never typed into; the confirm must echo it.
    const minShown = numOf(inp.value);
    if (!(minShown > 0)) { note('bid box empty'); return false; }
    const expected = aucMinBidOf(row);
    if (minShown < expected) { note('bid box ' + minShown + ' below computed minimum ' + expected); return false; }
    // v16.0.2: re-check at bid time that the open-order list is still fresh, so the surplus cap uses current committed orbs.
    if (!snipeOrdersFresh(Date.now())) { note('open buy orders not fresh - no snipe bid until Orders is re-read'); return false; }
    const budgetNow = snipeBudget(Date.now());
    if (minShown > cand.maxPay || minShown > budgetNow) { note('min bid ' + minShown + ' above ceiling ' + cand.maxPay + '/budget ' + budgetNow); return false; }
    // v16 lock: the executor re-checks the same static floor the evaluator used (1.35 day, 1.75 night lane), never a lower one.
    const execFloor = Math.max(SNIPE_MIN_PPO, Number(cand.floor) || 0);
    if (cand.gainPts / minShown < execFloor) { note('below ' + execFloor + '/o floor'); return false; }
    const bidBtn = byText(dlg, 'button', /^Bid$/);
    if (!bidBtn || bidBtn.disabled || agreeGate()) { note('Bid unavailable'); return false; }
    await hpress(bidBtn);
    const cbOf = () => $$('[role="alertdialog"]').find((x) => /^Bid\s/.test(flatText(x)) && byText(x, 'button', /^Bid$/)) || null;
    const cb = await dd72WaitStable(cbOf, { root: document.body, timeoutMs: 6000 });
    if (!cb) { note('no confirm box'); return false; }
    const amt = numOf((/^Bid\s+([\d,]+)\s*\?/.exec(flatText(cb)) || [])[1]);
    if (amt !== minShown || numOf(inp.value) !== minShown || !flatText(cb).includes(c.name)) { note('confirm says "' + flatText(cb).slice(0, 60) + '"'); await cancelDialog(cb); return false; }
    if (!liveWin(row)) { note('window closed before confirm'); await cancelDialog(cb); return false; }
    const r = snipeRec(id);
    r.st = 'submitting'; r.amt = amt; r.endsAt = aucEffEndsAt(row); r.nullReads = 0; r.lane = !!cand.lane;
    S.aucBidArm = { until: Date.now() + 20000, maxBid: Math.min(cand.maxPay, amt) };
    try {
      if (!(await hpress(byText(cb, 'button', /^Bid$/)))) { r.st = 'failed'; r.nextAt = Date.now() + 4000; note('confirm press failed'); return false; }
      pressedConfirm = true;
      r.presses = (r.presses || 0) + 1;
      const closed = await dd72WaitStable(() => (!cb.isConnected || !cbOf()) ? 'closed' : null, { root: document.body, timeoutMs: 5000, quietMs: 150 });
      const errEl = $$('[role="alert"], [role="status"]').find((x) => !x.closest('#' + HUD_ID) && /(not enough|insufficient|too low|outbid|ended|closed|failed|error|try again)/i.test(flatText(x)));
      if (!closed || errEl) {
        if (cbOf()) await cancelDialog(cbOf());
        snipeServerFail(id, !closed ? 'confirm box never closed' : 'site said "' + flatText(errEl).slice(0, 60) + '"', Date.now());
        return false;
      }
      r.st = 'pending'; r.placedAt = Date.now();
      S.day.aucSnipeBids = (Number(S.day.aucSnipeBids) || 0) + 1;
      S.day.aucSnipeBidOrbs = (Number(S.day.aucSnipeBidOrbs) || 0) + amt;
      if (cand.lane) S.day.aucNightTries = (Number(S.day.aucNightTries) || 0) + 1;
      saveDay();
      snipeReleaseLocal(id);
      try { teleNoteScriptBid(a, amt, Date.now()); } catch (_) {}   // v16.0.2: records the bid id so a settled win counts as a script win (the bid count itself is incremented just above)
      S.myAuctionBids.push({ id: a.id, status: 'open', endsAt: Number.isFinite(r.endsAt) ? r.endsAt : (Date.now() + SNIPE_EXT_MS), card: a.card, myBid: { status: 'top', amount: amt }, localPending: true, placedAt: r.placedAt });
      const ls = leftSec();
      snipeLeftNote(c.name, ls, 'bid ' + amt + 'o');
      diagTrace('snipe', 'bid ' + c.name + ' ' + amt + 'o leftSec ' + ls + ' sent, awaiting server confirm; reserve now ' + heldBidsNotInBalance() + 'o across ' + S.myAuctionBids.length + ' live bid(s)');
      log('Sniped auction ' + c.name + ' @ ' + amt + 'o, leftSec ' + ls + ' (' + (cand.gainPts / amt).toFixed(2) + '/o' + (cand.lane ? ', night lane' : '') + ')');
      diagCount('snipe', 'bids');
      return true;
    } finally {
      S.aucBidArm = null;
    }
  } finally {
    await closeMktDialogs();
  }
}
// ═══════════════════════════ end v16.0.0 sniper block ═══════════════════════════


  // ===== v16 splice: dd26_watchlist_scheduler_snippet.js =====
// ==== GachaGD v16.0.0 drop-in: event-driven Auction watchlist scheduler (Deep Dive 49, spec from Deep Dive 26) ====
// Replaces the v15.3.1 bodies of auctionScanDue() and executeAuctionScan() (delete them, no stacking) and adds a per-lot watchlist.
// Fixes: A1 sweep suppressed while any cached lot ends in 2-10 min; A2 30-min stale override keyed on ANY list read; A3 page-2 rule
// (< 10 min) effectively dead; A4 failed "Ending soon" sort still counted as an ok scan; A5 no per-lot watchlist / no T-185 s wake;
// A6 night rest blocked every scan and wake.
// Network budget: ZERO requests. Every read is the page's own GET after Auctions-tab navigation, the existing sort select or the pager
// "next" button, captured passively by the existing hook -> ingestAuctionRows -> W.onListRead(). Never presses Bid, Confirm, Buy,
// Trade-in, Rules or any auction control; the sniper's bid path (Bid confirm, Zorin lock, 4/day listing cap) is untouched.
//
// Integration (main IIFE):
//   const W = createGdV16AucWatch({ S, cfg, now: () => Date.now(), perfNow: () => performance.now(), rand: Math.random,
//     aucEndsAt, aucIsOpen, ordersFresh, inRest: inRestWindow, snipeFloor: (n) => (inRestWindow(n) ? SNIPE_NIGHT_MIN_PPO : SNIPE_MIN_PPO),   // DD83: dd77 static 1.35 day / 1.75 night
//     scoreLot: (a, n) => { const g = marginalCopyPts(a.card, ((S.holdingsByPrint.get(printGroupKey(a.card))?.n) || 0) + 1); const b = aucMinBidOf(a); return b > 0 ? g / b : null; },
//     cacheRows: () => S.liveAuctions || [], armFastLoop: (ids, until) => { S.aucFastLoop = { ids, until }; },
//     diagTrace, diagSkip, dom: { goMarket: () => goMarket(null), auctionsTab, otherMarketTab, pressed, hpress, pace, sortSelect, setSelectValue, pagerNext: () => findPagerNextBtn(document), waitFor } });
//   - end of ingestAuctionRows(): W.onListRead({ page, sort, narrow, n: list.length, maxEnds }, list.map((r) => r && cache.get(String(r.id))).filter(Boolean), now);
//   - planner (highest NON-safety priority, between steps only): const aw = W.due(now); if (aw) return { action: aw.kind, why: aw.why, job: aw };
//     action 'auc_wake' / 'auc_sweep' -> await W.execute(job). Main-loop sleep: Math.min(sleep, W.msUntilNext(now)).
//   - applyHoldingsRows / DQS print / quick-sell print / listing print: W.onHoldingsChange(why, now).
//   - evaluateAuctionSnipe: when returning a candidate, W.noteDecision(auc.id, now); during rest require W.nightSnipeAllowed(auc, now).
//   - maybeRest / rest gate: rest yields only when W.due(now) is non-null (night lane already filters to >= 1.75/o wakes, 1 sweep/30m).
//   - Copy Diag: W.diagLines(now).
// ctx: { S, cfg, now, perfNow, rand, aucEndsAt, aucIsOpen, ordersFresh, inRest, snipeFloor, scoreLot, cacheRows, armFastLoop,
//        diagTrace, diagSkip, dom: { goMarket, auctionsTab, otherMarketTab, pressed, hpress, pace, sortSelect, setSelectValue, pagerNext, waitFor }, config }
/* v16.0.0: createGdV16AucWatch removed - not instantiated in this build (returns in v16.1 with its wiring) */


  // ===== v16 splice: dd25_30_cadence_holiday_snippet.js =====
// ═══════════════════════════════════════════════════════════════════════════
// v16.0.0 CADENCE + HOLIDAY LIQUIDITY ENGINE (Deep Dives 25 + 30, packaged by Deep Dive 43)
// Drop-in block for main.user.js. Paste inside the userscript IIFE after nightRestBounds / etMinuteOfDay /
// inRestWindow (~L2392 of v15.3.1), then wire it with the 9 edits in the WIRING section at the bottom.
//
// Zero network: this block never fetches, never posts and never clicks. Every input is something the script already
// holds (S.books, S.openOrders, S.bidsAt from the passive /api/market/bids capture, wallet/regen, the fill ledger).
// The only UI it ever asks for is the read-only Sell-sheet / item-drawer view, through injected ui callbacks,
// and while that read runs it raises a read-only lock that sellClickAllowed() reports as false so the outbound
// interlock blocks every sell / quick-sell / SBO / bulk click. Paid Packs, the Zorin lock, Trade-in / Rules /
// P2P locks and AUC_DAY_CAP = 4 are not touched (the auction helper fails closed if AUC_DAY_CAP is not 4).
// ═══════════════════════════════════════════════════════════════════════════
/* v16.0.0: createCadenceHolidayV16 removed - not instantiated in this build (returns in v16.1 with its wiring) */

// ═══════════════════════════════════════════════════════════════════════════
// WIRING (v16.0.0, in place - delete the superseded v15 code, no archived copies):
//  1. Init (after S / cfg load):
//       const CAD = createCadenceHolidayV16({ S, cfg, BUY_BUCKETS, FISH_MAX_OPEN, AUC_DAY_CAP, LIVE_FLOOR_PPO, diagTrace,
//         bucketHasOpenOrder, probeBackoffMs, inRestWindow, nightRestBounds,
//         openOrdersInBucket: (b) => S.openOrders.filter((o) => o && orderMatchesBucket(o, b)).length,
//         targetedOpenCount: () => S.openOrders.filter((o) => o && isTargetedOrder(o)).length,
//         targetedIconPrints: () => <open targeted Tier-B/C Icon orders -> { key, value: pts, ladderAt }>,
//         orbSnapshot: () => ({ wallet, committed: price x remaining of open orders, fillRatePerH, avgFillOrbs, regenPerH }),
//         fillTimes7d: () => <7-day own fill timestamps from the DD8 telemetry ledger> });
//       CAD.importState(lsRead('gdao:v16:cad')); persist CAD.exportState() with the day save.
//  2. DELETE ACTIVE_BOOK_TTL_MS and the v15 bookTtlFor(); bookFreshFor() calls CAD.bookTtlFor(bucket, now).
//  3. executeBookProbe success (where bk.at is set): CAD.recordProbe(bucket.id, { contested: competingTop > 0 && competingTop !== ourTop }).
//  4. DELETE the v15 nextBucketToProbe(); call CAD.nextBucketToProbe(now).
//  5. DELETE dead cfg.outbidCheckMs (L374); new cfg.bidsReadBaseMs (default 6 min). In decideNextAction, after sync_orders and before
//     book probes: const br = CAD.bidsReadDue(now); if (br.due) return { action: br.mode === 'print' ? 'print_read' : 'bids_read', br, why: br.why };
//     executors call CAD.runSellSheetBidsRead(ui) / CAD.runPrintRead(br.print, ui) with nav-only ui callbacks.
//  6. checkOutboundInterlock + every sell / quick-sell / SBO / DQS / bulk-sell / auction-list click: if (!CAD.sellClickAllowed()) block.
//  7. Tick: CAD.liqTick(now, { openSlots: S.openOrders.length, newFills, openByBucket }); Book Probe sale deltas -> CAD.recordProbeSales.
//  8. Placement: post-fill re-place uses CAD.replacementGate(bucket, { reason: 'post_fill_replace', rankFromBottom, bucketPpo });
//     every bid raise / step-up / outbid reprice asks CAD.bidRaiseAllowed(now, kind) first; allocator weight x CAD.allocatorWeight(id, now)
//     and plan = CAD.applyTilt(plan, now); before probes: if (CAD.preRestFill(now, S.openOrders.length).active && affordable) place first.
//  9. Auction listing: CAD.pickAuctionDuration(now, siteDurationsH, S.day.aucListed); Copy Diag prints CAD.diagLine(now) + CAD.diagFields(now).
// ═══════════════════════════════════════════════════════════════════════════


  if (window.__GD_TEST_MODE__) {
    window.__gdV15Test = {
      saleFundsSlot, recycleLossCap, computeLambda24, drainBudgetFor, lamState, snipeWin,
      GDH: GDH(), lsWriteNow,
      settleOrderPost,
      cancelHeld, noteCancelFail, clearCancelFail, cancelFailsMap, genericOffCancelPlan, targetedOutbidCancelPlan, targetedRowMatches, dupRowMatches, rowLevelIdOf, openBuyOrdersList, findCancelRows, buyOrdersListTab,
      lfPremiumCapOf, targetedCompetingTop, pickSearchHit, hitKeyOf, snipeBidsText, aucMyTopBid, sboMaxLossPerOrb, GENERIC_CUT_IDS, PRINT_HOLD_MS, CANCEL_BACKOFF_MS, LF_PREMIUM_NONE_FROM,
      VERSION, S, cfg, LS, BUY_BUCKETS,
      AUC_NEVER_KEY, AUC_NEVER_UID, AUC_DAY_CAP, FISH_MAX_OPEN, REGEN_CAP, OVF_HARD_MIN_PPO,
      paidPacksOff, apiGet, cardBasePts, quickSellOrbs, marginalCopyPts, marginalPtsShown, marginalRunPts, bucketPtsFor, orderPrintCard, notePlacedCopy, fillCopyStart, orderFillPts, printOwnedN, placeCopyMap, ledgerPts,
      computeTotalScore, printGroupKey, decodeMods, protectReason, isZorin,
      hydrateHoldings, holdingsComplete, isOpenBuyOrder, orderFillPtsEach, forgetSoldCopies, updateWallet, ingestPassiveJson,
      checkOutboundInterlock, etDayKey, etHour, rollDayIfNeeded, aucDayListFull,
      activeReinvestRate, capGuardActive, orderAffordable,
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
      v161SellGate, v161SaleReserve, v161CoverExtra, v161IconReserve, v161DrainCover, v161ArbWant, v161TrimSession, V161_RETIRED_GENERIC, v16FundingGate, v16DrainBudgetsCore, v16IconTargetCore, drainViewOf, drainViews, TARGETED_OUTBID_KINDS, hudOrderRows,
      v161IconFlow, v161IconTapeRate, v161NoteIconTape, v161IconSitTick, v161IconSitH, v161FlowState, v161IconSitterPlan, v161ProbeOrder, v161IconFlowDiag,
      provenFillOf, soldInfoOf, lfEscapeBidOf, lfCurve, sparseBucket, targetedBidFor, itemTopExMine, genericRateOf, targetedRateOf, noteOwnFill, noteOrderClosures, noteSlotSample, dayClosures, shortOrderBlocks,
      burnsGenericPool, bucketPoolKeys, aucIsOpen, aucEndsAt, ingestAuctionRows, aucMinBidOf, ceil3sig, auctionScanDue, executeAuctionScan, setAuctionSortEnding, noteCancelDone, cancelPlanWhy, R_COMBO,
      sboItemDrawer, dailyPackListFresh, plainItemKey, seriesOf, aucSearchQuery, aucPickDetail, dqsRowsFor, dqsCollectionSearch, dqsPickTable, dqsGateReason, dayNetPts, liveTotalOf, nextDayState, hudTodayText, snipeRejectSummary, applyHoldingsRows, oppOf,
      noteOrderFills, isRecentlyFilledPrint, targetedOrderPrintKey, filledPrintLedger, reapplyFilledPrints,
      bidsRefreshDue, bidsRefreshBackoffLeft, executeRefreshMarketBids, goCollection,
      FISH_BASE_OPEN, OPEN_CAP_LEARN_TTL_MS, DEAD_TGT_IDS, DEAD_TGT_MAX, selectDqsBatch, DEAD_TGT_ROT_MIN_AGE_MS, PROBE_SETTLE_MS, effectiveMaxOpen, baseOpenCap, openCapLearned, isOpenCapError, noteOpenCapLimit,
      isPremiumStream, isPremiumOrder, isDeadTgtStream, slotRoom, slotRoomFor, stdOverflowCap, isStdOverflowStream, premiumReserve, premiumWanted, noteRejectAtCap, v163GenericFills24h, v16CoverCost, v16CoverCostOf, v16CoverCommitted, v16FundState, v16IconFills24h, FISH_PREMIUM_LANE, FISH_STD_OVERFLOW, OPEN_CAP_PROBE_AT, V163_ICON_REGEN_AT, V163_ICON_REGEN_MAX, V163_CHEAP_COVER_MAX, V163_CHEAP_COVER_LAM, V16F_STD_MAX, cxlScroller, findCancelRows, cxlRowDump, v16RawCommitCap, riqSave, riqLoad, riqCompact, riqExpand, RIQ_LS_KEY, RIQ_LS_MAX_BYTES, RIQ_LS_SAVE_MS, v164OrdersShapeCheck, v164ShapeFrozen, v164BinderWhy, v164ShortDetail, v164ProbeFast, v164StdHarvestMax, v164ProbeRank, V164_STD_PROBE_PRIOR, v164CancelNeedsSellHold, v164SearchMissNote, v164SearchMissClear, v164CheapCoverLam, v164LastOwnFill, v164DiagLine, V164_ICON_DIP_GRACE_MS, v16DrainBuyWhyCore, v16DrainBudgetForCore, drainState, V164_DRAIN_Q_PPO, V164_DRAIN_FILLER_REGEN, V164_MISS_HOLDS_MS, V164_RARITY_HOLD_MS, migrateStorageV16, v16StorageAudit, V16_LS, deadTgtRotatePlan, v1620SlotDiag, emLegStdMod, hitIsOn, panelLevelKey, v16IconCapNow,
    };
  }

  boot();
})();
