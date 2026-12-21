// ==UserScript==
// @name         GD Gacha - Auto Opener (Points + Signed)
// @namespace    http://tampermonkey.net/
// @version      14.6.4
// v14.6.4: 5 quantitative pts/orb & throughput upgrades (Dec 21 2026) - (1) unlock non-regen DQS orb recycling while leg-icon is open whenever regen < 3,600 (sizing target for parallel leg-icon + em-leg-fa + em-leg-holo buffer <= 4,200o, all Zorin/Vintage/sole-copy/loss-cutoff/cap guards intact); (2) fix UI ordBookProbe to apply mktSetFilters before sampling <= 2 tiles, stop poisoning unreliable=true on empty page-1 scans, and allow single-witness outbid recovery within ordAdaptCeil; (3) anchor graduated Tier Learning ordLine ceiling to ~1.015x proven TL clearing price (unless fresh live book top is higher) and tighten ordFillPrice jitter to 0-0.5% so em-leg-fa (~660o, 1.55/O) & em-leg-holo (~575o, 1.54/O) stay above ORD_HIGH_EV_PPO=1.48; (4) switch ordFallbackBlocked & fishBlockWhy to non-escrow ordOrderFreeBal(sp) for parallel slots, raise preCapMinPpo floor 0.90->1.20, and raise night overflow wake to 4,650 when >= 2 core buy orders are open; (5) re-block em-leg-std while unowned E&M Legendary levels remain and remove em-leg-std from TL_WHITELIST.
// v14.6.3: fixes for v14.6.2 (Dec 21 2026) - (freeze) the learned-vintage and quarantine maps were re-read + JSON-parsed from localStorage once per candidate copy inside dqsPlanBatch, which paint() runs through dqsEligSummary: ~98k localStorage reads per plan on a 66k-copy collection; both maps are now held in memory and re-read only after a write; (quick-sell) the site's Sell custom confirm posts /api/cards/sell {groups:[{key,id,qty,n}], spares:[]} (plain layout) or /api/market/sale {groups, spares, uids, mode, expect} (market layout) - the sell interlock only knew uids/picks, so every verified deep quick-sell on the plain layout was BLOCKED, and market-layout sales were never counted as confirmed; both shapes are now verified against the armed batch (allowed keys, qty <= selected, no spares/uids, quick mode only, never Zorin) and the sale reply counts as confirmation; DQS returns to result page 1 before matching each card (a previous card's page walk could leave a later page showing when the next card has the same name); vintage is learned only when the same-name Vintage row was seen and no same-name non-Vintage row was seen on any visited page, and only when every result page was visited. v14.6.2 improvements kept: page walking, learned-vintage set, 6 h quarantine, richer mismatch diagnostics.
// v14.6.2: Deep Quick-Sell matching fix for the new Collection search (Dec 21 2026) - the Sell custom search is now fuzzy, paginated (Page 1 of N) and sorted Rarest first, so an exact-name row can sit on a later page; DQS now walks up to 6 result pages (human-paced) before giving up on a card; a card whose same-name row shows as Vintage on the site is learned as vintage (persisted 14 days, never planned as Standard again, does not count toward the mismatch breaker); any other unmatched card is quarantined for 6 h so the same bad rows are not retried every batch; the mismatch warning now lists the first rows the site actually showed + page count. Sale flow, Quick-sell requirement, interlocks and all bans unchanged.
// v14.6.0: high-conviction economy upgrades + passive /api/holdings collection capture + polish (Dec 20 2026) - (0) Passive /api/holdings + /api/versions + read-only IndexedDB gdg-versions decoder (exact Pt/Ft/It/Lt bitmasks, synthetic local UIDs for copies 2..n, zero direct API calls); (1) Auction colFreshEvent (60m + lastColChangeAt) fixes stale-collection stalls in aucCeil/aucSellPool between 55m UI syncs; (2) Liquidation economics: loss-aware DQS/SBO cutoffs (loss/orb < r - 0.15 / 0.12), DQS defers spares with live higher net buy-order bids to SBO, SBO sorts ascending loss_per_orb, wider configurable stealth ceilings (DQS 10x200/1200, SBO 8/60, cap-safe 3500/40%), auction lossPerOrb, persistent daily liquidation telemetry (gdao:liqday:v1); (3) Slot uptime & non-escrow sizing: qmax raised (em-leg-holo 3, em-leg-fa 3, em-leg-std 8), non-escrow ordOrderFreeBal against max(legIconReserve, ordReserveOverflow) + THETA (seed 1.35, gated by unfunded counter) while keeping strict reserve on cash spends & leg-icon protection intact; (4) Passive telemetry: ordBookIngest stores full bid ladder + quick/sales/volume/sold/est (200KB cap) and ordFillTimed logs rich fill records (fillLog) + Diag summary; (5) Fixed instant-vs-order floor inversion: aligned Exchange/Snipe/Sweeper baseline 1.45->1.35 (relax 1.40->1.30).
// v14.5.1: UI-driven Collection visit in maybeSyncCollection when collection is unread/stale so startup doesn't stall with collection not ready
// v14.5.0: holistic safety, zero-direct-API, pts/orb & stealth overhaul (Dec 20 2026) - C2: 4-listings/day auction interlock enforced before !ok reject + pending create counter; C3: Sweeper strictly capped at 1 pilot while core active, spec-only liOpen, isolated S.tboPend; C4: network-layer Zorin POST guard + expanded hpress banned-control deny-list; C5: Paid Packs hard-locked OFF in paidPacksOff(), HUD, and fetch wrapper; N8a/N8d: DQS requires Quick sell selected + safer batch caps (6/day, 120/batch); C1/N3: all direct apiGet calls disabled, passive observe() capture for market/item & prices, UI-only ordBookProbe, event-driven mktFreshCollection + local ownAdd; H1: time-to-cap preCapMinPpo ladder (1.38->0.90) + decoupled overflow budget; H5: tied top-bid +5o break, unreliable-book hold, faster near-cap ping-pong window; H6: passive not-enough-orbs telemetry counter; N1/N2: order-backed Night Rest + pre-rest fresh Orders read + mid-rest check-in for >90m windows; N5/N7: market-ladder replacement rate when paid packs OFF for dup sells (>=1.00) & auction seller (aucSafeRate/7d realRate + jittered end window); S2-S6/N4/N9: heavy-tailed logNormMs intervals, ~15% low-regen skip, maybeGoHome(), 1-3 Exchange views, step-up jitter & sub-2k rounding, 14/h visitOk ceiling, delayed cancel re-place, 30% non-min auction bids, 25-150s snipe lead, 25 bids/day soft cap; EXTRA: faster buy-order cadence for >=1,000 non-regen daily-claim windfalls.
// v14.4.4: leg-icon reopen fix (Dec 20 2026) - (1) ordMixPick: while no leg-icon order is open and a leg-icon order is wanted (legIconReserve > 0, i.e. eligible, not cooling/stalled, fundable or <= 30 min away), an eligible leg-icon order is placed FIRST again, as in <= v14.4.2; the v14.4.3 "within 0.03 pts/orb of the best" first-dibs test let em-leg-std / em-leg-fa take the turns after the 1:36 PM pre-cap step-up cancel; once leg-icon is open, best live pts/orb still ranks the other tiers; (2) fishStats: Targeted Print Sweeper pilot orders no longer count against FISH_MAX_OPEN (Sweeper keeps its own tboMaxOpen cap), so 3 non-leg-icon core tiers + 1 Sweeper can never fill the 4 core slots; leg-icon itself stays exempt from fishBlockWhy; (3) overflow / cap-pinned Exchange + auction Buy-now buys may not drop the wallet below a missing leg-icon order price + reserve (buy orders are non-escrow, but the wallet itself pays the fill). All safety bans unchanged.
// v14.4.3: buy-order book pricing + best live pts/orb + 1.30-1.60 adaptive band (Dec 20 2026) - (1) ordBookProbe no longer depends on cards listed on the Exchange: candidates come from listed items + loaded pack contents + level bases + owned copies, so thin tiers (leg-icon, em-leg-fa, em-leg-holo) are read too; (2) tier top = highest competing bid seen on >= 2 distinct item books (skip-owned tier bids repeat across the levels that bidder does not own; single-print targeted bids ignored), accumulated over the last 2 h of the same item reads (6 reads/probe, 8 while regen >= 4,100), instead of the median of <= 3 listed tops; previously seen top-bid levels are re-read first; (3) targeted single-print orders are no longer subtracted as 'mine' from every tier; pre-v14.4.3 cached tops are ignored; open-order books re-read every 15-25m while regen >= 4,100 or pressure >= 0.40; (4) live pts/orb per tier = score / live fill price (top+1 anchored); ordMixPick takes the best live pts/orb tier (leg-icon first dibs only while it is within 0.03 pts/orb of the best and >= 1.30); tiers whose live top+1 drops under their adaptive floor are skipped; (5) per-tier adaptive bands (David): leg-icon 1.40-1.60 (1.38 only via the v14.4.2 pre-cap release when regen >= 4,250), em-leg-fa / em-leg-holo / em-leg-std 1.30-1.60; ordinary outbid re-pricing may go to top+1 while top+1 stays at/above the tier floor; a dry (>= 60m unfilled) or regen >= 4,100 tier steps up +3.5% per >= 20m toward top+1 / the tier floor price ceiling; never below the tier floor, >= 20m between step-ups, cleared on fill or regen < 3,800. v14.4.1 qmax 1 kept for em-leg-fa / em-leg-holo (em-leg-std qmax 2, cap 192o) and v14.4.2 pre-cap leg-icon step-up kept; (6) FISH_MAX_OPEN 2 -> 4 so all active rarity tiers can stay open together. Same /api/market/item read only; all safety bans unchanged.
// v14.4.2: pre-cap leg-icon fill fix (Dec 20 2026 12:53 PM ET) - (1) leg-icon order-book top expires after 15m (was 45m) while regen >= 4,100, and the open-order probe may re-read leg-icon after 15m then, so outbids are caught sooner; (2) pre-cap step-up: regen >= 4,250 and a leg-icon order unfilled >= 25m (or outbid >= 5m) -> cancel-and-reprice at max(+3.5%, top+5) rounded up to 5o, hard-capped at 1.38 pts/orb, >= 15m between pre-cap reprices, pre-cap reprices not blocked by the daily cancel cap, leg-icon cooldown 0-60s after a pre-cap cancel; bump clears on a leg-icon fill or regen < 3,800. No loop at the 1.38 ceiling. Zero extra API calls; all v14.4.1 logic unchanged.
// v14.4.1: leg-icon headroom deadlock fix (Dec 20 2026 12:19 PM ET) - (1) the FIRST leg-icon buy order no longer subtracts non-escrow open buy orders (ordReserveOverflow) from the wallet: GachaGD buy orders are not escrowed, so its headroom is balance - live auction bid only; (2) Deep Quick-Sell dqsSpecHeadroom uses the same live-auction-only headroom for the first leg-icon slot; (3) all non-leg-icon ORD_SPECS capped at qmax 1 so one fishing order cannot open qty 2 and bloat the reserve. leg-icon qmax/ordLiQmax untouched. Zero extra API calls.
// v14.4.0: Aggressive Non-Overflow Pricing + Randomized Day/Night Rest (David 2026-12-20) - (1) Normal floor outside overflow raised to 1.45 pts/orb (Exchange, Buy-Now, Sniper, Sweeper), relaxing gently toward 1.40 only when regen >= 4,000 (day) or >= 3,800 (night); 1.20 strictly overflow-only; Night Learning unconditional 1.20 pin removed; (2) Targeted Print Sweeper 1.45 floor outside overflow (icon <= 2,795, std <= 172) and counts at most 1 Sweeper pilot against FISH_MAX_OPEN so core em-leg-holo / em-leg-fa always have a slot; (3) One-time v14.4.0 migration resets drifted holo/FA lines to proven 570/655 and clamps drifted Sweeper bids; unfilled core orders cancel after ~90 min when regen < 3,800; em-leg-std capped at <= 175 day & night; (4) Auction Sniper 1.45 floor outside overflow, with >= 1.55 snipes able to use surplus above the single largest open order (ordReserveOverflow); (5) Night Learning overflow floor hard-clamped >= 0.65 (OVF_HARD_MIN_PPO) unless regen >= 4,850, and Diag displays true effective hard min; (6) Night Learning telemetry records per-spec order fills and counts all stale cancels (probes, core, Sweeper); (7) Randomized ET-date-seeded Night Rest (11 PM-7 AM ET, 1-3 windows weighted to 2, 3.0-6.5h total, 60-180m each, >=45m awake gap, ends by jittered 6:35-6:55 AM ET) + Daytime Rest (2-3 windows 20-40m, 9:00 AM-8:30 PM ET, >=110m gap), both zero-loss order-backed, waking on regen cap target (4,000-4,250 / 4,400 hard stop night; 4,300 day), balance drop (fill), or live/imminent auction bid, never dumping orbs to force sleep. Zero extra API calls; all safety invariants unchanged.
// v14.3.3: Deep Quick-Sell stall/funding guard + Collection row matching + Copy Diag freshness (Dec 20 2026 00:55-00:56 ET) - (1) DQS only tops up toward a buy order that could actually be placed once the wallet reaches the target: a leg-icon target that is stalled by fill history, cooling, over the points gate, or still short of price + keep + its placement headroom AT the target (00:52:40 decline: 767o open orders) is replaced by the best eligible spec that needs funding, or DQS stays idle; it resumes automatically once leg-icon is fundable again; (2) vintage spares (level rarity changed, shown as "Vintage · Rare") are no longer planned as "Standard" and no longer count as row mismatches, and two same-name same-version rows of different levels (Firewall x3 / x10) are told apart by the thumbnail level id, then by the exact owned count, never by guessing; (3) Copy Diag stamps "Generated" time, reads the live log, and falls back to a synchronous copy when the async clipboard write is refused. Zero extra API calls; all safety invariants unchanged.
// v14.3.2: overnight buy-order fill fix (Dec 20 2026 00:29-00:34 ET: 1 x leg-icon 2,690 placed, filled ~4 min later, wallet 3,992 -> 1,330) - (1) placing a buy order no longer records a ledger 'held' credit (buy orders do not escrow out of the wallet at placement; only live auction bids do), so the later fill drop is no longer swallowed as a hold; (2) a wallet drop that matches a buy order placed since the last Orders read (within the regen allowance) is attributed to that buy-order fill, clears the matched S.ordPendCost, and marks Orders dirty so the next Orders read happens promptly; ledOrdersSeen then does not count that fill twice; (3) Deep Quick-Sell waits ('waiting on fresh orders read') while S.ordPendCost > 0 or Orders is dirty after a placement / sudden balance drop, and resumes once a fresh /api/market/mine read arrives. Zero extra API calls; all safety invariants unchanged.
// v14.3.1: zero-loss Order-Backed Daytime Rest (David 2026-12-19 22:09 ET) - Daytime Rest ON by default via one-time cfg.dayRestV1431Migrated (Controls toggle still turns it off); 2-3 jittered 20-40 min windows between 09:00 and 20:30 ET; enters a window only when NO live auction bid / held bid / imminent or watched snipe within 10 min, leg-icon + >= 1 other open buy order are already open (or >= 2 open orders covering a meaningful chunk, or all eligible slots filled when < 2 specs remain), regenBal <= 3,800 and non-regen windfall <= 600; wakes early at regenBal >= 4,300, windfall > 600, open buy orders dropping to 0, a balance drop (fill), or any live bid appearing; otherwise keeps working normally. HUD + Copy Diag show ON (zero-loss order-backed) and waiting / early-wake reasons. Zero extra API calls; all safety invariants unchanged.
// v14.3.0: Electron-microscope upgrade suite (David 2026-12-19) - (1) Instant Sell-to-Buy-Order Arbitrage (Market -> Exchange -> Sell -> 'Buy orders first', default ON, n>=2 keep-1, Zorin/fav/trophy hard-banned, regenBal<4200 cap-safe, 5/visit & 40/day caps, cooldown-first + per-item 10-18m/30-45m/2h backoff + 3-fail breaker, structured .sellopt DOM + live /api/market/item cross-check); (2) Breaks 4-way non-escrow buy-order deadlock via ordOrderFreeBal() (balance - largestSingleOtherOpen for first leg-icon slot while keeping strict ordReserveStrict() on Exchange/Auction cash spends); (3) Fixes orbPressure() cap-blindness (uses max(free, regenBal) so dynNormalFloor glides 1.40->1.20 smoothly before overflow + lets Exchange scan under >=50% pressure when leg-icon is already open); (4) Unblocks em-leg-std (Easy-Medium Legendary Standard) with 175o normal / 200o pressure-or-night price caps and leg-icon first-dibs; (5) Vintage Auction Sniping (default ON, 98.2% fresh printKeys + 1.8% collision-safe via printKey, 90-120s sniper + Zorin guards); (6) Read-only Passive Collector Trophy Alert (non-Zorin Special/Signed/Supreme HUD + Diag alert, never auto-lists); (7) Copy Diag label fix ('close window 90-120 s'). Zero extra API calls; all safety invariants unchanged.
// v14.2.2: targeted stale-cancel loop hotfix (David 2026-12-19 21:19 ET: "cycling the buy order page over and over") - (1) maybeTargetedOrders skipped S.tboNextAt / S.tboPausedUntil whenever a stale targeted order existed (only checked inside tboCanPlace), so a failed stale cancel re-ran every tick (~20 s); now both are checked before the stale pick, and every path after a targeted visit (including exceptions and "Market page did not open") leaves a >= 4 min gap; (2) tboCancelOne, ordCancelOne and the release cancel matched rows on tr.textContent, which glues table cells together ("...Legendary2,7000 of 1OpenCancel"), so the price (?!\d), "0 of 1" (^|\D) and \bOpen\b checks could never match a real row (0 rows); rows are now matched cell by cell (each td read separately): card name, exact price cell, exact "filled of qty" cell, Open / Not enough orbs status, Cancel button present; ambiguous matches refused; failures log a short safe row summary; (3) per-order cancel-failure backoff (10-18m, 30-45m, then 2 h after 3 fails) so a DOM mismatch can never spin.
// v14.2.1: 5-clean-scan bug hunt (David 2026-12-19) - fixes (1) unescaped '(?!\d)' in tboCancelOne priceRe (was matching 155 inside 1550); (2) unescaped '(^|\D)', '(?!\d)', and '\b' (compiled as ASCII backspace!) in ordCancelOne probe fallback row matcher; (3) HUD dayRest checkbox rendering checked when cfg.dayRest !== true; (4) tboStalePick & tboCancelOne falling back to plain|<key>|<mods>|<series> item parsing + tboProofMem/tboRarityOfKey when o.card is absent.
// v14.2.0: Consistency overhaul & 5-pass bug hunt (David 2026-12-19) - (1) fixes ordBookProbe S.mkt.list bug (was reading undefined e.card, returning empty!) + tie-preserving mineCnt; active open-order probing (ORD_BOOK_TTL 45m, 1 open spec/visit); strict p < top outbid detection (self-outbid immune, FIFO tie priority, 2/2h anti-ping-pong) + probe outbid + legacy >135m x.stale clamp; (2) fast outbid re-place (2-4m cooldown vs 20-45m trap, ORD_CANCEL_DAY_MAX 18, syncs ordLine to top+1); (3) gentle book-anchored fast-fill step-down (-1.5%/-0.75%, max -25o/-15o on >=2,000o, never below top+1); (4) fixes graduated Tier Learning abandonment (ordSpecGraduated keeps em-leg-holo/em-leg-fa active under legIconOnly with leg-icon first-dibs) + book-anchored tlProbePriceDay; (5) fixes Sweeper book-anchoring, live rule.maxBid (1.20/O ceiling via dynNormalFloor), Tier B cancel bug, and strict p < refTop outbid rotation; (6) Daytime Rest OFF by default (one-time migration; Nightly Rest 80-85% stays ON + wakes Orders/Exchange/Auctions) and tighter ordMixProfile jitter (0.85-1.15); (7) adds ['mythic','Any'] to MKT_VIEWS, preserves S.aucSellOnly in maybeAuction, seeds empty S.mkt.list, updates SCRIPT_VERSION fallback to 14.2.0; (8) adds Consistency telemetry line to Copy Diag. Zero extra API calls; all safety bans unchanged.
// v14.1.2: Nightly Rest wake fix (David 2026-12-19 8:29 PM) - rest now ends at a jittered 80-85% of the cap (~4,000-4,250 of 5,000, hard ceiling 88% / 4,400) instead of 90-95% / 97%, so waking leaves ~40-50 min of regen before 5,000; a rest already running or planned from an older version is migrated to the new band on its next tick; when rest ends, the Exchange / auction Buy-Now visit timers are cleared so one immediate overflow pass runs instead of waiting out the 4-12 min gap. Start-time logic, jitter and delays unchanged.
// v14.1.1: Deep Quick-Sell row-match fix (David 2026-12-19 5:05 PM) - Sell custom list rows are recognised in both layouts (market "selling" layout with "Standard · Common" in <small>, and the plain picking layout where <small> is the level code and Version/Rarity are separate columns); version label may carry "Series N" / "Vintage" / signed text; a row locked by the site (Favorite, On hold, Listed ...) shows a text label instead of the stepper and is skipped as locked; search commits with Enter and waits for results to settle; stale search text is cleared first; the batch stops early after 5 consecutive unmatched rows with nothing selected and cools down 12 min; 1-orb Common spares are deprioritised while higher-orb spares are available.
// v14.1.0: full mechanics coordination overhaul (David 2026-12-19) - unified orbPressure & dynNormalFloor (1.40 -> 1.20/O as free orbs rise toward overflow, hard floor >= 1.20/O outside overflow) wired into Exchange, Buy-Now, Sweeper, and Auction Sniper; non-blocking Legendary Icon coordination (reserve only when affordable or <= 30 min regen away, never freeze surplus orbs); Sweeper dynamic 1->2 slot scaling & learning integration; adaptive generic buy-order stale recycling (medFill x 2 clamped 75-135 min, 60-85 min under pressure, 12 cancels/day with >= 10 min spacing); full downward+upward fill learning across all active non-retired tiers including closed qty-1 fills; DQS cap-safety guard (never fires at freeBal >= 3,300 or pressure >= 0.30) + small non-regen overflow fix (<= 600 non-regen no longer disables overflow at cap); Auction Sniper return-visit priority + 5-10 s imminent sleep; Zorin uid+key defense-in-depth; unified Coordinator diag line.
// v14.0.11: Targeted Print Sweeper price learning (David 2026-12-19 12:00 PM) - persistent per-bucket learning (gdao:tbolearn:v1): a stale / unfilled Sweeper bid steps that bucket up +5% (min +5o), never above the 1.40/O maxBid; 2 misses at the 1.40/O ceiling cool that bucket for 4 h; a fast fill (<= 20 min) steps it down 3% (never under qsFloor); a slower fill holds the working price. Learned bids are not dragged down by exchange/sold estimates. Stale Sweeper timeout 6 h -> 65 min. Diag line "Sweeper Learning:".
// v14.0.10: faster leg-icon downward learning (David 2026-12-19 10:40 AM) - a fill within 15 min lowers the learned line 3% (ORD_LINE_SUPER_DN 0.97) instead of 1.5%; 15-20 min fills keep -1.5%; slow-fill bounce-back unchanged. Orders with base >= 2,000o: upward humanising jitter scaled to 0-0.5% (was 0-2%) and rounded up to 5o (was 25o), so step-downs are not erased; still never under the quick-sell floor or competing top bid + 1. base < 2,000o unchanged.
// v14.0.9: Deep Quick-Sell rate fix (David 2026-12-19 10:23 AM) - dqsRate no longer falls back to the pack rate just because leg-icon fills took 45-78 min (aucOrderRate needs 2 fills <= 30 min); when aucOrderRate is null and orders are on, Deep Quick-Sell uses the active buy-order reinvestment rate 0.85 x pts/orb of leg-icon (recent fill within 24h at <= 3 h latency, or no latency history yet with ppo >= 1.20) or the best active ranked non-retired order tier (ppo >= 1.20, unowned levels left), never below the pack rate. Badge/Diag show the active cutoff and report "No eligible spares" (badge "No spares") when nothing passes, instead of sitting on "Top-up ready". aucOrderRate / ordFillsFast / auction pricing unchanged.
// v14.0.8: em-myth-holo and em-myth-fa retired from buy orders (David 2026-12-19) - added to ORD_RETIRED_IDS: never ranked in Dynamic Buy Order Intelligence, never Primary/Secondary, never placed as generic buy orders (ordEval refuses them), never picked by ordMixPick, and never planned by the Targeted Print Sweeper (easy-medium|mythic|foil / full-art). Existing open orders of those tiers are still recognised and left alone (never auto-cancelled).
// v14.0.7: higher floors for more points per orb (David 2026-12-19) - Targeted Print Sweeper hard floor 1.25 -> 1.40/O (tier A 1.35, tier B 1.25 -> 1.40); normal Exchange & Auction Buy-Now floor 1.30 -> 1.40/O; Auction Sniper floor 1.35 -> 1.40/O (HUD / Diag labels updated). Cap protection unchanged: overflow floor 0.70 (hard min 0.65), cap-pinned 0.50-0.58 (0.40 Night Learning emergency), Night Learning night adjustments intact. Sweeper no longer overbids to rule.target when a lower observed topBid is known: price starts at max(qsFloor, topBid + 1) (still capped by maxBid, still lowered by refAnchor / sold discounts); unknown topBid falls back to rule.target as before.
// v14.0.6 (sniper close window): new auction bids only when the auction is about to close - <= 90-120 s left (jittered per visit), never with ~12 min left; eligible auctions with more time left (up to 60 min) are watched and a return visit is scheduled to land inside the close window (start ~45-75 s before it, timer may be as short as 20 s, hourly visit limit bypassed for that return); return visits deferred by away break / hourly limit / leg-icon pause retry in 20-30 s while the close window is open; Buy-Now unchanged (immediate).
// v14.0.6: time-of-day overflow thresholds (America/New_York, David 2026-12-19) - daytime 07:00-21:59 ET overflow turns on at regen >= 4,700 and snaps back at <= 4,500; nighttime 22:00-06:59 ET baseline on >= 4,200 / snapback <= 4,000. Night Learning still adapts downward at night but never above the 4,200/4,000 night baseline: L0/observe 4,200/4,000, L1 4,150/3,950, L2 4,050/3,850, L3 4,000/3,800; Night Learning floors, stale window and night bid adjustments unchanged. Non-pinned overflow per-buy budget = regen - current snapback. Copy Diag shows the active time-of-day wake/snapback. v14.0.5 cap-pinned rule and all safety bans unchanged.
// v14.0.5: cap-pinned overflow rule - while regen is pinned at >= 4,950 of 5,000 and the wallet is pure regen (no non-regen orbs), outside Nightly Rest: the overflow per-buy budget regen - sleep (~1,000-1,500o) is lifted to regen - largest single open buy order (ordReserveOverflow), so bigger deals (e.g. a 3,061o 1.33/O icon) can be bought instead of sitting at 5,000; the cap-pinned overflow floor is lowered to <= 0.58/O (never below 0.50/O, or 0.40/O under Night Learning L2/L3 cap emergency at night); relaxed buys already keep only the largest single open order. Not cap-pinned = v14.0.4 behaviour unchanged. Copy Diag overflow line shows cap-pinned state. Paid Packs stay OFF.
// v14.0.4: night-time learning (ET 22:00-06:59, gdao:nightlearn:v1) - tonight 2026-12-18 is observe-only (passive records of night probe fills/waits, stale cancels, regen peaks, cap hits, est. capped orbs, night market supply; zero behavioural change); from later nights, only if learned nights show cap pressure or slow fills, night hours only: overflow wake 4,500 -> down to 4,000 (snapback 4,000 -> 3,500), overflow floor down toward 0.50 (0.40 only at regen >= 4,850 after cap pressure), probe stale window 45-55 -> 65-80 min, probe bid +3% (never below 1.15/O), Exchange/Buy-Now normal night floor down to 1.20/O under cap pressure; night probe fills/cancels on later nights no longer move shared Tier Learning prices; Copy Diag + HUD "Night Learning" line. Daytime unchanged.
// v14.0.3: overnight audit — stale Tier Learning probes are cancelled on their 45-55 min timer even when Legendary Icon only is ON (probe recognised by tracked id OR adopted by tier + exact probe price); probe stale cancel no longer needs spec.skipOwned === true, uses the site createdAt when it is earlier, still runs on Orders visits while saving for an Exchange listing or when the wallet is low; a stale probe whose row is hard to tell apart is retried with a looser row match; probe step-up after a stale cancel +6% -> +3%; a tier whose median fill wait is > 75 min re-bids at its fastest proven fill price (em-leg-holo 570 -> 590); Targeted Print Sweeper pilot count only counts Sweeper-placed single-card orders (untracked plain orders shown separately), dedup by id, union of current + last good Orders reads; expanded Auction Sniper now scans/bids during "waiting for buy orders" visits (auction Buy-now stays paused there; after a confirmed cancel the cancel count, cooldown and id removal are saved immediately (the save had been swallowed by a comment).
// v14.0.2: Targeted Print Sweeper fixes — "By card" form reader now finds the "How many" stepper input through its <label for> (the site renders it as a sibling label, not a wrapping one) and detects the "Buy order" radio by its <b> text; hard per-order TBO_MIN_PPO = 1.25 pts/orb filter in planning, mix pick, pre-placement and form check (a filter, not a shutdown); retired em-leg-golden / epic-icon never shown as Primary
// v14.0.0: Exchange & Auction Buy-Now 1.30/O normal floor + 0.70/O cap-scare overflow floor + Targeted Print Sweeper (TBO v2) side-task pilot + Tier Learning dead-end retirement — raises normal-mode Exchange & Auction Buy-Now floor to 1.30 pts/orb (protecting normal & non-regen auction-payout orbs for 1.30+ buy orders and 1.35+ snipes); in cap-scare / regen overflow (regen >= 4,500 until <= 4,000, pure regen budget only), drops Exchange & Auction Buy-Now floor to 0.70 pts/orb (dynamic self-adapting down to 0.50 hard min if stuck at cap, snapping right back to 1.30/O once regen <= 4,000); retires dead-end Tier Learning tiers em-leg-golden (0 supply) and epic-icon (0.82/O ceiling), preserving learned probe data for em-leg-holo & em-leg-fa and removing hi-leg-std/retired noise from Diag & Overview; keeps generic leg-icon + active Tier Learning probes as the main core with strict slot/orb priority; runs Targeted Print Sweeper strictly as a capped side task (TBO_SIDE_MAX_OPEN=1 while core active, surplus-only, exact printKey key:rarity:mods:signedRun dedup, already-owned levels only, Priority A >=1.35/O -> Priority B >=1.25/O) with zero-extra-API-call fill proof telemetry in HUD & Copy Diag.
// v13.5.1: big-wallet buy-order deployment - Tier Learning concurrent probe cap 1/2/3/4 by surplus after leg-icon (<4k / >=4k / >=8k / >=12k, was 1/2/3 at <6k / >=6k / >=12k) so all 4 backup tiers can probe beside leg-icon; leg-icon may hold up to 2 open orders when free orbs + open leg-icon commitment >= 7,000 and up to 3 when >= 12,000 (qty stays <= 2 per leg-icon order, so up to 6 cards / ~15-16k orbs, leaving surplus for backup probes; always capped by unowned leg-icon levels minus copies already on order), leg-icon keeps first dibs while it still has a free slot; cancelling one of several identical open leg-icon orders is allowed only when every look-alike is an equally stale candidate (cancel interlock accepts only those verified ids); after a successful placement with >= 6,000 free orbs and another eligible leg-icon order / probe still waiting, the next Orders visit comes in 2-4 min instead of 10-20 min (visitOk hourly limit and in-visit human delays unchanged).
// v13.5.0: cross-feature integration audit & polish — fixes Collection score NaN bug (uses ptsNow() instead of pack ID S.ptsCurrent), clears stale Collection filters in Deep Spare Quick-Sell before searching + early-aborts stuck No cards match loops, fixes aucBuyBackoff watch-and-wake to Math.min(wait, watch) (keeps intermediate Buy-now/shorter-window scans while landing inside 3–6 min snipe windows), fixes aucListedToday(now) ET day-key & cancelled/24h-yesterday overcounting, and polishes HUD KPI overflow + Auction Sniper live status row.
// v13.3.5: auction sniper upgrades - watch-and-wake scheduling: a qualifying plain snipe (>= 1.35 pts/orb at the snipe floor, affordable with surplus above the strict open-order reserve) ending within the next 60 min schedules the next auction check inside its final 3-6 min (aucSnipeWatch returns the exact wake delay; aucBuyBackoff honours it on every empty scan, min gap 90 s); post-bid sleep 30-70 -> 8-15 min; bid window lower bound 90 s -> 30 s left (candidates, scan notes, pre-bid check, re-bid stop); snipe floor 1.30 -> 1.35; during buyWaitForCap, snipes allowed with real surplus above ordReserveStrict + reserve, from non-regen payouts (ending < 2 h) or regen orbs (>= 1.35, ending within 12 min); aucOrderKeep no longer holds orbs for hypothetical unopened non-Legendary-Icon orders while the expanded sniper is ON (only an eligible unopened leg-icon that beats the snipe's pts/orb); single-bid ceiling scales above 4,850 up to min(12,000, non-regen balance) when auction payouts allow; Copy Diag sniper line. Zero extra API calls.
// v13.3.4: Tier Learning probes limited to the 4 backup tiers em-leg-golden, em-leg-holo, em-leg-fa, epic-icon (hi-leg-std, standard/any-set tiers and all Mythics excluded); unfilled probe cancel timer 45-55 min (was 45-70); Tier Learning fixes - hardened buy-order spec matching (set / combo / rarity shapes, string or top-level spec) + max 1 open order per spec (checks S.mine, S.mineGood, tracked probes and pending probes, also right before placing); Overview Buy Orders tile shows the actually open order specs (e.g. "hi-leg-std x2") and the intelligence list marks every open spec OPEN; probes ranked by highest pts/orb then EV (round-robin among near-equal top tiers) instead of cheapest first; passive Exchange reference per tier from the existing /api/market list reads (sold = last sale prices preferred, from = current asks as fallback; 24 h window, gdao:tl-ask:v1) anchors the probe start price to a middle ground between max(quick-sell floor, top bid + 1) and that reference, capped at 90% of the reference and clamped to [quick-sell floor, 1.20 pts/orb ceiling]; no-data tiers keep the 1.50 pts/orb start; Copy Diag shows the reference. Zero extra API calls.
// v13.3.3: ET time-of-day clearing & fill-velocity tracking for the dynamic overflow-regen floor - gdao:ovf-depth:v1 gains a per-America/New_York-hour "hours" object (last 7 days, up to 40 best-seen pts/orb samples + 20 fill records {t, ppo, waitMs} per hour), fed by the same passive Exchange / auction list observations and overflow-buy records as v13.3.2 (zero extra API calls); ovfDynamicFloor uses the recent 60-minute learned line when >= 6 recent scans exist, falls back to the current ET hour's learned line (ovfHourLine) when recent scans are scarce, and blends 0.65 recent + 0.35 hour when both have >= 6 samples, still clamped to [stage min, stage base] and >= 0.50; Copy Diag "Overflow Hours:" line; v13.3.2 stored depth data loads unchanged; all Mythic tiers (sp.rarity === 'mythic') excluded from Tier Learning Mode probes so calibration focuses on the non-Mythic Legendary & Epic Icon tiers
// v13.3.2: dynamic self-adapting overflow-regen floor - overflow-regen mode starts at 4,500 regen orbs (was 4,600) and ends at <= 4,000 (was 4,100); the relaxed pts/orb floor steps down with regen urgency and stuck time (0.80 -> 0.72 -> 0.62 -> 0.50, hard floor 0.50) and is pulled toward the passively learned market-depth line (gdao:ovf-depth:v1, recorded from Exchange / auction list responses the script already receives, zero extra API calls), never below the stage minimum; non-regen orbs are still never spent on overflow deals and ordReserveOverflow / ordReserveStrict are unchanged; daytime rest cap-wake aligned to 4,500 / 4,000; Copy Diag "Overflow Floor:" line
// v13.3.1: hard 4-auction-listings-per-ET-day cap (counted as max of the saved counter, script listing records and your auctions created today in the passive Orders read; re-checked right before arming and in the fetch interlock; counted in the reply observer, manual listings included) + HUD "X/4 open" fix (aucMyOpenCount was never defined) + live open auctions with current bid in the Auction Seller card
// v13.3.0: Tier Learning Mode (calibration) alongside Legendary Icon only — separate "Learn other tiers (calibration)" toggle (default ON) runs qty=1 calibration probe orders on non-leg-icon tiers (scaling 1→2→3 concurrent probes on surplus after leg-icon reservation: <6k=1, >=6k=2, >=12k=3) while always reserving leg-icon first and keeping strict full-sum reserve (ordReserveStrict). Probes start near 1.50 pts/orb (above quick-sell floor and live top bid, capped at 1.20 pts/orb ceiling), step up +6% on 45-70m unfilled cancel (24h floor-miss cooldown after 2 misses at 1.20), step down -3% on fast fills <=25m, hold on steady fills 25-75m, and graduate to consistent (>=3 fills, median <=60m, median >=1.35 pts/orb) into ordSeen().line. Never auto-cancels non-probe user orders. Copy Diag shows Tier Learning status.
// v13.2.3: Legendary Icon first dibs + fishing-order caps (Legendary Icon only OFF): while leg-icon is eligible (unowned levels left, fill line within the points gate, not cooling / stalled by fill history) and no leg-icon order is open, new non-leg-icon ("fishing") generic + targeted orders must leave the leg-icon fill price + reserve free, and ordMixPick places leg-icon first; open fishing orders (generic + targeted combined) capped at 2, and their committed orbs capped at min(2,500, 45% of the orb cap); existing open orders are never auto-cancelled for this. v13.2.2 overflow-regen (0.70 floor, largest-single-order reserve) and the strict full-sum reserve unchanged
// v13.2.2: overflow-regen floor 0.80 -> 0.70 pts/orb; verified overflow-regen Exchange / Auction Buy-now buys reserve only the LARGEST single open buy order (+ orders placed since the last Orders read, + live bid escrow) instead of the full sum, and are not held back by mktOrderReserve / ordBestSpec; every other spend path keeps the strict full-sum reserve
// v13.2.1: "Legendary Icon only" toggle (default ON) - new generic + targeted buy orders restricted to Legendary Icon; existing non-Legendary-Icon open orders are never auto-cancelled while ON. Strict open buy-order Orb reserve on every spend path (Exchange, auction bid/Buy-now, cap sweep, packs, new buy orders): balance - cost must stay >= orbs owed by ALL open buy orders; unknown order list = no spending. Overflow-regen relaxation: while regen orbs are near the 5,000 cap (regen >= 4,600, hysteresis until <= 4,100) Exchange / auction Buy-now may step down to a 0.80 pts/orb floor, only for purchases paid entirely from overflow regen orbs (<= regen - 4,100), still keeping the open buy-order reserve; auction bids and normal gates unchanged
// v13.2.0: Set-filtered Easy & Medium / Hard & Insane generic buy-order cascade (with level-preservation guard for em-leg-std), EV-weighted randomized tier mixing, Targeted Single-Card Buy-Order Rotator (qty=1, 0-dup, max 3 open, 15/day, 4-12m spacing, fail-closed DOM), Expanded >=1.30 unowned auction sniper (10 wins / 35k orbs daily cap), Daytime simulated rest windows (2-3/day, 1.5-3h, auction-seller + 4600 regen-cap safety wake), tightened dqs stealth caps (15 batches / 2,000 cards / day, 10-25m cooldown, 350/batch) + seamless post-leg-icon handoff
// v13.1.1: quick-sell audit log — every confirmed quick-sell (deep-spare Sell custom groups + single-card Recent-pulls quick-sells) is recorded persistently (gdao:qs-log:v1, last 500) and listed in Copy Status under "Quick-Sells (N)", plus one Activity Log line per sold card group
// v13.1.0: on-demand deep-spare quick-seller (Collection -> Sell custom) — idle while a leg-icon buy order is open, tops up to next leg-icon threshold using lowest-marginal-cost spares (base/sqrt(n) < 0.80 * R), fail-closed protections, per-row Sell now + 1s confirm lock, session-based pacing (48/day)
// v13.0.3: Firefox auto-reload - gd-loader-updated with an unreadable detail (Firefox hides event.detail) now does a guarded one-shot reload, since the loader only fires it after caching a different version; Copy Status "Today: net" uses the same figure as the HUD card
// v13.0.2: buy orders only hold cheaper specs back for an OPEN leg-icon order (v13.0.0/13.0.1 also held them back while an open leg-std was the dynamic #1, e.g. when leg-icon was over the points gate, starving epic-icon/myth-std and overflowing the regen cap); Auction Seller card shows the card name and never +NaN
// v13.0.1: lag-free HUD buttons - aucSkipToday no longer formats the ET date once per owned card (5 s paint with 66k cards), owned-key set cached for ordSpecLeft/ordLegIconLeft, no backdrop-filter blur, clicks update the panel instantly and repaint right after (never rebuild buttons)
// v13.0.0: self-adapting buy-order intelligence (dynamic multi-spec ranking + stall fallback), Malevolence-style efficiency-weighted auction seller + uncapped realRate + smart quote priority, throttled paint + live activity log, full 3-tab dark UI rework
// v12.6.10: auction listings are spaced sporadically (30% 15-45 min, 45% 60-140 min, 25% 150-240 min, mean ~1.7 h) instead of a steady 3-4 h
// v12.6.9: minimized pill keeps the + button visible and clickable (text shrinks, position clamped into the viewport, click anywhere on the pill expands); update checks also run from the 1 s paint timer and unreadable loader results fall back to a direct GitHub read
// v12.6.8: when the open leg-icon buy order stalls (unfilled >= 60 min, or recent leg-icon fills were slow), allow 1 leg-std buy order alongside it from the surplus above all open orders + reserve
// v12.6.7: auction + Exchange buying wait for buy orders unless regen orbs are minutes from the 5,000 cap; auction/Exchange buys need >= 0.70 pts/orb even in the cap sweep / near the cap
// v12.6.6: cap / dump-mode checks use regen orbs only; away breaks, sells and auction bids no longer treat sale/claim orbs as near the cap; panel shows regen vs sale/claim orbs
// v12.6.5: GitHub update checks about every 5 min (was 20), reload retry after 5 min (was 30)
// v12.6.4: idle Orders skip no longer treats an Orders read older than 10 min as 'cannot place' (placement staleness rules unchanged)
// @description  v11.2 (David Dec 16 2026: the nightly rest never wastes orbs - it ends at a jittered 90-95% of the cap (plus a small random delay, never past ~97%), the cap guard resumes as normal; skipped when the wallet is already near the cap). v11.1 (David Dec 15 2026: no daily limits on Exchange buys, buy orders or auctions - it buys whenever a market buy is worth more points per orb than packs; per-purchase safety lines, reserve, cap guard and rest unchanged; ledger: an unexplained orb drop that matches a buy-order price and a new matching card counts as "buy orders filled"). v11.0 (David Dec 15 2026: stuck "Update available" fixed (an unreadable Firefox update event no longer sets a .9999 guard; a reload happens only after a follow-up check finds a newer version); "Points today" rebases when the scoring formula changes (never shows a formula change as a gain or loss); panel section "Today: where points & orbs come from" = points / orbs / pts-per-orb per source (pack types, free packs, Exchange, auction wins, Buy-now, buy orders, sales, other/manual) + an orb ledger (spent, held in orders/bids, received, income, unexplained drops) with one "orbs: -N for <reason>" console line per spend; no pack-pick log before the first full collection read). v10.6.1 (Exchange save fix, David Dec 15 2026: a save-for listing that is repriced is re-evaluated at the new price and kept when it still clears max(0.55, 1.15 x best pack) pts/orb (8% hysteresis once armed); a failed page read gets one retry before the save is dropped; every drop logs "save dropped: <reason>" and shows on the panel; no paid open before the first full collection read). v10.6 (auctions + gain-only selling, David Dec 15 2026: max leaderboard points. Auction ceiling bidder: plain cards only (no signed/special/vintage/golden), auctions ending within 12 min, bids exactly the site's minimum next bid when it is ≤ ceiling = marginal pts ÷ max(0.75, 1.7 × best pack pts/orb), capped at 4,850 and wallet − pack reserve − held buy orders; re-bids 15–70 s after being outbid while still ≤ ceiling, ≤6 bids per auction, one auction at a time with paid opens paused while the bid is live, ≤4 wins / 25 bids / 18,000 orbs a day, late-bid +2 min extensions followed; whichever of a bid and an Exchange save is better pts/orb wins. Auction 'Buy now' prices are an extra source for the Exchange buyer and the save-for-target buyer (same rule). Gain-only seller: 1000-run signed copies and spare plain mythic copies auctioned through 'List a card' (6 h, minimum = the smallest start whose net after the 1% listing fee and 5% sale fee × best pack pts/orb beats the board loss by max(15%, 150 pts), never lowered, ≤3 open / 4 new a day, relisted once), quick-sell of sole Hard/Insane/Extreme holo/full-art rares and epics through the duplicate seller when the orbs buy ≥ max(15%, 15 pts) more than the card is worth; never cards over 2,000 pts, favourites, Not-for-trade, on-hold or fresh copies; the site's fee quote must match within 2%; open listings' proceeds lower the cap-guard line. Fixes: duplicate seller works with the site's new card window (Quick sell button, 'N left' confirm note); signed copies in runs over 25 count less (no 1× floor: of 50 ×0.71, of 100 ×0.5, of 1000 ×0.16); a full collection read that shrinks the model by more than half with no sale/trade/buy in the last 10 min is ignored (accepted after 3 matching reads)) · v10.5.1 (fix: only the site's full collection read — GET /api/collection?format=split — replaces your owned cards; the site's partial reads of the same endpoint (?recent=1 for Recent pulls, ?keys= / ?key= / ?player= for a few cards) used to be taken for your whole collection, which made "New cards" count owned cards as new and fed the points EV, pack pick, Points today and Exchange values a collection of ~40 cards until the next full read) · v10.5 (Exchange save-for-target: when a listing beats packs by the rule max(0.55, 1.15 × best pack pts/orb) but costs more than the wallet holds, paid opens pause and orbs are saved for it (price + keep ≤ 4,850), the listing is re-read through the Market UI and bought only if unchanged; aborts back to packs if the listing is gone/repriced, the balance would reach 4,900, saving runs over 5 h of awake time (rest hours not counted); a save carries over the nightly rest (no visits or buys during it, orbs build up to the cap) and on waking the listing is re-read first and bought if still there at ≤ the armed price, else the save is cleared; ≤30 buys / 30,000 orbs a day, one 3,000+ buy per 2 h; epic icon buy order ≤480 ×6, legendary icon order ≤3,000 ×2, orders cancelled through the UI only when needed to fund a save; panel warns what the site's 'Trade in duplicates' would lose, never pressed) · v10.4 (nightly rest: one long quiet block at night, start jittered 23:00–03:00 local, about 8 h, sized so refill sits unused at the 5,000 cap for ~4 h and cuts about 10% of a day's orbs, about 10.2% fewer in the 120-day simulation (Advanced: Off / 10 / 15 / 20%, default 10%); daily orbs and free packs still claimed before or after it; the orb-cap guard is paused only inside the window; survives reloads; ends by the clock and always resumes) · v10.3 (rarity buy orders through the site's own Market → Exchange → Buy → By rarity form with "Skip levels I have" ticked, so every fill is a level you don't own and adds its full score: legendary icon ≤2,350, legendary ≤320, mythic ≤1,365, legendary holo ≤1,300 orbs each, each capped at score ÷ max(0.6, 1.3 × best pack pts/orb); one open order per spec, ≤9,000 orbs held in orders, ≤6 orders/16,000 orbs a day, pack reserve kept, form + site quote + confirm box re-checked and a request interlock that only lets the exact armed order through). v10.2 (Exchange buys valued by the listing's actual version and your owned copies of that exact print; buys only when marginal pts/orb ≥ max(0.6, 1.3 × best base pack pts/orb), re-checked from a fresh collection read before each click and on the confirm box, which must show the evaluated price; per-card cap 6,000 and daily cap 14,000 orbs; looks through the site's Icon/Legendary filters; panel lists top Exchange targets and today's spend vs cap; selling always uses the +EV check, even with the 'all' policy, and never sells when the collection or best rate is unknown) · v10.1 (fix: ready signed cards no longer inflate the pack pick. In points mode the pick is pure marginal pts/orb for every pack (Easy & Medium … Extreme, List, Challenge), recomputed from your owned copies after every open, so it moves up to pricier packs on its own as duplicates drag cheap packs down. Ready signed cards are display-only (premium 0) because whether a pull of a ready card comes out signed is decided on the server and is unverified; Advanced option 'Signed value' = Off (default) / Cautious (5% × availability of the extra signed points) / Full (old best case). Selling, trade-in and Exchange thresholds always use the base pts/orb. Saving for a pricier pack gives up after 6 h and never delays a cap-guard spend) · v10.0 (fixes the stuck 'Starting…', away breaks that always resume and never waste orbs, pointer-movement clicks, duplicate selling ON by default, EV-checked Exchange buys ON by default with an orb reserve and daily caps) · v9.5.1 (fix: stuck on 'Starting…' — pack-odds reading now runs in the background with timeouts, live 'waiting on' status + Retry) · v9.5 (Dec 11 2026 market/trade-in update: Rules/TOS gate pause, live pack-odds rescale for lucky hour / Extreme mythic change, read-only trade-in + Exchange price check, orb-cap guard at 70–80% of the 5,000 cap): opens the pack with the highest real leaderboard points per orb for YOUR collection (score.ts 1/√n per copy group, including ready signed cards at their marginal value). No signed-card or i n j u r y priority unless you turn it on under Advanced. New/rare-card mix is also an advanced override, off by default. New panel. Duplicate selling and Exchange buys can each be switched off in the panel.
// @match        https://gachagd.com/*
// @grant        none
// @run-at       document-start
// @updateURL    https://raw.githubusercontent.com/8htysix/k7q2-notes/main/main.user.js
// @downloadURL  https://raw.githubusercontent.com/8htysix/k7q2-notes/main/main.user.js
// ==/UserScript==

/* v11.6 (David Dec 16 2026, verified-review fixes) - on top of v11.5:
   - buy orders: the 60%-of-cap hold limit is gone (v11.1 removed held-orb caps on purpose); limits are the points gate, the 150 + next-pack reserve and 6,000 per card; the price is never below the gate except to fit wallet - reserve
   - seller: duplicates use the v11.2 rule again (orbs x best pack pts/orb x 0.92 > marginal points lost, no 15-pt minimum); Not-for-trade / >2,000 pts / favourites / legendary+ stay blocked; the untradeable / on-hold blocks are removed
   - watchdog: generation token - every click, mouse move, typed key and request checks that its pass is still the current one, so a stuck pass that wakes up can never act next to the new loop
   - batching: capped by TIME (about 30 min of income at any pack price) and skipped for one cycle right after an away break
   - claim: after the 20-min hold it keeps holding while the wallet is being spent down (max 3 h) and claims the moment it fits; any claim over 4,850 is logged
   - collection race: a pull is dropped from the log when the copy is sold / traded / listed by any route (own sells, manual sells, auctions, trades) or a full read no longer lists it
   - save-for-target: an armed Exchange save is re-checked first on any balance or collection change (before sells, Exchange visits and pack picks); a save that vanishes without a reason is restored and logged; a stored save that cannot be loaded after a reload is logged with its reason
   v11.5 (David Dec 16 2026, second full pass) - change list (details in the chat changelog):
   11.3  session "Points +N" = real marginal score change per open (was the face value of every pulled card).
   11.4  daily Claim: random 20 s - 3 min wait and held (max 20 min) while claim + balance would pass the cap; paid opens in sessions (batchGate);
         legendary duplicates protected from quick-sell; Exchange floor 0.55 -> 0.45 pts/orb (still max(0.45, 1.15 x best pack)).
   11.5  watchdog (hung step / leaked in-flight flag / stray dialog / stuck off-Home / stuck reads, logs why and recovers; logs browser timer throttling);
         collection-read race fixed (pulls that landed after a read started are re-added); buy orders priced by the Exchange points gate
         (max price = floor(marginal / max(0.45, 1.15 x best pack)), sized to the reserve and to a 60%-of-cap hold limit);
         one shared gain-only test for quick-sells (net x best - loss >= max(15% x loss, 15 pts)); never auto-sell >2,000 pts / Not-for-trade / held dupes;
         the card-viewer and Sell clicks now use the pointer-driven hpress like every other click; HUD texts show the real gate. */

/* gachagd.com was rebuilt on Nov 25 2026 (React + hashed CSS-module class names, no element ids).
   v4 looked for #turnstile / #pack-open / #opening / .tear-pack, which no longer exist, so it went idle.

   This version finds things by stable meaning, not by ids or hashed class names:
   - Pack picker:  button[aria-label="<pack name>"] inside the carousel ([data-tour="packs"]);
                   the selected pack's name is the <h2> in the pack-info panel.
   - Open:         the button whose text starts with "Open ·" next to that panel
                   → POST /api/packs/<id>/open?price=<price> (unchanged endpoint)
   - Reveal:       [role=dialog][aria-modal] named after the pack → its "Skip" button → "Done".
                   It never clicks "Open again" or "Sell all".
   - Daily orbs:   header button whose text starts with "Claim ·"
   - Orbs:         [data-wallet] in the header
   - Errors:       the site's toast ([role=alert]) e.g. "Couldn't open pack · Error 503"
   It never sends requests of its own; it only clicks and reads the site's own responses.

   v6.0 (Nov 28 2026 build) adds OPTIONAL duplicate selling ("Sell duplicates" in the HUD, OFF by default):
   - Only copies from this session's opens are ever queued (plus, if you tick it, the dupes still listed under "Recent pulls").
     A queued copy is a card the site itself did NOT flag as new in that open (not in `newUids`), i.e. another copy of a version you already own.
   - Each sale is done like a person would: click the card under "Recent pulls" → the card viewer → "Sell · N" → the site's own confirm box.
     Checks before the confirm is accepted: the serial shown on the card matches the copy's uid, the price on the button equals the price computed from
     /api/status, the score shown by the site (…pts) matches copyScore, "★ Favorite" is not pressed, and the confirm box says "<n> left after" with n ≥ 1.
     Anything else → Cancel. A final interlock on window.fetch refuses any sell request that is not exactly that one uid.
   - Never touched: signed, artist, valueless, unsellable, misprint/vintage, golden/special/icon, favourited, Mythic/Supreme (unless you untick that box).
   - It never clicks the site's "Sell all", binder "Sell duplicates", or the new "Sell custom" picker — those can sell the last copy of a version or skip the +EV check. Sales stay one card at a time in the card viewer, with price, score, serial and "N left after" checks. The fetch interlock still blocks any sell that is not that one uid.
   v7.0 (Nov 29 2026 balance update): official score groups copies by print (key+rarity+mods+signed-run) and weights the n-th copy by 1/√n (10 copies ≈ 5.021×, not 10×). Signed 1/1 is up to 5×. +EV now compares orbs to that marginal, not the full card score. Live sell table: Rare/Epic stayed 15/50, Legendary 250, Mythic 1,250, Holo/FA/Icon ×5/×6/×9, Easy/Medium sell ×0.3, Hard/Insane still ×0.6 (the posted ×0.5 was not applied). Uncommon sell is 4. Sims: keep-all still wins, so Sell stays OFF.

   v8.0 adds live pack picking for the December signed rotation. It intercepts the site's /api/signed, /api/packs and /api/packs/:id/cards GETs, polls /api/signed about every 60s (so a ready bump is noticed quickly), and refreshes pack-card chances at most every 8 minutes. Pack score = pts/orb + 5 × signed EV/orb, valuing a signed first copy with the official leaderboard score. Default stock rule is ready>0 (left>0 is a toggle; ready=0 is inferred to block drops). Balanced keeps packs within ~35% of Easy & Medium's pts/orb, which in practice is Hard & Insane when commatose is in stock. The signed roll itself is server-side and not in the public client; EV assumes a hit of that card can come out signed, so it is an upper bound. Signed pulls are highlighted, never sold, and optionally favourited via the site's own button.

   v8.4 shows the running version in the HUD title. With Auto-reload on update on (default), it polls the GitHub raw @updateURL about every 20 minutes (plus once ~1 minute after load) and reloads this tab after the current pack when a newer version is up, so Tampermonkey can load it while you are away. The only new network call is that GitHub GET; it never talks to gachagd for the check. A localStorage guard caps retries at 12 per target version, at least 30 minutes apart, so a tab that reloads before Tampermonkey has the new file does not loop. When a loader is present, a reload is only triggered after the loader has stored the new source in its cache.

   v8.6 (Human pacing, default ON): /api/signed is polled every 120–180s instead of ~60s, tightening to 20–40s from 23:59:30–00:05 UTC and once 5–15s after a signed `from` time passes, so daily drops are not missed. Pack-card chances refresh every 10–15 min (was 8). Between opens, a log-normal 1.5–4s pause, plus a 20–90s break every 25–60 opens, skipped or cut to 1–3s when the current pick holds a ready>0 signed card. The toggle restores the old timings when off. Polling continues while the tab is hidden (unattended use). A tiny companion loader (GD Gacha - Loader) can inject this file from GitHub on each page load so updates no longer wait for Tampermonkey; the HUD badge reads LIVE UPDATE in that case, or standalone otherwise. window.__gdOpenerRunning prevents a double start if both are installed. Default mode is Auto: Easy & Medium for max points when no pullable signed card is ready; the moment one is (ready>0 and in a pack), chase its best pack by signed EV/orb with no points-loss cap, saving orbs if needed, then return to Easy & Medium. A signed pack that cannot be afforded even after the max wait (default 6h of orb regen) is skipped and noted in the HUD. v8.6.1: no behavior change (live-update test build). v8.6.2: Firefox fix. Tampermonkey's sandbox and the page are separate compartments in Firefox, so event.detail objects from the loader throw 'Permission denied' when read by page code; the 8.6/8.6.1 update listener and loader hook silently died and the tab never reloaded. Details are now read defensively (string or object, inside try), the update listener is bound at script start so an early loader event is not missed, the loader refresh is requested directly with a 30s timeout, and an unreadable 'updated' event still triggers an idle reload. v8.6.3/8.6.4: no behavior change (Firefox auto-reload tests).
   v8.7: configurable chase-card list (default i n j u r y). A listed chase card with ready>0 that appears in a pack is always first: the pack with the best signed EV/orb for that card, and among packs within ~10% of those best odds, the one with the highest points per orb. Saving for a chase card ignores the max-wait / unreachable skip (it keeps saving). When no chase card is pullable, Auto is unchanged — other ready signed cards (same 10% points near-tie), else Easy & Medium. Orphan chase cards (not in any pack) do not change the pick. Free and daily packs still run while saving.
   v8.8: match the Dec 1 2026 scoring deploy. signedRunFactor cap is 1.5 (was 5), so signed scores for runs of 1–11 copies drop; of=12+ is unchanged. Chase priority and pack UI hooks are unchanged. Site isVintage now excludes signed cards; the opener already never sells signed copies.
   v8.9: points side = expected MARGINAL points per orb for your own collection (site score.ts). Every print — card × rarity × version combo
   (standard/foil/full-art/icon and their combos, special) × signed run × misprint — is its own copy group; a new copy adds printTotal(after) − printTotal(before)
   (copies sorted high→low, weighted 1/√(i+1)). Pack odds come from the site's own /api/packs/:id/cards lists (cached in localStorage, re-read about daily),
   version odds from /api/status (modifiers + shownOdds; icon only on Extreme demons, per rules.ts). Your copies come from the page's own /api/collection
   load (or one quiet fetch if the page didn't load it), and every pull updates the counts, so the table is recomputed after each pack. The points pack only
   changes when another pack beats the current one by more than SWITCH_MARGIN (5%). If every pack is below EV_FLOOR pts/orb, paid opens pause with a HUD alert
   (free/daily packs keep going; ignored while the wallet is full, so regen is never wasted). Missing pack odds → estimate from your own pull history
   (localStorage), then the old static first-copy table; estimates are marked ~ in the HUD and console. Default is points only: ready signed cards are folded into points/orb at their marginal value (no chase priority unless you turn it on). Chase list > other ready
   signed cards > points; marginal points replace the static pts/orb everywhere (chase 10% band, Auto λ score, Balanced floor, fallbacks).
   v9.2: your collection is re-read from /api/collection every hour (was 6h), plus the existing 30-min refresh before paid opens. No other change.
   v9.3: the panel's "This session" section lists how many times each pack was opened this tab session (free + paid, successful opens only, kept in sessionStorage), with the total and orbs spent. Logic polish after re-reading the live site data: one packLive() rule (not retired, past `from`, before `until`) now also gates the chase / signed pack lookups and the pack crawl, so a pack that has passed its until time but is not flagged retired yet is never counted as holding a card; a free pack the site is not offering (already claimed or on cooldown) is skipped for a few minutes after two skips instead of paging the carousel to it every cycle. Pack ranking is unchanged.
   v9.4: site redeploy Dec 9 2026. On the multi-card reveal (bulk / multi-pack opens, and the box summary) the action button now says "Flip all" until the cards are flipped and only
   then "Done", and the site ignores a click on it for 600 ms after the reveal appears and after "Flip all" is clicked. The reveal step now clicks "Flip all"
   after a short human-like pause when neither Done nor Skip is shown, then clicks Done once it appears (waiting out the 600 ms guard, re-checking the label
   right before the click). packDialog() also recognises a pack window by its "Flip all" button, and the close-window fallback tries "Flip all" before Escape.
   No pack-selection change, no new requests.
   v10.0 (Dec 11 2026, evening):
   - FIX "stuck on Starting…": after the Dec 11 update the opener's pack-odds cache key changed (v2), so every paid pack's card list (~120 pages, 2.5–6 s human pause
     between pages ≈ 10 min) was re-read INSIDE the open step; nothing opened and the status never changed. The odds read now runs in the background (cheapest pack first),
     opening continues with estimates refreshed to the Dec 11 odds (E&M/H&I 0.478, Demon 0.463, Extreme 0.378 pts/orb on an empty binder) and switches to the real lists as each pack finishes.
     Every site read has a 25 s timeout. The panel says what it is waiting on ("— waiting on … (Ns)") and shows a Retry button after 30 s.
   - Away breaks (3–62 min, short/medium/long mix, "Away breaks" checkbox): only start when the wallet has headroom for the whole break (refill rate known), never with the balance
     near the cap or boosted odds or a ready signed card, and end early the moment the cap guard / refill projection says so. They never persist: a reload simply carries on.
   - Pointer travel before every click (curved path, mouseover/move events, off-centre click point, 45–130 ms press), slow speed drift, occasional look-away pauses.
   - Cap guard also projects 30 min of refill (balance + refill ≥ 90% of the cap counts as near the cap).
   - Selling duplicates is ON by default (one-time migration of an old saved OFF): sells only when orbs × best pts/orb × 0.92 > the points the copy adds, never the last copy,
     never signed/vintage/favourite/Mythic+, waits while the wallet is near the cap, ≤16 sales per 10 min and ≤400 per day. 
   - Exchange buys (v10, panel toggle 'Exchange buys', ON): every 35–110 min (never during a break, the Rules gate or near the cap) it walks Market → Exchange →
     Standard → Legendary/Epic like a person, and buys ONE standard print only if its price ≤ 0.92 × (points the copy adds, 1/√n) ÷ (best pack pts/orb),
     i.e. it beats opening packs with the same orbs. Keeps 150 orbs + the next pack's price, ≤1,500 orbs per buy, ≤3,000 orbs and ≤8 buys per day,
     re-checks the price on the card window and on the site's confirm box, and goes back to Home afterwards. 3 failed visits → off for the day.
   - Listings, buy orders, auctions and trade-ins are NOT automated (trade-in quotes are only shown as advice in the panel).
   v9.5: site update Dec 11 2026 (index-DbOaScUi.js: Market/Exchange, auctions, trade-ins, Rules/TOS agreement, lucky hour, Extreme mythic odds ×2).
   - Orb cap guard: refill stops at the cap (site: "Orbs refill over time to 5,000"); default 5000, replaced by wallet.cap from the site's own
     wallet reply. Above a guard line of 70–80% of the cap (re-rolled every 30–90 min) the opener skips its rest breaks and keeps opening even
     below the points floor, so regen is never wasted at the cap.
   - Rules/TOS gate: the site now shows a "Rules" box (two "I agree…" checkboxes + Continue) and makes the page inert until you agree. The opener
     NEVER ticks or clicks it. While it is up, the opener pauses (no clicks, no API reads of its own) and the panel says "Agree to Rules/TOS once".
     An open/API error that mentions agreeing to the rules/terms does the same instead of counting as a site outage.
   - Maintenance page ("GD Gacha · Maintenance"): the panel says so instead of "Go to the Home page"; the site's own page reloads itself when it is back.
   - Pack odds: each cached pack card list now remembers the pack-level rarity odds it was read under. If /api/packs later shows different odds
     (lucky hour, or the doubled Extreme mythic odds), the cached per-card chances are rescaled per rarity to the live odds right away, and the
     cache key moved to v2 so every pack's card list is re-read once after this update. Static fallback for Extreme raised to 0.361 pts/orb.
   - Trade-ins / market buys / bulk sells change your cards, so any successful POST to /api/trade-in*, /api/market* or a multi-card sell marks the
     collection stale and it is re-read before the next paid open (was: up to an hour later).
   - Read-only "Trade-in & Exchange check" panel section: from your own collection it shows what "Trade in duplicates" would cost in points
     (1/√n weighting) versus the trade-in value the site quotes (read passively when you open the trade-in box), and the most you should pay on the
     Exchange for a card you don't own, per rarity, at your current best pts/orb. It never trades, buys, bids, lists or sells.
   - Optional seller (still OFF by default): "Recent pulls" can now be a <section>; a Sell button that pays MORE than quick-sell (an Exchange buy
     order) is accepted if the confirm box shows the same price; vintage/signed/special stay protected (auction-only on the site now).
   - Trade-in style packs (id/name containing "trade") are never treated as free or paid packs to open.
*/


(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__gdOpenerRunning) return;
  window.__gdOpenerRunning = true;

  // ───────────────────────── config ─────────────────────────
  // === BEGIN v8.9 tunables (edit these) ===
  const SWITCH_MARGIN = 0.05;          // switch points packs only when another pack's marginal pts/orb is >5% better than the current one
  const DUPE_WEIGHT = 0.08;            // v9 blend: a print you already own counts this share of its marginal points (near zero = avoid dupes)
  const EV_FLOOR = 0.25;               // pts/orb. If EVERY paid pack is below this, paid opens pause and the HUD alerts (free/daily packs continue).
                                       // 0.25 ≈ Unrated Demons' first-copy value; Easy & Medium starts at ~0.88 and is still ~0.49 after ~1.5M orbs in sims.
  const EV_FLOOR_IGNORE_AT_CAP = true; // with a full wallet, unspent orbs are wasted regen, so keep opening even below the floor
  const PACK_COST = {};                // optional per-pack cost override in orbs, e.g. { 'easy-medium': 50 }. Default: the price from /api/packs.
  const HIST_MIN = 30;                 // cards of your own pull history needed before a pack's EV is estimated from it (when site odds are missing)
  const HIST_MAX = 400;                // pulls kept per pack in localStorage for those estimates
  const CONTENTS_MAX_AGE = 24 * 3600e3;    // re-read a pack's card list (odds) after this long
  const CONTENTS_RECHECK_AGE = 6 * 3600e3; // …or sooner, once this old, if the pack's card count changed (nightly signed drops)
  const COLLECTION_RESYNC_MS = 3600e3;     // v9.2: re-read your collection every hour (pulls are also counted live)
  const PAID_COL_MAX_AGE = 30 * 60e3;        // before a paid open, re-read the collection if older than this
  const PAID_SIGNED_MAX_AGE = 3 * 60e3;     // and the signed list, so ready signed points are current
  // === END v8.9 tunables ===
  const DEFAULT_PACK = 'easy-medium';
  const KNOWN = { 'easy-medium': { name: 'Easy & Medium', price: 75 } };
  const MIN_GAP_MS = 4500;
  const DOWN_MIN_MS = 30e3, DOWN_MAX_MS = 10 * 60e3;
  const OPEN_TIMEOUT_MS = 70e3;            // the site itself gives up on an open after 60 s
  const HUD_ID = 'gdao8-hud', LS_KEY = 'gdao:cfg';
  const OLD_HUDS = ['gd-auto-hud', 'gdmx-hud', 'gdao-hud', 'gdao5-hud', 'gdao6-hud', 'gdao7-hud'];
  const SELL_MIN_GAP = 6000, SELL_MAX_PER_10MIN = 16, SELL_MAX_PER_DAY = 400;   // human-like pace for sells
  const EM_PTS_PER_ORB = 0.478117;                       // first-copy Easy & Medium EV (still 0.855 after the Nov 29 update). A filled binder earns closer to 0.58/orb.
  // 'ev' (default): sell a duplicate only if sellPrice * 0.855 > copyScore.  'all': every extra copy beyond one per version.
  // sell:false = OFF.  Simulation (sell_policy_sim.py): keeping everything is best for Easy & Medium; 'ev' never loses and 'all' loses points.
  const cfg = { running: true, freePacks: true, reserve: 0, pack: DEFAULT_PACK, mode: 'points', goal: 'points', stockRule: 'ready', huntTarget: '', huntBudget: 0, favSigned: false, autoReload: true, humanPace: true, awayBreaks: true, restPct: 10, market: true, saveForSigned: true, saveMaxHours: 6, chaseCards: ['i n j u r y'], sell: true, sellPolicy: 'ev', protectHigh: true, sellOlder: false, sellNow: true, sellOrbVal: false, deepQuickSell: true };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (_) {}
  if (cfg.mode === 'balanced' && cfg.migratedAuto86 !== true) { cfg.mode = 'auto'; cfg.migratedAuto86 = true; }
  // v9.1: points over everything. One-time switch off signed priority and the new/rare mix; both stay available under Advanced.
  if (cfg.migratedPoints91 !== true) { cfg.mode = 'points'; cfg.goal = 'points'; cfg.migratedPoints91 = true; }
  if (!['auto', 'points', 'balanced', 'hunt'].includes(cfg.mode)) cfg.mode = 'points';
  if (!['auto', 'points', 'collector'].includes(cfg.goal || '')) cfg.goal = 'points';
  cfg.saveForSigned = cfg.saveForSigned !== false;
  if (!['off', 'safe', 'full'].includes(cfg.signedValue)) cfg.signedValue = 'off';   // v10.1: ready signed cards are display-only unless you pick Cautious or Full under Advanced
  cfg.saveMaxHours = Math.min(48, Math.max(1, Number(cfg.saveMaxHours) || 6));
  cfg.chaseCards = parseChaseCards(cfg.chaseCards);
  if (cfg.stockRule !== 'left') cfg.stockRule = 'ready';
  cfg.huntTarget = typeof cfg.huntTarget === 'string' ? cfg.huntTarget : '';
  cfg.huntBudget = Math.max(0, Math.round(Number(cfg.huntBudget) || 0));
  cfg.favSigned = !!cfg.favSigned;
  cfg.freePacks = cfg.freePacks !== false;
  cfg.noPaidPacks = cfg.noPaidPacks !== false;   // v12.6 (David, Dec 17 12:37 PM: "there are always cards in the auction house better than .39 points per orb"): paid packs OFF by default (market-only); free / daily packs still open
  cfg.autoReload = cfg.autoReload !== false;
  cfg.deepQuickSell = cfg.deepQuickSell !== false;
  cfg.humanPace = cfg.humanPace !== false;
  cfg.awayBreaks = cfg.awayBreaks !== false;
  cfg.restPct = cfg.restPct == null || cfg.restPct === '' ? 10 : ([0, 10, 15, 20].includes(Number(cfg.restPct)) ? Number(cfg.restPct) : 10);   // v10.4: nightly rest target cut, 0 = Off; unset (incl. upgrade from v10.3) = 10%, a saved choice is kept
  // v10: selling duplicates is ON by default (David, Dec 11 2026). One-time switch for saved settings; after that the checkbox is respected as saved.
  if (cfg.migratedSell10 !== true) { cfg.sell = true; cfg.migratedSell10 = true; save0(); }
  if (cfg.migratedMarket10 !== true) { cfg.market = true; cfg.migratedMarket10 = true; save0(); }
  if (cfg.migratedOrders103 !== true) { cfg.orders = true; cfg.migratedOrders103 = true; save0(); }
  if (cfg.setCascade === undefined) cfg.setCascade = true;
  if (cfg.sellToBuyOrder === undefined) cfg.sellToBuyOrder = true;
  if (cfg.aucSnipeVintage === undefined) cfg.aucSnipeVintage = true;
  if (cfg.targetedOrders === undefined) cfg.targetedOrders = true;
  if (cfg.aucSnipeAll === undefined) cfg.aucSnipeAll = true;
  if (cfg.migratedDayRestOff142 !== true) { cfg.dayRest = false; cfg.migratedDayRestOff142 = true; save0(); }   // v14.2.0: Daytime Rest OFF by default (Nightly Rest stays ON)
  if (cfg.dayRestV1431Migrated !== true) { cfg.dayRest = true; cfg.dayRestV1431Migrated = true; save0(); }   // v14.3.1: one-time switch ON for zero-loss order-backed Daytime Rest; the Controls checkbox is respected afterwards
  if (cfg.legIconOnly === undefined) cfg.legIconOnly = true;   // v13.2.1: new buy orders = Legendary Icon only (existing open orders untouched)
  if (cfg.tierLearn === undefined) cfg.tierLearn = true;       // v13.3.0: calibrate other buy-order tiers alongside Legendary Icon only
  function save0() { try { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); } catch (_) {} }
  const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); } catch (_) {} };

  // ───────────────────────── utils ─────────────────────────
  const TAG = ['%c[GD Opener]', 'color:#f6c343;font-weight:bold'];
  const VIA_LOADER = !!(typeof window !== 'undefined' && window.__gdLoadedByLoader);
  const SCRIPT_VERSION = (() => {
    try {
      if (typeof window !== 'undefined' && window.__gdOpenerVersion) return String(window.__gdOpenerVersion);
      if (typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) return String(GM_info.script.version);
    } catch (e) {}
    return '14.6.4';
  })();
  function fmtCheckTime(ts) {
    try { return new Date(ts).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function lastCheckTitle() {
    const t = S.lastUpdateCheckAt || (typeof window !== 'undefined' && window.__gdLoaderLastCheck) || 0;
    if (t) return 'Last update check ' + fmtCheckTime(t);
    return VIA_LOADER ? 'Checks GitHub on every page load' : 'Checks GitHub about every 5 minutes';
  }
  const UPDATE_URL = 'https://raw.githubusercontent.com/8htysix/k7q2-notes/main/main.user.js';
  const UPD_LS = 'gdao:upd';
  const UPDATE_EVERY_MS = 5 * 60e3;   // v12.6.5 (was 20 min)
  const RELOAD_RETRY_MS = 5 * 60e3;   // v12.6.5 (was 30 min)
  const RELOAD_MAX = 12;
  function uiLogPush(level, args) {
    try {
      const msg = args.map((x) => (typeof x === 'string' ? x : x && x.message ? x.message : JSON.stringify(x))).join(' ');
      let cat = level === 'warn' ? 'warn' : 'info';
      if (level !== 'warn') {
        if (/filled|buy order|leg-icon|leg-std|placed.*order/i.test(msg)) cat = 'fill';
        else if (/sold|sale|received|sell-now|quick-sell/i.test(msg)) cat = 'sale';
        else if (/listed|listing|ladder|auction/i.test(msg)) cat = 'list';
      }
      if (!S.uiLog) S.uiLog = [];
      S.uiLog.unshift({ t: Date.now(), cat, msg: msg.slice(0, 220) });
      if (S.uiLog.length > 320) S.uiLog.length = 320;   // v13.1.1: room for per-card quick-sell lines of a full deep batch (was 80)
    } catch (_) {}
  }
  const log = (...a) => { console.log(...TAG, ...a); uiLogPush('log', a); };
  const warn = (...a) => { console.warn(...TAG, ...a); uiLogPush('warn', a); };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  // v14.5.0 (S2): heavy-tailed log-normal interval sampler (Box-Muller clamped)
  function logNormMs(medianMs, sigma, minMs, maxMs, rng = Math.random) {
    const u1 = Math.max(1e-9, rng()), u2 = rng();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Math.round(Math.min(maxMs, Math.max(minMs, medianMs * Math.exp(sigma * z))));
  }
  // v11.6: generation token. A loop pass runs under a token (S.wd.tok); S.wd.gen is the current generation. sleep() remembers the token of whoever calls it and, when
  // the timer fires, restores it - or rejects with PASS_ABORT when a newer loop has started. Every click / move / typed key / request checks passGuard() first, so a stuck
  // pass that wakes up later can never act alongside the new loop.
  const PASS_ABORT = { passAborted: true };
  const passGuard = () => { if (S.wd && S.wd.tok !== S.wd.gen) throw PASS_ABORT; };
  const passResume = (tok) => { if (S.wd) { S.wd.tok = tok; if (tok !== S.wd.gen) throw PASS_ABORT; } };
  const sleep = (ms) => { const tok = S.wd ? S.wd.tok : 0; return new Promise((r, j) => setTimeout(() => { try { passResume(tok); r(); } catch (e) { j(e); } }, ms)); };
  const pause = (a = 350, b = 900) => sleep(rnd(a, b));
  const txt = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  const shown = (el) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { if (e.hidden) return false; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
  const usable = (b) => !!b && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && shown(b);
  const byText = (root, sel, re) => $$(sel, root).find((b) => re.test(txt(b)) && !b.closest('#' + HUD_ID));
  async function waitFor(fn, timeout = 8000) { const t0 = Date.now(); for (;;) { const v = fn(); if (v) return v; if (Date.now() - t0 > timeout) return null; await sleep(rnd(110, 180)); } }
  const fmtDur = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RLABEL = { legendary: 'Legendary', mythic: 'Mythic', impossible: 'Supreme' }; // site now shows "impossible" as Supreme

  // copyScore / collectionScore — live /shared/score.ts after the Dec 1 2026 signedRunFactor cap (1.5, was 5)
  const BASE = { common: .52, uncommon: .29, rare: .145, epic: .04, legendary: .004, mythic: .001, impossible: 1e-4 };
  const ICON = { common: .03 * .1475, uncommon: .004413, rare: .03 * .1473, epic: .03 * .1454, legendary: .003801, mythic: .01149, impossible: .0045 };
  const SPECIAL = { common: 3e-7, uncommon: 3e-7, rare: 9e-7, epic: 156e-7, legendary: 883e-7, mythic: .001 * .4681 * 2, impossible: 5556e-7 * 10 };
  const pullChance = (c) => { const m = c.modifiers ?? []; let r = BASE[c.rarity] ?? BASE.impossible; if (m.includes('special')) return r * SPECIAL[c.rarity]; if (m.includes('foil')) r *= .08; if (m.includes('full-art')) r *= .06; if (m.includes('icon')) r *= ICON[c.rarity]; return r; };
  const signedRunFactor = (of) => Math.min(1.5, Math.sqrt(25 / (of && of > 0 ? of : 25))); // v10.6: runs of 1–11 → 1.5×, 25 → 1×, 100 → 0.5×, 1000 → 0.16× (no 1× floor, matches the live board)
  const copyScore = (c) => {
    if (c.artistCopy || c.valueless || c.signature?.number === 0) return 0;
    if (c.signature) {
      const special = 2 * copyScore({ rarity: c.rarity, modifiers: [c.rarity === 'impossible' ? 'full-art' : 'special'] });
      const unsigned = copyScore({ rarity: c.rarity, modifiers: c.modifiers || [] });
      return Math.max(unsigned, special * signedRunFactor(c.signature.of));
    }
    if ((c.modifiers ?? []).includes('golden')) return 3 * copyScore({ rarity: c.rarity, modifiers: [] });
    return 1 / Math.sqrt((BASE[c.rarity] ?? BASE.impossible) * pullChance(c));
  };
  // official collectionScore groups exact prints and sums copyScore / sqrt(k) for the k-th copy (10 copies ≈ 5.02×, not 10×)
  const printKey = (c) => `${c.key}:${c.rarity}:${[...(['foil','full-art','icon','special','golden'])].filter((m) => (c.modifiers || []).includes(m)).join('+')}:${c.signature ? (c.signature.of ?? '') : '-'}${c.misprint ? ':m' : ''}`;
  const dupMarginal = (score, n) => n > 0 ? score / Math.sqrt(n) : score;
  // v11.5: the ONE gain-only test for a sale. net = orbs received, best = best base pack pts/orb, loss = points the sold copy was worth.
  // quick-sell must win by max(15% of the loss, 15 pts); an auction listing by max(15% of the loss, 150 pts).
  const SELL_MIN_EDGE = 0.15, SELL_MIN_GAIN = { quick: 15, auction: 150 };
  const sellGainOk = (net, best, loss, kind = 'quick') => net > 0 && best > 0 && loss >= 0 && net * best - loss >= Math.max(SELL_MIN_EDGE * loss, SELL_MIN_GAIN[kind] ?? 15);
  const SELL_FALLBACK = { rarities: { common: 2, uncommon: 4, rare: 15, epic: 50, legendary: 250, mythic: 1250, impossible: 25000 }, modifiers: { foil: 5, 'full-art': 6, icon: 9, special: 50, golden: 3 }, difficulties: { Easy: .3, Medium: .3, Hard: .6, Insane: .6 }, supremeModifiers: { foil: 4, 'full-art': 5, special: 5 } };

  // ───────────────────────── state (from the site's own responses) ─────────────────────────
  const S = {
    packs: null, wallet: null, inFlight: 0, openSeq: 0, lastOpen: null, lastOpenAt: 0, pullLog: [], gone: new Map(),
    downUntil: 0, downMs: 0, downReason: '', slowUntil: 0, slowMs: 0, signedOut: false,
    status: 'starting…', tone: 'idle', nextAt: 0, fails: 0,
    // selling
    sellCfg: null, favs: new Set(), recent: [], verCount: new Map(), queue: [], queued: new Set(), sellSeq: 0, lastSell: null, sellArm: null,
    lastSellAt: 0, sellTimes: [], sellFails: 0, sellPausedUntil: 0, startQueued: false,
    signedList: [], signedAt: 0, cardChance: {}, chanceAt: 0, chanceLoading: false, signedLoading: false, pick: null, pendingFav: [], readyNotes: [],
    claiming: false, selling: false, updateAvail: '', updateStuck: false, lastUpdateCheckAt: 0,
    chanceEvery: 0, opensUntilBreak: null, signedPollTimer: 0, saveStartedAt: 0, saveSkipNote: '',
    // v8.9 points EV
    contents: {}, own: null, colAt: 0, colFetching: false, modOdds: null, shownOdds: null, vt: null, evRows: null, evAt: 0, evDirty: true,
    freeSkips: {}, freeBackoff: {},
    ptsCurrent: '', ptsChoice: null, pullHist: {}, crawling: false, crawlRetryAt: 0, crawlNote: '', floorNote: '', bootAt: Date.now(),
  };
  const stats = { paid: 0, free: 0, cards: 0, points: 0, newCards: 0, tiers: { legendary: 0, mythic: 0, impossible: 0 }, best: [], sold: 0, soldOrbs: 0, soldPts: 0, signed: 0, huntSpent: 0 };

  // === BEGIN v9.3 session pack counts ===
  // Per-pack open counter for this tab session. Counts only opens whose response carried cards (the open really went through).
  // Kept in sessionStorage so a soft re-render or an auto-reload for an update does not reset it; a new tab starts at zero.
  const SESS_KEY = 'gdao:sess93';
  const sessMem = { t0: Date.now(), packs: {} };
  function sessLoad() {
    try {
      const o = JSON.parse(sessionStorage.getItem(SESS_KEY) || 'null');
      if (o && typeof o === 'object' && o.packs && typeof o.packs === 'object') return o;
    } catch (_) {}
    return sessMem;
  }
  function sessRecord(id, name, orbs, opens) {   // orbs = total orbs charged (0 for free/daily); opens = packs in this response (default 1)
    const o = sessLoad();
    const e = o.packs[id] || (o.packs[id] = { name: name || id, n: 0, free: 0, orbs: 0 });
    const c = Math.max(0, Math.round(Number(orbs) || 0)), k = Math.max(1, Math.round(Number(opens) || 1));
    if (name) e.name = name;
    e.n += k; if (c === 0) e.free += k; e.orbs += c;
    if (!o.t0) o.t0 = Date.now();
    try { sessionStorage.setItem(SESS_KEY, JSON.stringify(o)); } catch (_) { if (o !== sessMem) Object.assign(sessMem, o); }
    return o;
  }
  function sessSummary(o) {   // rows sorted by count desc (then name); totals across all packs
    o = o || sessLoad();
    const rows = Object.keys(o.packs || {}).map((id) => ({ id, ...o.packs[id] }))
      .sort((a, b) => b.n - a.n || String(a.name).localeCompare(String(b.name)));
    return { rows, total: rows.reduce((t, r) => t + r.n, 0), free: rows.reduce((t, r) => t + r.free, 0), orbs: rows.reduce((t, r) => t + r.orbs, 0) };
  }
  function openCount(nCards, pk) {   // a response with 2x or more of the pack size means a bulk open
    const size = pk && pk.size > 0 ? pk.size : 0;
    return size && nCards >= 2 * size ? Math.round(nCards / size) : 1;
  }
  // orbs per pack: the price the page put on the open request (?price=…), else the pack's listed price
  function openPrice(url, pk) {
    const m = /[?&]price=(\d+(?:\.\d+)?)(?:&|$)/.exec(url || '');
    if (m) return Number(m[1]);
    return pk && pk.price > 0 ? pk.price : 0;
  }
  // === END v9.3 session pack counts ===

  function siteDown(reason) {
    S.downMs = Math.min(DOWN_MAX_MS, S.downMs ? S.downMs * 2 : DOWN_MIN_MS);
    S.downUntil = Date.now() + S.downMs + rnd(0, 4000);
    S.downReason = reason;
    warn(`site error (${reason}) → retrying in ${fmtDur(S.downUntil - Date.now())}`);
  }
  function siteHealthy() { if (S.downMs) log('site is answering again ✔'); S.downMs = 0; S.downUntil = 0; S.slowMs = 0; }
  function slowDown() {
    S.slowMs = Math.min(DOWN_MAX_MS, S.slowMs ? S.slowMs * 2 : 60e3);
    S.slowUntil = Date.now() + S.slowMs + rnd(0, 10e3);
    warn(`rate limited (429) → waiting ${fmtDur(S.slowUntil - Date.now())}`);
  }

  // v14.6.3: a Sell custom batch body is verified when it sells only armed level keys, 1..maxCopies copies in total, no spares / loose uids, and never Zorin
  function dqsArmGroupsOk(b, arm) {
    try {
      if (!b || !arm || !Array.isArray(b.groups) || !b.groups.length) return false;
      if (Array.isArray(b.spares) && b.spares.length) return false;
      if (Array.isArray(b.uids) && b.uids.length) return false;
      let tot = 0;
      for (const g of b.groups) {
        if (!g || g.key == null) return false;
        const k = String(g.key);
        if (k === '134541844' || !arm.allowedKeys.has(k)) return false;
        const q = Number(g.qty);
        if (!(q > 0)) return false;
        tot += q;
      }
      return tot > 0 && tot <= arm.maxCopies;
    } catch (_) { return false; }
  }
  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    let url = '', method = 'GET';
    try { url = typeof input === 'string' ? input : (input && input.url) || String(input); method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase(); } catch (_) {}
    const path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
    // Safety interlock: while the script is selling ONE specific copy (or a verified deep quick-sell batch), refuse any unverified sell request.
    if (method === 'POST' && path === '/api/cards/sell' && S.sellArm) {
      let ok = false;
      try {
        const b = JSON.parse(typeof init?.body === 'string' ? init.body : '');
        if (S.sellArm.deep) {
          if (Date.now() < S.sellArm.until && b && typeof b === 'object') {
            if (Array.isArray(b.uids) && b.uids.length > 0 && b.uids.length <= S.sellArm.maxCopies) {
              ok = b.uids.every((u) => typeof u === 'string' && !u.startsWith('h:') && S.sellArm.allowedUids.has(u));
            } else if (Array.isArray(b.picks) && b.picks.length > 0) {
              const tot = b.picks.reduce((a, p) => a + (Number(p && p.qty) || 0), 0);
              ok = tot > 0 && tot <= S.sellArm.maxCopies && b.picks.every((p) => p && S.sellArm.allowedKeys.has(String(p.key)));
            } else if (Array.isArray(b.groups) && b.groups.length > 0) {   // v14.6.3: the site's Sell custom confirm posts {groups:[{key,id,qty,n}], spares:[]}
              ok = Date.now() < S.sellArm.until && dqsArmGroupsOk(b, S.sellArm);
            }
          }
        } else {
          ok = Array.isArray(b.uids) && b.uids.length === 1 && typeof b.uids[0] === 'string' && !b.uids[0].startsWith('h:') && b.uids[0] === S.sellArm.uid && Date.now() < S.sellArm.until;
        }
      } catch (_) {}
      if (!ok) { warn('BLOCKED a sell request that is not verified by the script'); S.sellBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check')); }
    }
    // v14.6.3: market-layout Sell custom confirm posts /api/market/sale {groups, spares, uids, mode, expect}. While a deep quick-sell batch is armed,
    // only that verified batch in Quick sell mode may go through.
    if (method === 'POST' && path === '/api/market/sale' && S.sellArm && S.sellArm.deep) {
      let ok = false;
      try {
        const b = JSON.parse(typeof init?.body === 'string' ? init.body : '');
        ok = Date.now() < S.sellArm.until && !!b && typeof b === 'object' && b.mode === 'quick' && dqsArmGroupsOk(b, S.sellArm);
      } catch (_) {}
      if (!ok) { warn('BLOCKED a market sale request that is not the verified deep quick-sell batch'); S.sellBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check')); }
    }
    // v12.5 interlock: "Sell now" (fill another player's buy order). Supports single-copy Sell now or verified deep quick-sell items.
    if (method === 'POST' && path === '/api/market/sell-now') {
      const a = S.sellNowArm, dArm = S.sellArm && S.sellArm.deep ? S.sellArm : null;
      if (a) {
        let ok = false;
        try { const b = JSON.parse(typeof init?.body === 'string' ? init.body : ''); ok = Date.now() < a.until && !!b && b.item === a.item && b.expect === a.expect && (b.uid == null || b.uid === a.uid); } catch (_) {}
        if (!ok) { warn('BLOCKED a Sell now request that is not the one the script verified'); S.sellNowBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check')); }
      } else if (dArm) {
        let ok = false;
        try { const b = JSON.parse(typeof init?.body === 'string' ? init.body : ''); ok = Date.now() < dArm.until && !!b && typeof b.item === 'string' && dArm.allowedItems.has(b.item); } catch (_) {}
        if (!ok) { warn('BLOCKED a deep Sell now request that is not in the verified batch'); S.sellNowBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check')); }
      } else if (S.lastPressAt && Date.now() - S.lastPressAt < 5000) {
        warn('BLOCKED an unarmed Sell now right after a script click'); S.sellNowBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check'));
      }
    }
    // v10.3 interlock: while the script places a rarity buy order, only the exact armed order may leave the browser
    if (method === 'POST' && path === '/api/market/orders' && S.ordArm) {
      let ok = false;
      try { const b = JSON.parse(typeof init?.body === 'string' ? init.body : ''); const a = S.ordArm, sp = b && b.spec; if (Date.now() < a.until && b && b.side === 'buy') { if (a.kind === 'item') ok = !sp && typeof b.item === 'string' && b.qty === 1 && b.price === a.price && (!a.item || b.item === a.item || b.item.startsWith('plain|' + a.key + '|' + a.combo + '|')); else ok = !b.item && !!sp && sp.rarity === a.rarity && (sp.combo || '') === a.combo && (sp.set || 'any') === (a.set || 'any') && sp.skipOwned === true && sp.vintage !== true && b.qty === a.qty && b.price === a.price; } } catch (_) {}
      if (!ok) { warn('BLOCKED a buy order request that is not the one the script verified'); S.ordBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check')); }
    }
    // v10.5: a trade-in request within 5 s of a click by the script is never ours to send — refuse it (your own manual trade-ins are untouched)
    if (method === 'POST' && /^\/api\/trade-in/.test(path) && S.lastPressAt && Date.now() - S.lastPressAt < 5000) {
      warn('BLOCKED a trade-in request right after a script click'); S.tradeInBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check'));
    }
    // v10.5 interlock: while the script cancels ONE of its buy orders (to fund an Exchange save), no other order may be cancelled
    { const cm = method === 'POST' && /^\/api\/market\/orders\/([^/]+)\/cancel$/.exec(path);
      if (cm && S.cancelArm) {
        const cid = decodeURIComponent(cm[1]);
        const ok = Date.now() < S.cancelArm.until && (cid === String(S.cancelArm.id) || (Array.isArray(S.cancelArm.ids) && S.cancelArm.ids.map(String).includes(cid)));   // v13.5.1: ids = verified look-alike leg-icon orders
        if (!ok) { warn('BLOCKED a cancel request that is not the one order the script verified'); S.cancelBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check')); }
      } }
    // v10.6 interlock: an auction bid / Buy now / new listing sent while the script is working on auctions must be exactly the armed one
    { const am = method === 'POST' && /^\/api\/market\/auctions(?:\/([^/]+)\/(bid|buy))?$/.exec(path);
      if (am) {
        let b = null; try { b = JSON.parse(typeof init?.body === 'string' ? init.body : 'null'); } catch (_) {}
        const id = am[1] ? decodeURIComponent(am[1]) : null, kind = am[2] || 'create', now = Date.now();
        const arm = kind === 'bid' ? S.aucBidArm : kind === 'buy' ? S.aucBuyArm : S.aucListArm;
        let ok;
        if (arm) ok = now < arm.until && !!b && (kind === 'bid' ? id === arm.id && b.amount === arm.amount : kind === 'buy' ? id === arm.id && b.price === arm.price : Array.isArray(arm.uids) && arm.uids.includes(b.uid) && b.start === arm.start && b.buyNow == null && b.hours === arm.hours);
        else ok = !(S.aucBusy && S.lastPressAt && now - S.lastPressAt < 5000);
        if (kind === 'create' && arm && aucDayListFull()) { ok = false; S.aucCapBlocked = true; }   // v14.5.0 (C2): check 4/day hard cap BEFORE rejecting on !ok
        if (!ok) { warn('BLOCKED an auction ' + kind + ' request that is not the one the script verified'); S.aucBlocked = true; return Promise.reject(new TypeError('blocked by GD Opener safety check')); }
        if (kind === 'create' && b) { S.aucListedUid = b.uid; S.aucCreatePend = (S.aucCreatePend || 0) + 1; }
      } }
    const reqBody = method === 'POST' && init && typeof init.body === 'string' ? init.body : null;
    // v14.5.0 (C4): central network-layer Zorin guard across all sell/auction/trade POSTs
    if (method === 'POST' && /^\/api\/(cards\/sell|market\/(sell-now|auctions)|trade-in|trades?)(\/|$)/.test(path) && !/\/(bid|buy)$/.test(path) && reqBody && /134541844|7e7d0014-8b67-4013-bde9-75add2ea0727/i.test(reqBody)) {
      warn('BLOCKED a request referencing protected Zorin card'); S.zorinBlocked = (S.zorinBlocked || 0) + 1;
      return Promise.reject(new TypeError('blocked by GD Opener safety check'));
    }
    // v14.5.0 (C5): network-layer paid pack hard lock (free/daily/once packs with price 0 still pass)
    if (method === 'POST' && /^\/api\/packs\/([^/]+)\/open$/.test(path)) {
      let paidPrice = 0;
      try {
        const u = new URL(url, location.href);
        const qp = Number(u.searchParams.get('price'));
        if (qp > 0) paidPrice = qp;
        else { const pid = decodeURIComponent(path.split('/')[3]); const pk = packInfo(pid); if (pk && isPaidPack(pk)) paidPrice = Number(pk.price) || 1; }
      } catch (_) {}
      if (paidPrice > 0) { warn('BLOCKED paid pack open request (paid packs locked OFF)'); S.paidPackBlocked = (S.paidPackBlocked || 0) + 1; return Promise.reject(new TypeError('blocked: paid packs locked OFF')); }
    }
    const t0req = Date.now();   // v11.5: when this request left (collection race fix)
    const p = origFetch.apply(this === undefined ? window : this, arguments);
    const isOpen = method === 'POST' && /^\/api\/packs\/[^/]+\/open$/.test(path);
    if (isOpen) S.inFlight++;
    p.then((res) => {
      if (isOpen) S.inFlight = Math.max(0, S.inFlight - 1);
      try { observe(path, method, isOpen, res, url, reqBody, t0req); } catch (e) { warn('observe error', e); }
    }, (err) => {
      if (!isOpen) return;
      S.inFlight = Math.max(0, S.inFlight - 1);
      S.lastOpen = { ok: false, status: 0, error: err?.name === 'TimeoutError' ? 'timed out' : 'network error' }; S.openSeq++;
      siteDown(S.lastOpen.error);
    });
    return p;
  };
  function observe(path, method, isOpen, res, url, reqBody, t0) {
    const ledArm0 = ledArmSnap();   // v12.3.1 ledger: was this request the script's own armed action?
    if (!path.startsWith('/api/')) return;
    if (isOpen && res.status === 401) S.signedOut = true; // other endpoints can 401 harmlessly
    if (isOpen && res.status === 429) slowDown();
    if (isOpen && res.status >= 500) siteDown(`HTTP ${res.status}`);
    if (method === 'POST' && res.ok && /^\/api\/(cards\/sell|market|trade-in|trades?)(\/|$)/.test(path) && !/\/bid$/.test(path)) S.lastColChangeAt = Date.now();   // v10.6: cards may have changed hands
    const ct = res.headers.get('content-type') || '';
    (ct.includes('json') ? res.clone().json() : res.clone().text()).catch(() => null).then((j) => {
      try { ledObserve(path, method, res, j, reqBody, t0, ledArm0); } catch (_) {}
      if (isOpen) {
        const cards = j && Array.isArray(j.cards) ? j.cards : null;
        S.lastOpen = { ok: res.ok && !!cards, status: res.status, error: j && typeof j === 'object' ? (j.error || j.message || null) : null };
        S.openSeq++;
        if (j && j.wallet) S.wallet = j.wallet;
        if (!cards && S.lastOpen.error && AGREE_ERR_RE.test(String(S.lastOpen.error))) { S.agreeHintAt = Date.now(); S.lastOpen.agree = true; }
        if (!cards) { if (res.status < 500 && res.status !== 429) warn(`open → HTTP ${res.status}`, j); return paint(); }
        siteHealthy();
        const id = decodeURIComponent(path.split('/')[3]);
        const pk = packInfo(id);
        const nOpen = openCount(cards.length, pk);   // 1 for a normal open; more only if the site ever answers a bulk open
        const orbCost = openPrice(url, pk) * nOpen;
        if (orbCost > 0) stats.paid++; else stats.free++;
        try { sessRecord(id, pk && pk.name, orbCost, nOpen); } catch (e) { warn('session count error', e); }
        const pts = cards.reduce((t, c) => t + copyScore(c), 0);
        stats.cards += cards.length;   // v11.3: stats.points is added below from the marginal score change, not the face value
        for (const c of cards) {
          if (stats.tiers[c.rarity] !== undefined) stats.tiers[c.rarity]++;
          if (c.signature) {
            stats.signed++;
            stats.best.unshift({ name: c.name || '?', rarity: c.rarity, pts: copyScore(c), signed: true, of: c.signature.of, number: c.signature.number });
            S.pendingFav.push(c);
            log(`SIGNED PULL ★ ${c.name} ${c.signature.number}/${c.signature.of} · ${Math.round(copyScore(c)).toLocaleString()} pts`);
            ingestSignedPull(c);
          } else if (RLABEL[c.rarity] || c.modifiers?.includes('special')) {
            stats.best.unshift({ name: c.name || '?', rarity: c.rarity, pts: copyScore(c) });
          }
        }
        stats.best = stats.best.slice(0, 8);
        let ptsMarg = null;   // v11.3: real marginal points of this open
        const ledPre = S.colKnown ? ptsNow() : null;   // v11: marginal points of this open = change of the collection score
        try { onOpenedCards(cards, j.newUids); } catch (e) { warn('queue error', e); }
        try { const post = ledPre != null ? ptsNow() : null; if (post != null && ledPre != null) { ptsMarg = post - ledPre; stats.points += ptsMarg; if (orbCost > 0 && S.ptsChoice && S.ptsChoice.id === id && S.ptsChoice.bestPts > 0) packCalAdd(orbCost, S.ptsChoice.bestPts, ptsMarg); } ledEvent(orbCost > 0 ? 'pack:' + ((pk && pk.name) || id) : 'free', { orbs: orbCost, pts: post != null ? post - ledPre : 0, n: nOpen, why: ((pk && pk.name) || id) + (orbCost > 0 ? ' open' : ' (free/daily pack)') }); } catch (e) { warn('ledger open', e); }
        try { onPulledForEV(id, cards); } catch (e) { warn('EV update error', e); }
        log(`opened ${id}: ${cards.length} cards, ${ptsMarg != null ? '+' + ptsMarg.toFixed(1) : '+?'} pts (face ${pts.toFixed(1)}) →`, cards.map((c) => `${c.name} [${c.signature ? 'SIGNED ' + c.signature.number + '/' + c.signature.of + ' ' : ''}${RLABEL[c.rarity] || c.rarity}${c.modifiers?.length ? ' ' + c.modifiers.join('+') : ''}]`).join(', '));
        paint();
      } else if (method === 'POST' && path === '/api/cards/sell') {
        goneFromRequest(res, reqBody, j);   // v11.6: any sale, including your own manual ones
        onSellResponse(res, j && typeof j === 'object' ? j : null);
        if (res.ok && j && Array.isArray(j.sold) && (j.sold.length > 1 || !S.sellArm)) markCollectionStale('cards sold on the site');
      } else if (method === 'POST' && path === '/api/market/sale') {   // v14.6.3: market-layout Sell custom sale reply
        const soldN = j && typeof j === 'object' ? (Array.isArray(j.sold) ? j.sold.length : Number(j.sold) || 0) : 0;
        S.lastSell = { ok: !!res.ok && !(j && j.error), status: res.status, sold: j && Array.isArray(j.sold) ? j.sold : [], soldN, amount: j && Number(j.amount) || 0, error: (j && j.error) || null };
        if (j && j.wallet) S.wallet = j.wallet;
        S.sellSeq = (S.sellSeq || 0) + 1;
        if (res.ok) markCollectionStale('cards sold on the site');
      } else if (method === 'POST' && path === '/api/market/sell-now') {
        onSellNowResponse(res, j && typeof j === 'object' ? j : null);
        if (res.ok) markCollectionStale('a card was sold to a buy order');   // the site picks which copy of a plain version it sells
      } else if (/^\/api\/market\/auctions(\/|$)/.test(path)) {
        if (method === 'POST') goneFromRequest(res, reqBody, j);   // v11.6: listing a copy by hand
        onAucResponse(path, method, res, j);   // v10.6: auction list / window / your auctions / picker, and the script's bid / buy / listing replies
      } else if (method === 'POST' && path === '/api/market/orders') {
        onMarketOrder(res, j && typeof j === 'object' ? j : null, reqBody);
        if (res.ok) markCollectionStale('market');
      } else if (method === 'POST' && /^\/api\/market\/orders\/[^/]+\/cancel$/.test(path)) {
        S.cancelSeq = (S.cancelSeq || 0) + 1; S.lastCancel = { ok: !!res.ok && !(j && j.error), status: res.status, id: decodeURIComponent(path.split('/')[4]), j: j || null };
        if (j && j.wallet) S.wallet = j.wallet;
        if (S.mine) S.mine.at = 0;
      } else if (method === 'POST' && path === '/api/market/spec-quote') {
        onSpecQuote(reqBody, j);   // v10.3: read-only quote the form asks for
      } else if (method === 'GET' && path === '/api/market/mine') {
        onMine(j && typeof j === 'object' ? j : null);
      } else if (res.ok && method === 'POST' && /^\/api\/(trade-in|market)(\/|$)/.test(path)) {
        goneFromRequest(res, reqBody, j);   // v11.6
        markCollectionStale(path.startsWith('/api/trade-in') ? 'trade-in' : 'market');   // v9.5: cards changed hands
        if (path.startsWith('/api/trade-in') && j && Array.isArray(j.cards)) log(`trade-in done on the site: got ${j.cards.length} card(s)`);
      } else if (method === 'GET' && /^\/api\/trade-in(\/duplicates)?$/.test(path) && j && typeof j === 'object') {
        onTradeInRead(path, j);
      } else if (method === 'GET' && path === '/api/wishlist') {
        const a = Array.isArray(j) ? j : (j && (j.keys || j.wishlist || j.items)) || [];
        if (Array.isArray(a)) S.favs = new Set(a.map((o) => String(o && typeof o === 'object' ? (o.key ?? o.id) : o)));
      } else if (!j || typeof j !== 'object') {
        return;
      } else if (!res.ok && (res.status === 403 || res.status === 409 || res.status === 451) && AGREE_ERR_RE.test(String(j.error || j.message || ''))) {
        S.agreeHintAt = Date.now();
      } else if (method === 'GET' && path === '/api/collection') {
        if (isFullCollectionUrl(url)) onCollection(j, t0);   // v10.5.1: ?recent=1 / ?keys= / ?key= / ?player= answer with a few cards, never the whole collection
        else log('ignored a partial collection read (' + String(url).split('?')[1] + ')');
      } else if (method === 'GET' && path === '/api/holdings' && !/[?&]player=/.test(url || '')) {
        onHoldings(j, t0).catch(() => {});   // v14.6.0: passive /api/holdings capture (ignores /api/players/<id>/holdings)
      } else if (method === 'GET' && path === '/api/versions') {
        onVersions(j);   // v14.6.0: passive /api/versions metadata cache
      } else if (method === 'GET' && path === '/api/market/item') {
        try {
          const it = new URL(url, location.href).searchParams.get('item');
          const q = aucQuoteFrom(it, j);
          S.pageItem = { item: it, q, buys: Array.isArray(j && j.buys) ? j.buys : null, mine: j && j.mine ? j.mine : null, at: Date.now(), seq: ((S.pageItem && S.pageItem.seq) || 0) + 1 };
          if (q && it) { const m = aucQuoteMem(); m[it] = q; aucQuoteSave(); try { aucDemNoteSales(it, q.sales); aucDemSave(); } catch (_) {} }
          if (it && j && Array.isArray(j.buys)) { try { ordBookIngest(it, j); } catch (_) {} }
        } catch (_) {}
      } else if (method === 'GET' && path === '/api/market/prices') {
        try {
          const px = aucPx(), t = Date.now(), n = (y) => (typeof y === 'number' && isFinite(y) ? y : null);
          for (const [k, v] of Object.entries(j)) if (v && typeof v === 'object') { px.set(k, { est: n(v.est), sold: n(v.sold), sales: n(v.sales) || 0, at: t }); try { aucDemNoteSales(k, n(v.sales) || 0, t); } catch (_) {} }
          try { aucDemSave(); } catch (_) {}
        } catch (_) {}
      } else if (method === 'GET' && path === '/api/market/sellable') {
        try { const u = new URL(url, location.href); if (Array.isArray(j.items)) S.sellable = { items: j.items, sort: u.searchParams.get('sort') || 'orders', page: Number(j.page) || 1, pages: Number(j.pages) || 1, at: Date.now(), seq: ((S.sellable && S.sellable.seq) || 0) + 1 }; } catch (_) {}
      } else if (method === 'GET' && path === '/api/gallery/progress' && !/[?&]player=/.test(url || '')) {
        onProgress(j);
      } else if (method === 'GET' && path === '/api/status') {
        if (j.sell && j.sell.rarities) S.sellCfg = j.sell;
        if (j.modifiers || j.shownOdds) { S.modOdds = j.modifiers || S.modOdds; S.shownOdds = j.shownOdds || S.shownOdds; S.vt = null; S.evDirty = true; }
      } else if (method === 'GET' && path === '/api/packs' && Array.isArray(j)) {
        S.packs = j; paint();
      } else if (method === 'GET' && path === '/api/signed' && Array.isArray(j)) {
        ingestSignedList(j);
      } else if (method === 'GET' && /^\/api\/packs\/[^/]+\/cards$/.test(path) && j && Array.isArray(j.cards)) {
        const pid = decodeURIComponent(path.split('/')[3]);
        ingestPackChances(pid, j.cards);
      } else if (method === 'GET' && path === '/api/wallet' && typeof j.balance === 'number') S.wallet = j;
      else if (method === 'GET' && path === '/api/market' && Array.isArray(j.items)) onMarketList(j);
      else if (method === 'GET' && path === '/api/poll' && j.wallet && typeof j.wallet.balance === 'number') S.wallet = j.wallet;   // v10: since Dec 11 the site's own poll carries the wallet (cap, refill rate)
      else if (method === 'POST' && path === '/api/daily-orbs' && j.wallet) { S.wallet = j.wallet; log('daily orbs claimed'); }
    });
  }

  // ───────────────────────── page helpers ─────────────────────────
  const packInfo = (id) => (S.packs || []).find((p) => p.id === id) || (KNOWN[id] ? { id, ...KNOWN[id] } : null);
  const carousel = () => $('[data-tour="packs"]') || $('button[aria-label="Next pack"]')?.closest('div')?.parentElement || null;
  const onHome = () => location.pathname === '/' && !!carousel();
  const signedIn = () => !!$('[data-wallet]');
  const signedOutUi = () => !$('[data-wallet]') && !!$('a[href="/auth"]');
  const packDialog = () => $$('[role="dialog"][aria-modal="true"]').find((d) => (S.packs || []).some((p) => p.name === d.getAttribute('aria-label')) || $('[aria-label^="Tear open"]', d) || byText(d, 'button', /^(Skip|Done|Flip all)$/));   // v9.4: the new multi-card reveal shows only "Flip all" until the cards are flipped
  const otherDialog = () => $$('[role="dialog"]').some((d) => d !== packDialog() && shown(d) && !d.closest('#' + HUD_ID));
  const toast = () => txt($('[role="alert"]') || $('[class*="_toast_"]'));
  const packBtn = (name) => $$('button[aria-label]', carousel() || document).find((b) => b.getAttribute('aria-label') === name);
  const selectedName = () => txt($('[class*="_pack-info_"] h2') || carousel()?.parentElement?.querySelector('h2'));
  const isFront = (name) => selectedName() === name || /(^|\s)_front_/.test(packBtn(name)?.parentElement?.className || '');
  const openBtn = () => byText(document, 'button', /^Open\s*·/);
  // v9.5: Rules/TOS agreement box (site Dec 11 2026): role=dialog with "I agree to the Rules" + "I agree to the Terms of Service…" checkboxes and a
  // Continue button; #container gets `inert` until you agree. The opener never interacts with it.
  const AGREE_RE = /I agree to the (Rules|Terms of Service)/i;
  function agreeGate() {
    return $$('[role="dialog"]').some((d) => !d.closest('#' + HUD_ID) && shown(d) && AGREE_RE.test(txt(d)) && $$('input[type="checkbox"]', d).length >= 1);
  }
  const AGREE_ERR_RE = /\b(agree|agreement|accept)\b.*\b(rules|terms|tos)\b|\b(rules|terms|tos)\b.*\b(agree|accept)/i;
  const inMaintenance = () => /maintenance/i.test(document.title || '') && !carousel();
  const isTradePack = (p) => !!p && (p.tradeIn === true || /trade[\s_-]?in/i.test(String(p.id || '') + ' ' + String(p.name || '')));
  function balance() {
    const t = txt($('[data-wallet]')).replace(/[^\d]/g, '');
    return t ? Number(t) : S.wallet ? Math.floor(S.wallet.balance) : null;
  }
  // v9.5 orb-cap guard. Refill stops at the cap ("Orbs refill over time to 5,000", site tour text Dec 11 2026); every orb of regen
  // past it is lost. Default 5000, replaced by wallet.cap from the site's own /api/wallet reply when present. Once the balance
  // passes a guard line (70–80% of the cap, re-rolled every ~30–90 min) the opener treats the wallet as full: no breaks, keeps
  // opening even below the points floor, so the balance is pulled back down well before the cap.
  const ORB_CAP_DEFAULT = 5000;
  // v12.0.3: the 5,000 cap only limits passive regen. The site's wallet carries `pending` = regen still to come, so the regen-filled part is cap - pending
  // (claim and sale orbs don't count). Cap guard and nightly rest use this instead of the raw balance. Falls back to the balance when the field is missing.
  // v12.6.6: only used when the wallet reply has no pending field (regen still to come). Tracks non-regen orbs (daily claim, sales) from balance changes:
  // a rise bigger than the possible refill is non-regen; spends take non-regen orbs first. Persisted in localStorage so a reload keeps it.
  const RG_LS = 'gdao:regentrack:v1';
  function regenTrackFallback(bal, now = Date.now()) {
    let t = S.rgTrack;
    if (!t) { try { t = JSON.parse(localStorage.getItem(RG_LS) || 'null'); } catch (_) { t = null; } if (!t || typeof t.non !== 'number') t = { non: 0, bal: null, at: 0 }; S.rgTrack = t; }
    const rate = refillPerHour() > 0 ? refillPerHour() : 1200;
    if (t.bal != null) {
      const d = bal - t.bal;
      if (d > 0) { const maxRegen = rate * Math.max(0, now - t.at) / 3600e3 + 3; if (d > maxRegen) t.non += d - maxRegen; }
      else if (d < 0) t.non = Math.max(0, t.non + d);   // spends take non-regen orbs first
    }
    t.non = Math.max(0, Math.min(t.non, bal));
    t.bal = bal; t.at = now;
    try { localStorage.setItem(RG_LS, JSON.stringify(t)); } catch (_) {}
    return Math.min(bal - t.non, orbCap());
  }
  function regenBal(bal = balance()) {
    const w = S.wallet;
    if (bal != null && (!w || typeof w.pending !== 'number' || !(Number(w.cap) > 0))) return regenTrackFallback(bal);
    if (bal == null || !w || typeof w.pending !== 'number' || !(Number(w.cap) > 0)) return bal;
    const el = Math.max(0, (Date.now() - Date.parse(w.at || '')) / 3600e3) || 0;
    const left = Math.max(0, w.pending - el * (Number(w.perHour) || 0));
    const r = Math.min(bal, Math.round(Number(w.cap) - left));
    try { const t = { non: Math.max(0, bal - r), bal, at: Date.now() }; S.rgTrack = t; localStorage.setItem(RG_LS, JSON.stringify(t)); } catch (_) {}
    return r;
  }
  function orbCap() { const c = S.wallet && Number(S.wallet.cap); return c > 0 ? c : ORB_CAP_DEFAULT; }
  function capGuardLine(now = Date.now()) {
    if (!S.capGuard || now > S.capGuard.until) S.capGuard = { f: rnd(0.70, 0.80), until: now + rnd(30, 90) * 60e3 };
    let base = Math.round(orbCap() * S.capGuard.f);
    // v12.6: sale proceeds are not regen orbs and never stop regen, so pending auction payouts no longer lower the guard line (v10.6 did)
    return S.tgt ? Math.max(base, tgtLine()) : base;   // v10.5: saving for an Exchange listing raises the line to price + keep (≤ 4,850)
  }
  const refillPerHour = () => { const w = S.wallet; return (w && Number(w.perHour)) > 0 ? Number(w.perHour) : 0; };
  // v10: near the cap = past the guard line, or the balance plus ~30 min of refill would reach 90% of the cap
  function nearCap() {
    const b = regenBal(balance()); if (b == null) return false;
    if (b >= capGuardLine()) return true;
    if (S.tgt) return false;   // v10.5: while saving, the 4,900 projection in tgtCheck() replaces the 90% look-ahead
    const rate = refillPerHour();
    return rate > 0 && b + rate * 0.5 >= orbCap() * 0.9;
  }
  function orbEta(target) {
    const w = S.wallet, bal = balance();
    if (bal == null || bal >= target) return 0;
    if (!w || !w.perHour) return null;
    return ((target - bal) / (bal < w.cap ? w.perHour : (w.slowPerHour || w.perHour))) * 3600e3;
  }
  // v10: pointer travel + off-centre click. The pointer drifts to the button along a curved, jittery path (pointermove/mousemove/over events), dwells,
  // presses for 45–130 ms, then releases. Synthetic like every other event here; it only changes WHERE and WHEN the site sees the pointer.
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const MOUSE = { x: null, y: null, moves: 0 };
  // v13.0.0: Anti-repeat sporadic timing & navigation engine (zero performance loss, zero extra API calls).
  function sporadicPick(key, items, rng = Math.random) {
    if (!Array.isArray(items) || !items.length) return { idx: -1, item: undefined };
    if (items.length === 1) return { idx: 0, item: items[0] };
    if (!S.lastPick) S.lastPick = {};
    const prev = S.lastPick[key];
    const cands = [];
    let totalW = 0;
    for (let i = 0; i < items.length; i++) {
      if (i === prev) continue;
      const w = (items[i] && typeof items[i] === 'object' && typeof items[i].w === 'number' && items[i].w > 0) ? items[i].w : 1;
      totalW += w;
      cands.push({ i, item: items[i], w });
    }
    let r = rng() * totalW, chosen = cands[cands.length - 1];
    for (const c of cands) { r -= c.w; if (r <= 0) { chosen = c; break; } }
    S.lastPick[key] = chosen.i;
    return { idx: chosen.i, item: chosen.item };
  }
  function nonRepeatGap(key, minMs, maxMs, rng = Math.random) {
    if (!(maxMs > minMs)) return Math.round(minMs);
    const span = maxMs - minMs;
    const buckets = [
      { lo: minMs, hi: minMs + span * 0.30, w: 1 },
      { lo: minMs + span * 0.30, hi: minMs + span * 0.68, w: 1.15 },
      { lo: minMs + span * 0.68, hi: maxMs, w: 1 },
    ];
    const { item: b } = sporadicPick('gap:' + key, buckets, rng);
    const jitter = (rng() - 0.5) * Math.min(800, span * 0.06);
    return Math.round(clamp(b.lo + rng() * (b.hi - b.lo) + jitter, minMs, maxMs));
  }
  function sporadicOrder(key, list, rng = Math.random) {
    const arr = Array.isArray(list) ? list.slice() : [];
    if (arr.length <= 1) return arr;
    if (!S.lastOrder) S.lastOrder = {};
    const prev = S.lastOrder[key];
    const sig = (a) => a.map((x) => (Array.isArray(x) ? x.join(':') : String(x))).join('|');
    for (let tries = 0; tries < 8; tries++) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
      }
      const k = sig(copy);
      if (k !== prev) { S.lastOrder[key] = k; return copy; }
    }
    const alt = arr.slice();
    if (sig(alt) === prev) { const t = alt[0]; alt[0] = alt[1]; alt[1] = t; }
    S.lastOrder[key] = sig(alt);
    return alt;
  }
  function pointIn(el) {
    const r = el.getBoundingClientRect();
    // v13.0.0: never click the exact same inner quadrant twice in a row (avoids dead-center clustering)
    const quads = [
      { x0: 0.18, x1: 0.44, y0: 0.18, y1: 0.44 },
      { x0: 0.56, x1: 0.82, y0: 0.18, y1: 0.44 },
      { x0: 0.18, x1: 0.44, y0: 0.56, y1: 0.82 },
      { x0: 0.56, x1: 0.82, y0: 0.56, y1: 0.82 },
    ];
    const { item: q } = sporadicPick('clickQuad', quads);
    const fx = q.x0 + Math.random() * (q.x1 - q.x0);
    const fy = q.y0 + Math.random() * (q.y1 - q.y0);
    return { x: r.left + r.width * fx, y: r.top + r.height * fy };
  }
  async function hmove(to) {
    passGuard();
    const W = window.innerWidth || 1200, H = window.innerHeight || 800;
    if (MOUSE.x == null) { MOUSE.x = rnd(0.15, 0.85) * W; MOUSE.y = rnd(0.15, 0.85) * H; }
    const from = { x: MOUSE.x, y: MOUSE.y }, dist = Math.hypot(to.x - from.x, to.y - from.y);
    const n = clamp(Math.round(6 + dist / 90 + rnd(0, 5)), 6, 26);
    const c = { x: (from.x + to.x) / 2 + rnd(-1, 1) * dist * 0.18, y: (from.y + to.y) / 2 + rnd(-1, 1) * dist * 0.18 };
    const pts = [];
    for (let i = 1; i <= n; i++) {
      const t = i / n, e = t * t * (3 - 2 * t), a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, d = e * e;
      pts.push({ x: a * from.x + b * c.x + d * to.x + (i < n ? rnd(-1.2, 1.2) : 0), y: a * from.y + b * c.y + d * to.y + (i < n ? rnd(-1.2, 1.2) : 0), e });
    }
    if (dist > 300 && Math.random() < 0.25) { const dx = (to.x - from.x) / dist, dy = (to.y - from.y) / dist, o = rnd(6, 16); pts.splice(n - 1, 0, { x: to.x + dx * o, y: to.y + dy * o, e: 0.9 }); }   // small overshoot, then back
    let last = null;
    for (const p of pts) {
      const tgt = (typeof document.elementFromPoint === 'function' && document.elementFromPoint(p.x, p.y)) || document.body;
      const o = { bubbles: true, cancelable: true, composed: true, clientX: p.x, clientY: p.y, buttons: 0 };
      try {
        if (tgt !== last) { tgt.dispatchEvent(new MouseEvent('mouseover', o)); tgt.dispatchEvent(new MouseEvent('mouseenter', { ...o, bubbles: false })); last = tgt; }
        tgt.dispatchEvent(new (window.PointerEvent || MouseEvent)('pointermove', { ...o, pointerId: 1, pointerType: 'mouse', isPrimary: true }));
        tgt.dispatchEvent(new MouseEvent('mousemove', o));
      } catch (_) {}
      MOUSE.moves++;
      await sleep(rnd(7, 24) * (1.5 - p.e));
    }
    MOUSE.x = to.x; MOUSE.y = to.y;
  }
  // returns true if the click was made. `guard` is re-checked right before pressing (the page may have changed while the pointer travelled)
  // v10.5: the opener never presses any Trade-in control (the site's "Trade in duplicates" loses points; see panel)
  const BANNED_CONTROL_RE = /^(Trade in\b|Sell duplicates\b|Sell all\b|Sell\s+[\d,]+\s+to\s+buy\s+orders?\b)|Trade in (duplicates|custom)/i;
  const isTradeInControl = (el) => { try { const t = String(el.innerText || el.textContent || (el.getAttribute && el.getAttribute('aria-label')) || '').replace(/\s+/g, ' ').trim(); return BANNED_CONTROL_RE.test(t); } catch (_) { return false; } };
  async function hpress(el, guard) {
    passGuard();
    if (!el) return false;
    if (isTradeInControl(el)) { warn('refused to press a banned control'); S.tradeInRefused = (S.tradeInRefused || 0) + 1; return false; }
    S.lastPressAt = Date.now();
    if (cfg.humanPace === false) { if (guard && !guard()) return false; press(el); return true; }
    await hmove(pointIn(el));
    await sleep(rnd(50, 220));
    if (!el.isConnected || el.disabled || (guard && !guard())) return false;
    const pt = pointIn(el);
    await press(el, pt, true);
    return true;
  }
  function press(el, pt, hold) {
    passGuard();
    const r = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, composed: true, clientX: pt ? pt.x : r.left + r.width / 2, clientY: pt ? pt.y : r.top + r.height / 2, button: 0 };
    const P = window.PointerEvent || window.MouseEvent;
    el.dispatchEvent(new P('pointerdown', { ...o, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 1 }));
    el.dispatchEvent(new MouseEvent('mousedown', { ...o, buttons: 1 }));
    const up = () => {
      el.dispatchEvent(new P('pointerup', { ...o, pointerId: 1, pointerType: 'mouse', isPrimary: true }));
      el.dispatchEvent(new MouseEvent('mouseup', o));
      if (pt && !el.disabled) el.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 })); else el.click();   // v10: the click carries the pointer position
    };
    if (hold) return new Promise((res) => setTimeout(() => { try { up(); } catch (_) {} res(); }, rnd(45, 130))); up();   // v10: a real press lasts ~45–130 ms
  }
  function freePacks() {
    const now = Date.now();
    return (S.packs || [{ id: 'daily', name: 'Daily', price: 0, daily: true }])
      .filter((p) => !p.retired && !p.price && (p.daily || p.once) && !isTradePack(p) && (!p.from || Date.parse(p.from) <= now) && (!p.until || Date.parse(p.until) > now))
      .sort((a, b) => Number(!!b.once) - Number(!!a.once));
  }
  const paidPacks = () => (S.packs || []).filter((p) => p.price > 0 && packLive(p) && !isTradePack(p));

  // === BEGIN v8 pick ===
  // v10.1: how ready signed cards enter the pick. 'off' (default, points mode): display-only. 'safe': SIGNED_P_PRIOR × availability of the extra signed points. 'full': old best case (every hit is signed).
  const SIGNED_P_PRIOR = 0.05;          // unverified chance that a pull of a card with ready copies comes out signed (server-side roll)
  const SIGNED_HORIZON_H = 0.5;         // hours until our own hit lands; copies others claim in that time are lost
  const SAVE_WAIT_MAX_MS = 6 * 3600e3;  // saving for a pricier pack gives up after this and opens the best affordable pack instead
  // v9.3: one definition of "this pack can be opened right now": not retired, started (from) and not past its until time.
  function packLive(p, now = Date.now()) { return !!p && !p.retired && (!p.until || Date.parse(p.until) > now) && (!p.from || Date.parse(p.from) <= now); }
  const SIGNED_LAMBDA = 5;                 // pack score = pts/orb + λ × signed EV/orb (official first-copy score)
  const BALANCED_FLOOR = 0.65;             // Balanced: at most ~35% pts/orb loss vs Easy & Medium
  // v9.5.1: refreshed to the Dec 11 odds (66.13/20.5/10.2/2.8/0.3/0.07, Extreme mythic 0.08). Only used until a pack's card list has been read.
  const PACK_PTS = { 'easy-medium': 0.478117, 'hard-insane': 0.478117, 'demon': 0.4627, 'extreme': 0.378066, 'list': 0.340161, 'challenge': 0.270903, 'udl': 0.2602153, 'top10': 0.0922014 };
  const CHANCE_MAX_AGE = 8 * 60e3;       // Human pacing off (and v8.0–8.5 default)
  const SIGNED_POLL_MS = 60e3;            // Human pacing off. On: 120–180s, or 20–40s in the daily drop window.

  const fromPollIds = new Set();
  const fromPollJitter = new Map();
  function randn() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function logNormalBetween(min, max) {
    const lnMin = Math.log(min), lnMax = Math.log(max);
    const mu = (lnMin + lnMax) / 2, sigma = (lnMax - lnMin) / 4;
    const x = Math.exp(mu + sigma * randn());
    return Math.min(max, Math.max(min, x));
  }
  function utcMidnight(now) {
    const d = new Date(now);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0);
  }
  function inDailyDropWindow(now = Date.now()) {
    const mid = utcMidnight(now);
    const inWin = (m) => now >= m - 30e3 && now < m + 5 * 60e3;
    return inWin(mid) || inWin(mid + 864e5) || inWin(mid - 864e5);
  }
  function nextUtcMidnight(now = Date.now()) {
    const mid = utcMidnight(now);
    return now <= mid + 5 * 60e3 ? mid : mid + 864e5; // still in/after today's window → today's midnight; else tomorrow
  }
  function nextSignedDelay(now = Date.now()) {
    if (cfg.humanPace === false) return SIGNED_POLL_MS;
    if (inDailyDropWindow(now)) return rnd(20e3, 40e3);
    if (restActive(now)) return rnd(10 * 60e3, 16 * 60e3);   // v10.4
    const winStart = nextUtcMidnight(now) - 30e3;
    const normal = releaseActive(now) ? rnd(45e3, 75e3) : rnd(120e3, 180e3); // v9: copies of a card we want are being released → look more often
    if (winStart > now && winStart - now < normal) return Math.max(0, winStart - now) + rnd(0, 1000);
    return normal;
  }
  // v9 release-rate estimate: every signed poll records `left` per run; copies released and pulled show up as left going down
  function trackReleases(list, now = Date.now()) {
    const H = S.relHist || (S.relHist = {});
    for (const e of list || []) {
      if (!e || !e.card) continue;
      const k = readyKey(e), a = H[k] || (H[k] = []);
      if (!a.length || a[a.length - 1].left !== e.left || now - a[a.length - 1].t > 10 * 60e3) a.push({ t: now, left: e.left, ready: e.ready || 0 });
      while (a.length > 2 && now - a[0].t > 60 * 60e3) a.shift();
    }
  }
  // copies per hour that left the pool over the last hour (≈ releases when ready stays 0)
  function releaseRate(e, now = Date.now()) {
    const a = (S.relHist || {})[readyKey(e)]; if (!a || a.length < 2) return 0;
    const first = a[0], last = a[a.length - 1], dt = (last.t - first.t) / 3600e3;
    return dt > 0.05 && first.left > last.left ? (first.left - last.left) / dt : 0;
  }
  // v10.1: copies per hour leaving the pool, or null when the poll history is too short to say
  function claimRateOf(e, now = Date.now()) {
    const a = (S.relHist || {})[readyKey(e)]; if (!a || a.length < 2) return null;
    const dt = (a[a.length - 1].t - a[0].t) / 3600e3;
    if (!(dt >= 0.05)) return null;
    return Math.max(0, (a[0].left - a[a.length - 1].left) / dt);
  }
  function releaseActive(now = Date.now()) {
    for (const e of S.signedList || []) {
      if (!entryLive(e, now) || !(e.left > 0)) continue;
      const inPack = (S.packs || []).some((p) => packLive(p, now) && S.cardChance[p.id]?.[e.card?.key] > 0);
      if (!inPack) continue;
      const a = (S.relHist || {})[readyKey(e)];
      if (a && a.length >= 2 && a[a.length - 1].left < a[0].left && now - a[a.length - 1].t < 15 * 60e3) return true;
    }
    return false;
  }
  function signedPollMinGap(now = Date.now()) {
    if (cfg.humanPace === false) return SIGNED_POLL_MS;
    if (inDailyDropWindow(now)) return 20e3;
    if (restActive(now)) return 8 * 60e3;   // v10.4: resting — a sleeper's tab is not polling every 2 minutes
    return releaseActive(now) ? 45e3 : 120e3;
  }
  function rollChanceEvery() {
    S.chanceEvery = rnd(10 * 60e3, 15 * 60e3);
    return S.chanceEvery;
  }
  function chanceMaxAge() {
    if (cfg.humanPace === false) return CHANCE_MAX_AGE;
    return S.chanceEvery > 0 ? S.chanceEvery : rollChanceEvery();
  }
  function isSignedPickUrgent() {
    const pick = S.pick;
    if (!pick || !pick.id) return false;
    if (pick.chase) return true;
    const now = Date.now();
    const stock = (S.signedList || []).filter((e) => entryInStock(e, 'ready', now));
    if (!stock.length) return false;
    const pack = (S.packs || []).find((p) => p.id === pick.id) || pick;
    const ev = packSignedEV(pack, stock, S.cardChance, cfg.mode === 'hunt' ? cfg.huntTarget : '');
    return ev.cards.some((c) => (c.ready || 0) > 0);
  }
  function openPaceDelay(pack, opts) {
    if (cfg.humanPace === false) return opts && opts.free ? rnd(1500, 2500) : rnd(1500, 2600);
    if (isSignedPickUrgent()) {
      const ms = rnd(1000, 3000);
      S.nextAt = Date.now() + ms;
      return ms;
    }
    { const ab = startAwayBreak(Date.now()); if (ab) return ab; }
    if (S.opensUntilBreak == null) S.opensUntilBreak = Math.round(rnd(25, 60));
    S.opensUntilBreak--;
    let ms;
    if (S.opensUntilBreak <= 0 && nearCap()) { S.opensUntilBreak = Math.round(rnd(3, 8)); }   // v9.5: never rest with a nearly full wallet
    if (S.opensUntilBreak <= 0) {
      S.opensUntilBreak = Math.round(rnd(25, 60));
      ms = rnd(20e3, 90e3);
      setStatus(`Taking a short break (${fmtDur(ms)})…`, 'idle');
    } else {
      S.tempo = clamp((S.tempo || 1) * Math.exp(randn() * 0.06), 0.8, 1.5);   // v10: slow drift in speed, like attention/fatigue
      ms = logNormalBetween(1500, 4000) * S.tempo;
      if (Math.random() < 0.06) ms += rnd(6e3, 20e3);                        // occasional "looked away for a moment"
    }
    S.nextAt = Date.now() + ms;
    return ms;
  }
  // ───── v10.4: nightly rest (David, Dec 14 2026: "reduce it, not by a ton"; default 10% → ~10% fewer orbs a day) ─────
  // Why this works: David's spend is refill-limited (refill 1,200 orbs/h × 24 + 3,000 daily claim ≈ 31.8k/day, which matches his mint times), so the only way to spend less
  // is to let refill go unused. Refill stops at the 5,000 cap (just ~100/h slower accrual above it), so a rest only costs orbs once the wallet is full. One long
  // block at night: start 23:00–03:00 local (centre 01:00), length = time to fill the wallet from its balance at the start + the extra hours that cut the chosen % of a day's
  // orbs (a per-night factor 0.75–1.25 makes the days uneven). Persisted in localStorage, so a reload mid-rest stays resting. The cap guard does NOT apply inside the window;
  // outside it nothing changes. Ends by the clock only (never needs a click) and the loop always resumes. Daily orbs/free packs reset at 00:00 UTC (19:00 ET), outside the window;
  // any free pack with an expiry inside the window is claimed before the rest starts or, if it shows up later, claimed during the rest.
  const REST_LS = 'gdao:rest';
  const REST_CENTER_H = 25;                 // window start, hours after the local midnight of the evening's date (25 = 01:00 next morning)
  const REST_JITTER_H = 2;                  // ± hours → starts between 23:00 and 03:00 local
  const REST_MIN_H = 2, REST_MAX_H = 12;    // hard limits on a window; a stored window longer than this is discarded
  const REST_DAILY_ORBS = 3000;             // daily claim at max streak (1,000 + 200/day up to 3,000); used only to size a day's orb income
  const REST_RATE_DEFAULT = 1200, REST_SLOW_DEFAULT = 100;   // used until the site's own wallet reply gives perHour / slowPerHour
  const REST_FACTOR_LO = 0.75, REST_FACTOR_HI = 1.25;        // per-night multiplier on the target cut (mean 1.0)
  const restPct = () => { const v = Number(cfg.restPct); return v === 10 || v === 15 || v === 20 ? v : 0; };
  function restLoad() { try { const o = JSON.parse(localStorage.getItem(REST_LS) || 'null'); return o && typeof o === 'object' ? o : null; } catch (_) { return null; } }
  function restSave() { try { localStorage.setItem(REST_LS, JSON.stringify(S.rest || null)); } catch (_) {} }
  function restSane(r, now) {
    if (!r || !Number.isFinite(r.startAt)) return null;
    if (r.state === 'planned') return Number.isFinite(r.factor) && r.startAt - now < 4 * 864e5 ? r : null;
    if (r.state === 'resting') return Number.isFinite(r.endAt) && r.endAt > r.startAt && r.endAt - r.startAt <= (REST_MAX_H + 0.5) * 3600e3 && r.endAt - now <= (REST_MAX_H + 0.5) * 3600e3 ? r : null;
    return null;
  }
  const REST_END_LO = 0.80, REST_END_HI = 0.85, REST_HARD_FRAC = 0.88;   // v14.4.0: jittered 80-85% wake (4,000-4,250), hard stop 88% (4,400)
  const NIGHT_REST_SCHED_V = 1440;
  const NIGHT_REST_START_H = 23, NIGHT_REST_END_H = 7;                   // 23:00 - 07:00 ET night block (480 min)
  const NIGHT_REST_WIN_MIN = 60, NIGHT_REST_WIN_MAX = 180;               // 60-180 min per window
  const NIGHT_REST_TOTAL_MIN = 180, NIGHT_REST_TOTAL_MAX = 390;          // 3.0-6.5h total planned rest per night
  const NIGHT_REST_GAP_MIN = 45;                                         // >= 45 min awake between windows
  const NIGHT_REST_LAST_START = 390;                                     // 05:30 AM ET (390 min after 23:00 ET)
  const NIGHT_REST_ENDCAP_LO = 455, NIGHT_REST_ENDCAP_HI = 475;          // 06:35-06:55 AM ET
  const NIGHT_REST_MIN_RUNWAY_MS = 15 * 60e3;                            // skip starting a window if < 15 min before wake line
  function restSeededRng(seedStr) {
    let h = 2166136261 >>> 0;
    const str = String(seedStr || '');
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    let a = h >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function nightRestEtInfo(now = Date.now()) {
    const p = ptNyParts(now);
    const pad2 = (x) => String(x).padStart(2, '0');
    let y = p.year, m = p.month, d = p.day;
    let inNight = false, minOfNight = -1;
    if (p.hour >= NIGHT_REST_START_H) {
      inNight = true;
      minOfNight = (p.hour - NIGHT_REST_START_H) * 60 + p.minute;
    } else if (p.hour < NIGHT_REST_END_H) {
      inNight = true;
      const prev = new Date(Date.UTC(y, m - 1, d) - 864e5);
      y = prev.getUTCFullYear(); m = prev.getUTCMonth() + 1; d = prev.getUTCDate();
      minOfNight = (p.hour + 1) * 60 + p.minute;
    }
    const nightKey = y + '-' + pad2(m) + '-' + pad2(d);
    const baseUtc = ptNyToUtc(y, m, d, NIGHT_REST_START_H, 0);
    return { nightKey, inNight, minOfNight, baseUtc };
  }
  function nightRestFmtMin(m) {
    const tot = ((23 * 60) + Math.floor(m)) % (24 * 60);
    return String(Math.floor(tot / 60)).padStart(2, '0') + ':' + String(tot % 60).padStart(2, '0');
  }
  function nightRestGenerate(nightKey, rng = null) {
    const R = typeof rng === 'function' ? rng : restSeededRng('night:' + nightKey + ':v' + NIGHT_REST_SCHED_V);
    const endCap = Math.round(NIGHT_REST_ENDCAP_LO + R() * (NIGHT_REST_ENDCAP_HI - NIGHT_REST_ENDCAP_LO));
    const rc = R();
    const count = rc < 0.20 ? 1 : rc < 0.80 ? 2 : 3;   // weighted toward 2 windows
    const maxFeasibleTotal = Math.min(NIGHT_REST_TOTAL_MAX, count * NIGHT_REST_WIN_MAX, endCap - (count - 1) * NIGHT_REST_GAP_MIN);
    const minFeasibleTotal = Math.max(NIGHT_REST_TOTAL_MIN, count * NIGHT_REST_WIN_MIN);
    const targetTotal = Math.round(minFeasibleTotal + R() * Math.max(0, maxFeasibleTotal - minFeasibleTotal));
    for (let attempt = 0; attempt < 80; attempt++) {
      const durs = [];
      let rem = targetTotal;
      let ok = true;
      for (let i = 0; i < count; i++) {
        const left = count - 1 - i;
        const lo = Math.max(NIGHT_REST_WIN_MIN, rem - left * NIGHT_REST_WIN_MAX);
        const hi = Math.min(NIGHT_REST_WIN_MAX, rem - left * NIGHT_REST_WIN_MIN);
        if (hi < lo) { ok = false; break; }
        const dur = i === count - 1 ? rem : Math.round(lo + R() * (hi - lo));
        durs.push(dur);
        rem -= dur;
      }
      if (!ok || durs.length !== count) continue;
      const slack = endCap - targetTotal - (count - 1) * NIGHT_REST_GAP_MIN;
      if (slack < 0) continue;
      const weights = []; let wSum = 0;
      for (let i = 0; i <= count; i++) { const w = R() + 0.05; weights.push(w); wSum += w; }
      const extras = weights.map((w) => Math.floor((w / wSum) * slack));
      let cur = extras[0];
      const wins = [];
      for (let i = 0; i < count; i++) {
        const st = cur;
        const en = st + durs[i];
        if (st < 0 || st > NIGHT_REST_LAST_START || en > endCap) { ok = false; break; }
        wins.push({ start: st, end: en });
        cur = en + NIGHT_REST_GAP_MIN + (extras[i + 1] || 0);
      }
      if (ok && wins.length === count) return { k: nightKey, v: NIGHT_REST_SCHED_V, endCap, windows: wins };
    }
    return { k: nightKey, v: NIGHT_REST_SCHED_V, endCap, windows: [{ start: 35, end: 155 }, { start: 250, end: 370 }] };
  }
  function nightRestSchedule(now = Date.now()) {
    const info = nightRestEtInfo(now);
    const cur = S.rest && S.rest.nightSched;
    if (cur && cur.k === info.nightKey && cur.v === NIGHT_REST_SCHED_V && Array.isArray(cur.windows) && cur.windows.length >= 1) return { sched: cur, info };
    const sched = nightRestGenerate(info.nightKey);
    if (!S.rest || typeof S.rest !== 'object') S.rest = { state: 'planned', startAt: info.baseUtc + sched.windows[0].start * 60e3, factor: 1, flushed: false, lastEnd: 0, hist: [] };
    S.rest.nightSched = sched;
    restSave();
    return { sched, info };
  }
  function nightRestWindowsUtc(now = Date.now()) {
    const { sched, info } = nightRestSchedule(now);
    return { sched, info, list: sched.windows.map((w, idx) => ({ idx, start: w.start, end: w.end, startAt: info.baseUtc + w.start * 60e3, endAt: info.baseUtc + w.end * 60e3, key: info.nightKey + ':' + w.start })) };
  }
  function restSizing(bal0, factor, pct = restPct(), tgtFrac, delayMs) {
    const rate = refillPerHour() || REST_RATE_DEFAULT, cap = orbCap();
    const sp = S.wallet && Number(S.wallet.slowPerHour);
    const slow = sp >= 0 && sp < rate ? sp : Math.min(REST_SLOW_DEFAULT, rate / 2);
    const income = rate * 24 + REST_DAILY_ORBS;
    const b0 = Math.max(0, bal0);
    const fillH = Math.max(0, (cap - b0) / rate);
    const maxMs = clamp(NIGHT_REST_WIN_MAX * 60e3, REST_MIN_H * 3600e3, REST_MAX_H * 3600e3);
    const f = tgtFrac > 0 ? tgtFrac : rnd(REST_END_LO, REST_END_HI);
    const d = delayMs >= 0 ? delayMs : rnd(3, 10) * 60e3;
    const target = f * cap, hard = REST_HARD_FRAC * cap;
    const nearCap = b0 >= target;
    let ms = Math.max(0, (target - b0) / rate) * 3600e3;
    ms = Math.min(ms, Math.max(0, (hard - b0) / rate) * 3600e3, maxMs, REST_MAX_H * 3600e3);
    if (nearCap) ms = 0;
    return { ms, lenH: ms / 3600e3, fillH, wasteH: 0, cutOrbs: 0, rate, cap, slow, income, tgtFrac: f, delayMs: d, target, nearCap, maxMs };
  }
  function restPlanNext(now, lastEnd, hist) {
    const { sched, info, list } = nightRestWindowsUtc(now);
    const nextW = list.find((w) => w.endAt > now + NIGHT_REST_MIN_RUNWAY_MS) || list[0];
    const startAt = nextW ? Math.max(now + 60e3, nextW.startAt) : info.baseUtc + 864e5;
    const factor = rnd(REST_FACTOR_LO, REST_FACTOR_HI);
    return { state: 'planned', startAt, factor, flushed: false, lastEnd: lastEnd || 0, nightSched: sched, doneWins: {}, hist: Array.isArray(hist) ? hist.slice(-7) : [] };
  }
  function restActive(now = Date.now()) { const r = S.rest; return restPct() > 0 && !!r && r.state === 'resting' && now < r.endAt; }
  function restFinish(now, why) {
    const r = S.rest, hist = ((r && r.hist) || []).slice();
    const doneWins = (r && r.doneWins && typeof r.doneWins === 'object') ? { ...r.doneWins } : {};
    if (r && r.winKey) doneWins[r.winKey] = now;
    if (r && r.state === 'resting') hist.push({ s: r.startedAt || r.startAt, e: Math.min(now, r.endAt), len: +((Math.min(now, r.endAt) - (r.startedAt || r.startAt)) / 3600e3).toFixed(2), cut: 0, why: String(why || '') });
    const { sched, info, list } = nightRestWindowsUtc(now);
    const nextW = list.find((w) => !doneWins[w.key] && w.endAt > now + NIGHT_REST_MIN_RUNWAY_MS);
    const nextStart = nextW ? nextW.startAt : (info.baseUtc + 864e5);
    S.rest = { state: 'planned', startAt: nextStart, factor: rnd(REST_FACTOR_LO, REST_FACTOR_HI), flushed: false, lastEnd: now, nightSched: sched, doneWins, hist: hist.slice(-14) };
    restSave();
    S.nextAt = 0; S.breakUntil = 0;
    if (r && r.state === 'resting') { S.ordNextAt = 0; S.mktNextAt = 0; S.aucNextAt = 0; S.restWakePassAt = now; log('rest wake: scheduling an immediate Orders + Exchange / Buy-Now pass'); }
    log('rest ended (' + why + ') — resuming; next night rest around ' + fmtLocalTime(S.rest.startAt));
    setStatus('Back from rest', 'work');
  }
  function restUrgentClaim(now, r) {   // a free pack that expires before the window ends must be claimed now
    if ((r.urgentAfter || 0) > now) return false;
    try { return freePacks().some((p) => p.until && Date.parse(p.until) - now < (r.endAt - now) + 10 * 60e3 && packBtn(p.name) && (S.freeBackoff[p.id] || 0) <= now); } catch (_) { return false; }
  }
  function fmtLocalTime(ts) { try { return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch (_) { return ''; } }
  function nightRestBidBlock(now = Date.now(), winEndAt = null) {
    try {
      const bb = dayRestBidBlock(now, null, null);
      if (bb) return bb;
      if (winEndAt && S.aucSnipeWatchEnd > now && S.aucSnipeWatchEnd <= winEndAt) return 'waiting: imminent snipe';
      return '';
    } catch (_) { return ''; }
  }
  // null = no rest right now. Otherwise { ms } to wait, plus claim:true when free packs / daily orbs should be claimed first.
  function restGate(now = Date.now(), bal = regenBal(balance())) {
    if (!(restPct() > 0)) {
      if (S.rest && S.rest.state === 'resting') { log('nightly rest switched off — resuming'); restFinish(now, 'switched off'); }
      return null;
    }
    if (S.rest === undefined) S.rest = restLoad();
    const { sched, info, list } = nightRestWindowsUtc(now);
    let r = restSane(S.rest, now);
    if (!r) {
      S.rest = r = restPlanNext(now, S.rest && Number(S.rest.lastEnd) || 0, S.rest && S.rest.hist);
      restSave();
    }
    if (!r.doneWins || typeof r.doneWins !== 'object') r.doneWins = {};
    if (!r.nightSched || r.nightSched.k !== sched.k || r.nightSched.v !== NIGHT_REST_SCHED_V) { r.nightSched = sched; r.doneWins = {}; restSave(); }
    const rawBal = balance();
    if (r.state === 'resting') {
      if (!(r.tgtFrac > 0) || r.tgtFrac > REST_END_HI + 1e-9 || r.tgtFrac < REST_END_LO - 1e-9) {
        r.tgtFrac = rnd(REST_END_LO, REST_END_HI); r.capSeenAt = 0;
        const b0 = Number(r.bal0) >= 0 ? Number(r.bal0) : (bal != null ? bal : 150);
        const zz = restSizing(b0, r.factor, restPct(), r.tgtFrac, 0);
        const newEnd = (r.startedAt || r.startAt) + zz.ms;
        if (newEnd < r.endAt) r.endAt = newEnd;
        restSave();
      }
      if (bal != null && bal >= REST_HARD_FRAC * orbCap()) { restFinish(now, 'wallet near the cap (hard 88%) — ending before the cap'); return null; }
      if (bal != null && bal >= (r.tgtFrac > 0 ? r.tgtFrac : REST_END_LO) * orbCap()) { restFinish(now, 'regen reached wake target (' + Math.round(bal) + ' >= ' + Math.round((r.tgtFrac || REST_END_LO) * orbCap()) + ')'); return null; }
      // v14.4.0: zero-loss order-backed & live-bid safe night rest
      const bb = nightRestBidBlock(now, r.endAt);
      if (bb) { restFinish(now, bb.replace(/^waiting: /, '')); return null; }
      { const ob = dayRestOpenBuys(); if (ob != null && ob.length === 0 && cfg.orders !== false && dayRestEligibleSpecs() > 0) { restFinish(now, 'open buy orders filled (0 open) — replenishing'); return null; } }   // v14.5.0 (N1)
      if (rawBal != null && r.sessBal != null && rawBal < r.sessBal - 1) { restFinish(now, 'balance dropped (buy order filled) — replenishing'); return null; }
      if (rawBal != null) r.sessBal = Math.max(r.sessBal == null ? rawBal : r.sessBal, rawBal);
      if (now >= r.endAt) { restFinish(now, 'window complete, before the cap'); return null; }
      // v14.5.0 (N2b): one jittered check-in inside rest windows > 90 min (60-90 min in) for 1 Orders read
      if (!r.checkInDone && r.endAt - (r.startedAt || now) > 90 * 60e3) {
        if (!(r.checkInAt > 0)) { r.checkInAt = (r.startedAt || now) + Math.round(rnd(60, 90) * 60e3); restSave(); }
        if (now >= r.checkInAt && now < r.endAt - 15 * 60e3) { r.checkInDone = true; restSave(); S.ordNextAt = now; return { ms: 0, claim: false, checkIn: true }; }
      }
      S.nextAt = r.endAt;
      return { ms: Math.min(r.endAt - now, rnd(15e3, 30e3)), claim: restUrgentClaim(now, r), resting: true };
    }
    if (!info.inNight) return null;
    const win = list.find((w) => now >= w.startAt && now < w.endAt && !r.doneWins[w.key]);
    if (!win) return null;
    const bb = nightRestBidBlock(now, win.endAt);
    if (bb) { r.lastWhy = bb; return null; }
    { const og = dayRestOrdersGate(rawBal); if (!og.ok) { r.lastWhy = og.why; return null; } }   // v14.5.0 (N1): night rest must be order-backed
    if (!(S.mine && !S.mine.bad && now - S.mine.at < 15 * 60e3)) { S.ordNextAt = Math.min(S.ordNextAt || Infinity, now + 5e3); r.lastWhy = 'waiting: fresh Orders read before rest'; return null; }   // v14.5.0 (N2a)
    const tgtFrac = rnd(REST_END_LO, REST_END_HI);
    const z = restSizing(bal == null ? 150 : bal, r.factor || 1, restPct(), tgtFrac, 0);
    if (z.nearCap || z.ms < NIGHT_REST_MIN_RUNWAY_MS) { r.lastWhy = 'waiting: regen near wake target (' + (bal == null ? '?' : Math.round(bal)) + ')'; return null; }
    const endAt = Math.min(win.endAt, now + z.ms);
    if (endAt - now < NIGHT_REST_MIN_RUNWAY_MS) { r.doneWins[win.key] = now; restSave(); return null; }
    if (now - win.startAt < 90 * 60e3 && oddsBoosted()) return null;
    if (!r.flushed && (!r.armedAt || now - r.armedAt < 20 * 60e3)) { if (!r.armedAt) { r.armedAt = now; restSave(); } return { ms: 0, claim: true, preStart: true }; }
    Object.assign(r, { state: 'resting', winKey: win.key, startAt: win.startAt, startedAt: now, endAt, v112: true, tgtFrac, delayMs: 0, bal0: bal == null ? 150 : bal, sessBal: rawBal, lenH: +((endAt - now) / 3600e3).toFixed(2), cutOrbs: 0, lastWhy: '', checkInAt: 0, checkInDone: false });
    S.breakUntil = 0; S.nextAt = endAt; restSave();
    log('REST starts — ' + r.lenH.toFixed(1) + ' h (night window ' + nightRestFmtMin(win.start) + '–' + nightRestFmtMin(win.end) + ' ET); wakes before cap (~' + Math.round(tgtFrac * 100) + '%), back around ' + fmtLocalTime(endAt));
    return { ms: rnd(15e3, 30e3), resting: true };
  }
  function nightRestSummary(now = Date.now()) {
    if (!(restPct() > 0)) return 'OFF';
    const { sched, info, list } = nightRestWindowsUtc(now);
    const fmt = sched.windows.map((w) => nightRestFmtMin(w.start) + '–' + nightRestFmtMin(w.end)).join(', ');
    const totH = (sched.windows.reduce((a, w) => a + (w.end - w.start), 0) / 60).toFixed(1);
    const r = S.rest;
    if (r && r.state === 'resting' && now < r.endAt) return 'ON (zero-loss order-backed) · ACTIVE until ' + fmtLocalTime(r.endAt) + ' [' + fmt + ' ET, ' + totH + 'h]';
    const nx = list.find((w) => w.endAt > now && !(r && r.doneWins && r.doneWins[w.key]));
    const why = r && r.lastWhy ? ' · ' + r.lastWhy : '';
    return 'ON (zero-loss order-backed) · ' + sched.windows.length + ' windows [' + fmt + ' ET, ' + totH + 'h]' + (nx ? ' · next ' + nightRestFmtMin(nx.start) + ' ET' : '') + why;
  }
  function restLine(now = Date.now()) {
    if (!(restPct() > 0)) return '';
    const r = S.rest === undefined ? restLoad() : S.rest;
    if (r && r.state === 'resting' && now < r.endAt) return 'Resting — back around ' + fmtLocalTime(r.endAt) + ' (' + fmtDur(r.endAt - now) + ') · resumes by itself';
    const { list } = nightRestWindowsUtc(now);
    const nx = list.find((w) => w.endAt > now && !(r && r.doneWins && r.doneWins[w.key]));
    if (nx) return 'Next night rest ' + nightRestFmtMin(nx.start) + '–' + nightRestFmtMin(nx.end) + ' ET';
    return 'Night rest: planning…';
  }

  // ───── v10.4: "Points today" (David, Dec 14 2026: "have it display a 24hr … point amount … that resets daily") ─────
  // Leaderboard points = the site's collectionScore (shared score.ts: copies grouped by exact print, the k-th copy worth 1/√k, rounded), computed from the
  // cards the script ALREADY holds: S.ownedCards, filled by the collection reads the script/page already make and kept current by pulls (onOpenedCards)
  // and the script's own sells (forgetCopy). No new requests. The baseline is the score at the last daily reset, 19:00 America/New_York (00:00 UTC while
  // EST; the zone offset comes from Intl, so DST is handled), kept in localStorage so reloads keep counting. If the script first sees a score mid-day
  // with no baseline for today, that score becomes the baseline and the line says "(since HH:MM)". If the score cannot be trusted right now (collection
  // not read yet, or marked changed by a trade/market action and not re-read), the line shows "Points today: —" and nothing is guessed.
  const PT_LS = 'gdao:ptsday';
  const PT_TZ = 'America/New_York', PT_RESET_H = 19;
  const PT_ONTIME_MS = 3 * 60e3;          // a baseline taken within 3 min after the reset counts as "since the reset"
  const ptFmt = new Intl.DateTimeFormat('en-US', { timeZone: PT_TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function ptNyParts(ts) {
    const o = {};
    for (const p of ptFmt.formatToParts(new Date(ts))) if (p.type !== 'literal') o[p.type] = Number(p.value);
    if (o.hour === 24) o.hour = 0;
    return o;
  }
  // UTC ms of Y-M-D HH:MM New York wall time (two offset corrections converge; 19:00 is never skipped or repeated by DST)
  function ptNyToUtc(y, m, d, hh, mm = 0) {
    const want = Date.UTC(y, m - 1, d, hh, mm);
    let t = want;
    for (let i = 0; i < 3; i++) { const p = ptNyParts(t); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); }
    return t;
  }
  // the most recent 19:00 New York time at or before now: { start, key } (key = the New York date on which that 19:00 fell)
  function ptDayStart(now = Date.now()) {
    const p = ptNyParts(now);
    let y = p.year, m = p.month, d = p.day;
    if (p.hour < PT_RESET_H) { const prev = new Date(Date.UTC(y, m - 1, d) - 864e5); y = prev.getUTCFullYear(); m = prev.getUTCMonth() + 1; d = prev.getUTCDate(); }
    return { start: ptNyToUtc(y, m, d, PT_RESET_H), key: y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0') };
  }
  function ptNyClock(ts) { const p = ptNyParts(ts); const h = p.hour % 12 || 12; return h + ':' + String(p.minute).padStart(2, '0') + (p.hour < 12 ? ' AM' : ' PM'); }
  // current leaderboard points from the cards already in memory; null when that can't be trusted
  function ptsNow() {
    if (!S.colKnown || !Array.isArray(S.ownedCards) || !(S.colAt > 0)) return null;
    try {
      const groups = new Map();
      for (const c of S.ownedCards) {
        if (!c || c.key == null || !c.rarity) return null;   // an unreadable row: don't guess
        const v = copyScore(c); if (!(v > 0)) continue;
        const k = printKey(c); const a = groups.get(k); if (a) a.push(v); else groups.set(k, [v]);
      }
      let t = 0;
      for (const a of groups.values()) { a.sort((x, y) => y - x); t += printTotalSorted(a); }
      return Number.isFinite(t) ? Math.round(t) : null;
    } catch (_) { return null; }
  }
  function ptLoad() { try { const o = JSON.parse(localStorage.getItem(PT_LS) || 'null'); return o && typeof o === 'object' ? o : null; } catch (_) { return null; } }
  function ptSave(o) { try { localStorage.setItem(PT_LS, JSON.stringify(o)); } catch (_) {} }
  const ptValid = (o) => !!o && typeof o.key === 'string' && Number.isFinite(o.base) && Number.isFinite(o.at);
  function ptSigned(n) { const r = Math.round(n); return (r < 0 ? '−' : '+') + Math.abs(r).toLocaleString('en-US'); }
  // returns { text, title }
  function pointsToday(now = Date.now(), cur = ptsNow()) {
    const day = ptDayStart(now);
    let b = ptLoad();
    if (b && !ptValid(b)) b = null;
    if (cur == null || !Number.isFinite(cur)) return { text: 'Points today: —', title: ptTitle(b, day, null), gain: null, mid: !!(b && b.mid), at: b ? b.at : 0 };
    if (!b) {
      b = { key: day.key, start: day.start, base: cur, at: now, mid: now - day.start > PT_ONTIME_MS, last: cur, lastAt: now, prev: null, fv: PT_FORMULA };
      ptSave(b); ledResetPts(now);
    } else if (b.key !== day.key) {
      // a new day started: the previous day's total is the last score seen before the reset minus that day's baseline (only if it was the day right before)
      const prevDayKey = ptDayStart(day.start - 1).key;
      const prev = b.fv === PT_FORMULA && b.key === prevDayKey && Number.isFinite(b.last) && b.lastAt < day.start ? { key: b.key, gain: b.last - b.base, mid: !!b.mid, at: b.at, lastAt: b.lastAt } : null;   // v11: never carry a previous day measured with another formula
      b = { key: day.key, start: day.start, base: cur, at: now, mid: now - day.start > PT_ONTIME_MS, last: cur, lastAt: now, prev, fv: PT_FORMULA };
      ptSave(b);
    } else if (b.fv !== PT_FORMULA) {
      // v11: this baseline was taken under another scoring formula (before the Dec 15 no-floor signed factor): comparing it with today's score would show the formula change as a gain/loss
      b = { key: day.key, start: day.start, base: cur, at: now, mid: true, last: cur, lastAt: now, prev: null, fv: PT_FORMULA, rebased: now };
      ptSave(b); ledResetPts(now);
      log('points today: restarted at ' + ptNyClock(now) + ' ET because the scoring formula changed (not counted as a gain or loss)');
    } else if (b.last !== cur || !(now - (b.lastAt || 0) < 60e3)) {
      b.last = cur; b.lastAt = now; ptSave(b);
    }
    const gain = cur - b.base;
    return { text: 'Points today: ' + ptSigned(gain) + (b.mid ? ' (since ' + ptNyClock(b.at) + ')' : ''), title: ptTitle(b, day, cur), gain, mid: !!b.mid, at: b.at, rebased: b.rebased || 0 };
  }
  function ptTitle(b, day, cur) {
    const parts = ['Leaderboard points gained since the daily reset at 7:00 PM ET'];
    if (b && ptValid(b) && b.key === day.key) parts.push('baseline ' + Math.round(b.base).toLocaleString('en-US') + (b.mid ? ' (set ' + ptNyClock(b.at) + ' ET)' : '') + (cur != null ? ', now ' + Math.round(cur).toLocaleString('en-US') : ''));
    if (b && b.prev && Number.isFinite(b.prev.gain)) parts.push('previous day: ' + ptSigned(b.prev.gain) + (b.prev.mid ? ' (counted from ' + ptNyClock(b.prev.at) + ')' : ''));
    if (b && b.rebased) parts.push('restarted at ' + ptNyClock(b.rebased) + ' ET after a scoring-formula update (a formula change is never counted as a gain or loss)');
    parts.push('Computed from your collection with the site\'s score formula; may differ from the board for signed cards');
    return parts.join(' · ');
  }


  // ───── v11: where today's points and orbs come from (David, Dec 15 2026: "have a clear point total for the day that specify where my point gains are coming from") ─────
  // Built ONLY from the script's own event records (pack opens, Exchange / auction / order / sale events it performs and reads) — nothing extra is requested from the site.
  // The day is the same 7 PM ET day as "Points today"; 7 days are kept in localStorage. Points per source use the same marginal formula as the board
  // (a pack's points = the change of the collection score caused by its cards). "Other / manual" = today's total minus the listed sources, so the lines always add up.
  const LED_LS = 'gdao:led:v11', LED_KEEP = 7, PT_FORMULA = 'nofloor-2026-12-15', LED_CREDIT_MS = 6 * 60e3, LED_FLAG_MS = 90e3;   // v12.1: 3 min / 45 s were shorter than a slow collection re-read + wallet poll
  let ledMem = null;
  function ledLoad() {
    if (!ledMem) { try { const o = JSON.parse(localStorage.getItem(LED_LS) || 'null'); ledMem = o && typeof o === 'object' && o.days && typeof o.days === 'object' ? o : { days: {} }; } catch (_) { ledMem = { days: {} }; } }
    return ledMem;
  }
  function ledSave() {
    const L = ledLoad();
    try { const ks = Object.keys(L.days).sort(); while (ks.length > LED_KEEP) delete L.days[ks.shift()]; localStorage.setItem(LED_LS, JSON.stringify(L)); } catch (_) {}
  }
  function ledDay(now = Date.now()) {
    const dd = ptDayStart(now), L = ledLoad();
    let d = L.days[dd.key];
    if (!d || typeof d !== 'object') {
      d = L.days[dd.key] = { key: dd.key, start: dd.start, t0: now, src: {}, orbs: { packs: 0, exchange: 0, buynow: 0, aucwin: 0, orders: 0, fees: 0, received: 0 }, unexpl: 0, unexplN: 0, bal0: null, held0: null, seen: {}, rebased: 0 };
      ledSave();
    }
    return d;
  }
  function ledForget() { ledMem = null; }   // tests
  function ledCredit(n, why) { (S.ledCredits || (S.ledCredits = [])).push({ t: Date.now(), n, why: why || '' }); try { ledNote('credit ' + Math.round(n) + (why ? ' ' + why : '')); } catch (_) {} }
  const ledN = (n) => Math.round(n).toLocaleString('en-US');
  // one scored event: kind = 'pack:<name>' | 'free' | 'exchange' | 'aucwin' | 'aucbuy' | 'orders'; cash = the orbs leave the wallet now (false when they were already held)
  function ledEvent(kind, o = {}) {
    try {
      const orbs = Number(o.orbs) || 0, pts = Number.isFinite(o.pts) ? o.pts : 0, n = o.n == null ? 1 : o.n, cash = o.cash !== false;
      const d = ledDay(); const s = d.src[kind] || (d.src[kind] = { n: 0, pts: 0, orbs: 0 });
      s.n += n; s.pts += pts; s.orbs += orbs;
      const cat = kind.startsWith('pack:') ? 'packs' : kind === 'aucbuy' ? 'buynow' : kind;
      if (orbs > 0 && cat in d.orbs) d.orbs[cat] += orbs;
      if (orbs > 0 && cash) ledCredit(orbs);
      ledSave();
      if (orbs > 0) log('orbs: −' + ledN(orbs) + ' for ' + (o.why || kind) + (cash ? '' : ' (already held)') + (pts ? ' · ' + (pts >= 0 ? '+' : '−') + Math.abs(pts).toFixed(1) + ' pts' : ''));
      else if (o.why) log('points: ' + o.why);
    } catch (e) { warn('ledger', e); }
  }
  function ledRefund(orbs, why) { try { if (!(orbs > 0)) return; const d = ledDay(); d.orbs.refunds = (d.orbs.refunds || 0) + orbs; ledSave(); log('orbs: +' + ledN(orbs) + ' back from ' + why + ' (held orbs released)'); } catch (_) {} }
  // v12.1: the wallet the SERVER last reported (poll / wallet / purchase replies). The header number is the page's own live estimate (it keeps ticking regen
  // between syncs and snaps back on the next sync, which showed up as "unexplained drops", most of all above the cap after a sale); drops are measured on this.
  // v12.1: the wallet the SERVER last reported (poll / wallet / purchase replies). The header number is the page's own live estimate (it keeps ticking regen
  // between syncs and snaps back on the next sync, which showed up as "unexplained drops", most of all above the cap after a sale); drops are measured on this.
  function ledWallet() { const W = S.ledW; if (W && W.bal != null) return W.bal; const w = S.wallet; return w && typeof w.balance === 'number' && isFinite(w.balance) ? Math.floor(w.balance) : balance(); }
  function ledNote(t) { const L = S.ledActs || (S.ledActs = []); L.push({ t: Date.now(), a: t }); while (L.length > 12) L.shift(); }
  // v14.3.2: a buy order does NOT take orbs out of the displayed wallet when placed (only when it fills), so placement must not create a
  // ledger credit that could later swallow the fill's wallet drop. Log only.
  function ledOrderPlaced(orbs, why) { try { if (!(orbs > 0)) return; ledNote('buy order placed ' + Math.round(orbs) + (why ? ' ' + why : '')); log('buy order placed: ' + ledN(orbs) + ' committed for ' + (why || 'a buy order') + ' (taken from the wallet only when it fills)'); } catch (_) {} }
  function ledHold(orbs, why) { try { if (!(orbs > 0)) return; ledCredit(orbs, why); log('orbs: −' + ledN(orbs) + ' held for ' + why + ' (comes back if it is cancelled / outbid)'); } catch (_) {} }
  function ledFee(orbs, why) { try { if (!(orbs > 0)) return; const d = ledDay(); d.orbs.fees += orbs; ledCredit(orbs, why); ledSave(); log('orbs: −' + ledN(orbs) + ' for ' + why + ' (listing fee, kept)'); } catch (_) {} }
  // a card left the collection through the script's own sale / listing: points given up now, orbs received when they arrive
  function ledSale(received, loss, why) {
    try { const d = ledDay(); const s = d.src.sales || (d.src.sales = { n: 0, pts: 0, orbs: 0 }); s.n++; if (received > 0) s.sold = (s.sold || 0) + 1; s.pts -= Math.abs(loss) || 0; s.orbs += received || 0; d.orbs.received += received || 0; ledSave();
      log((received > 0 ? 'orbs: +' + ledN(received) + ' from ' : 'points: −' + Math.round(Math.abs(loss) || 0) + ' for ') + why + (received > 0 ? ' · −' + (Math.abs(loss) || 0).toFixed(1) + ' pts' : '')); } catch (_) {}
  }
  function ledSold(received, why) { try { if (!(received > 0)) return; const d = ledDay(); const s = d.src.sales || (d.src.sales = { n: 0, pts: 0, orbs: 0 }); s.orbs += received; s.sold = (s.sold || 0) + 1; d.orbs.received += received; ledSave(); log('orbs: +' + ledN(received) + ' from ' + why); } catch (_) {} }
  function ledUnsold(loss) { try { const d = ledDay(); const s = d.src.sales; if (s) { s.n = Math.max(0, s.n - 1); s.pts += Math.abs(loss) || 0; ledSave(); log('points: +' + Math.round(Math.abs(loss) || 0) + ' back (the listing ended unsold)'); } } catch (_) {} }
  // orbs held right now, from what the script placed and tracks (null part = unknown)
  function ledHeld() { const o = ordCommitted(), b = S.aucLive && S.aucLive.amount > 0 ? S.aucLive.amount : 0; return { orders: o, bid: b, total: o == null ? null : o + b }; }
  // new fills seen in the Orders list → points (full score of the spec: "skip levels I have") and orbs (≤ the order price)
  function ledOrdersSeen(j) {
    try {
      if (!j || !Array.isArray(j.open) || !Array.isArray(j.closed)) return;
      const d = ledDay(); let ch = false; const now = Date.now();
      S.ledPlaced = (S.ledPlaced || []).filter((x) => now - x.t < 12 * 3600e3);
      for (const o of [...j.open, ...j.closed]) {
        if (!o || o.side !== 'buy' || o.id == null) continue;
        const id = String(o.id), f = Number(o.filled) || 0, sp = ordSpecOf(o), price = Number(o.price) || 0;
        let prev = d.seen[id];
        if (prev == null) {
          prev = f;
          if (f > 0 && sp) { const i = S.ledPlaced.findIndex((x) => x.rarity === sp.rarity && x.combo === (sp.combo || '') && x.price === price); if (i >= 0) { prev = Math.min(f, S.ledPlaced[i].immediate || 0); S.ledPlaced.splice(i, 1); } }
          else if (S.ledPlaced.length && sp) { const i = S.ledPlaced.findIndex((x) => x.rarity === sp.rarity && x.combo === (sp.combo || '') && x.price === price); if (i >= 0) S.ledPlaced.splice(i, 1); }
          d.seen[id] = prev; ch = true;
        }
        if (f > prev) {
          const k = f - prev, sc = sp ? ordScore(sp) : 0;
          d.seen[id] = f; ch = true;
          ledEvent('orders', { orbs: k * price, pts: k * (sc > 0 ? sc : 0), n: k, cash: false, why: 'buy order filled ×' + k + (sp ? ' (' + sp.rarity + ' ' + (sp.combo || 'standard') + ')' : '') + ' at ≤ ' + price + ' each' });
        }
      }
      const ks = Object.keys(d.seen); if (ks.length > 300) for (const k of ks.slice(0, ks.length - 300)) delete d.seen[k];
      if (ch) ledSave();
    } catch (e) { warn('ledger orders', e); }
  }
  // v11.1: a balance drop that matches a buy-order price AND a card that just arrived counts as "buy orders filled"
  // (orders placed before v11, by hand, or filled while the Orders list was not read). Otherwise the NOT explained line stays.
  const LED_NEW_MS = 10 * 60e3;
  const ledUid = (c) => (c && (c.uid != null ? 'u' + c.uid : c.id != null ? 'i' + c.id : null));
  function ledOwnMark(c) { const u = ledUid(c); if (u && S.ledOwn) S.ledOwn.add(u); }
  function ledColSeen(cards) {
    const now = Date.now(), ids = new Set();
    for (const c of cards) { const u = ledUid(c); if (u) ids.add(u); }
    if (S.ledOwn && ids.size) {
      const nw = S.ledNew || (S.ledNew = []);
      for (const c of cards) { const u = ledUid(c); if (u && !S.ledOwn.has(u)) nw.push({ t: now, c, u, used: false }); }
      S.ledNew = nw.filter((x) => now - x.t < LED_NEW_MS).slice(-60);
    }
    if (ids.size || !S.ledOwn) S.ledOwn = ids;
  }
  function ledSpecMatch(sp, c) {
    if (!sp || !c || c.rarity !== sp.rarity || c.signature) return false;
    const m = Array.isArray(c.modifiers) ? c.modifiers : [];
    return sp.combo ? m.includes(sp.combo) : !(m.includes('icon') || m.includes('foil'));
  }
  function ledOrderPrices() {
    const out = [];
    const m = S.mine;
    if (m && !m.bad) for (const o of [...(m.open || []), ...(m.closed || [])]) { if (o && o.side === 'buy' && Number(o.price) > 0) out.push({ price: Number(o.price), sp: ordSpecOf(o) }); }
    for (const sp of ORD_SPECS) { out.push({ price: sp.p0, sp }); const p = ordPrice(sp); if (p > 0) out.push({ price: p, sp }); }
    return out;
  }
  function ledTryOrderFill(p, now) {
    const nw = (S.ledNew || []).filter((x) => !x.used && now - x.t < LED_NEW_MS);
    if (!nw.length) return false;
    for (const o of ledOrderPrices()) {
      const k = Math.round(p.n / o.price);
      if (k < 1 || k > 8 || Math.abs(p.n - k * o.price) > 0.5) continue;
      const cands = nw.filter((x) => !x.used && (o.sp ? ledSpecMatch(o.sp, x.c) : !x.c.signature));
      if (cands.length < k) continue;
      let pts = 0; const names = [];
      for (const x of cands.slice(0, k)) { x.used = true; pts += copyScore(x.c) || 0; names.push(x.c.name || '?'); }
      ledEvent('orders', { orbs: p.n, pts, n: k, cash: false, why: 'buy order filled x' + k + ' at ' + o.price + ' (' + names.join(', ') + '; matched by the orb drop and the new card)' });
      return true;
    }
    return false;
  }

  // ───── v12.3.1 ledger: every wallet change is attributed ─────
  // Root causes of the "unexplained drops" that the earlier fixes left:
  //  (1) replies were applied in ARRIVAL order. A poll / wallet read that left BEFORE a purchase but came back after the purchase reply put the
  //      pre-purchase balance back; the next fresh read then showed the same spend again → a second, unexplained drop. Now every wallet-bearing
  //      reply carries the time its request left, and a reply older than the newest one already applied is ignored by the ledger.
  //  (2) a spend recorded by the script was only matched for 6 min. When the site was down (500s) or slow for longer, the drop showed up after the
  //      record expired → unexplained. Records now live 45 min and are kept across a reload (sessionStorage).
  //  (3) a drop was flagged after 90 s even when the script's own record of it had not been written yet (slow confirm / reply).
  //  (4) one re-bid path (the wait-then-rebid branch of the auction session) never recorded the new bid.
  //  (5) everything in memory was lost on a reload (auto-reload for an update, watchdog reload): a spend made just before it lost its record.
  // Whatever is still unexplained is shown with a reason and a time, never as a bare total.
  const LED_KEEP_MS = 45 * 60e3, LED_WAIT_MS = 10 * 60e3, LED_STALE_MS = 3 * 60e3, LED_SS = 'gdao:ledrt:v1231';
  function ledArmSnap() { try { const now = Date.now(); return { ord: !!(S.ordArm && now < S.ordArm.until), cancel: !!(S.cancelArm && now < S.cancelArm.until), bid: !!(S.aucBidArm && now < S.aucBidArm.until), buy: !!(S.aucBuyArm && now < S.aucBuyArm.until), list: !!(S.aucListArm && now < S.aucListArm.until), sell: !!(S.sellArm && now < S.sellArm.until), sellNow: !!(S.sellNowArm && now < S.sellNowArm.until) }; } catch (_) { return null; } }
  // called for every /api reply the page gets (read-only; no requests added)
  function ledObserve(path, method, res, j, reqBody, t0, arm) {
    const now = Date.now();
    if (res && res.status >= 500) { const E = S.ledErr || (S.ledErr = []); E.push(now); while (E.length > 20) E.shift(); }
    const o = j && typeof j === 'object' ? j : null;
    if (method === 'POST' && res) {
      const ok = !!res.ok && !(o && o.error);
      let kind = null, man = false;
      if (/^\/api\/packs\/[^/]+\/open$/.test(path)) kind = 'pack open';
      else if (path === '/api/market/orders') { kind = 'Exchange buy / buy order'; man = !(arm && arm.ord); }
      else if (/^\/api\/market\/orders\/[^/]+\/cancel$/.test(path)) { kind = 'buy-order cancel'; man = !(arm && arm.cancel); }
      else if (/^\/api\/market\/auctions\/[^/]+\/bid$/.test(path)) { kind = 'auction bid'; man = !(arm && arm.bid); }
      else if (/^\/api\/market\/auctions\/[^/]+\/buy$/.test(path)) { kind = 'auction Buy-now'; man = !(arm && arm.buy); }
      else if (path === '/api/market/auctions') { kind = 'auction listing'; man = !(arm && arm.list); }
      else if (path === '/api/cards/sell') { kind = 'quick-sell'; man = !(arm && arm.sell); }
      else if (path === '/api/market/sell-now') { kind = 'Sell now (buy order)'; man = !(arm && arm.sellNow); }
      else if (/^\/api\/trade/.test(path)) { kind = 'trade'; man = true; }
      else if (path === '/api/daily-orbs') kind = 'daily claim';
      if (kind) { const A = S.ledPost || (S.ledPost = []); A.push({ t: now, t0: t0 || now, kind, man, ok, st: res.status }); while (A.length > 40) A.shift(); }
    }
    if (!o) return;
    let w = null;
    if (o.wallet && typeof o.wallet === 'object' && typeof o.wallet.balance === 'number') w = o.wallet;
    else if (method === 'GET' && path === '/api/wallet' && typeof o.balance === 'number') w = o;
    else if (path === '/api/market/mine' && typeof o.balance === 'number') w = { balance: o.balance };
    if (w) ledWalletObs(Math.floor(w.balance), t0 || now, now);
  }
  function ledWalletObs(bal, t0, now) {
    if (!isFinite(bal)) return;
    const W = S.ledW || (S.ledW = { bal: null, t0: 0, stale: [], back: null });
    if (W.bal != null && t0 < W.t0) {   // an older request answered late: the page's S.wallet may now be behind; the ledger keeps the newer balance
      W.stale.push({ t: now, b: bal }); W.stale = W.stale.filter((x) => now - x.t < LED_STALE_MS).slice(-10);
      return;
    }
    W.t0 = Math.max(W.t0 || 0, t0); W.bal = bal; W.back = null;
  }
  function ledRtSave() {
    try { sessionStorage.setItem(LED_SS, JSON.stringify({ v: 1, W: S.ledW || null, last: S.ledLastBal == null ? null : S.ledLastBal, cr: S.ledCredits || [], pend: S.ledPend || [], rises: S.ledRises || [], fl: S.ledFlagged || [], at: Date.now() })); } catch (_) {}
  }
  function ledRtLoad() {
    if (S.ledRtLoaded) return; S.ledRtLoaded = true;
    try {
      const o = JSON.parse(sessionStorage.getItem(LED_SS) || 'null'); if (!o || o.v !== 1 || !(Date.now() - o.at < 2 * 3600e3)) return;
      if (o.W && typeof o.W === 'object') S.ledW = { bal: o.W.bal == null ? null : o.W.bal, t0: 0, stale: [], back: o.W.bal == null ? null : o.W.bal };   // after a reload any reply still in flight is from before it
      if (typeof o.last === 'number') S.ledLastBal = o.last;
      S.ledCredits = Array.isArray(o.cr) ? o.cr : []; S.ledPend = Array.isArray(o.pend) ? o.pend : []; S.ledRises = Array.isArray(o.rises) ? o.rises : []; S.ledFlagged = Array.isArray(o.fl) ? o.fl : [];
    } catch (_) {}
  }
  // a balance the page holds that the ledger skipped as stale is not a real change
  function ledIsStaleEcho(b, now) { const W = S.ledW; return !!(W && W.stale && W.stale.some((x) => x.b === b && now - x.t < LED_STALE_MS)); }
  function ledSyncWallet(now) {
    // tests and any path that sets S.wallet directly: follow it unless it is a stale echo
    const w = S.wallet; if (!w || typeof w.balance !== 'number' || !isFinite(w.balance)) return;
    const b = Math.floor(w.balance), W = S.ledW;
    if (!W || W.bal == null) { S.ledW = { bal: b, t0: (W && W.t0) || 0, stale: (W && W.stale) || [], back: null }; return; }
    if (b === W.bal) return;
    if (ledIsStaleEcho(b, now)) return;
    W.bal = b;
  }
  function ledWhyUnknown(p, now) {
    const posts = (S.ledPost || []).filter((x) => x.t >= p.t - 3 * 60e3 && x.t <= now);
    const man = posts.filter((x) => x.man && x.ok && x.kind !== 'daily claim' && x.kind !== 'quick-sell');
    if (man.length) return 'probable manual action on the site (' + man.map((x) => x.kind).slice(-2).join(', ') + ' not made by the script)';
    const errs = (S.ledErr || []).filter((t) => t >= p.t - 15 * 60e3 && t <= now);
    const retried = posts.some((x, i) => !x.ok && posts.slice(i + 1).some((y) => y.kind === x.kind && y.ok));
    if (errs.length || posts.some((x) => !x.ok && x.st >= 500)) return 'unattributed; the site had server errors around then' + (retried ? ' and an action was retried' : '') + ' — possibly a charge the script did not see confirmed';
    if (S.ledReloadNear) return 'unattributed; happened around a page reload';
    return 'unattributed — probable manual action on the site (no script action recorded near it)';
  }
  function ledFlag(d, p, now, why) {
    if (!(p.n > 8)) return;
    d.unexpl += p.n; d.unexplN++;
    const e = { t: p.t, n: p.n, why: why || ledWhyUnknown(p, now), acts: (S.ledActs || []).filter((x) => Math.abs(x.t - p.t) < 10 * 60e3).map((x) => x.a).slice(-6) };
    (d.unexplLog || (d.unexplLog = [])).push(e); d.unexplLog = d.unexplLog.slice(-20);
    (S.ledFlagged || (S.ledFlagged = [])).push({ t: p.t, n: p.n, left: p.n, day: d.key, e, gap: p.gap || 0, pre: p.pre == null ? null : p.pre }); ledFlagSave();
    log('orbs: −' + ledN(p.n) + ' NOT explained by anything the script did — ' + e.why);
  }
  // a record of the script's own spend that arrives after the drop was flagged takes it back out of "unexplained"
  function ledUnflag(d, amount, why) {
    const F = S.ledFlagged || [];
    for (let i = F.length - 1; i >= 0 && amount > 0; i--) {
      const f = F[i]; if (!(f.left > 0)) continue;
      const m = Math.min(f.left, amount); f.left -= m; amount -= m;
      const dd = ledLoad().days[f.day] || d;
      dd.unexpl = Math.max(0, (dd.unexpl || 0) - m); if (f.left <= 0) dd.unexplN = Math.max(0, (dd.unexplN || 0) - 1);
      (dd.unexplLog || (dd.unexplLog = [])).push({ t: Date.now(), n: m, acts: ['later explained: ' + why] }); dd.unexplLog = dd.unexplLog.slice(-20);
    }
    S.ledFlagged = F.filter((f) => f.left > 0 && Date.now() - f.t < LED_FL_KEEP_MS);
    ledFlagSave();
    return amount;
  }
  // v14.3.2: a wallet drop that matches a buy order placed since the last Orders read = that order filled (buy orders are not escrowed at placement).
  // Attribute the drop, clear the matched pending cost so ordFreeBal() has no phantom commitment, and mark Orders dirty for a prompt re-read.
  const LED_PEND_FILL_MAX_MS = 45 * 60e3;
  function ledPendOrderFillMatch(pend, now) {
    const L = (S.ordPendList || []).filter((o) => o && o.left > 0 && now - o.t < LED_PEND_FILL_MAX_MS);
    if (!L.length || !(Number(S.ordPendCost) > 0)) return;
    for (const p of pend) {
      if (!(p.n > 8) || p.t == null) continue;
      for (const o of L) {
        if (!(o.left > 0) || p.t < o.t) continue;
        const allow = ledRegenAllow(p.gap, p.pre != null && p.pre >= orbCap());
        let k = 0;
        for (let kk = 1; kk * o.price <= o.left + 2 && kk <= 12; kk++) if (ledEscFits(p.n, kk * o.price, allow)) { k = kk; break; }
        if (!k) continue;
        const cost = Math.min(o.left, k * o.price);
        o.left -= cost;
        S.ordPendCost = Math.max(0, (Number(S.ordPendCost) || 0) - cost);
        o.dropLogged = (o.dropLogged || 0) + k;
        if (S.mine) S.mine.at = 0;
        S.ordersDirty = true;
        S.ordersDirtyAt = now;
        try {
          const snipeBusy = cfg.auctions !== false && (aucSnipeReturnPending(now) || aucSnipeImminent(now) || S.aucLive);
          if (!restGate(now) && !dayRestActive(now).active && !snipeBusy) {
            S.ordNextAt = Math.min(S.ordNextAt || Infinity, now + rnd(2 * 60e3, 6 * 60e3));
          }
        } catch (_) {}
        ledNote('buy order fill ' + Math.round(cost) + ' (wallet drop matched a pending buy order)');
        log('orbs: −' + ledN(cost) + ' for a buy order filled ×' + k + ' at ≤ ' + o.price + ' each (matched by the wallet drop; Orders will be re-read)');
        p.n = 0; p.ordFill = true;
        break;
      }
    }
    S.ordPendList = (S.ordPendList || []).filter((o) => o && now - o.t < LED_PEND_FILL_MAX_MS);
  }
  function ledTick(now = Date.now()) {
    try {
      ledRtLoad();
      ledFlagLoad();
      ledSyncWallet(now);
      const b = ledWallet(); if (b == null) return;
      const d = ledDay(now);
      let ch = false;
      if (d.bal0 == null) { d.bal0 = b; ch = true; }
      if (d.held0 == null) { const h = ledHeld(); if (h.total != null) { d.held0 = h.total; ch = true; } }
      const cr = (S.ledCredits || []).filter((c) => now - c.t < LED_KEEP_MS && c.n > 0); S.ledCredits = cr;
      const pend = S.ledPend || (S.ledPend = []);
      const rises = S.ledRises || (S.ledRises = []);
      if (S.ledLastBal != null && b !== S.ledLastBal) {
        if (b < S.ledLastBal) { if (S.ledLastBal - b > 8 && S.mine && !S.mine.bad && Array.isArray(S.mine.open)) { S.ordersDirty = true; S.ordersDirtyAt = now; } pend.push({ t: now, n: S.ledLastBal - b, pre: S.ledLastBal, gap: S.ledPrevSeenAt ? now - S.ledPrevSeenAt : 0 }); }   // v12.3.3: gap = time since the previous balance was first seen; v14.3.2 marks Orders dirty after a sudden drop
        else rises.push({ t: now, n: b - S.ledLastBal, from: S.ledLastBal, to: b });
      }
      if (S.ledLastBal !== b || S.ledPrevSeenAt == null) S.ledPrevSeenAt = now;
      S.ledLastBal = b;
      try { ledPendOrderFillMatch(pend, now); } catch (e) { warn('ledger pending-order fill', e); }   // v14.3.2
      // match recorded spends to drops (either order)
      for (const p of pend) for (const c of cr) { if (p.n <= 0) break; if (!(c.n > 0)) continue; const m = Math.min(c.n, p.n); c.n -= m; p.n -= m; }
      // a spend recorded after its drop was already flagged
      for (const c of cr) { if (c.n > 0 && (S.ledFlagged || []).some((f) => f.left > 0 && f.t >= c.t - LED_KEEP_MS)) c.n = ledUnflag(d, c.n, c.why || 'a spend the script recorded late'); if (c.n < (c.n0 || 0)) ch = true; }
      S.ledCredits = cr.filter((c) => c.n > 0);
      // a drop that bounced straight back (same level ± small regen) was a stale / out-of-order balance, not a spend
      for (let i = pend.length - 1; i >= 0; i--) {
        const p = pend[i]; if (!(p.n > 0) || p.pre == null) continue;
        const r = rises.find((x) => x.t >= p.t && x.from <= p.pre - p.n + 0.5 && Math.abs(x.to - p.pre) <= 2 + Math.max(0, (x.t - p.t) / 3600e3) * 1300);
        if (r) { rises.splice(rises.indexOf(r), 1); pend.splice(i, 1); }
      }
      for (const f of (S.ledFlagged || []).slice()) {
        if (!(f.left > 0)) continue;
        const r = rises.find((x) => x.t >= f.t && x.t - f.t < LED_STALE_MS && Math.abs(x.n - f.left) <= 2 + Math.max(0, (x.t - f.t) / 3600e3) * 1300);
        if (r) { rises.splice(rises.indexOf(r), 1); ledUnflag(d, f.left, 'the balance bounced straight back (a stale wallet reply, not a spend)'); ch = true; }
      }
      S.ledRises = rises.filter((x) => now - x.t < LED_KEEP_MS).slice(-30);
      for (let i = pend.length - 1; i >= 0; i--) {
        const p = pend[i];
        if (p.n <= 0) { pend.splice(i, 1); continue; }
        if (now - p.t >= LED_FLAG_MS && p.n > 8 && ledTryOrderFill(p, now)) { pend.splice(i, 1); ch = true; continue; }
        // wait longer while the script has a recorded spend that has not shown in the wallet yet, or while the site is failing
        const waiting = (S.ledCredits || []).some((c) => c.n > 0) || ((S.ledErr || []).length && now - S.ledErr[S.ledErr.length - 1] < 2 * 60e3);
        if (now - p.t >= (waiting ? LED_WAIT_MS : LED_FLAG_MS)) { pend.splice(i, 1); if (p.n > 8) { ledFlag(d, p, now); ch = true; } }
      }
      ledMoveNote(b, now);
      ledEscrowReconcile(d, now, () => { ch = true; });
      ledEscrowFlagged(d, now, () => { ch = true; });
      if (ch) ledSave();
      ledRtSave();
    } catch (e) { warn('ledger tick', e); }
  }
  // recent wallet changes, recorded whether or not the Orders list has been read yet (escrow matching looks back 15 min)
  function ledMoveNote(b, now) {
    const E = S.ledEsc || (S.ledEsc = { held: null, at: 0, drops: [], rises: [] });
    if (S.ledLastBalSeen != null && b !== S.ledLastBalSeen) { if (b < S.ledLastBalSeen) E.drops.push({ t: now, n: S.ledLastBalSeen - b, gap: S.ledSeenAt ? now - S.ledSeenAt : 0, atCap: S.ledLastBalSeen >= orbCap() }); else E.rises.push({ t: now, n: b - S.ledLastBalSeen }); }
    if (S.ledLastBalSeen !== b || S.ledSeenAt == null) S.ledSeenAt = now;   // v12.3.3: when this balance was first seen
    S.ledLastBalSeen = b;
    E.drops = E.drops.filter((x) => now - x.t < LED_ESC_WIN_MS); E.rises = E.rises.filter((x) => now - x.t < LED_ESC_WIN_MS);
  }
  // v12.3 ledger: a buy order's escrow leaves the wallet, and a cancel / fill returns the unused part. When the drop (or rise) shows up in the server
  // wallet later than the 6-min credit, it was counted as "unexplained" (panel 12:26 AM: unexplained 4,415 (3), up from 1,699 (2) - about one 2.7k order).
  // The open buy orders read from the Orders list say how much is escrowed now: a drop equal to the escrow growth since the last read is that escrow,
  // a rise equal to the escrow shrink is a refund / unused fill. Only fresh reads (<= 15 min) count.
  const LED_ESC_WIN_MS = 15 * 60e3;
  // v12.3.3: a buy-order escrow leaves the wallet between two wallet reads; regen that arrived in between (1,200/h, none while the balance was at the
  // 5,000 cap) makes the observed drop SMALLER than the escrow. Matching required the drop to equal the escrow within 2 orbs, so an escrow seen one poll
  // later (or after the outage) stayed "unexplained". Allowance = regen over the gap between the two reads (+1 min), capped at 1,500.
  function ledRegenAllow(gapMs, atCap) {
    if (atCap) return 2;
    const rate = refillPerHour() > 0 ? refillPerHour() : 1200;
    return Math.min(1500, 2 + rate * (Math.max(0, gapMs || 0) + 60e3) / 3600e3);
  }
  const ledEscFits = (drop, amt, allow) => drop <= amt + 2 && amt - drop <= Math.max(2, allow);
  // flagged entries survive a reload / a new tab in localStorage (they were only in sessionStorage, so a drop flagged before a new session
  // could never be taken back once the Orders list explained it)
  const LED_FL_LS = 'gdao:ledfl:v1233', LED_FL_KEEP_MS = 20 * 3600e3;
  function ledFlagSave() {
    try { localStorage.setItem(LED_FL_LS, JSON.stringify((S.ledFlagged || []).filter((f) => f && f.left > 0).map((f) => ({ t: f.t, n: f.n, left: f.left, day: f.day, gap: f.gap || 0, pre: f.pre == null ? null : f.pre })))); } catch (_) {}
  }
  function ledFlagLoad() {
    if (S.ledFlLoaded) return; S.ledFlLoaded = true;
    try {
      const a = JSON.parse(localStorage.getItem(LED_FL_LS) || 'null'); if (!Array.isArray(a)) return;
      const F = S.ledFlagged || (S.ledFlagged = []);
      for (const f of a) { if (!f || !(f.left > 0) || Date.now() - f.t > LED_FL_KEEP_MS) continue; if (!F.some((x) => x.t === f.t && x.n === f.n)) F.push({ t: f.t, n: f.n, left: f.left, day: f.day, gap: f.gap || 0, pre: f.pre == null ? null : f.pre, e: null }); }
    } catch (_) {}
  }
  // no earlier Orders read to compare with: a pending or flagged drop equal to one open buy order's escrow (or all of them) is that escrow
  function ledEscMatchOpen(d, m, mark) {
    const amts = [];
    for (const o of m.open) { if (!o || o.side !== 'buy') continue; const h = Math.max(0, (Number(o.qty) || 0) - (Number(o.filled) || 0)) * (Number(o.price) || 0); if (h > 8) amts.push(h); }
    const tot = amts.reduce((a, c) => a + c, 0); if (amts.length > 1 && tot > 8) amts.push(tot);
    if (!amts.length) return;
    const E = S.ledEsc, pend = S.ledPend || [], log = d.unexplLog || (d.unexplLog = []);
    for (const a of amts) {
      const p = pend.find((x) => ledEscFits(x.n, a, ledRegenAllow(x.gap, x.pre != null && x.pre >= orbCap())));
      if (p) { p.n = 0; log.push({ t: Date.now(), n: a, acts: ['escrow of a buy order (matched to the open orders)'] }); mark(); return; }
    }
  }
  function ledEscrowReconcile(d, now, mark) {
    const m = S.mine; if (!m || m.bad || !Array.isArray(m.open) || !(m.at > 0) || now - m.at > LED_ESC_WIN_MS) return;
    const held = ordCommitted(); if (held == null) return;
    const E = S.ledEsc || (S.ledEsc = { held: null, at: 0, drops: [], rises: [] });
    if (E.held == null || m.at <= E.at) {
      if (E.held == null) { E.held = held; E.at = m.at; ledEscMatchOpen(d, m, mark); }
      return;
    }
    const dh = held - E.held; E.held = held; E.at = m.at;
    const log = d.unexplLog || [];
    if (dh > 8) {
      const pend = S.ledPend || [];
      const p = pend.find((x) => ledEscFits(x.n, dh, ledRegenAllow(x.gap, x.pre != null && x.pre >= orbCap())));
      if (p) { p.n = 0; log.push({ t: now, n: dh, acts: ['escrow of a buy order (matched to the open orders)'] }); mark(); }
    } else if (dh < -8) {
      const r = E.rises.find((x) => Math.abs(x.n + dh) <= 2);
      if (r) { E.rises.splice(E.rises.indexOf(r), 1); d.orbs.refunds = (d.orbs.refunds || 0) + r.n; log.push({ t: now, n: r.n, acts: ['refund from a buy order (cancel or unused escrow)'] }); mark(); }
    }
    d.unexplLog = log.slice(-20);
  }
  // flagged drops that equal an open buy order's escrow (or a closed one's original escrow) are taken back out, with the reason kept
  function ledEscrowFlagged(d, now, mark) {
    const F = (S.ledFlagged || []).filter((f) => f.left > 0); if (!F.length) return;
    const m = S.mine; if (!m || m.bad || !Array.isArray(m.open)) return;
    const amts = [];
    for (const o of [...m.open, ...(m.closed || [])]) { if (!o || o.side !== 'buy') continue; const q = Number(o.qty) || 0, p = Number(o.price) || 0; if (q * p > 8) amts.push(q * p); const h = Math.max(0, q - (Number(o.filled) || 0)) * p; if (h > 8) amts.push(h); }
    if (amts.length > 1) amts.push(amts.reduce((a, c) => a + c, 0));
    for (const f of F) for (const a of amts) if (ledEscFits(f.left, a, ledRegenAllow(f.gap, f.pre != null && f.pre >= orbCap()))) { ledUnflag(d, f.left, 'was the escrow of a buy order (matched later to the orders list)'); mark(); break; }
  }
  // rows for the panel and the tests: { rows:[{id,label,n,pts,orbs}], sum, gain, other }
  function ledBreakdown(now = Date.now()) {
    const d = ledDay(now), pt = S.ptView || null, gain = pt && Number.isFinite(pt.gain) ? pt.gain : null;
    const packs = [], rest = [];
    const lab = { free: 'Free / daily packs', exchange: 'Exchange buys', aucwin: 'Auction wins', aucbuy: 'Auction Buy-now', orders: 'Buy orders filled', sales: 'Sales / listings (points given up)' };
    let sum = 0;
    for (const [k, s] of Object.entries(d.src)) {
      sum += s.pts;
      const row = { id: k, label: k.startsWith('pack:') ? k.slice(5) + ' packs' : lab[k] || k, n: s.n, pts: s.pts, orbs: s.orbs };
      if (k === 'sales') { row.sold = s.sold || 0; if (!s.n && row.sold) { row.n = row.sold; row.label = 'Sales (listed on an earlier day)'; } else if (!s.n && s.orbs > 0) row.label = 'Sales (listed on an earlier day)'; }
      (k.startsWith('pack:') ? packs : rest).push(row);
    }
    packs.sort((a, b) => b.pts - a.pts);
    const order = ['free', 'exchange', 'aucwin', 'aucbuy', 'orders', 'sales'];
    rest.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    return { d, rows: [...packs, ...rest], sum, gain, other: gain == null ? null : gain - sum };
  }
  function ledHtml(now = Date.now()) {
    const B = ledBreakdown(now), d = B.d, pt = S.ptView || {};
    const sg = (n) => (n < 0 ? '−' : '+') + ledN(Math.abs(n));
    const ppo = (r) => (r.orbs > 0 ? (r.pts / r.orbs).toFixed(2) : '—');
    const tr = (cells, st) => '<tr' + (st ? ' style="' + st + '"' : '') + '>' + cells.map((c, i) => '<td style="padding:1px 4px;' + (i ? 'text-align:right;' : '') + '">' + c + '</td>').join('') + '</tr>';
    let h = '<div style="font-size:11px;opacity:.8">Since ' + (pt.mid ? esc(ptNyClock(pt.at)) + ' ET' : '7:00 PM ET') + (d.rebased ? ' · restarted after a scoring-formula update' : '') + ' · built from this script\'s own records</div>';
    h += '<table style="width:100%;border-collapse:collapse;font-size:11px"><tr style="opacity:.7">' + ['Source', '#', 'Points', 'Orbs', 'pts/orb'].map((c, i) => '<td style="padding:1px 4px;' + (i ? 'text-align:right;' : '') + '">' + c + '</td>').join('') + '</tr>';
    for (const r of B.rows) h += tr([esc(r.label), r.id === 'sales' && !r.n && r.orbs > 0 ? '—' : r.n, sg(r.pts), r.orbs > 0 ? ledN(r.orbs) + (r.id === 'sales' ? ' received' : '') : '—', r.id === 'sales' ? '—' : ppo(r)]);
    h += tr(['Other / manual', '', B.other == null ? '—' : sg(B.other), '—', '—']);
    h += tr(['<b>Net today</b>', '', '<b>' + (B.gain == null ? '—' : sg(B.gain)) + '</b>', '', ''], 'border-top:1px solid #444');
    h += '</table>';
    const o = d.orbs, spent = o.packs + o.exchange + o.buynow + o.aucwin + o.orders + o.fees, held = ledHeld(), b = balance();
    h += '<div style="margin-top:4px;font-size:11px"><b>Orbs today</b> · spent <b>' + ledN(spent) + '</b>: packs ' + ledN(o.packs) + ' · Exchange ' + ledN(o.exchange) + ' · Buy-now ' + ledN(o.buynow) + ' · auction wins ' + ledN(o.aucwin) + ' · orders filled ' + ledN(o.orders) + ' · listing fees ' + ledN(o.fees) + '</div>';
    h += '<div style="font-size:11px">Held now: buy orders ' + (held.orders == null ? (S.mine && S.mine.bad ? 'could not be read' : 'not read yet (the Orders list has not loaded since the last reload)') : ledN(held.orders) + (S.mine && !(S.mine.at > 0) ? ' (last read; changed since, re-reading)' : '')) + ' · live bid ' + ledN(held.bid) + (S.mine && S.mine.at ? ' <span style="opacity:.7">(orders read ' + esc(fmtCheckTime(S.mine.at)) + ')</span>' : '') + '</div>';
    h += '<div style="font-size:11px">Received from sales ' + ledN(o.received) + (o.refunds > 0 ? ' · refunds from orders / bids ' + ledN(o.refunds) : '') + (d.unexpl > 0 ? ' · <span style="color:#ffb454">unexplained drops ' + ledN(d.unexpl) + ' (' + d.unexplN + ')</span>' : '') + '</div>';
    if (d.unexpl > 0) for (const e of (d.unexplLog || []).filter((x) => x && x.why).slice(-4)) h += '<div style="font-size:10px;opacity:.85;padding-left:8px">−' + ledN(e.n) + ' at ' + esc(ptNyClock(e.t)) + ' ET: ' + esc(e.why) + '</div>';
    if (b != null && d.bal0 != null && d.held0 != null && held.total != null) {
      const inc = b - d.bal0 + o.packs + o.exchange + o.buynow + o.fees + o.orders + o.aucwin + (held.total - d.held0) - o.received;
      h += '<div style="font-size:11px">Income (refill + daily claim, inferred since ' + esc(ptNyClock(d.t0)) + '): <b>' + (inc >= 0 ? '+' : '−') + ledN(Math.abs(inc)) + '</b></div>';
    }
    return h;
  }

  function ledResetPts(now = Date.now()) { try { const d = ledDay(now); d.src = {}; d.rebased = now; ledSave(); } catch (_) {} }

  // ───── v10: away breaks (minutes up to ~an hour). Always resumes by itself; the orb-cap guard overrides any break. ─────
  function oddsBoosted() {   // live chances above the base odds (lucky hour etc.): never be away then
    return (S.packs || []).some((p) => p.price > 0 && p.odds && p.chances && Object.keys(p.odds).some((k) => p.chances[k] != null && Math.abs(p.chances[k] - p.odds[k]) > 0.02 * p.odds[k] + 0.005));
  }
  function breakHeadroomMs(bal) {   // how long the wallet can refill before the break must end (stay under the guard line with refill margin)
    const cap = orbCap(), rate = refillPerHour();
    if (bal == null) return 0;
    const line = Math.min(capGuardLine(), cap * 0.72);
    if (bal >= line) return 0;
    if (!(rate > 0)) return 0;   // refill rate unknown → no long breaks (a short break above still applies)
    return Math.floor(((line - bal) / rate) * 3600e3 * 0.8);
  }
  function startAwayBreak(now) {
    if (cfg.humanPace === false || cfg.awayBreaks === false || S.breakUntil > now) return 0;
    if (S.nextBreakAt == null) S.nextBreakAt = now + rnd(12, 45) * 60e3;
    if (now < S.nextBreakAt) return 0;
    if (S.batchTarget > 0 && !S.burst) return 0;   // v11.6: never start a break while the wallet is filling for a batch (break + batch wait would stack into one long gap); it starts once the burst begins
    if (nearCap() || claimPressure() || oddsBoosted() || isSignedPickUrgent()) { S.nextBreakAt = now + rnd(5, 12) * 60e3; return 0; }
    const r = Math.random();
    const kind = r < 0.55 ? 'short' : r < 0.88 ? 'medium' : 'long';
    const want = (kind === 'short' ? rnd(3, 12) : kind === 'medium' ? rnd(12, 35) : rnd(35, 62)) * 60e3;
    const ms = Math.min(want, breakHeadroomMs(regenBal(balance())));   // v12.6.6: regen orbs only
    if (ms < 3 * 60e3) { S.nextBreakAt = now + rnd(8, 20) * 60e3; return 0; }   // not enough orb headroom: keep working, try again later
    S.breakUntil = now + ms; S.breakKind = kind; S.breakStartedAt = now; S.breakCount = (S.breakCount || 0) + 1;
    S.nextBreakAt = S.breakUntil + rnd(20, 80) * 60e3;
    log(`away break (${kind}) for ${fmtDur(ms)} — resumes automatically; cap guard overrides it`);
    S.nextAt = S.breakUntil;
    return rnd(2000, 4000);
  }
  // true = wait (returns ms), false = carry on
  function breakGate(now) {
    if (!S.breakUntil) return 0;
    const bal = balance(), rb = regenBal(bal);   // v12.6.6: regen orbs only for the cap checks
    let why = '';
    if (!cfg.running || cfg.awayBreaks === false || cfg.humanPace === false) why = 'settings';
    else if (nearCap()) why = 'orbs are near the cap';
    else if (claimPressure(bal)) why = 'the daily claim needs room under the cap';
    else if (rb != null && rb + refillPerHour() * ((S.breakUntil - now) / 3600e3) > Math.min(capGuardLine(), orbCap() * 0.85) + 1) why = 'refill would reach the cap guard before the break ends';
    else if (oddsBoosted()) why = 'boosted odds';
    else if (isSignedPickUrgent()) why = 'a signed card is ready';
    if (why || now >= S.breakUntil) {
      log(why ? `break ended early: ${why}` : 'break over — resuming');
      S.breakUntil = 0; S.nextAt = 0; S.skipBatch = true; setStatus(why ? `Back from break (${why})` : 'Back from break', 'work');
      return 0;
    }
    const left = S.breakUntil - now, line = capGuardLine();
    S.nextAt = S.breakUntil;
    setStatus(`On a ${S.breakKind || ''} break — back in ${fmtDur(left)} (resumes by itself · orbs ${bal == null ? '–' : bal.toLocaleString()}, cap guard ${line.toLocaleString()})`.replace('a  break', 'a break'), 'idle');
    return Math.min(left, rnd(7e3, 15e3));
  }
  function upcomingFromPolls(now = Date.now()) {
    const horizon = now + (cfg.humanPace === false ? SIGNED_POLL_MS + 20e3 : 200e3);
    const out = [];
    for (const e of S.signedList || []) {
      if (!e.from) continue;
      const t = Date.parse(e.from);
      if (!Number.isFinite(t)) continue;
      const id = (e.card?.key || e.card?.name || '') + '|' + e.from;
      if (!fromPollJitter.has(id)) fromPollJitter.set(id, rnd(5e3, 15e3));
      const fireAt = t + fromPollJitter.get(id);
      if (fireAt <= now - 1000 || fireAt > horizon) continue;
      out.push({ id, from: t, fireAt, wait: fireAt - now, after: fromPollJitter.get(id) });
    }
    return out;
  }
  function scheduleFromPolls() {
    const now = Date.now();
    for (const u of upcomingFromPolls(now)) {
      if (fromPollIds.has(u.id)) continue;
      fromPollIds.add(u.id);
      setTimeout(() => { maybeRefreshSigned(true).catch((e) => warn('from-poll', e)); }, Math.max(0, u.fireAt - Date.now()));
    }
  }
  function armSignedPoll(delay, force) {
    clearTimeout(S.signedPollTimer);
    S.signedPollTimer = setTimeout(() => {
      maybeRefreshSigned(!!force).catch((e) => warn('signed poll', e)).finally(() => {
        const now = Date.now();
        const next = nextSignedDelay(now);
        // if a drop window starts before the next tick, wake at the window instead
        armSignedPoll(next, !inDailyDropWindow(now) && inDailyDropWindow(now + next));
      });
    }, Math.max(0, delay));
  }

  let PTS_LIVE = null; // pack id → live marginal pts/orb (v8.9); null → static first-copy table
  const ptsOf = (p) => (PTS_LIVE && PTS_LIVE[p?.id] != null ? PTS_LIVE[p.id] : (PACK_PTS[p?.id] ?? 0));
  const signedCopyScore = (rarity, of) => copyScore({ rarity, modifiers: [], signature: { number: 1, of } });
  const signedTradeValue = (of) => Math.round(25000 / Math.sqrt(Math.max(1, of || 1)));
  const entryLive = (e, now) => (e.left || 0) > 0 && (!e.from || Date.parse(e.from) <= now);
  const entryInStock = (e, rule, now) => entryLive(e, now) && (rule === 'left' ? e.left > 0 : (e.ready || 0) > 0);
  function packSignedEV(pack, stock, chances, target) {
    if (!pack || !(pack.price > 0) || pack.retired) return { ev: 0, pPack: 0, eCount: 0, orbsPer: Infinity, cards: [] };
    const hits = [];
    for (const e of stock) {
      const key = e.card?.key; if (!key) continue;
      if (target && key !== target) continue;
      const ch = chances[pack.id]?.[key];
      if (!(ch > 0)) continue;
      hits.push({ key, name: e.card.name, rarity: e.card.rarity, p: ch / 100, value: signedCopyScore(e.card.rarity, e.of), trade: signedTradeValue(e.of), of: e.of, left: e.left, ready: e.ready });
    }
    const pSlot = hits.reduce((t, h) => t + h.p, 0);
    const eCount = (pack.size || 1) * pSlot;
    const evPts = (pack.size || 1) * hits.reduce((t, h) => t + h.p * h.value, 0);
    return { ev: evPts / pack.price, pPack: 1 - Math.pow(1 - pSlot, pack.size || 1), eCount, orbsPer: eCount ? pack.price / eCount : Infinity, cards: hits };
  }
  const CHASE_ODDS_BAND = 0.9; // packs within 10% of the best per-orb signed odds may yield to higher pts/orb
  function normName(s) {
    return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }
  function parseChaseCards(v) {
    if (v == null) return ['i n j u r y'];
    const parts = Array.isArray(v) ? v : String(v).split(',');
    const out = [], seen = new Set();
    for (const p of parts) {
      const raw = String(p).replace(/\s+/g, ' ').trim();
      if (!raw) continue;
      const k = normName(raw);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(raw);
    }
    return out;
  }
  function nameMatchesChase(name, list) {
    const n = normName(name);
    return !!(n && (list || []).some((c) => normName(c) === n));
  }
  function findActiveChase(signed, packs, chances, now, stockRule, chaseList) {
    for (const label of (chaseList || [])) {
      for (const e of signed || []) {
        if (!nameMatchesChase(e.card?.name, [label])) continue;
        if (!entryInStock(e, stockRule, now)) continue;
        if (!e.card?.key || !packsHolding(e.card.key, packs, chances, now).length) continue;
        return { entry: e, label: e.card.name };
      }
    }
    return null;
  }
  // Among packs that can drop the target (or any in-stock signed card if no target),
  // take the best signed EV/orb, then among packs within 10% of that, the highest pts/orb (then cheaper).
  function pickBestPackForTarget(shop, stock, chances, targetKey) {
    const scored = [];
    for (const p of shop || []) {
      const ev = packSignedEV(p, stock, chances, targetKey || '');
      if (!(ev.eCount > 0)) continue;
      scored.push({ pack: p, ev, odds: ev.ev, pts: ptsOf(p) });
    }
    if (!scored.length) return null;
    const bestOdds = Math.max(...scored.map((s) => s.odds));
    const band = scored.filter((s) => s.odds >= bestOdds * CHASE_ODDS_BAND);
    band.sort((a, b) => (b.pts - a.pts) || ((a.pack.price || 0) - (b.pack.price || 0)) || (b.odds - a.odds));
    return band[0];
  }
  function pickPaidPackFrom({ mode, stockRule, huntTarget, huntBudget, huntSpent, signed, packs, chances, now, chaseCards, points, own }) {
    PTS_LIVE = points && points.perOrb ? points.perOrb : null;
    const em = (packs || []).find((p) => p.id === DEFAULT_PACK) || { id: DEFAULT_PACK, name: 'Easy & Medium', price: 50, size: 5 };
    const pc = points && points.choice ? points.choice : null;
    const pp = pc ? (packs || []).find((p) => p.id === pc.id) : null;
    const emPts = pp ? (pc.row.ptsPerOrb ?? pc.row.perOrb) : (ptsOf(em) || EM_PTS_PER_ORB); // real points of the value pick: what a signed detour gives up
    const { unowned, owned } = splitReadySigned(signed, own, stockRule, now);
    const stock = unowned; // owned ready signed cards are not given priority; their marginal value is already folded into `points`
    // points fallback: the live marginal-EV pack (v8.9), or Easy & Medium when no live table is available
    const fb = (oldWhy) => {
      const skip = owned.length ? owned : undefined;
      if (!pp) return { id: DEFAULT_PACK, name: em.name, price: em.price, why: oldWhy, ev: packSignedEV(em, stock, chances, ''), stock, pointsPick: true, signedSkip: skip };
      const pre = oldWhy.replace(/ → Easy & Medium · 50 \(max pts\)$/, '').replace(/: Easy & Medium · 50 \(max pts\)$/, '');
      const r = pc.row;
      return { id: pp.id, name: pp.name, price: pp.price, why: `${pre} → ${pp.name} · ${pp.price} (best value ${r.perOrb.toFixed(3)}/orb, ${(r.ptsPerOrb ?? r.perOrb).toFixed(3)} real pts/orb${r.est ? ', estimated' : ''}; ${pc.reason})`, ev: packSignedEV(pp, stock, chances, ''), stock, pointsPick: true, floorStop: !!pc.floorStop, belowFloor: !!pc.belowFloor, signedSkip: skip };
    };
    const shop = (packs || []).filter((p) => !p.retired && p.price > 0 && (!p.until || Date.parse(p.until) > now) && (!p.from || Date.parse(p.from) <= now));
    if (mode === 'points') return fb('Max points: Easy & Medium · 50 (max pts)');
    const activeChase = findActiveChase(signed, packs, chances, now, stockRule, parseChaseCards(chaseCards));
    if (activeChase) {
      // chase list (i n j u r y) is always first, even if a copy of that run is already owned
      const chaseStock = (signed || []).filter((e) => entryInStock(e, stockRule, now));
      const best = pickBestPackForTarget(shop, chaseStock, chances, activeChase.entry.card.key);
      if (best) {
        const p = best.pack, ev = best.ev;
        const nm = activeChase.entry.card.name;
        return { id: p.id, name: p.name, price: p.price, why: `CHASE: ${nm} — ${p.name} · ${p.price}`, ev, stock, score: best.odds, chase: nm, chaseKey: activeChase.entry.card.key };
      }
    }
    if (mode === 'points') return fb('Max points: Easy & Medium · 50 (max pts)');
    if (mode === 'hunt' && huntBudget > 0 && (huntSpent || 0) >= huntBudget) {
      return fb(`Hunt budget spent (${Math.round(huntSpent)}/${huntBudget} orbs) → Easy & Medium · 50 (max pts)`);
    }
    const target = mode === 'hunt' ? (huntTarget || '') : '';
    const chase = mode === 'auto' || mode === 'hunt';
    let cands = shop.slice();
    if (mode === 'balanced') cands = cands.filter((p) => p.id === (pp ? pp.id : DEFAULT_PACK) || ptsOf(p) >= emPts * BALANCED_FLOOR);
    if (chase) {
      cands = shop.filter((p) => packSignedEV(p, stock, chances, target).eCount > 0);
      if (!cands.length) {
        const skip = owned.length ? `skipped ${owned.map((e) => `${e.card.name} (owned ×${e.owned})`).join(', ')} — a second copy only wins if it beats the value pack` : '';
        const why = mode === 'auto'
          ? (stock.length ? 'Auto: no pullable signed card in a pack → Easy & Medium · 50 (max pts)' : (skip ? `Auto: ${skip} → Easy & Medium · 50 (max pts)` : 'Auto: no signed cards ready → Easy & Medium · 50 (max pts)'))
          : (stock.length
            ? (target ? 'Target is not in a paid pack, or chances have not loaded yet → Easy & Medium · 50 (max pts)' : 'No in-stock signed card has a known pack chance yet → Easy & Medium · 50 (max pts)')
            : (skip ? `No new signed cards in stock (${skip}) → Easy & Medium · 50 (max pts)` : 'No signed cards in stock → Easy & Medium · 50 (max pts)'));
        const r0 = fb(why); r0.signedSkip = owned; return r0;
      }
    }
    let best = null;
    if (chase) {
      best = pickBestPackForTarget(cands, stock, chances, target);
      if (best) best = { pack: best.pack, ev: best.ev, score: best.odds };
    } else {
      for (const p of cands) {
        const ev = packSignedEV(p, stock, chances, target);
        const score = ptsOf(p) + SIGNED_LAMBDA * ev.ev;
        if (!best || score > best.score) best = { pack: p, ev, score };
      }
    }
    if (!best || (!chase && best.ev.eCount <= 0)) {
      const why = mode === 'auto' ? 'Auto: Easy & Medium · 50 (max pts)' : 'No signed cards in stock → Easy & Medium · 50 (max pts)';
      return fb(why);
    }
    const p = best.pack, ev = best.ev;
    const who = ev.cards.map((h) => `${h.name} (~${Math.round((p.price / ((p.size || 1) * h.p))).toLocaleString()} orbs)`).join(', ');
    const why = mode === 'hunt'
      ? `Signed hunt: ${p.name} · ${p.price} — best signed EV/orb for ${target ? ev.cards[0]?.name || 'target' : 'any in-stock card'}`
      : mode === 'auto'
        ? `Auto: ${p.name} · ${p.price} — ready signed: ${who || 'a ready signed card'}`
        : (p.id === DEFAULT_PACK
          ? 'Balanced: Easy & Medium · 50 (max pts)'
          : `Balanced: ${p.name} · ${p.price} — ${who || 'in-stock signed EV'}, still within 35% of E&M points`);
    const out = { id: p.id, name: p.name, price: p.price, why, ev, stock, score: best.score };
    if (owned.length) out.signedSkip = owned;
    return out;
  }
  function currentPoints() {
    const now = Date.now();
    if (!S.packs || !S.packs.length) return null;
    if (S.evDirty || !S.evRows || now - (S.evAt || 0) > 60e3) {
      if (!S.own) S.own = buildOwnership([]);
      if (!S.vt) S.vt = versionTable(S.modOdds, S.shownOdds);
      S.weights = blendWeights(S.own, S.contents, cfg.goal || 'points');
      S.evBase = pointsTable({ packs: S.packs, contents: S.contents, own: S.own, vt: S.vt, history: S.pullHist, now, weights: S.weights });
      S.completion = completionStats(S.contents, S.own, S.catalogTotal);
      if (!S.colKnown) for (const r of S.evBase) { r.est = true; r.note = (r.note ? r.note + '; ' : '') + 'collection not loaded yet: assuming no copies owned'; }
      S.evDirty = false; S.evAt = now;
    }
    const adj = applyReadySignedValue(S.evBase, { packs: S.packs, signed: S.signedList, chances: S.cardChance, own: S.own, stockRule: cfg.stockRule, now, signedMode: cfg.signedValue, claimRate: (e) => claimRateOf(e, now) });
    S.evRows = adj.rows; S.signedSkip = adj.skipped;
    const bal = balance();
    const atCap = bal != null && nearCap();   // v9.5/v10: guard line below the cap, plus refill projection
    const ch = (cfg.goal === 'points' || !cfg.goal)
      ? chooseBestPointsPack(S.evRows, { atCap })
      : choosePointsPack(S.evRows, S.ptsCurrent, { atCap });
    if (!ch) return null;
    // v10.1: selling, trade-in and Exchange thresholds use the best BASE pts/orb (no signed premium), and the floor test too
    { const bases = S.evRows.map((r) => (r.basePts != null ? r.basePts : r.ptsPerOrb)).filter((x) => x != null && isFinite(x));
      if (bases.length) { ch.bestPtsWithSigned = ch.bestPts; ch.bestPts = Math.max(...bases); ch.belowFloor = ch.bestPts < EV_FLOOR; ch.floorStop = ch.belowFloor && !(atCap && EV_FLOOR_IGNORE_AT_CAP); } }
    if (ch.id !== S.ptsCurrent && S.colKnown) {
      log(`value pack → ${ch.row.name} (${ch.reason}) | ${blendWhy(ch.row)} | value/orb: ${fmtEvTable(S.evRows)} | weights: dupes ×${S.weights.dupeW}, rare lean ${S.weights.lean.toFixed(2)} (low-rarity ${Math.round(100 * S.weights.lowDone)}% done)`);
      for (const r of S.evRows) if (r.est && r.note) log(`  estimating ${r.name}: ${r.note}`);
      S.ptsCurrent = ch.id;
    }
    S.ptsChoice = ch;
    const perOrb = {};
    for (const r of S.evRows) if (r.perOrb != null) perOrb[r.id] = r.ptsPerOrb ?? r.perOrb; // signed-vs-points trade-offs use real points
    return { choice: ch, perOrb, rows: S.evRows };
  }
  function currentMarket() {
    return { mode: cfg.mode, stockRule: cfg.stockRule, huntTarget: cfg.huntTarget, huntBudget: Number(cfg.huntBudget) || 0, huntSpent: stats.huntSpent || 0, signed: S.signedList, packs: S.packs || [], chances: S.cardChance, now: Date.now(), chaseCards: cfg.chaseCards, own: S.own, colKnown: S.colKnown, points: (() => { try { return currentPoints(); } catch (e) { warn('points EV error', e); return null; } })() };
  }
  function refreshPick() {
    const pick = pickPaidPackFrom(currentMarket());
    const prev = S.pick?.id + S.pick?.why;
    S.pick = pick;
    if (S.colKnown && pick.id + pick.why !== S.pickLogKey) { S.pickLogKey = pick.id + pick.why; log('pack pick →', pick.name, '—', pick.why); }   // v11: no decision log before the first full collection read (it assumed no copies owned)
    return pick;
  }
  function nextSignedDrop(now = Date.now()) {
    let t = Infinity;
    for (const e of S.signedList || []) {
      const f = e.from ? Date.parse(e.from) : NaN;
      if (f > now && f < t) t = f;
    }
    return Number.isFinite(t) ? t : 0;
  }
  function readyKey(e) { return `${e.card?.key || ''}:${e.of || ''}:${e.art || ''}`; }
  function readyIncreases(prev, next) {
    const was = new Map((prev || []).map((e) => [readyKey(e), e.ready || 0]));
    const out = [];
    for (const e of next || []) {
      const k = readyKey(e), after = e.ready || 0, before = was.has(k) ? was.get(k) : null;
      if (before == null || after <= before) continue;
      out.push({ name: e.card?.name || k, key: e.card?.key, from: before, to: after, left: e.left, of: e.of, at: Date.now() });
    }
    return out;
  }
  function ingestSignedList(list) {
    if (!Array.isArray(list)) return;
    const bumps = S.signedList.length ? readyIncreases(S.signedList, list) : [];
    S.signedList = list;
    S.signedAt = Date.now();
    S.evDirty = true;
    try { trackReleases(list, S.signedAt); } catch (e) { warn('release tracking', e); }
    if (bumps.length) {
      S.readyNotes = [...bumps, ...(S.readyNotes || [])].slice(0, 8);
      for (const b of bumps) log(`ready up: ${b.name} ${b.from}→${b.to} (${b.left}/${b.of} left)`);
    }
    refreshPick();
    paint();
    if (bumps.length) wake?.();
    scheduleFromPolls();
  }
  function ingestPackChances(pid, cards) {
    if (!pid || !Array.isArray(cards)) return;
    const m = S.cardChance[pid] || (S.cardChance[pid] = {});
    for (const c of cards) if (c && c.key && c.chance > 0) m[c.key] = c.chance;
    S.chanceAt = Date.now();
  }
  function ingestSignedPull(c) {
    // drop ready/left in our cached rotation so the next pick doesn't chase an already-taken copy
    const of = c.signature?.of;
    const e = (S.signedList || []).find((x) => x.card?.key === c.key && (of == null || x.of === of));
    if (!e) return;
    if (e.left > 0) e.left--;
    if (e.ready > 0) e.ready--;
    S.evDirty = true;
    refreshPick();
  }
  const API_TIMEOUT_MS = 25e3, FIRST_ODDS_WAIT_MS = 150e3;
  async function apiGet(path) {   // v14.5.0 (C1): direct API GETs disabled; UI-driven passive capture only
    S.apiBlocked = (S.apiBlocked || 0) + 1;
    throw new Error('direct API disabled');
  }
  async function maybeRefreshSigned(force) {   // v14.5.0 (C1/S1): disabled; paid packs locked OFF & zero direct API GETs
    if (paidPacksOff()) return;
  }
  async function maybeRefreshMarket() {   // v14.5.0 (C1/S1): passive capture only
    if (paidPacksOff()) return;
  }

  const SAVE_DEFAULT_MS = 6 * 3600e3;
  function packsHolding(key, packs, chances, now = Date.now()) {
    return (packs || []).filter((p) => p.price > 0 && packLive(p, now) && chances && chances[p.id] && chances[p.id][key] > 0);
  }
  function orphanReadyEntries(signed, packs, chances, now) {
    return (signed || []).filter((e) => (e.ready || 0) > 0 && entryLive(e, now) && e.card?.key && !packsHolding(e.card.key, packs, chances, now).length);
  }
  function orphanReadyText(signed, packs, chances, now) {
    return orphanReadyEntries(signed, packs, chances, now).map((e) => `${e.card.name}: ${e.ready} ready (not in any pack)`);
  }
  function readyCardOfPick(pick) {
    const cards = (pick && pick.ev && pick.ev.cards) || [];
    const ready = cards.filter((c) => (c.ready || 0) > 0);
    if (!ready.length) return null;
    return ready.slice().sort((a, b) => (b.p || 0) - (a.p || 0))[0];
  }
  function maxOrbsInWindow(bal, wallet, waitMs) {
    const cap = wallet && wallet.cap != null ? wallet.cap : Infinity;
    const rate = !wallet ? 0 : ((bal < (wallet.cap != null ? wallet.cap : Infinity) ? wallet.perHour : (wallet.slowPerHour || wallet.perHour)) || 0);
    return Math.min(cap, (Number(bal) || 0) + rate * (waitMs / 3600e3));
  }
  function saveForDecision({ mode, saveForSigned, saveMaxMs, saveStartedAt, pick, bal, reserve, wallet, now }) {
    const waitMs = saveMaxMs > 0 ? saveMaxMs : SAVE_DEFAULT_MS;
    const need = (pick && pick.price || 0) + (Number(reserve) || 0);
    const have = bal == null ? 0 : bal;
    const card = readyCardOfPick(pick);
    const chasing = (mode === 'auto' || mode === 'hunt' || mode === 'balanced') && pick && pick.id && !pick.pointsPick && pick.id !== DEFAULT_PACK && pick.price > 0 && card && (card.ready || 0) > 0;
    if (!chasing) return { action: 'open', packId: (pick && pick.id) || DEFAULT_PACK, have, need, reason: 'no-chase' };
    const priorityChase = !!(pick && pick.chase);
    if (have >= need) return { action: 'open', packId: pick.id, card, packName: pick.name, have, need, reason: 'affordable', chase: priorityChase };
    if (saveForSigned === false) return { action: 'fallback', packId: DEFAULT_PACK, card, packName: pick.name, have, need, reason: 'save-off', chase: priorityChase };
    if (priorityChase) return { action: 'save', packId: pick.id, card, packName: pick.name, have, need, startedAt: saveStartedAt || now, waitMs, reason: 'saving', chase: true };
    const maxReach = maxOrbsInWindow(have, wallet, waitMs);
    if (need > maxReach) return { action: 'unreachable', packId: DEFAULT_PACK, card, packName: pick.name, have, need, maxReach, waitMs, reason: 'unreachable' };
    if (saveStartedAt && now - saveStartedAt >= waitMs) return { action: 'timeout', packId: DEFAULT_PACK, card, packName: pick.name, have, need, waitMs, reason: 'timeout' };
    return { action: 'save', packId: pick.id, card, packName: pick.name, have, need, startedAt: saveStartedAt || now, waitMs, reason: 'saving' };
  }
  // === BEGIN v8.9 points EV ===
  // Expected MARGINAL points per orb for each paid pack, for the current collection, using the site's own score.ts:
  // every print (card × rarity × version combo × signed run × misprint) is its own copy group, and adding a copy to a
  // group adds printTotal(after) − printTotal(before), where printTotal weights the copies, sorted high→low, by 1/√(i+1).
  const EV_RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'impossible'];
  const MOD_ORDER = ['foil', 'full-art', 'icon', 'special', 'golden'];
  const MOD_ODDS_FALLBACK = { foil: 8, 'full-art': 6, icon: 3, special: 0.1 };              // /api/status "modifiers" (percent)
  const SPECIAL_FALLBACK = { common: 0, uncommon: 0, rare: 2e-5, epic: 1.2e-4, legendary: 1.2e-3, mythic: 4.1e-3, impossible: 9e-3 }; // P(special | rarity), from shownOdds on Dec 2 2026
  const verKey = (mods) => MOD_ORDER.filter((m) => (mods || []).includes(m)).join('+');
  const evPrintKey = (key, rarity, mods) => `${key}:${rarity}:${verKey(mods)}:-`;
  // score.ts printTotal for a list sorted high→low
  function printTotalSorted(vals) { let t = 0; for (let i = 0; i < vals.length; i++) t += vals[i] / Math.sqrt(i + 1); return t; }
  // exact gain of adding one copy worth x to a group whose values are sorted high→low
  function marginalGain(vals, x) {
    if (!vals || !vals.length) return x;
    let j = 0; while (j < vals.length && vals[j] >= x) j++;
    let g = x / Math.sqrt(j + 1);
    for (let i = j; i < vals.length; i++) g += vals[i] * (1 / Math.sqrt(i + 2) - 1 / Math.sqrt(i + 1));
    return g;
  }
  function ownAdd(own, c) {
    if (!c || !c.key) return;
    if (c.signature && c.signature.of != null && c.signature.number !== 0) {
      if (!own.signed) own.signed = new Map();
      const sk = `${c.key}:${c.signature.of}`;
      own.signed.set(sk, (own.signed.get(sk) || 0) + 1);
    }
    if (!c.rarity) return;
    const v = copyScore(c); if (!(v > 0)) return;
    const k = printKey(c);
    const a = own.groups.get(k) || []; let i = 0; while (i < a.length && a[i] >= v) i++; a.splice(i, 0, v);
    own.groups.set(k, a); own.cards.add(String(c.key)); own.n++;
  }
  function buildOwnership(cards) {
    const own = { groups: new Map(), cards: new Set(), n: 0, signed: new Map() };
    for (const c of cards || []) ownAdd(own, c);
    return own;
  }
  // copies you already own of a signed run (same card key + run size `of`). Unsigned copies of the same card do not count.
  function signedOwnedCount(own, key, of) {
    if (!own || !own.signed || key == null || of == null || of === '') return 0;
    return own.signed.get(`${key}:${of}`) || 0;
  }
  // the print a pull of this signed entry would join, and its exact marginal points (1/√(n+1) when values are equal)
  function signedPullCard(e) {
    if (!e || !e.card) return null;
    return { key: e.card.key, rarity: e.card.rarity, modifiers: [], signature: { number: 1, of: e.of } };
  }
  function signedMarginalForEntry(e, own) {
    const c = signedPullCard(e); if (!c || !c.rarity) return 0;
    return marginalGain(own && own.groups.get(printKey(c)), copyScore(c));
  }
  // the unsigned print of the same card already counted in packPointsEV; used so we add only the extra signed points
  function unsignedMarginalForEntry(e, own) {
    if (!e || !e.card || !e.card.rarity) return 0;
    const c = { key: e.card.key, rarity: e.card.rarity, modifiers: [] };
    return marginalGain(own && own.groups.get(printKey(c)), copyScore(c));
  }
  // ready signed cards split by whether this collection already has a copy of that run
  function splitReadySigned(signed, own, stockRule, now) {
    const stock = (signed || []).filter((e) => entryInStock(e, stockRule, now));
    const unowned = [], owned = [];
    for (const e of stock) {
      const n = signedOwnedCount(own, e.card && e.card.key, e.of);
      if (n > 0) owned.push({ ...e, owned: n }); else unowned.push(e);
    }
    return { unowned, owned };
  }
  // extra real pts/orb if a ready signed copy drops instead of the unsigned print already in the pack EV (1st copy = full signed score, 2nd ≈ 71%, …)
  // chance that a pull of this ready card is signed: SIGNED_P_PRIOR × ready/(ready + copies others claim before ours); claimRate = copies/hour leaving the pool (null = unknown → assume as many competitors as ready copies)
  function signedProbOf(e, claimRate) {
    const r = Math.max(0, e.ready || 0); if (!r) return 0;
    const lam = typeof claimRate === 'function' ? claimRate(e) : null;
    const compete = lam == null || !isFinite(lam) ? r : Math.max(0, lam) * SIGNED_HORIZON_H;
    return SIGNED_P_PRIOR * (r / (r + compete));
  }
  function readySignedPerOrb(pack, readyEntries, chances, own, pOf) {
    if (!pack || !(pack.price > 0) || pack.retired) return 0;
    let ev = 0;
    for (const e of readyEntries || []) {
      const key = e.card && e.card.key; if (!key) continue;
      const ch = chances && chances[pack.id] && chances[pack.id][key];
      if (!(ch > 0)) continue;
      const extra = signedMarginalForEntry(e, own) - unsignedMarginalForEntry(e, own);
      if (extra > 0) ev += (pack.size || 1) * (ch / 100) * extra * (typeof pOf === 'function' ? pOf(e) : 1);
    }
    return ev / pack.price;
  }
  function applyReadySignedValue(rows, { packs, signed, chances, own, stockRule, now, signedMode = 'off', claimRate } = {}) {
    const { unowned, owned } = splitReadySigned(signed, own, stockRule, now);
    const ready = unowned.concat(owned);
    if (!ready.length) return { rows: rows || [], skipped: owned, ready: [] };
    return {
      skipped: owned,
      ready,
      rows: (rows || []).map((r) => {
        const pack = (packs || []).find((p) => p.id === r.id);
        if (!pack || r.perOrb == null) return { ...r, signedAdd: 0 };
        const full = readySignedPerOrb(pack, ready, chances, own);                                   // best case: every hit is signed (display only unless mode 'full')
        const safe = readySignedPerOrb(pack, ready, chances, own, (e) => signedProbOf(e, claimRate)); // cautious
        const add = signedMode === 'full' ? full : signedMode === 'safe' ? safe : 0;
        const base = { ...r, basePts: r.ptsPerOrb, basePerOrb: r.perOrb, signedFull: full, signedSafe: safe };
        if (!(add > 0)) return { ...base, signedAdd: 0 };
        return { ...base, ev: r.ev + add * r.cost, score: (r.score != null ? r.score : r.ev) + add * r.cost, ptsPerOrb: (r.ptsPerOrb != null ? r.ptsPerOrb : r.perOrb) + add, perOrb: r.perOrb + add, signedAdd: add };
      }),
    };
  }
  const applyOwnedSignedValue = applyReadySignedValue; // alias kept for tests
  const ownedSignedPerOrb = (pack, entries, chances, own) => readySignedPerOrb(pack, entries, chances, own);

  // per rarity and "can have icon" (Extreme difficulty, rules.ts canHaveModifier): version outcomes with probability and first-copy value
  function versionTable(modOdds, shownOdds) {
    const m = { ...MOD_ODDS_FALLBACK, ...(modOdds || {}) };
    const f = (m.foil || 0) / 100, a = (m['full-art'] || 0) / 100, ic = (m.icon || 0) / 100;
    const out = {}; let est = !modOdds;
    for (const r of EV_RARITIES) {
      let ps = SPECIAL_FALLBACK[r] || 0;
      const sv = shownOdds && shownOdds.versions && shownOdds.versions[r];
      if (sv) { const tot = Object.values(sv).reduce((t, x) => t + (x || 0), 0); ps = tot > 0 ? (sv.special || 0) / tot : ps; } else est = true;
      out[r] = [0, 1].map((x) => {
        const list = [];
        if (ps > 0) list.push({ mods: ['special'], p: ps });
        for (const fo of [0, 1]) for (const fa of [0, 1]) for (const io of (x ? [0, 1] : [0])) {
          const p = (1 - ps) * (fo ? f : 1 - f) * (fa ? a : 1 - a) * (x ? (io ? ic : 1 - ic) : 1);
          const mods = [fo && 'foil', fa && 'full-art', io && 'icon'].filter(Boolean);
          list.push({ mods, p });
        }
        for (const o of list) { o.vk = verKey(o.mods); o.value = copyScore({ rarity: r, modifiers: o.mods }); }
        return { list, first: list.reduce((t, o) => t + o.p * o.value, 0) };
      });
    }
    out.estimated = est;
    return out;
  }
  // v9 value of one outcome (per print): new print → points × (1 + rarity bonus); a print you already own → DUPE share of its
  // marginal points (the site still adds 1/√n, but duplicates are steered away from). Weights tune themselves from your collection.
  const NEW_CARD_BONUS = 0.6;          // extra share for a card you have no copy of at all (completion), scaled by the rare lean
  const BONUS_BASE = { common: 0, uncommon: 0.05, rare: 0.15, epic: 0.35, legendary: 0.7, mythic: 1.1, impossible: 1.5 };
  const BONUS_VERSION = { foil: 0.1, 'full-art': 0.1, icon: 0.35, special: 0.6, golden: 0.6 };
  function bonusOf(r, mods, w) {
    let b = (BONUS_BASE[r] || 0);
    for (const m of mods || []) b += BONUS_VERSION[m] || 0;
    return b * (w ? w.lean : 1) * (w ? w.bonusScale : 1);
  }
  // auto weights: as the common/uncommon/rare part of the catalog fills up, lean harder toward rare new cards
  function blendWeights(own, contents, goal) {
    const keys = new Map();
    for (const c of Object.values(contents || {})) for (const r of Object.keys(c.tabs || {})) for (const row of c.tabs[r]) keys.set(String(row[0]) + ':' + r, r);
    let low = 0, lowOwned = 0;
    for (const [k, r] of keys) { if (r === 'common' || r === 'uncommon' || r === 'rare') { low++; if (own && own.cards.has(k.slice(0, k.lastIndexOf(':')))) lowOwned++; } }
    const lowDone = low ? lowOwned / low : 0;
    const lean = 0.6 + 0.9 * lowDone; // 0.6 (fresh) … 1.5 (low rarities complete)
    if (goal === 'points') return { goal, dupeW: 1, lean: 0, bonusScale: 0, lowDone };
    if (goal === 'collector') return { goal, dupeW: 0.02, lean, bonusScale: 2, lowDone };
    return { goal: 'auto', dupeW: DUPE_WEIGHT, lean, bonusScale: 1, lowDone };
  }
  // content: { size, tabs: { rarity: [[key, canIcon(0|1), chancePercent], ...] } }  (chance = per-slot % from /api/packs/:id/cards)
  // returns exact marginal points (ev), blended value (score), its parts, and the chance a slot is a print you don't own
  function packPointsEV(content, own, vt, w) {
    let ev = 0, dupe = 0, bonus = 0, newP = 0, newC = 0, slotP = 0, unknown = 0;
    const W = w || { dupeW: 1, lean: 0, bonusScale: 0 };
    for (const r of Object.keys(content.tabs || {})) {
      const t = vt[r]; const rows = content.tabs[r];
      if (!t || !(r in BASE)) { unknown += rows.length; continue; }
      const fb = [0, 1].map((x) => t[x].list.reduce((a, o) => a + o.p * o.value * bonusOf(r, o.mods, W), 0));
      for (const row of rows) {
        const key = String(row[0]), x = row[1] ? 1 : 0, o = t[x], q = row[2] / 100;
        slotP += q;
        if (!own || !own.cards.has(key)) { ev += q * o.first; bonus += q * (fb[x] + NEW_CARD_BONUS * W.lean * W.bonusScale * o.first); newP += q; newC += q; continue; }
        for (const v of o.list) {
          const vals = own.groups.get(`${key}:${r}:${v.vk}:-`);
          const g = marginalGain(vals, v.value);
          ev += q * v.p * g;
          if (vals && vals.length) dupe += q * v.p * g;
          else { bonus += q * v.p * v.value * bonusOf(r, v.mods, W); newP += q * v.p; }
        }
      }
    }
    const size = content.size || 1;
    const score = (ev - dupe) + W.dupeW * dupe + bonus;
    return { ev: ev * size, score: score * size, newPts: (ev - dupe) * size, dupePts: W.dupeW * dupe * size, bonus: bonus * size, pNew: slotP ? newP / slotP : 0, newPerOpen: newP * size, newCardsPerOpen: newC * size, unknown };
  }
  // fallback estimate from this browser's own pull history for the pack: mean current value of the cards pulled there
  function historyEV(hist, size, own, w) {
    if (!hist || !hist.length) return null;
    const W = w || { dupeW: 1, lean: 0, bonusScale: 0 };
    let t = 0, sc = 0, n = 0;
    for (const h of hist) {
      const c = { key: h[0], rarity: h[1], modifiers: h[2] ? String(h[2]).split('+') : [] }; if (!(c.rarity in BASE)) continue;
      const vals = own ? own.groups.get(printKey(c)) : null, v = copyScore(c), g = marginalGain(vals, v);
      const fresh = !own || !own.cards.has(String(c.key));
      t += g; sc += vals && vals.length ? W.dupeW * g : v * (1 + bonusOf(c.rarity, c.modifiers, W) + (fresh ? NEW_CARD_BONUS * W.lean * W.bonusScale : 0)); n++;
    }
    if (!n) return null;
    if (!w) return (t / hist.length) * (size || 1);
    return { ev: (t / hist.length) * (size || 1), score: (sc / hist.length) * (size || 1) };
  }
  // collection completion over the cards the packs can drop (unique card × rarity), overall and per pack
  function completionStats(contents, own, total) {
    const all = new Set(), have = new Set(), per = {};
    for (const [id, c] of Object.entries(contents || {})) {
      let n = 0, h = 0;
      for (const r of Object.keys(c.tabs || {})) for (const row of c.tabs[r]) { const k = String(row[0]); n++; all.add(k); if (own && own.cards.has(k)) { h++; have.add(k); } }
      per[id] = n ? h / n : null;
    }
    const denom = total && total >= all.size ? total : all.size;
    return { overall: denom ? (own ? Math.min(own.cards.size, denom) : 0) / denom : null, inPacks: all.size ? have.size / all.size : null, per, catalog: denom };
  }
  const packCost = (p) => (PACK_COST && PACK_COST[p.id] > 0 ? PACK_COST[p.id] : p.price);
  // v9.5: a cached card list was read under the pack's rarity odds at that time. If /api/packs now shows other odds (lucky hour, the Dec 11 Extreme
  // mythic ×2), scale each rarity's per-card chances by live/cached. Rarities the cache has no cards for can't be added (noted).
  function rescaleTabs(tabs, cachedOdds, liveOdds) {
    if (!tabs || !cachedOdds || !liveOdds || typeof liveOdds !== 'object') return { tabs, changed: false, missing: [] };
    let changed = false; const out = {}, missing = [];
    for (const r of Object.keys(tabs)) {
      const a = Number(cachedOdds[r]), b = Number(liveOdds[r]);
      const f = a > 0 && b >= 0 && isFinite(b) ? b / a : 1;
      if (Math.abs(f - 1) > 1e-9) changed = true;
      out[r] = f === 1 ? tabs[r] : tabs[r].map((x) => [x[0], x[1], x[2] * f]);
    }
    for (const r of Object.keys(liveOdds)) if (Number(liveOdds[r]) > 0 && !(tabs[r] && tabs[r].length) && !(Number(cachedOdds[r]) > 0)) missing.push(r);
    return { tabs: out, changed, missing };
  }
  // one row per paid pack: pts per open, pts per orb, and where the number came from (site odds / history estimate / static / unknown)
  function pointsTable({ packs, contents, own, vt, history, now, weights }) {
    const rows = [];
    for (const p of packs || []) {
      if (p.retired || !(p.price > 0) || (p.until && Date.parse(p.until) <= now) || (p.from && Date.parse(p.from) > now)) continue;
      const cost = packCost(p); let ev = null, score = null, src = 'unknown', note = '', parts = null;
      const c = contents && contents[p.id];
      if (c && c.tabs && Object.keys(c.tabs).length) {
        const rs = rescaleTabs(c.tabs, c.odds, p.odds);
        const r = packPointsEV({ size: p.size || c.size, tabs: rs.tabs }, own, vt, weights); ev = r.ev; score = weights ? r.score : r.ev; parts = r; src = vt.estimated ? 'odds~' : 'odds';
        if (r.unknown) note = `${r.unknown} cards with unknown rarity skipped`;
        if (rs.changed) note = (note ? note + '; ' : '') + 'cached card chances rescaled to the live pack odds';
        if (rs.missing.length) note = (note ? note + '; ' : '') + `no cached cards for ${rs.missing.join('/')}`;
        if (p.guaranteeChances || p.lastGolden) note = (note ? note + '; ' : '') + 'guarantee/golden slot not modelled';
      } else {
        const h = history && history[p.id];
        if (h && h.length >= HIST_MIN) { const r = historyEV(h, p.size, own, weights || { dupeW: 1, lean: 0, bonusScale: 0 }); ev = r.ev; score = weights ? r.score : r.ev; src = 'history~'; note = `estimated from ${h.length} of your pulls`; }
        else if (PACK_PTS[p.id] != null) { ev = PACK_PTS[p.id] * p.price; score = ev; src = 'static~'; note = 'pack odds not loaded yet: first-copy static estimate'; }
      }
      rows.push({ id: p.id, name: p.name, price: p.price, cost, ev, score, ptsPerOrb: ev == null ? null : ev / cost, perOrb: score == null ? null : score / cost, parts, src, est: src !== 'odds', note });
    }
    return rows;
  }
  // highest EV/orb, but keep the current pack unless another beats it by more than SWITCH_MARGIN; flag the floor
  function choosePointsPack(rows, currentId, { margin = SWITCH_MARGIN, floor = EV_FLOOR, atCap = false } = {}) {
    const ok = (rows || []).filter((r) => r.perOrb != null && isFinite(r.perOrb));
    if (!ok.length) return null;
    const best = ok.reduce((a, b) => (b.perOrb > a.perOrb || (b.perOrb === a.perOrb && b.cost < a.cost) ? b : a));
    const cur = ok.find((r) => r.id === currentId);
    let pick = best, reason;
    if (!cur) reason = `start: best value/orb`;
    else if (cur.id === best.id) reason = 'still best';
    else if (best.perOrb > cur.perOrb * (1 + margin)) reason = `switch: ${cur.name} ${cur.perOrb.toFixed(3)} fell below ${best.name} ${best.perOrb.toFixed(3)} by more than ${Math.round(margin * 100)}%`;
    else { pick = cur; reason = `hold: ${best.name} ${best.perOrb.toFixed(3)} is within ${Math.round(margin * 100)}% of ${cur.name} ${cur.perOrb.toFixed(3)}`; }
    // floor is on real points (the blend discounts dupes, but they still add points, so a full collection must not stall opening)
    const bestPts = Math.max(...ok.map((r) => (r.ptsPerOrb != null && isFinite(r.ptsPerOrb) ? r.ptsPerOrb : r.perOrb)));
    const below = bestPts < floor;
    return { id: pick.id, row: pick, best, bestPts, reason, floorStop: below && !(atCap && EV_FLOOR_IGNORE_AT_CAP), belowFloor: below };
  }
  // strict argmax of real leaderboard pts/orb (no hysteresis). Ties go to the cheaper pack.
  function chooseBestPointsPack(rows, { floor = EV_FLOOR, atCap = false } = {}) {
    const ok = (rows || []).filter((r) => r.ptsPerOrb != null && isFinite(r.ptsPerOrb));
    if (!ok.length) return null;
    const best = ok.reduce((a, b) => (b.ptsPerOrb > a.ptsPerOrb || (b.ptsPerOrb === a.ptsPerOrb && b.cost < a.cost) ? b : a));
    const below = best.ptsPerOrb < floor;
    return { id: best.id, row: best, best, bestPts: best.ptsPerOrb, reason: 'best pts/orb', floorStop: below && !(atCap && EV_FLOOR_IGNORE_AT_CAP), belowFloor: below };
  }
  // leftover orbs: if the best pack costs more than you have, open the best affordable pack only when its pts/orb is within SWITCH_MARGIN of the best; otherwise wait.
  function chooseAffordablePack(rows, have, reserve = 0, { margin = SWITCH_MARGIN, etaOf, maxWaitMs = SAVE_WAIT_MAX_MS, atCap = false } = {}) {
    const ok = (rows || []).filter((r) => r.ptsPerOrb != null && isFinite(r.ptsPerOrb) && r.cost > 0);
    if (!ok.length) return null;
    const best = ok.reduce((a, b) => (b.ptsPerOrb > a.ptsPerOrb || (b.ptsPerOrb === a.ptsPerOrb && b.cost < a.cost) ? b : a));
    const needOf = (r) => r.cost + (Number(reserve) || 0);
    if (have >= needOf(best)) return { action: 'open', row: best, best, need: needOf(best), reason: 'best' };
    const afford = ok.filter((r) => have >= needOf(r));
    if (!afford.length) return { action: 'wait', row: best, best, need: needOf(best), reason: 'unaffordable' };
    const alt = afford.reduce((a, b) => (b.ptsPerOrb > a.ptsPerOrb || (b.ptsPerOrb === a.ptsPerOrb && b.cost < a.cost) ? b : a));
    if (alt.ptsPerOrb + 1e-12 >= best.ptsPerOrb * (1 - margin)) {
      return { action: 'open', row: alt, best, need: needOf(alt), reason: `affordable: ${alt.name} ${alt.ptsPerOrb.toFixed(3)} is within ${Math.round(margin * 100)}% of ${best.name} ${best.ptsPerOrb.toFixed(3)}` };
    }
    // v10.1: waiting costs nothing in orbs, but it must not run into the cap or last forever → near the cap, or when the wait is longer than maxWaitMs, open the best affordable pack now
    const eta = typeof etaOf === 'function' ? etaOf(needOf(best)) : null;
    if (atCap) return { action: 'open', row: alt, best, alt, need: needOf(alt), reason: `near the orb cap: ${alt.name} now instead of waiting for ${best.name}` };
    if (eta != null && eta > maxWaitMs) return { action: 'open', row: alt, best, alt, need: needOf(alt), reason: `wait for ${best.name} is ${Math.round(eta / 3600e3)} h: opening ${alt.name} ${alt.ptsPerOrb.toFixed(3)} pts/orb instead of ${best.ptsPerOrb.toFixed(3)}` };
    return { action: 'wait', row: best, best, alt, need: needOf(best), reason: 'below-margin' };
  }
  // plain-words split of why a pack scores what it does: new-card points vs rare-card bonus vs duplicates
  function blendWhy(row) {
    const p = row && row.parts; if (!p || !(p.score > 0)) return row && row.src !== 'odds' ? 'estimated value' : '';
    const pct = (x) => Math.round((100 * x) / p.score);
    return `${pct(p.newPts)}% new-print points · ${pct(p.bonus)}% new/rare bonus · ${pct(p.dupePts)}% dupes · ${(100 * p.pNew).toFixed(0)}% of pulls new`;
  }
  const fmtEvTable = (rows) => rows.map((r) => `${r.name} ${r.perOrb == null ? '?' : r.perOrb.toFixed(3)}${r.est ? '~' : ''}`).join(' · ');
  // === BEGIN v9.5 trade-in & Exchange check (read-only: never trades, buys, bids, lists or sells) ===
  // Site (TradeInArc, Dec 11 2026): a standard card trades in for min(points, cap·orbs) pts, a vintage for 1.5·cap·orbs; the trade-in pack is tilted
  // so its cards' expected first-copy score totals the value. "Trade in duplicates" keeps one copy of each version plus vintage, signed, favourites.
  // cap comes from the site (/api/trade-in caps); 0.75 ("standard cards trade in for 75% value") is only our estimate until the site quotes it.
  const TRADE_CAP_GUESS = 0.75;
  function removeValues(sortedDesc, vals) {   // drop the given values (lowest matching copies first)
    const a = sortedDesc.slice();
    for (const v of vals) { const i = a.lastIndexOf(v); if (i >= 0) a.splice(i, 1); }
    return a;
  }
  function tradeInPlan(cards, favs, now = Date.now()) {
    const byVer = new Map(), groups = new Map();
    for (const c of cards || []) {
      if (!c || !c.rarity) continue;
      const v = copyScore(c);
      if (v > 0) { const k = printKey(c); (groups.get(k) || groups.set(k, []).get(k)).push(v); }
      if (c.signature) continue;
      const vk = printKey(c) + '|' + (c.series ?? 1);
      (byVer.get(vk) || byVer.set(vk, []).get(vk)).push(c);
    }
    const spares = [];
    for (const g of byVer.values()) {
      if (g.length < 2) continue;
      g.sort((a, b) => copyScore(b) - copyScore(a));
      for (const c of g.slice(1)) {
        if (c.artistCopy || c.valueless || c.misprint || c.unsellable) continue;
        if (c.heldUntil && Date.parse(c.heldUntil) > now) continue;
        if (favs && favs.has(String(c.key))) continue;
        spares.push(c);
      }
    }
    const rm = new Map();
    let orbs = 0, valueEst = 0;
    for (const c of spares) {
      const sc = copyScore(c), pr = sellPrice(c);
      (rm.get(printKey(c)) || rm.set(printKey(c), []).get(printKey(c))).push(sc);
      orbs += pr; valueEst += Math.min(sc, TRADE_CAP_GUESS * pr);
    }
    let loss = 0;
    for (const [k, vals] of rm) {
      const all = (groups.get(k) || []).slice().sort((a, b) => b - a);
      loss += printTotalSorted(all) - printTotalSorted(removeValues(all, vals));
    }
    return { n: spares.length, loss, orbs, valueEst };
  }
  // share of a pack's first-copy points that are still worth full points to you (new prints) — used to discount trade-in cards
  function newShareOf(row, contents, vt) {
    const c = row && contents && contents[row.id];
    if (!c || !c.tabs || !(row.ev > 0)) return null;
    const all = packPointsEV({ size: c.size, tabs: c.tabs }, buildOwnership([]), vt).ev;
    return all > 0 ? Math.min(1, row.ev / all) : null;
  }
  // most orbs worth paying on the Exchange for one copy you don't own yet, at your current best pts/orb (standard version)
  function exchangeCeilings(bestPtsPerOrb) {
    if (!(bestPtsPerOrb > 0)) return null;
    const out = {};
    for (const r of EV_RARITIES) out[r] = copyScore({ rarity: r, modifiers: [] }) / bestPtsPerOrb;
    return out;
  }
  function tradeAdvice() {
    if (!S.colKnown || !S.ownedCards) return null;
    const now = Date.now();
    if (!S.tradePlan || S.tradeDirty || now - (S.tradePlanAt || 0) > 60e3) {
      S.tradePlan = tradeInPlan(S.ownedCards, S.favs, now); S.tradePlanAt = now; S.tradeDirty = false;
    }
    const plan = S.tradePlan, ch = S.ptsChoice, best = ch && ch.row;
    const bestPts = ch && ch.bestPts > 0 ? ch.bestPts : (best ? (best.basePts ?? best.ptsPerOrb ?? best.perOrb) : null);   // v10.1: base rate, never the signed-inflated one
    const share = best ? newShareOf(best, S.contents, S.vt || versionTable(S.modOdds, S.shownOdds)) : null;
    const q = S.tradeQuote && now - S.tradeQuote.at < 30 * 60e3 && S.tradeQuote.value != null ? S.tradeQuote : null;
    const value = q ? q.value : plan.valueEst;
    const f = share != null ? share : 0.8;
    const gain = value * f;
    return { plan, value, quoted: !!q, quoteAt: q ? q.at : 0, share: f, shareEst: share == null, gain, net: gain - plan.loss,
      sellPts: bestPts ? plan.orbs * bestPts : null, sellNet: bestPts ? plan.orbs * bestPts - plan.loss : null, ceil: exchangeCeilings(bestPts), bestPts };
  }
  // === END v9.5 trade-in & Exchange check ===

  // ───── v12.5: vintage copies on points (David, Dec 17 2026) ─────
  // Site code (TradeInArc): a vintage copy trades in for 1.5 · cap · orbs pts (cap: 0.75 is our guess until the site quotes it). Snoutal (YouTube):
  // the multiplier grows ~2.5% a day up to ~10× after ~3 months. Both are ESTIMATES. Decisions use the low end (1.5×, today's site rule) so they
  // can only keep more; the panel lists copies where a MANUAL trade-in at that low end beats keeping by ≥15%. The opener never opens or presses
  // any Trade-in control (isTradeInControl + the fetch interlock still refuse it).
  const VIN_MULT0 = 1.5, VIN_GROW = 0.025, VIN_MULT_MAX = 10, VIN_FLAG_EDGE = 1.15;
  function isVintageCopy(c) {
    if (!c || c.signature || c.artistCopy || c.valueless) return false;
    if (c.misprint) return true;
    const k = itemKeyOf(c); return !!k && k.startsWith('vintage|');
  }
  function vinMult(days) { return Math.min(VIN_MULT_MAX, VIN_MULT0 * Math.pow(1 + VIN_GROW, Math.max(0, days || 0))); }
  function vinShare() {
    const now = Date.now(); if (S.vinSh && now - S.vinSh.at < 60e3) return S.vinSh.v;
    const v = vinShare0(); S.vinSh = { at: now, v }; return v;
  }
  function vinShare0() {
    try { const ch = S.ptsChoice, best = ch && ch.row; const sh = best ? newShareOf(best, S.contents, S.vt || versionTable(S.modOdds, S.shownOdds)) : null; return sh != null && sh > 0 ? Math.min(1, sh) : 0.8; } catch (_) { return 0.8; }
  }
  // trade-in points of one vintage copy: lo = 1.5×cap×orbs (site rule), hi = with Snoutal's growth by copy age (upper bound: it may have turned vintage later)
  function vinTradeIn(c, now = Date.now()) {
    if (!isVintageCopy(c)) return null;
    const k = itemKeyOf(c), q = k ? aucQuoteMem()[k] : null;
    const orbs = q && q.quick > 0 ? q.quick : sellPrice(c);
    if (!(orbs > 0)) return null;
    const t = Date.parse(c.mintedAt || ''), days = isFinite(t) ? Math.max(0, (now - t) / 864e5) : 0, base = TRADE_CAP_GUESS * orbs;
    return { lo: VIN_MULT0 * base, hi: vinMult(days) * base, orbs, days, quoted: !!(q && q.quick > 0) };
  }
  // points a vintage copy is worth kept-for-trade-in (low estimate × share of trade-in pack points that are new prints for you)
  function vinKeepPts(c, now = Date.now()) { const v = vinTradeIn(c, now); return v ? v.lo * vinShare() : 0; }
  function vinFlags(now = Date.now()) {
    if (!S.colKnown || !Array.isArray(S.ownedCards)) return [];
    if (S.vinFl && now - S.vinFl.at < 60e3 && S.vinFl.n === S.ownedCards.length) return S.vinFl.rows;
    const f = vinShare(), r = (typeof aucSafeRate === 'function' ? aucSafeRate() : 0) || 0, out = [];
    for (const c of S.ownedCards) {
      if (c.heldUntil && Date.parse(c.heldUntil) > now) continue;
      const v = vinTradeIn(c, now); if (!v) continue;
      const score = copyScore(c); if (!(score > 0)) continue;
      const n = S.verCount.get(versionKey(c)) || 1, keep = dupMarginal(score, n);
      const k = itemKeyOf(c), q = k ? aucQuoteMem()[k] : null, est = q && (q.sold > 0 ? q.sold : q.est);
      const sale = est > 0 && r > 0 ? aucNet(est) * r : 0;
      const trade = v.lo * f;
      if (trade >= VIN_FLAG_EDGE * Math.max(keep, sale, 1)) out.push({ c, name: c.name, rarity: c.rarity, trade, hi: v.hi * f, keep, sale, n });
    }
    out.sort((a, b) => (b.trade - Math.max(b.keep, b.sale)) - (a.trade - Math.max(a.keep, a.sale)));
    S.vinFl = { at: now, n: S.ownedCards.length, rows: out };
    return out;
  }
  function vinLines() {
    try {
      const fl = vinFlags(); if (!fl.length) return [];
      const top = fl.slice(0, 6).map((x) => esc(x.name) + ' [' + esc(x.rarity) + (x.n > 1 ? ' ×' + x.n : '') + '] ≈' + Math.round(x.trade).toLocaleString() + (x.hi > x.trade * 1.05 ? '–' + Math.round(x.hi).toLocaleString() : '') + ' pts vs keep ' + Math.round(x.keep).toLocaleString() + (x.sale > 0 ? ' / sell ' + Math.round(x.sale).toLocaleString() : ''));
      return ['<div data-vinflag><b>Vintage: manual trade-in looks better (estimate, ≥15% margin)</b> for ' + fl.length + ' cop' + (fl.length === 1 ? 'y' : 'ies') + ': ' + top.join(' · ') + '. Check the site\'s own trade-in quote first (payouts have been reported buggy). The opener never opens or presses Trade-in.</div>'];
    } catch (_) { return []; }
  }
  // === END v8.9 points EV ===
  // === END v8 pick ===

  // ───────────────────────── actions ─────────────────────────
  async function selectPack(p) {
    for (let i = 0; i < 3 && packBtn(p.name) && !isFront(p.name); i++) { await pause(300, 700); await hpress(packBtn(p.name)); await sleep(rnd(500, 850)); }
    const ok = await waitFor(() => isFront(p.name) && openBtn(), 3000);
    if (!ok) log(`can't select ${p.name} (selected: "${selectedName()}")`);
    return !!ok;
  }
  // v9.4: site redeploy Dec 9 2026 (index-…tcd.js). The multi-card reveal (bs: bulk / multi-pack opens, and the box summary after "Skip all") now has ONE action button:
  // "Flip all" until the cards are flipped, then "Done". The site also ignores a click on that button for 600 ms after the reveal
  // appears and for 600 ms after "Flip all" is clicked, so a click just after the flip can do nothing. The button is re-found
  // right before each click, so a stale "Done" is never clicked while it still says "Flip all".
  const FLIP_ALL_RE = /^Flip all$/;
  const REVEAL_GUARD_MS = 600;
  async function closeDialog(why) {
    if (why) warn('closing the pack window:', why);
    for (let i = 0; i < 5; i++) {
      const d = packDialog(); if (!d) return;
      const done = byText(d, 'button', /^Done$/), skip = byText(d, 'button', /^Skip$/), flip = byText(d, 'button', FLIP_ALL_RE);
      if (usable(done)) { await pause(700, 1200); await hpress(done, () => !!packDialog()); }
      else if (usable(skip)) { await pause(300, 600); await hpress(skip, () => !!packDialog()); }
      else if (usable(flip)) { await pause(400, 800); await hpress(flip, () => !!packDialog()); }   // v9.4: flip first; the next pass finds Done
      else { passGuard(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
      await sleep(rnd(600, 900));
    }
  }
  async function reveal() {
    S.phase = null;
    const t0 = Date.now();
    let flippedAt = 0;
    while (packDialog()) {
      if (Date.now() - t0 > 60e3) { await closeDialog('reveal took over 60s'); break; }
      const d = packDialog();
      const done = byText(d, 'button', /^Done$/);
      if (usable(done)) {
        await pause(900, 1500);
        if (flippedAt && Date.now() - flippedAt < REVEAL_GUARD_MS + 250) await sleep(REVEAL_GUARD_MS + 250 - (Date.now() - flippedAt));
        const d2 = packDialog(); if (!d2) break;
        const done2 = byText(d2, 'button', /^Done$/);
        if (usable(done2)) await hpress(done2, () => !!packDialog());
        await sleep(rnd(500, 800)); continue;
      }
      const skip = byText(d, 'button', /^Skip$/);
      if (usable(skip)) { await pause(400, 800); await hpress(skip, () => !!packDialog()); await sleep(rnd(400, 700)); continue; }
      const flip = byText(d, 'button', FLIP_ALL_RE);
      if (usable(flip)) { await pause(500, 1100); if (packDialog() && usable(flip) && await hpress(flip, () => !!packDialog())) { flippedAt = Date.now(); } await sleep(rnd(300, 600)); continue; }
      await sleep(200);
    }
  }
  // v12.6: a pack that costs orbs. Free / daily packs (price 0) are never paid packs.
  function isPaidPack(p) { return !!p && !(Number(p.price) === 0 || (!p.price && (p.daily || p.once))); }
  function paidPacksOff() { return true; }   // v14.5.0 (C5): hard-locked OFF
  async function open(p) {
    S.phase = null;
    if (paidPacksOff() && isPaidPack(p)) { log('not opening ' + (p && p.name) + ': paid packs are OFF (market-only)'); return 'skipped'; }   // v12.6 backstop
    if (S.inFlight) return 'skipped';
    if (!packBtn(p.name)) { log(`${p.name} isn't in the carousel`); return 'skipped'; }
    if (!(await selectPack(p))) return 'skipped';
    const gap = MIN_GAP_MS - (Date.now() - S.lastOpenAt);
    if (gap > 0) await sleep(gap + rnd(0, 1500));
    const btn = openBtn();
    if (!usable(btn) || !isFront(p.name) || S.inFlight || packDialog()) { log(`not opening ${p.name}: button "${txt(btn)}"${btn?.disabled ? ' (disabled)' : ''}`); return 'skipped'; }
    const seq = S.openSeq, before = toast();
    setStatus(`Opening ${p.name}…`, 'work');
    log(`open ${p.name} ("${txt(btn)}")`);
    S.lastOpenAt = Date.now();
    if (!(await hpress(btn, () => usable(btn) && isFront(p.name) && !S.inFlight && !packDialog() && !agreeGate()))) { log(`not opening ${p.name}: the page changed before the click`); return 'skipped'; }
    const answered = await waitFor(() => S.openSeq > seq || (toast() && toast() !== before), OPEN_TIMEOUT_MS);
    if (!answered) { siteDown('no answer in 70s'); await closeDialog('no answer'); return 'failed'; }
    await waitFor(() => S.openSeq > seq, 3000);
    if (S.lastOpen?.ok && S.openSeq > seq) {
      if (cfg.mode === 'hunt' && p.price > 0 && p.id !== DEFAULT_PACK) stats.huntSpent = (stats.huntSpent || 0) + p.price;
      await waitFor(() => packDialog(), 4000); await reveal(); S.fails = 0;
      try { await maybeFavSigned(); } catch (e) { warn('favourite error', e); }
      return 'ok';
    }
    const t = toast() !== before ? toast() : '';
    warn(`${p.name} failed: ${t || 'no message'}${S.lastOpen ? ` (HTTP ${S.lastOpen.status}${S.lastOpen.error ? ', ' + S.lastOpen.error : ''})` : ''}`);
    if (/signed out/i.test(t)) S.signedOut = true;
    if (S.lastOpen?.agree || AGREE_ERR_RE.test(t) || agreeGate()) { S.agreeHintAt = S.agreeHintAt || Date.now(); if (packDialog()) await closeDialog('agreement needed'); return 'failed'; }
    if (/slow down/i.test(t) && Date.now() > S.slowUntil) slowDown();
    if (/error 5\d\d|no connection|timed out|couldn't confirm/i.test(t) && Date.now() > S.downUntil) siteDown(t.replace(/^.*·\s*/, ''));
    S.fails++;
    if (packDialog()) await closeDialog('failed open');
    return 'failed';
  }
  // v11.4: the daily Claim is not pressed in the same second the 7 PM ET reset opens it: a random 20 s - 3 min wait (15% of days up to 3x longer), and it is held
  // (at most 20 min, the claim stays available all day) while claim + balance would pass the cap, so the wallet is spent down first and nothing can be clipped.
  async function claimOrbs() {
    const b = byText(document, 'header button, [data-wallet] ~ * button, button', /^Claim\s*·/);
    if (!usable(b) || packDialog()) return false;   // v12.5.2: a momentarily missing / hidden Claim button no longer restarts the random claim delay
    { const now = Date.now();
      if (!S.claimSeenAt) { S.claimSeenAt = now; S.claimDelay = rnd(20e3, 180e3) * (Math.random() < 0.15 ? 3 : 1); }
      const waited = now - S.claimSeenAt, m = /Claim\s*·\s*([\d,]+)/.exec(txt(b)), amt = m ? Number(m[1].replace(/,/g, '')) || 3000 : 3000, bal = balance();
      const spending = Date.now() - (S.lastOpenAt || 0) < 5 * 60e3;
      if (!claimMayProceed(waited, S.claimDelay, bal, amt, orbCap(), spending)) return false;
      if (bal != null && bal + amt > orbCap() - 150) warn('claim lands over ' + (orbCap() - 150).toLocaleString() + ': wallet ' + Math.round(bal) + ' + claim ' + amt + ' = ' + Math.round(bal + amt) + (spending ? ' (held 3 h while spending down)' : ' (nothing spent in the last 5 min)'));
    }
    S.claimSeenAt = 0;
    S.claiming = true;
    try {
      setStatus('Claiming daily orbs…', 'work');
      await pause(500, 1200); await hpress(b, () => usable(b) && !packDialog()); await sleep(rnd(1200, 2000));
      return true;
    } finally { S.claiming = false; }
  }

  // ───────────────────────── selling duplicates (optional, OFF by default) ─────────────────────────
  const versionKey = printKey; // official print key (no series); used to count copies for diminishing returns
  const serialOf = (uid) => (String(uid).replace(/[^0-9a-f]/gi, '').slice(0, 12).toUpperCase().match(/.{1,4}/g) || []).join('-'); // what the card face shows
  function sellPrice(c) {
    const t = S.sellCfg || SELL_FALLBACK; let v = t.rarities[c.rarity] ?? 0;
    const mods = c.rarity === 'impossible' ? { ...t.modifiers, ...(t.supremeModifiers || {}) } : t.modifiers;
    for (const m of c.modifiers || []) v *= mods[m] ?? 1;
    return Math.round(v * (t.difficulties?.[c.difficulty] ?? 1));
  }
  function protectReason(c) {
    if (!c || !c.uid) return 'no uid';
    if (c.signature) return 'signed';
    if (String(c.key) === AUC_NEVER_KEY || String(c.uid) === AUC_NEVER_UID) return 'Zorin';
    if (c.artistCopy) return 'artist copy';
    if (c.valueless) return 'valueless';
    if (c.unsellable) return 'unsellable';
    // Site isVintage (Dec 1 2026) is !signature && (misprint || rarity changed). Signed cards are not vintage; they are already skipped above.
    if (c.misprint) return 'misprint/vintage';
    if (isVintageCopy(c)) return 'vintage (a manual trade-in pays more points than selling it for orbs)';   // v12.5
    if ((c.modifiers || []).some((m) => m === 'golden' || m === 'special' || m === 'icon')) return 'golden/special/icon';
    if (!(c.rarity in BASE)) return 'unknown rarity';
    if (cfg.protectHigh && (c.rarity === 'legendary' || c.rarity === 'mythic' || c.rarity === 'impossible')) return 'Legendary/Mythic/Supreme';   // v11.4: legendary too (David's rule: never quick-sell legendary+)
    if (S.favs.has(String(c.key))) return 'favourite';
    if (c.notForTrade) return 'not for trade';   // David's rules: never auto-sell Not-for-trade or >2,000-pt cards (the site itself refuses held / untradeable sales)
    if (copyScore(c) > 2000) return 'worth over 2,000 pts';
    return null;
  }
  // +EV uses the MARGINAL score of the n-th copy (score/sqrt(n)), not the full first-copy score.
  // EM_PTS_PER_ORB is first-copy Easy & Medium EV (0.855). A full binder earns less per orb, so this can oversell — selling stays OFF by default.
  // v10.6: a sole copy may be quick-sold only if it is a Hard/Insane/Extreme holo or full-art rare/epic (research: only these pay ≥ 2.3 orbs/pt)
  // and the orbs × best pack pts/orb beat its full board score by max(15%, 15 pts)
  function soleOk(c) {
    if (!c || c.signature || c.artistCopy || c.valueless || c.misprint || c.unsellable) return false;
    if (c.rarity !== 'rare' && c.rarity !== 'epic') return false;
    if (!/^(hard|insane|extreme)$/i.test(String(c.difficulty || ''))) return false;
    const m = c.modifiers || [];
    if (!m.some((x) => x === 'foil' || x === 'full-art') || m.some((x) => x === 'icon' || x === 'golden' || x === 'special')) return false;
    if (S.favs.has(String(c.key))) return false;
    return copyScore(c) <= 2000;
  }
  // v12: destination-aware selling. The orbs a sale frees are valued at the best KNOWN use that is short of orbs right now: an armed save, a gate-passing
  // buy order the wallet can't fund yet, or a gate-passing Exchange listing it can't afford yet. Only the shortfall earns that rate; the rest earns the best
  // pack rate. With no such use this is exactly the old pack-based test. The usual margins (0.92 for duplicates, 15% / 15 pts for sole copies) still apply.
  function sellDest() {
    const bal = balance(); let use = null;
    if (bal == null) return null;
    const take = (ppo, need, what) => { const short = need - bal; if (ppo > 0 && short > 0 && (!use || ppo > use.ppo)) use = { ppo, short, what }; };
    try { const t = S.tgt; if (t && t.ppo > 0 && t.price > 0) take(t.ppo, t.price + mktKeep(), 'save: ' + t.name); } catch (_) {}
    try { if (cfg.orders !== false) for (const row of ordPlan()) { const v = row.v; if (!row.ok && v && v.ppo >= v.need && /reserve|balance/i.test(v.why || '')) take(v.ppo, row.price + ordKeep(), 'order: ' + row.sp.rarity + ' ' + (row.sp.combo || 'standard')); } } catch (_) {}
    try { if (cfg.market) for (const c of marketCandidates()) take(c.ppo, (c.from || 0) + mktKeep(), 'Exchange: ' + c.name); } catch (_) {}
    try { const k = ordSink(); if (k) { take(k.val, k.room, 'sink: ' + k.sp.id + ' (' + k.ppo.toFixed(2) + ' pts/orb × ' + ORB_VAL_K + ')'); } } catch (_) {}   // v12.5
    return use;
  }
  function sellRate(price, best) {
    const d = sellDest();
    if (!d || !(d.ppo > best) || !(price > 0)) return best;
    const part = Math.min(price, d.short);
    return (part * d.ppo + (price - part) * best) / price;
  }
  const wantsToSell = (c, price, score, n) => {
    if (n === 1 && soleOk(c)) {
      if (!S.colKnown || !(S.colAt > 0) || S.colSuspect) return false;
      const best = paidPacksOff() ? Math.max(Number(S.ptsChoice?.bestPts) || 0, 1.00) : S.ptsChoice?.bestPts;   // v14.5.0 (N5a)
      if (!(best > 0) || !(price > 0) || !(score > 0)) return false;
      { const d = sellDest(); if (d && /^sink:/.test(d.what) && d.ppo > best && !(price * best * 0.92 > score + 0.05)) return price * sellRate(price, best) >= ORB_VAL_EDGE * score && sellLossOk(score) && sellGainOk(price, sellRate(price, best), score, 'quick'); }   // v12.5
      return sellGainOk(price, sellRate(price, best), score, 'quick');
    }
    if (!(n > 1)) return false;
    // v10.2 (David, Dec 14: only act when it gains points): the +EV check applies to EVERY policy, "all" included, and nothing is sold
    // when the collection or the best base pack rate is unknown (no fallback rate that could oversell).
    if (!S.colKnown || !(S.colAt > 0)) return false;
    const best = paidPacksOff() ? Math.max(Number(S.ptsChoice?.bestPts) || 0, 1.00) : S.ptsChoice?.bestPts;   // v14.5.0 (N5a): market-ladder replacement rate
    if (!(best > 0)) return false;
    const rate = sellRate(price, best), lost = dupMarginal(score, n), d = sellDest();
    if (!(d && /^sink:/.test(d.what) && d.ppo > best)) return price * rate * 0.92 > lost + 0.05;   // unchanged v11.6 rule (destination-aware)
    if (price * best * 0.92 > lost + 0.05) return true;   // passes at the pack rate alone
    return price * rate >= ORB_VAL_EDGE * lost && sellLossOk(lost);   // v12.5: order-valued sale - 25% margin + daily loss guard
  };
  function queueSell(c, why) {
    if (!cfg.sell || !c.uid || c.syntheticUid || S.queued.has(c.uid) || S.queue.length >= 300) return;
    const r = protectReason(c); if (r) return;
    const price = sellPrice(c), score = copyScore(c);
    if (!(price > 0)) return;
    const n = S.verCount.get(versionKey(c)) || 0;
    if (!wantsToSell(c, price, score, n)) return;         // never queue what the policy would not sell
    S.queue.push({ uid: c.uid, key: c.key, name: c.name, rarity: c.rarity, difficulty: c.difficulty, modifiers: c.modifiers || [], series: c.series, ver: versionKey(c), why });
    S.queued.add(c.uid);
  }
  function onOpenedCards(cards, newUids) {
    const known = S.colKnown, fresh = new Set(Array.isArray(newUids) ? newUids : []);
    const haveNew = Array.isArray(newUids);
    for (const c of cards) {
      const v = versionKey(c), have = S.verCount.get(v) || 0;
      S.verCount.set(v, have + 1);
      if (S.ownedCards) { S.ownedCards.push(c); S.ownedMut = (S.ownedMut || 0) + 1; }   // v13.0.1
      if (c.uid) S.pullLog.push({ uid: c.uid, c, at: Date.now() });
      try { ledOwnMark(c); } catch (_) {}
      if (!c.uid || !haveNew) continue;
      if (known && have < 1 && fresh.has(c.uid) && soleOk(c)) { queueSell(c, 'sole'); continue; }   // v10.6: a new sole holo/full-art rare/epic (gain-tested)
      if (fresh.has(c.uid)) continue;                          // only copies the site did NOT mark as new
      if (known && have < 1) continue;                         // and that we also know we already own
      queueSell(c, 'opened');
    }
    S.recent = [...cards.map((c) => c.uid).filter(Boolean), ...S.recent].slice(0, 40);
    { const t = Date.now(); S.pullLog = S.pullLog.filter((p) => t - p.at < 30 * 60e3); }
  }
  // the site's own collection chips (Easy 2,904 / 3,042 …): /api/gallery/progress → { levels, sets: {Easy:{owned,total}}, packs: [{id, owned, total}] }
  function onProgress(j) {
    if (!j || typeof j !== 'object' || !j.sets) return;
    S.progress = { sets: j.sets, packs: Array.isArray(j.packs) ? j.packs : [], levels: j.levels || null, at: Date.now() };
    if (j.levels && j.levels.total) S.catalogTotal = j.levels.total;
    S.evDirty = true;
  }
  // v10.5.1: the site reads /api/collection in several shapes — ?format=split is your WHOLE collection; ?recent=1 (Recent pulls on the home page), ?keys=a,b (trade dialogs),
  // ?key=… and ?player=… return only a handful of cards with the same { cards } shape. Only the full read may replace the owned-card model.
  function isFullCollectionUrl(u) {
    const q = String(u || '').split('#')[0].split('?')[1];
    if (!q) return true;
    try { for (const k of new URLSearchParams(q).keys()) if (k !== 'format') return false; return true; } catch (_) { return false; }
  }
  // v11.5: pulls answered by the site in the last 30 min {uid, c, at}; pullsMissingFrom() is the pure part of the race fix
  function pullsMissingFrom(cards, t0, pulls = S.pullLog, gone = S.gone) {
    if (!(t0 > 0) || !Array.isArray(pulls) || !pulls.length || !Array.isArray(cards)) return [];
    const have = new Set(); for (const c of cards) if (c && c.uid) have.add(c.uid);
    return pulls.filter((p) => p && p.uid && p.at >= t0 && !have.has(p.uid) && !(gone && gone.has(p.uid))).map((p) => p.c);
  }
  // v11.6: uids named by a successful sell / list / trade request (or its answer) are gone, whoever sent it
  function goneFromRequest(res, reqBody, j) {
    try {
      if (!res || !res.ok) return;
      const ids = new Set(), add = (x) => { if (typeof x === 'string' && x) ids.add(x); else if (x && typeof x === 'object' && typeof x.uid === 'string') ids.add(x.uid); };
      let b = null; try { b = typeof reqBody === 'string' ? JSON.parse(reqBody) : (reqBody && typeof reqBody === 'object' ? reqBody : null); } catch (_) {}
      if (b) { add(b.uid); if (Array.isArray(b.uids)) b.uids.forEach(add); if (Array.isArray(b.cards)) b.cards.forEach(add); }
      if (j && typeof j === 'object') { if (Array.isArray(j.sold)) j.sold.forEach(add); if (Array.isArray(j.uids)) j.uids.forEach(add); }
      for (const u of ids) markGone(u);
    } catch (_) {}
  }
  // v11.6: a copy that is sold / traded / listed by ANY route (this script, the site's own buttons, another tab) is remembered as gone for 1 h and its logged pull is dropped, so a read can never re-add it
  function markGone(uid) {
    if (!uid) return; S.gone.set(uid, Date.now()); S.pullLog = S.pullLog.filter((p) => p.uid !== uid);
    if (S.gone.size > 5000) { const t = Date.now(); for (const [u, at] of S.gone) if (t - at > 3600e3) S.gone.delete(u); }
  }
  function onCollection(j, t0) {
    if (!j || !Array.isArray(j.cards)) return;
    // ?format=split sends per-copy rows plus shared card "bases"; merge them like the site does ({...bases[key], ...copy})
    const cards = j.bases && typeof j.bases === 'object' ? j.cards.map((e) => (e && j.bases[e.key] ? { ...j.bases[e.key], ...e } : e)) : j.cards;
    if (j.bases && typeof j.bases === 'object') S.levelBases = j.bases;   // v12.1: today's level data → exact vintage/plain item keys
    // v10.6 safeguard: a full read that would shrink the model by more than half, with no sale/trade/buy in the last 10 min, is ignored
    // (selling and auctions pause meanwhile); three matching reads in a row are accepted as real
    const prevN = S.colKnown && Array.isArray(S.ownedCards) ? S.ownedCards.length : 0;
    if (prevN >= 20 && cards.length < prevN * 0.5 && !(Date.now() - (S.lastColChangeAt || 0) < 10 * 60e3)) {
      const k = S.colShrink && Math.abs(S.colShrink.n - cards.length) <= Math.max(2, cards.length * 0.02) ? S.colShrink.k + 1 : 1;
      S.colShrink = { n: cards.length, prev: prevN, k, at: Date.now() };
      if (k < 3) {
        S.colSuspect = true; S.colRetryAt = Date.now() + rnd(2, 4) * 60e3;
        warn('ignored a collection read that shrank ' + prevN + ' → ' + cards.length + ' copies with no sale/trade/buy in the last 10 min (' + k + '/3; selling and auctions paused)');
        return;
      }
      warn('collection read shrank ' + prevN + ' → ' + cards.length + ' copies three times in a row — accepting it');
    }
    S.colShrink = null; S.colSuspect = false;
    try { ledColSeen(cards); } catch (_) {}
    // v11.5: a read that STARTED before some of our own pulls were answered can come back without them; those pulls (uid not in the read, landed after t0) are kept
    // a copy the model had that this read no longer lists, and that the read could not have missed (it started after the pull), is gone: sold / traded / listed
    try { if (Array.isArray(S.ownedCards) && t0 > 0) { const have = new Set(); for (const c of cards) if (c && c.uid) have.add(c.uid); const born = new Map(S.pullLog.map((p) => [p.uid, p.at])); for (const c of S.ownedCards) { if (!c || !c.uid || c.syntheticUid || have.has(c.uid)) continue; const at = born.get(c.uid); if (at == null || at < t0) markGone(c.uid); } } } catch (_) {}
    const kept = pullsMissingFrom(cards, t0), model = kept.length ? cards.concat(kept) : cards;
    if (kept.length) log('collection read started before ' + kept.length + ' of my pulls landed — kept them in the model');
    S.ownedCards = model.slice(); S.verCount = new Map(); S.colKnown = true; S.colAt = Date.now(); S.colFails = 0; S.colNote = '';
    for (const c of model) { const v = versionKey(c); S.verCount.set(v, (S.verCount.get(v) || 0) + 1); }
    S.own = buildOwnership(model); S.evDirty = true;
    log(`collection read: ${cards.length} copies in ${S.own.groups.size} prints`);
    if (Array.isArray(j.lastPull)) S.recent = j.lastPull.slice(0, 40);
    S.olderQueued = false;
    S.colPartial = j.fromHoldingsPartial === true;   // v14.6.0 fix: a full /api/collection read or 100% holdings hydration clears the partial flag
  }
  // ───── v14.6.0: Passive /api/holdings + /api/versions + read-only IndexedDB gdg-versions decoder ─────
  // Exact match to gachagd.com's Pt/Ft/It/Lt bitmasks and expansion (zero extra network requests).
  const HOLD_MODS = Object.freeze(['foil', 'full-art', 'icon', 'special', 'golden']);
  const HOLD_FLAGS = Object.freeze(['artistCopy', 'valueless', 'notForTrade', 'untradeable', 'signedDraw', 'unsellable']);
  function verCache() { return S.verCache || (S.verCache = new Map()); }
  function verCacheMerge(versions, bases = null) {
    const vc = verCache();
    if (bases && typeof bases === 'object') {
      S.levelBases = Object.assign(S.levelBases || {}, bases);
    }
    if (!versions || typeof versions !== 'object') return 0;
    let added = 0;
    for (const [vid, vobj] of Object.entries(versions)) {
      if (!vobj || typeof vobj !== 'object') continue;
      const b = (bases && bases[vobj.key]) || (S.levelBases && S.levelBases[vobj.key]);
      vc.set(String(vid), b ? { ...b, ...vobj } : vobj);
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
          req.onupgradeneeded = () => {
            aborted = true;
            try { req.transaction && req.transaction.abort(); } catch (_) {}
          };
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
            const getAll = tx.objectStore('batches').getAll();
            tx.oncomplete = () => resolve(Array.isArray(getAll.result) ? getAll.result : []);
            tx.onerror = () => resolve([]);
            tx.onabort = () => resolve([]);
          } catch (_) { resolve([]); }
        });
        let added = 0;
        const vc = verCache();
        for (const raw of rows) {
          try {
            const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (!obj || typeof obj !== 'object') continue;
            for (const [k, v] of Object.entries(obj)) {
              if (v && typeof v === 'object') { vc.set(String(k), v); added++; }
            }
          } catch (_) {}
        }
        return added;
      } finally {
        try { db.close(); } catch (_) {}
      }
    } catch (_) { return 0; }
  }
  function decodeHoldingCard(row, ver) {
    const mods = Number(row.mods) || 0;
    const card = { ...ver, modifiers: HOLD_MODS.filter((_, i) => (mods & (1 << i)) !== 0) };
    if (row.first !== undefined) card.uid = row.first;
    if (row.series !== undefined) card.series = row.series;
    const flags = Number(row.flags) || 0;
    for (let i = 0; i < HOLD_FLAGS.length; i++) if (flags & (1 << i)) card[HOLD_FLAGS[i]] = true;
    const ex = row.extras;
    if (ex && typeof ex === 'object') {
      for (const k in ex) if (k[0] !== '~') card[k] = ex[k];
      if (Array.isArray(ex['~absent'])) for (const k of ex['~absent']) delete card[k];
    }
    return card;
  }
  function expandHoldingRow(row, ver) {
    const n = Math.max(0, Math.floor(Number(row.n) || 0));
    if (n <= 0 || !ver) return [];
    const card = decodeHoldingCard(row, ver);
    const newest = row.newest;
    const firstHold = row.firstHold;
    const holds = Array.isArray(row.holds) ? row.holds.slice() : [];
    if (firstHold) {
      const idx = holds.indexOf(firstHold);
      if (idx >= 0) holds.splice(idx, 1);
    }
    const out = [];
    const c1 = { ...card, ...(newest !== undefined ? { mintedAt: newest } : {}), ...(firstHold ? { heldUntil: firstHold } : {}) };
    if (!c1.uid) { c1.uid = 'h:' + String(row.v) + ':1'; c1.syntheticUid = true; }
    out.push(c1);
    for (let i = 2; i <= n; i++) {
      const base = { ...card, ...(newest !== undefined ? { mintedAt: newest } : {}), uid: 'h:' + String(row.v) + ':' + i, syntheticUid: true };
      const h = holds[i - 2];
      if (h) base.heldUntil = h;
      out.push(base);
    }
    return out;
  }
  function hydratePendingHoldings(allowPartial = false) {
    const ph = S.pendingHoldings;
    if (!ph || !ph.j || !Array.isArray(ph.j.holdings)) return false;
    const vc = verCache(), rows = ph.j.holdings;
    let missing = 0;
    for (const r of rows) if (r && r.v != null && !vc.has(String(r.v))) missing++;
    if (missing > 0) {
      if (!allowPartial) return false;
      if (rows.length > 0 && (rows.length - missing) / rows.length < 0.90) return false;
    }
    const cards = [];
    for (const r of rows) {
      if (!r || r.v == null) continue;
      const ver = vc.get(String(r.v));
      if (!ver) continue;
      const exp = expandHoldingRow(r, ver);
      for (const c of exp) cards.push(c);
    }
    if (missing > 0) {
      // v14.6.0 fix: accept the >=90% read, flag it PARTIAL (blocks Exchange / Buy-now / snipe spending) and KEEP the raw payload so the
      // next passive /api/versions can re-hydrate to 100%. Retry from the read-only IndexedDB cache at a slow, jittered pace (no requests).
      ph.partialApplied = true;
      if (!ph.retryScheduled) {
        ph.retryScheduled = true;
        ph.timer = setTimeout(() => { ph.retryScheduled = false; try { holdingsIdbRetry(); } catch (_) {} }, rnd(2, 5) * 60e3);
      }
      log('holdings hydrated (partial: ' + (rows.length - missing) + '/' + rows.length + ' rows, ' + missing + ' missing version(s)) — buys/snipes paused until complete');
      const before = S.colAt;
      onCollection({ cards, bases: ph.j.bases, lastPull: ph.j.lastPull, fromHoldingsPartial: true }, ph.t0);
      if (S.colAt === before) S.colPartial = true;   // shrink-guard rejected the read: keep the partial flag anyway
      return false;
    }
    if (ph.timer) { try { clearTimeout(ph.timer); } catch (_) {} }
    S.pendingHoldings = null;
    const wasPartial = !!S.colPartial;
    onCollection({ cards, bases: ph.j.bases, lastPull: ph.j.lastPull }, ph.t0);
    log('holdings hydrated (' + cards.length + ' copies, 0 missing versions)' + (wasPartial && !S.colPartial ? ' — partial read completed' : ''));
    return true;
  }
  async function holdingsIdbRetry() {
    const ph = S.pendingHoldings;
    if (!ph || !ph.partialApplied) return;
    await readGdgVersionsIdb();
    ph.retries = (ph.retries || 0) + 1;
    if (ph.retries > 120 || Date.now() - (ph.at || 0) > 6 * 3600e3) return;   // stop the local IDB retry after 6h; payload stays pending so /api/versions can still complete it
    if (S.pendingHoldings === ph && !hydratePendingHoldings(true) && S.pendingHoldings === ph && !ph.retryScheduled) {
      ph.retryScheduled = true;
      ph.timer = setTimeout(() => { ph.retryScheduled = false; try { holdingsIdbRetry(); } catch (_) {} }, rnd(2, 5) * 60e3);
    }
  }
  function onVersions(j) {
    if (!j || typeof j !== 'object') return;
    if (j.versions && typeof j.versions === 'object') verCacheMerge(j.versions, j.bases || null);
    else verCacheMerge(j, null);
    if (S.pendingHoldings && (S.pendingHoldings.partialApplied || Date.now() - S.pendingHoldings.at < 120e3)) {
      hydratePendingHoldings(false);
    }
  }
  async function onHoldings(j, t0) {
    if (!j || !Array.isArray(j.holdings)) return false;
    if (j.versions || j.bases) verCacheMerge(j.versions || null, j.bases || null);
    const vc = verCache();
    let missing = 0;
    for (const r of j.holdings) if (r && r.v != null && !vc.has(String(r.v))) missing++;
    if (missing > 0) {
      await readGdgVersionsIdb();
      missing = 0;
      for (const r of j.holdings) if (r && r.v != null && !vc.has(String(r.v))) missing++;
    }
    if (S.pendingHoldings && S.pendingHoldings.timer) { try { clearTimeout(S.pendingHoldings.timer); } catch (_) {} }
    S.pendingHoldings = { j, t0, at: Date.now(), timer: null };
    if (missing === 0) return hydratePendingHoldings(false);
    log('holdings received (' + j.holdings.length + ' rows, waiting for ' + missing + ' version(s) from /api/versions)');
    S.pendingHoldings.timer = setTimeout(() => { try { hydratePendingHoldings(true); } catch (_) {} }, 8000);
    return false;
  }
  function queueOlder() {   // duplicates still listed under "Recent pulls" from earlier sessions; keeps the oldest copy of each version
    if (S.olderQueued || !S.colKnown || !S.ownedCards) return;
    S.olderQueued = true;
    const recent = new Set(S.recent), groups = new Map();
    for (const c of S.ownedCards) { const v = versionKey(c); (groups.get(v) || groups.set(v, []).get(v)).push(c); }
    let n = 0;
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      g.sort((a, b) => String(a.mintedAt).localeCompare(String(b.mintedAt)) || String(a.uid).localeCompare(String(b.uid)));
      for (const c of g.slice(1)) if (recent.has(c.uid)) { const b = S.queue.length; queueSell(c, 'older'); n += S.queue.length - b; }
    }
    if (n) log(`queued ${n} older duplicate(s) from Recent pulls`);
  }
  function onSellNowResponse(res, j) {
    S.lastSellNow = { ok: !!res.ok && !(j && j.error), status: res.status, amount: j && Number(j.amount) || 0, error: j && j.error || null };
    if (j && j.wallet && typeof j.wallet.balance === 'number') S.wallet = j.wallet;
    S.sellNowSeq = (S.sellNowSeq || 0) + 1;
  }
  function onSellResponse(res, j) {
    const sold = j && Array.isArray(j.sold) ? j.sold : [];
    S.lastSell = { ok: res.ok, status: res.status, sold, amount: j && Number(j.amount) || 0, error: j && j.error || null };
    if (j && j.wallet) S.wallet = j.wallet;
    S.sellSeq++;
  }
  function forgetCopy(uid) {
    S.recent = S.recent.filter((u) => u !== uid);
    markGone(uid);
    if (S.ownedCards) { const i = S.ownedCards.findIndex((c) => c.uid === uid); if (i >= 0) { const c = S.ownedCards[i]; S.ownedCards.splice(i, 1); S.ownedMut = (S.ownedMut || 0) + 1; const v = versionKey(c); S.verCount.set(v, Math.max(0, (S.verCount.get(v) || 1) - 1)); } }
  }
  const drop = (c) => { S.queue = S.queue.filter((q) => q.uid !== c.uid); S.queued.delete(c.uid); };

  const lastPullRows = () => $$('[class*="_last-pull_"] button[class*="_pull-row_"]');   // v9.5: <aside> or <section>
  const viewer = () => $$('[role="dialog"]').find((d) => d.querySelector('article[data-key]') && byText(d, 'button', /^Close$/));
  const confirmBox = () => $$('[role="alertdialog"]').find((d) => byText(d, 'button', /^Cancel$/));
  const num = (s) => { const m = /([\d][\d,]*\.?\d*)\s*(k)?/i.exec(String(s || '')); if (!m) return NaN; return parseFloat(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1); };
  function readViewer(z) {
    const serial = (/[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}/i.exec(txt($('[class*="_card-serial_"]', z))) || [''])[0].toUpperCase();
    const count = txt($('[class*="_count_"]', z));
    const ptsM = /([\d][\d,]*\.?\d*)\s*(k)?\s*pts/i.exec(count);
    // v10.6: the Dec 15 card window shows "Quick sell N Paid now" (older builds: "Sell · N"); its copy strip lists the copies of the shown version
    const sellBtn = byText(z, 'button', /^(Sell\s*·|Quick sell)/), fav = byText(z, 'button', /Favorite/);
    const cs = $('[class*="_copies_"]', z), copies = cs ? $$('[class*="_copy_"]', cs).length : NaN;
    const snBtn = byText(z, 'button', /^Sell to buy order/);   // v12.5: the site shows it only when a buy order pays more (net of fee) than quick sell
    return { serial, count, snBtn, snNet: snBtn ? num(txt(snBtn).replace(/^Sell to buy order/, '')) : NaN, shownPts: ptsM ? num(ptsM[0]) : NaN, sellBtn, price: sellBtn ? num(txt(sellBtn).replace(/^(Sell\s*·|Quick sell)/, '')) : NaN, favOn: fav?.getAttribute('aria-pressed') === 'true', name: z.getAttribute('aria-label'), copies };
  }
  async function closeViewer() {
    for (let i = 0; i < 4; i++) {
      const cb = confirmBox(); if (cb) { const cx = byText(cb, 'button', /^Cancel$/); if (cx) await hpress(cx); await sleep(rnd(300, 500)); }
      const z = viewer(); if (!z) return;
      { const cl = byText(z, 'button', /^Close$/); if (cl) await hpress(cl); } await sleep(rnd(450, 800));
    }
  }
  const sellStatus = (m) => setStatus(m, 'work');

  // ───────────────────────── self-refresh when a newer script is on GitHub ─────────────────────────
  // Plain origFetch to the public raw URL only — never gachagd. CORS failure degrades silently.
  function safeDetail(e) {
    try {
      const d = e && e.detail;
      if (d == null) return null;
      if (typeof d === 'string') { try { return JSON.parse(d); } catch (_) { return null; } }
      return { id: d.id, ok: d.ok, version: d.version ? String(d.version) : '', updated: d.updated, checkedAt: Number(d.checkedAt) || 0, error: d.error ? String(d.error) : '' };
    } catch (_) { return null; } // Firefox: cross-compartment object, unreadable
  }
  // v11: Firefox hides the event detail. The old code then invented "<running>.9999", which can never be reached, so the page reloaded every 30 min (12x) for nothing.
  // Now an unreadable event only triggers ONE follow-up check of the published file; the page reloads only when that shows a newer version.
  async function confirmUnknownUpdate() {
    try {
      const url = UPDATE_URL + (UPDATE_URL.includes('?') ? '&' : '?') + 't=' + Date.now();
      const res = await origFetch(url, { cache: 'no-store', credentials: 'omit' });
      if (!res || !res.ok) return false;
      const remote = parseMetaVersion(await res.text()); if (!remote) return false;
      noteUpdateCheck(Date.now()); applyRemoteVersion(remote, true);
      return verCmp(remote, SCRIPT_VERSION) > 0;
    } catch (_) { return false; }
  }
  function clearUnknownGuard() {
    const g = loadUpd();
    if (/\.9999$/.test(g.target)) { try { localStorage.removeItem(UPD_LS); } catch (_) {} }
    if (/\.9999$/.test(String(S.updateAvail || ''))) { S.updateAvail = ''; S.updateStuck = false; }
    S.updateUnknown = false;
  }
  function onLoaderUpdated(e) {
    const d = safeDetail(e);
    if (d && d.checkedAt) noteUpdateCheck(d.checkedAt);
    if (d && d.version) { applyRemoteVersion(d.version, true); return; }
    // v13.0.3: detail unreadable (Firefox hides event.detail). The loader only fires gd-loader-updated after it cached a
    // DIFFERENT version, and the page cannot read GitHub itself (gachagd.com CSP connect-src 'self'), so reload once when idle.
    S.loaderReloadPending = true;
    tryReloadNow();
  }
  function verCmp(a, b) {
    const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
    const n = Math.max(pa.length, pb.length);
    for (let i = 0; i < n; i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; }
    return 0;
  }
  function parseMetaVersion(text) {
    const m = /\/\/\s*@version\s+(\S+)/i.exec(String(text || ''));
    return m ? m[1] : '';
  }
  function loadUpd() {
    try {
      const g = JSON.parse(localStorage.getItem(UPD_LS) || 'null');
      if (g && typeof g.target === 'string') return { target: g.target, attempts: Number(g.attempts) || 0, lastReloadAt: Number(g.lastReloadAt) || 0 };
    } catch (_) {}
    return { target: '', attempts: 0, lastReloadAt: 0 };
  }
  function saveUpd(g) { try { localStorage.setItem(UPD_LS, JSON.stringify(g)); } catch (_) {} }
  function maybeClearUpdateGuard() {
    const g = loadUpd();
    if (!g.target) return;
    if (/\.9999$/.test(g.target) && verCmp(SCRIPT_VERSION, g.target.replace(/\.9999$/, '')) >= 0) { clearUnknownGuard(); return; }   // v11: a stale "unknown update" guard for the version that is running
    if (verCmp(SCRIPT_VERSION, g.target) >= 0) {
      try { localStorage.removeItem(UPD_LS); } catch (_) {}
      S.updateAvail = ''; S.updateStuck = false;
    } else {
      S.updateAvail = g.target;
      if (/\.9999$/.test(g.target)) S.updateUnknown = true;
      if (g.attempts >= RELOAD_MAX) S.updateStuck = true;
    }
  }
  function updateNotice() {
    if (!S.updateAvail || verCmp(S.updateAvail, SCRIPT_VERSION) <= 0) return '';
    if (S.updateUnknown) return S.updateStuck ? 'Update available — reload the page when you can' : (cfg.autoReload === false ? 'Update available' : 'Update available — reloading after this pack');
    if (S.updateStuck) return `Update v${S.updateAvail} available — reload the page when you can (auto-reload stopped)`;
    if (cfg.autoReload === false) return `Update v${S.updateAvail} available`;
    return `Update v${S.updateAvail} available — reloading after this pack`;
  }
  function isIdle() {
    return !S.inFlight && !S.claiming && !S.selling && !S.dqsBusy && !S.sellArm && !packDialog() && !viewer() && !confirmBox();
  }
  function doReload() {
    if (typeof window !== 'undefined' && typeof window.__gdaoReload === 'function') return window.__gdaoReload();
    location.reload();
  }
  const LOADER_RELOAD_LS = 'gdao:loader-reload:v1';
  function tryLoaderReload() {
    if (!S.loaderReloadPending) return false;
    if (cfg.autoReload === false) return false;
    if (!isIdle()) return false;
    const now = Date.now();
    let prev = null; try { prev = JSON.parse(localStorage.getItem(LOADER_RELOAD_LS) || 'null'); } catch (_) {}
    if (prev && prev.from === SCRIPT_VERSION && now - (Number(prev.at) || 0) < 10 * 60e3) { S.loaderReloadPending = false; return false; }   // already reloaded once for this version: never loop
    try { localStorage.setItem(LOADER_RELOAD_LS, JSON.stringify({ from: SCRIPT_VERSION, at: now })); } catch (_) {}
    S.loaderReloadPending = false;
    log('loader cached a new version — reloading now (one-shot)');
    doReload();
    return true;
  }
  function tryReloadNow() {
    if (S.loaderReloadPending && tryLoaderReload()) return true;
    if (!S.updateAvail || verCmp(S.updateAvail, SCRIPT_VERSION) <= 0) return false;
    if (cfg.autoReload === false) return false;
    if (!isIdle()) return false;
    let g = loadUpd();
    if (g.target !== S.updateAvail) g = { target: S.updateAvail, attempts: 0, lastReloadAt: 0 };
    if (g.attempts >= RELOAD_MAX) { S.updateStuck = true; return false; }
    const now = Date.now();
    if (g.lastReloadAt && now - g.lastReloadAt < RELOAD_RETRY_MS) return false;
    g.attempts++;
    g.lastReloadAt = now;
    saveUpd(g);
    log(`reloading for v${S.updateAvail} (attempt ${g.attempts}/${RELOAD_MAX})`);
    doReload();
    return true;
  }
  function noteUpdateCheck(ts) {
    if (ts) { S.lastUpdateCheckAt = ts; try { window.__gdLoaderLastCheck = ts; } catch (_) {} }
  }
  function applyRemoteVersion(remote, cacheReady) {
    if (!remote) return;
    if (verCmp(remote, SCRIPT_VERSION) <= 0) {
      clearUnknownGuard();   // v11: a real version was read and it is not newer: no update is pending
      if (S.updateAvail && verCmp(SCRIPT_VERSION, S.updateAvail) >= 0) { S.updateAvail = ''; S.updateStuck = false; }
      maybeClearUpdateGuard();
      try { paint(); } catch (_) {}
      return;
    }
    if (cacheReady === false) return; // loader present but cache does not yet have the new file — do not reload
    S.updateAvail = remote;
    const g = loadUpd();
    S.updateStuck = g.target === remote && g.attempts >= RELOAD_MAX;
    log('update available:', remote, '(running', SCRIPT_VERSION + ')');
    try { paint(); } catch (_) {}
    tryReloadNow();
  }
  function loaderRefresh() {
    return new Promise((resolve) => {
      const id = Math.random().toString(36).slice(2);
      let done = false;
      const finish = (v) => { if (done) return; done = true; document.removeEventListener('gd-loader-result', onRes); resolve(v); };
      const onRes = (e) => {
        const d = safeDetail(e);
        if (!d) { S.loaderDetailUnread = true; }   // v12.6.9
        if (d && d.id && d.id !== id) return;
        if (!d) { try { if (window.__gdLoaderLastCheck) noteUpdateCheck(window.__gdLoaderLastCheck); } catch (_) {} finish(null); return; }
        finish(d);
      };
      document.addEventListener('gd-loader-result', onRes);
      setTimeout(() => finish(null), 30e3);
      try { document.dispatchEvent(new CustomEvent('gd-loader-refresh', { detail: { id } })); } catch (_) { finish(null); }
    });
  }
  // v12.6.9: direct read of the published file (same as the standalone path), used when the loader's answer cannot be read
  async function directUpdateCheck() {
    try {
      const url = UPDATE_URL + (UPDATE_URL.includes('?') ? '&' : '?') + 't=' + Date.now();
      const res = await origFetch(url, { cache: 'no-store', credentials: 'omit' });
      if (!res.ok) return;
      const remote = parseMetaVersion(await res.text());
      if (!remote) return;
      noteUpdateCheck(Date.now());
      applyRemoteVersion(remote, true);
    } catch (_) {}
  }
  async function checkForUpdate() {
    try {
      const hook = VIA_LOADER || (typeof window !== 'undefined' && window.__gdLoader);
      if (hook) {
        const r = await loaderRefresh();
        if (!r || r.ok === false) { if (!r && S.loaderDetailUnread) await directUpdateCheck(); return; }   // v12.6.9
        if (r.checkedAt) noteUpdateCheck(r.checkedAt);
        const remote = r.version || '';
        if (!remote) { await directUpdateCheck(); return; }   // v12.6.9: loader answered without a version -> read GitHub directly
        const cacheReady = !!remote; // refresh only reports a version once it is in the loader cache (or already was)
        applyRemoteVersion(remote, cacheReady);
        return;
      }
      const url = UPDATE_URL + (UPDATE_URL.includes('?') ? '&' : '?') + 't=' + Date.now();
      const res = await origFetch(url, { cache: 'no-store', credentials: 'omit' });
      if (!res.ok) return;
      const remote = parseMetaVersion(await res.text());
      if (!remote) return;
      noteUpdateCheck(Date.now());
      applyRemoteVersion(remote, true);
    } catch (_) { /* CORS, CSP, or network: degrade silently */ }
  }
  // v12.6.9: a missed / throttled chained setTimeout must not stop update checks - the 1 s paint timer runs a check when one is overdue
  function updateTick(now = Date.now()) {
    if (!S.updTickNext) { S.updTickNext = now + UPDATE_EVERY_MS + 90e3; return; }
    if (now < S.updTickNext) return;
    S.updTickNext = now + UPDATE_EVERY_MS + rnd(0, 60e3);
    checkForUpdate().catch(() => {});
  }
  function scheduleUpdateChecks() {
    maybeClearUpdateGuard();
    setTimeout(() => { checkForUpdate().catch(() => {}); }, rnd(50e3, 80e3));
    const tick = () => setTimeout(() => { checkForUpdate().catch(() => {}); tick(); }, UPDATE_EVERY_MS + rnd(-60e3, 60e3));   // v12.6.5: 4-6 min
    setTimeout(tick, UPDATE_EVERY_MS + rnd(0, 60e3));
  }

  async function maybeFavSigned() {
    if (!cfg.favSigned) { S.pendingFav = []; return; }
    const pending = S.pendingFav.splice(0);
    for (const c of pending) {
      if (!c?.uid || S.favs.has(String(c.key))) continue;
      const rs = lastPullRows();
      const row = rs.find((r, i) => (S.recent.indexOf(c.uid) === i) || (txt($('[class*="_pull-name_"]', r)) === c.name && (r.dataset.rarity === c.rarity || !r.dataset.rarity)));
      if (!row) { warn(`couldn't find signed ${c.name} in Recent pulls to favourite`); continue; }
      await pause(400, 900); if (!(await hpress(row))) continue;
      const z = await waitFor(viewer, 3500);
      if (!z) continue;
      await sleep(rnd(400, 800));
      const fav = byText(z, 'button', /Favorite/);
      if (usable(fav) && fav.getAttribute('aria-pressed') !== 'true') {
        await pause(300, 700); if (!(await hpress(fav))) { await closeViewer(); continue; }
        S.favs.add(String(c.key));
        log(`favourited signed ${c.name}`);
        await sleep(rnd(400, 800));
      }
      await closeViewer();
    }
  }
  async function sellOne() {
    S.phase = null;
    // 1) the next candidate that is still valid and still wanted
    let c = null;
    if (S.queue.length > 1) { const k = (q) => sellPrice(q) / Math.max(0.01, dupMarginal(copyScore(q), S.verCount.get(q.ver) || 1)); S.queue.sort((a, b) => k(b) - k(a)); }   // v12.5: most orbs per point lost first
    while (S.queue.length) {
      const q = S.queue[0], why = protectReason(q), have = S.verCount.get(q.ver) || 0;
      if (why || (S.colKnown && have < 2 && !(have === 1 && soleOk(q))) || !wantsToSell(q, sellPrice(q), copyScore(q), have)) { drop(q); continue; }
      const cap = S.wallet?.cap, bal = balance();
      if (cfg.sellPolicy !== 'all' && cap && bal != null && regenBal(bal) + sellPrice(q) > cap * 0.98) return -1;   // v12.6.6: regen orbs only // wallet nearly full: orbs would be wasted, wait
      c = q; break;
    }
    if (!c) return 0;
    const price = sellPrice(c), score = copyScore(c);
    sellStatus(`Selling a duplicate: ${c.name}`);
    // 2) find it under "Recent pulls" and open the card viewer on that exact copy
    let found = null; const tried = new Set();
    try {
      for (let attempt = 0; attempt < 6 && !found; attempt++) {
        const rs = lastPullRows(); if (!rs.length) break;
        const hint = S.recent.indexOf(c.uid);
        const order = [hint, ...rs.map((_, i) => i)].filter((i, k, a) => i >= 0 && i < rs.length && a.indexOf(i) === k && !tried.has(i)
          && (i === hint || (txt($('[class*="_pull-name_"]', rs[i])) === c.name && rs[i].dataset.rarity === c.rarity)));
        if (!order.length) break;
        const idx = order[0]; tried.add(idx);
        if (txt($('[class*="_pull-name_"]', rs[idx])) !== c.name) continue;
        await pause(500, 1100); if (!(await hpress(rs[idx]))) continue;
        const z = await waitFor(viewer, 3500); if (!z) continue;
        await sleep(rnd(500, 900));
        const v = readViewer(z);
        if (v.serial === serialOf(c.uid)) { found = { z, v }; break; }
        const other = S.queue.find((q) => q.uid !== c.uid && q.name === c.name && serialOf(q.uid) === v.serial);   // same card, another copy we already meant to sell
        if (other) { c = other; found = { z, v }; break; }
        await closeViewer();
      }
      if (!found) { warn(`couldn't find ${c.name} (${serialOf(c.uid)}) in Recent pulls — skipping`); drop(c); return rnd(1500, 2500); }
      const { z, v } = found;
      const p2 = sellPrice(c), s2 = copyScore(c);
      // 3) verify what the site shows against what we computed
      let bad = null;
      if (v.name !== c.name) bad = `viewer shows "${v.name}"`;
      else if (v.favOn) { S.favs.add(String(c.key)); bad = 'favourited'; }
      else if (!v.sellBtn || !usable(v.sellBtn)) bad = 'no Sell button (unsellable?)';
      else if (!(v.price >= p2)) bad = `price mismatch (button ${v.price}, quick-sell ${p2})`;   // v9.5: an Exchange buy order may pay more
      else if (!(v.shownPts >= 0) ) bad = 'score not readable';
      else if (Math.abs(v.shownPts - s2) > 0.15 + 0.01 * s2) bad = `score mismatch (site ${v.shownPts}, computed ${s2.toFixed(1)})`;
      else if (!wantsToSell(c, v.price, v.shownPts, S.verCount.get(c.ver)||0)) bad = `not +EV (${p2} orbs ≈ ${(p2 * EM_PTS_PER_ORB).toFixed(1)} pts, this copy adds ${dupMarginal(v.shownPts, S.verCount.get(c.ver)||0).toFixed(1)} pts)`;
      if (bad) { warn(`not selling ${c.name}: ${bad}`); drop(c); await closeViewer(); return rnd(1500, 2500); }
      // v12.5: a buy order that pays more than quick sell → "Sell to buy order" (the site's own Sell now) for this same copy
      { const net = sellNowPick(c, v, S.verCount.get(c.ver) || 0);
        if (net > 0) return await sellNowOne(c, v, net, s2); }
      // 4) Sell · N → the site's own confirm box; it must say how many copies are left after
      await pause(500, 1200); if (!(await hpress(v.sellBtn))) { warn('the Sell button changed before the click'); drop(c); await closeViewer(); return rnd(1500, 2500); }
      const cb = await waitFor(confirmBox, 3000);
      if (!cb) { warn('no confirm box after Sell'); await closeViewer(); return rnd(1500, 2500); }
      const title = txt($('[class*="_title_"]', cb)) || txt(cb), note = txt($('[class*="_note_"]', cb));
      // v10.6: the note reads "<name> · <version> · N left" for a duplicate and "<name> · <version>" (no count) for the last copy
      const leftM = /(\d+)\s+left\b/i.exec(note), cp = num(title.replace(/^Sell for/i, ''));
      // the count looks like copies of the LEVEL left (other versions included), so it is checked against our model, and the card window's
      // own copy strip (copies of the shown version) must agree: ≥2 for a duplicate, exactly 1 for a sole copy
      const nHave = S.verCount.get(c.ver) || 0, sole = nHave === 1 && soleOk(c);
      const others = (S.ownedCards || []).filter((y) => String(y.key) === String(c.key) && versionKey(y) !== c.ver).length;
      const leftN = leftM ? Number(leftM[1]) : 0;
      const okSole = sole && note.startsWith(c.name) && v.copies === 1 && leftN === others;
      const okDup = !sole && !!leftM && leftN >= 1 && !(v.copies >= 0 && v.copies < 2);
      const left = okSole || okDup ? [null, String(leftN)] : null;
      if (!left || cp !== v.price) {
        warn(`cancel: confirm says "${title}" / "${note}" (need ${sole ? 'the last copy of this version (' + others + ' other copies of the level)' : '≥1 left after'}, copies shown ${v.copies}, price ${v.price})`);
        if (!leftM && !sole) S.verCount.set(c.ver, 1);
        drop(c);   // v10.6: never retry the same copy in a loop
        await closeViewer(); return rnd(1500, 2500);
      }
      const seq = S.sellSeq; S.sellBlocked = false; S.sellArm = { uid: c.uid, until: Date.now() + 25e3 };
      await pause(500, 1100);
      { const sb = byText(cb, 'button', /^Sell$/);
        if (!(await hpress(sb, () => S.sellArm && confirmBox() === cb))) { S.sellArm = null; warn('the confirm box changed before the Sell click'); drop(c); await closeViewer(); return rnd(1500, 2500); } }
      S.lastSellAt = Date.now(); S.sellTimes.push(S.lastSellAt);
      const answered = await waitFor(() => S.sellSeq > seq || S.sellBlocked, 25e3);
      S.sellArm = null;
      const r = S.lastSell;
      if (S.sellBlocked) { S.sellBlocked = false; S.sellFails = 3; S.sellPausedUntil = Date.now() + 30 * 60e3; cfg.sell = false; save(); warn('selling switched OFF: safety interlock fired'); drop(c); }
      else if (answered && r.ok && r.sold.includes(c.uid)) {
        const nHad = S.verCount.get(c.ver) || (sole ? 1 : 2), lost = dupMarginal(s2, nHad);
        sellDay().n++; sellDaySave();
      stats.sold++; stats.soldOrbs += r.amount || p2; stats.soldPts += lost; S.sellFails = 0;
        if (!((r.amount || p2) * (S.ptsChoice?.bestPts || 0) * 0.92 > lost + 0.05)) { const sd = sellDay(); sd.ovLost = (sd.ovLost || 0) + lost; sd.ovN = (sd.ovN || 0) + 1; sellDaySave(); }   // v12.5: counted against the daily guard
        ledSale(r.amount || p2, lost, 'quick-selling ' + c.name); liqRecord('qs', r.amount || p2, lost, 1);
        qsLogPull(c, r.amount || p2, lost, nHad);   // v13.1.1 audit (before forgetCopy)
        forgetCopy(c.uid); drop(c);
        log(`sold ${c.name} [${c.rarity}] for ${r.amount || p2} orbs (−${lost.toFixed(1)} pts of ${s2.toFixed(1)}, ${left[1]} left, was copy #${nHad})`);
      } else {
        S.sellFails++; S.sellPausedUntil = Date.now() + (S.sellFails >= 3 ? 30 * 60e3 : 5 * 60e3);
        warn(`sell failed (${answered ? `HTTP ${r?.status}${r?.error ? ' ' + r.error : ''}` : 'no answer'}); pausing sells ${S.sellFails >= 3 ? '30' : '5'} min`);
        if (S.sellFails >= 3) { cfg.sell = false; save(); }
        drop(c);
      }
      await sleep(rnd(900, 1500)); await closeViewer();
      return rnd(1500, 2500);
    } finally { S.sellArm = null; if (viewer() || confirmBox()) await closeViewer(); }
  }

  // ───── v12.5: duplicates "Sell now" into another player's buy order (David, Dec 17 2026: max points) ─────
  // Site (card window, useHoldings Ft): beside "Quick sell N · Paid now" it shows "Sell to buy order N · Paid now" ONLY when a buy order pays more
  // (net of fee) than quick sell; pressing it opens the site's confirm "Sell now · N?" (note = card name, button "Sell now") which POSTs
  // /api/market/sell-now {item, expect: N[, uid for unique items]}. The quote comes from the read the card window itself makes - no request added.
  // Used only for a copy the quick-sell rules ALREADY chose to sell (same protections, same +EV test at the higher price, ≥2 copies of the
  // version, plain items only, cap check at the higher amount), so it can only add orbs to a sale that was happening anyway.
  function sellNowPick(c, v, nHave) {
    try {
      if (cfg.sellNow === false || Date.now() < (S.sellNowOffUntil || 0)) return 0;
      if (!v || !v.snBtn || !usable(v.snBtn) || !(v.snNet > 0) || !(v.price > 0) || !(v.snNet > v.price)) return 0;
      if ((S.snSkip || (S.snSkip = new Set())).has(c.uid)) return 0;
      if (protectReason(c) || String(c.key) === AUC_NEVER_KEY || String(c.uid) === AUC_NEVER_UID) return 0;
      if (!(nHave >= 2) || (v.copies >= 0 && v.copies < 2)) return 0;   // never the last copy: the site may pick which copy of the version it sells
      const item = itemKeyOf(c); if (!item || !item.startsWith('plain|')) return 0;
      if (!wantsToSell(c, v.snNet, v.shownPts, nHave)) return 0;
      const cap = S.wallet?.cap, bal = balance();
      if (cap && bal != null && regenBal(bal) + v.snNet > cap * 0.98) return 0;   // v12.6.6: regen orbs only   // cap guard: these orbs would be wasted → quick sell (or wait) instead
      return v.snNet;
    } catch (_) { return 0; }
  }
  async function sellNowOne(c, v, net, s2) {
    const item = itemKeyOf(c), nHad = S.verCount.get(c.ver) || 2, quick = v.price;
    const skip = async (why) => { (S.snSkip || (S.snSkip = new Set())).add(c.uid); warn('Sell now skipped for ' + c.name + ': ' + why + ' (quick sell next time)'); if (viewer() || confirmBox()) await closeViewer(); return rnd(1500, 2500); };
    await pause(500, 1200);
    if (!(await hpress(v.snBtn))) return skip('the Sell to buy order button changed before the click');
    const cb = await waitFor(confirmBox, 3000);
    if (!cb) return skip('no confirm box');
    const title = txt($('[class*="_title_"]', cb)) || txt(cb), note = txt($('[class*="_note_"]', cb));
    const cp = num(title.replace(/^Sell now\s*·?/i, '')), sb = byText(cb, 'button', /^Sell now$/);
    if (!/^Sell now\b/i.test(title) || cp !== net || !note.startsWith(c.name) || !sb) return skip('confirm says "' + title + '" / "' + note + '" (expected Sell now · ' + net + ')');
    const seq = S.sellNowSeq || 0; S.sellNowBlocked = false; S.sellNowArm = { item, expect: net, uid: c.uid, until: Date.now() + 25e3 };
    try {
      await pause(500, 1100);
      if (!(await hpress(sb, () => S.sellNowArm && confirmBox() === cb))) { S.sellNowArm = null; return skip('the confirm box changed before the click'); }
      S.lastSellAt = Date.now(); S.sellTimes.push(S.lastSellAt);
      const answered = await waitFor(() => (S.sellNowSeq || 0) > seq || S.sellNowBlocked, 25e3);
      S.sellNowArm = null;
      const r = S.lastSellNow;
      if (S.sellNowBlocked) { S.sellNowBlocked = false; cfg.sellNow = false; save(); warn('Sell now switched OFF: safety interlock fired (quick sell unchanged)'); (S.snSkip || (S.snSkip = new Set())).add(c.uid); }
      else if (answered && r && r.ok) {
        const amt = r.amount > 0 ? r.amount : net, lost = dupMarginal(s2, nHad);
        sellDay().n++; sellDaySave();
        stats.sold++; stats.soldOrbs += amt; stats.soldPts += lost; S.sellFails = 0; S.sellNowFails = 0;
        const sn = S.snStats || (S.snStats = { n: 0, extra: 0 }); sn.n++; sn.extra += Math.max(0, amt - quick);
        if (!(amt * (S.ptsChoice?.bestPts || 0) * 0.92 > lost + 0.05)) { const sd = sellDay(); sd.ovLost = (sd.ovLost || 0) + lost; sd.ovN = (sd.ovN || 0) + 1; sellDaySave(); }
        ledSale(amt, lost, 'selling ' + c.name + ' to a buy order'); liqRecord('sbo', amt, lost, 1);
        forgetCopy(c.uid); drop(c);
        log('sold ' + c.name + ' [' + c.rarity + '] to a buy order for ' + amt + ' orbs (quick sell was ' + quick + '; −' + lost.toFixed(1) + ' pts of ' + s2.toFixed(1) + ', was copy #' + nHad + ')');
      } else {
        (S.snSkip || (S.snSkip = new Set())).add(c.uid);
        S.sellNowFails = (S.sellNowFails || 0) + 1; if (S.sellNowFails >= 2) S.sellNowOffUntil = Date.now() + 60 * 60e3;
        warn('Sell now failed (' + (answered ? 'HTTP ' + (r && r.status) + (r && r.error ? ' ' + r.error : '') : 'no answer') + ') — this copy goes back to quick sell' + (S.sellNowFails >= 2 ? '; Sell now paused 1 h' : ''));
      }
      await sleep(rnd(900, 1500)); await closeViewer();
      return rnd(1500, 2500);
    } finally { S.sellNowArm = null; }
  }
  const SD_LS = 'gdao:sellday:v1';
  function sellDay() {
    const k = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!S.sellDayV || S.sellDayV.k !== k) { let v = null; try { v = JSON.parse(localStorage.getItem(SD_LS) || 'null'); } catch (_) {} S.sellDayV = v && v.k === k ? v : { k, n: 0 }; }
    return S.sellDayV;
  }
  function sellDaySave() { try { localStorage.setItem(SD_LS, JSON.stringify(S.sellDayV)); } catch (_) {} }
  // ───── v13.1.0: on-demand deep-spare quick-seller (Collection -> Sell custom) ─────
  // Stays completely idle while a leg-icon buy order is open. As soon as no leg-icon buy order is open
  // and balance() < targetThreshold, quick-sells just enough lowest-marginal-cost eligible deep spares
  // (cost = (base / sqrt(n)) / qsOrbs < 0.80 * R) in 1 clean Sell custom batch to top back up to targetThreshold.
  const DQS_LS = 'gdao:dqs:v1';
  const DQS_EV_MARGIN = 0.80;            // legacy relative safety buffer (opts.margin override)
  const DQS_LOSS_MARGIN = 0.15;          // v14.6.0: loss-aware cutoff loss_per_orb < min(r - 0.15, 0.88 * r)
  const DQS_AUC_VAL_FLOOR = 500;         // never quick-sell auction-eligible cards (est/sold >= 500 orbs)
  const DQS_DAILY_MAX_SESSIONS = 10;     // v14.6.0: wider stealth ceiling (configurable via cfg.dqsMaxSessions)
  const DQS_DAILY_MAX_COPIES = 1200;     // v14.6.0: wider stealth ceiling (configurable via cfg.dqsDailyMaxCopies)
  const DQS_SESSION_COOLDOWN_MS = [10 * 60e3, 40 * 60e3];   // v14.6.0: long-tailed logNormMs cooldown bounds
  const DQS_SESSION_MAX_COPIES = 200;    // v14.6.0: wider per-batch ceiling (configurable via cfg.dqsBatchMaxCopies)
  const dqsMaxSessions = () => Math.max(1, Math.min(20, Number(cfg.dqsMaxSessions) || DQS_DAILY_MAX_SESSIONS));
  const dqsDailyMaxCopies = () => Math.max(50, Math.min(3000, Number(cfg.dqsDailyMaxCopies) || DQS_DAILY_MAX_COPIES));
  const dqsBatchMaxCopies = () => Math.max(20, Math.min(500, Number(cfg.dqsBatchMaxCopies) || DQS_SESSION_MAX_COPIES));
  const dqsLossCutoff = (r, optMargin) => {
    if (!(r > 0)) return 0;
    if (Number(optMargin) > 0) return Number(optMargin) * r;
    return Math.max(0, Math.min(r - DQS_LOSS_MARGIN, r * 0.88));
  };

  // ───── v14.6.0: Persistent Daily Liquidation Telemetry (QS / Sell-to-Buy-Order / Auction) ─────
  const LIQ_LS = 'gdao:liqday:v1';
  function liqDay(now = Date.now()) {
    const k = new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!S.liqDayV || S.liqDayV.k !== k) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(LIQ_LS) || 'null'); } catch (_) {}
      S.liqDayV = v && v.k === k ? v : { k, qs: { n: 0, orbs: 0, loss: 0 }, sbo: { n: 0, orbs: 0, loss: 0 }, auc: { n: 0, orbs: 0, loss: 0 }, capHits: { dqsSess: 0, dqsCopies: 0, sboDay: 0 } };
    }
    for (const ch of ['qs', 'sbo', 'auc']) if (!S.liqDayV[ch]) S.liqDayV[ch] = { n: 0, orbs: 0, loss: 0 };
    if (!S.liqDayV.capHits) S.liqDayV.capHits = { dqsSess: 0, dqsCopies: 0, sboDay: 0 };
    return S.liqDayV;
  }
  function liqDaySave() { try { localStorage.setItem(LIQ_LS, JSON.stringify(S.liqDayV)); } catch (_) {} }
  function liqRecord(src, orbs, loss, n = 1, now = Date.now()) {
    try {
      const d = liqDay(now);
      const b = d[src]; if (!b) return;
      b.n += Number(n) || 0;
      b.orbs += Math.max(0, Number(orbs) || 0);
      b.loss += Math.max(0, Number(loss) || 0);
      liqDaySave();
    } catch (_) {}
  }
  function liqCapHit(kind, now = Date.now()) {
    try {
      const d = liqDay(now);
      if (kind && d.capHits && kind in d.capHits) { d.capHits[kind] = (d.capHits[kind] || 0) + 1; liqDaySave(); }
    } catch (_) {}
  }
  function liqDiagLine(now = Date.now()) {
    try {
      const d = liqDay(now);
      const totO = (d.qs.orbs || 0) + (d.sbo.orbs || 0) + (d.auc.orbs || 0);
      const totL = (d.qs.loss || 0) + (d.sbo.loss || 0) + (d.auc.loss || 0);
      const lpo = (o, l) => (o > 0 ? (l / o).toFixed(2) : '-');
      const ch = d.capHits || {};
      const caps = (ch.dqsSess || 0) + (ch.dqsCopies || 0) + (ch.sboDay || 0);
      return 'Liquidation (today): +' + Math.round(totO).toLocaleString() + 'o (-' + Math.round(totL).toLocaleString() + ' pts, avg ' + lpo(totO, totL) + ' loss/o) | QS +' + Math.round(d.qs.orbs).toLocaleString() + 'o (' + lpo(d.qs.orbs, d.qs.loss) + ') · SBO +' + Math.round(d.sbo.orbs).toLocaleString() + 'o (' + lpo(d.sbo.orbs, d.sbo.loss) + ') · Auc +' + Math.round(d.auc.orbs).toLocaleString() + 'o (' + lpo(d.auc.orbs, d.auc.loss) + ') | cap hits: ' + caps + ' (dqsS:' + (ch.dqsSess || 0) + ' dqsC:' + (ch.dqsCopies || 0) + ' sbo:' + (ch.sboDay || 0) + ')';
    } catch (_) { return 'Liquidation (today): unavailable'; }
  }
  // Best known net buy-order payout for an item from already-observed passive caches (zero extra API calls)
  function sboBestNetBid(item, now = Date.now()) {
    try {
      if (!item) return 0;
      let bestGross = 0;
      if (S.sellable && Array.isArray(S.sellable.items) && now - (S.sellable.at || 0) < 6 * 3600e3) {
        const hit = S.sellable.items.find((x) => x && x.item === item);
        if (hit && Number(hit.sellNow) > bestGross) bestGross = Number(hit.sellNow);
      }
      const qm = aucQuoteMem();
      const q = qm && qm[item];
      if (q && now - (q.at || 0) < 6 * 3600e3 && Number(q.topBuy) > bestGross) bestGross = Number(q.topBuy);
      return bestGross > 0 ? sboNetFromGross(bestGross) : 0;
    } catch (_) { return 0; }
  }
  const DQS_SESSION_MAX_ROWS = 250;      // per-session distinct row safety ceiling
  const DQS_CB_MAX_FAILS = 3;
  const DQS_CB_PAUSE_MS = 45 * 60e3;     // circuit breaker: 3 consecutive failures pause for 45 min
  const DQS_MOD_ORDER = ['foil', 'full-art', 'icon', 'special', 'golden'];
  const DQS_MOD_LABELS = { foil: 'Holo', 'full-art': 'Full art', icon: 'Icon', special: 'Special', golden: 'Gold' };
  const DQS_RAR_LABELS = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic', impossible: 'Supreme' };

  // ───── v13.1.1: persistent quick-sell audit log (Copy Status + Activity Log) ─────
  // Records EVERY quick-sell the bot confirms: deep-spare Sell custom groups (src 'dqs') and single-card Recent-pulls
  // quick-sells (src 'pull'). Read-only bookkeeping: never changes what gets sold. Buy-order "Sell now" sales are not quick-sells.
  const QS_LOG_LS = 'gdao:qs-log:v1';
  const QS_LOG_MAX = 500;   // pruned oldest-first
  function qsLogLoad() {
    if (!Array.isArray(S.qsLog)) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(QS_LOG_LS) || 'null'); } catch (_) { v = null; }
      S.qsLog = Array.isArray(v) ? v.filter((e) => e && typeof e === 'object' && Number.isFinite(e.ts)) : [];
      if (S.qsLog.length > QS_LOG_MAX) S.qsLog = S.qsLog.slice(-QS_LOG_MAX);
    }
    return S.qsLog;
  }
  function qsLogSave() { try { localStorage.setItem(QS_LOG_LS, JSON.stringify(qsLogLoad())); } catch (_) {} }
  function qsRound(x, d) { const m = Math.pow(10, d); return Math.round((Number(x) || 0) * m) / m; }
  function qsVerText(rarity, mods, series) {
    let ml = 'Standard';
    try { ml = dqsModLabel(mods); } catch (_) {}
    const ser = Number(series) > 1 ? ' · Series ' + Number(series) : '';
    return String(rarity || '?') + ' · ' + String(ml).toLowerCase() + ser;
  }
  function qsEtTime(ts) {
    try { return new Date(ts).toLocaleTimeString('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false }); } catch (_) { return '--:--'; }
  }
  function qsEtDay(ts) {
    try { return new Date(ts).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); } catch (_) { return ''; }
  }
  function qsLine(e, withDay) {
    const tag = e.src === 'pull' ? '[pull]' : '[deep]';
    const day = withDay ? qsEtDay(e.ts).slice(5) + ' ' : '';
    const part = e.partial ? ' [partial ' + e.qty + '/' + e.selQty + ']' : '';
    const cpo = e.orbs > 0 ? qsRound(e.ptsLost / e.orbs, 2).toFixed(2) : '?';
    return '[' + day + qsEtTime(e.ts) + ' ET] ' + tag + ' ' + e.name + ' (' + e.ver + ') x' + e.qty + ' (kept ' + e.kept + ')' + part
      + ' | +' + qsRound(e.orbs, 1) + ' orbs | -' + qsRound(e.ptsLost, 1).toFixed(1) + ' pts | ' + cpo + ' pts/orb';
  }
  function qsLogAdd(entries) {
    try {
      const arr = qsLogLoad();
      for (const e of entries) {
        if (!e || !(e.qty > 0)) continue;
        arr.push(e);
        try { log('quick-sell ' + qsLine(e, false).replace(/^\[[^\]]*\] /, '')); } catch (_) {}
      }
      if (arr.length > QS_LOG_MAX) arr.splice(0, arr.length - QS_LOG_MAX);
      qsLogSave();
    } catch (_) {}
  }
  // Single-card Recent-pulls quick-sell (sellOne), called after the site confirmed the sale and BEFORE forgetCopy.
  function qsLogPull(c, orbs, lost, nHad) {
    try {
      const n = Number(nHad) || 1;
      const o = Number(orbs) || 0;
      qsLogAdd([{ ts: Date.now(), src: 'pull', name: c.name, rarity: c.rarity, ver: qsVerText(c.rarity, c.modifiers, c.series), qty: 1,
        kept: Math.max(0, n - 1), orbs: o, ptsLost: qsRound(lost, 3), costPerOrb: o > 0 ? qsRound(lost / o, 4) : null }]);
    } catch (_) {}
  }
  // Deep-spare Sell custom batch: one entry per sold card group, reconciled against the uids the site says it sold.
  function qsLogDeep(plan, selectedRows, soldUids, soldCount, amount, selectedCopies) {
    try {
      const ts = Date.now();
      const owned = Array.isArray(S.ownedCards) ? S.ownedCards : [];
      const byUid = new Map();
      for (const c of owned) if (c && c.uid != null) byUid.set(c.uid, c);
      const rowKeyOf = (c) => { let mk = ''; try { mk = dqsModKey(c.modifiers); } catch (_) {} return String(c.key) + '|' + c.rarity + '|' + mk + '|' + (c.series ?? 1); };
      let targetOrbs = null;
      try { targetOrbs = dqsTargetOrbs(ts).target; } catch (_) {}
      const rRate = plan && Number.isFinite(plan.r) ? qsRound(plan.r, 4) : null;
      const entries = [];
      const groups = [];   // { item, selQty, uids: sold uids attributed, qty }
      const idx = new Map();
      for (const sr of selectedRows || []) {
        const g = { item: sr.item, selQty: sr.qty, uids: [], qty: 0 };
        groups.push(g);
        for (const u of (sr.item.uids || []).slice(0, sr.qty)) idx.set(u, g);
      }
      if (Array.isArray(soldUids) && soldUids.length) {
        const extra = new Map();
        for (const u of soldUids) {
          let g = idx.get(u);
          if (!g) {   // sold uid not among the selected uids: attribute by the card's row, else its own group
            const c = byUid.get(u);
            if (c) g = groups.find((x) => x.item.rowKey === rowKeyOf(c));
            if (!g) {
              const k = c ? rowKeyOf(c) : 'uid:' + u;
              g = extra.get(k);
              if (!g) { g = { item: c ? { name: c.name, rarity: c.rarity, mods: dqsModKey(c.modifiers), series: c.series ?? 1, rowKey: k, totalOwned: null, qty: 0, orbs: 0, loss: 0 } : { name: 'uid ' + u, rarity: '?', mods: '', series: 1, rowKey: k, totalOwned: null }, selQty: 0, uids: [], qty: 0, extra: true }; extra.set(k, g); groups.push(g); }
            }
          }
          g.uids.push(u);
        }
        for (const g of groups) g.qty = g.uids.length;
      } else {
        // No uid list (confirmed via wallet delta): selectedCopies sold when balance rose, else scale by orbs received.
        let frac = 1;
        if (soldCount > 0 && soldCount < selectedCopies) frac = soldCount / selectedCopies;
        else if (!(soldCount > 0) && selectedCopies > 0) { const sel = (selectedRows || []).reduce((a, sr) => a + (sr.item.orbs || 0) * (sr.qty / Math.max(1, sr.item.qty)), 0); frac = sel > 0 ? Math.min(1, amount / sel) : 1; }
        for (const g of groups) { g.qty = frac >= 1 ? g.selQty : Math.round(g.selQty * frac); g.uids = (g.item.uids || []).slice(0, g.qty); }
      }
      // Per-copy points lost, same order/formula as the batch accounting (verCount decremented as copies leave).
      const vc = new Map();
      const lossOf = new Map();
      for (const g of groups) {
        let loss = 0, orbs = 0, known = 0;
        for (const u of g.uids) {
          const c = byUid.get(u);
          if (!c) continue;
          known++;
          const vk = versionKey(c);
          if (!vc.has(vk)) vc.set(vk, S.verCount.get(vk) || 1);
          const n = vc.get(vk);
          loss += copyScore(c) / Math.sqrt(Math.max(1, n));
          vc.set(vk, Math.max(0, n - 1));
          orbs += dqsQuickSellOrbs(c);
        }
        if (known < g.qty || !g.uids.length) {   // fall back to the planned per-copy averages for unknown copies
          const pq = Math.max(1, g.item.qty || g.selQty || 1);
          const miss = Math.max(0, g.qty - known);
          loss += (g.item.loss || 0) / pq * miss;
          orbs += (g.item.orbs || 0) / pq * miss;
        }
        lossOf.set(g, { loss, orbs });
      }
      const partialBatch = soldCount > 0 && soldCount < selectedCopies;
      for (const g of groups) {
        if (!(g.qty > 0)) continue;
        const it = g.item;
        const lo = lossOf.get(g) || { loss: 0, orbs: 0 };
        let total = Number(it.totalOwned);
        if (!Number.isFinite(total)) { const c0 = byUid.get(g.uids[0]); total = c0 ? owned.filter((x) => x && rowKeyOf(x) === rowKeyOf(c0)).length : g.qty + 1; }
        const e = { ts, src: 'dqs', name: it.name, rarity: it.rarity, ver: qsVerText(it.rarity, String(it.mods || '').split('+').filter(Boolean), it.series),
          qty: g.qty, kept: Math.max(0, total - g.qty), orbs: qsRound(lo.orbs, 2), ptsLost: qsRound(lo.loss, 3), costPerOrb: lo.orbs > 0 ? qsRound(lo.loss / lo.orbs, 4) : null, rRate, targetOrbs };
        if (g.selQty > 0 && g.qty < g.selQty && partialBatch) { e.partial = true; e.selQty = g.selQty; }
        if (g.extra) e.unplanned = true;
        entries.push(e);
      }
      qsLogAdd(entries);
    } catch (_) {}
  }
  function qsDiagLines() {
    try {
      const arr = qsLogLoad();
      if (!arr.length) return ['Quick-Sells (0): none yet'];
      const today = qsEtDay(Date.now());
      const nToday = arr.filter((e) => qsEtDay(e.ts) === today).length;
      const copies = arr.reduce((a, e) => a + (Number(e.qty) || 0), 0);
      const orbs = arr.reduce((a, e) => a + (Number(e.orbs) || 0), 0);
      const out = ['Quick-Sells (' + arr.length + '): ' + nToday + ' today, ' + copies.toLocaleString() + ' copies, +' + Math.round(orbs).toLocaleString() + ' orbs (newest first' + (arr.length >= QS_LOG_MAX ? ', last ' + QS_LOG_MAX + ' kept' : '') + ')'];
      let prevDay = null;
      for (let i = arr.length - 1; i >= 0; i--) {
        const e = arr[i], d = qsEtDay(e.ts);
        out.push('  ' + qsLine(e, d !== today || (prevDay !== null && prevDay !== d)));
        prevDay = d;
      }
      return out;
    } catch (_) { return ['Quick-Sells (?): unavailable']; }
  }

  function dqsDay(now = Date.now()) {
    const k = new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!S.dqsDayV || S.dqsDayV.k !== k) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(DQS_LS) || 'null'); } catch (_) {}
      S.dqsDayV = v && v.k === k ? v : { k, sessions: 0, copies: 0, orbs: 0, loss: 0, net: 0, lastAt: 0 };
    }
    return S.dqsDayV;
  }
  function dqsDaySave() { try { localStorage.setItem(DQS_LS, JSON.stringify(S.dqsDayV)); } catch (_) {} }

  function dqsModKey(mods) {
    const a = Array.isArray(mods) ? mods : [];
    return DQS_MOD_ORDER.filter((m) => a.includes(m)).join('+');
  }
  function dqsModLabel(mods) {
    const a = Array.isArray(mods) ? DQS_MOD_ORDER.filter((m) => mods.includes(m)) : [];
    return a.length ? a.map((m) => DQS_MOD_LABELS[m] || m).join(' · ') : 'Standard';
  }
  function dqsQuickSellOrbs(c) {
    if (!c || c.artistCopy || c.valueless || c.unsellable) return 0;
    const direct = Number(c.sellValue ?? c.quickSell ?? c.quickSellValue);
    if (Number.isFinite(direct) && direct > 0) return Math.round(direct);
    const v = sellPrice(c);
    return Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
  }
  // v14.0.9: active buy-order reinvestment rate for Deep Quick-Sell only (aucOrderRate / ordFillsFast untouched for auctions)
  function dqsOrderRate(now = Date.now()) {
    try {
      if (cfg.orders === false) return null;
      let best = 0;
      const li = ORD_SPECS.find((q) => q.id === 'leg-icon');
      if (li) {
        const left = ordLegIconLeft();
        if (left == null || left > 0) {
          const fp = ordFillPrice(li, now), sc = ordScore(li);
          if (fp > 0 && sc > 0) {
            const ppo = sc / fp;
            const L = ((ordSeen().lat || {})['leg-icon'] || []);
            const recent = L.some((x) => Array.isArray(x) && now - x[0] <= 24 * 3600e3 && x[0] <= now + 60e3 && x[1] <= 3 * 3600e3);
            if (recent || (!L.length && ppo >= 1.20 && left > 0)) best = Math.max(best, ORB_VAL_K * ppo);
          }
        }
      }
      for (const x of ordRankSpecs(now)) {
        if (!x || !x.sp || ORD_RETIRED_IDS.includes(x.sp.id)) continue;
        if (!(x.left == null || x.left > 0)) continue;
        if (!(x.fp > 0) || !(x.ppo >= 1.20)) continue;
        best = Math.max(best, ORB_VAL_K * x.ppo);
      }
      return best > 0 ? best : null;
    } catch (_) { return null; }
  }
  function dqsRate(now = Date.now()) {
    try {
      const o = aucOrderRate(now);
      if (o && Number.isFinite(o.r) && o.r > 0) return o.r;
      const s = aucSafeRate();
      const safe = Number.isFinite(s) && s > 0 ? s : 0;
      const d = dqsOrderRate(now);
      if (d && Number.isFinite(d) && d > safe) return d;
      return safe;
    } catch (_) { try { const s = aucSafeRate(); return Number.isFinite(s) && s > 0 ? s : 0; } catch (_) { return 0; } }
  }
  // v14.0.9: cached eligibility summary so paint() never rescans the collection on every tick
  function dqsEligSummary(chk, now = Date.now()) {
    try {
      if (!chk || !chk.ok) return null;
      const key = [S.colAt || 0, S.ownedMut || 0, Math.round(chk.r * 100), Math.round(chk.need)].join('|');
      const c = S.dqsEligCache;
      if (c && c.key === key && now - c.at < 15e3 && now >= c.at) return c;
      const plan = dqsPlanBatch(chk.need, chk.r);
      const v = { key, at: now, n: (plan.rows || []).length, copies: plan.copies || 0, cutoff: plan.cutoff };
      S.dqsEligCache = v;
      return v;
    } catch (_) { return null; }
  }
  function dqsTargetOrbs(now = Date.now()) {
    let base = 3250, mode = 'leg-icon';
    try {
      const liLeft = ordLegIconLeft();
      if (liLeft === 0) {
        const tbo = cfg.targetedOrders !== false ? tboPlanCandidates(now)[0] : null;
        const prim = ordPrimarySpec(now);
        const pfp = prim ? ordFillPrice(prim, now) : 0;
        if (tbo && tbo.price >= 150) { base = Math.max(500, Math.round(tbo.price)); mode = 'targeted-' + tbo.tier; }
        else if (prim && Number.isFinite(pfp) && pfp >= 150) { base = Math.max(500, Math.round(pfp)); mode = prim.id; }
      } else {
        const sp = ORD_SPECS.find((q) => q.id === 'leg-icon');
        const fp = sp ? ordFillPrice(sp, now) : 0;
        if (Number.isFinite(fp) && fp >= 2000 && fp <= 8000) base = Math.round(fp);
        const reg = regenBal(balance());
        if (reg != null && reg < 3600) {   // v14.6.4: cap-safe non-regen working buffer for parallel leg-icon + em-leg-fa + em-leg-holo
          const fa = ORD_SPECS.find((q) => q.id === 'em-leg-fa');
          const ho = ORD_SPECS.find((q) => q.id === 'em-leg-holo');
          const faFp = fa && ordSpecLeft(fa) !== 0 ? (ordFillPrice(fa, now) || 0) : 0;
          const hoFp = ho && ordSpecLeft(ho) !== 0 ? (ordFillPrice(ho, now) || 0) : 0;
          base = Math.min(4200, Math.max(base, Math.round(base + faFp + hoFp)));
        }
      }
    } catch (_) {}
    if (!(S.dqsCushion >= 80 && S.dqsCushion <= 280)) S.dqsCushion = Math.round(rnd(80, 280));
    let keep = 0;
    try { keep = Math.max(0, Math.round(ordKeep() || 0)); } catch (_) { keep = Math.max(0, Number(cfg.reserve) || 0); }
    const target = base + S.dqsCushion + keep;
    return { target, base, cushion: S.dqsCushion, reserve: keep, mode };
  }
  // v14.3.3: can this spec's buy order actually be placed once the wallet holds `walletAt` orbs?
  // Uses the same headroom rule as ordEval (first leg-icon slot: balance - largest other open order; otherwise ordFreeBal's
  // max(committed, strict reserve)). Balance-only shortages are ignored (that is what the top-up is for); every other
  // block (stalled fills, cooling, gate, caps, already open, fallback hold) makes the spec ineligible.
  function dqsSpecHeadroom(sp) {
    try {
      if (sp && sp.id === 'leg-icon' && !ordLegIconOpen()) return (S.aucLive && Number(S.aucLive.amount) > 0 ? Number(S.aucLive.amount) : 0);   // v14.4.1: live auction bid only, matches ordOrderFreeBal
      const h = ordCommitted(), r = ordReserveStrict();
      if (h == null) return null;
      return Math.max(h, r == null ? h : r);
    } catch (_) { return null; }
  }
  function dqsSpecFundable(sp, walletAt, now = Date.now()) {
    try {
      if (!sp || ORD_RETIRED_IDS.includes(sp.id)) return { ok: false, why: 'retired' };
      if (ordSpecLeft(sp) === 0) return { ok: false, why: 'no unowned levels left' };
      if (ordOpenFor(sp)) return { ok: false, why: 'already open' };
      if (ordFillsStalled(sp, now) || ordSpecStalled(sp, now)) return { ok: false, why: 'stalled by fill history' };
      if (ordCool(sp, now)) return { ok: false, why: 'cooling after a cancel' };
      const fp = ordFillPrice(sp, now);
      if (!(fp > 0)) return { ok: false, why: 'fill price unknown' };
      try { const v = ordEval(sp, fp, 1, now); if (v && !v.ok && !/would leave less than|balance unknown/i.test(String(v.why || ''))) return { ok: false, why: String(v.why || 'blocked') }; } catch (_) {}
      const head = dqsSpecHeadroom(sp);
      if (head == null) return { ok: false, why: 'order headroom unknown' };
      const keep = Math.max(0, Math.round(ordKeep() || 0));
      const needWallet = fp + keep + Math.max(0, head);
      if (!(walletAt >= needWallet)) return { ok: false, why: 'at ' + Math.round(walletAt).toLocaleString() + 'o it would still leave less than the ' + keep + '-orb reserve after ' + Math.round(head).toLocaleString() + 'o headroom (' + sp.id + ' @ ' + fp + 'o needs ' + Math.round(needWallet).toLocaleString() + 'o)', needWallet };
      return { ok: true, why: 'fundable', needWallet };
    } catch (e) { return { ok: false, why: 'eligibility check failed' }; }
  }
  function dqsListedUidSet() {
    const set = new Set();
    try {
      const selling = (S.aucMine && !S.aucMine.bad && Array.isArray(S.aucMine.selling)) ? S.aucMine.selling : [];
      for (const a of selling) {
        if (!a || (a.status && a.status !== 'open')) continue;
        if (a.uid) set.add(String(a.uid));
        if (a.card && a.card.uid) set.add(String(a.card.uid));
      }
    } catch (_) {}
    try {
      const open = (S.mine && !S.mine.bad && Array.isArray(S.mine.open)) ? S.mine.open : [];
      for (const o of open) {
        if (!o || (o.status && o.status !== 'open')) continue;
        if (o.uid) set.add(String(o.uid));
        if (Array.isArray(o.uids)) for (const u of o.uids) if (u) set.add(String(u));
      }
    } catch (_) {}
    try { if (S.aucLive && S.aucLive.uid) set.add(String(S.aucLive.uid)); } catch (_) {}
    return set;
  }
  function dqsCardMarketVal(c, ctx) {
    if (!c) return 0;
    const direct = Number(c.soldPrice ?? c.marketValue ?? c.estValue);
    if (Number.isFinite(direct) && direct > 0) return direct;
    let item = null;
    try { item = itemKeyOf(c); } catch (_) {}
    if (!item && c.key != null) item = 'plain|' + c.key + '|' + dqsModKey(c.modifiers) + '|' + (Number(c.series) > 0 ? Number(c.series) : 1);
    if (!item) return 0;
    try {
      const pxMap = (ctx && ctx.px) || aucPx();
      const p = pxMap && typeof pxMap.get === 'function' ? pxMap.get(item) : (pxMap ? pxMap[item] : null);
      if (p) {
        if (p.sales > 0 && Number(p.sold) > 0) return Number(p.sold);
        if (Number(p.est) > 0) return Number(p.est);
      }
    } catch (_) {}
    try {
      const qm = (ctx && ctx.qm) || aucQuoteMem();
      const q = qm && qm[item];
      if (q) {
        if (q.sales > 0 && Number(q.sold) > 0) return Number(q.sold);
        if (Number(q.est) > 0) return Number(q.est);
      }
    } catch (_) {}
    return 0;
  }
  // Fail-closed protection check for deep-spare quick-selling.
  function dqsProtectReason(c, ctx = null) {
    if (!c || typeof c !== 'object') return 'unverifiable card';
    if (!c.uid || !c.key || !c.name || !c.rarity) return 'missing card fields';
    if (String(c.key) === AUC_NEVER_KEY || String(c.uid) === AUC_NEVER_UID) return 'Zorin';
    if (c.rarity === 'legendary' || c.rarity === 'mythic' || c.rarity === 'impossible') return 'Legendary/Mythic/Supreme';
    const baseProt = protectReason(c);
    if (baseProt) return baseProt;
    if (c.held || c.locked || c.cantSell || c.listed || c.onMarket || c.inAuction || c.inTrade) return 'held/listed';
    if (S.gone && S.gone.has(c.uid)) return 'already gone';
    const listedUids = ctx && ctx.listedUids ? ctx.listedUids : dqsListedUidSet();
    if (listedUids.has(String(c.uid))) return 'listed on auction/exchange';
    const mv = dqsCardMarketVal(c, ctx);
    if (mv >= DQS_AUC_VAL_FLOOR) return 'auction-eligible (>=' + DQS_AUC_VAL_FLOOR + 'o)';
    const qs = dqsQuickSellOrbs(c);
    if (!(qs > 0)) return 'zero quick-sell orbs';
    const sc = copyScore(c);
    if (!(Number.isFinite(sc) && sc > 0)) return 'unverifiable score';
    return null;
  }
  // v14.3.3: vintage = site isVintage (misprint / level changed). itemKeyOf decides when level data is known; otherwise compare
  // the copy's rarity with its level rarity in the cached pack catalog (S.contents). Unknown stays unknown (DOM check still guards).
  // v14.6.2: learned-vintage set + unmatched-row quarantine (persisted), and result-page walking for the fuzzy/paginated Collection search.
  const DQS_VIN_LS = 'gdao:dqsvin:v1', DQS_QUAR_LS = 'gdao:dqsq:v1', DQS_VIN_TTL = 14 * 864e5, DQS_QUAR_TTL = 6 * 3600e3;
  function dqsRowKeyOf(c) { return String(c.key) + '|' + c.rarity + '|' + dqsModKey(c.modifiers) + '|' + (c.series ?? 1); }
  const dqsMapMem = new Map();   // v14.6.3: in-memory copies; re-read from localStorage only after a write (these are checked once per candidate copy)
  function dqsMapLoad(ls, ttl) {
    const hit = dqsMapMem.get(ls);
    if (hit) return hit;
    const o = dqsMapLoad0(ls, ttl);
    dqsMapMem.set(ls, o);
    return o;
  }
  function dqsMapLoad0(ls, ttl) {
    try {
      const raw = JSON.parse(localStorage.getItem(ls) || '{}') || {}, now = Date.now(), o = {};
      for (const k of Object.keys(raw)) if (now - Number(raw[k]) < ttl) o[k] = raw[k];
      return o;
    } catch (_) { return {}; }
  }
  function dqsMapAdd(ls, ttl, key) {
    try { const m = dqsMapLoad(ls, ttl); m[key] = Date.now(); localStorage.setItem(ls, JSON.stringify(m)); } catch (_) { } finally { dqsMapMem.delete(ls); } }
  function dqsVinHas(c) { try { return !!c && dqsMapLoad(DQS_VIN_LS, DQS_VIN_TTL)[dqsRowKeyOf(c)] != null; } catch (_) { return false; } }
  function dqsVinLearn(item) { if (item && item.rowKey) dqsMapAdd(DQS_VIN_LS, DQS_VIN_TTL, item.rowKey); }
  function dqsQuarHas(rowKey) { try { return dqsMapLoad(DQS_QUAR_LS, DQS_QUAR_TTL)[rowKey] != null; } catch (_) { return false; } }
  function dqsQuarAdd(rowKey) { if (rowKey) dqsMapAdd(DQS_QUAR_LS, DQS_QUAR_TTL, rowKey); }
  // v14.6.3: a previous card with the same name may have left the results on a later page (typing the same search does not reset the page)
  async function dqsGotoFirstPage() {
    try {
      const fb = () => $$('button').find((b) => b && !b.disabled && usable(b) && /^first page$/i.test(b.getAttribute('aria-label') || ''));
      const f = fb();
      if (!f) return false;   // already on page 1 (button disabled) or no pager
      const rowsNow = () => $$('[role="table"] [role="row"]');
      const firstText = () => { const r = rowsNow().find((el) => el.querySelector('button b')); return r ? txt(r) : ''; };
      const before = firstText();
      await pause(250, 550);
      await hpress(f);
      await waitFor(() => !fb() || (firstText() && firstText() !== before), 3500);
      await sleep(rnd(180, 380));
      return true;
    } catch (e) { if (e && e.passAborted) throw e; }
    return false;
  }
  function dqsScanVintage(rows, item, ev) {
    try {
      const want = dqsNormTxt(item.name);
      for (const el of rows || []) {
        if (!el || el.getAttribute('role') !== 'row') continue;
        const bEl = el.querySelector('button b');
        if (!bEl || dqsNormTxt(txt(bEl)) !== want) continue;
        const lab = dqsRowLabels(el) || {};
        if (/\bvintage\b/.test(dqsStripSeries(lab.ver || ''))) ev.vin++; else ev.other++;
      }
    } catch (_) {}
  }
  async function dqsPagedMatch(item, ev = { vin: 0, other: 0, all: true }) {
    try {
      const body = () => txt(document.body || document.documentElement);
      const pm = /Page[\s\S]{0,80}?of\s+(\d+)/i.exec(body());
      const total = pm ? Number(pm[1]) : 0;
      if (!(total > 1)) return null;
      const maxP = Math.min(total, DQS_MAX_PAGES);
      if (total > maxP) ev.all = false;   // v14.6.3: not every result page will be visited
      const rowsNow = () => $$('[role="table"] [role="row"]');
      const firstText = () => { const r = rowsNow().find((el) => el.querySelector('button b')); return r ? txt(r) : ''; };
      const nextBtn = () => $$('button').find((b) => b && !b.disabled && usable(b) && (/^[\u203a>]$/.test(txt(b).trim()) || /^next\b/i.test(b.getAttribute('aria-label') || '')));
      for (let pg = 2; pg <= maxP; pg++) {
        const nb = nextBtn(); if (!nb) { ev.all = false; return null; }
        const before = firstText();
        await pause(350, 800);
        await hpress(nb);
        await waitFor(() => { const t = firstText(); return t && t !== before; }, 3500);
        await sleep(rnd(180, 380));
        const m = dqsMatchDomRow(rowsNow(), item);
        dqsScanVintage(rowsNow(), item, ev);
        if (m) return m;
      }
    } catch (e) { if (e && e.passAborted) throw e; }
    return null;
  }
  function dqsVintageSpare(c) {
    try {
      if (!c) return false;
      if (isVintageCopy(c)) return true;
      if (dqsVinHas(c)) return true;   // v14.6.2: the site showed this print as Vintage
      if (c.signature || c.artistCopy) return false;
      let k = null; try { k = itemKeyOf(c); } catch (_) { k = null; }
      if (k) return String(k).startsWith('vintage|');
      const lr = tboRarityOfKey(c.key);
      return !!lr && !!c.rarity && lr !== c.rarity;
    } catch (_) { return false; }
  }
  function dqsMineKnown() {
    if (S.mine && !S.mine.bad && Array.isArray(S.mine.open)) return true;
    try { const m = aucMineRef(); return !!(m && !m.bad && Array.isArray(m.open)); } catch (_) { return false; }
  }
  const DQS_MAX_PAGES = 6;   // v14.6.2: result pages DQS may walk looking for the exact-name row
  const DQS_MISMATCH_BREAK = 5;                 // v14.1.1: consecutive unmatched rows (nothing selected) before the batch stops
  const DQS_MISMATCH_COOLDOWN_MS = 12 * 60e3;   // v14.1.1: short cooldown after the mismatch breaker trips
  function dqsShouldRun(now = Date.now()) {
    const tgt = dqsTargetOrbs(now);
    const r = dqsRate(now);
    const bal = balance();
    if (cfg.deepQuickSell === false) return { ok: false, why: 'disabled', need: 0, target: tgt.target, r, bal };
    if (!cfg.running) return { ok: false, why: 'paused', need: 0, target: tgt.target, r, bal };
    try { if (restGate(now)) return { ok: false, why: 'overnight rest', need: 0, target: tgt.target, r, bal }; } catch (_) {}
    try { if (breakGate(now)) return { ok: false, why: 'away break', need: 0, target: tgt.target, r, bal }; } catch (_) {}
    try { const dr = dayRestActive(now); if (dr.active || dr.wokeForCap) return { ok: false, why: dr.active ? dr.why : 'daytime rest (cap-wake: no quick-sell)', need: 0, target: tgt.target, r, bal }; } catch (_) {}
    if (now < (S.dqsPausedUntil || 0)) return { ok: false, why: 'circuit breaker (' + fmtDur(S.dqsPausedUntil - now) + ')', need: 0, target: tgt.target, r, bal };
    if (now < (S.dqsCooldownUntil || 0)) return { ok: false, why: 'cooldown (' + fmtDur(S.dqsCooldownUntil - now) + ')', need: 0, target: tgt.target, r, bal };
    if (now < (S.dqsMismatchBreakUntil || 0)) return { ok: false, why: 'row-mismatch cooldown (' + fmtDur(S.dqsMismatchBreakUntil - now) + ')', need: 0, target: tgt.target, r, bal };   // v14.1.1
    if (!S.colKnown || !Array.isArray(S.ownedCards) || S.colSuspect) return { ok: false, why: 'collection not ready', need: 0, target: tgt.target, r, bal };
    if (!dqsMineKnown()) return { ok: false, why: 'waiting on orders state', need: 0, target: tgt.target, r, bal };
    if (Number(S.ordPendCost) > 0 || S.ordersDirty || (S.mine && !S.mine.bad && Array.isArray(S.mine.open) && !(S.mine.at > 0))) return { ok: false, why: 'waiting on fresh orders read', need: 0, target: tgt.target, r, bal };   // v14.3.2: stale commitment after placement / fill
    const regDqs = regenBal(bal);
    const dqsRecycleOk = regDqs != null && regDqs < 3600;   // v14.6.4: non-regen sales never pause regen; recycle while regen < 3,600
    const liOpenNow = ordLegIconOpen();
    if (tgt.mode === 'leg-icon' && liOpenNow && !dqsRecycleOk) return { ok: false, why: 'waiting on open leg-icon order', need: 0, target: tgt.target, r, bal };
    if (tgt.mode !== 'leg-icon' && tboOpenOrders().length >= tboMaxOpen(now) && ordRankSpecs(now).every((x) => ordOpenFor(x.sp))) return { ok: false, why: 'waiting on open high-EV orders', need: 0, target: tgt.target, r, bal };
    if (cfg.deepQuickSell !== false && tgt.mode === 'leg-icon' && !liOpenNow) {   // v14.3.3 / v14.6.4: stall / unfundable-target guard (skip already-open reject during cap-safe recycling)
      const li = ORD_SPECS.find((q) => q.id === 'leg-icon');
      const f = dqsSpecFundable(li, tgt.target, now);
      if (!f.ok) {
        let alt = null;
        try {
          for (const x of ordRankSpecs(now)) {
            if (!x || !x.sp || x.sp.id === 'leg-icon') continue;
            const t2 = Math.round(x.fp) + S.dqsCushion + Math.max(0, Math.round(ordKeep() || 0));
            if (dqsSpecFundable(x.sp, t2, now).ok && (bal == null || t2 > bal)) { alt = { sp: x.sp, target: t2, base: Math.round(x.fp) }; break; }
          }
        } catch (_) { alt = null; }
        if (!alt) return { ok: false, why: 'leg-icon not fundable (' + f.why + ') · no eligible order needs funding', need: 0, target: tgt.target, r, bal };
        tgt.target = alt.target; tgt.base = alt.base; tgt.mode = alt.sp.id; tgt.retargetFrom = 'leg-icon: ' + f.why;
      }
    }
    if (!(r > 0)) return { ok: false, why: 'reinvestment rate unknown', need: 0, target: tgt.target, r: 0, bal };
    const day = dqsDay(now), maxSess = dqsMaxSessions(), maxDayC = dqsDailyMaxCopies();
    if (day.sessions >= maxSess) { liqCapHit('dqsSess', now); return { ok: false, why: 'daily session cap (' + day.sessions + '/' + maxSess + ')', need: 0, target: tgt.target, r, bal }; }
    if (day.copies >= maxDayC) { liqCapHit('dqsCopies', now); return { ok: false, why: 'daily card cap (' + day.copies + '/' + maxDayC + ')', need: 0, target: tgt.target, r, bal }; }
    if (bal == null || !Number.isFinite(bal)) return { ok: false, why: 'wallet unknown', need: 0, target: tgt.target, r, bal };
    const freeDqs = ordFreeBal();
    if ((freeDqs != null && freeDqs >= 3500) || (!dqsRecycleOk && orbPressure(now) >= 0.40) || (regDqs != null && regDqs >= 3600)) return { ok: false, why: 'orbs high (free ' + Math.round(freeDqs != null ? freeDqs : bal).toLocaleString() + 'o · regen ' + (regDqs != null ? Math.round(regDqs).toLocaleString() : '?') + 'o · pressure ' + Math.round(orbPressure(now) * 100) + '%)', need: 0, target: tgt.target, r, bal };   // v14.6.0 / v14.6.4: cap-safe guard
    const need = Math.ceil(tgt.target - bal);
    if (need <= 0) return { ok: false, why: 'topped up', need: 0, target: tgt.target, r, bal };
    return { ok: true, why: 'top-up needed', need, target: tgt.target, r, bal };
  }
  // Exact per-copy stack recounting planner: sorts eligible spares ascending by marginal_pts / qsOrbs < 0.80 * R.
  function dqsPlanBatch(needOrbs, r, opts = {}) {
    const cards = Array.isArray(opts.cards) ? opts.cards : (Array.isArray(S.ownedCards) ? S.ownedCards : []);
    const dayRem = Math.max(0, dqsDailyMaxCopies() - (dqsDay().copies || 0));
    const maxCopies = Number(opts.maxCopies) > 0 ? Number(opts.maxCopies) : Math.min(dqsBatchMaxCopies(), dayRem);
    const maxRows = Number(opts.maxRows) > 0 ? Number(opts.maxRows) : DQS_SESSION_MAX_ROWS;
    const cutoff = dqsLossCutoff(r, opts.margin);
    const empty = { rows: [], copies: 0, orbs: 0, loss: 0, netEst: 0, totalEligibleCopies: 0, totalEligibleOrbs: 0, r: r || 0, needOrbs: Math.max(0, needOrbs || 0), cutoff };
    if (!(r > 0) || !(needOrbs > 0) || !cards.length) return empty;
    const deferToSbo = opts.deferToSbo !== false && cfg.sellToBuyOrder !== false && cfg.sell !== false && sboDay().sold < sboDayMax();
    const ctx = {
      listedUids: opts.listedUids || dqsListedUidSet(),
      px: opts.px || aucPx(),
      qm: opts.qm || aucQuoteMem(),
    };
    const groups = new Map();
    const rowOwned = new Map();
    for (const c of cards) {
      if (!c || !c.key || !c.rarity) continue;
      const pk = versionKey(c);
      let arr = groups.get(pk);
      if (!arr) { arr = []; groups.set(pk, arr); }
      arr.push(c);
      const rk = String(c.key) + '|' + c.rarity + '|' + dqsModKey(c.modifiers) + '|' + (c.series ?? 1);
      rowOwned.set(rk, (rowOwned.get(rk) || 0) + 1);
    }
    const candidates = [];
    for (const [, arr] of groups) {
      if (arr.length < 2) continue;   // ALWAYS keep at least 1 copy of every print
      const sorted = arr.slice().sort((a, b) => (copyScore(b) - copyScore(a)) || String(a.mintedAt || '').localeCompare(String(b.mintedAt || '')));
      for (let i = sorted.length - 1; i >= 1; i--) {
        const c = sorted[i];
        if (dqsProtectReason(c, ctx)) continue;
        if (dqsVintageSpare(c)) continue;   // v14.3.3: vintage copies show "Vintage · <rarity>" and are never planned as Standard
        const pos = i + 1;
        const base = copyScore(c);
        const dpts = base / Math.sqrt(pos);
        const qs = dqsQuickSellOrbs(c);
        if (!(qs > 0)) continue;
        const cost = dpts / qs;
        if (!(cost < cutoff)) continue;
        const mods = dqsModKey(c.modifiers);
        const series = c.series ?? 1;
        const rowKey = String(c.key) + '|' + c.rarity + '|' + mods + '|' + series;
        if (dqsQuarHas(rowKey)) continue;   // v14.6.2: this row did not match the site's list recently
        let item = null;
        try { item = itemKeyOf(c); } catch (_) {}
        if (deferToSbo && item && sboBestNetBid(item) > qs) continue;   // v14.6.0: prefer live buy-order bid over quick-sell (+20-50% orbs)
        candidates.push({ c, uid: c.uid, key: String(c.key), name: c.name, rarity: c.rarity, mods, modLabel: dqsModLabel(c.modifiers), rarLabel: DQS_RAR_LABELS[c.rarity] || c.rarity, series, rowKey, item, pos, dpts, orbs: qs, cost });
      }
    }
    // v14.1.1: if any eligible Uncommon/Rare+ spare exists (5-15o each), low-orb Common spares go last,
    // so each Collection search/stepper click earns more orbs; within each group the old cost order is kept.
    const dqsHasRich = candidates.some((x) => x.rarity !== 'common');
    const dqsLow = (x) => (dqsHasRich && x.rarity === 'common' ? 1 : 0);
    candidates.sort((a, b) => (dqsLow(a) - dqsLow(b)) || (a.cost - b.cost) || (b.orbs - a.orbs) || a.key.localeCompare(b.key) || (b.pos - a.pos));
    const totalEligibleCopies = candidates.length;
    const totalEligibleOrbs = candidates.reduce((s, x) => s + x.orbs, 0);
    const byRow = new Map();
    let copies = 0, orbs = 0, loss = 0;
    for (const x of candidates) {
      if (orbs >= needOrbs) break;
      if (copies >= maxCopies) break;
      let row = byRow.get(x.rowKey);
      if (!row) {
        if (byRow.size >= maxRows) continue;
        const totalOwned = rowOwned.get(x.rowKey) || 0;
        if (totalOwned < 2) continue;
        row = { rowKey: x.rowKey, key: x.key, name: x.name, rarity: x.rarity, mods: x.mods, modLabel: x.modLabel, rarLabel: x.rarLabel, series: x.series, item: x.item, totalOwned, qty: 0, orbs: 0, loss: 0, maxCost: 0, uids: [], realUids: [] };
        const grpCards = groups.get(versionKey(x.c)) || [];
        for (const gc of grpCards) if (gc && gc.uid && !gc.syntheticUid && !dqsProtectReason(gc, ctx)) row.realUids.push(gc.uid);
        byRow.set(x.rowKey, row);
      }
      if (row.qty >= row.totalOwned - 1) continue;   // HARD INVARIANT: never sell the last copy of a row
      row.qty++;
      row.orbs += x.orbs;
      row.loss += x.dpts;
      if (x.cost > row.maxCost) row.maxCost = x.cost;
      row.uids.push(x.uid);
      copies++;
      orbs += x.orbs;
      loss += x.dpts;
    }
    const rows = [...byRow.values()];
    return { rows, copies, orbs, loss, netEst: orbs * r - loss, totalEligibleCopies, totalEligibleOrbs, r, needOrbs, cutoff };
  }

  // Match a planned item to its EXACT DOM row in Collection list view (fail-closed on any mismatch or ambiguity).
  // v14.1.1: the site renders Sell custom list rows in two layouts:
  //   - market "selling" layout: <small> = "<version> · <rarity>", owned "×N", stepper, How picker
  //   - plain picking layout (market data not active): <small> = level code, separate Version / Rarity / Owned columns, stepper
  // v14.1.0 only understood the first layout, so in the plain layout EVERY row failed ("row mismatch or locked").
  // A row the site locks (Favorite, On hold, Listed ..., artist/signed) shows a text label where the stepper would be.
  const dqsNormTxt = (x) => String(x || '').replace(/\s+/g, ' ').trim().toLowerCase();
  function dqsSeriesOfLabel(v) { const m = /\bseries\s*(\d+)/i.exec(String(v || '')); return m ? Number(m[1]) : 1; }
  function dqsStripSeries(v) { return dqsNormTxt(String(v || '').replace(/\bseries\s*\d+\+?/ig, ' ').replace(/\s*·\s*(?=·|$)/g, ' ')).replace(/^[·\s]+|[·\s]+$/g, '').replace(/\s*·\s*/g, ' · '); }
  function dqsRowLocked(el) {
    if (!el) return false;
    if (el.querySelector('[aria-label="Locked"]')) return true;
    if (/\bLocked\b/i.test(txt(el))) return true;
    if (!el.querySelector('button[aria-label="More"]')) {
      for (const sp of el.querySelectorAll('span')) {
        if (/^(favorite|on hold|listed\b.*|artist copy|signed\b.*|no value|can't sell|can’t sell|vintage|not in catalog)$/i.test(txt(sp))) return true;
      }
    }
    return false;
  }
  // returns { ver, rar, selling } read from the row, layout-agnostic
  function dqsRowLabels(el) {
    const smallEl = el.querySelector('button small');
    const smallText = smallEl ? dqsNormTxt(txt(smallEl)) : '';
    if (smallText && smallText.includes('·')) {
      const parts = smallText.split('·').map((x) => x.trim()).filter(Boolean);
      if (parts.length >= 2) return { ver: parts.slice(0, -1).join(' · '), rar: parts[parts.length - 1], selling: true };
    }
    // plain picking layout: Version and Rarity columns are spans that are not inside a button
    const spans = [...el.querySelectorAll('span')].filter((sp) => !sp.closest('button') && !sp.querySelector('span, button, output'));
    const texts = spans.map((sp) => dqsNormTxt(txt(sp))).filter(Boolean);
    const RARS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'supreme'];
    const ri = texts.findIndex((t) => RARS.includes(t));
    if (ri > 0) return { ver: texts[ri - 1], rar: texts[ri], selling: false };
    if (ri === 0) return { ver: '', rar: texts[ri], selling: false };
    return { ver: '', rar: '', selling: false, texts };
  }
  function dqsMatchDomRow(rowEls, item, diag) {
    if (!rowEls || !item) return null;
    const norm = dqsNormTxt;
    const wantName = norm(item.name);
    const wantMod = dqsStripSeries(item.modLabel);
    const wantSeries = Number(item.series) > 0 ? Number(item.series) : 1;
    const wantRar = norm(item.rarLabel);
    let matches = [];
    const why = { rows: 0, name: 0, locked: 0, noStepper: 0, labels: 0, series: 0, count: 0, vintage: 0 };
    for (const el of rowEls) {
      if (!el || el.getAttribute('role') !== 'row') continue;
      why.rows++;
      if (el.querySelector('span') && !el.querySelector('button')) continue;
      const bEl = el.querySelector('button b');
      if (!bEl || norm(txt(bEl)) !== wantName) continue;
      why.name++;
      if (dqsRowLocked(el)) { why.locked++; continue; }
      const stepperMore = el.querySelector('button[aria-label="More"]');
      const outEl = el.querySelector('output[aria-label="Selling"]');
      if (!stepperMore || !outEl) { why.noStepper++; continue; }
      const lab = dqsRowLabels(el);
      const rowVer = dqsStripSeries(lab.ver);
      const rowText = norm(txt(el));
      const rarOk = lab.rar ? lab.rar === wantRar : rowText.includes(wantRar);
      const verOk = lab.ver ? rowVer === wantMod : false;
      // v14.3.3: a Vintage row of the same rarity is a different print (never sold as Standard); not a layout mismatch.
      if (!verOk && rarOk && /\bvintage\b/.test(rowVer) && !/\bvintage\b/.test(wantMod) && !item.vintage) { why.vintage++; continue; }
      if (!rarOk || !verOk) { why.labels++; continue; }
      if (dqsSeriesOfLabel(lab.ver) !== wantSeries) { why.series++; continue; }
      // v14.1.1: read Owned from its own "×N" span first (plain layout text runs "×20" + "3" together), else the row text.
      let domOwned = NaN;
      for (const sp of el.querySelectorAll('span')) {
        const m = /^[×x]\s*([\d,]+)$/i.exec(txt(sp));
        if (m) { domOwned = Number(m[1].replace(/,/g, '')); break; }
      }
      if (!Number.isFinite(domOwned)) {
        const ownMatch = /[×x]\s*([\d,]+)/i.exec(txt(el));
        domOwned = ownMatch ? Number(ownMatch[1].replace(/,/g, '')) : NaN;
      }
      if (!(Number.isFinite(domOwned) && domOwned >= 2)) { why.count++; continue; }
      matches.push({ el, domOwned, stepperMore, outEl });
    }
    if (diag) Object.assign(diag, why, { matched: matches.length });
    if (matches.length === 1) return matches[0];
    // v14.3.3: several rows share name + version + rarity when different levels have the same name (Firewall Standard Rare x3 and x10).
    // Tell them apart only by hard identity: the thumbnail level id (/thumbs/<id>), else the exact owned count of the planned row.
    if (matches.length > 1) {
      const wantKey = item.key != null ? String(item.key) : '';
      if (wantKey) {
        const ids = matches.map((m) => dqsRowThumbId(m.el));
        if (ids.some((x) => x === wantKey)) {
          const byId = matches.filter((m, i) => ids[i] === wantKey);
          if (byId.length === 1) { if (diag) diag.byThumb = 1; return byId[0]; }
          matches = byId;
        } else if (ids.every((x) => x)) {
          if (diag) diag.thumbOther = matches.length;
          return null;   // every candidate thumbnail names another level
        } else {
          const rest = matches.filter((m, i) => !ids[i] || ids[i] === wantKey);
          if (rest.length) matches = rest;
        }
      }
      const wantOwned = Number(item.totalOwned);
      if (Number.isFinite(wantOwned) && wantOwned >= 2) {
        const byOwn = matches.filter((m) => m.domOwned === wantOwned);
        // only trust the count when it singles out one row AND no other same-name row of this version shares it
        if (byOwn.length === 1) { if (diag) diag.byOwned = 1; return byOwn[0]; }
      }
      if (diag) diag.ambiguous = matches.length;
    }
    return null;
  }
  function dqsRowThumbId(el) {
    try {
      const th = el.querySelector('button[aria-label]');
      const cands = [];
      if (th) cands.push(th);
      for (const n of el.querySelectorAll('[style]')) cands.push(n);
      for (const n of cands) {
        const st = (n.getAttribute && n.getAttribute('style')) || (n.style && n.style.backgroundImage) || '';
        const m = /\/thumbs\/(\d+)/.exec(String(st));
        if (m) return m[1];
      }
      const img = el.querySelector('img');
      const src = img && img.getAttribute('src');
      const m2 = src && /\/thumbs\/(\d+)/.exec(String(src));
      return m2 ? m2[1] : '';
    } catch (_) { return ''; }
  }
  function dqsDescribeMismatch(rowEls, item) {
    const d = {};
    try { dqsMatchDomRow(rowEls, item, d); } catch (_) {}
    const list = [...(rowEls || [])];
    const steppers = list.filter((el) => el && el.querySelector && el.querySelector('button[aria-label="More"]')).length;
    let s = 'rows ' + (d.rows || 0) + ', name hits ' + (d.name || 0) + ', locked ' + (d.locked || 0) + ', no stepper ' + (d.noStepper || 0) + ', label mismatch ' + (d.labels || 0) + ', series ' + (d.series || 0) + ', count<2 ' + (d.count || 0) + (d.vintage ? ', vintage rows ' + d.vintage : '') + (d.ambiguous ? ', ambiguous ' + d.ambiguous : '') + ', matches ' + (d.matched || 0) + ', steppers on page ' + steppers;
    try { const q = document.querySelector('input[type="search"]'); if (q) s += ', search "' + String(q.value || '').slice(0, 40) + '"'; } catch (_) {}
    try {   // v14.6.2: show what the site actually listed
      const smp = list.filter((el) => el && el.querySelector && el.querySelector('button b')).slice(0, 4).map((el) => {
        const nm = txt(el.querySelector('button b')); const lb = dqsRowLabels(el) || {}; const ow = /[\u00d7x]\s*([\d,]+)/i.exec(txt(el));
        return nm + ' [' + (lb.ver || '?') + ' / ' + (lb.rar || '?') + (ow ? ' x' + ow[1] : '') + ']';
      });
      if (smp.length) s += ', first rows: ' + smp.join('; ');
      const pg = /Page[\s\S]{0,80}?of\s+(\d+)/i.exec(txt(document.body || document.documentElement));
      if (pg) s += ', pages ' + pg[1];
    } catch (_) {}
    return s;
  }

  async function goCollection() {
    if (location.pathname === '/collection' || location.pathname.startsWith('/collection/')) return true;
    const a = navLink(/^Collection$/);
    if (!a) return false;
    await pause(350, 750);
    await hpress(a);
    return !!(await waitFor(() => (location.pathname === '/collection' || location.pathname.startsWith('/collection/')) && document.querySelector('input[type="search"], button[aria-label="Sell"]'), 10000));
  }

  // v13.5.0: Clear active Collection filters (e.g. "Filters 2" badge or empty-state "Clear filters" CTA) before Sell custom search.
  async function dqsClearCollectionFilters() {
    try {
      const directClr = byText(document, 'button', /^(Clear filters|Reset filters|Clear all filters)$/i);
      if (directClr && usable(directClr)) {
        await hpress(directClr);
        await sleep(rnd(180, 360));
        return true;
      }
      const filtBtn = $$('button').find((b) => /^Filters\s*[1-9]\d*$/i.test(txt(b)) && usable(b));
      if (!filtBtn) return false;
      await hpress(filtBtn);
      const resetBtn = await waitFor(() => byText(document, 'button', /^(Clear filters|Reset filters|Clear all|Reset)$/i), 2000);
      if (resetBtn && usable(resetBtn)) {
        await pause(120, 260);
        await hpress(resetBtn);
        await sleep(rnd(180, 360));
        if (filtBtn.getAttribute('aria-expanded') === 'true') { try { await hpress(filtBtn); } catch (_) {} }
        return true;
      }
      if (filtBtn.getAttribute('aria-expanded') === 'true') { try { await hpress(filtBtn); } catch (_) {} }
      return false;
    } catch (_) { return false; }
  }

  // Pure UI-driven execution of a verified deep-spare quick-sell batch via Collection -> Sell -> Sell custom.
  async function dqsExecuteBatch(plan) {
    if (!plan || !plan.rows || !plan.rows.length || !(plan.copies > 0)) return { ok: false, why: 'empty plan', sold: 0, amount: 0 };
    S.dqsBusy = true;
    S.mktAway = true;
    let selectedCopies = 0, selectedOrbs = 0, selectedLoss = 0;
    const selectedRows = [];
    const allowedUids = new Set();
    const allowedKeys = new Set();
    const allowedItems = new Set();
    try {
      setStatus('Deep quick-sell: opening Collection (' + plan.copies + ' spares, ~' + plan.orbs.toLocaleString() + 'o)…', 'work');
      if (agreeGate()) return { ok: false, why: 'agree gate active', sold: 0, amount: 0 };
      if (!(await goCollection())) return { ok: false, why: 'could not open Collection', sold: 0, amount: 0 };
      await pause(450, 900);
      if (agreeGate()) return { ok: false, why: 'agree gate active', sold: 0, amount: 0 };

      const sellMenuBtn = document.querySelector('button[aria-label="Sell"]') || byText(document, 'button', /^Sell$/);
      if (!usable(sellMenuBtn)) return { ok: false, why: 'Sell menu button not found', sold: 0, amount: 0 };
      await hpress(sellMenuBtn);
      const customOpt = await waitFor(() => byText(document, 'button, [role="menuitem"], [role="option"]', /Sell custom/i), 4000);
      if (!usable(customOpt)) return { ok: false, why: 'Sell custom option not found', sold: 0, amount: 0 };
      await pause(200, 480);
      await hpress(customOpt);

      await dqsClearCollectionFilters();   // v13.5.0: clear stale Collection filters (e.g. Filters 2) so Sell custom does not hit "No cards match"
      const searchInp = await waitFor(() => document.querySelector('input[type="search"]'), 6000);
      if (!searchInp) return { ok: false, why: 'Collection search input not found', sold: 0, amount: 0 };
      await waitFor(() => document.querySelector('[role="table"] [role="row"]'), 6000);
      await pause(300, 650);

      // v14.1.1: make sure Sell custom picking is really on (list rows carry the "More" stepper only then).
      const dqsEnsurePicking = async () => {
        const rows = $$('[role="table"] [role="row"]');
        if (!rows.length) return true;   // empty / loading: handled per row
        if (rows.some((el) => el.querySelector('button[aria-label="More"]') || el.querySelector('output[aria-label="Selling"]'))) return true;
        const allLocked = rows.every((el) => el.getAttribute('role') !== 'row' || !el.querySelector('button b') || dqsRowLocked(el));
        if (allLocked) return true;
        const sm = document.querySelector('button[aria-label="Sell"]') || byText(document, 'button', /^Sell$/);
        if (!usable(sm)) return false;
        await hpress(sm);
        const co = await waitFor(() => byText(document, 'button, [role="menuitem"], [role="option"]', /Sell custom/i), 3000);
        if (!usable(co)) return false;
        await pause(200, 420);
        await hpress(co);
        await waitFor(() => $$('[role="table"] [role="row"]').some((el) => el.querySelector('button[aria-label="More"]')), 4000);
        return $$('[role="table"] [role="row"]').some((el) => el.querySelector('button[aria-label="More"]'));
      };
      try { await dqsEnsurePicking(); } catch (e) { if (e && e.passAborted) throw e; }
      // v14.1.1: a search left over from an earlier visit is cleared before the first card.
      try {
        if (searchInp.value) {
          const clrS = document.querySelector('button[aria-label="Clear search"]');
          if (clrS && usable(clrS)) { await hpress(clrS); await sleep(rnd(250, 450)); }
        }
      } catch (_) {}
      const dqsCommitSearch = async (inp) => {
        try {
          const K = window.KeyboardEvent;
          inp.dispatchEvent(new K('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
          inp.dispatchEvent(new K('keyup', { key: 'Enter', code: 'Enter', bubbles: true }));
        } catch (_) {}
      };

      let noMatchStreak = 0;
      let mismatchStreak = 0, mismatchTotal = 0;   // v14.1.1 consecutive-mismatch circuit breaker
      let pickingRetried = false;
      for (const item of plan.rows) {
        passGuard();
        if (agreeGate()) return { ok: false, why: 'agree gate active', sold: 0, amount: 0 };
        const q = String(item.name || '').replace(/\s+/g, ' ').trim() || String(item.name || '');
        const typed = await htype(searchInp, q);
        if (!typed) { warn('deep quick-sell: search input mismatch for ' + item.name + ', skipping row'); continue; }
        await dqsCommitSearch(searchInp);
        await pause(380, 780);
        // wait for the search results to settle on this card (or an explicit empty state) before matching
        const wantN = dqsNormTxt(item.name);
        await waitFor(() => {
          const rows = $$('[role="table"] [role="row"]').filter((el) => el.querySelector('button b'));
          if (/No cards match|No cards yet/i.test(txt(document.body || document.documentElement)) && !rows.length) return true;
          return rows.length > 0 && rows.some((el) => dqsNormTxt(txt(el.querySelector('button b'))) === wantN);
        }, 4000);
        await sleep(rnd(150, 300));
        try { await dqsGotoFirstPage(); } catch (e) { if (e && e.passAborted) throw e; }   // v14.6.3
        const dqsEv = { vin: 0, other: 0, all: true };   // v14.6.3
        dqsScanVintage($$('[role="table"] [role="row"]'), item, dqsEv);
        let matched = await waitFor(() => {
          const rows = $$('[role="table"] [role="row"]');
          return dqsMatchDomRow(rows, item);
        }, 3500);
        if (!matched && !pickingRetried) {
          const rows = $$('[role="table"] [role="row"]');
          if (rows.some((el) => el.querySelector('button b')) && !rows.some((el) => el.querySelector('button[aria-label="More"]'))) {
            pickingRetried = true;
            try { if (await dqsEnsurePicking()) matched = await waitFor(() => dqsMatchDomRow($$('[role="table"] [role="row"]'), item), 2500); } catch (e) { if (e && e.passAborted) throw e; }
          }
        }
        if (!matched) { try { matched = await dqsPagedMatch(item, dqsEv); } catch (e) { if (e && e.passAborted) throw e; } }   // v14.6.2
        if (!matched) {
          const bodyTxt = txt(document.body || document.documentElement);
          const isNoCards = /No cards match/i.test(bodyTxt);
          if (isNoCards) {
            noMatchStreak++;
            if (noMatchStreak === 1) {
              const cleared = await dqsClearCollectionFilters();
              if (cleared) {
                await pause(350, 650);
                matched = await waitFor(() => dqsMatchDomRow($$('[role="table"] [role="row"]'), item), 2500);
              }
            }
          }
          if (!matched) {
            let vinLearned = false;   // v14.6.2
            try {
              if (dqsEv.vin > 0 && dqsEv.other === 0 && dqsEv.all) { dqsVinLearn(item); vinLearned = true; } else { dqsQuarAdd(item.rowKey); }   // v14.6.3: learn Vintage only when every same-name row seen was Vintage and all pages were visited
            } catch (_) { try { dqsQuarAdd(item.rowKey); } catch (_2) {} }
            if (vinLearned) { warn('deep quick-sell: ' + item.name + ' is listed as a Vintage print on the site - learned, it will not be planned as Standard'); continue; }
            mismatchStreak++; mismatchTotal++;
            warn('deep quick-sell: row mismatch or locked for ' + item.name + ' (' + item.modLabel + ' ' + item.rarLabel + '), skipping [' + dqsDescribeMismatch($$('[role="table"] [role="row"]'), item) + ']');
            if (mismatchStreak >= DQS_MISMATCH_BREAK && selectedCopies === 0) {
              S.dqsMismatchBreakUntil = Date.now() + DQS_MISMATCH_COOLDOWN_MS;
              warn('deep quick-sell: ' + mismatchStreak + ' rows in a row could not be matched with nothing selected — stopping this batch early, cooling down ' + Math.round(DQS_MISMATCH_COOLDOWN_MS / 60000) + ' min');
              return { ok: false, why: 'row mismatch circuit breaker (' + mismatchStreak + ' consecutive unmatched rows)', sold: 0, amount: 0, mismatchBreak: true };
            }
            if (isNoCards && noMatchStreak >= 3 && selectedCopies === 0) {
              return { ok: false, why: 'collection filters blocked matches (No cards match)', sold: 0, amount: 0 };
            }
            continue;
          }
        }
        noMatchStreak = 0;
        mismatchStreak = 0;

        const safeQty = Math.min(item.qty, matched.domOwned - 1);
        if (!(safeQty > 0)) continue;

        const howGroup = matched.el.querySelector('[role="group"][aria-label="How"]');
        if (howGroup) {
          const sellNowBtn = byText(howGroup, 'button', /^Sell now$/i);
          if (!sellNowBtn) { warn('deep quick-sell: missing Sell now button for ' + item.name + ', skipping'); continue; }
          if (sellNowBtn.getAttribute('aria-pressed') !== 'true') {
            await hpress(sellNowBtn);
            await sleep(rnd(120, 260));
            if (sellNowBtn.getAttribute('aria-pressed') !== 'true') {
              warn('deep quick-sell: could not switch ' + item.name + ' to Sell now, skipping');
              continue;
            }
          }
        }

        let curQty = Number(txt(matched.outEl).replace(/[^\d]/g, '')) || 0;
        let stepFails = 0;
        while (curQty < safeQty && stepFails < 4) {
          passGuard();
          if (matched.stepperMore.disabled) break;
          await hpress(matched.stepperMore);
          await sleep(rnd(80, 190));
          const nextQty = Number(txt(matched.outEl).replace(/[^\d]/g, '')) || 0;
          if (nextQty > curQty) { curQty = nextQty; stepFails = 0; } else { stepFails++; await sleep(150); }
        }
        if (curQty <= 0) continue;
        const frac = curQty / item.qty;
        selectedCopies += curQty;
        selectedOrbs += Math.round(item.orbs * frac);
        selectedLoss += item.loss * frac;
        selectedRows.push({ item, qty: curQty });
        for (const u of item.uids.slice(0, curQty)) if (typeof u === 'string' && !u.startsWith('h:')) allowedUids.add(u);
        for (const u of (item.realUids || [])) if (typeof u === 'string' && !u.startsWith('h:')) allowedUids.add(u);
        allowedKeys.add(item.key);
        if (item.item) allowedItems.add(item.item);
      }

      if (selectedCopies <= 0) return { ok: false, why: 'no rows matched safely', sold: 0, amount: 0 };

      const actionSellBtn = await waitFor(() => {
        const b = $$('button').find((x) => /^Sell\s+(\d[\d,]*\s+)?for\b/i.test(txt(x)) && !x.disabled);
        return b && usable(b) ? b : null;
      }, 6000);
      if (!actionSellBtn) return { ok: false, why: 'actionbar Sell button unavailable', sold: 0, amount: 0 };

      await pause(300, 700);
      await hpress(actionSellBtn);

      const dlg = await waitFor(() => $$('[role="alertdialog"], [role="dialog"]').find((d) => byText(d, 'button', /^Cancel$/) && byText(d, 'button', /^Sell\b/i)), 5000);
      if (!dlg) return { ok: false, why: 'confirm modal did not open', sold: 0, amount: 0 };

      const qsChoice = byText(dlg, 'button, [role="radio"], [role="tab"], label', /^Quick sell$/i);
      if (!qsChoice) return { ok: false, why: 'quick sell option missing', sold: 0, amount: 0 };   // v14.5.0 (N8a)
      await pause(180, 380);
      await hpress(qsChoice);
      await sleep(rnd(150, 300));
      const qsSel = qsChoice.getAttribute('aria-checked') === 'true' || qsChoice.getAttribute('aria-pressed') === 'true' || qsChoice.getAttribute('aria-selected') === 'true' || (qsChoice.querySelector && !!qsChoice.querySelector('input:checked')) || /active|selected|checked/i.test(String(qsChoice.className || ''));
      if (!qsSel) return { ok: false, why: 'quick sell option not selected', sold: 0, amount: 0 };   // v14.5.0 (N8a)

      const confirmBtn = await waitFor(() => {
        const b = byText(dlg, 'button', /^Sell(\s+[\d,]+)?$/i);
        return b && !b.disabled && usable(b) && !isTradeInControl(b) && !/buy orders?/i.test(flat(b)) ? b : null;
      }, 4500);
      if (!confirmBtn) return { ok: false, why: 'confirm Sell button stayed locked or unsafe', sold: 0, amount: 0 };

      await pause(260, 560);
      const seqBefore = S.sellSeq || 0;
      const snSeqBefore = S.sellNowSeq || 0;
      const balBefore = balance();
      S.sellArm = { deep: true, until: Date.now() + 25000, maxCopies: selectedCopies, allowedUids, allowedKeys, allowedItems };
      await hpress(confirmBtn);

      await waitFor(() => (S.sellSeq || 0) > seqBefore || (S.sellNowSeq || 0) > snSeqBefore, 12000);
      await sleep(rnd(400, 800));

      const ls = S.lastSell;
      const gotSell = (S.sellSeq || 0) > seqBefore && ls && ls.ok;
      const soldUids = gotSell && Array.isArray(ls.sold) ? ls.sold : [];
      let soldCount = soldUids.length || (gotSell && Number(ls.soldN) > 0 ? Math.min(Number(ls.soldN), selectedCopies) : 0);   // v14.6.3: /api/market/sale reports sold as a count
      let amount = gotSell ? (Number(ls.amount) || 0) : 0;
      const balAfter = balance();
      if (!soldCount && balBefore != null && balAfter != null && balAfter > balBefore) {
        amount = Math.max(amount, Math.round(balAfter - balBefore));
        soldCount = selectedCopies;
      }
      if (!(soldCount > 0) && !(amount > 0)) {
        return { ok: false, why: (ls && ls.error) || 'sale did not confirm', sold: 0, amount: 0 };
      }

      const toForget = soldUids.length ? soldUids : [...allowedUids].slice(0, soldCount);
      qsLogDeep(plan, selectedRows, soldUids, soldCount, amount, selectedCopies);   // v13.1.1 audit (before forgetCopy)
      let actualLoss = 0;
      if (soldUids.length) {
        for (const u of soldUids) {
          const c = Array.isArray(S.ownedCards) ? S.ownedCards.find((x) => x && x.uid === u) : null;
          if (c) { const g = versionKey(c), n = S.verCount.get(g) || 1; actualLoss += copyScore(c) / Math.sqrt(Math.max(1, n)); }
          forgetCopy(u);
        }
      } else {
        actualLoss = selectedLoss * Math.min(1, soldCount / Math.max(1, selectedCopies));
        for (const u of toForget) forgetCopy(u);
      }
      if (actualLoss <= 0) actualLoss = selectedLoss;

      try { ledSale(amount, actualLoss, 'deep quick-sell'); } catch (_) {}
      liqRecord('qs', amount, actualLoss, soldCount);
      const day = dqsDay();
      day.sessions = (day.sessions || 0) + 1;
      day.copies = (day.copies || 0) + soldCount;
      day.orbs = (day.orbs || 0) + amount;
      day.loss = (day.loss || 0) + actualLoss;
      day.net = (day.net || 0) + (amount * plan.r - actualLoss);
      day.lastAt = Date.now();
      dqsDaySave();

      if (soldCount < selectedCopies) {
        warn('deep quick-sell partial sale: ' + soldCount + '/' + selectedCopies + ' copies sold (+' + amount.toLocaleString() + 'o); marking collection stale');
        markCollectionStale('deep quick-sell partial sale');
      }
      log('deep quick-sell: sold ' + soldCount + ' spares (+' + amount.toLocaleString() + ' orbs, -' + Math.round(actualLoss).toLocaleString() + ' pts, est +' + Math.round(amount * plan.r - actualLoss).toLocaleString() + ' net pts)');
      return { ok: true, why: 'sold', sold: soldCount, amount, loss: actualLoss, net: amount * plan.r - actualLoss, selectedCopies };
    } catch (e) {
      if (e && e.passAborted) throw e;
      return { ok: false, why: e && e.message ? e.message : String(e), sold: 0, amount: 0 };
    } finally {
      S.sellArm = null;
      try {
        const cb = confirmBox();
        if (cb) { const cx = byText(cb, 'button', /^Cancel$/); if (cx) await hpress(cx); }
        const clr = byText(document, 'button', /^Clear$/);
        if (clr && usable(clr)) await hpress(clr);
      } catch (_) {}
      try { await goHome(); } catch (_) {}
      S.mktAway = false;
      S.dqsBusy = false;
    }
  }

  async function maybeDeepQuickSell(now = Date.now()) {
    const chk = dqsShouldRun(now);
    if (!chk.ok) return 0;
    const plan = dqsPlanBatch(chk.need, chk.r);
    if (!plan.rows.length || !(plan.copies > 0)) {
      S.dqsNoCandsAt = now;
      return 0;
    }
    const res = await dqsExecuteBatch(plan);
    if (res.ok) {
      S.dqsFails = 0;
      const bal = balance();
      S.dqsCooldownUntil = Date.now() + rnd(DQS_SESSION_COOLDOWN_MS[0], DQS_SESSION_COOLDOWN_MS[1]);
      if (bal != null && bal >= chk.target) {
        S.dqsCushion = 0;
        try { ordWakeOnFunds(); } catch (_) {}
      }
      paint();
      return rnd(1200, 2400);
    }
    S.dqsFails = (S.dqsFails || 0) + 1;
    warn('deep quick-sell failed (' + S.dqsFails + '/' + DQS_CB_MAX_FAILS + '): ' + res.why);
    if (S.dqsFails >= DQS_CB_MAX_FAILS) {
      S.dqsPausedUntil = Date.now() + DQS_CB_PAUSE_MS;
      warn('deep quick-sell circuit breaker tripped — pausing for 45 min');
    } else {
      S.dqsCooldownUntil = Date.now() + rnd(90e3, 180e3);
    }
    paint();
    return rnd(2000, 4000);
  }

  function dqsStatusShort(now = Date.now()) {
    const chk = dqsShouldRun(now);
    if (chk.ok) {
      const cut = ' · cutoff ' + (chk.r * DQS_EV_MARGIN).toFixed(2) + '/O';
      const e = dqsEligSummary(chk, now);
      if (e && !(e.n > 0)) return 'No eligible spares (cutoff ' + (chk.r * DQS_EV_MARGIN).toFixed(2) + '/O)';
      return 'Ready (need ' + chk.need.toLocaleString() + 'o to ~' + chk.target.toLocaleString() + 'o' + cut + ')';
    }
    return chk.why;
  }

  // ───── v10.6: auctions — ceiling bidder, auction "Buy now" as a save-buyer source, gain-only seller (David, Dec 15 2026: max points) ─────
  // Everything goes through the site's own Market → Auctions UI (tiles, the auction window, its Bid / Buy now buttons and confirm boxes,
  // "List a card"). The only reads are the lists/windows the page itself loads (auction list, auction window, Orders → your auctions,
  // the List-a-card picker), plus the collection read the opener already does. Every POST is checked by a fetch interlock that only
  // lets the exact armed bid / buy / listing through. Nothing during the nightly rest; nothing when anything is unknown.
  const AUC_LS = 'gdao:auclive:v1', AUCD_LS = 'gdao:aucday:v1', AUCS_LS = 'gdao:aucsell:v1';
  const AUC_END_WIN = 12 * 60e3, AUC_MAX_BIDS = 6, AUC_DAY_WINS = Infinity, AUC_DAY_BIDS = 25, AUC_DAY_ORBS = Infinity, AUC_CEIL_MAX = 4850, AUC_MIN_PPO = 0.75, AUC_EDGE = 1.7;   // v14.5.0 (N9d): soft cap 25 bids/day
  // v12.2 cadence from the top-100 benchmark (Dec 14-17, 2,417 listings with seller names): top-100 players who auction list a median 2 (p75 3.7) on a day they
  // list and have a median 1 (p75 2) open at once. Daily cap 2-3 (drawn per ET day), at most 2 open, 30-120 min between listings.
  const AUC_SELL_OPEN_MAX = 4, AUC_SELL_DAY_MAX = 4;   // v12.3 variant F (David 12:56 AM): up to 4 listings per ET day, several may be open, ~3-4 h apart, 6 h only)
  const AUC_DAY_CAPS = [4];   // v12.3 (David 12:30 AM): 4 listings per ET day, max 3 open (was 2-3 / day, 2 open)
  // v12.6.10 (David, Dec 17 9:40 PM: tighten listing spacing to ~1.5-2 h, "make it sporadic so it doesnt look like a bot"):
  // mixture: 30% short follow-up 15-45 min, 45% medium 60-140 min, 25% longer break 150-240 min, plus sub-minute jitter. Mean ~103 min.
  function aucListGapMs(rng = Math.random) {
    const buckets = [
      { lo: 15, hi: 45, w: 0.30 },
      { lo: 60, hi: 140, w: 0.45 },
      { lo: 150, hi: 240, w: 0.25 },
    ];
    const { item: b } = sporadicPick('aucListGap', buckets, rng);
    const mins = b.lo + rng() * (b.hi - b.lo);
    return Math.round(mins * 60e3 + (rng() - 0.5) * 50e3);
  }
  const AUC_SPREAD_MIN_M = 180, AUC_SPREAD_MAX_M = 240, AUC_AFTER_MIN_M = 10, AUC_AFTER_MAX_M = 60, AUC_NEXT_MIN_M = 30, AUC_NEXT_MAX_M = 120, AUC_SELL_BOARD_MAX = Infinity, AUC_SELL_HOURS = 6, AUC_COL_MAX_AGE = 10 * 60e3, AUC_BN_MAX = 6000;
  const AUC_SELL_EDGE = 0.15, AUC_SELL_MIN_GAIN = 150, AUC_SELL_MIN_VAL = 500, AUC_QUICK_MIN_GAIN = 150, AUC_QUOTE_DRIFT = 0.02, AUC_FRESH_COPY_MS = 72 * 3600e3, AUC_SALE_FEE = 0.05;   // v13.0.2: an auction listing needs a market value >= 500 orbs (blocks cheap junk cards from using a daily slot; rung-band preference keeps bigger in-band cards first); guaranteed gain stays +150; quick-sell keeps the old 150
  const aucNow = () => Date.now() + (S.aucOff || 0);   // server clock (the site sends "now" with every auction read)
  function aucNote(t) { S.aucLog = [fmtCheckTime(Date.now()) + ' ' + t, ...(S.aucLog || [])].slice(0, 5); log('auctions:', t); }
  function aucDay() {
    const k = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!S.aucDayV || S.aucDayV.k !== k) { let v = null; try { v = JSON.parse(localStorage.getItem(AUCD_LS) || 'null'); } catch (_) {} S.aucDayV = v && v.k === k ? v : { k, wins: 0, bids: 0, orbs: 0, lists: 0, fails: 0 }; }
    S.aucDayV.cap = 4;   // v13.3.1: hard 4 listings per ET day (a stored cap above or below 4 is reset to 4)
    if (!Number.isFinite(Number(S.aucDayV.lists)) || Number(S.aucDayV.lists) < 0) S.aucDayV.lists = 0;
    return S.aucDayV;
  }
  function aucDaySave() { try { localStorage.setItem(AUCD_LS, JSON.stringify(S.aucDayV)); } catch (_) {} }

  // ── v13.3.1: hard cap of 4 auction listings per ET day (David, Dec 18: "capping that like hard down to four per day, not at a time") ──
  // Day key: aucDay() uses the ET calendar date (midnight–midnight ET). The points day (ledDay / ptDayStart) runs 7 PM–7 PM ET. Every listing
  // is a 6 h auction that must end 13:00–23:59 ET, so listings only start ~7 AM–6 PM ET and both keys always agree on "today" for listings.
  const AUC_HARD_DAY_LISTS = 4;   // never more than 4 listings per ET day
  function aucDayCap() { return AUC_HARD_DAY_LISTS; }
  function aucEtKeyOf(t) { try { const d = new Date(0); d.setTime(Number(t)); return d.toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); } catch (_) { return ''; } }
  function aucTs(v) { if (v == null) return NaN; if (typeof v === 'number') return v > 1e12 ? v : v > 1e9 ? v * 1000 : NaN; const t = Date.parse(v); if (isFinite(t)) return t; const n = Number(v); return n > 1e12 ? n : n > 1e9 ? n * 1000 : NaN; }
  // one successful auction creation (script or manual): counted once per auction id, persisted immediately
  function aucNoteCreated(j, t = Date.now()) {
    try {
      const d = aucDay(); if (!Array.isArray(d.ids)) d.ids = [];
      const nid = j && (j.id ?? (j.auction && j.auction.id) ?? (j.listing && j.listing.id));
      if (nid != null) { if (d.ids.includes(String(nid))) return; d.ids.push(String(nid)); d.ids = d.ids.slice(-20); }
      d.lists = (Number(d.lists) || 0) + 1; aucDaySave();
    } catch (_) {}
  }
  // listings today = max(saved counter for ET day k, script listing records dated today, non-cancelled auctions created today in S.aucMine.selling)
  function aucListedToday(now = Date.now()) {
    const k = aucEtKeyOf(now) || aucDay().k;
    const d = aucDay();
    let n = d.k === k ? Math.max(0, Math.floor(Number(d.lists) || 0)) : 0;
    try {
      const mem = aucSellMem(); let mc = 0;
      for (const key of Object.keys(mem)) { const r = mem[key]; if (!r || typeof r !== 'object' || !(r.at > 0) || aucEtKeyOf(r.at) !== k) continue; mc++; }
      n = Math.max(n, mc);
    } catch (_) {}
    try {
      const m = S.aucMine;
      if (m && !m.bad && Array.isArray(m.selling)) {
        let sc = 0;
        for (const a of m.selling) {
          if (!a) continue;
          const st = String(a.status || '').toLowerCase();
          if (st === 'cancelled' || st === 'canceled') continue;   // v13.5.0: cancelled listings don't consume a daily slot
          const c = aucTs(a.createdAt ?? a.startsAt ?? a.listedAt);
          let today = false;
          if (isFinite(c)) today = aucEtKeyOf(c) === k;
          else {
            const end = Date.parse(a.endsAt), hrs = Number(a.hours);
            // v13.5.0: only infer start from endsAt when duration is explicit or auction has <= 6.5h left (avoids miscounting yesterday's 24h listings as today)
            if (isFinite(end) && (hrs > 0 || (end - now <= 6.5 * 3600e3 && end - now >= -24 * 3600e3))) {
              today = aucEtKeyOf(end - (hrs > 0 ? hrs : 6) * 3600e3) === k;
            }
          }
          if (today) sc++;
        }
        n = Math.max(n, sc);
      }
    } catch (_) {}
    return n + (S.aucCreatePend || 0);   // v14.5.0 (C2/N7f): include unacknowledged create requests
  }
  function aucDayListFull() { try { return aucListedToday() >= AUC_HARD_DAY_LISTS; } catch (_) { return true; } }
  // HUD: how many of your auctions are live right now; null = your auctions have not been read yet this session (passive, no requests)
  function aucMyOpenCount() {
    const m = S.aucMine; if (!m || m.bad || !Array.isArray(m.selling)) return null;
    const sn = aucNow(); let n = 0;
    for (const a of m.selling) {
      if (!a || (a.status && a.status !== 'open')) continue;
      const end = Date.parse(a.endsAt); if (isFinite(end) && !(end > sn - 60e3)) continue;
      n++;
    }
    return n;
  }
  function aucLeftStr(ms) { if (!(ms > 0)) return 'ending'; const mi = Math.ceil(ms / 60e3); return mi >= 60 ? Math.floor(mi / 60) + 'h ' + String(mi % 60).padStart(2, '0') + 'm left' : mi + 'm left'; }
  // live open auctions with their current bid, from the passive S.aucMine.selling read
  function aucLiveRows() {
    const m = S.aucMine;
    if (!m || m.bad || !Array.isArray(m.selling)) return { loaded: false, rows: [] };
    const sn = aucNow(), rows = [];
    for (const a of m.selling) {
      if (!a || (a.status && a.status !== 'open')) continue;
      const end = Date.parse(a.endsAt); if (isFinite(end) && !(end > sn - 60e3)) continue;
      const c = a.card || {};
      const name = c.name || a.name || 'Card';
      const parts = String(a.item || '').split('|');
      const tags = [];
      const rar = c.rarity || a.rarity; if (rar) tags.push(String(rar)[0].toUpperCase() + String(rar).slice(1));
      if (parts[0] === 'vintage') tags.push('Vintage'); if (parts[0] === 'signed' || c.signature) tags.push('Signed');
      const combo = parts.length >= 4 ? parts[parts.length - 2] : '';
      for (const md of String(combo).split('+')) if (['foil', 'full-art', 'icon', 'gold', 'golden'].includes(md)) tags.push(md === 'foil' ? 'Holo' : md === 'full-art' ? 'Full art' : md[0].toUpperCase() + md.slice(1));
      const top = a.top != null ? Number(a.top) : null, nb = Number(a.bids) || 0, start = Number(a.start) || 0;
      const bid = top != null && isFinite(top) && (nb > 0 || top > 0) ? top.toLocaleString() + 'o bid' + (nb > 1 ? ' (' + nb + ' bids)' : '') : 'no bids (start ' + start.toLocaleString() + 'o)';
      rows.push({ name, tag: tags.join(' '), bid, left: isFinite(end) ? aucLeftStr(end - sn) : '', end: isFinite(end) ? end : Infinity });
    }
    rows.sort((x, y) => x.end - y.end);
    return { loaded: true, rows };
  }
  function aucLiveHtml() {
    const L = aucLiveRows();
    const mut = '<div class="auc-line" style="color:var(--mut)">';
    if (!L.loaded) return mut + 'Live auctions: visit the Auctions / Orders tab once to sync live listings</div>';
    if (!L.rows.length) return mut + 'No live auctions right now</div>';
    return '<div class="auc-line" style="margin-top:4px"><b>Live auctions (' + L.rows.length + ')</b></div>' + L.rows.map((r) => '<div class="spec-row"><span class="spec-id" style="min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(r.name) + (r.tag ? ' <span style="color:var(--mut);font-weight:400">(' + esc(r.tag) + ')</span>' : '') + '</span><span class="spec-ppo">' + esc(r.bid) + '</span><span class="spec-meta" style="margin-left:0">' + esc(r.left) + '</span></div>').join('');
  }
  function aucSellMem() { if (!S.aucSellM) { let v = null; try { v = JSON.parse(localStorage.getItem(AUCS_LS) || 'null'); } catch (_) {} S.aucSellM = v && typeof v === 'object' ? v : {}; } return S.aucSellM; }
  function aucSellMemSave() { try { localStorage.setItem(AUCS_LS, JSON.stringify(S.aucSellM || {})); } catch (_) {} }
  function aucLiveInit() {
    if (S.aucLive === undefined) { let v = null; try { v = JSON.parse(localStorage.getItem(AUC_LS) || 'null'); } catch (_) {} S.aucLive = v && v.id && v.e && v.endsAt > 0 && Date.now() - (v.startedAt || 0) < 3 * 3600e3 ? v : null; }
    return S.aucLive;
  }
  function aucLiveSave() { try { if (S.aucLive) localStorage.setItem(AUC_LS, JSON.stringify(S.aucLive)); else localStorage.removeItem(AUC_LS); } catch (_) {} }
  function aucServerNow(j) { const t = Date.parse(j && j.now); if (isFinite(t)) S.aucOff = t - Date.now(); }
  function aucEntry(it, at = Date.now()) {
    if (!it || typeof it !== 'object' || !it.id || !it.card || typeof it.card !== 'object') return null;
    const endsAt = Date.parse(it.endsAt); if (!isFinite(endsAt)) return null;
    const start = Number(it.start), top = it.top == null ? null : Number(it.top);
    return { id: String(it.id), item: String(it.item || ''), kind: it.kind, card: it.card, key: String(it.card.key), name: it.card.name, rarity: it.card.rarity,
      start, top, buyNow: it.buyNow == null ? null : Number(it.buyNow), bids: Number(it.bids) || 0, endsAt, mine: !!it.mine, status: it.status || 'open',
      min: it.min != null ? Number(it.min) : (top == null ? start : Math.ceil(top * 1.05)), extended: Number(it.extended) || 0, myBid: it.myBid && typeof it.myBid === 'object' ? it.myBid : null,
      sold: it.sold == null ? null : Number(it.sold), at };
  }
  function onAucList(j) {
    if (!j || !Array.isArray(j.items)) return;
    aucServerNow(j);
    const at = Date.now(), m = S.auc || (S.auc = { list: new Map(), at: 0, order: [], seq: 0 });
    m.order = [];
    for (const it of j.items) { const e = aucEntry(it, at); if (!e) continue; m.list.set(e.id, e); m.order.push(e.id); try { aucDemNoteAuc(e, at); } catch (_) {} }   // v12.5.3: passive bid-demand memory
    try { aucDemSave(); } catch (_) {}
    for (const [id, e] of m.list) if (at - e.at > 30 * 60e3) m.list.delete(id);
    m.at = at; m.seq++;
    try { ovfDepthScanAuction(); } catch (_) {}   // v13.3.2 passive depth (no extra calls)
  }
  function onAucDetail(j) {
    if (!j || typeof j !== 'object' || !j.id) return;
    aucServerNow(j);
    const e = aucEntry(j); if (!e) return;
    S.aucDet = { e, at: Date.now(), seq: ((S.aucDet && S.aucDet.seq) || 0) + 1 };
    if (S.auc && S.auc.list.has(e.id)) S.auc.list.set(e.id, { ...S.auc.list.get(e.id), ...e });
    try { aucDemNoteAuc(e); if (Array.isArray(j.sales)) aucDemNoteSales(e.item, j.sales.length); aucDemSave(); } catch (_) {}   // v12.5.3
  }
  // v13.0.2: match one of our "selling" entries to an unsettled listing record. The mine list does not always carry the copy uid,
  // so: (1) copy uid, (2) the auction id saved at listing / bound while it was open, (3) same exact item (or card name) + same start,
  // listed within the last 48 h (oldest such record first).
  function aucMineMatch(a, mem) {
    const open = Object.keys(mem).filter((k) => mem[k] && typeof mem[k] === 'object' && !mem[k].done);
    const uid = a && (a.uid || a.copyUid || (a.card && a.card.uid));
    if (uid && mem[uid] && !mem[uid].done) return String(uid);
    const aid = a && a.id != null ? String(a.id) : null;
    if (aid) { const k = open.find((k) => mem[k].aucId != null && String(mem[k].aucId) === aid); if (k) return k; }
    if (!a) return null;
    const now = Date.now(), item = a.item != null ? String(a.item) : '';
    const name = a.card && a.card.name;
    const cands = open.filter((k) => {
      const rec = mem[k];
      if (aid && rec.aucId != null && String(rec.aucId) !== aid) return false;   // bound to a different auction
      if (!(Number(a.start) === Number(rec.S))) return false;
      if (!(rec.at > 0) || now - rec.at > 48 * 3600e3 || rec.at - now > 3600e3) return false;
      const byItem = !!(rec.item && item && aucKeySame(rec.item, item));
      const byName = !!(rec.name && name && name === rec.name);
      return byItem || byName;
    }).sort((x, y) => (mem[x].at || 0) - (mem[y].at || 0));
    return cands.length ? cands[0] : null;
  }
  function onAucMine(j) {
    if (!j || typeof j !== 'object' || !Array.isArray(j.selling) || !Array.isArray(j.bids)) { S.aucMine = { at: Date.now(), bad: true }; return; }
    aucServerNow(j);
    S.aucMine = { at: Date.now(), selling: j.selling, bids: j.bids, inBids: Number(j.inBids) || 0 };
    const mem = aucSellMem(), L = aucLadder(); let ch = false, lch = false;
    if (!Array.isArray(L.settledIds)) L.settledIds = [];
    const used = new Set();
    for (const a of j.selling) {   // note sales of our own listings once
      if (!a) continue;
      const aid = a.id != null ? String(a.id) : null;
      if (aid && L.settledIds.includes(aid)) continue;   // v13.0.2: this auction was already counted
      const key = aucMineMatch(a, mem);
      if (key == null || used.has(key)) continue;
      const rec = mem[key];
      const salePx = Number(a.sold ?? a.top ?? a.price ?? 0);
      const isSold = a.status === 'sold' || (!!a.status && a.status !== 'open' && salePx > 0);
      const isUnsold = !!a.status && a.status !== 'open' && !isSold;
      if (!isSold && !isUnsold) {   // still open: remember its auction id for later matching
        if (aid && rec.aucId !== aid) { rec.aucId = aid; ch = true; }
        used.add(key);
        continue;
      }
      used.add(key);
      if (aid) { L.settledIds.push(aid); L.settledIds = L.settledIds.slice(-60); lch = true; rec.aucId = aid; }
      const nm = (a.card && a.card.name) || rec.name || 'a card';
      if (isSold) {
        const px = salePx > 0 ? salePx : Number(rec.net) > 0 ? Number(rec.net) / 0.95 : 0;   // no price at all: fall back to the guaranteed net saved at listing
        const net = Math.floor(px * 0.95) - (rec.S ? aucListFee(rec.S) : 0);
        try { aucLadderOutcome({ sold: true, net, loss: rec.loss, start: rec.S, name: rec.name }); } catch (_) {}
        rec.done = 'sold'; ch = true;
        ledSold(Math.floor(px * 0.95), 'the sale of ' + nm + ' (after the 5% sale fee)'); liqRecord('auc', Math.floor(px * 0.95), 0, 1); S.lastColChangeAt = Date.now();
        aucNote('SOLD ' + nm + ' for ' + Math.round(px) + ' orbs (listed at ' + rec.S + ')'); stats.aucSold = (stats.aucSold || 0) + 1;
      } else {
        rec.unsold = (rec.unsold || 0) + 1; rec.done = 'unsold'; ch = true; ledUnsold(rec.loss);
        try { aucLadderOutcome({ sold: false, loss: rec.loss, start: rec.S, name: rec.name }); } catch (_) {}
      }
    }
    if (ch) aucSellMemSave();
    if (lch) aucLadderSave();
  }
  function onAucCopies(j) { if (j && Array.isArray(j.copies)) { S.aucCopies = { at: Date.now(), copies: j.copies, page: j.page, pages: j.pages, seq: ((S.aucCopies && S.aucCopies.seq) || 0) + 1 }; try { aucNoteSiteItems(j.copies); } catch (_) {} } }
  // ── v12.5.1: exact item keys ──
  // canonical form: kind, level key, (vintage) rarity, combo in IK_ORDER order, series (default 1). Only formatting differences are
  // normalised; vintage and plain stay different keys (a vintage copy is a different version with its own price).
  function aucKeyCanon(k) {
    if (typeof k !== 'string') return null;
    const p = k.split('|'), kind = p[0], combo = (x) => IK_ORDER.filter((m) => String(x || '').split('+').includes(m)).join('+'), ser = (x) => String(Number(x) > 0 ? Number(x) : 1);
    if (kind === 'signed' && p.length === 2) return k;
    if (kind === 'special' && p.length === 3) return 'special|' + p[1] + '|' + ser(p[2]);
    if (kind === 'plain' && (p.length === 3 || p.length === 4)) return 'plain|' + p[1] + '|' + combo(p[2]) + '|' + ser(p[3]);
    if (kind === 'vintage' && (p.length === 4 || p.length === 5)) return p.length === 5 ? 'vintage|' + p[1] + '|' + p[2] + '|' + combo(p[3]) + '|' + ser(p[4]) : 'vintage|' + p[1] + '|' + p[2] + '|' + combo(p[3]) + '|1';
    return k;
  }
  function aucEffKey(c) { const site = c && c.uid ? aucSiteItems().get(c.uid) : null, own = itemKeyOf(c); return site && own && !aucKeySame(site, own) ? site : own; }
  const aucKeySame = (a, b) => !!a && !!b && aucKeyCanon(a) === aucKeyCanon(b);
  // the site's own item key per copy, from the "List a card" picker answer (/api/market/auctions/copies, read when the picker opens):
  // the server knows a copy is vintage even when the collection read does not show it
  function aucSiteItems() { return S.aucSiteItem || (S.aucSiteItem = new Map()); }
  function aucNoteSiteItems(copies) { const M = aucSiteItems(); for (const y of copies || []) if (y && y.uid && typeof y.item === 'string' && y.item) M.set(y.uid, y.item); if (M.size > 20000) M.clear(); }
  // v13.0.1: ET calendar day key, recomputed at most once per second (aucSellPool asks once per owned copy)
  let aucEtDayMemo = { at: -Infinity, k: '' };
  function aucEtDayKey() {
    const t = Date.now();
    if (!aucEtDayMemo.k || t - aucEtDayMemo.at >= 1000 || t < aucEtDayMemo.at) aucEtDayMemo = { at: t, k: new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }) };
    return aucEtDayMemo.k;
  }
  // copies the listing refused today (version mismatch that did not re-qualify): skipped until the next ET day
  function aucSkipToday() { const k = aucEtDayKey();   // v13.0.1: cached ET day key (was one Intl date format per owned card -> ~4.6 s per paint with 66k cards)
     if (!S.aucSkipD || S.aucSkipD.k !== k) S.aucSkipD = { k, uids: new Set() }; return S.aucSkipD.uids; }
  // points a vintage copy keeps by a manual trade-in (low estimate), from the exact vintage quote
  function vinKeepForQuote(c, q, now = Date.now()) { const orbs = q && q.quick > 0 ? q.quick : sellPrice(c); return orbs > 0 ? VIN_MULT0 * TRADE_CAP_GUESS * orbs * vinShare() : 0; }

  function onAucPost(kind, res, j, id) {
    S.aucLast = { kind, id, ok: !!(res && res.ok) && !(j && j.error), status: res && res.status, j: j || null };
    if (j && j.wallet && typeof j.wallet.balance === 'number') S.wallet = j.wallet;
    if (j && j.auction && typeof j.auction === 'object') onAucDetail({ now: j.now, ...j.auction });
    S.aucSeq = (S.aucSeq || 0) + 1;
  }
  function onAucResponse(path, method, res, j) {
    const o = j && typeof j === 'object' ? j : null;
    if (method === 'GET') {
      if (!res.ok || !o) return;
      if (path === '/api/market/auctions') onAucList(o);
      else if (path === '/api/market/auctions/mine') onAucMine(o);
      else if (path === '/api/market/auctions/copies') onAucCopies(o);
      else if (/^\/api\/market\/auctions\/[^/]+$/.test(path)) onAucDetail(o);
      return;
    }
    if (method !== 'POST') return;
    const m = /^\/api\/market\/auctions(?:\/([^/]+)\/(bid|buy))?$/.exec(path); if (!m) return;
    onAucPost(m[2] || 'create', res, o, m[1] ? decodeURIComponent(m[1]) : null);
    if (!m[2] && res && res.ok && !(o && o.error)) { aucNoteCreated(o); if (S.aucListArm) S.aucListCounted = true; }   // v13.3.1: count + persist every successful auction creation (script or manual) as soon as the reply arrives
    if (res.ok && m[2] !== 'bid') { S.lastColChangeAt = Date.now(); markCollectionStale(m[2] === 'buy' ? 'auction buy' : 'auction listing'); }
  }
  // v14.3.0: parse eligible vintage auction item (vintage|<key>|<rarity>|<combo>|<series>); Zorin / special / signed / misprint hard-rejected
  function mktParseVintage(item, card) {
    const parts = String(item || '').split('|');
    if ((parts.length !== 4 && parts.length !== 5) || parts[0] !== 'vintage' || !parts[1] || !parts[2]) return null;
    const key = parts[1], rar = parts[2], comboStr = parts[3] || '', ser = parts[4] || '1';
    if (ser !== '1') return null;
    if (String(key) === AUC_NEVER_KEY || (card && (String(card.key) === AUC_NEVER_KEY || String(card.uid) === AUC_NEVER_UID))) return null;
    if (!(rar in BASE)) return null;
    const mods = comboStr ? comboStr.split('+').filter(Boolean) : [];
    if (mods.some((m) => !MKT_MODS.includes(m))) return null;
    if (new Set(mods).size !== mods.length) return null;
    if (!card || String(card.key) !== key || card.rarity !== rar) return null;
    if (card.signature || card.misprint || card.artistCopy || card.valueless) return null;
    const cm = [...(card.modifiers || [])].sort().join('+');
    if (cm !== [...mods].sort().join('+')) return null;
    return { mods: MKT_MODS.filter((m) => mods.includes(m)), vintage: true };
  }
  // the identifiable plain or eligible vintage print of an auction (never signed / special / Zorin); null otherwise
  function aucPlain(e) {
    if (!e || e.mine) return null;
    if (String(e.key) === AUC_NEVER_KEY || (e.card && (String(e.card.key) === AUC_NEVER_KEY || String(e.card.uid) === AUC_NEVER_UID))) return null;
    if (e.kind === 'plain') {
      const pr = mktParseItem(e.item, e.card); if (!pr) return null;
      if (pr.mods.includes('golden') && cfg.aucSnipeAll === false) return null;
      return { key: e.key, rarity: e.rarity, mods: pr.mods, name: e.name, item: e.item, vintage: false };
    }
    if (e.kind === 'vintage' && cfg.aucSnipeVintage !== false && cfg.aucSnipeAll !== false) {
      const pr = mktParseVintage(e.item, e.card); if (!pr) return null;
      return { key: e.key, rarity: e.rarity, mods: pr.mods, name: e.name, item: e.item, vintage: true };
    }
    return null;
  }
  // v12.3: bid gate = the Exchange gate (best attainable pts/orb now; was max(0.75, 1.7 x best pack), which skipped most auctions that beat the Exchange)
  const aucNeedPpo = (best) => mktNeedPpo(best);
  // bid ceiling C = min(marginal pts / gate, 4,850, wallet − pack reserve). The wallet already excludes orbs escrowed in buy orders, so held orders are not
  // subtracted again (v12.3: the second subtraction starved bids whenever an order was open)
  // v14.6.0: event-driven collection freshness (matches mktFreshCollection; 60m ceiling + lastColChangeAt) so auctions do not stall between 55m UI syncs
  const COL_EVENT_MAX_AGE = 60 * 60e3;
  function colFreshEvent(now = Date.now(), maxAge = COL_EVENT_MAX_AGE) {
    return !!(S.colKnown && S.colAt > 0 && !S.colSuspect && !S.colPartial && S.colAt >= (S.lastColChangeAt || 0) && now - S.colAt < maxAge);
  }
  function aucCeil(e, now = Date.now()) {
    const no = (why) => ({ ok: false, why, C: 0 });
    const p = aucPlain(e); if (!p) return no('not a plain card');
    const best = mktBestPts(); if (!(best > 0)) return no('best pack rate unknown');
    if (!S.colKnown || !S.own || !(S.colAt > 0) || !colFreshEvent(now)) return no('collection data stale');
    if (S.colSuspect) return no('last collection read looked partial');
    if (S.colPartial) return no('collection read is partial (holdings versions still loading)');
    const marg = mktValue(p); if (marg == null || !(marg > 0)) return no('marginal points unknown');
    const b = balance(); if (b == null) return no('balance unknown');
    const mine = e.myBid && e.myBid.status === 'top' ? Number(e.myBid.held) || 0 : 0;
    const minBid = Math.max(1, e.min || 1);
    const ppo = marg / minBid;
    const heldR = aucSnipeReserve(ppo); if (heldR == null) return no(ORD_RESERVE_UNKNOWN);   // v14.4.0: >= 1.55 uses single-largest-order reserve, else strict
    const held = heldR;
    if (cfg.aucSnipeAll !== false) {
      const se = aucSnipeEval(e, minBid, now);
      if (!se.ok) return no(se.why);
    } else if (buyWaitForCap(now)) {
      return no(BUY_WAIT_WHY);   // v12.6.7
    }
    const floorPpo = cfg.aucSnipeAll !== false ? Math.max(BUY_FLOOR_PPO, dynNormalFloor(now)) : Math.max(BUY_FLOOR_PPO, aucNeedPpo(best));   // v14.1.0
    let ceilMax = AUC_CEIL_MAX;
    if (cfg.aucSnipeAll !== false) {   // v13.3.5: non-regen auction payouts may lift the single-bid ceiling above 4,850 (bounded by non-regen balance, max 12,000)
      const reg = regenBal(b); const nonReg = Math.max(0, b - (reg == null ? b : reg));
      ceilMax = Math.max(AUC_CEIL_MAX, Math.min(AUC_CEIL_NONREG_MAX, nonReg));
    }
    const C = Math.floor(Math.min(marg / floorPpo, ceilMax, b - held + mine - aucSnipeKeep() - aucOrderKeep(ppo)));
    return { ok: C > 0, why: C > 0 ? 'ok' : 'no orbs free to bid', C, marg, best };
  }
  // v12.3 (David 12:30 AM): open auction pages to buy only with overflow orbs above the current buy order's needs.
  // Needs = the next planned order not open yet (its fill-line price + reserve); with every planned order already open, just the reserve.
  // The wallet shown already excludes escrow of open orders. Unknown order list: only the reserve is required.
  function aucOverflowNeed() {
    const keep = ordKeep();
    if (cfg.orders === false) return keep;
    if (!aucMineRef()) return Infinity;   // never read since the reload -> don't shop auctions yet (retried in 2-5 min)
    const k = aucOrderKeep(0); return k > 0 ? k : keep;   // v12.5: last good Orders read; keeps the best planned order's fill-line price
  }
  function aucHasOverflow() { const b = balance(); if (b == null) return false; return b - aucOverflowNeed() >= AUC_OVERFLOW_MIN; }
  const AUC_OVERFLOW_MIN = 50;   // at least a small plain snipe's worth of overflow
  function aucSnipeKeep() { return (packInfo(S.ptsChoice?.id) || {}).price || 75; }
  // v12.3 allocation (David 12:28 AM): save for buy orders first (0.98 pts/orb live); while an order waits, only the overflow above the next
  // planned order's cost snipes. Orbs kept = the cheapest planned order that beats this snipe's pts/orb and is not open yet (+ its reserve).
  // v12.5: the Orders list the auction buyer may use: the current read, else the last good one (stale / being re-read / errored), else null
  function aucMineRef() {
    const m = S.mine; if (m && !m.bad && Array.isArray(m.open)) return m;
    const g = S.mineGood; return g && !g.bad && Array.isArray(g.open) ? g : null;
  }
  function aucOrderKeep(ppo) {
    if (cfg.orders === false) return 0;
    try {
      const m = aucMineRef(); if (!m) return 0;
      const best = mktBestPts(); if (!(best > 0)) return 0;
      const need = ordNeedPpo(best);
      const isOpen = (sp) => ordOpenIn(sp, m);
      let keep = 0;
      if (cfg.aucSnipeAll !== false) {
        // v13.3.5: expanded sniper - no orbs held back for hypothetical unopened non-Legendary-Icon orders; only an eligible, unopened,
        // not cooling / stalled leg-icon order whose fill line beats this snipe's pts/orb. Real open orders stay protected by ordReserveStrict().
        const li = ORD_SPECS.find((q) => q.id === 'leg-icon'); if (!li) return 0;
        const lr = legIconReserve(); if (!(lr > 0)) return 0;
        const lp = ordScore(li) / lr;
        return lp > ppo ? lr + ordKeep() : 0;
      }
      // v12.5: judged at each spec's real fill line and the points gate, independent of how fresh the Orders read is (v12.4 dropped every planned
      // order as "stale/unknown" while the list was being re-read, so snipes kept nothing back for orders)
      for (const sp of ORD_SPECS) {
        if (ORD_RETIRED_IDS.includes(sp.id)) continue;   // v14.0.8
        const fp = ordFillPrice(sp), g = ordGatePrice(sp), sc = ordScore(sp);
        if (!(fp > 0) || g == null || fp > g || !(sc > 0)) continue;
        const p = sc / fp; if (!(p >= need) || !(p > ppo)) continue;
        if (isOpen(sp) || ordCool(sp)) continue;
        if (!keep || p > keep.p) keep = { p, n: fp + ordKeep() };   // v12.5: the best pts/orb order first (was the cheapest)
      }
      return keep ? keep.n : 0;
    } catch (_) { return 0; }
  }
  function aucDayOk(amount) { const d = aucDay(); return d.bids < AUC_DAY_BIDS && d.wins < AUC_DAY_WINS && d.orbs + amount <= AUC_DAY_ORBS; }
  // auctions in the list that end within 12 min and whose next minimum bid is at or under the ceiling, best pts/orb first
  function aucCandidates(now = Date.now(), view = null) {
    const m = S.auc; if (!m) return [];
    const sn = aucNow(), out = [];
    for (const e of m.list.values()) {
      if (now - e.at > 3 * 60e3 || e.status !== 'open' || (view && e.rarity !== view)) continue;
      const left = e.endsAt - sn; if (!(left > AUC_BID_MIN_LEFT && left <= aucSnipeCloseMs())) continue;   // v14.0.6: only when about to close
      if (e.buyNow != null && e.min >= e.buyNow) continue;
      const v = aucCeil(e, now); if (!v.ok || !(e.min <= v.C) || !aucDayOk(e.min)) continue;
      out.push({ e, v, ppo: v.marg / e.min });
    }
    return out.sort((a, b) => b.ppo - a.ppo);
  }
  // an auction with a Buy now price, as an Exchange-style listing for mktEval / the save-for-target buyer
  function aucBnEntry(e) {
    const p = aucPlain(e); if (!p || e.status !== 'open' || e.buyNow == null || !(e.buyNow > 0) || e.buyNow > AUC_BN_MAX) return null;
    return { item: p.item, key: p.key, name: p.name, rarity: p.rarity, mods: p.mods, from: e.buyNow, at: e.at, src: 'auction', aid: e.id, endsAt: e.endsAt };
  }
  // orbs our open listings may pay out soon (they would land on top of the balance): the cap guard keeps room for them
  function aucPending() {
    const m = S.aucMine; if (!m || m.bad || !Array.isArray(m.selling)) return 0;
    let t = 0; const sn = aucNow();
    for (const a of m.selling) {
      if (!a || (a.status && a.status !== 'open')) continue;
      const end = Date.parse(a.endsAt); if (!(end > sn - 60e3)) continue;
      const p = Number(a.top != null ? a.top : (a.price != null ? a.price : a.start)) || 0;
      if (a.top != null || end - sn < 3600e3) t += Math.floor(p * (1 - AUC_SALE_FEE));
    }
    return t;
  }
  // ── v12.5.3 demand memory (David: "auction listings targets cards that regularly sell when listed by others" / "check listings with numerous bids") ──
  // Passive only: sales counts come from the bulk price reads and exact quotes the seller already makes; bid counts come from the Auctions list / detail
  // answers the page already loads. No new requests. Kept in localStorage.
  const AUC_DEM_LS = 'gdao:aucdemand:v1', AUC_DEM_TTL = 7 * 24 * 3600e3;
  function aucDem() {
    if (!S.aucDem) { let v = null; try { v = JSON.parse(localStorage.getItem(AUC_DEM_LS) || 'null'); } catch (_) {} S.aucDem = v && typeof v === 'object' ? v : {}; }
    return S.aucDem;
  }
  function aucDemSave() { try { const m = aucDem(), now = Date.now(); for (const k of Object.keys(m)) if (!(m[k] && now - (m[k].at || 0) < AUC_DEM_TTL)) delete m[k]; localStorage.setItem(AUC_DEM_LS, JSON.stringify(m)); } catch (_) {} }
  function aucDemNoteSales(item, sales, now = Date.now()) {
    if (!item || typeof sales !== 'number' || !isFinite(sales)) return;
    const m = aucDem(), e = m[item] || (m[item] = { at: now }); e.sales = Math.max(0, sales); e.salesAt = now; e.at = now;
  }
  // one live auction seen: remember its highest bid count (per auction id, so re-reads don't double count)
  function aucDemNoteAuc(e, now = Date.now()) {
    if (!e || !e.item || !e.id || e.mine) return;
    const m = aucDem(), d = m[e.item] || (m[e.item] = { at: now }); d.bids = d.bids || {};
    const b = Number(e.bids) || 0, prev = d.bids[e.id];
    d.bids[e.id] = [Math.max(b, prev ? prev[0] : 0), now]; d.at = now;
    const ids = Object.keys(d.bids); if (ids.length > 40) ids.sort((a, b2) => d.bids[a][1] - d.bids[b2][1]).slice(0, ids.length - 40).forEach((k) => delete d.bids[k]);
  }
  // demand of an exact version: {sales, multi, maxBids, known}. sales = site sales count (null if never read); multi = distinct other-seller
  // listings of this version seen with >= 2 bids in the last 7 days.
  function aucDemand(item, now = Date.now()) {
    const d = aucDem()[item] || {};
    let sales = (d.salesAt && now - d.salesAt < AUC_DEM_TTL) ? d.sales : null;
    try { const p = aucPx().get(item); if (p && now - p.at < AUC_PX_TTL && typeof p.sales === 'number') sales = p.sales; } catch (_) {}
    try { const q = aucQuoteMem()[item]; if (q && now - q.at < AUC_QUOTE_TTL && typeof q.sales === 'number') sales = q.sales; } catch (_) {}
    let multi = 0, maxBids = 0;
    for (const v of Object.values(d.bids || {})) { if (now - v[1] < AUC_DEM_TTL) { if (v[0] >= 2) multi++; if (v[0] > maxBids) maxBids = v[0]; } }
    return { sales, multi, maxBids, known: sales != null || Object.keys(d.bids || {}).length > 0 };
  }
  // 2 = proven demand (3+ sales, or 2+ listings that drew multiple bids, or one listing with 5+ bids); 1 = some demand; 0 = no observed demand
  function aucDemTier(item, now = Date.now()) {
    const d = aucDemand(item, now), s = d.sales || 0;
    if (s >= 3 || d.multi >= 2 || d.maxBids >= 5) return 2;
    if (s >= 1 || d.multi >= 1 || d.maxBids >= 2) return 1;
    return 0;
  }
  // v13.0.0: efficiency-weighted demand score. Unproven Tier 0 stays behind proven Tier 1-2 whenever any proven card exists;
  // among proven cards (Tier 1 & Tier 2), rank by expected net points gain weighted by orbs-per-point-lost (opp) and a modest
  // Tier-2 proof bonus (1.15x) so high-ratio Malevolence-style flips aren't blocked by tiny Tier-2 flips, while tiny commons stay behind.
  function aucEffScore(x) {
    const eg = Math.max(0, Number(x && x.eg) || 0);
    const tierMult = (x && x.dem >= 2) ? 1.15 : 1.0;
    const oppBoost = Math.pow(Math.max(1, Math.min(Number(x && x.opp) || 1, 12)), 0.35);
    return eg * tierMult * oppBoost;
  }
  // v13.0.2: current ladder band [lo, hi]; a candidate is in-band when its expected sale (or market value) reaches the band's lower edge
  function aucBandNow() { const L = aucLadder(); return AUC_LADDER[Math.max(0, Math.min(AUC_LADDER.length - 1, Number(L.rung) || 0))]; }
  function aucInBand(x, band = aucBandNow()) {
    const lo = band[0], exp = Number(x && x.exp), v = Number(x && (x.val != null ? x.val : x.est));
    return (Number.isFinite(exp) && exp >= lo) || (Number.isFinite(v) && v >= lo);
  }
  const aucNetOrbs = (x) => (Number.isFinite(Number(x && x.exp)) ? Number(x.exp) : 0) + Math.max(0, Number.isFinite(Number(x && x.eg)) ? Number(x.eg) : 0);
  function aucRankDemand(list, now = Date.now()) {
    const band = aucBandNow();
    const L = (list || []).map((x) => { const dem = aucDemTier(x.item, now); const y = { ...x, dem }; y.effScore = aucEffScore(y); y.inBand = aucInBand(y, band); return y; });
    const any = L.some((x) => x.dem > 0);
    let K = L.filter((x) => !any || x.dem > 0);
    // v13.0.2: in-band candidates first; below-band ones (which still cleared the 500-orb / +150-pt floor in aucDecide) only when none is in band
    if (K.some((x) => x.inBand)) K = K.filter((x) => x.inBand);
    // within the band: demand tier, then the most expected net orbs + net points; orbs/pt only breaks near-ties
    return K.sort((a, b) => b.dem - a.dem || aucNetOrbs(b) - aucNetOrbs(a) || b.opp - a.opp);
  }
  // ── seller: fees and the gain test ──
  const aucListFee = (s) => Math.max(10, Math.floor(s * 0.01));
  const aucNet = (s) => s - Math.floor(s * AUC_SALE_FEE) - aucListFee(s);
  const aucGainOk = (net, loss, r) => net * r - loss >= Math.max(AUC_SELL_EDGE * loss, AUC_SELL_MIN_GAIN);
  function aucMinStart(loss, r, c) {
    let s = Math.ceil((1.15 * loss / r + 10) / 0.94);
    const prev = c && c.uid && aucSellMem()[c.uid] ? Number(aucSellMem()[c.uid].S) || 0 : 0;
    s = Math.max(s, prev);                                 // never lower a minimum price
    if (c && !c.signature) s = Math.max(s, sellPrice(c) + 1);
    for (let i = 0; i < 20000 && !aucGainOk(aucNet(s), loss, r); i++) s++;
    return s;
  }
  const AUC_NEVER_KEY = '134541844';   // Zorin: vintage|134541844|legendary|foil+full-art+icon|1
  const AUC_NEVER_UID = '7e7d0014-8b67-4013-bde9-75add2ea0727';   // v14.1.0: explicit Zorin 1-of-1 uid guard
  function aucSellProtect(c, now = Date.now()) {
    if (!c || !c.uid) return 'no uid';
    if (c.artistCopy || c.valueless) return 'artist/valueless';
    if (c.misprint) return 'misprint';
    if (String(c.key) === AUC_NEVER_KEY || String(c.uid) === AUC_NEVER_UID) return 'Zorin (never auto-listed)';   // v12.3.2: explicit (David's rule), not only implied by the ladder ceiling
    if ((c.modifiers || []).some((m) => m === 'golden' || m === 'special')) return 'golden/special';
    if (!(c.rarity in BASE)) return 'unknown rarity';
    if (S.favs.has(String(c.key))) return 'favourite';
    if (c.notForTrade) return 'not for trade';
    if (c.untradeable) return 'untradeable';
    if (c.locked) return 'locked';
    if (c.heldUntil && Date.parse(c.heldUntil) > now) return 'on hold';
    const t = Date.parse(c.mintedAt || c.minted || c.createdAt || c.pulledAt || '');
    if (isFinite(t) && now - t < AUC_FRESH_COPY_MS) return 'pulled in the last 3 days';
    const mem = aucSellMem()[c.uid];
    if (mem && (mem.done === 'sold' || (mem.n || 0) >= 2)) return 'already listed twice';
    if (mem && !mem.done) return 'listed';
    return null;
  }
  // ───── v12.1: exact item key, the site's own est / quick-sell for THAT version, keep vs quick-sell vs auction, learning ladder (David, Dec 16 2026) ─────
  // Item key = the site's own builder (sets.js): signed|key · special|key|series · vintage|key|rarity|combo|series (misprint, or the copy's name/song/description/
  // difficulty/rarity differ from the level today) · plain|key|combo|series. Combo order foil+full-art+icon+golden. A Zorin pulled legendary is "vintage|…|legendary|
  // foil+full-art+icon|1" (est 405,000, quick 67,500) — the plain key of the same print reads est 18,000. Anything that cannot be decided exactly is refused.
  const IK_ORDER = ['foil', 'full-art', 'icon', 'golden'], IK_DE = ['name', 'song', 'description', 'difficulty', 'rarity', 'misprint'];
  const AUC_LADDER = [[1500, 3000], [3000, 5000], [5000, 8000], [8000, 12000]], AUC_LADDER_CEIL = 12000, AUC_LADDER_LS = 'gdao:aucladder:v1', AUC_QUOTE_LS = 'gdao:aucquote:v1';
  const AUC_PX_TTL = 12 * 3600e3, AUC_PX_BATCH = 30, AUC_PX_CALLS = 6;   // v12.1.1: bulk est reads (GET /api/market/prices?items=…, the site's own call)
  const AUC_EST_START = 0.8, AUC_QUOTE_TTL = 6 * 3600e3, AUC_QUOTES_PER_PASS = 4, AUC_LONG_FROM = 5000, AUC_GAP_MIN_H = 4, AUC_GAP_MAX_H = 10;
  function ikLevel(c) {
    const b = S.levelBases && S.levelBases[c.key];
    if (b && typeof b === 'object') return b;
    const q = S.lvlCache && S.lvlCache.get(String(c.key));
    return q && q.lv ? q.lv : null;
  }
  // exact item key of one copy, or null when it can't be decided (never guessed)
  function itemKeyOf(c, lv = c ? ikLevel(c) : null) {
    if (!c || c.key == null || c.artistCopy || c.untradeable || c.valueless) return null;
    const mods = Array.isArray(c.modifiers) ? c.modifiers : [];
    if (mods.some((m) => m !== 'special' && !IK_ORDER.includes(m))) return null;
    const ser = Number(c.series) > 0 ? Number(c.series) : 1, combo = IK_ORDER.filter((m) => mods.includes(m)).join('+');
    if (c.signature) return 'signed|' + c.key;
    if (mods.includes('special')) return 'special|' + c.key + '|' + ser;
    if (c.misprint) return 'vintage|' + c.key + '|' + c.rarity + '|' + combo + '|' + ser;
    if (!lv || typeof lv !== 'object' || !('rarity' in lv)) return null;
    if (!('name' in c) || !('rarity' in c) || !('difficulty' in c)) return null;   // snapshot fields missing: ambiguous
    const changed = IK_DE.some((k) => (c[k] ?? null) !== (lv[k] ?? null));   // exactly the site's test (creator is ignored there too)
    return changed ? 'vintage|' + c.key + '|' + c.rarity + '|' + combo + '|' + ser : 'plain|' + c.key + '|' + combo + '|' + ser;
  }
  function aucQuoteMem() { if (!S.aucQ) { let v = null; try { v = JSON.parse(localStorage.getItem(AUC_QUOTE_LS) || 'null'); } catch (_) {} S.aucQ = v && typeof v === 'object' ? v : {}; } return S.aucQ; }
  function aucQuoteSave() { try { const m = aucQuoteMem(), now = Date.now(); for (const k of Object.keys(m)) if (!(now - m[k].at < AUC_QUOTE_TTL)) delete m[k]; localStorage.setItem(AUC_QUOTE_LS, JSON.stringify(m)); } catch (_) {} }
  // GET /api/market/item?item=… (the same read the card page's Sell panel and the listing sheet make) → {est, quick, sold, sales, volume}
  function aucQuoteFrom(item, j) {
    if (!j || typeof j !== 'object' || j.item !== item) return null;
    const n = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
    let topBuy = 0; if (Array.isArray(j.buys)) for (const b of j.buys) { const bp = Number(b && b.price) || 0; if (bp > topBuy) topBuy = bp; }
    return { item, est: n(j.est), quick: n(j.quick), sold: n(j.sold), sales: n(j.sales) || 0, volume: n(j.volume) || 0, topBuy: topBuy || null, kind: j.kind, at: Date.now() };
  }
  async function aucQuote(item) {   // v14.5.0 (C1): passive cache only (populated via observe() when drawers open)
    const m = aucQuoteMem(), q = m[item];
    return (q && Date.now() - q.at < AUC_QUOTE_TTL) ? q : null;
  }
  async function ikLevelFetch(keys) {   // v14.5.0 (C1): passive cache only; no direct /api/cards GET
    S.lvlCache = S.lvlCache || new Map();
  }
  // ladder: rung 0 = starts 1.5–3k … rung 3 = 8–12k. Up after 2 sold listings in a row that were a real points gain at the realised rate; down after an unsold one.
  function aucLadder() { if (!S.aucL) { let v = null; try { v = JSON.parse(localStorage.getItem(AUC_LADDER_LS) || 'null'); } catch (_) {} S.aucL = v && typeof v === 'object' && Number.isInteger(v.rung) ? v : { rung: 0, wins: 0, hist: [], nextAt: 0 }; } return S.aucL; }
  function aucLadderSave() { try { const L = aucLadder(); L.hist = (L.hist || []).slice(-30); localStorage.setItem(AUC_LADDER_LS, JSON.stringify(L)); } catch (_) {} }
  function aucLadderOutcome(o) {   // o = {sold:bool, net, loss, start, name}
    const L = aucLadder(), r = realRate() || mktBestPts() || 0, gain = o.sold ? o.net * r - o.loss : 0;
    L.hist.push({ t: Date.now(), sold: !!o.sold, net: o.net || 0, loss: Math.round(o.loss || 0), start: o.start, rung: L.rung, gain: Math.round(gain), name: o.name });
    if (o.sold && gain > 0) { L.wins = (L.wins || 0) + 1; if (L.wins >= 2 && L.rung < AUC_LADDER.length - 1) { L.rung++; L.wins = 0; aucNote('ladder up → starts up to ' + AUC_LADDER[L.rung][1].toLocaleString()); } }
    else { L.wins = 0; if (L.rung > 0) { L.rung--; aucNote('ladder down → starts up to ' + AUC_LADDER[L.rung][1].toLocaleString() + (o.sold ? ' (sold below a real gain)' : ' (unsold)')); } }
    aucLadderSave();
  }
  // realised pts/orb of the orbs a sale brings back = the rate the script actually gets where they go (Exchange / orders, 3 days), never above 1.0; null when too few buys
  function realRate() {
    try {
      const L = ledLoad(); let pts = 0, orbs = 0, recentOrbs = 0;
      const cut7d = Date.now() - 7 * 86400e3, cut24h = Date.now() - 86400e3;
      for (const [dk, d] of Object.entries(L.days || {})) {
        const ts = Date.parse(dk) || 0;
        if (ts > 0 && ts < cut7d) continue;
        for (const k of ['exchange', 'orders', 'aucbuy', 'aucwin']) {
          const s = d.src && d.src[k];
          if (s && s.orbs > 0) { pts += s.pts; orbs += s.orbs; if (!(ts > 0) || ts >= cut24h) recentOrbs += s.orbs; }
        }
      }
      if (orbs >= 2500 && pts > 0) return Math.min(1.6, pts / orbs);
      if (recentOrbs > 0) return 1.00;   // v14.5.0 (N7b): 7-day window + 1.00 floor when recent fills occurred
      return null;
    } catch (_) { return null; }
  }
  // the conservative rate used for every "guaranteed" test: the calibrated best pack (what spare orbs are always worth)
  // v12.5.3 (David, Dec 17: "the auction is learning right? So it shouldn't only list sales that gain the floor with is like .4 pts/orb"):
  // while unowned legendary Icon levels remain (after pending leg-icon orders) AND recent leg-icon fills are proven fast (last 2 within 30 min, latest
  // within 6 h), auction proceeds are worth 0.85 x the leg-icon pts/orb at its fill line (the same conservative order-backed value v12.5 uses for sells).
  // As soon as no unowned leg-icon is left, fills stall, or orders are off, this is exactly mktBestPts() (the pack rate) again.
  function aucOrderRate(now = Date.now()) {
    try {
      if (cfg.orders === false) return null;
      const sp = ORD_SPECS.find((q) => q.id === 'leg-icon'); if (!sp) return null;
      const left = ordLegIconLeft(); if (left == null) return null;
      const m = aucMineRef(); if (!m) return null;
      const pend = (m.open || []).filter((o) => o && o.side === 'buy' && ordSpecOf(o) && ordSpecOf(o).rarity === sp.rarity && (ordSpecOf(o).combo || '') === sp.combo).reduce((a, o) => a + Math.max(0, (Number(o.qty) || 0) - (Number(o.filled) || 0)), 0);
      if (!(left - pend > 0)) return null;
      if (!ordFillsFast(sp, now)) return null;
      const fp = ordFillPrice(sp, now), sc = ordScore(sp), best = mktBestPts();
      if (!(fp > 0) || !(sc > 0) || !(best > 0)) return null;
      const ppo = sc / fp; if (!(ppo >= ordNeedPpo(best))) return null;
      const r = ORB_VAL_K * ppo;
      return r > best ? { r, ppo, fp } : null;
    } catch (_) { return null; }
  }
  const aucSafeRate = () => { const o = aucOrderRate(); const base = o ? o.r : (mktBestPts() || 0); return paidPacksOff() ? Math.max(base, Math.min(realRate() || 1.20, 1.35)) : base; };   // v14.5.0 (N7a): realistic market-ladder rate when paid packs OFF
  // keep vs quick-sell vs auction for one copy. q = {est, quick}. Returns {mode:'keep'|'quick'|'auction', start, net, gainQ, gainA, why}
  // v12.2 starting bid (David, Dec 16: "people still need to bid on it - look at what others start at and make sure it doesn't lose value").
  // Real data (1,864 finished auctions Dec 14-17, start / item value -> sold %, final / value): <0.3 99% 1.10 · 0.3-0.5 94% 1.05 · 0.5-0.7 88% 0.97 ·
  // 0.7-0.9 70% 0.94 · 0.9-1.1 52% 1.09 · 1.1-1.5 45% · >1.5 23%. Other sellers start at a median 1.0 x value (p25 0.8-0.9), but low starts sell far
  // more often at about the same final price, so expected orbs peak low: start = 0.45 x value (rounded like a person), never under the guaranteed floor
  // (net x safe rate >= loss + max(15% of loss, 150)) or quick-sell + 1. Bidding finds the price.
  const AUC_PEER_K = 0.45, AUC_PSELL = [[0.3, 0.99], [0.5, 0.94], [0.7, 0.88], [0.9, 0.70], [1.1, 0.52], [1.5, 0.45], [Infinity, 0.23]];
  const aucPSell = (ratio) => { for (const [b, p] of AUC_PSELL) if (ratio < b) return p; return 0.23; };
  const aucHRound = (x) => (x >= 1000 ? Math.ceil(x / 50) * 50 : Math.ceil(x / 10) * 10);
  // expected net orbs of a listing at start s on a card worth v: P(sell | s/v) x net(max(s, 0.97 v)) - listing fee
  function aucExpNet(s, v) { if (!(s > 0) || !(v > 0)) return 0; const f = Math.max(s, 0.97 * v); return aucPSell(s / v) * (f - Math.floor(f * AUC_SALE_FEE)) - aucListFee(s); }
  // keep vs quick-sell vs auction for one copy. q = {est, quick}. Returns {mode, start, net, gainQ, gainA, exp, opp, why}
  function aucDecide(loss, q, r = aucSafeRate(), ceil = AUC_LADDER_CEIL) {
    const out = { mode: 'keep', start: 0, net: 0, gainQ: -Infinity, gainA: -Infinity, exp: 0, opp: 0, why: '' };
    if (!(r > 0) || !(loss >= 0) || !q) { out.why = 'unknown rate / loss / quote'; return out; }
    const need = Math.max(AUC_SELL_EDGE * loss, AUC_SELL_MIN_GAIN);   // v13.0.2: auction listings
    const needQ = Math.max(AUC_SELL_EDGE * loss, AUC_QUICK_MIN_GAIN);   // quick-sell keeps the v12 minimum
    const edge = (g) => g >= need;
    if (q.quick > 0) out.gainQ = q.quick * r - loss;   // quick sell: paid now, no fee
    let s = Math.max(1, Math.ceil(((loss + need) / r + 10) / 0.94) - 5); for (let i = 0; i < 20000 && !(aucNet(s) * r - loss >= need); i++) s++;   // guaranteed floor
    for (let i = 0; i < 20000 && !(aucNet(s) * r - loss >= need); i++) s++;   // and the v12.1 break-even rule (need = auction minimum, v13.0.2: 500)
    if (q.quick > 0) s = Math.max(s, q.quick + 1);   // never auction below what quick-sell pays now
    const v = q.sales > 0 && q.sold > 0 ? q.sold : q.est > 0 ? q.est : 0;   // site value: real sales first, else the site's estimate
    if (v > 0 && s <= v) { const st = Math.max(s, aucHRound(AUC_PEER_K * v)); out.start = st; out.net = aucNet(st); out.gainA = out.net * r - loss; out.exp = aucExpNet(st, v); out.opp = out.exp / Math.max(1, loss); }
    else out.why = v > 0 ? 'guaranteed floor ' + s.toLocaleString() + ' > value ' + v.toLocaleString() : 'no estimate';
    const qOk = out.gainQ >= needQ, aOk = out.start > 0 && out.start <= ceil && edge(out.gainA) && v >= AUC_SELL_MIN_VAL;   // v13.0.2: never spend a daily listing on a < 500-orb card
    if (out.start > 0 && v > 0 && v < AUC_SELL_MIN_VAL) out.why = 'value ' + v.toLocaleString() + ' is under the ' + AUC_SELL_MIN_VAL.toLocaleString() + '-orb minimum for a listing slot';
    if (aOk && (!qOk || out.exp * r - loss > out.gainQ)) { out.mode = 'auction'; out.why = 'auction start ' + out.start.toLocaleString() + ' (value ' + v.toLocaleString() + ') nets ≥ ' + out.net.toLocaleString() + ', expected ≈ ' + Math.round(out.exp).toLocaleString() + ' (' + out.opp.toFixed(1) + ' orbs/pt)'; }
    else if (qOk) { out.mode = 'quick'; out.why = 'quick-sell ' + q.quick.toLocaleString() + ' beats keeping'; }
    else if (out.start > ceil) { out.why = 'auction start ' + out.start.toLocaleString() + ' is over the ' + ceil.toLocaleString() + ' ladder ceiling — manual call'; }
    else if (!out.why) out.why = 'keeping is worth more';
    return out;
  }
  // which copies may be offered at all (sync, cheap): any rarity, duplicates or sole copies, not protected; the guarantee is checked later on the exact quote
  function aucSellPool(now = Date.now()) {
    if (!Array.isArray(S.ownedCards) || !colFreshEvent(now)) return [];
    const r = aucSafeRate(); if (!(r > 0)) return [];
    const L = aucLadder(), rung = AUC_LADDER[Math.max(0, Math.min(AUC_LADDER.length - 1, L.rung))];
    const maxLoss = aucNet(rung[1]) * r / 1.15;   // a copy worth more than this can't clear break-even inside the rung
    const openUids = new Set(((S.aucMine && !S.aucMine.bad && S.aucMine.selling) || []).filter((a) => a && (!a.status || a.status === 'open')).map((a) => a.uid || (a.card && a.card.uid)).filter(Boolean));
    const out = [], seen = new Set();
    for (const c of S.ownedCards) {
      if (!c || c.syntheticUid || aucSellProtect(c, now) || openUids.has(c.uid) || aucSkipToday().has(c.uid)) continue;   // v12.5.1: copies refused today are skipped
      const g = versionKey(c), n = S.verCount.get(g) || 0, score = copyScore(c); if (!(score > 0)) continue;
      let loss = dupMarginal(score, n);
      // v12.5.1: the site's own key for this copy (seen in the List a card picker) wins over the key computed from the collection read
      const site = aucSiteItems().get(c.uid), own = itemKeyOf(c);
      const item = site && own && !aucKeySame(site, own) ? site : own;
      if (item && item.startsWith('vintage|') && !(own && own.startsWith('vintage|'))) { const q0 = aucQuoteMem()[item]; loss = Math.max(loss, vinKeepForQuote(c, q0, now)); }   // a vintage copy keeps its trade-in estimate
      if (loss > maxLoss) continue;   // v12.5: vintage floor tested and dropped (sim: negative in 3/4 scenarios; 0 live candidates affected)
      if (!item) { if (!c.misprint && !ikLevel(c)) (S.ikMissing || (S.ikMissing = new Set())).add(String(c.key)); continue; }
      if (seen.has(item)) continue; seen.add(item);
      out.push({ c, g, n, item, score, loss });
    }
    return out;
  }
  // candidates with fresh exact quotes, best guaranteed gain first; fetches at most AUC_QUOTES_PER_PASS quotes per pass (spaced like a person browsing)
  // v12.1.1: bulk estimates (in memory; one entry per exact item key) - the pool is ~15k copies, so single item reads (4 per pass) never reached the
  // candidates (the 10 that pass were ranked 18-617 by score). One bulk read covers 30 keys; vintage and signed keys go first (every candidate was vintage).
  function aucPx() { return S.aucPx || (S.aucPx = new Map()); }
  async function aucPxFill(pool, now = Date.now()) {
    const px = aucPx(), pri = (x) => (x.item.startsWith('vintage|') ? 0 : x.item.startsWith('signed|') ? 1 : 2);
    const need = pool.filter((x) => { const p = px.get(x.item); return !(p && now - p.at < AUC_PX_TTL); }).sort((a, b) => pri(a) - pri(b) || b.score - a.score);
    // v14.5.0 (C1): passive /api/market/prices capture via observe(); no direct GETs
    const done = 0;
    return { left: Math.max(0, need.length - done), leftPri: need.slice(done).filter((x) => pri(x) < 2).length };   // keys still without an estimate (vintage/signed ones)
  }
  async function aucSellCandsQ(now = Date.now()) {
    const pool = aucSellPool(now);
    S.aucScan = { pool: pool.length, left: 0, short: 0, at: now };
    if (!pool.length) { const miss = [...(S.ikMissing || [])]; S.ikMissing = new Set(); if (miss.length) { try { await ikLevelFetch(miss); } catch (_) {} } return []; }
    const r = aucSafeRate(), L = aucLadder(), rung = AUC_LADDER[Math.max(0, Math.min(AUC_LADDER.length - 1, L.rung))], m = aucQuoteMem();
    { const f = await aucPxFill(pool, now); S.aucScan.left = f.left; S.aucScan.leftPri = f.leftPri; }
    // shortlist from the bulk estimate (quick unknown: 0); only these get the exact single-item read, which the listing then re-checks on the sheet
    const px = aucPx();
    const short = pool.filter((x) => { const p = px.get(x.item); if (!p || !((p.sold || p.est) > 0)) return false; const d = aucDecide(x.loss, { est: p.est, sold: p.sold, sales: p.sales, quick: 0 }, r, rung[1]); return d.mode === 'auction'; });
    S.aucScan.short = short.length;
    const depEst = Math.max(r, ATT_K * attMarginal(now));
    const estScore = (x) => {
      const p = px.get(x.item) || {}; const v = (p.sales > 0 && p.sold > 0) ? p.sold : (p.est || 0);
      const exp = v * 0.94, eg = Math.max(0, exp * depEst - x.loss), opp = exp / Math.max(1, x.loss);
      return aucEffScore({ eg, opp, dem: aucDemTier(x.item, now) });
    };
    const bandQ = aucBandNow();
    const estInBand = (x) => { const p = px.get(x.item) || {}; const v = (p.sales > 0 && p.sold > 0) ? p.sold : (p.est || 0); return aucInBand({ exp: v * 0.94, val: v }, bandQ) ? 1 : 0; };
    const estNet = (x) => { const p = px.get(x.item) || {}; const v = (p.sales > 0 && p.sold > 0) ? p.sold : (p.est || 0); const exp = v * 0.94; return exp + Math.max(0, exp * depEst - x.loss); };
    const miss = short.filter((x) => !(m[x.item] && now - m[x.item].at < AUC_QUOTE_TTL)).sort((a, b) => estInBand(b) - estInBand(a) || aucDemTier(b.item, now) - aucDemTier(a.item, now) || estNet(b) - estNet(a) || estScore(b) - estScore(a) || b.score - a.score);   // v13.0.2: in-band first, then demand tier, then most net orbs   // v13.0.0: quote high-ratio proven flips first
    const lvNeed = [...(S.ikMissing || [])]; S.ikMissing = new Set();   // copies whose level the collection read did not carry
    if (lvNeed.length) { try { await ikLevelFetch(lvNeed); } catch (_) {} }
    for (const x of miss.slice(0, AUC_QUOTES_PER_PASS)) { try { await sleep(rnd(800, 2600)); await aucQuote(x.item); } catch (_) { break; } }
    const out = [], dep = Math.max(r, ATT_K * attMarginal(now));
    for (const x of short) {
      const q = m[x.item]; if (!q || now - q.at > AUC_QUOTE_TTL) continue;
      const d = aucDecide(x.loss, q, r, rung[1]); x.q = q; x.d = d;
      if (d.mode !== 'auction') continue;
      out.push({ ...x, S: d.start, net: d.net, r, gain: d.gainA, exp: d.exp, opp: d.opp, lossPerOrb: x.loss / Math.max(1, d.exp), eg: d.exp * dep - x.loss, val: q.sales > 0 && q.sold > 0 ? q.sold : q.est, est: q.est, quick: q.quick });
    }
    // v12.2: listing slots (2-3 a day) are the scarce thing, so the order is the expected POINTS gain per listing: expected orbs x the rate they really get
    // spent at (attainable bar, never under the safe rate) - points given up. Orbs per point (opp) breaks ties. Sim: beats pure orbs/pt by 12-15 pts/h.
    return aucRankDemand(out, now);   // v12.5.3: demand tier first (sales of this exact version + multi-bid listings seen), then expected points gain
  }
  // legacy sync list (tests / panel): exact-key candidates that already have a fresh quote
  function aucSellCands(now = Date.now()) {
    const r = aucSafeRate(), m = aucQuoteMem(), L = aucLadder(), rung = AUC_LADDER[Math.max(0, Math.min(AUC_LADDER.length - 1, L.rung))];
    return aucSellPool(now).map((x) => { const q = m[x.item]; if (!q) return null; const d = aucDecide(x.loss, q, r, rung[1]); return d.mode === 'auction' ? { ...x, S: d.start, net: d.net, r, val: q.sales > 0 && q.sold > 0 ? q.sold : q.est, gain: d.gainA, exp: d.exp, opp: d.opp, lossPerOrb: x.loss / Math.max(1, d.exp), eg: d.exp * Math.max(r, ATT_K * attMarginal(now)) - x.loss, est: q.est, quick: q.quick } : null; }).filter(Boolean).sort((a, b) => a.lossPerOrb - b.lossPerOrb || b.gain - a.gain);   // v13.0.2: eg for the panel
  }
  // listing length and timing: 24 h for starts ≥ 5,000 (more bidders see it), else 6 h; the end must land 13:00–23:59 ET and not inside the nightly rest
  function aucHoursFor(start) { return start >= AUC_LONG_FROM ? 24 : 6; }
  // v12.3.2: first time (10-min steps, up to 24 h) a listing of AUC_SELL_HOURS started then would end 13:00-23:59 ET
  function aucWindowNext(now = Date.now()) { for (let t = now, i = 0; i <= 144; i++, t += 10 * 60e3) if (aucEndOk(AUC_SELL_HOURS, t)) return t; return now + 60 * 60e3; }
  function aucEndOk(hours, now = Date.now()) {
    const end = new Date(now + hours * 3600e3);
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(end);
    const hh = Number((parts.find((p) => p.type === 'hour') || {}).value || 0);
    const mm = Number((parts.find((p) => p.type === 'minute') || {}).value || 0);
    const mins = hh * 60 + mm;
    // v14.5.0 (N7c): daily seeded +/-90 min jitter on the 13:00-23:59 ET window, plus allow up to 1 morning listing (07:00-12:59 ET)
    const dk = aucEtKeyOf(now) || 'd';
    let hsh = 0; for (let i = 0; i < dk.length; i++) hsh = ((hsh << 5) - hsh + dk.charCodeAt(i)) | 0;
    const jit = ((Math.abs(hsh) % 181) - 90);
    const lo = Math.max(11 * 60, 13 * 60 + jit), hi = Math.min(24 * 60 - 1, 23 * 60 + 59 + Math.min(0, jit));
    if (mins >= lo && mins <= hi) return true;
    if (mins >= 7 * 60 && mins < 13 * 60 && aucListedToday(now) === 0) return true;
    return false;
  }
  // ── page helpers ──
  const aucTiles = () => $$('main button article[data-key]').filter((a) => !a.closest('[role="dialog"]') && !a.closest('#' + HUD_ID));
  const aucTilesFor = (p) => aucTiles().filter((a) => a.dataset.key === p.key && a.dataset.rarity === p.rarity && mktSameMods(mktTileMods(a), p.mods));
  const aucDlg = (name) => $$('[role="dialog"]').find((x) => !x.closest('#' + HUD_ID) && x.getAttribute('aria-label') === name && byText(x, 'button', /^Close$/));
  const flat = (el) => String((el && (el.innerText || el.textContent)) || '').replace(/\s+/g, ' ').trim();
  async function aucOpen(e) {   // open the auction window for exactly e.id (several auctions can show the same card)
    const p = aucPlain(e); if (!p) return null;
    for (const a of aucTilesFor(p).slice(0, 4)) {
      const b = a.closest('button'); if (!b) continue;
      const seq = (S.aucDet && S.aucDet.seq) || 0;
      b.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); await sleep(rnd(400, 900));
      await pause(300, 800); await hpress(b, () => !agreeGate());
      const dlg = await waitFor(() => aucDlg(e.name), 6000);
      const got = await waitFor(() => ((S.aucDet && S.aucDet.seq) || 0) > seq, 6000);
      if (dlg && got && S.aucDet.e.id === e.id) { await sleep(rnd(700, 1500)); return { dlg, d: S.aucDet.e }; }
      await closeMktDialogs();
    }
    return null;
  }
  const aucArtOk = (dlg, p) => { const art = $('article[data-key]', dlg); return !!art && !!p && art.dataset.key === p.key && art.dataset.rarity === p.rarity && mktSameMods(mktTileMods(art), p.mods); };
  async function aucTab(name) {
    const seg = byText(document, 'main button[aria-pressed]', new RegExp('^' + name + '$')); if (!seg) return false;
    if (seg.getAttribute('aria-pressed') !== 'true') { await pause(500, 1100); await hpress(seg); await sleep(rnd(900, 1600)); }
    return true;
  }
  async function aucSort(v) {
    const s = $('main select[aria-label="Sort"]'); if (!s) return false;
    if (s.value === v) return true;
    if (![...s.options].some((o) => o.value === v)) return false;
    await hmove(pointIn(s)); await sleep(rnd(300, 800));
    passGuard(); s.focus?.(); const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    set.call(s, v); s.dispatchEvent(new Event('change', { bubbles: true })); await sleep(rnd(700, 1400));
    return s.value === v;
  }
  async function aucReadMine() {   // Orders tab: the page loads your auctions (selling / bids) and your buy orders
    const t0 = Date.now();
    if (!(await aucTab('Orders'))) return false;
    const ok = !!(await waitFor(() => S.aucMine && S.aucMine.at >= t0, 6000));
    await sleep(rnd(1200, 2600));
    await aucTab('Auctions'); await sleep(rnd(800, 1500));
    return ok && !S.aucMine.bad;
  }
  // ── one bid at exactly the site's minimum next bid ──
  function aucChooseBidAmount(minBid, ceil, leftMs, rng = Math.random) {
    if (!(minBid > 0) || !(ceil > minBid) || leftMs <= 45e3) return minBid;
    if (rng() >= 0.30) return minBid;
    const pct = rng() < 0.6 ? 1.05 : 1.10;
    const raw = Math.ceil(minBid * pct / 5) * 5;
    return raw > minBid && raw <= ceil ? raw : minBid;
  }
  async function aucBid(e) {
    const o = await aucOpen(e); if (!o) return 'auction window did not open';
    const { dlg, d } = o, p = aucPlain(d);
    if (!p || !aucArtOk(dlg, p)) return 'auction window shows another version';
    if (d.status !== 'open' || d.mine || !(d.endsAt - aucNow() > 8e3)) return 'auction not open';
    if (!(d.endsAt - aucNow() > AUC_BID_MIN_LEFT)) return 'too little time left (' + Math.max(0, Math.round((d.endsAt - aucNow()) / 1000)) + ' s)';   // v13.3.5: 30 s floor for bids and re-bids
    if (!(S.aucLive && S.aucLive.id === d.id) && d.endsAt - aucNow() > aucSnipeCloseMs()) return 'not yet: ' + Math.round((d.endsAt - aucNow()) / 1000) + ' s left, bidding only in the last ' + Math.round(aucSnipeCloseMs() / 1000) + ' s';   // v14.0.6 close window (re-bids on a live bid unaffected)
    if (d.myBid && d.myBid.status === 'top') return 'already the top bid';
    if (!(await mktFreshCollection())) return 'could not re-read your collection';
    const v = aucCeil(d); if (!v.ok) return v.why;
    if (!(d.min <= v.C)) return 'next bid ' + d.min + ' is above the ceiling ' + v.C;
    if (!aucDayOk(d.min)) return 'daily auction limit';
    const inp = $('input[aria-label="Your bid"]', dlg);
    if (!inp || num(inp.value) !== d.min) return 'bid box shows ' + (inp ? inp.value : 'nothing') + ', not the minimum ' + d.min;
    // v14.5.0 (N9b): mix in non-minimum increments (~30% of non-final bids) while staying strictly <= ceiling
    let bidAmt = aucChooseBidAmount(d.min, v.C, d.endsAt - aucNow());
    if (bidAmt > d.min && bidAmt <= v.C && aucDayOk(bidAmt)) {
      const setV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      if (setV) setV.call(inp, String(bidAmt)); else inp.value = String(bidAmt);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      await sleep(rnd(180, 420));
      if (num(inp.value) !== bidAmt) bidAmt = d.min;
    } else { bidAmt = d.min; }
    const btn = byText(dlg, 'button', /^Bid$/); if (!btn || !usable(btn)) return 'no Bid button';
    if (agreeGate()) return 'Rules gate';
    await pause(500, 1200); await hpress(btn, () => dlg.isConnected && !agreeGate());
    const cb = await waitFor(() => $$('[role="alertdialog"]').find((x) => /^Bid\s/.test(flat(x)) && byText(x, 'button', /^Bid$/)), 6000);
    if (!cb) return 'no confirm box';
    const amt = num((/^Bid\s+([\d,]+)\s*\?/.exec(flat(cb)) || [])[1]);
    if (amt !== bidAmt || !flat(cb).includes(d.name)) { await closeMktDialogs(); return 'confirm box says "' + flat(cb).slice(0, 60) + '"'; }
    const seq = S.aucSeq || 0; S.aucBlocked = false;
    S.aucBidArm = { id: d.id, amount: bidAmt, until: Date.now() + 20e3 };
    await pause(500, 1100);
    await hpress(byText(cb, 'button', /^Bid$/), () => cb.isConnected && !agreeGate());
    const answered = await waitFor(() => (S.aucSeq || 0) > seq || S.aucBlocked, 20e3);
    S.aucBidArm = null;
    const r = S.aucLast;
    if (S.aucBlocked) { S.aucBlocked = false; return 'BLOCKED by the safety check'; }
    if (!answered || !r || r.kind !== 'bid' || !r.ok) return answered ? 'bid refused (' + ((r && r.j && r.j.error) || (r && r.status)) + ')' : 'no answer';
    const dd = aucDay(); dd.bids++; aucDaySave(); stats.aucBids = (stats.aucBids || 0) + 1;
    return { ok: true, d, amount: bidAmt, v };
  }
  async function aucOutcome() {   // after the end: the result from the auction window, else from Orders (your bids); true when settled
    const L = S.aucLive; if (!L) return true;
    let d = null;
    const o = await aucOpen(L.e); if (o) { d = o.d; await sleep(rnd(1200, 2500)); await closeMktDialogs(); }
    if (!d || (d.status === 'open' && d.endsAt <= aucNow())) {
      if (await aucReadMine()) { const row = (S.aucMine.bids || []).find((x) => x && String(x.id) === L.id); if (row) d = { status: row.status, myBid: row.myBid, sold: row.sold, price: row.price, endsAt: Date.parse(row.endsAt) || 0 }; }
    }
    if (!d) { L.tries = (L.tries || 0) + 1; aucLiveSave(); if (L.tries >= 4) { aucNote('could not read the result for ' + L.name + ' — check Orders → Bids'); S.aucLive = null; aucLiveSave(); return true; } return false; }
    if (d.status === 'open' && d.endsAt > aucNow()) { L.endsAt = d.endsAt; aucLiveSave(); return false; }   // extended by a late bid
    if (d.status === 'open') { L.tries = (L.tries || 0) + 1; aucLiveSave(); if (L.tries < 6) return false; }
    const st = d.myBid && d.myBid.status;
    if (st === 'won' || (d.status === 'sold' && st === 'top')) {
      const paid = Number(d.myBid.amount) || Number(d.sold) || L.amount;
      const dd = aucDay(); dd.wins++; dd.orbs += paid; aucDaySave();
      stats.aucWins = (stats.aucWins || 0) + 1; stats.mktOrbs = (stats.mktOrbs || 0) + paid;
      S.lastColChangeAt = Date.now(); markCollectionStale('auction won');
      ledEvent('aucwin', { orbs: paid, pts: L.marg || 0, cash: false, why: 'auction won: ' + L.name });
      aucNote('WON ' + L.name + ' [' + L.rarity + ' ' + mktVerLabel(L) + '] for ' + paid + ' orbs (' + (L.marg || 0).toFixed(0) + ' pts, ceiling ' + L.ceil + ')');
    } else aucNote('lost ' + L.name + ' (' + (st || d.status) + ', top ' + (d.sold ?? d.price ?? '?') + ', my last bid ' + L.amount + ')');
    S.aucLive = null; aucLiveSave();
    return true;
  }
  // the live bid: watch it through the auction window, re-bid 15–70 s after being outbid while the next bid ≤ ceiling
  async function aucSession() {
    const hard = Date.now() + 40 * 60e3;
    while (S.aucLive && Date.now() < hard) {
      const L = S.aucLive;
      S.phase = { what: 'a live auction bid', at: Date.now() };
      const left = L.endsAt - aucNow();
      setStatus('Bidding on ' + L.name + ': my bid ' + L.amount.toLocaleString() + ' (ceiling ' + L.ceil.toLocaleString() + ') · ends in ' + fmtDur(Math.max(0, left)) + ' · paid opens paused', 'work');
      await sleep(L.rebidAt > Date.now() ? Math.max(1000, Math.min(L.rebidAt - Date.now(), Math.max(1000, left - 8e3))) : left > 0 ? Math.min(rnd(25e3, 55e3), left + rnd(5e3, 15e3)) : rnd(3e3, 8e3));
      if (!cfg.running) { aucNote('paused: the bid on ' + L.name + ' stays as it is'); return; }
      if (restWithin(0)) { aucNote('nightly rest: leaving the bid on ' + L.name + ' as it is'); return; }
      if (L.endsAt - aucNow() <= 0) { if (await aucOutcome()) return; continue; }
      if (L.rebidAt > 0 && Date.now() >= L.rebidAt) {   // re-bid now (aucBid re-reads the window, the ceiling and the minimum)
        L.rebidAt = 0; aucLiveSave();
        const r = await aucBid(L.e);
        await closeMktDialogs();
        if (r && r.ok) { L.n++; L.amount = r.amount; L.ceil = r.v.C; L.endsAt = r.d.endsAt; aucLiveSave(); ledHold(r.amount, 'a re-bid on ' + L.name); aucNote('re-bid ' + r.amount + ' on ' + L.name + ' (bid ' + L.n + '/' + AUC_MAX_BIDS + ', ceiling ' + r.v.C + ')'); }
        else { aucNote('stopped bidding on ' + L.name + ': ' + r); S.aucLive = null; aucLiveSave(); return; }
        continue;
      }
      const o = await aucOpen(L.e);
      if (!o) { L.miss = (L.miss || 0) + 1; aucLiveSave(); if (L.miss >= 3) { aucNote('lost sight of ' + L.name + ' — the bid stays as it is'); S.aucLive = null; aucLiveSave(); return; } continue; }
      const d = o.d; L.miss = 0; L.endsAt = d.endsAt; aucLiveSave();
      await sleep(rnd(1500, 4000));
      await closeMktDialogs();
      if (d.status !== 'open' || !(d.myBid && d.myBid.status === 'outbid')) continue;
      // outbid
      const tleft = d.endsAt - aucNow();
      const v = (await mktFreshCollection()) ? aucCeil(d) : { ok: false, why: 'could not re-read your collection', C: 0 };
      const stop = L.n >= AUC_MAX_BIDS ? AUC_MAX_BIDS + ' bids used' : !v.ok ? v.why : d.min > v.C ? 'next bid ' + d.min + ' above my ceiling ' + v.C : !aucDayOk(d.min) ? 'daily auction limit' : tleft < AUC_BID_MIN_LEFT ? 'too little time left' : '';
      if (stop) { aucNote('outbid on ' + L.name + ' (top ' + d.top + ') — ' + stop + '; not bidding again'); S.aucLive = null; aucLiveSave(); return; }
      const waitMs = Math.min(rnd(15e3, 70e3), Math.max(15e3, tleft - 10e3));
      L.rebidAt = Date.now() + waitMs; aucLiveSave();
      aucNote('outbid on ' + L.name + ' (top ' + d.top + ') — re-bidding ' + d.min + ' in ~' + fmtDur(waitMs));
      setStatus('Outbid on ' + L.name + ' — re-bidding ' + d.min.toLocaleString() + ' in ~' + fmtDur(waitMs) + ' · paid opens paused', 'work');
      await sleep(waitMs);   // a person waits 15–70 s, then bids again (never past the end)
      if (!cfg.running || restWithin(0)) { aucNote('stopped before re-bidding on ' + L.name + ' (paused / nightly rest)'); S.aucLive = null; aucLiveSave(); return; }
      L.rebidAt = 0; aucLiveSave();
      const rb = await aucBid(L.e);
      await closeMktDialogs();
      if (rb && rb.ok) { L.n++; L.amount = rb.amount; L.ceil = rb.v.C; L.endsAt = rb.d.endsAt; aucLiveSave(); ledHold(rb.amount, 'a re-bid on ' + L.name); aucNote('re-bid ' + rb.amount + ' on ' + L.name + ' (bid ' + L.n + '/' + AUC_MAX_BIDS + ', ceiling ' + rb.v.C + ')'); }
      else { aucNote('stopped bidding on ' + L.name + ': ' + rb); S.aucLive = null; aucLiveSave(); return; }
    }
  }
  // ── auction Buy now (same rule as the Exchange: mktEval) ──
  async function aucBuyNow(x, tgtBuy) {
    const e = S.auc && S.auc.list.get(x.aid); if (!e) return 'listing gone';
    const o = await aucOpen(e); if (!o) return 'auction window did not open';
    const { dlg, d } = o, p = aucPlain(d);
    if (!p || !aucArtOk(dlg, p)) return 'auction window shows another version';
    if (d.status !== 'open' || d.mine || d.buyNow !== x.from) return 'Buy now changed (' + d.buyNow + ')';
    if (!(await mktFreshCollection())) return 'could not re-read your collection';
    const v = mktEval({ ...x, at: Date.now() }, d.buyNow); if (!v.ok) return v.why;
    const btn = $$('button', dlg).find((b) => /^Buy now\s*[\d,]+$/.test(flat(b)) && usable(b));
    if (!btn || num(flat(btn).replace(/^Buy now/, '')) !== x.from) return 'Buy now button ' + (btn ? flat(btn) : 'missing');
    if (agreeGate()) return 'Rules gate';
    await pause(500, 1200); await hpress(btn, () => dlg.isConnected && !agreeGate());
    const cb = await waitFor(() => $$('[role="alertdialog"]').find((y) => byText(y, 'button', /^Buy now$/)), 6000);
    if (!cb) return 'no confirm box';
    const total = num((/for\s+([\d,]+)\s*\?/i.exec(flat(cb)) || [])[1]);
    if (total !== x.from || !flat(cb).includes(d.name)) { await closeMktDialogs(); return 'confirm box says "' + flat(cb).slice(0, 60) + '"'; }
    const seq = S.aucSeq || 0; S.aucBlocked = false;
    S.aucBuyArm = { id: d.id, price: x.from, until: Date.now() + 20e3 };
    await pause(600, 1300);
    await hpress(byText(cb, 'button', /^Buy now$/), () => cb.isConnected && !agreeGate());
    const answered = await waitFor(() => (S.aucSeq || 0) > seq || S.aucBlocked, 20e3);
    S.aucBuyArm = null;
    const r = S.aucLast;
    if (S.aucBlocked) { S.aucBlocked = false; return 'BLOCKED by the safety check'; }
    if (!answered || !r || r.kind !== 'buy' || !r.ok) return answered ? 'buy refused (' + ((r && r.j && r.j.error) || (r && r.status)) + ')' : 'no answer';
    const dd = mktDay(); dd.orbs += x.from; dd.n++; mktDaySave();
    if (x.from >= MKT_BIG) mktBigSave(Date.now());
    if (tgtBuy && S.tgt) tgtDisarm('bought', { cool: false });
    stats.mktBuys = (stats.mktBuys || 0) + 1; stats.mktOrbs = (stats.mktOrbs || 0) + x.from;
    ledEvent('aucbuy', { orbs: x.from, pts: v.marg || 0, why: 'auction Buy-now: ' + x.name });
    if (v.relaxed) { try { ovfDepthNoteBuy(x.from, v.ppo, 'auction'); } catch (_) {} S.ovfLastBuyAt = Date.now(); }   // v13.3.2 / v13.3.3 record first so the hour fill wait is measured
    S.auc.list.delete(x.aid);
    aucNote('bought ' + x.name + ' [' + x.rarity + ' ' + mktVerLabel(x) + '] with auction Buy now for ' + x.from + ' orbs (' + v.marg.toFixed(0) + ' pts, ' + v.ppo.toFixed(2) + ' pts/orb vs best pack ' + v.best.toFixed(2) + ')');
    try { await mktFreshCollection(); } catch (_) {}
    return { ok: true };
  }
  // v12.5.2: pick the EXACT tile in the "List a card" grid. The grid renders one <button> per entry of the picker's copies answer, in the same order
  // (site bundle ListCard: m.copies.map -> button > article). The tile is tied to its entry by position, then checked: the entry's uid must be an
  // intended copy (equiv), the site's own item key on that entry must be the candidate's version, and the tile's caption ("Vintage · Epic" / finish · rarity)
  // must agree. Several tiles can share the card name (Vintage / plain, Standard / Holo / Full art), so the name alone never decides. If the exact
  // tile can't be confirmed, nothing is clicked.
  function aucTileKind(tile) { const cap = tile && tile.querySelector('[class*="cap"]'); const v = cap && cap.querySelector('[class*="version"]'); const t = flat(v || cap || tile); return /^Vintage\b/.test(t) ? 'vintage' : /^Signed\b/.test(t) ? 'signed' : /^Special\b/.test(t) ? 'special' : 'plain'; }
  function aucPickTile(pick, cp, equiv, c, item, preferUid) {
    if (!pick || !Array.isArray(cp) || !cp.length) return null;
    const tiles = $$('button', pick).filter((bt) => bt.querySelector('article[data-key]') && !bt.parentElement.closest('button'));
    if (tiles.length !== cp.length) return null;   // can't tie tiles to entries: don't guess
    const want = String(item || '').split('|')[0];
    const order = cp.map((y, i) => i).sort((a, b) => Number(!!preferUid && cp[b] && cp[b].uid === preferUid) - Number(!!preferUid && cp[a] && cp[a].uid === preferUid));
    for (const i of order) {
      const y = cp[i]; if (!y || !equiv.includes(y.uid)) continue;
      if (typeof y.item === 'string' && y.item && !aucKeySame(y.item, item)) continue;   // the site says this copy is another version
      const tile = tiles[i], art = tile.querySelector('article[data-key]');
      if (art.dataset.key !== String(c.key) || art.getAttribute('aria-label') !== c.name) continue;
      if (want && aucTileKind(tile) !== want) continue;   // caption says another version than the candidate
      if (want !== 'vintage' && art.dataset.rarity !== c.rarity) continue;
      return { tile, copy: y };
    }
    return null;
  }
  // ── seller: list one copy through "List a card" ──
  async function aucSellOne() {   // v12.3.2: wrapper - an attempt that opened the listing window and stopped waits 25-50 min (it re-opened the picker every visit)
    S.aucListTried = false; let r = 0;
    try { r = await aucSellOneInner(); for (let k = 0; r === 'next' && k < 3; k++) { S.aucListTried = false; r = await aucSellOneInner(); } if (r === 'next') r = 0; }   // v12.5.1: a version mismatch skips that card and tries the next candidate (≤ 3 more)
    finally { if (r !== 1 && S.aucListTried) { const LD = aucLadder(); LD.nextAt = Math.max(LD.nextAt || 0, Date.now() + rnd(25, 50) * 60e3); aucLadderSave(); } S.aucListTried = false; }
    return r;
  }
  async function aucSellOneInner() {
    const now = Date.now();
    const why = (t) => { S.aucSellWhy = { t, at: Date.now() }; return 0; };
    const LD = aucLadder(); if (now < (LD.nextAt || 0)) return why('next listing check after ' + fmtLocalTime(LD.nextAt));   // v12.1: irregular spacing between listings (4–10 h)
    const m = S.aucMine; if (!m || m.bad || now - m.at > 5 * 60e3) return why('waiting for a fresh read of your listings');
    const open = m.selling.filter((a) => a && (!a.status || a.status === 'open')).length;
    if (open >= AUC_SELL_OPEN_MAX) return why(open + ' listings open (max ' + AUC_SELL_OPEN_MAX + ')');
    if (now < (LD.nextAt || 0)) return why('next listing check after ' + fmtLocalTime(LD.nextAt));
    if (aucListedToday() >= AUC_HARD_DAY_LISTS) return why('today\'s limit reached (' + aucListedToday() + ' listed; ' + AUC_HARD_DAY_LISTS + ' per day max)');
    // v12.3.2 audit: outside the window (6 h must end 13:00-23:59 ET = start ~7 AM-6 PM) every visit re-read the collection and quotes, then waited; now it sleeps to the window
    if (!aucEndOk(AUC_SELL_HOURS, now)) { LD.nextAt = aucWindowNext(now) + rnd(2, 15) * 60e3; aucLadderSave(); return why('outside the listing window (a 6 h listing must end 13:00–23:59 ET); next check ' + fmtLocalTime(LD.nextAt)); }
    if (!(await mktFreshCollection())) { aucNote('no listing: could not re-read your collection'); return why('could not re-read your collection'); }
    const cands = await aucSellCandsQ();
    if (!cands.length) {
      const sc = S.aucScan || {};
      const more = sc.leftPri > 0 || sc.short > 0;   // vintage/signed estimates or shortlisted exact quotes still to read: come back soon (one visit = up to 6 bulk + 4 item reads); plain keys go at the normal pace
      LD.nextAt = now + (more ? rnd(8, 20) : rnd(45, 120)) * 60e3; aucLadderSave();
      return why(!sc.pool ? 'no candidate: no tradeable copy inside the ladder step (or the collection is not read yet)' : more ? 'pricing candidates: ' + (sc.pool - (sc.left || 0)) + '/' + sc.pool + ' copies estimated, ' + (sc.short || 0) + ' shortlisted; next check ' + fmtLocalTime(LD.nextAt) : 'no candidate: none of ' + sc.pool + ' copies clears break-even inside the ' + AUC_LADDER[Math.max(0, Math.min(AUC_LADDER.length - 1, LD.rung))][1].toLocaleString() + ' step; next check ' + fmtLocalTime(LD.nextAt));
    }
    const x = cands[0], c = x.c, b = balance();
    let HRS = aucHoursFor(x.S);
    HRS = 6;   // v12.3 F (David 12:56 AM): no 24 h auctions; 6 h listings only, ending 13:00-23:59 ET (starts ~7 AM-6 PM)
    if (!aucEndOk(HRS, now)) { LD.nextAt = aucWindowNext(now) + rnd(2, 15) * 60e3; aucLadderSave(); return why('ready to list ' + c.name + ' at ' + x.S.toLocaleString() + ': waiting so it ends 13:00–23:59 ET (6 h listings start 7 AM–6 PM)'); }
    if (HRS < 24 && restWithin(HRS * 3600e3 + 30 * 60e3, now)) { LD.nextAt = now + rnd(20, 45) * 60e3; aucLadderSave(); return why('ready to list ' + c.name + ': a 6 h listing would end inside the nightly rest'); }
    if (b == null) return 0;
    // v12.1: proceeds are sale orbs - the cap only limits regen, so they never wait for room under the cap
    const equiv = S.ownedCards.filter((y) => aucKeySame(aucEffKey(y), x.item) && versionKey(y) === x.g && !aucSellProtect(y) && Math.abs(copyScore(y) - x.score) < 0.01).map((y) => y.uid);
    if (!equiv.length) return 0;
    const lb = byText(document, 'main button', /^List a card$/); if (!lb) { aucNote('no List a card button'); return 0; }
    const t0 = Date.now(), cseq = (S.aucCopies && S.aucCopies.seq) || 0;
    S.aucListTried = true;
    await pause(500, 1100); await hpress(lb);
    const pick = await waitFor(() => $$('[role="dialog"]').find((d) => d.getAttribute('aria-label') === 'List a card'), 6000);
    if (!pick) { aucNote('List a card window did not open'); return 0; }
    await waitFor(() => ((S.aucCopies && S.aucCopies.seq) || 0) > cseq, 6000);
    await sleep(rnd(900, 1800));
    const findTile = () => aucPickTile(pick, S.aucCopies && S.aucCopies.at >= t0 ? S.aucCopies.copies : [], equiv, c, x.item, x.c && x.c.uid);   // v12.5.2: exact copy + exact version tile
    let f = findTile();
    if (!f) {   // not on the first page: search by name like a person would
      const q = $('input[aria-label="Search levels"]', pick), s2 = (S.aucCopies && S.aucCopies.seq) || 0;
      if (q) { await htype(q, c.name); await waitFor(() => ((S.aucCopies && S.aucCopies.seq) || 0) > s2, 6000); await sleep(rnd(900, 1600)); f = findTile(); }
    }
    if (!f) { for (const u of equiv) aucSkipToday().add(u); if (x.c && x.c.uid) aucSkipToday().add(x.c.uid); aucNote('no listing: the exact ' + c.name + ' tile (' + x.item + ') was not found in the List a card picker — nothing clicked; skipped for today, trying the next candidate'); S.aucSellWhy = { t: 'no listing: the exact ' + c.name + ' tile (' + x.item + ') was not found in the List a card picker; skipped for today', at: Date.now() }; await closeMktDialogs(); return 'next'; }   // v12.5.2
    const uid = f.copy.uid, cc = f.copy.card || {};
    const pseq = (S.pageItem && S.pageItem.seq) || 0;
    await pause(400, 900); await hpress(f.tile);
    const sh = await waitFor(() => $$('[role="dialog"]').find((d) => d.getAttribute('aria-label') === c.name && $('input[aria-label="Starting bid"]', d)), 6000);
    if (!sh) { aucNote('listing sheet did not open'); await closeMktDialogs(); return 0; }
    await sleep(rnd(700, 1400));
    const shText = flat(sh);
    if (c.signature ? !shText.includes('Signed #' + (cc.signature && cc.signature.number)) : /Signed #/.test(shText)) { aucNote('no listing: the sheet shows another version of ' + c.name); await closeMktDialogs(); return 0; }
    // v12.1 hard self-check: the page's own item read must be EXACTLY our key, with the same est / quick-sell, and the sheet must show those figures
    { await waitFor(() => ((S.pageItem && S.pageItem.seq) || 0) > pseq, 5000);
      const pi = S.pageItem && S.pageItem.seq > pseq ? S.pageItem : null, st = flat(sh);
      const shQuick = num((/Quick sell\s*([\d,]+)/i.exec(st) || [])[1]), shEst = num((/Est\.?\s*([\d,]+)/i.exec(st) || [])[1]);
      const bad = !pi ? (shQuick > 0 ? null : 'the sheet showed no quick-sell figure to check') : pi.item !== x.item ? 'the page priced ' + pi.item + ', not ' + x.item : !pi.q || pi.q.est !== x.est || pi.q.quick !== x.quick ? 'est/quick moved (' + (pi.q ? pi.q.est + '/' + pi.q.quick : '?') + ' vs ' + x.est + '/' + x.quick + ')' : null;
      const bad2 = bad || (shQuick > 0 && shQuick !== x.quick ? 'sheet quick-sell ' + shQuick + ' ≠ ' + x.quick : shEst > 0 && x.est > 0 && shEst !== x.est ? 'sheet est ' + shEst + ' ≠ ' + x.est : null);
      if (bad2 && pi && pi.item && pi.item !== x.item && aucKeySame(pi.item, x.item)) bad2 = (!pi.q || pi.q.est !== x.est || pi.q.quick !== x.quick) ? 'est/quick moved (' + (pi.q ? pi.q.est + '/' + pi.q.quick : '?') + ' vs ' + x.est + '/' + x.quick + ')' : (shQuick > 0 && shQuick !== x.quick ? 'sheet quick-sell ' + shQuick + ' ≠ ' + x.quick : shEst > 0 && x.est > 0 && shEst !== x.est ? 'sheet est ' + shEst + ' ≠ ' + x.est : null);   // v12.5.1: same key, different formatting
      if (bad2 && pi && pi.item && !aucKeySame(pi.item, x.item) && (!f.copy.item || aucKeySame(f.copy.item, pi.item)) && String(pi.item).split('|')[1] === String(x.item).split('|')[1]) {
        // v12.5.1: the site prices this copy as another version (e.g. vintage while the collection read made it plain): re-value it on the site's key
        const siteItem = pi.item; aucSiteItems().set(uid, siteItem);
        const q2 = pi.q && pi.q.est !== undefined ? pi.q : null;
        let d2 = null, loss2 = x.loss;
        if (q2) {
          loss2 = dupMarginal(x.score, x.n);
          if (siteItem.startsWith('vintage|')) loss2 = Math.max(loss2, vinKeepForQuote(cc && cc.uid ? { ...c, ...cc } : c, q2));
          const L2 = aucLadder(), rg2 = AUC_LADDER[Math.max(0, Math.min(AUC_LADDER.length - 1, L2.rung))];
          d2 = aucDecide(loss2, { est: q2.est, sold: q2.sold, sales: q2.sales, quick: q2.quick }, aucSafeRate(), rg2[1]);
        }
        if (q2) { aucQuoteMem()[siteItem] = q2; aucQuoteSave(); }
        if (d2 && d2.mode === 'auction' && d2.start === x.S) { const was = x.item; x.item = siteItem; x.est = q2.est; x.quick = q2.quick; x.loss = loss2; bad2 = null; aucNote(c.name + ': the site prices this copy as ' + siteItem + ' (not ' + was + ') — re-valued, still clears break-even at the same start'); }
        else {
          aucSkipToday().add(uid); for (const u of equiv) aucSkipToday().add(u);
          const why2 = !q2 ? 'the site gave no quote for ' + siteItem : d2 && d2.mode === 'auction' ? 'it would need start ' + d2.start.toLocaleString() + ' instead of ' + x.S.toLocaleString() : (d2 ? d2.why || 'keeping is worth more' : '');
          aucNote('no listing of ' + c.name + ': the site prices this copy as ' + siteItem + ', not ' + x.item + ' — re-valued on ' + siteItem + ': ' + why2 + '; skipped for today, trying the next candidate');
          S.aucSellWhy = { t: c.name + ' skipped today: the site prices it as ' + siteItem + ' (' + why2 + '); trying the next candidate', at: Date.now() };
          await closeMktDialogs(); return 'next';
        }
      }
      if (bad2) { for (const u of equiv) aucSkipToday().add(u); aucNote('no listing of ' + c.name + ': ' + bad2 + ' — exact-version check failed; skipped for today, trying the next candidate'); S.aucSellWhy = { t: 'no listing of ' + c.name + ': ' + bad2 + ' — exact-version check failed; skipped for today', at: Date.now() }; delete aucQuoteMem()[x.item]; aucQuoteSave(); await closeMktDialogs(); return 'next'; } }
    const sIn = $('input[aria-label="Starting bid"]', sh), bnIn = $('input[aria-label="Buy now"]', sh);
    if (!sIn || !bnIn || bnIn.value !== '') { aucNote('no listing: unexpected listing form'); await closeMktDialogs(); return 0; }
    if (!(await htype(sIn, String(x.S)))) { aucNote('no listing: could not type the starting bid'); await closeMktDialogs(); return 0; }
    const h6 = byText(sh, 'button[aria-pressed]', new RegExp('^' + HRS + 'h$')); if (!h6) { aucNote('no listing: no ' + HRS + 'h option'); await closeMktDialogs(); return 0; }
    if (h6.getAttribute('aria-pressed') !== 'true') { await pause(400, 900); await hpress(h6); await sleep(rnd(500, 900)); }
    await sleep(rnd(600, 1200));
    const t = flat(sh);
    const listFee = num((/paid now\s*([\d,]+)/i.exec(t) || [])[1]), atLeast = num((/You get at least\s*([\d,]+)/i.exec(t) || [])[1]);
    const ourNet = aucNet(x.S), siteNet = atLeast - listFee;
    if (!(listFee >= 0) || !(atLeast > 0) || Math.abs(siteNet - ourNet) > AUC_QUOTE_DRIFT * ourNet) { aucNote('no listing: the site quote (' + atLeast + ' − fee ' + listFee + ') is not ' + ourNet + ' ±2%'); await closeMktDialogs(); return 0; }
    const r = aucSafeRate();   // v12.5.3: same safe rate as the candidate floor (order-backed while leg-icon orders are active and fast, else pack rate)
    if (!(r > 0) || !aucGainOk(siteNet, x.loss, r)) { aucNote('no listing: not a points gain at the site quote'); await closeMktDialogs(); return 0; }
    if (sIn.value.replace(/[^\d]/g, '') !== String(x.S) || h6.getAttribute('aria-pressed') !== 'true') { aucNote('no listing: the form changed'); await closeMktDialogs(); return 0; }
    const go = byText(sh, 'button', /^Start auction$/); if (!go || !usable(go)) { aucNote('no listing: Start auction is off'); await closeMktDialogs(); return 0; }
    await pause(500, 1100); await hpress(go, () => sh.isConnected && !agreeGate());
    const cb = await waitFor(() => $$('[role="alertdialog"]').find((y) => byText(y, 'button', /^Start auction$/)), 6000);
    if (!cb) { aucNote('no confirm box for the listing'); await closeMktDialogs(); return 0; }
    const ct = flat(cb), cfee = num((/Listing fee\s*([\d,]+)/i.exec(ct) || [])[1]);
    if (!ct.startsWith('Start auction for ' + c.name + '?') || cfee !== listFee) { aucNote('no listing: confirm says "' + ct.slice(0, 70) + '"'); await closeMktDialogs(); return 0; }
    if (aucDayListFull()) { aucNote('no listing: today\'s limit of ' + AUC_HARD_DAY_LISTS + ' listings is reached (' + aucListedToday() + ' listed today)'); await closeMktDialogs(); return 0; }   // v13.3.1: re-check right before arming
    const seq = S.aucSeq || 0; S.aucBlocked = false; S.aucCapBlocked = false; S.aucListCounted = false;
    S.aucListArm = { uids: [uid].filter((u) => equiv.includes(u)), start: x.S, hours: HRS, until: Date.now() + 20e3 };   // v12.1: exactly the checked copy
    await pause(600, 1300);
    await hpress(byText(cb, 'button', /^Start auction$/), () => cb.isConnected && !agreeGate());
    const answered = await waitFor(() => (S.aucSeq || 0) > seq || S.aucBlocked, 20e3);
    S.aucListArm = null;
    const rr = S.aucLast;
    if (S.aucBlocked) { const capB = !!S.aucCapBlocked; S.aucBlocked = false; S.aucCapBlocked = false; aucNote(capB ? 'listing BLOCKED: today\'s limit of ' + AUC_HARD_DAY_LISTS + ' listings is reached' : 'listing BLOCKED by the safety check'); await closeMktDialogs(); return 0; }
    if (!answered || !rr || rr.kind !== 'create' || !rr.ok) { aucNote('listing failed (' + (answered ? ((rr && rr.j && rr.j.error) || (rr && rr.status)) : 'no answer') + ')'); const dd = aucDay(); dd.fails = (dd.fails || 0) + 1; dd.failAt = Date.now(); aucDaySave(); await closeMktDialogs(); return 0; }
    const lu = S.aucListedUid || uid, mem = aucSellMem(), prev = mem[lu];
    mem[lu] = { S: x.S, n: ((prev && prev.n) || 0) + 1, at: Date.now(), name: c.name, loss: Math.round(x.loss), item: x.item, est: x.est, net: siteNet, hrs: HRS }; try { const aj = rr && rr.j; const nid = aj && (aj.id ?? (aj.auction && aj.auction.id) ?? (aj.listing && aj.listing.id)); if (nid != null) mem[lu].aucId = String(nid); } catch (_) {} aucSellMemSave();   // v13.0.2: keep the auction id when the site returns it
    LD.nextAt = Date.now() + aucListGapMs(); aucLadderSave();   // v12.6.10: sporadic gap (was random 3-4 h)
    if (!S.aucListCounted) aucNoteCreated(rr && rr.j);   // v13.3.1: normally already counted by the reply observer
    S.aucListCounted = false; stats.aucLists = (stats.aucLists || 0) + 1;
    ledFee(listFee, 'the auction listing of ' + c.name); ledSale(0, x.loss, 'listing ' + c.name + ' for auction'); liqRecord('auc', 0, x.loss, 0);
    forgetCopy(lu);
    aucNote('listed ' + c.name + (c.signature ? ' (signed ' + (cc.signature ? cc.signature.number : '?') + '/' + c.signature.of + ')' : ' [' + c.rarity + ' spare]') + ' at ' + x.S + ' for ' + HRS + ' h [' + x.item + ', est ' + x.est + ', quick ' + x.quick + '] (board loss ' + x.loss.toFixed(0) + ' pts; nets ≥ ' + siteNet + ' orbs ≈ ' + (siteNet * r).toFixed(0) + ' pts at ' + r.toFixed(2) + ' pts/orb)');
    await sleep(rnd(1200, 2400)); await closeMktDialogs();
    try { await aucReadMine(); } catch (_) {}   // Orders: shows the new listing (panel, cap-guard room)
    return 1;
  }
  // ── the save-for-target listing when it is an auction Buy now ──
  async function aucTgtVisit(t) {
    const t0 = Date.now();
    await mktSetFilters(t.rarity, 'Standard');
    await aucTab('Buy now'); await aucSort('ending');
    const loaded = await waitFor(() => S.auc && S.auc.at > t0, 6000);
    await sleep(rnd(1500, 3000));
    if (!loaded) { tgtDisarm('the auction list did not load'); return; }
    const e = S.auc.list.get(t.aid);
    if (!e || !(e.at >= t0) || e.status !== 'open') { tgtDisarm('auction gone'); return; }
    if (e.buyNow !== t.price && !(t.wake && e.buyNow > 0 && e.buyNow < t.price)) { tgtDisarm('Buy now changed ' + t.price + ' → ' + e.buyNow); return; }
    if (t.wake && !tgtFunded()) { tgtDisarm('not enough orbs after the rest'); return; }
    if (!tgtFunded()) { const b = balance(); aucNote('still listed: ' + t.name + ' Buy now ' + t.price + ' — saving ' + (b == null ? '?' : b) + '/' + tgtNeed()); return; }
    const x = aucBnEntry(e); if (!x) { tgtDisarm('auction no longer qualifies'); return; }
    const r = await aucBuyNow(x, true);
    if (!(r && r.ok)) { aucNote('save buy failed: ' + r); if (S.tgt) tgtDisarm('the buy did not go through'); }
  }
  // ── look through Legendary / Mythic auctions (standard version, ending soonest): buy-now first, then a bid ──
  const AUC_VIEWS = ['legendary', 'mythic'];
  // ── v12.3 auction buyer ──
  // Live auctions Dec 17 12:22 AM ET (1,153): sorted "Ending soon", the first page of legendary / mythic held only Buy-now prices ≤ 0.40 pts/orb (or over the
  // 6,000 cap), while RUST (legendary icon, Buy now 3,299 = 1.23 pts/orb), Mayhem and The Yangire (5,000 = 0.81) ended in 18-22 h and sat on later pages.
  // Sorted "Newest", all three are on the first page. So Buy now is looked for on the Newest page as well; bids stay on "Ending soon" (they only matter near the end).
  const AUC_BUY_BACKOFF = [[6, 12], [12, 25], [25, 45]];   // minutes until the next auction visit after 0 / 1 / 2+ visits in a row with nothing worth buying
  function aucBuyWhy(t) { S.aucBuyWhy = { t, at: Date.now() }; }
  // v12.3 G5 (sim run10): watch-mode backoff. The wait after a visit uses the misses counted BEFORE that visit, as sim7 sn_gap does, so the first
  // empty visit still waits 6-12 min; the escalating wait is cut short only when earlier visits already missed and an affordable plain auction seen
  // later ends within the next 45 min past the 12-min window, so it gets a look once inside the window.
  function aucBuyBackoff(acted, watch) {
    const prev = acted ? 0 : (S.aucBuyMiss || 0);
    S.aucBuyMiss = acted ? 0 : prev + 1;
    const [lo, hi] = AUC_BUY_BACKOFF[Math.min(prev, AUC_BUY_BACKOFF.length - 1)];
    let wait = rnd(lo, hi) * 60e3;
    // v13.5.0: Math.min(wait, watch) wakes inside the final 3-6 min when watch < wait while keeping normal intermediate scans when watch > wait
    if (!acted && watch > 0) wait = Math.max(AUC_SNIPE_RETURN_GAP, Math.min(wait, watch));   // v14.0.6: snipe return may be as soon as 20 s
    S.aucNextAt = Date.now() + wait;
  }
  // ms until the next affordable plain auction (ending after the 12-min window, next bid <= wallet - next pack) enters the snipe window; 0 if none
  // v12.3 G5: "affordable" = next bid <= wallet - next pack, as in the sim watch model (the bid itself still applies the pts/orb gate and order reserve)
  function aucSnipeWatch(fresh) {
    const b = balance(); if (b == null) return 0;
    const sn = aucNow(); let out = 0;
    const held = ordReserveStrict();
    for (const e of fresh) {
      const p = aucPlain(e); if (!p || e.status !== 'open' || !(e.min > 0)) continue;
      if (e.buyNow != null && e.min >= e.buyNow) continue;
      const left = e.endsAt - sn; if (!(left > aucSnipeCloseMs() && left <= AUC_WATCH_HORIZON)) continue;   // v14.0.6: everything eligible beyond the close window is watched
      if (cfg.aucSnipeAll !== false) {
        // v13.3.5: qualifying = would pass the snipe gate once inside the final 12 min, and affordable with surplus above the strict open-order reserve
        const se = aucSnipeEval({ ...e, endsAt: sn + AUC_END_WIN / 2 }, e.min);
        if (!se.ok) continue;
        const useHeld = aucSnipeReserve(se.ppo);
        if (useHeld == null) continue;
        if (e.min > b - useHeld - aucSnipeKeep() - aucOrderKeep(se.ppo)) continue;
      } else if (e.min > b - aucSnipeKeep()) continue;
      const w = Math.max(0, left - aucSnipeCloseMs() - logNormMs(60e3, 0.55, AUC_SNIPE_RETURN_LEAD[0], AUC_SNIPE_RETURN_LEAD[1]));   // v14.5.0 (N9c): heavy-tailed return lead 25-150 s
      if (!out || w < out) { out = w; S.aucSnipeWatchEnd = e.endsAt; }
    }
    return out;
  }
  // Buy-now auctions in the loaded list that pass the Exchange rule, best pts/orb first; also records the best one seen and why it failed
  function aucBnScan(fresh, st) {
    const out = [];
    for (const e of fresh) {
      const x = aucBnEntry(e); if (!x) continue;
      st.bn++;
      const v = mktEval(x, x.from);
      if (!st.best || v.ppo > st.best.ppo) st.best = { name: x.name, from: x.from, ppo: v.ppo || 0, why: v.why, ok: v.ok };
      if (v.ok && x.endsAt - aucNow() > 60e3 && aucTilesFor(x).length) out.push({ x, v });
      if (v.ok || S.tgt || S.tgtArmAfter > Date.now() || nearCap()) continue;
      const av = tgtArmEval(x); if (!av.ok) continue;
      const restEnd = S.rest && S.rest.endAt > Date.now() ? S.rest.endAt : 0;
      const buyBy = Date.now() + (av.carries ? Math.max(0, restEnd - Date.now()) : av.fundMs) + 30 * 60e3;
      if (!(x.endsAt - aucNow() > buyBy - Date.now()) || !aucTilesFor(x).length) continue;
      st.armable.push({ x, av, gain: av.marg - av.best * x.from });
    }
    return out.sort((a, b) => b.v.ppo - a.v.ppo);
  }
  async function aucTryBuyNow(buy) {
    if (S.tgt && S.tgt.ppo > buy.v.ppo) { aucNote('kept saving for ' + S.tgt.name + ' (better pts/orb than ' + buy.x.name + ')'); return false; }
    const r = await aucBuyNow(buy.x, false);
    await closeMktDialogs();
    if (r && r.ok) { aucBuyWhy('bought ' + buy.x.name + ' with Buy now for ' + buy.x.from.toLocaleString() + ' (' + buy.v.ppo.toFixed(2) + ' pts/orb)'); return true; }
    aucNote('no buy of ' + buy.x.name + ': ' + r); aucBuyWhy('Buy now of ' + buy.x.name + ' did not go through: ' + r);
    return false;
  }
  // a passing Buy now that the wallet cannot pay only because open buy orders hold the orbs: cancel the lowest-pts/orb order that is worse than it
  function aucReleasePick(fresh) {
    // v12.6: never cancel an open buy order to "fund" a Buy now. Open orders have not left the wallet; a Buy now is judged on the free balance
    // (ordFreeBal: balance - open orders, minus the reserve) by mktEval, so a deal that fits is bought directly and one that does not is skipped.
    return null;
    const b = balance(), held = ordCommitted(); if (b == null || !(held > 0)) return null;
    const m = S.mine; if (!m || m.bad || !Array.isArray(m.open)) return null;
    let bestX = null;
    for (const e of fresh) {
      const x = aucBnEntry(e); if (!x || !aucTilesFor(x).length) continue;
      const v = mktEval(x, x.from); if (v.ok) continue;
      if (!/reserve|balance/i.test(v.why || '')) continue;
      const v2 = mktEval(x, x.from, Date.now(), { noOrderReserve: true }); if (!v2.ok && !/reserve|balance/i.test(v2.why || '')) continue;
      if (b + held - x.from < mktKeep()) continue;
      if (!bestX || v.ppo > bestX.v.ppo) bestX = { x, v };
    }
    if (!bestX) return null;
    const opts = [];
    for (const o of m.open) {
      const s = ordSpecOf(o); if (!o || o.side !== 'buy' || !s || !(o.status === undefined || o.status === 'open') || o.id == null) continue;
      const sp = ORD_SPECS.find((y) => ordSpecMatch(s, y)); if (!sp) continue;
      const q = Number(o.qty), f = Number(o.filled) || 0, p = Number(o.price); if (!(q > f) || !(p > 0)) continue;
      const ppo = ordScore(sp) / p, h = (q - f) * p;
      if (ppo >= bestX.v.ppo || b + h - bestX.x.from < mktKeep()) continue;
      opts.push({ o, sp, held: h, ppo, price: p, qty: q, filled: f });
    }
    opts.sort((a, c) => a.ppo - c.ppo || a.held - c.held);
    return opts.length ? { pk: opts[0], x: bestX.x, v: bestX.v } : null;
  }
  async function aucScan() {
    if (!(await mktFreshCollection())) { aucNote('skip: could not re-read your collection'); aucBuyWhy('could not re-read your collection'); return; }
    await aucTab('All');
    await aucSort('ending');
    const st = { bn: 0, best: null, armable: [], seen: 0, bids: 0, bidBest: null };
    let acted = false, allFresh = [];
    const buyPass = async (fresh) => {
      if (S.aucLive || S.aucSnipeOnly) return false;   // v14.0.3: no auction Buy-now while waiting for buy orders
      const buy = aucBnScan(fresh, st)[0];
      return buy ? await aucTryBuyNow(buy) : false;
    };
    for (const rar of AUC_VIEWS) {
      const t0 = Date.now();
      await mktSetFilters(rar, cfg.aucSnipeAll !== false ? 'Any' : 'Standard');
      await aucSort('ending');
      const loaded = await waitFor(() => S.auc && S.auc.at > t0, 6000);
      await sleep(rnd(1500, 3500));
      if (!loaded) continue;
      const fresh = [...S.auc.list.values()].filter((e) => e.at >= t0 && e.rarity === rar);
      st.seen += fresh.length; allFresh = allFresh.concat(fresh);
      // 1) auction Buy now that passes the Exchange rule right now
      if (await buyPass(fresh)) { acted = true; aucBuyBackoff(true); return; }
      // 2) a bid on an auction ending within 12 min
      for (const c of aucCandidates(Date.now(), rar).slice(0, 2)) {
        if (!aucTilesFor(aucPlain(c.e)).length) continue;
        if (S.tgt && S.tgt.ppo >= c.ppo) { aucNote('no bid on ' + c.e.name + ': saving for ' + S.tgt.name + ' gives more pts/orb'); continue; }
        const b = regenBal(balance()), rate = refillPerHour(), left = c.e.endsAt - aucNow();   // v12.6.6: regen orbs only
        if (b == null || (b - c.e.min) + rate * (left / 3600e3 + 0.1) >= orbCap() * 0.95) { aucNote('no bid on ' + c.e.name + ': the wallet would sit near the cap while bidding'); continue; }
        if (S.tgt) tgtDisarm('an auction bid gives more pts/orb', { cool: false });
        const r = await aucBid(c.e);
        await closeMktDialogs();
        if (r && r.ok) {
          const e = { ...r.d, card: c.e.card };
          S.aucLive = { id: e.id, name: e.name, key: e.key, rarity: e.rarity, mods: aucPlain(e).mods, e, amount: r.amount, n: 1, ceil: r.v.C, marg: r.v.marg, endsAt: e.endsAt, startedAt: Date.now() };
          aucLiveSave();
          ledHold(r.amount, 'a bid on ' + e.name);
          aucNote('bid ' + r.amount + ' on ' + e.name + ' [' + e.rarity + ' ' + mktVerLabel(S.aucLive) + '] (' + r.v.marg.toFixed(0) + ' pts, ceiling ' + r.v.C + ', ends in ' + fmtDur(e.endsAt - aucNow()) + ')');
          aucBuyWhy('bid placed: ' + r.amount.toLocaleString() + ' on ' + e.name);
          await aucSession();
          S.aucNextAt = Date.now() + rnd(8, 15) * 60e3; S.aucBuyMiss = 0;   // v13.3.5: 8-15 min (was 30-70) so back-to-back expiring auctions are not missed
          return;
        }
        aucNote('no bid on ' + c.e.name + ': ' + r);
      }
      for (const e of fresh) { const p = aucPlain(e); if (!p) continue; const left = e.endsAt - aucNow(); if (!(left > AUC_BID_MIN_LEFT && left <= AUC_END_WIN)) continue; const m = mktValue(p); if (m == null) continue; const ppo = m / e.min; st.bids++; if (!st.bidBest || ppo > st.bidBest.ppo) st.bidBest = { name: e.name, ppo, min: e.min }; }
    }
    // 3) Buy now on the Newest page (later-ending auctions the "Ending soon" page does not show)
    if (!S.aucLive && (await aucSort('new'))) {
      for (const rar of AUC_VIEWS) {
        const t0 = Date.now();
        await mktSetFilters(rar, cfg.aucSnipeAll !== false ? 'Any' : 'Standard');
        const loaded = await waitFor(() => S.auc && S.auc.at > t0, 6000);
        await sleep(rnd(1500, 3500));
        if (!loaded) continue;
        const fresh = [...S.auc.list.values()].filter((e) => e.at >= t0 && e.rarity === rar);
        st.seen += fresh.length; allFresh = allFresh.concat(fresh);
        if (await buyPass(fresh)) { acted = true; aucBuyBackoff(true); await aucSort('ending'); return; }
      }
      await aucSort('ending');
    }
    // 4) a passing Buy now the wallet can't pay because buy orders hold the orbs: free the worse order (at most once per 30-75 min)
    if (!S.aucLive && !S.tgt && !S.aucSnipeOnly && Date.now() >= (S.aucRelNext || 0)) {   // v14.0.3
      const rp = aucReleasePick(allFresh);
      if (rp) {
        const ot = byText(document, 'button[aria-pressed]', /^Orders$/);
        if (ot) {
          if (!pressed(ot)) { await pause(400, 900); await hpress(ot); }
          await sleep(rnd(1000, 2200));
          const err = await ordCancelOne(rp.pk);
          S.aucRelNext = Date.now() + rnd(30, 75) * 60e3;
          if (!err) { aucNote('cancelled the ' + rp.pk.sp.id + ' order (' + rp.pk.ppo.toFixed(2) + ' pts/orb) to buy ' + rp.x.name + ' with Buy now at ' + rp.x.from.toLocaleString() + ' (' + rp.v.ppo.toFixed(2) + ' pts/orb)'); aucBuyWhy('cancelled a worse ' + rp.pk.sp.id + ' order to fund Buy now ' + rp.x.name + ' at ' + rp.x.from.toLocaleString() + '; buying on the next visit'); S.aucNextAt = Date.now() + rnd(3, 8) * 60e3; return; }
          aucNote('could not cancel the ' + rp.pk.sp.id + ' order: ' + err);
        }
      }
    }
    if (st.armable.length && !S.tgt && !S.aucLive && !S.aucSnipeOnly) {   // v14.0.3
      st.armable.sort((a, b) => b.gain - a.gain);
      const y = st.armable[0], av = tgtArmEval(y.x);
      if (av.ok) { tgtArm(y.x, av); S.tgt.src = 'auction'; S.tgt.aid = y.x.aid; S.tgt.endsAt = y.x.endsAt; tgtSave(); aucNote('saving for auction Buy now: ' + y.x.name + ' at ' + y.x.from); aucBuyWhy('saving for Buy now ' + y.x.name + ' at ' + y.x.from.toLocaleString()); aucBuyBackoff(true); return; }
    }
    S.aucCloseMs = 0;   // v14.0.6: fresh close-window jitter for the next visit
    S.aucSnipeWatchEnd = 0;
    const watch = aucSnipeWatch(allFresh);
    aucBuyBackoff(false, watch);
    if (watch > 0 && S.aucSnipeWatchEnd) { S.aucSnipeReturnAt = S.aucNextAt; S.aucSnipeReturnEnd = S.aucSnipeWatchEnd; } else if (!aucSnipeReturnPending()) { S.aucSnipeReturnAt = 0; }
    if (watch > 0) st.watch = true;
    const best = mktBestPts(), need = best > 0 ? mktNeedPpo(best) : null, b = balance(), held = ordCommitted();
    let why;
    if (st.best && st.best.ok) why = st.best.name + ' at ' + st.best.from.toLocaleString() + ' passes but its tile was not on the page';
    else if (st.best) why = 'nothing passes' + (need ? ' ' + need.toFixed(2) + ' pts/orb' : '') + ': best Buy now seen ' + st.best.name + ' ' + st.best.from.toLocaleString() + ' at ' + st.best.ppo.toFixed(2) + (st.best.why && /reserve|balance/.test(st.best.why) ? ' (wallet ' + (b == null ? '?' : Math.round(b).toLocaleString()) + ' spendable' + (held ? ', ' + Math.round(held).toLocaleString() + ' held in buy orders' : '') + ')' : ' (' + st.best.why + ')');
    else why = 'no plain Buy now auction seen (' + st.seen + ' auctions)';
    if (st.bidBest) why += '; best bid ending within 12 min: ' + st.bidBest.name + ' ' + st.bidBest.min.toLocaleString() + ' at ' + st.bidBest.ppo.toFixed(2);
    if (st.watch) why += '; an affordable snipe ends later, checking again when it is in the last 12 min';
    aucBuyWhy(why + '; next check after ' + fmtLocalTime(S.aucNextAt));
    aucNote('nothing worth a bid or Buy now (' + st.seen + ' auctions seen; need ' + (need ? need.toFixed(2) : '?') + ' pts/orb)');
  }
  async function maybeAuction() {
    if (cfg.auctions === false || !(cfg.market || cfg.sell)) return 0;
    const now = Date.now();
    aucLiveInit();
    if (restWithin(0, now)) return 0;   // nothing at all during the nightly rest
    const live = S.aucLive;
    const tgtA = cfg.market && S.tgt && S.tgt.src === 'auction' ? S.tgt : null;
    if (tgtA && tgtFunded() && !tgtA.fundedAt) { tgtA.fundedAt = now; tgtSave(); S.aucNextAt = Math.min(S.aucNextAt || Infinity, now + rnd(40e3, 150e3)); }
    const due = live ? now >= (S.aucLiveRetryAt || 0) : (tgtA && tgtA.wake) || now >= (S.aucNextAt ?? (S.aucNextAt = now + rnd(3, 10) * 60e3));
    if (!due) return 0;
    if (!live && !(tgtA && tgtA.wake)) {
      // v12.5: every skip leaves its reason on the panel (v12.4 skipped these silently)
      const skip0 = S.breakUntil > now ? 'away break' : agreeGate() ? 'Rules/TOS gate' : !S.colKnown ? 'collection not read yet' : S.colSuspect ? 'collection read looks incomplete' : !(mktBestPts() > 0) ? 'best pack rate unknown' : '';
      if (skip0) { aucBuyWhy('skipped: ' + skip0); if (skip0 === 'away break' && aucSnipeReturnPending(now)) S.aucNextAt = Math.min(S.aucNextAt || Infinity, now + rnd(AUC_SNIPE_RETRY[0], AUC_SNIPE_RETRY[1])); return 0; }
      if (!paidPacksOff() && !capSweepMode() && nearCap() && !(tgtA && tgtFunded()) && mfCapImminent()) { aucBuyWhy('skipped: cap guard (wallet about to hit the cap - packs first)'); return 0; }   // v12.4   // v12.6: never with paid packs OFF or during the cap sweep
      if (restWithin(30 * 60e3, now)) { S.aucNextAt = now + rnd(20, 40) * 60e3; aucBuyWhy('skipped: nightly rest starts soon'); return 0; }
      { const dd = aucDay(); if (dd.fails >= 3 && now - (dd.failAt || 0) >= 60 * 60e3) { dd.fails = 0; aucDaySave(); aucNote('auction visits back on after a 1 h pause'); } }   // v12.5: was off for the rest of the ET day
      if (aucDay().fails >= 3) { S.aucNextAt = now + 60 * 60e3; aucBuyWhy('paused 1 h after 3 failed auction visits'); return 0; }
    }
    // v12.3 G5 (sim run10: watch backoff + ungated browsing + affordability; beats v12.2 in all 5 scenarios, +124 to +159 pts/h, ~437 vs ~690 visits).
    // David: overflow-only shopping was meant to stop pointless looping, not to lose good snipes. Browse auctions whenever the wallet can pay a small
    // snipe above the next pack (affordability) and the Orders list is read; otherwise skip the visit unless a listing is due (listing-only visit).
    // Buy orders stay first: each bid still keeps the orbs for a planned order whose pts/orb beats the snipe's (aucOrderKeep).
    const drAuc = !live ? dayRestActive(now) : { active: false };
    const abWait = !live && (drAuc.active ? drAuc.why : (buyWaitForCap(now) ? BUY_WAIT_WHY : ''));   // v12.6.7 + v13.2.0 dayRest sell-only
    const abSkip = abWait || (!live && !tgtA ? aucBuyLegIconSkip(now) : '');   // an armed auction Buy-now save is never paused   // v12.6.1
    if (abSkip && !aucListDue(now) && !(cfg.aucSnipeAll !== false && !drAuc.active && buyWaitForCap(now) && cfg.market)) {   // v14.0.3: expanded sniper still visits to scan for >= 1.40/O bids
      // nothing to list: no visit at all (no hourly visit budget spent), check again in 10-20 min
      S.aucNextAt = now + rnd(10, 20) * 60e3; if (cfg.sell && aucLadder().nextAt > now) S.aucNextAt = Math.max(now + 60e3, Math.min(S.aucNextAt, aucLadder().nextAt));   // never pushes a due listing later
      if (aucSnipeReturnPending(now) && !drAuc.active) S.aucNextAt = Math.min(S.aucNextAt, now + rnd(AUC_SNIPE_RETRY[0], AUC_SNIPE_RETRY[1]));   // v14.0.6: watched snipe close window open
      aucBuyWhy(abSkip + '; no listing due - not visiting auctions'); return 0;
    }
    let bOcc = mktSpendBal();
    if (bOcc != null && overflowRelaxActive(now)) { const ob = ovfSpendBal(); if (ob != null && ob > bOcc) bOcc = ob; }   // v13.2.2: overflow-regen buys may use the largest-single-order reserve
    const canPay = bOcc != null && bOcc - aucSnipeKeep() >= AUC_OVERFLOW_MIN && !!aucMineRef();   // v12.6: the surplus above open orders   // v12.5: the last good Orders read is enough
    if (!live && !(tgtA && tgtA.wake) && cfg.market && !canPay) {
      const LD0 = cfg.sell ? aucLadder() : null, listDue = !!LD0 && now >= (LD0.nextAt || 0) && aucListedToday() < AUC_HARD_DAY_LISTS && aucEndOk(AUC_SELL_HOURS, now);   // v12.3.2: not outside the listing window
      aucBuyWhy((bOcc != null && bOcc - aucSnipeKeep() >= AUC_OVERFLOW_MIN ? 'not browsing yet: your Orders list has not been read since the reload (retrying in a few minutes)'
        : 'not browsing: wallet ' + (bOcc == null ? '?' : Math.round(bOcc).toLocaleString()) + ' cannot pay a snipe above the next pack (' + aucSnipeKeep() + ' + ' + AUC_OVERFLOW_MIN + ')') + (listDue ? '; visiting only to list' : ''));
      if (!listDue) { S.aucNextAt = now + (bOcc != null && bOcc - aucSnipeKeep() >= AUC_OVERFLOW_MIN ? rnd(2, 5) : rnd(10, 20)) * 60e3; return 0; }   // v12.5: orders unread → 2-5 min (was 10-20)
      S.aucSellOnly = true;
    } else S.aucSellOnly = false;
    // v14.0.3: the expanded sniper (>= 1.35/O, surplus above the strict open-order reserve) may scan and bid while waiting for buy orders;
    // auction Buy-now stays paused there (aucScan skips its Buy-now steps when S.aucSnipeOnly).
    const snipeWhileWaiting = !!abWait && cfg.aucSnipeAll !== false && !drAuc.active && buyWaitForCap(now);
    S.aucSnipeOnly = false;
    if (abSkip && snipeWhileWaiting && !S.aucSellOnly) { S.aucSellOnly = false; S.aucSnipeOnly = true; aucBuyWhy(abSkip + '; sniper-only scan (>= ' + dynNormalFloor(now).toFixed(2) + '/O bids, auction Buy-now paused)'); }
    else if (abSkip) { S.aucSellOnly = true; aucBuyWhy(abSkip + '; visiting only to list'); }   // v12.6.1: listing runs, buying / bidding does not
    if (!live && !(tgtA && tgtA.wake)) { if (!capSweepMode() && !visitOk(now) && !aucSnipeReturnPending(now)) { S.aucNextAt = now + Math.max(60e3, hDelay(visitWaitMs(now), now)); aucBuyWhy('waiting: hourly market-visit limit'); return 0; } visitNote(now); }   // v14.0.6: a scheduled snipe return is not held by the hourly limit   // v12.5   // v12.6: the cap sweep (throttled itself) is not held by the hourly limit
    if (live) S.aucLiveRetryAt = now + rnd(20e3, 40e3);
    S.aucNextAt = now + rnd(6, 12) * 60e3;   // v12: was 20-45 min   // v12.3: aucScan backs this off (12-25, 25-45 min) while nothing is worth buying
    let failed = '';
    S.aucBusy = true;
    try {
      setStatus(live ? 'Back to the live auction bid…' : 'Checking auctions…', 'work');
      const mk = navLink(/^Market$/);
      if (!mk && location.pathname.startsWith('/market')) { /* already there */ }
      else { if (!mk) { failed = 'no Market link'; return 0; } S.mktAway = true; await pause(500, 1200); await hpress(mk); }
      S.mktAway = true;
      if (!(await waitFor(() => location.pathname.startsWith('/market'), 8000))) { failed = 'Market page did not open'; return 0; }
      await sleep(rnd(1200, 2500));
      if (!(await aucTab('Auctions'))) { failed = 'no Auctions tab'; return 0; }
      if (live) {
        await mktSetFilters(live.rarity, 'Standard'); await aucTab('All'); await aucSort('ending'); await sleep(rnd(1200, 2400));
        aucNote('watching the live bid on ' + live.name); await aucSession(); return 0;
      }
      if (!(await aucReadMine())) { failed = 'could not read Orders'; return 0; }
      if (tgtA && !abWait) { await aucTgtVisit(tgtA); return 0; }   // v12.6.7: an armed auction save waits too unless regen is near the cap
      if (tgtA && abWait && !cfg.sell) return 0;
      if (cfg.sell && !capSweepMode()) { try { await aucSellOne(); } catch (e) { warn('auction listing', e); } await closeMktDialogs(); }   // v12.6: the cap sweep only buys
      if (cfg.market && !S.aucSellOnly) await aucScan();
    } catch (e) { failed = String(e && e.message || e); }
    finally {
      S.aucBusy = false; S.aucBidArm = null; S.aucBuyArm = null; S.aucListArm = null;
      if (failed) { const dd = aucDay(); dd.fails = (dd.fails || 0) + 1; dd.failAt = Date.now(); aucDaySave(); aucNote('visit failed: ' + failed); aucBuyWhy('visit failed: ' + failed); }
      try { await closeMktDialogs(); } catch (_) {}
      await sleep(rnd(800, 2000));
      await goHome();
    }
    return 0;
  }
  function aucLines() {
    const out = [], L = S.aucLive;
    if (L) out.push('<div data-auclive><b>Live bid:</b> ' + esc(L.name) + ' · my bid <b>' + L.amount.toLocaleString() + '</b> (' + L.n + '/' + AUC_MAX_BIDS + ', ceiling ' + L.ceil.toLocaleString() + ') · ends in ' + fmtDur(Math.max(0, L.endsAt - aucNow())) + (L.rebidAt > Date.now() ? ' · outbid, re-bid in ' + fmtDur(L.rebidAt - Date.now()) : '') + ' · paid opens paused</div>');
    const m = S.aucMine;
    if (m && !m.bad) {
      const open = m.selling.filter((a) => a && (!a.status || a.status === 'open'));
      out.push('<div data-auclist><b>Listings:</b> ' + (open.length ? open.map((a) => esc((a.card && a.card.name) || '?') + ' ' + Number(a.top != null ? a.top : a.start).toLocaleString() + (a.top != null ? ' (bid)' : ' (start)')).join(' · ') : 'none open') + '</div>');
    }
    const d = aucDay();
    out.push('<div>Auctions today: ' + d.wins + ' won · ' + d.bids + ' bids · ' + d.orbs.toLocaleString() + ' orbs (no daily limit) · ' + aucListedToday() + '/' + AUC_HARD_DAY_LISTS + ' listed</div>');
    if (cfg.market) out.push('<div data-aucbuy><b>Auction buyer:</b> ' + esc(S.aucBuyWhy ? S.aucBuyWhy.t + ' (' + fmtCheckTime(S.aucBuyWhy.at) + ')' : (restWithin(0) ? 'nightly rest - no visits' : 'not checked yet')) + '</div>');
    if (cfg.sell) out.push('<div data-aucsell><b>Auction seller:</b> ' + esc(S.aucSellWhy ? S.aucSellWhy.t + ' (' + fmtCheckTime(S.aucSellWhy.at) + ')' : (restWithin(0) ? 'nightly rest - no visits' : 'not checked yet (runs on the next auction visit)')) + '</div>');
    out.push(...(S.aucLog || []).map((l) => '<div>' + esc(l) + '</div>'));
    return out;
  }

  // ───────────────────────── v10.2: Exchange buys (Market → Exchange, the site's own UI) ─────────────────────────
  // Every listing is valued by the ACTUAL print it sells (standard / foil / full-art / icon / combinations / golden), using the
  // marginal leaderboard points that print adds given the copies you own of that exact print (score.ts 1/√n per copy group).
  // A buy happens only if ALL of these hold, re-checked right before each click and again on the site's confirm box:
  //   marginal pts / price ≥ max(0.45, 1.15 × best BASE pack pts/orb)        (David, Dec 14: only act when it gains points)
  //   price ≤ per-card cap 6,000, today's spend + price ≤ 14,000, and balance − price ≥ reserve (150 + next pack price)
  //   the listing is fresh (≤30 min), its version is unambiguous (plain, series 1, known modifiers, not special/signed/vintage),
  //   the collection was read successfully and is ≤3 min old, the best base rate is known, the tile/card window shows the same version,
  //   and the price on the Buy button and in the confirm box equals the evaluated price.
  // Missing / stale / ambiguous input → do nothing. One purchase per visit; humanized timing; the only extra read is the collection
  // read the opener already does (re-read right before deciding and right before confirming).
  const MKT_PER_BUY_MAX = 6000, MKT_DAY_ORBS = Infinity, MKT_DAY_BUYS = Infinity, MKT_RESERVE = 150;   // v10.5: 30 buys / 30,000 orbs a day
  const MKT_MIN_PPO = 0.45, MKT_EDGE = 1.15, MKT_LIST_MAX_AGE = 30 * 60e3, MKT_COL_MAX_AGE = 3 * 60e3;
  const MKT_MODS = ['foil', 'full-art', 'icon', 'golden'];
  const MD_LS = 'gdao:mktday:v1';
  function mktDay() {
    const k = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!S.mktDayV || S.mktDayV.k !== k) { let v = null; try { v = JSON.parse(localStorage.getItem(MD_LS) || 'null'); } catch (_) {} S.mktDayV = v && v.k === k ? v : { k, orbs: 0, n: 0, fails: 0 }; }
    return S.mktDayV;
  }
  function mktDaySave() { try { localStorage.setItem(MD_LS, JSON.stringify(S.mktDayV)); } catch (_) {} }
  function mktNote(t) { S.mktLog = [fmtCheckTime(Date.now()) + ' ' + t, ...(S.mktLog || [])].slice(0, 4); log('exchange:', t); }
  // parse "plain|<key>|<mods>|<series>" → {mods:[...]} or null when the print can't be identified safely
  function mktParseItem(item, card) {
    const parts = String(item || '').split('|');
    if (parts.length !== 4 || parts[0] !== 'plain' || !parts[1] || parts[3] !== '1') return null;
    const mods = parts[2] ? parts[2].split('+') : [];
    if (mods.some((m) => !MKT_MODS.includes(m))) return null;          // special and anything unknown: skip
    if (new Set(mods).size !== mods.length) return null;
    if (!card || String(card.key) !== parts[1] || !(card.rarity in BASE)) return null;
    if (card.signature || card.misprint || card.artistCopy || card.valueless) return null;
    const cm = [...(card.modifiers || [])].sort().join('+');
    if (cm !== [...mods].sort().join('+')) return null;                 // listing id and card disagree → ambiguous
    return { mods: MKT_MODS.filter((m) => mods.includes(m)) };
  }
  function onMarketList(j) {
    const m = S.mkt || (S.mkt = { list: new Map(), at: 0 });
    for (const it of j.items) {
      if (!it || it.kind !== 'plain' || !it.card || it.from == null) continue;
      const pr = mktParseItem(it.item, it.card);
      if (!pr) continue;
      m.list.set(String(it.item), { item: String(it.item), key: String(it.card.key), name: it.card.name, rarity: it.card.rarity, difficulty: it.card.difficulty || '', mods: pr.mods,
        from: Number(it.from), listed: Number(it.listed) || 0, sales: Number(it.sales) || 0, volume: Number(it.volume) || 0, sold: it.sold == null ? null : Number(it.sold), at: Date.now() });
    }
    m.at = Date.now();
    attSupplyNote(m.at);
    try { ovfDepthScanExchange(); } catch (_) {}   // v13.3.2 passive depth (no extra calls)
    try { tlAskNoteMarket(j, m.at); } catch (_) {}   // v13.3.4 passive per-tier Exchange sold/ask reference (no extra calls)
  }
  function onMarketOrder(res, j, reqBody) { let req = null; try { req = reqBody ? JSON.parse(reqBody) : null; } catch (_) { req = null; } S.mktSeq = (S.mktSeq || 0) + 1; S.lastMkt = { ok: !!(res && res.ok) && !(j && j.error), status: res && res.status, j: j || null, req }; if (j && j.wallet) S.wallet = j.wallet; }
  const mktCard = (e) => ({ key: e.key, rarity: e.rarity, modifiers: e.mods || [] });
  const mktVerLabel = (e) => (e.mods && e.mods.length ? e.mods.map((x) => (x === 'foil' ? 'holo' : x)).join('+') : 'standard');
  // marginal leaderboard points the next copy of this exact print adds, given current owned copies; null when unknown
  function mktValue(e) {
    if (!S.colKnown || !S.own || !S.own.groups || !(e.rarity in BASE)) return null;
    const c = mktCard(e);
    const x = copyScore(c); if (!(x > 0)) return null;
    const g = marginalGain(S.own.groups.get(printKey(c)), x);
    return isFinite(g) ? g : null;
  }
  function mktBestPts() {
    const b = (window.__GDAO_TEST__ && window.__gdaoBestPts) || S.ptsChoice?.bestPts;
    return b > 0 && isFinite(b) ? b * packCal() : null;
  }
  // v12.1: pack predictor calibration. Realised pack points (the collection-score change of each open) / predicted EV of the pack that was opened, decayed
  // over ~500 opens. Used for every "what is a spare orb worth" test (gates, sale guarantees) once 15,000 orbs of opens are on record; clamped 0.5-1.0.
  const PCAL_LS = 'gdao:packcal:v1';
  function packCalMem() { if (!S.pcal) { let v = null; try { v = JSON.parse(localStorage.getItem(PCAL_LS) || 'null'); } catch (_) {} S.pcal = v && typeof v === 'object' && v.pred >= 0 ? v : { pred: 0, real: 0, orbs: 0 }; } return S.pcal; }
  function packCalAdd(orbs, predPpo, realPts) {
    if (!(orbs > 0) || !(predPpo > 0) || !Number.isFinite(realPts)) return;
    const m = packCalMem(), k = 0.998; m.pred = m.pred * k + orbs * predPpo; m.real = m.real * k + realPts; m.orbs = m.orbs * k + orbs;
    try { localStorage.setItem(PCAL_LS, JSON.stringify(m)); } catch (_) {}
  }
  function packCal() { if (cfg.packCal === false) return 1; const m = packCalMem(); return m.orbs >= 15000 && m.pred > 0 ? Math.max(0.5, Math.min(1, m.real / m.pred)) : 1; }
  // v12.1 dynamic Exchange gate: also >= 0.9 x the pts/orb the script really gets from Exchange + orders (ledger, >= 5,000 orbs on record).
  // With orders at their fill line earning more than cheap listings, a 0.45 listing would take orbs a better use is waiting for; if fills dry up the realised rate
  // and with it the gate fall back by themselves (never under 0.45 / 1.15 x best pack). Simulated: k 0.9 beat 0 / 0.7 / 0.8 in all three market cases.
  const EXCH_K = 0.9;
  // ...except when the regen part is already at the cap-guard line: then the orbs' next use is packs (~0.28), so the plain gate applies.
  // v12.1.1 (David, Dec 16 10 PM: "it visits the Exchange a lot and buys nothing - make sure the value it goes for is attainable"):
  // v12.1 held out for 0.9 x the realised pts/orb, but the realised rate only counts deals that were good enough to buy (survivorship) and it
  // summed every day on record, so the bar could sit above anything live supply offers. The bar is now the MARGINAL ATTAINABLE rate: rank the uses
  // that really exist - each buy-order spec at its fill line (capacity = its fills per hour while an order was up, last 24 h, small prior) and the
  // Exchange listings seen in the last 24 h (0.8 of their orbs, others buy too) - and fill this hour's orb income (regen + claim/24) from the top.
  // The rate where the income runs out is the bar; when nothing is attainable it falls to the pack test (1.15 x calibrated best pack, >= 0.45).
  // No fills / no supply for a day -> the bar decays to the pack test by itself (24 h windows).
  const ATT_WIN_MS = 24 * 3600e3, ATT_COVER = 0.8, ATT_PRIOR_FILLS = 0.5, ATT_PRIOR_H = 4, ATT_SUPPLY_LS = 'gdao:supply:v1', ATT_SUPPLY_MAX = 400;
  function attSupply() { if (!S.attSup) { let v = null; try { v = JSON.parse(localStorage.getItem(ATT_SUPPLY_LS) || 'null'); } catch (_) {} S.attSup = v && typeof v === 'object' ? v : {}; } return S.attSup; }
  function attSupplyNote(now = Date.now()) {   // every listing a visit sees, once per item+price, with its pts/orb for you at that time
    try {
      const m = S.mkt; if (!m || !S.colKnown || !S.own) return;
      const sup = attSupply(); let add = 0;
      for (const e of m.list.values()) {
        if (!(e.from > 0) || now - e.at > 5 * 60e3) continue;
        const k = e.item + '@' + e.from; if (sup[k]) continue;
        const marg = mktValue(e); if (marg == null || !(marg / e.from >= MKT_MIN_PPO)) continue;
        sup[k] = [now, e.from, Math.round(marg / e.from * 1000) / 1000]; add++;
      }
      if (add) { const ks = Object.keys(sup).filter((k) => now - sup[k][0] < ATT_WIN_MS).sort((a, b) => sup[b][0] - sup[a][0]).slice(0, ATT_SUPPLY_MAX); const o = {}; for (const k of ks) o[k] = sup[k]; S.attSup = o; localStorage.setItem(ATT_SUPPLY_LS, JSON.stringify(o)); S.attAt = 0; }
    } catch (_) {}
  }
  // fills per hour while an order of the spec was up (ordSeen: exposure intervals and fills of the last 24 h)
  function attOrderRate(sp, now = Date.now()) {
    const v = ordSeen(), ex = ((v.expo || {})[sp.id] || []).filter((x) => now - x[0] < ATT_WIN_MS), fl = (v.fills || []).filter((x) => now - x[0] < ATT_WIN_MS && x[1] === sp.id);
    const h = ex.reduce((a, x) => a + x[1], 0) / 3600e3, n = fl.reduce((a, x) => a + x[2], 0);
    return (n + ATT_PRIOR_FILLS) / (h + ATT_PRIOR_H);
  }
  function attOptions(now = Date.now()) {
    const out = [];
    if (cfg.orders !== false) for (const sp of ORD_SPECS) { if (ORD_RETIRED_IDS.includes(sp.id)) continue; const fp = ordFillPrice(sp, now), sc = ordScore(sp); if (fp > 0 && sc > 0) out.push({ src: sp.id, ppo: sc / fp, cap: attOrderRate(sp, now) * fp }); }
    const sup = attSupply();
    for (const k of Object.keys(sup)) { const x = sup[k]; if (now - x[0] < ATT_WIN_MS) out.push({ src: 'exchange', ppo: x[2], cap: (x[1] * ATT_COVER) / 24 }); }
    return out.sort((a, b) => b.ppo - a.ppo);
  }
  function attMarginal(now = Date.now()) {
    if (S.attAt && now - S.attAt < 10 * 60e3) return S.attM;
    const inc = (refillPerHour() || 1200) + REST_DAILY_ORBS / 24;
    let acc = 0, m = 0;
    for (const o of attOptions(now)) { acc += o.cap; if (acc >= inc) { m = o.ppo; break; } }
    S.attAt = now; S.attM = m; return m;
  }
  const ATT_K = 0.95;   // v12.2: 0.95 x the marginal attainable rate (sim: stall +27..+68, base flat)
  const mktNeedPpo = (best) => Math.max(MKT_MIN_PPO, MKT_EDGE * best, nearCap() ? 0 : ATT_K * attMarginal());
  // orbs that keep the buy orders the bar says are worth it funded (specs at or above the bar, better than the listing, not fully up): {need, ppo, id}
  function mktOrderReserve(now = Date.now(), ppo = 0) {
    if (cfg.orders === false) return null;
    const best = mktBestPts(), am = ATT_K * attMarginal(now);
    if (!(best > 0) || !(am > Math.max(MKT_MIN_PPO, MKT_EDGE * best))) return null;   // the bar is not binding: orbs are plentiful, nothing to protect
    const bar = am, m = S.mine, open = {}, v = ordSeen(), filled = new Set((v.fills || []).filter((x) => now - x[0] < ATT_WIN_MS).map((x) => x[1]));
    if (m && !m.bad && Array.isArray(m.open)) for (const o of m.open) { const s2 = ordSpecOf(o); const sp = s2 && ORD_SPECS.find((y) => ordSpecMatch(s2, y)); if (sp && o.side === 'buy') open[sp.id] = (open[sp.id] || 0) + Math.max(0, (Number(o.qty) || 0) - (Number(o.filled) || 0)); }
    let need = 0, lo = Infinity, id = '';
    for (const sp of ORD_SPECS) {
      if (ORD_RETIRED_IDS.includes(sp.id)) continue;   // v14.0.8
      const fp = ordFillPrice(sp, now), sc = ordScore(sp); if (!(fp > 0 && sc > 0)) continue;
      const q = sc / fp; if (q < bar || q <= ppo || !filled.has(sp.id)) continue;   // only specs that really filled in the last 24 h
      const miss = Math.max(0, sp.qmax - (open[sp.id] || 0)); if (!miss) continue;
      need += fp * miss; if (q < lo) { lo = q; id = sp.id; }
    }
    return need > 0 ? { need: need + ordKeep(), ppo: lo, id } : null;
  }
  const ORD_FILL_EVIDENCE_MS = 6 * 3600e3;
  function ordLastFill() { try { return Number(ordSeen().lastFill) || 0; } catch (_) { return 0; } }
  // ───── v10.5: save-for-target (David, Dec 15 2026: "I just want a point optimized script") ─────
  // A listing that passes the points rule but costs more than the wallet holds is "armed": paid opens pause and refill is saved
  // until balance ≥ price + keep. The cap-guard line is raised to price + keep (never above 4,850, so price + keep ≤ 4,850).
  // The buy itself is the normal v10.2 flow (fresh listing read through the Market UI, same price on the tile/button/confirm box,
  // fresh collection, fetch interlock). Abort → back to packs: listing gone/repriced/not visible, balance would reach 4,900 before
  // the buy, saving over 5 h of awake time, wallet/collection unknown, Exchange off or failing. The nightly rest does NOT abort: the
  // save carries over it (nothing is visited or bought during the rest) and the first thing after waking is a re-read + buy, else clear.
  const TGT_LS = 'gdao:tgt:v1', TGT_MAX_MS = 5 * 3600e3, TGT_REST_MARGIN = 3600e3, TGT_LINE_MAX = 4850, TGT_ABORT_BAL = 4900;
  const MKT_BIG = 3000, MKT_BIG_GAP = 0, MKT_BIG_LS = 'gdao:mktbig:v1';
  function mktBigAt() { if (S.mktBigAt == null) { let v = 0; try { v = Number(localStorage.getItem(MKT_BIG_LS)) || 0; } catch (_) {} S.mktBigAt = v; } return S.mktBigAt; }
  function mktBigSave(t) { S.mktBigAt = t; try { localStorage.setItem(MKT_BIG_LS, String(t)); } catch (_) {} }
  // v12 (item 9 fix): ANY POST /api/market/orders bumped S.mktSeq, so a manual Exchange sale (side 'sell') or your own manual order answering while the script
  // waited on its Buy click was taken as the script's buy -> 'bought' -> save cleared silently -> packs. Now the answer must be the kind of request the script sent.
  // kind 'item' = Exchange / save buy of one listing, 'spec' = rarity buy order. A body that can't be read keeps the old behaviour.
  function mktReqMatches(req, kind) {
    if (!req || typeof req !== 'object') return true;
    if (req.side != null && req.side !== 'buy') return false;
    if (kind === 'item') return req.item != null && !req.spec;
    if (kind === 'spec') return !req.item && !!req.spec;
    return true;
  }
  function mktKeep() { return MKT_RESERVE + ((packInfo(S.ptsChoice?.id) || {}).price || 75); }
  function tgtMaxPrice() { const keep = mktKeep(); return Math.min(MKT_PER_BUY_MAX, orbCap() - keep, TGT_LINE_MAX - keep); }
  // awake time spent saving: rest hours (t.restMs, plus a rest in progress since t.restFrom) are not counted
  function tgtAwakeMs(t, now = Date.now()) { return now - t.armedAt - (Number(t.restMs) || 0) - (t.restFrom > 0 ? Math.max(0, now - t.restFrom) : 0); }
  const TGT_HARD_MS = 20 * 3600e3, TGT_WAKE_MS = 15 * 60e3;
  // v11.6: tgtSaneWhy() gives the reason a stored/armed save is not usable ('' = fine); tgtSane() keeps its old contract (the save, or null)
  function tgtSaneWhy(t, now = Date.now()) {
    if (!t || typeof t !== 'object' || typeof t.item !== 'string' || !(t.price > 0) || !(t.keep > 0) || !(t.armedAt > 0)) return 'the saved target is malformed';
    if (t.restMs != null && !(Number(t.restMs) >= 0)) return 'the saved rest time is malformed';
    if (t.restFrom != null && t.restFrom !== 0 && !(t.restFrom >= t.armedAt - 60e3 && t.restFrom <= now + 60e3)) return 'the saved rest start is malformed';
    if (t.armedAt > now + 60e3) return 'armed in the future (clock changed)';
    if (now - t.armedAt > TGT_HARD_MS) return 'armed more than ' + Math.round(TGT_HARD_MS / 3600e3) + ' h ago';
    if (tgtAwakeMs(t, now) > TGT_MAX_MS) return 'saving ran over 5 h';
    if (!Array.isArray(t.mods) || !(t.rarity in BASE)) return 'the saved card version is unknown';
    return '';
  }
  function tgtSane(t, now = Date.now()) { return tgtSaneWhy(t, now) ? null : t; }
  // v11.6: a stored save that cannot be loaded after a page reload used to vanish without a trace; it is now logged with its reason and removed
  function tgtLoad() {
    let raw = null; try { raw = JSON.parse(localStorage.getItem(TGT_LS) || 'null'); } catch (_) { raw = undefined; }
    if (raw == null && raw !== undefined) return null;
    const why = raw === undefined ? 'the saved target could not be read' : tgtSaneWhy(raw);
    if (!why) { S.tgtShadow = JSON.parse(JSON.stringify(raw)); return raw; }
    log('save dropped: ' + why + ' (' + ((raw && raw.name) || '?') + ', saved at ' + ((raw && raw.price) || '?') + ') — found after a page reload');
    S.tgtLast = { name: (raw && raw.name) || '?', why, at: Date.now() };
    try { localStorage.removeItem(TGT_LS); } catch (_) {}
    return null;
  }
  function tgtSave() { try { if (S.tgt) { localStorage.setItem(TGT_LS, JSON.stringify(S.tgt)); S.tgtShadow = JSON.parse(JSON.stringify(S.tgt)); } else localStorage.removeItem(TGT_LS); } catch (_) {} }
  function tgtInit() { if (S.tgt === undefined) S.tgt = tgtLoad(); return S.tgt; }
  const tgtNeed = (t = S.tgt) => (t ? t.price + Math.max(t.keep, mktKeep()) : Infinity);
  function tgtLine() { return S.tgt ? Math.min(TGT_LINE_MAX, tgtNeed()) : 0; }
  function tgtFunded() { const t = S.tgt, b = balance(); return !!t && b != null && b >= tgtNeed(t); }
  // true when the nightly rest is on and starts within ms (or has started)
  function restWithin(ms, now = Date.now()) {
    if (!(restPct() > 0)) return false;
    if (restActive(now)) return true;
    try {
      const { list } = nightRestWindowsUtc(now);
      const done = (S.rest && S.rest.doneWins) || {};
      return list.some((w) => !done[w.key] && w.endAt > now && w.startAt - now < ms);
    } catch (_) {
      const r = S.rest; return !!r && r.state === 'planned' && r.startAt > 0 && r.startAt - now < ms;
    }
  }
  // called on every rest tick (and when visits are held back because the rest is about to start): remember when the rest began
  function tgtRestMark(now = Date.now()) { const t = tgtInit(); if (t && !(t.restFrom > 0)) { t.restFrom = now; t.fundedAt = 0; tgtSave(); mktNote('nightly rest: keeping the save for ' + t.name + ' — no visits until it ends'); } }
  function tgtDisarm(why, { cool = true } = {}) {
    const t = S.tgt; if (!t) return;
    S.tgt = null; S.tgtShadow = null; tgtSave();
    if (cool) { (S.tgtCool || (S.tgtCool = {}))[t.item] = Date.now() + 2 * 3600e3; S.tgtArmAfter = Date.now() + rnd(10, 25) * 60e3; }
    S.tgtLast = { name: t.name, why, at: Date.now() };
    if (why !== 'bought') log('save dropped: ' + why + ' (' + t.name + ', saved at ' + t.price + ')');   // v10.6.1: the exact reason, always
    else log('save done: bought ' + t.name + ' (saved at ' + t.price + ')');   // v11.6: every outcome of an armed save has a console line
    mktNote((why === 'bought' ? 'save done: ' : 'save stopped (' + why + '): ') + t.name + ' — back to packs');
  }
  // the abort rules; returns the reason it disarmed, '' if still armed (or nothing armed)
  function tgtCheck(now = Date.now()) {
    const t = tgtInit(); if (!t) return '';
    let why = '';
    if (cfg.market && restWithin(0, now) && tgtSane(t, now)) { tgtRestMark(now); return ''; }   // rest: keep it, do nothing
    if (t.restFrom > 0) {   // just woke up: the first action is a re-read of the listing (and the buy) on the Exchange
      t.restMs = (Number(t.restMs) || 0) + Math.max(0, now - t.restFrom); t.restFrom = 0; t.wake = true; t.wakeAt = now; t.fundedAt = 0;
      S.mktNextAt = 0; tgtSave(); mktNote('awake after the nightly rest: re-checking ' + t.name + ' at ' + t.price + ' first');
    }
    const b = balance();
    if (b != null && t.nullSince) { t.nullSince = 0; tgtSave(); }
    if (!cfg.market) why = 'Exchange buys switched off';
    else if (!tgtSane(t, now)) why = 'saving ran over 5 h';
    else if (t.wake && now - (t.wakeAt || now) > TGT_WAKE_MS) why = 'no Exchange visit right after the rest';
    else if (b == null) { if (!t.nullSince) { t.nullSince = now; tgtSave(); } if (now - t.nullSince > 5 * 60e3) why = 'balance unknown for 5 min'; else return ''; }   // v10.6.1: a wallet that has not loaded yet (reload) is not a reason to drop
    else if (!S.colKnown) why = 'collection unknown';
    else if (mktDay().fails >= 3) why = 'Exchange visits failing';
    else if (t.src === 'auction' && !(Number(t.endsAt) - aucNow() > 10 * 60e3)) why = 'the auction ends too soon';
    else if (!(tgtNeed(t) <= Math.min(orbCap(), TGT_LINE_MAX))) why = 'price + keep above the safe line';
    else if (!t.wake) {   // after the rest the balance sits near the cap on purpose: the immediate buy (or clearing) handles it
      const rate = refillPerHour();
      if (t.src === 'auction' && tgtFunded() && !t.fundedAt) { t.fundedAt = now; tgtSave(); S.aucNextAt = Math.min(S.aucNextAt || Infinity, now + rnd(40e3, 150e3)); }   // v10.6: funded → bought on the next auction visit (≤2.5 min)
      const horizon = (tgtFunded() ? Math.max(0, ((t.src === 'auction' ? S.aucNextAt : S.mktNextAt) || now) - now) : 0) + 2 * 60e3;
      if (b + rate * horizon / 3600e3 >= TGT_ABORT_BAL) why = 'balance would reach ' + TGT_ABORT_BAL + ' before the buy';
    }
    if (why) tgtDisarm(why);
    return why;
  }
  // can this listing be saved for? (passes every rule except today's balance)
  // v11.6: an armed save is re-checked FIRST whenever the balance or the collection changes (a manual sale, a refill burst, a trade, another tab), before any sell / Exchange visit / pack pick.
  //  - the save vanished without tgtDisarm (the one path that never logged): put it back and log it, so it is bought or dropped with a reason
  //  - balance or collection changed: re-evaluate the stored listing against the new collection with the Exchange's own rule; if it fails, drop it with the exact reason (logged);
  //    if it passes and the wallet now covers price + reserve, pull the Exchange visit forward so it is bought before any pack opens (paid opens stay blocked while a save is armed)
  // true while an Exchange save is armed and still valid: no paid pack may open (the buy comes first)
  function tgtBlocksOpen() { return !!S.tgt && !tgtCheck(); }
  function tgtSig() { const b = balance(); return [b == null ? '?' : Math.floor(b), S.colAt || 0, S.ownedCards ? S.ownedCards.length : -1].join('|'); }
  function tgtOnChange(now = Date.now()) {
    if (!S.tgt && S.tgtShadow) {   // vanished without a reason
      const sh = S.tgtShadow; sh.restores = (sh.restores || 0) + 1;
      if (sh.restores <= 2 && !tgtSaneWhy(sh, now)) { S.tgt = JSON.parse(JSON.stringify(sh)); S.tgtShadow = JSON.parse(JSON.stringify(sh)); tgtSave(); log('save lost without a reason - restored: ' + sh.name + ' at ' + sh.price + ' (re-checking it now)'); }
      else { S.tgtShadow = null; log('save dropped: lost without a reason (' + sh.name + ', saved at ' + sh.price + ')'); S.tgtLast = { name: sh.name, why: 'lost without a reason', at: now }; }
    }
    const t = S.tgt; if (!t) { S.tgtSigLast = null; return ''; }
    const sig = tgtSig(); if (S.tgtSigLast === sig) return ''; const prev = S.tgtSigLast; S.tgtSigLast = sig;
    if (prev == null) return '';   // first look after arming / loading: nothing changed yet
    const b = balance(), need = tgtNeed(t);
    log('save re-check for ' + t.name + ': balance/collection changed (' + prev + ' → ' + sig + '), wallet ' + (b == null ? '?' : Math.floor(b)) + ' / needs ' + need);
    if (!cfg.market) { tgtDisarm('Exchange buys switched off'); return 'off'; }
    const e = S.mkt && S.mkt.list && S.mkt.list.get(t.item);
    if (e && e.at >= (t.armedAt || 0) && now - e.at <= MKT_LIST_MAX_AGE && S.colKnown && S.own) {
      const rv = mktEval(e, t.price, now, { arm: true });
      if (!rv.ok) { tgtDisarm('collection or balance changed: ' + rv.why); return 'dropped'; }
      t.marg = rv.marg; t.ppo = rv.ppo; t.need = rv.need; t.best = rv.best; tgtSave();
    }
    if (b != null && b >= need) {
      if (!t.fundedAt) { t.fundedAt = now; tgtSave(); }
      const at = now + rnd(15e3, 60e3);
      if (t.src === 'auction') S.aucNextAt = Math.min(S.aucNextAt || Infinity, at); else S.mktNextAt = Math.min(S.mktNextAt ?? Infinity, at);
      mktNote('funded now (' + Math.floor(b) + ' ≥ ' + need + '): buying ' + t.name + ' on the next Exchange visit, before any pack opens');
    }
    return 'checked';
  }
  function tgtArmEval(e, now = Date.now()) {
    const v = mktEval(e, e && e.from, now, { arm: true });
    if (!v.ok) return v;
    const no = (why) => ({ ...v, ok: false, why });
    const keep = mktKeep(), price = e.from, needBal = price + keep, b = balance(), rate = refillPerHour();
    if (price > tgtMaxPrice()) return no('price ' + price + ' above the save limit ' + tgtMaxPrice());
    if (b == null) return no('balance unknown');
    if (!(rate > 0)) return no('refill rate unknown');
    if (S.tgtCool && S.tgtCool[e.item] > now) return no('stopped saving for it recently');
    const fundMs = Math.max(0, needBal - b) / rate * 3600e3;
    if (restWithin(0, now)) return no('nightly rest');
    const toRest = restPct() > 0 && S.rest && S.rest.state === 'planned' && S.rest.startAt > now ? S.rest.startAt - now : Infinity;
    const carries = fundMs >= toRest;   // cannot be funded before the rest: it carries over and is bought on waking
    const awakeFund = Math.min(fundMs, toRest);
    if (awakeFund > TGT_MAX_MS - 20 * 60e3) return no('would take ' + fmtDur(fundMs) + ' to save');
    if (toRest < TGT_REST_MARGIN && !carries) return no('would be bought right before the nightly rest');
    const buyIn = carries ? toRest : fundMs;
    if (price >= MKT_BIG && mktBigAt() + MKT_BIG_GAP > now + buyIn) return no('one 3,000+ buy per 2 h');
    if (b + rate * 2 / 60 >= TGT_ABORT_BAL) return no('balance already near ' + TGT_ABORT_BAL);
    return { ...v, ok: true, why: 'ok', keep, needBal, fundMs, carries };
  }
  function tgtArm(e, v) {
    S.tgt = { item: e.item, key: e.key, name: e.name, rarity: e.rarity, mods: e.mods.slice(), price: e.from, marg: v.marg, ppo: v.ppo, need: v.need, best: v.best, keep: v.keep, armedAt: Date.now(), bal0: balance() };
    tgtSave();
    mktNote('saving for ' + e.name + ' [' + e.rarity + ' ' + mktVerLabel(e) + '] at ' + e.from + ' orbs (' + v.marg.toFixed(0) + ' pts, ' + v.ppo.toFixed(2) + ' pts/orb vs best pack ' + v.best.toFixed(2) + ') — paid opens paused until ' + v.needBal + ' orbs (~' + fmtDur(v.fundMs) + ')' + (v.carries ? '; carries over the nightly rest, bought on waking if still listed' : ''));
  }
  // the single decision function: {ok, why, marg, ppo, need, best}
  // v12.6.7 (David, Dec 17 6:13 PM): auction + Exchange buying wait for buy orders unless regen orbs are minutes from the 5,000 cap,
  // and never buy below BUY_FLOOR_PPO pts/orb (the cap sweep used to take anything above the ~0.40 pack floor; near the cap the gate fell to ~0.45).
  const EX_NORMAL_FLOOR_PPO = 1.35;   // v14.6.0: aligned with buy-order floor (fixes 1.45 instant vs 1.30 order inversion)
  // ───── v14.6.0: Unified Orb Pressure & Dynamic Profitable Floor (1.35 baseline, relaxing to 1.30 at regen >= 4,000 day / >= 3,800 night; 1.20 overflow-only) ─────
  const DYN_FLOOR_HI = 1.35, DYN_FLOOR_RELAX = 1.30, DYN_FLOOR_LO = 1.20, ORB_PRESSURE_LO = 2600, ORB_PRESSURE_MARGIN = 300;
  const DYN_RELAX_DAY_REGEN = 4000, DYN_RELAX_NIGHT_REGEN = 3800;
  const OVF_NONREG_ALLOW = 600;   // v14.1.0: small non-regen dust (<= 600o) does not disable overflow when pure regen is at cap
  function orbPressure(now = Date.now()) {
    try {
      const free = ordFreeBal();
      const bal = balance(), reg = regenBal(bal);
      const b = Math.max(free != null && isFinite(free) ? free : 0, reg != null && isFinite(reg) ? reg : (bal != null && isFinite(bal) ? bal : 0));   // v14.3.0: cap-blindness fix
      if (b == null || !isFinite(b)) return 0;
      const wake = nlOvfWake(now);
      const hi = Math.max(ORB_PRESSURE_LO + 200, wake - ORB_PRESSURE_MARGIN);
      if (b <= ORB_PRESSURE_LO) return 0;
      if (b >= hi) return 1;
      return Math.max(0, Math.min(1, (b - ORB_PRESSURE_LO) / (hi - ORB_PRESSURE_LO)));
    } catch (_) { return 0; }
  }
  function dynNormalFloor(now = Date.now()) {
    try {
      if (overflowRelaxActive(now) || capSweepMode(now)) {
        const p = orbPressure(now);
        const f = Math.round((DYN_FLOOR_RELAX - p * (DYN_FLOOR_RELAX - DYN_FLOOR_LO)) * 100) / 100;
        return Math.max(DYN_FLOOR_LO, Math.min(DYN_FLOOR_RELAX, f));
      }
      const bal = balance(), reg = bal != null ? regenBal(bal) : null;
      const relaxStart = ovfTodNight(now) ? DYN_RELAX_NIGHT_REGEN : DYN_RELAX_DAY_REGEN;
      if (reg == null || !isFinite(reg) || reg < relaxStart) return DYN_FLOOR_HI;
      const wake = Math.max(relaxStart + 100, nlOvfWake(now));
      const t = Math.max(0, Math.min(1, (reg - relaxStart) / (wake - relaxStart)));
      const f = Math.round((DYN_FLOOR_HI - t * (DYN_FLOOR_HI - DYN_FLOOR_RELAX)) * 100) / 100;
      return Math.max(DYN_FLOOR_RELAX, Math.min(DYN_FLOOR_HI, f));
    } catch (_) { return DYN_FLOOR_HI; }
  }   // v14.0.0 (David): normal Exchange & Auction Buy-Now floor (protects normal & non-regen orbs for 1.30+ buy orders & 1.35+ snipes)
  const BUY_FLOOR_PPO = 0.70;
  function buyWaitForCap(now = Date.now()) { try { return !(mfCapImminent() || capSweepMode(now) || overflowRelaxActive(now)); } catch (_) { return true; } }
  // ───── v14.0.0 cap-scare / overflow-regen relaxation (David: 1.30/O normal; drop to 0.70/O only within 500 of the 5,000 regen cap) ─────
  // Active while regen orbs are near the 5,000 cap: starts at regen >= 4,500 (or during a cap sweep), stays on until regen <= 4,000.
  // A relaxed purchase must be paid entirely from overflow regen orbs: no uncapped orbs (sales / claim) in the wallet, and
  // price <= regen - 4,000, so regen never drops below 4,000 because of a relaxed buy. Once regen <= 4,000, snaps back to 1.30/O.
  // If stuck near the cap, dynamically steps down 0.70 -> 0.65 -> 0.58 -> 0.50 (hard min 0.65) using passive market-depth & ET-hour learning.
  const OVF_FLOOR_PPO = 0.70, OVF_WAKE = 4500, OVF_SLEEP = 4000, OVF_HARD_MIN_PPO = 0.65;   // v14.0.5 legacy values (kept for reference); v14.0.6 uses the time-of-day baselines below
  // v14.0.6 time-of-day overflow baselines (ET): day 07:00-21:59 on >= 4,700 / off <= 4,500; night 22:00-06:59 on >= 4,200 / off <= 4,000
  const OVF_DAY_WAKE = 4700, OVF_DAY_SLEEP = 4500, OVF_NIGHT_WAKE = 4200, OVF_NIGHT_SLEEP = 4000;
  function ovfTodNight(now = Date.now()) { try { return nlIsNight(now); } catch (_) { return false; } }
  function ovfTodWake(now = Date.now()) { return ovfTodNight(now) ? OVF_NIGHT_WAKE : OVF_DAY_WAKE; }
  function ovfTodSleep(now = Date.now()) { return ovfTodNight(now) ? OVF_NIGHT_SLEEP : OVF_DAY_SLEEP; }
  const OVF_STAGES = [
    { base: 0.70, min: 0.70, regen: 4500, stuck: 0 },
    { base: 0.70, min: 0.65, regen: 4750, stuck: 10 * 60e3 },
    { base: 0.65, min: 0.65, regen: 4920, stuck: 20 * 60e3 },
  ];
  const OVF_DEPTH_LS = 'gdao:ovf-depth:v1', OVF_DEPTH_WIN = 60 * 60e3, OVF_DEPTH_MAX = 60, OVF_DEPTH_MIN_SCANS = 6, OVF_DEPTH_GAP = 20e3;
  function overflowRelaxActive(now = Date.now()) {
    try {
      const rb = regenBal(balance()); if (rb == null) return false;
      if (rb <= nlOvfSleep(now)) { S.ovfRelaxOn = false; S.ovfOnAt = 0; S.ovfLastBuyAt = 0; return false; }
      if (rb >= nlOvfWake(now) || capSweepMode(now)) S.ovfRelaxOn = true;
      const on = !!S.ovfRelaxOn;
      if (on && !(S.ovfOnAt > 0)) S.ovfOnAt = now;
      return on;
    } catch (_) { return false; }
  }
  function overflowRelaxBudget() {
    const b = balance(); if (b == null) return 0;
    const rb = regenBal(b); if (rb == null) return 0;
    if (b - rb > OVF_NONREG_ALLOW) return 0;   // v14.1.0: large non-regen balance handled by normal >=1.20/O spenders; <= 600o dust does not block overflow
    if (capPinnedActive()) {   // v14.0.5: pinned at the cap - lift the regen - sleep cap, keep only the largest single open order
      const rs = ordReserveOverflow();
      if (rs != null) return Math.max(0, rb - rs);
    }
    return Math.max(0, rb - Math.min(nlOvfSleep(), 4000));   // v14.5.0 (H1): decouple overflow per-buy budget from 4,500 hysteresis-off line
  }
  // ── v14.0.5: cap-pinned overflow rule ──
  // Active only when regen >= 4,950 (of 5,000) AND the wallet is pure regen (balance - regen <= 0), and never during Nightly Rest.
  const CAP_PINNED_REGEN = 4950, CAP_PINNED_FLOOR_MAX = 0.58, CAP_PINNED_FLOOR_MIN = 0.50;
  function capPinnedActive(now = Date.now()) {
    try {
      if (restActive(now)) return false;
      const b = balance(); if (b == null) return false;
      const rb = regenBal(b); if (rb == null || !(rb >= CAP_PINNED_REGEN)) return false;
      if (b - rb > OVF_NONREG_ALLOW) return false;   // v14.1.0: large non-regen balance present (<= 600o dust does not block cap-pinned)
      return true;
    } catch (_) { return false; }
  }
  // v14.0.4 relaxed floor, capped at 0.58 when pinned; never below 0.50 unless Night Learning's cap emergency (L2/L3, regen >= 4,850) allows 0.40
  function capPinnedFloor(now = Date.now()) {
    const base = Math.max(nlOvfHardMin(now), ovfDynamicFloor(now));
    try {
      if (!capPinnedActive(now)) return base;
      const a = nlAdjust(now);
      let emerg = false;
      if (a.active && a.emergency) { const rb = regenBal(balance()); emerg = rb != null && rb >= NL_EMERG_REGEN; }
      const lo = emerg ? NL_EMERG_FLOOR : CAP_PINNED_FLOOR_MIN;
      const f = Math.max(lo, Math.min(base, CAP_PINNED_FLOOR_MAX));
      return Math.round(f * 100) / 100;
    } catch (_) { return base; }
  }
  function capPinnedBudget() { try { const rb = regenBal(balance()), rs = ordReserveOverflow(); if (rb == null || rs == null) return null; return Math.max(0, rb - rs); } catch (_) { return null; } }
  function capPinnedDiag(now = Date.now()) {
    try {
      if (!capPinnedActive(now)) return '';
      const rs = ordReserveOverflow(), b = capPinnedBudget();
      return ' | cap-pinned ACTIVE (regen >= ' + CAP_PINNED_REGEN + ', pure regen): per-buy budget ' + (b != null ? Math.round(b).toLocaleString() : '?') + 'o (regen - largest single open order ' + (rs != null ? Math.round(rs).toLocaleString() : '?') + 'o), floor ' + capPinnedFloor(now).toFixed(2) + ' pts/o, unfilled-order reserve skipped';
    } catch (_) { return ''; }
  }
  function overflowRelaxOk(price, now = Date.now()) {
    if (!(price > 0 && overflowRelaxActive(now) && price <= overflowRelaxBudget())) return false;
    try {   // v14.4.4: an overflow / cap-pinned buy must leave the wallet able to fund a missing leg-icon order (price + reserve)
      const liRes = legIconReserve(now);
      if (liRes > 0) { const b = balance(); if (b == null || b - price < liRes + ordKeep()) return false; }
    } catch (_) {}
    return true;
  }
  // ── v13.3.2 passive market-depth learner (zero extra API calls: fed only by Exchange / auction list responses already received) ──
  function ovfDepthMem() {
    if (!S.ovfDepth) {
      let v = null; try { v = JSON.parse(localStorage.getItem(OVF_DEPTH_LS) || 'null'); } catch (_) {}
      S.ovfDepth = v && typeof v === 'object' ? { obs: Array.isArray(v.obs) ? v.obs.filter((o) => o && o.t > 0 && o.b >= 0).slice(-OVF_DEPTH_MAX) : [], buys: Array.isArray(v.buys) ? v.buys.slice(-40) : [], hours: ovfHoursLoad(v.hours) } : { obs: [], buys: [], hours: {} };   // v13.3.3: hours (absent in v13.3.2 data -> {})
      if (!S.ovfDepth.hours) S.ovfDepth.hours = {};
    }
    return S.ovfDepth;
  }
  function ovfDepthSave() { try { localStorage.setItem(OVF_DEPTH_LS, JSON.stringify(ovfDepthMem())); } catch (_) {} }
  function ovfDepthTrim(now) { const m = ovfDepthMem(); m.obs = m.obs.filter((o) => now - o.t <= OVF_DEPTH_WIN && o.t <= now + 60e3).slice(-OVF_DEPTH_MAX); return m; }
  // one observation per scan page: best = highest pts/orb of a valid plain listing in that response
  function ovfDepthNote(src, best, n, now = Date.now()) {
    try {
      best = Number(best) || 0; if (!(best >= 0) || !isFinite(best)) best = 0;
      best = Math.round(Math.min(best, 20) * 1000) / 1000;
      const m = ovfDepthTrim(now), last = m.obs[m.obs.length - 1];
      if (last && last.s === src && now - last.t < OVF_DEPTH_GAP) { last.b = Math.max(last.b, best); last.n = (last.n || 0) + (n || 0); try { ovfHourNoteSample(src, best, now, true); } catch (_) {} }   // v13.3.3
      else { m.obs.push({ t: now, s: src, b: best, n: n || 0 }); try { ovfHourNoteSample(src, best, now, false); } catch (_) {} }
      m.obs = m.obs.slice(-OVF_DEPTH_MAX);
      try { nlNoteSupply(best, now); } catch (_) {}
      ovfDepthSave();
    } catch (_) {}
  }
  function ovfDepthScanExchange() {
    try {
      const m = S.mkt; if (!m || !S.colKnown || !S.own) return;
      const at = m.at || 0; let best = 0, n = 0;
      for (const e of m.list.values()) {
        if (!(e.at >= at) || !(e.from > 0)) continue;
        const v = mktValue(e); if (!(v > 0)) continue;
        n++; const ppo = v / e.from; if (ppo > best) best = ppo;
      }
      if (n > 0 || m.list.size >= 0) ovfDepthNote('x', best, n);
    } catch (_) {}
  }
  function ovfDepthScanAuction() {
    try {
      const m = S.auc; if (!m || !S.colKnown || !S.own) return;
      const at = m.at || 0; let best = 0, n = 0;
      for (const e of m.list.values()) {
        if (!(e.at >= at)) continue;
        const x = aucBnEntry(e); if (!x || !(x.from > 0)) continue;
        const v = mktValue(x); if (!(v > 0)) continue;
        n++; const ppo = v / x.from; if (ppo > best) best = ppo;
      }
      ovfDepthNote('a', best, n);
    } catch (_) {}
  }
  function ovfDepthNoteBuy(price, ppo, where, now = Date.now()) {
    try { const m = ovfDepthMem(); m.buys.push({ t: now, p: Math.round(price), ppo: Math.round((ppo || 0) * 1000) / 1000, w: where }); m.buys = m.buys.slice(-40); try { ovfHourNoteFill(ppo, now); } catch (_) {} ovfDepthSave(); } catch (_) {}   // v13.3.3 hour fill record
  }
  // ── v13.3.3 per-ET-hour passive clearing & fill-velocity tracker (stored inside gdao:ovf-depth:v1 as "hours"; zero extra API calls) ──
  const OVF_HOUR_WIN = 7 * 24 * 60 * 60e3, OVF_HOUR_S_MAX = 40, OVF_HOUR_F_MAX = 20, OVF_HOUR_MIN = 6;
  function ovfHoursLoad(h) {
    const out = {};
    try {
      if (!h || typeof h !== 'object') return out;
      for (let k = 0; k < 24; k++) {
        const b = h[String(k)]; if (!b || typeof b !== 'object') continue;
        out[String(k)] = {
          s: Array.isArray(b.s) ? b.s.filter((o) => o && o.t > 0 && o.b >= 0).slice(-OVF_HOUR_S_MAX) : [],
          f: Array.isArray(b.f) ? b.f.filter((o) => o && o.t > 0).slice(-OVF_HOUR_F_MAX) : [],
        };
      }
    } catch (_) {}
    return out;
  }
  function ovfEtHour(now = Date.now()) {
    try { return Math.floor(dayRestEtParts(now).minOfDay / 60) % 24; }
    catch (_) { return new Date(now).getHours(); }
  }
  function ovfHourBucket(h, create = false) {
    const m = ovfDepthMem(); if (!m.hours || typeof m.hours !== 'object') m.hours = {};
    const k = String(h);
    if (!m.hours[k] && create) m.hours[k] = { s: [], f: [] };
    const b = m.hours[k];
    if (b) { if (!Array.isArray(b.s)) b.s = []; if (!Array.isArray(b.f)) b.f = []; }
    return b || null;
  }
  function ovfHourPrune(b, now) {
    if (!b) return b;
    const keep = (o) => o && now - o.t <= OVF_HOUR_WIN && o.t <= now + 60e3;
    b.s = b.s.filter(keep).slice(-OVF_HOUR_S_MAX);
    b.f = b.f.filter(keep).slice(-OVF_HOUR_F_MAX);
    return b;
  }
  // one best-seen pts/orb sample per scan page; a 20s same-source merge updates the matching sample instead of adding one
  function ovfHourNoteSample(src, best, now = Date.now(), merged = false) {
    const h = ovfEtHour(now), b = ovfHourPrune(ovfHourBucket(h, true), now);
    const bs = Math.round(Math.max(0, Number(best) || 0) * 1000) / 1000;
    if (merged) {
      for (let i = b.s.length - 1; i >= 0; i--) if (b.s[i].s === src) { b.s[i].b = Math.max(b.s[i].b, bs); return; }
      // merged scan whose bucket sample is gone (hour rollover / prune): look in the previous hour bucket
      const pb = ovfHourBucket((h + 23) % 24, false);
      if (pb) for (let i = pb.s.length - 1; i >= 0; i--) if (pb.s[i].s === src) { pb.s[i].b = Math.max(pb.s[i].b, bs); return; }
    }
    b.s.push({ t: now, s: src, b: bs });
    b.s = b.s.slice(-OVF_HOUR_S_MAX);
  }
  // waitMs = how long overflow had been active (since activation or the previous overflow buy) before this buy filled
  function ovfHourNoteFill(ppo, now = Date.now()) {
    let waitMs = 0;
    try {
      const since = Math.max(S.ovfOnAt || 0, S.ovfLastBuyAt || 0);
      if (S.ovfRelaxOn && since > 0 && now >= since) waitMs = now - since;
    } catch (_) {}
    const b = ovfHourPrune(ovfHourBucket(ovfEtHour(now), true), now);
    b.f.push({ t: now, ppo: Math.round((Number(ppo) || 0) * 1000) / 1000, waitMs: Math.round(waitMs) });
    b.f = b.f.slice(-OVF_HOUR_F_MAX);
  }
  function ovfMedian(a) {
    if (!a.length) return null;
    const x = a.slice().sort((p, q) => p - q), n = x.length;
    return n % 2 ? x[(n - 1) / 2] : (x[n / 2 - 1] + x[n / 2]) / 2;
  }
  // stats for one ET hour: line = 75th percentile of best-seen pts/orb (clamped [0.50, 0.85]), median fill wait / fill ppo
  function ovfHourStats(h, now = Date.now()) {
    const b = ovfHourPrune(ovfHourBucket(h, false), now);
    const s = b ? b.s : [], f = b ? b.f : [];
    const n = s.length;
    let line = null, p75 = null;
    if (n) {
      const a = s.map((o) => o.b).sort((x, y) => x - y);
      p75 = a[Math.min(a.length - 1, Math.floor(0.75 * (a.length - 1) + 0.5))];
      line = Math.max(OVF_HARD_MIN_PPO, Math.min(OVF_FLOOR_PPO, p75));
    }
    return { h, n, line, p75, fills: f.length, medWaitMs: ovfMedian(f.map((o) => Math.max(0, o.waitMs || 0))), medFillPpo: ovfMedian(f.map((o) => o.ppo || 0)) };
  }
  function ovfHourLine(now = Date.now()) { return ovfHourStats(ovfEtHour(now), now); }
  // learned line: 75th percentile of the best pts/orb seen per recent scan, clamped [0.50, 0.85]
  function ovfLearnedLine(now = Date.now()) {
    const obs = ovfDepthTrim(now).obs;
    const n = obs.length;
    if (!n) return { line: null, n: 0, rates: null };
    const a = obs.map((o) => o.b).sort((x, y) => x - y);
    const p75 = a[Math.min(a.length - 1, Math.floor(0.75 * (a.length - 1) + 0.5))];
    const rate = (th) => obs.filter((o) => o.b >= th - 1e-9).length / n;
    return { line: Math.max(OVF_HARD_MIN_PPO, Math.min(OVF_FLOOR_PPO, p75)), n, p75, rates: { b80: rate(0.80), b70: rate(0.70), b60: rate(0.60), b50: rate(0.50) } };
  }
  function ovfStuckMs(now = Date.now()) {
    if (!S.ovfRelaxOn || !(S.ovfOnAt > 0)) return 0;
    return Math.max(0, now - Math.max(S.ovfOnAt, S.ovfLastBuyAt || 0));
  }
  function ovfStage(now = Date.now()) {
    let rb = 0; try { rb = regenBal(balance()) || 0; } catch (_) {}
    const stuck = ovfStuckMs(now);
    let st = 0;
    for (let i = 1; i < OVF_STAGES.length; i++) if (rb >= OVF_STAGES[i].regen || stuck >= OVF_STAGES[i].stuck) st = i;
    return st;
  }
  function ovfDynamicFloor(now = Date.now()) {
    try {
      const st = ovfStage(now), S0 = OVF_STAGES[st];
      if (st >= 3) return OVF_HARD_MIN_PPO;
      let f = S0.base;
      const L = ovfLearnedLine(now);
      const H = ovfHourLine(now);   // v13.3.3 current ET hour
      const rOk = L.n >= OVF_DEPTH_MIN_SCANS && L.line != null, hOk = H.n >= OVF_HOUR_MIN && H.line != null;
      let learned = null;
      if (rOk && hOk) learned = 0.65 * L.line + 0.35 * H.line;
      else if (rOk) learned = L.line;
      else if (hOk) learned = H.line;   // e.g. right after waking / overflow start, before 6 recent scans
      if (learned != null && learned < f) f = Math.max(S0.min, learned);
      return nlOvfFloor(Math.round(Math.max(OVF_HARD_MIN_PPO, Math.min(S0.base, f)) * 100) / 100, now);
    } catch (_) { return OVF_FLOOR_PPO; }
  }
  function ovfDiagLine(now = Date.now()) {
    try {
      const on = overflowRelaxActive(now), rb = regenBal(balance()), L = ovfLearnedLine(now), st = ovfStage(now);
      const pct = (x) => Math.round(x * 100) + '%';
      const r = L.rates;
      const buys = ovfDepthMem().buys.length;
      return `Ex/BN Floors: normal ${dynNormalFloor(now).toFixed(2)} pts/o (1.45->1.40) | overflow ${ovfDynamicFloor(now).toFixed(2)} pts/o (base ${OVF_FLOOR_PPO.toFixed(2)}, stage ${st}, hard min ${nlOvfHardMin(now).toFixed(2)}) | overflow ${on ? 'ACTIVE' : 'off'} (on >= ${nlOvfWake(now)}, off <= ${nlOvfSleep(now)}; ${ovfTodNight(now) ? 'night' : 'day'} ET) | regen ${rb != null ? Math.round(rb).toLocaleString() : '?'} | stuck ${Math.round(ovfStuckMs(now) / 60e3)}m | learned depth ${L.line != null ? L.line.toFixed(2) : '-'} (${L.n} scans/60m)`
        + (r ? ` | scans >=0.80 ${pct(r.b80)}, >=0.70 ${pct(r.b70)}, >=0.60 ${pct(r.b60)}, >=0.50 ${pct(r.b50)}` : '') + ` | overflow buys recorded ${buys} | overflow budget ${Math.round(overflowRelaxBudget()).toLocaleString()}o` + capPinnedDiag(now);
    } catch (e) { return 'Overflow Floor: ?'; }
  }
  function ovfHoursDiagLine(now = Date.now()) {
    try {
      const h = ovfEtHour(now), C = ovfHourStats(h, now);
      const hh = (x) => String(x).padStart(2, '0') + ':00 ET';
      const wm = (ms) => ms == null ? '-' : (ms < 60e3 ? Math.round(ms / 1e3) + 's' : Math.round(ms / 60e3) + 'm');
      const all = [];
      for (let k = 0; k < 24; k++) { const st = ovfHourStats(k, now); if (st.n > 0 || st.fills > 0) all.push(st); }
      if (!all.length) return 'Overflow Hours: learning... (now ' + hh(h) + ')';
      // fastest / highest-clearing: hours with fills ranked by median fill wait, then by learned line; hours without fills by learned line
      const withF = all.filter((x) => x.fills > 0).sort((a, b) => (a.medWaitMs - b.medWaitMs) || ((b.line || 0) - (a.line || 0)));
      const noF = all.filter((x) => x.fills === 0).sort((a, b) => (b.line || 0) - (a.line || 0));
      const top = withF.concat(noF).slice(0, 3).map((x) => hh(x.h) + ' ' + (x.line != null ? x.line.toFixed(2) : '-') + ' (' + x.n + ' samples' + (x.fills ? ', ' + x.fills + ' fills, med wait ' + wm(x.medWaitMs) : '') + ')');
      return 'Overflow Hours: now ' + hh(h) + ' line ' + (C.line != null ? C.line.toFixed(2) : '-') + ' (' + C.n + ' samples/7d' + (C.n < OVF_HOUR_MIN ? ', learning' : '') + '), fills ' + C.fills + ', median fill wait ' + wm(C.medWaitMs)
        + ' | top 3: ' + top.join('; ');
    } catch (e) { return 'Overflow Hours: ?'; }
  }
  const BUY_WAIT_WHY = 'waiting for buy orders: regen orbs are not near the 5,000 cap';
  function mktEval(e, price, now = Date.now(), opt = {}) {
    const no = (why) => ({ ok: false, why });
    if (!e) return no('no listing');
    const best = mktBestPts(); if (!(best > 0)) return no('best pack rate unknown');
    if (!S.colKnown || !S.own) return no('collection unknown');
    if (S.colPartial) return no('collection read is partial (holdings versions still loading)');   // v14.6.0 fix
    if (!(S.colAt > 0) || S.colAt < (S.lastColChangeAt || 0) || now - S.colAt > 60 * 60e3) return no('collection data stale');   // v14.5.0 (N3): event-driven staleness + 60m hard ceiling
    if (!(e.at > 0) || now - e.at > MKT_LIST_MAX_AGE) return no('listing stale');
    if (!(price > 0) || !isFinite(price)) return no('price unknown');
    const marg = mktValue(e); if (marg == null) return no('marginal points unknown');
    const holdT = !!S.tgt && S.tgt.item === e.item;   // v10.6.1: 8% hysteresis once a save is armed (still >= 1.30/O normal floor)
    const sw = capSweepMode(now);
    const ppo = marg / price;
    const relaxed = !opt.arm && overflowRelaxOk(price, now);   // v13.2.1 / v14.0.0: pure regen overflow >= 4,500 (until <= 4,000), no non-regen orbs
    const dynFl = dynNormalFloor(now);
    let need = relaxed
      ? capPinnedFloor(now)       // v14.0.5: = max(nlOvfHardMin, ovfDynamicFloor) unless cap-pinned
      : Math.max(dynFl, mktNeedPpo(best) * (holdT ? 0.92 : 1));   // v14.4.0: 1.45 baseline (1.45->1.40 only near overflow); no 1.20 night pin
    const r = { marg, ppo, need, best };
    if (!(ppo >= need)) return { ...r, ok: false, why: ppo.toFixed(2) + ' pts/orb < ' + need.toFixed(2) + ' needed' + (relaxed ? ' (cap-scare)' : ' (normal ' + need.toFixed(2) + ' floor)') };
    r.relaxed = relaxed;
    const pmax = mktPerBuyMax(); if (price > pmax) return { ...r, ok: false, why: 'price ' + price + ' > ' + pmax + ' per card' + (pmax > MKT_PER_BUY_MAX ? ' (6,000 + sale/claim orbs)' : '') };
    const d = mktDay();
    if (d.orbs + price > MKT_DAY_ORBS) return { ...r, ok: false, why: 'daily cap ' + MKT_DAY_ORBS + ' would be exceeded' };
    if (d.n >= MKT_DAY_BUYS) return { ...r, ok: false, why: 'daily buy count reached' };
    if (price >= MKT_BIG && now - mktBigAt() < MKT_BIG_GAP && !opt.arm) return { ...r, ok: false, why: 'one 3,000+ buy per 2 h' };
    let bal = mktSpendBal(now);   // v12.5.5: open buy orders have not left the wallet yet - never spend their orbs   // v12.6: except the cap sweep's last-resort 'into' pass
    if (relaxed) bal = ovfSpendBal();   // v13.2.2: overflow-regen buy - reserve only the largest single open order (+ pending placements + live bid escrow); unknown = null
    const keep = mktKeep();
    if (bal == null) return { ...r, ok: false, why: relaxed ? ORD_RESERVE_UNKNOWN : 'balance unknown' };
    if (opt.arm) return { ...r, ok: true, why: 'ok' };
    if (bal - price < keep) return { ...r, ok: false, why: 'would leave less than the ' + keep + '-orb reserve' };
    { const liRes = legIconReserve(now); const ro = opt.noOrderReserve || sw === 'into' || relaxed || (orbPressure(now) > 0 && bal - price >= liRes + keep) ? null : mktOrderReserve(now, ppo); if (ro && bal - price < ro.need) return { ...r, ok: false, why: 'keeping ' + ro.need + ' orbs to fund ' + ro.id + ' buy orders (' + ro.ppo.toFixed(2) + '+ pts/orb, inside the attainable bar)' }; }
    { const liRes = legIconReserve(now); const top = opt.noOrderReserve || sw === 'into' || relaxed || (orbPressure(now) > 0 && bal - price >= liRes + keep) ? null : ordBestSpec(now); if (top && !(ppo > top.ppo) && bal - price < top.cost) return { ...r, ok: false, why: 'keeping ' + top.cost.toLocaleString() + ' orbs for the ' + top.sp.id + ' order (' + top.ppo.toFixed(2) + ' pts/orb)' }; }   // v14.1.0: surplus above legIconReserve is spendable
    const isTgt = !!S.tgt && S.tgt.item === e.item && (S.tgt.price === price || (!!S.tgt.wake && price > 0 && price <= S.tgt.price));
    // v12.1: near the cap is no longer a reason to skip a deal - a buy only lowers the balance, which is what the cap guard wants
    if (isTgt && !S.tgt.wake && bal + refillPerHour() * 2 / 60 >= TGT_ABORT_BAL) return { ...r, ok: false, why: 'balance too close to the cap' };
    return { ...r, ok: true, why: 'ok' };
  }
  // highest price that still passes the points rule
  function mktCeiling(e) { const best = mktBestPts(), m = mktValue(e), fl = dynNormalFloor(); return best > 0 && m != null ? m / (orbPressure() > 0 ? fl : Math.max(fl, mktNeedPpo(best))) : 0; }
  function marketCandidates() {
    const m = S.mkt; if (!m || !S.colKnown) return [];
    const out = [];
    for (const e of m.list.values()) {
      const v = mktEval(e, e.from);
      if (!v.ok) continue;
      out.push({ ...e, ceil: mktCeiling(e), edge: v.ppo / v.need, ppo: v.ppo, marg: v.marg });
    }
    // prefer cards with recent sales, then the best points per orb
    return out.sort((a, b) => b.ppo - a.ppo || ((b.sales > 0) - (a.sales > 0)));   // v12.1.1: the best pts/orb first (was: cards with sales first)
  }
  // top listings by pts/orb for the panel (ignores caps/balance so you can see what is close)
  function mktTopTargets(n = 4) {
    const m = S.mkt; if (!m || !S.colKnown || !S.own) return [];
    const best = mktBestPts(); if (!(best > 0)) return [];
    const out = [];
    for (const e of m.list.values()) {
      if (Date.now() - e.at > MKT_LIST_MAX_AGE || !(e.from > 0)) continue;
      const marg = mktValue(e); if (marg == null) continue;
      out.push({ ...e, marg, ppo: marg / e.from, pass: mktEval(e, e.from).ok });
    }
    return out.sort((a, b) => b.ppo - a.ppo).slice(0, n);
  }
  // version shown on a card element, from its CSS classes; null if it shows special/signed/vintage or can't be read
  function mktTileMods(art) {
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
  const mktSameMods = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => x === b[i]);
  async function mktFreshCollection() {   // v14.5.0 (N3/C1): event-driven check; no direct /api/collection GETs
    if (S.colFetching && !S.colUiSyncing) { await waitFor(() => !S.colFetching, 15000); }
    const fresh = () => { const now = Date.now(); return !!(S.colKnown && S.colAt > 0 && !S.colPartial && S.colAt >= (S.lastColChangeAt || 0) && now - S.colAt < 60 * 60e3); };   // v14.6.0 fix: partial holdings never count as fresh for spending
    // v14.5.1: unread / changed collection -> one UI Collection visit (cooldown-guarded) before judging freshness, so Exchange/Auction visits don't stay blocked
    if (!fresh() && (!S.colKnown || !(S.colAt > 0) || S.colAt < (S.lastColChangeAt || 0))) {
      try { await maybeSyncCollection({ fromVisit: true }); } catch (e) { warn('collection sync', e); }
    }
    return fresh();
  }
  const navLink = (re) => byText(document, 'header a, nav a, header button, a', re);
  async function goHome() {
    if (location.pathname === '/' && carousel()) return true;
    const a = navLink(/^Home$/); if (a) { await pause(400, 900); await hpress(a); }
    const ok = !!(await waitFor(() => location.pathname === '/' && carousel(), 8000));
    if (ok) S.mktAway = false;
    return ok;
  }
  // v14.5.0 (S3): skip redundant goHome() when next market visit is due within 15 min (or stay ~20% of the time)
  async function maybeGoHome(now = Date.now()) {
    const nextSoon = Math.min(S.ordNextAt || Infinity, S.mktNextAt || Infinity, S.aucNextAt || Infinity, S.tboNextAt || Infinity);
    if (nextSoon - now < 15 * 60e3 || Math.random() < 0.20) { S.mktAway = false; return true; }
    return goHome();
  }
  async function closeMktDialogs() {
    for (let i = 0; i < 3; i++) {
      const cb = $$('[role="alertdialog"]').pop(); if (cb) { const c = byText(cb, 'button', /^Cancel$/); if (c) { await pause(300, 700); await hpress(c); await sleep(rnd(300, 600)); continue; } }
      const d = $$('[role="dialog"]').find((x) => !x.closest('#' + HUD_ID));
      if (d) {
        const c = byText(d, 'button', /^Close$/);
        const { item: how } = sporadicPick('dlgClose', c ? ['btn', 'esc'] : ['esc']);
        await pause(280, 680);
        if (how === 'esc') {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
          await sleep(nonRepeatGap('dlgEsc', 280, 560));
          if (d.isConnected && c) { await hpress(c); await sleep(nonRepeatGap('dlgBtn', 320, 620)); }
        } else if (c) {
          await hpress(c); await sleep(nonRepeatGap('dlgBtn', 350, 680));
        }
        continue;
      }
      break;
    }
  }
  // filter views to look through (the site's own filter buttons): legendary/mythic icon first, then any version
  const MKT_VIEWS = [['legendary', 'Icon'], ['mythic', 'Icon'], ['legendary', 'Any'], ['mythic', 'Any'], ['epic', 'Any']];   // v14.2.0: + mythic Any
  async function mktSetFilters(rar, ver) {
    const rarOf = (b) => b.querySelector('[data-rarity]')?.getAttribute('data-rarity');
    // rarity chips can be multi-select: make sure only the wanted one is on
    for (const b of $$('button[aria-pressed]').filter((b) => rarOf(b) && b.getAttribute('aria-pressed') === 'true' && rarOf(b) !== rar)) { await pause(300, 800); await hpress(b); await sleep(rnd(500, 1000)); }
    const chip = $$('button[aria-pressed]').find((b) => rarOf(b) === rar);
    if (chip && chip.getAttribute('aria-pressed') !== 'true') { await pause(400, 900); await hpress(chip); await sleep(rnd(600, 1200)); }
    const vb = byText(document, 'button[aria-pressed]', new RegExp('^' + ver + '$'));
    if (vb && vb.getAttribute('aria-pressed') !== 'true') { await pause(400, 900); await hpress(vb); await sleep(rnd(700, 1300)); }
    return !!chip;
  }
  const mktFindTile = (c) => $$('button article[data-key]').find((a) => a.dataset.key === c.key && a.dataset.rarity === c.rarity && mktSameMods(mktTileMods(a), c.mods));
  // v10.6.1: a page read that failed once (list not loaded, collection re-read failed, tile not visible, price moved under the click) keeps the save and tries again in a few minutes; the second miss in a row drops it
  function tgtSoftMiss(why) {
    const t = S.tgt; if (!t) return;
    t.miss = (t.miss || 0) + 1;
    if (t.miss >= 2) { tgtDisarm(why + ' (twice in a row)'); return; }
    tgtSave(); S.mktNextAt = Date.now() + rnd(4, 9) * 60e3;
    mktNote('save kept: ' + why + ' — looking again in a few minutes');
  }
  // v12.5.2 (David: "is there a reason to browse the exchange shop if its only going to place buy orders at 2725 orbs?"): while unowned legendary
  // Icon levels remain (after open / pending leg-icon orders), leg-icon fills are fast, and the leg-icon line beats the Exchange bar, Exchange
  // browsing is skipped (no visit, no hourly visit budget used). Auction buying / selling are untouched. Resumes by itself when none are left,
  // fills stall, the line stops beating the bar, or buy orders are off. An armed Exchange save is still visited.
  function exLegIconSkip(now = Date.now()) {
    try {
      if (cfg.orders === false) return '';
      if (capSweepMode(now)) return '';   // v12.6: the cap sweep always checks the Exchange
      { const fb = ordFreeBal(); if (ordNearCapFallback(now) && fb != null && fb - mktKeep() > 0) return ''; }   // v12.6: near the cap the surplus above open orders shops the Exchange
      { if (overflowRelaxActive(now)) { const ob = ovfSpendBal(); if (ob != null && ob - mktKeep() > 0) return ''; } }   // v13.2.2: overflow regen with room above the largest single open order shops the market
      if (S.tgt && S.tgt.src !== 'auction') return '';
      if (ordLegIconOpen()) return '';   // v14.1.0: leg-icon is already open -> free orbs may shop >= dynNormalFloor
      const liRes = legIconReserve(now);
      if (!(liRes > 0)) return '';   // v14.1.0: leg-icon not reserving (open, stalled, cooling, or > 30 min regen away)
      const fb = ordFreeBal();
      if (fb != null && fb - liRes - mktKeep() >= 150) return '';   // v14.1.0: real surplus above leg-icon reserve
      const sp = ORD_SPECS.find((q) => q.id === 'leg-icon'); if (!sp) return '';
      const ppo = ordScore(sp) / liRes;
      return 'Exchange paused while reserving ' + Math.round(liRes).toLocaleString() + 'o for leg-icon (≈ ' + ppo.toFixed(2) + ' pts/orb)';
    } catch (_) { return ''; }
  }
  // v12.6.1 (David, Dec 17 1:22 PM: "Do that for auction bids too"): the same Legendary Icon pause for auction buying / bidding (Buy now + snipes).
  // Listing is never paused, and a live bid / an armed auction Buy-now save is never abandoned (checked by the caller).
  function aucBuyLegIconSkip(now = Date.now()) {
    try {
      if (!cfg.market) return '';
      const x = exLegIconSkip(now);
      return x ? x.replace('Exchange paused', 'Auction buying paused') : '';
    } catch (_) { return ''; }
  }
  // a listing is due on the next auction visit (same test the buyer uses for a listing-only visit)
  function aucListDue(now = Date.now()) {
    if (!cfg.sell) return false;
    const LD0 = aucLadder();
    return now >= (LD0.nextAt || 0) && aucListedToday() < AUC_HARD_DAY_LISTS && aucEndOk(AUC_SELL_HOURS, now);
  }
  async function maybeMarket() {
    const now = Date.now();
    if (!cfg.market) return 0;
    const exSurplus = (() => { const fb = ordFreeBal(), ob = (orbPressure(now) >= 0.50 && ordLegIconOpen()) ? ovfSpendBal() : null; const avail = ob != null && (fb == null || ob > fb) ? ob : fb; return avail != null && avail - legIconReserve(now) - mktKeep() >= 150; })();
    const mktEmpty = !(S.mkt && S.mkt.list && S.mkt.list.size > 0);
    if (buyWaitForCap(now) && !mktEmpty && !marketCandidates().length && !(orbPressure(now) > 0 && exSurplus && !exLegIconSkip(now))) { if (!S.exWaitNoteAt || now - S.exWaitNoteAt > 10 * 60e3) { S.exWaitNoteAt = now; mktNote('Exchange paused: no >= ' + dynNormalFloor(now).toFixed(2) + '/O listing (' + BUY_WAIT_WHY + ')'); } S.mktNextAt = now + rnd(8, 16) * 60e3; return 0; }   // v14.2.0: allow initial read when S.mkt.list is empty
    { const xs = exLegIconSkip(now); if (xs) { if (!S.exSkipNoteAt || now - S.exSkipNoteAt > 10 * 60e3) { S.exSkipNoteAt = now; mktNote(xs); } return 0; } }
    tgtCheck(now);
    if (restWithin(0, now)) return 0;   // v10.4/10.5: no visits during the nightly rest (an armed save just carries over)
    if (aucLiveInit() || (S.tgt && S.tgt.src === 'auction')) return 0;   // v10.6: a live bid / an auction Buy now save is handled by maybeAuction
    const armed = !!S.tgt, funded = armed && tgtFunded();
    if (funded && !S.tgt.fundedAt) { S.tgt.fundedAt = now; tgtSave(); S.mktNextAt = Math.min(S.mktNextAt ?? Infinity, now + rnd(40e3, 150e3)); }
    if (now < (S.mktNextAt ?? (S.mktNextAt = now + rnd(4, 12) * 60e3)) || S.breakUntil > now || agreeGate() || (!paidPacksOff() && !capSweepMode() && nearCap() && !funded && mfCapImminent()) || !S.colKnown || !(mktBestPts() > 0) || restWithin(0, now)) return 0;   // v12.4: near the cap the Exchange is still checked unless the cap is imminent
    const d = mktDay();
    if (d.fails >= 3 && now - (d.failAt || 0) >= 60 * 60e3) { d.fails = 0; mktDaySave(); mktNote('Exchange visits back on after a 1 h pause'); }   // v12.5
    if (d.fails >= 3 || d.n >= MKT_DAY_BUYS || d.orbs >= MKT_DAY_ORBS) { S.mktNextAt = now + 60 * 60e3; if (armed) tgtDisarm('daily Exchange limit reached'); return 0; }
    if (!(armed && S.tgt && S.tgt.wake)) { if (!capSweepMode() && !visitOk(now)) { S.mktNextAt = now + Math.max(60e3, hDelay(visitWaitMs(now), now)); return 0; } visitNote(now); }   // v12.5   // v12.6: not during the cap sweep
    S.mktNextAt = now + logNormMs((armed ? 9 : 13) * 60e3, 0.5, 4 * 60e3, 45 * 60e3);   // v14.5.0 (N4/S2): heavy-tailed Exchange cadence
    let bought = false, failed = '', tgtBuy = false;
    S.tgtSoftBuy = false;
    const stop = async (msg) => { mktNote(msg); await closeMktDialogs(); return 0; };
    try {
      setStatus('Checking the Exchange for cards worth more points than their price…', 'work');
      const mk = navLink(/^Market$/); if (!mk) { failed = 'no Market link'; return 0; }
      S.mktAway = true;
      await pause(500, 1200); await hpress(mk);
      if (!(await waitFor(() => location.pathname.startsWith('/market'), 8000))) { failed = 'Market page did not open'; return 0; }
      await sleep(rnd(1200, 2500));
      const seg = byText(document, 'button[aria-pressed]', /^Exchange$/); if (!seg) { failed = 'no Exchange tab'; return 0; }
      if (seg.getAttribute('aria-pressed') !== 'true') { await pause(500, 1100); await hpress(seg); await sleep(rnd(900, 1600)); }
      let c = null, hidden = false;
      const armable = [];
      if (!(await mktFreshCollection())) { mktNote('skip: collection data stale'); if (armed) tgtSoftMiss('collection data stale'); return 0; }   // v14.5.0 (N3): once per visit, never per view
      const viewsAll = armed ? [[S.tgt.rarity, S.tgt.mods.includes('icon') ? 'Icon' : 'Any']] : sporadicOrder('mktViews', MKT_VIEWS);
      const views = armed ? viewsAll : viewsAll.slice(0, Math.round(rnd(1, Math.min(3, viewsAll.length))));   // v14.5.0 (N4): browse 1-3 views per visit instead of always all 5
      for (const [rar, ver] of views) {
        const t0 = Date.now();
        await mktSetFilters(rar, ver);
        const loaded = await waitFor(() => S.mkt && S.mkt.at > t0, 6000);
        await sleep(rnd(1500, 3500));   // look at the list
        if (armed) {   // v10.5: re-read the armed listing through the page; anything off → back to packs
          const t = S.tgt; if (!t) return 0;
          if (!loaded) { failed = 'the Exchange list did not load'; tgtSoftMiss('the Exchange list did not load'); return 0; }
          const e = S.mkt.list.get(t.item);
          if (!e || !(e.at >= t0)) { tgtDisarm('listing gone'); return 0; }
          if (e.from !== t.price && !(t.wake && e.from > 0 && e.from < t.price)) {
            // v10.6.1: the cheapest copy changed price (or another copy became the cheapest): re-evaluate at the new price instead of dropping
            const old = t.price, nw = e.from, tn = Date.now();
            const rv = mktEval(e, nw, tn, { arm: true });
            let bad = '';
            if (!(nw > 0)) bad = 'new price unknown';
            else if (!rv.ok) bad = rv.why;
            else if (nw > tgtMaxPrice()) bad = 'above the save limit ' + tgtMaxPrice();
            else if (nw + Math.max(t.keep, mktKeep()) > Math.min(orbCap(), TGT_LINE_MAX)) bad = 'price + keep above the safe line';
            else if (nw >= MKT_BIG && mktBigAt() + MKT_BIG_GAP > tn) bad = 'one 3,000+ buy per 2 h';
            if (bad) { tgtDisarm('listing repriced ' + old + ' → ' + nw + ': ' + bad); return 0; }
            t.price = nw; t.marg = rv.marg; t.ppo = rv.ppo; t.need = rv.need; t.best = rv.best; t.fundedAt = 0; t.repriced = (t.repriced || 0) + 1; tgtSave();
            mktNote('save repriced ' + old + ' → ' + nw + ', still ' + rv.ppo.toFixed(2) + ' pts/orb (needs ' + rv.need.toFixed(2) + '), keeping');
          }
          if (!mktFindTile(e)) { tgtSoftMiss('listing not visible on the page'); return 0; }
          if (t.miss) { t.miss = 0; tgtSave(); }
          if (t.wake && !tgtFunded()) { tgtDisarm('not enough orbs after the rest'); return 0; }
          if (!tgtFunded()) { const b = balance(); mktNote('still listed: ' + t.name + ' at ' + t.price + ' — saving ' + (b == null ? '?' : b) + '/' + tgtNeed()); return 0; }
          const v = mktEval(e, e.from);
          if (!v.ok) { tgtDisarm('no longer passes: ' + v.why); return 0; }
          c = { ...e, marg: v.marg, ppo: v.ppo }; tgtBuy = true; break;
        }
        const cands = marketCandidates().filter((x) => x.rarity === rar && (ver !== 'Icon' || x.mods.includes('icon')));
        const vis = cands.find((x) => mktFindTile(x));
        if (vis) { c = vis; break; }
        if (cands.length) hidden = true;
        if (loaded) for (const e of S.mkt.list.values()) {   // v10.5: listings in this view that are worth saving for
          if (!(e.at >= t0) || e.rarity !== rar || (ver === 'Icon' && !e.mods.includes('icon'))) continue;
          const av = tgtArmEval(e); if (av.ok && mktFindTile(e)) armable.push({ e, av, gain: av.marg - av.best * e.from });
        }
      }
      if (!c && !armed && armable.length && !(S.tgtArmAfter > Date.now()) && !nearCap()) {
        armable.sort((a, b) => b.gain - a.gain || b.av.ppo - a.av.ppo);
        const x = armable[0]; const av = tgtArmEval(x.e);   // re-check right before arming
        if (av.ok) { tgtArm(x.e, av); return 0; }
      }
      if (!c) {
        const best = mktBestPts();
        mktNote(hidden ? 'a qualifying listing was not visible on the page — skipped' : 'nothing passes the points rule (' + (S.mkt ? S.mkt.list.size : 0) + ' listings seen; needs ≥ ' + (best ? mktNeedPpo(best).toFixed(2) : '?') + ' pts/orb)');
        return 0;
      }
      const price0 = c.from;
      const tileArt = mktFindTile(c);
      const tile = tileArt && tileArt.closest('button');
      if (!tile) { mktNote(c.name + ' isn\'t on the first page — skipped'); return 0; }
      tile.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); await sleep(rnd(500, 1000));
      await pause(400, 900); await hpress(tile);
      const dlg = await waitFor(() => $$('[role="dialog"]').find((x) => !x.closest('#' + HUD_ID) && x.getAttribute('aria-label') === c.name), 6000);
      if (!dlg) { failed = 'card window did not open'; return 0; }
      await sleep(rnd(900, 1800));
      const dArt = $('article[data-key]', dlg);
      if (!dArt || dArt.dataset.key !== c.key || dArt.dataset.rarity !== c.rarity || !mktSameMods(mktTileMods(dArt), c.mods)) return stop('not buying ' + c.name + ': card window version doesn\'t match the ' + mktVerLabel(c) + ' listing');
      const buyBtn = $$('button', dlg).find((b) => /^Buy\s*[\d,]+$/.test(txt(b)) && usable(b));
      const shown = buyBtn ? num(txt(buyBtn)) : NaN;
      if (!buyBtn || !(shown > 0)) return stop('not buying ' + c.name + ': Buy button ' + (txt(buyBtn) || 'missing') + ' (signed out?)');
      if (shown !== price0) { S.tgtSoftBuy = true; return stop('not buying ' + c.name + ': price on the button ' + shown + ' ≠ evaluated ' + price0); }
      // fresh collection right before the click
      if (!(await mktFreshCollection())) return stop('not buying ' + c.name + ': could not re-read your collection');
      let v = mktEval(c, shown);
      if (!v.ok) return stop('not buying ' + c.name + ' [' + mktVerLabel(c) + ']: ' + v.why);
      await pause(500, 1200); await hpress(buyBtn, () => dlg.isConnected && !agreeGate());
      const cb = await waitFor(() => $$('[role="alertdialog"]').find((x) => byText(x, 'button', /^Buy$/)), 8000);
      if (!cb) { mktNote('no confirm box for ' + c.name + ' (price may have moved)'); await closeMktDialogs(); return 0; }
      const total = num((/for\s+([\d,]+)\s*\?/i.exec(txt(cb).replace(/\s+/g, ' ')) || [])[1]);
      const qty = Number((/Buy\s+(\d+)\s/i.exec(txt(cb)) || [])[1] || 1);
      if (!(total > 0) || qty !== 1 || total !== price0) { if (total > 0 && qty === 1) S.tgtSoftBuy = true; return stop('cancel ' + c.name + ': confirm says "' + txt(cb).slice(0, 60) + '" (evaluated ' + price0 + ')'); }
      // re-check everything once more on the confirm box, with a fresh collection
      if (!(await mktFreshCollection())) return stop('cancel ' + c.name + ': could not re-read your collection');
      v = mktEval(c, total);
      if (!v.ok) return stop('cancel ' + c.name + ' [' + mktVerLabel(c) + ']: ' + v.why);
      if (agreeGate()) return stop('cancel ' + c.name + ': Rules gate');
      const seq = S.mktSeq || 0;
      await pause(600, 1300);
      await hpress(byText(cb, 'button', /^Buy$/), () => cb.isConnected && !agreeGate());
      const answered = await waitFor(() => (S.mktSeq || 0) > seq && !!S.lastMkt && mktReqMatches(S.lastMkt.req, 'item'), 20e3);
      const r = S.lastMkt;
      if (answered && r && r.ok) {
        ledCredit(total, 'Exchange buy');   // v12.1: credited now; the event below is logged as already paid
        const dd = mktDay(); dd.orbs += total; dd.n++; mktDaySave();
        bought = true;
        if (total >= MKT_BIG) mktBigSave(Date.now());
        if (tgtBuy && S.tgt) tgtDisarm('bought', { cool: false });
        const best = mktBestPts();
        S.mkt.list.delete(c.item);
        try { ownAdd({ key: c.key, rarity: c.rarity, modifiers: c.mods || [], name: c.name, difficulty: c.difficulty, isVintage: !!c.vintage }); S.colAt = Date.now(); S.lastColChangeAt = S.colAt; } catch (_) { markCollectionStale('market'); }   // v14.5.0 (N3): update collection locally instead of full GET
        void 0;
        stats.mktBuys = (stats.mktBuys || 0) + 1; stats.mktOrbs = (stats.mktOrbs || 0) + total;
        ledEvent('exchange', { orbs: total, pts: v.marg || 0, cash: false, why: 'Exchange buy: ' + c.name });
        if (v.relaxed) { try { ovfDepthNoteBuy(total, v.ppo, 'exchange'); } catch (_) {} S.ovfLastBuyAt = Date.now(); }   // v13.3.2 / v13.3.3 record first so the hour fill wait is measured
        mktNote('bought ' + c.name + ' [' + c.rarity + ' ' + mktVerLabel(c) + '] for ' + total + ' orbs (evaluated ' + (v.marg || 0).toFixed(0) + ' pts, ' + (v.ppo || 0).toFixed(2) + ' pts/orb vs best pack ' + (best ? best.toFixed(2) : '?') + ')');
      } else { failed = answered ? 'order refused (' + (r && (r.j && r.j.error || r.status)) + ')' : 'no answer from the order'; }
      await sleep(rnd(1200, 2200));
      await closeMktDialogs();
      return 0;
    } catch (e) { failed = String(e && e.message || e); return 0; }
    finally {
      if (failed) { const dd = mktDay(); dd.fails = (dd.fails || 0) + 1; dd.failAt = Date.now(); mktDaySave(); mktNote('visit failed: ' + failed + (dd.fails >= 3 ? ' — Exchange paused 1 h' : '')); }
      if (tgtBuy && !bought && S.tgt) { if (S.tgtSoftBuy) tgtSoftMiss('the price moved while buying'); else tgtDisarm('the buy did not go through'); }   // v10.5: never keep saving after a refused/odd buy
      if (bought && marketCandidates().length) S.mktNextAt = Date.now() + logNormMs(12 * 60e3, 0.5, 4 * 60e3, 35 * 60e3);
      try { await closeMktDialogs(); } catch (_) {}
      await sleep(rnd(800, 2000));
      await maybeGoHome();   // v14.5.0 (S3/N4)
    }
  }
  // ───────────────────────── v10.3: rarity buy orders (Market → Exchange → Buy → By rarity, the site's own form) ─────────────────────────
  // The site lets anyone place a standing buy order for "any <rarity> <version> card" with "Skip levels I have" ticked.
  // With that box ticked every card the order receives is a level you do not own yet, so it adds its FULL score
  // (legendary 250, mythic 1,000, legendary icon ≈ 4,055 …) — no 1/√n discount. An order is placed only when
  //   score / price ≥ max(0.45, 1.15 × best base pack pts/orb)   (same rule as Exchange buys; David, Dec 14)
  // and all of these hold: fresh read of your open orders (Orders tab), no open order of ours for the same rarity+version,
  // orbs held in open buy orders + this order ≤ ORD_HOLD_MAX, reserve for the next pack kept, daily limits, Rules gate clear.
  // The form is re-read before the click (rarity/version/"Any set"/"Skip levels I have"/price/qty, and the site's own quote
  // request), the confirm box must show the same qty and price, and a fetch interlock refuses any order request that is not
  // exactly the armed spec with skipOwned:true. Orbs in an open order are held by the site and come back if it is cancelled.
  // ───────────────────────── v13.2.0: Set-Filtered Cascade + EV-Weighted Mixing + Targeted Single-Card Rotator + Expanded Unowned Auction Sniper + Daytime Rest ─────────────────────────
  const ORD_SET_LABELS = { any: 'Any set', extreme: 'Extreme', 'hard-insane': 'Hard & Insane', 'easy-medium': 'Easy & Medium' };
  const ORD_SET_DIFFS = {
    any: ['Easy', 'Medium', 'Hard', 'Insane', 'Extreme'],
    extreme: ['Extreme'],
    'hard-insane': ['Hard', 'Insane'],
    'easy-medium': ['Easy', 'Medium'],
  };
  const ORD_SET_PACK_MATCH = {
    'easy-medium': (id) => /easy[-_]?med/i.test(id),
    'hard-insane': (id) => /hard[-_]?insane/i.test(id),
    extreme: (id) => /extreme|list[-_]?demon/i.test(id),
  };
  const ORD_MIX_LS = 'gdao:ordmix:v1';
  const ORD_HIGH_EV_PPO = 1.48;
  const TBO_LS = 'gdao:tbo:v1';
  const TBO_PROOF_LS = 'gdao:tboproof:v1'; // v13.6.0: prove-it-first fill telemetry (placed, fills, orbs, pts, realized pts/orb)
  const TBO_SIDE_MAX_OPEN = 1;            // v13.6.0: side-task pilot cap (max 1 open targeted order while core leg-icon / Tier Learning is active)
  const TBO_MAX_OPEN = 3;                 // full cap only when core (generic leg-icon + Tier Learning) is exhausted
  const TBO_DAY_MAX = 15;                 // stealth cap: max 15 targeted placements per ET day
  const TBO_GAP_MS = [4 * 60e3, 12 * 60e3]; // 4-12 min randomized spacing between placements
  const TBO_STALE_MS = 65 * 60e3;         // v14.0.11: rotate stale unfilled targeted order after 65 min (was 6 h)
  const TBO_CB_MAX_FAILS = 3;
  const TBO_CB_PAUSE_MS = 45 * 60e3;
  const TBO_TIER_A_MIN_PPO = 1.35;   // v14.6.0: aligned with instant floor (fixes 1.45 vs 1.30 inversion)
  const TBO_TIER_B_MIN_PPO = 1.35;   // v14.6.0: aligned with instant floor
  const TBO_TIER_C_MIN_PPO = 1.35;   // v14.6.0: aligned with instant floor
  const TBO_MIN_PPO = 1.35;          // v14.6.0: aligned with instant floor
  const AUC_SNIPE_MIN_PPO = 1.35;    // v14.6.0: aligned with instant floor
  const AUC_SNIPE_RELAX_RESERVE_PPO = 1.55;   // v14.4.0: >= 1.55 snipes may use surplus above single largest open order
  const AUC_BID_MIN_LEFT = 30e3;          // v13.3.5: bid / re-bid only while > 30 s remain (was 90 s for candidates)
  const AUC_WATCH_HORIZON = 60 * 60e3;    // v13.3.5: watch qualifying snipes ending within the next 60 min
  const AUC_WATCH_WAKE = [3, 6];          // v13.3.5: wake inside the final 3-6 min before close (unused since v14.0.6 close window)
  const AUC_WATCH_MIN_GAP = 90e3;         // v13.3.5: never schedule the next auction check sooner than 90 s
  // v14.0.6: snipe bids only in the close window - <= 90-120 s left (drawn once per auction visit so it does not look robotic)
  const AUC_SNIPE_CLOSE_MIN = 90e3, AUC_SNIPE_CLOSE_MAX = 120e3;
  const AUC_SNIPE_RETURN_LEAD = [25e3, 150e3];   // v14.5.0 (N9c): wider return lead 25-150 s
  const AUC_SNIPE_RETURN_GAP = 20e3;            // a scheduled snipe return may be as soon as 20 s
  const AUC_SNIPE_RETRY = [20e3, 30e3];         // deferred return (break / hourly limit / pause) retries in 20-30 s while the window is open
  function aucSnipeCloseMs() {
    if (!(S.aucCloseMs > 0)) S.aucCloseMs = rnd(AUC_SNIPE_CLOSE_MIN, AUC_SNIPE_CLOSE_MAX);
    return S.aucCloseMs;
  }
  function aucSnipeReturnPending(now = Date.now()) { return S.aucSnipeReturnAt > 0 && now >= S.aucSnipeReturnAt - 5e3 && now <= (S.aucSnipeReturnEnd || 0) - AUC_BID_MIN_LEFT; }
  function aucSnipeImminent(now = Date.now()) { return S.aucSnipeReturnAt > 0 && now >= S.aucSnipeReturnAt - 90e3 && now <= (S.aucSnipeReturnEnd || 0) - AUC_BID_MIN_LEFT; }   // v14.1.0
  const AUC_CEIL_NONREG_MAX = 12000;      // v13.3.5: single-bid ceiling cap when non-regen auction payouts allow > 4,850
  const AUC_SNIPE_HIGH_PPO = 1.35;        // v14.6.0: aligned with instant floor (ending < 2h)
  const AUC_SNIPE_HIGH_WIN_MS = 2 * 3600e3;
  const AUC_SNIPE_DAY_WINS = 10;          // stealth daily cap for expanded auction snipes
  const AUC_SNIPE_DAY_ORBS = 35000;       // stealth daily orb cap for expanded auction snipes
  const DAY_REST_LS = 'gdao:dayrest:v1';
  const DAY_REST_CAP_WAKE = 4300;   // v14.3.1: early wake (was 4,100) - margin below daytime overflow 4,700 and cap 5,000
  const DAY_REST_CAP_SLEEP = 3800;  // v14.3.1: after a cap wake, stay awake until regen <= entry line
  const DAY_REST_ENTER_REGEN = 3800;  // v14.3.1: enter only with >= 1,200 regen runway below the 5,000 cap
  const DAY_REST_WINDFALL = 600;      // v14.3.1: max idle non-regen orbs (balance - regenBal) to enter / stay resting
  const DAY_REST_CHUNK_MIN = 600;     // v14.3.1: 'meaningful chunk' = open orders commit >= max(600, 25% of balance)
  const DAY_REST_AUC_MAX_AGE = 45 * 60e3;   // v14.3.1: your bids read older than this = unknown -> do not rest
  const DAY_REST_SNIPE_NEAR_MS = 10 * 60e3; // v14.3.1: watched / scheduled snipe within 10 min -> do not rest
  const DAY_REST_SCHED_V = 1440;
  const DAY_REST_MIN_GAP_MIN = 110;       // v14.2.0: >= 110 min active time between daytime rest windows
  const DAY_REST_WIN_MIN = 20;            // v14.3.1: 20m minimum window (was 45m)
  const DAY_REST_WIN_MAX = 40;            // v14.3.1: 40m maximum window (was 95m)

  function ordSpecSet(sp) { return (sp && sp.set) || 'any'; }
  function ordSpecMatch(s, sp) {
    if (!s || !sp) return false;
    if (typeof s === 'string') { try { s = JSON.parse(s); } catch (_) { return false; } }
    if (typeof s !== 'object') return false;
    const rar = String(s.rarity || '').trim().toLowerCase();
    if (rar !== String(sp.rarity || '').toLowerCase()) return false;
    const combo = s.combo !== undefined ? s.combo : (s.modifiers !== undefined ? s.modifiers : s.version);
    if (ordNormCombo(combo) !== ordNormCombo(sp.combo || '')) return false;
    return ordOrderSet(s) === ordSpecSet(sp);
  }
  function ordSetLabel(setVal) { return ORD_SET_LABELS[setVal || 'any'] || 'Any set'; }
  function ordSetDiffs(setVal) { return ORD_SET_DIFFS[setVal || 'any'] || ORD_SET_DIFFS.any; }

  // ───── Daytime Simulated Rest Windows (2-3 non-overlapping 1.5-3.0h windows per ET day, persisted) ─────
  function dayRestEtParts(now = Date.now()) {
    const d = new Date(now);
    const dayKey = d.toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
    let h = 0, m = 0;
    for (const p of parts) { if (p.type === 'hour') h = Number(p.value) % 24; if (p.type === 'minute') m = Number(p.value) || 0; }
    return { dayKey, minOfDay: h * 60 + m };
  }
  function dayRestFmtMin(m) {
    const hh = Math.floor(m / 60) % 24, mm = Math.floor(m % 60);
    return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  }
  function dayRestGenerate(dayKey, rng = null) {
    if (typeof rng !== 'function') rng = restSeededRng('day:' + dayKey + ':v' + DAY_REST_SCHED_V);
    const count = rng() < 0.5 ? 2 : 3;
    const startMin = 9 * 60, endMin = 20 * 60 + 30;   // v14.3.1
    for (let attempt = 0; attempt < 60; attempt++) {
      const wins = [];
      const span = Math.floor((endMin - startMin) / count);
      let ok = true;
      for (let i = 0; i < count; i++) {
        const dur = Math.round(DAY_REST_WIN_MIN + rng() * (DAY_REST_WIN_MAX - DAY_REST_WIN_MIN));
        const lo = Math.max(startMin + i * span, i > 0 ? wins[i - 1].end + DAY_REST_MIN_GAP_MIN : startMin);
        const hi = Math.min(endMin - dur, startMin + (i + 1) * span - dur);
        if (hi < lo) { ok = false; break; }
        const s = Math.round(lo + rng() * (hi - lo));
        wins.push({ start: s, end: s + dur });
      }
      if (ok && wins.length === count) return { k: dayKey, v: DAY_REST_SCHED_V, windows: wins };
    }
    // Deterministic safe fallback (2 non-overlapping 2h windows)
    return { k: dayKey, v: DAY_REST_SCHED_V, windows: [{ start: 10 * 60 + 7, end: 10 * 60 + 37 }, { start: 16 * 60 + 13, end: 16 * 60 + 43 }] };
  }
  function dayRestSchedule(now = Date.now(), rng = null) {
    const { dayKey } = dayRestEtParts(now);
    if (S.dayRestV && S.dayRestV.k === dayKey && S.dayRestV.v === DAY_REST_SCHED_V && Array.isArray(S.dayRestV.windows) && S.dayRestV.windows.length >= 2) return S.dayRestV;
    let v = null;
    try { v = JSON.parse(localStorage.getItem(DAY_REST_LS) || 'null'); } catch (_) {}
    if (v && v.k === dayKey && v.v === DAY_REST_SCHED_V && Array.isArray(v.windows) && v.windows.length >= 2 && v.windows.length <= 3) {
      S.dayRestV = v;
      return v;
    }
    S.dayRestV = dayRestGenerate(dayKey, rng);
    try { localStorage.setItem(DAY_REST_LS, JSON.stringify(S.dayRestV)); } catch (_) {}
    return S.dayRestV;
  }
  // ───── v14.3.1 zero-loss Order-Backed Daytime Rest gate (read-only; uses passive reads only, zero extra API calls) ─────
  function dayRestOpenBuys() {
    const m = S.mine && !S.mine.bad && Array.isArray(S.mine.open) ? S.mine : (S.mineGood && !S.mineGood.bad && Array.isArray(S.mineGood.open) ? S.mineGood : null);
    if (!m) return null;
    return m.open.filter((o) => o && o.side === 'buy' && (o.status === undefined || o.status === 'open') && !((Number(o.qty) || 0) <= (Number(o.filled) || 0) && Number.isFinite(Number(o.qty))));
  }
  function dayRestOpenCommit(open) {
    let t = 0;
    for (const o of open || []) { const q = Number(o.qty), f = Number(o.filled) || 0; let p = Number(o.price); if (!(p > 0)) p = Number(o.maxPrice); if (p > 0) t += Math.max(0, (Number.isFinite(q) ? q : 1) - f) * p; }
    return t;
  }
  function dayRestEligibleSpecs() {
    let n = 0;
    for (const sp of ORD_SPECS) { try { const l = ordSpecLeft(sp); if (l == null || l > 0) n++; } catch (_) { n++; } }
    return n;
  }
  // returns '' when no live / imminent auction bid exposure, else the waiting reason
  function dayRestBidBlock(now = Date.now(), win = null, minOfDay = null) {
    try { aucLiveInit(); } catch (_) {}
    if (S.aucLive) return 'waiting: live auction bid';
    if (S.aucBidArm && now < (S.aucBidArm.until || 0)) return 'waiting: live auction bid';
    const m = S.aucMine;
    if (cfg.auctions !== false) {
      if (!m || m.bad || !Array.isArray(m.bids)) return 'waiting: auction bids unknown';
      if (!(now - (m.at || 0) <= DAY_REST_AUC_MAX_AGE)) return 'waiting: auction bids unknown';
    }
    if (m && !m.bad) {
      if (Number(m.inBids) > 0) return 'waiting: live auction bid';
      for (const x of (Array.isArray(m.bids) ? m.bids : [])) {
        if (!x) continue;
        if ((x.status === undefined || x.status === 'open') && x.myBid) return 'waiting: live auction bid';
      }
    }
    try { if (aucSnipeImminent(now) || aucSnipeReturnPending(now)) return 'waiting: imminent snipe'; } catch (_) {}
    const near = DAY_REST_SNIPE_NEAR_MS;
    const winEndAt = win && minOfDay != null ? now + Math.max(0, win.end - minOfDay) * 60e3 : now + near;
    if (S.aucSnipeReturnAt > 0 && S.aucSnipeReturnAt - now <= near && (S.aucSnipeReturnEnd || 0) > now) return 'waiting: imminent snipe';
    if (S.aucSnipeWatchEnd > now && S.aucSnipeWatchEnd <= Math.max(now + near, winEndAt)) return 'waiting: imminent snipe';
    return '';
  }
  function dayRestOrdersGate(bal) {
    const open = dayRestOpenBuys();
    if (open == null) return { ok: false, n: null, why: 'waiting: open buy orders (unknown)' };
    const n = open.length;
    if (cfg.orders === false) return { ok: true, n, why: '' };
    let li = false; try { li = ordLegIconOpen(); } catch (_) {}
    if (li && n >= 2) return { ok: true, n, why: '' };
    const elig = dayRestEligibleSpecs();
    if (elig < 2 && n >= Math.min(1, elig)) return { ok: true, n, why: '' };
    if (!li && n >= 2 && dayRestOpenCommit(open) >= Math.max(DAY_REST_CHUNK_MIN, 0.25 * (bal || 0))) return { ok: true, n, why: '' };
    return { ok: false, n, why: 'waiting: open buy orders (' + n + ' open' + (li ? ', leg-icon open' : ', leg-icon not open') + ')' };
  }
  function dayRestGate(now = Date.now(), win = null, minOfDay = null) {
    const bb = dayRestBidBlock(now, win, minOfDay);
    if (bb) return { ok: false, why: bb };
    const bal = balance(), reg = bal != null ? regenBal(bal) : null;
    const og = dayRestOrdersGate(bal);
    if (!og.ok) return og;
    if (bal == null || reg == null) return { ok: false, why: 'waiting: regen headroom (balance unknown)' };
    if (reg > DAY_REST_ENTER_REGEN) return { ok: false, why: 'waiting: regen headroom (' + Math.round(reg) + ' > ' + DAY_REST_ENTER_REGEN + ')' };
    if (bal - reg > DAY_REST_WINDFALL) return { ok: false, why: 'waiting: non-regen windfall (' + Math.round(bal - reg) + ' > ' + DAY_REST_WINDFALL + ')' };
    return { ok: true, why: '', n: og.n };
  }
  function dayRestActive(now = Date.now()) {
    if (cfg.dayRest !== true) { S.dayRestCapWakeWin = null; S.dayRestSess = null; return { active: false, wokeForCap: false, win: null, why: 'disabled', windows: [] }; }
    const sched = dayRestSchedule(now);
    const { dayKey, minOfDay } = dayRestEtParts(now);
    const win = sched.windows.find((w) => minOfDay >= w.start && minOfDay < w.end) || null;
    if (!win) { S.dayRestCapWakeWin = null; S.dayRestSess = null; return { active: false, wokeForCap: false, win: null, why: 'outside rest window', windows: sched.windows }; }
    const winKey = dayKey + ':' + win.start;
    const off = (why, woke, extra) => ({ active: false, wokeForCap: !!woke, win, why, windows: sched.windows, ...(extra || {}) });
    const bal = balance(), reg = bal != null ? regenBal(bal) : null;
    if (reg != null && reg >= DAY_REST_CAP_WAKE) {
      S.dayRestCapWakeWin = winKey; S.dayRestSess = null;
      return off('woke early: regen ' + Math.round(reg) + ' >= ' + DAY_REST_CAP_WAKE, true);
    }
    if (S.dayRestCapWakeWin === winKey) {
      if (reg == null || reg > DAY_REST_CAP_SLEEP) return off('woke early: regen cap safety draining (' + (reg == null ? '?' : Math.round(reg)) + ' -> ' + DAY_REST_CAP_SLEEP + ')', true);
      S.dayRestCapWakeWin = null;
    }
    const sess = S.dayRestSess && S.dayRestSess.k === winKey ? S.dayRestSess : null;
    if (sess) {
      // already resting in this window: early-wake checks
      const open = dayRestOpenBuys();
      let wake = '';
      if (bal != null && reg != null && bal - reg > DAY_REST_WINDFALL) wake = 'woke early: non-regen windfall ' + Math.round(bal - reg) + ' > ' + DAY_REST_WINDFALL;
      else if (open != null && open.length === 0 && cfg.orders !== false && dayRestEligibleSpecs() > 0) wake = 'woke early: open buy orders filled (0 open)';
      else if (bal != null && sess.bal != null && bal < sess.bal - 1) wake = 'woke early: balance dropped (buy order filled) - replenishing';   // works even when the Orders read is stale during rest
      else { const bb = dayRestBidBlock(now, win, minOfDay); if (bb) wake = 'woke early: ' + bb.replace(/^waiting: /, ''); }
      if (wake) { S.dayRestSess = null; S.dayRestEarly = { k: winKey, why: wake }; return off(wake, false); }
      if (bal != null) sess.bal = Math.max(sess.bal == null ? bal : sess.bal, bal);
      if (open != null) sess.n = open.length;
      return { active: true, wokeForCap: false, win, why: 'daytime rest until ' + dayRestFmtMin(win.end) + ' ET (order-backed, ' + sess.n + ' buy orders open)', windows: sched.windows };
    }
    if (S.dayRestEarly && S.dayRestEarly.k === winKey) return off(S.dayRestEarly.why + ' (awake for the rest of this window)', false);   // no rest/wake flapping inside one window
    const g = dayRestGate(now, win, minOfDay);
    if (!g.ok) return off(g.why, false);
    S.dayRestSess = { k: winKey, bal, n: g.n == null ? 0 : g.n };
    return { active: true, wokeForCap: false, win, why: 'daytime rest until ' + dayRestFmtMin(win.end) + ' ET (order-backed)', windows: sched.windows };
  }
  function dayRestSummary(now = Date.now()) {
    const st = dayRestActive(now);
    const list = st.windows.map((w) => dayRestFmtMin(w.start) + '–' + dayRestFmtMin(w.end)).join(', ');
    if (cfg.dayRest !== true) return 'OFF';
    const tag = 'ON (zero-loss order-backed)';
    if (st.active) return tag + ' · ACTIVE until ' + dayRestFmtMin(st.win.end) + ' ET [' + list + ' ET]';
    if (st.win) return tag + ' · ' + st.why + ' [' + list + ' ET]';
    const nx = st.windows.find((w) => w.start > dayRestEtParts(now).minOfDay);
    return tag + ' · ' + st.windows.length + ' windows [' + list + ' ET]' + (nx ? ' · next ' + dayRestFmtMin(nx.start) + ' ET' : '');
  }

  // ───── Daily EV-Weighted Randomized Tier-Weight Profile (No Mechanical Ladder) ─────
  function ordMixProfile(now = Date.now(), rng = Math.random) {
    const { dayKey } = dayRestEtParts(now);
    if (S.ordMixV && S.ordMixV.k === dayKey && S.ordMixV.w) return S.ordMixV;
    let v = null;
    try { v = JSON.parse(localStorage.getItem(ORD_MIX_LS) || 'null'); } catch (_) {}
    if (v && v.k === dayKey && v.w && typeof v.w === 'object') { S.ordMixV = v; return v; }
    const keys = ['leg-icon', 'em-leg-golden', 'em-leg-holo', 'em-leg-fa', 'em-myth-holo', 'em-myth-fa', 'em-leg-std', 'extreme|legendary|icon', 'easy-medium|legendary|golden', 'easy-medium|legendary|foil', 'easy-medium|legendary|full-art', 'easy-medium|mythic|foil', 'easy-medium|mythic|full-art', 'easy-medium|legendary|'];
    const w = {};
    for (const k of keys) w[k] = Math.round((0.85 + rng() * 0.30) * 100) / 100;   // v14.2.0: tighter daily jitter (was 0.55-1.85)
    S.ordMixV = { k: dayKey, w };
    try { localStorage.setItem(ORD_MIX_LS, JSON.stringify(S.ordMixV)); } catch (_) {}
    return S.ordMixV;
  }
  // Pick organically (EV-weighted random) from eligible generic specs: all >= 1.48 pts/orb specs share one high-EV pool;
  // lower < 1.48 specs are ONLY picked when NO >= 1.48 spec is eligible.
  function ordMixPick(plan, now = Date.now(), rng = Math.random) {
    const okAll = (plan || []).filter((x) => x && x.ok && x.sp && !ORD_RETIRED_IDS.includes(x.sp.id) && !ordEmStdBlocked(x.sp) && (!legIconOnlyOn() || (x.sp && (x.sp.id === 'leg-icon' || ordSpecGraduated(x.sp)))));   // v14.2.0: graduated Tier Learning specs stay active
    // v14.4.3: skip tiers whose live required bid (top+1) is overbid under 1.30 pts/orb, unless nothing else is eligible
    const okLive = okAll.filter((x) => !ordOverbid(x.sp, now));
    const ok = okLive.length ? okLive : okAll;
    if (!ok.length) return null;
    const ppoOf = (x) => (x && x.v && x.v.ppo) || (x && x.price > 0 ? ordScore(x.sp) / x.price : 0);
    const bestLive = ok.reduce((a, x) => Math.max(a, ppoOf(x)), 0);
    const liFirstOk = (li) => !!li && (ppoOf(li) >= ORD_ADAPT_MIN_PPO ? ppoOf(li) >= bestLive - ORD_ADAPT_LI_BAND : bestLive < ORD_ADAPT_MIN_PPO);   // v14.4.3: leg-icon first only while it is (near) the best live pts/orb
    if (legIconReserve(now) > 0) { const li = ok.find((x) => x.sp && x.sp.id === 'leg-icon'); if (li) return li; }   // v14.2.0: leg-icon first while eligible and not open   // v14.4.4: unconditional again (v14.4.3 liFirstOk let cheaper tiers take leg-icon's re-open turn)
    if (ordLiWantsMore(now)) { const li = ok.find((x) => x.sp && x.sp.id === 'leg-icon'); if (li && liFirstOk(li)) return li; }   // v13.5.1: leg-icon first dibs for its extra big-wallet slots
    const high = ok.filter((x) => ppoOf(x) >= ORD_HIGH_EV_PPO);
    let pool = high.length ? high : ok;
    { // v14.4.3: best live pts/orb - keep only tiers within 0.03 pts/orb of the best eligible live pts/orb (mix among near-equals only)
      const bp = pool.reduce((a, x) => Math.max(a, ppoOf(x)), 0);
      const near = pool.filter((x) => ppoOf(x) >= bp - ORD_ADAPT_LI_BAND);
      if (near.length) pool = near;
      const good = pool.filter((x) => ppoOf(x) >= ORD_ADAPT_MIN_PPO);
      if (good.length) pool = good;
    }
    if (pool.length === 1) return pool[0];
    const prof = ordMixProfile(now, rng);
    const weights = pool.map((x) => {
      const ppo = Math.max(0.5, (x.v && x.v.ppo) || 1);
      const dw = (prof.w && prof.w[x.sp.id]) || 1;
      return Math.pow(ppo, 2) * dw;
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    let r = rng() * sum;
    for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
    return pool[pool.length - 1];
  }

  // Unowned level count for a Set-filtered spec using S.contents pack lists (or null if pack list not loaded).
  function ordSetSpecLeft(sp) {
    try {
      if (!sp) return null;
      const setVal = ordSpecSet(sp);
      if (setVal === 'any') return ordSpecLeft(sp);
      if (!S.colKnown || !Array.isArray(S.ownedCards) || !S.contents) return null;
      const matcher = ORD_SET_PACK_MATCH[setVal];
      if (!matcher) return null;
      const keys = new Set();
      for (const [pid, c] of Object.entries(S.contents)) {
        if (!matcher(pid)) continue;
        for (const row of ((c && c.tabs && c.tabs[sp.rarity]) || [])) {
          if (row && row[0] != null) keys.add(String(row[0]));
        }
      }
      if (!keys.size) return null;
      const owned = ownedKeysAll().all;
      let n = 0;
      for (const k of keys) if (!owned.has(k)) n++;
      return n;
    } catch (_) { return null; }
  }

  // CRITICAL level-preservation guard: NEVER place generic Easy & Medium leg-std (Skip levels I have)
  // while unowned Easy & Medium Legendary levels can still be targeted by higher-point foil/full-art/golden orders!
  // v14.3.0: em-leg-std is unblocked (182 unowned prints, 225 fills/day @ 153o = 1.63/O); generic any-set leg-std stays protected
  function ordEmStdCap(now = Date.now()) { return 192; }   // v14.4.3 (David): <= 192 = 1.30 pts/orb band floor (was 175 = 1.43)
  function ordEmStdBlocked(sp) {
    if (!sp || !sp.protectSetLevels) return false;
    const emLeft = ordSetSpecLeft({ rarity: 'legendary', set: 'easy-medium' });
    if (emLeft === 0) return false;
    const higherActive = ORD_SPECS.some((q) => q.set === 'easy-medium' && q.rarity === 'legendary' && q.combo && q.id !== sp.id);
    return higherActive;
  }

  // ───── Targeted Single-Card Buy-Order Rotator (TBO) ─────
  function tboDay(now = Date.now()) {
    const k = new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!S.tboDayV || S.tboDayV.k !== k) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(TBO_LS) || 'null'); } catch (_) {}
      S.tboDayV = v && v.k === k ? v : { k, placed: 0, orbs: 0, rotated: 0, lastAt: 0 };
    }
    return S.tboDayV;
  }
  function tboDaySave() { try { localStorage.setItem(TBO_LS, JSON.stringify(S.tboDayV)); } catch (_) {} }
  function tboNote(t) { S.tboLog = [fmtCheckTime(Date.now()) + ' ' + t, ...(S.tboLog || [])].slice(0, 6); log('targeted orders:', t); }

  const TBO_MOD_ORDER = ['foil', 'full-art', 'icon', 'golden'];
  const TBO_MOD_LABEL = { foil: 'Holo', 'full-art': 'Full art', icon: 'Icon', golden: 'Gold' };
  function tboNormMods(mods) {
    const a = Array.isArray(mods) ? mods : (typeof mods === 'string' && mods ? mods.split('+') : []);
    return TBO_MOD_ORDER.filter((m) => a.includes(m));
  }
  function tboComboOf(mods) { return tboNormMods(mods).join('+'); }
  function tboVerLabel(mods) {
    const a = tboNormMods(mods);
    return a.length ? a.map((m) => TBO_MOD_LABEL[m] || m).join(' + ') : 'Standard';
  }
  // v13.6.0: exact GachaGD print key matching printKey(c) duplicate-decay grouping (key:rarity:mods:signedRun)
  function tboPrintKey(key, rarity, mods, signedRun = '-') {
    const sr = signedRun == null || signedRun === '' ? '-' : String(signedRun);
    return String(key) + ':' + String(rarity || '') + ':' + tboComboOf(mods) + ':' + sr;
  }
  function tboItemKey(key, mods, series = 1) {
    return 'plain|' + String(key) + '|' + tboComboOf(mods) + '|' + (Number(series) > 0 ? Number(series) : 1);
  }
  function tboDiffTier(diff) {
    const d = String(diff || '');
    if (d === 'Easy' || d === 'Medium') return 'easy-medium';
    if (d === 'Hard' || d === 'Insane') return 'hard-insane';
    if (d === 'Extreme') return 'extreme';
    return 'any';
  }
  function tboQuickFloor(rarity, mods, diff) {
    const q = sellPrice({ rarity, modifiers: tboNormMods(mods), difficulty: diff || 'Extreme' }) || 0;
    return q > 0 ? q + 1 : 2;
  }
  // v13.2.1: is an open targeted (single-card) order a Legendary Icon? An unreadable order counts as NOT leg-icon, so it is kept.
  function tboRarityOfKey(key) {
    try {
      if (key == null || !S.contents) return '';
      const k = String(key), found = new Set();
      for (const pack of Object.values(S.contents)) {
        if (!pack || !pack.tabs) continue;
        for (const [rar, rows] of Object.entries(pack.tabs)) for (const row of rows || []) if (row && String(row[0]) === k) found.add(rar);
      }
      return found.size === 1 ? [...found][0] : '';
    } catch (_) { return ''; }
  }
  function tboOrderIsLegIcon(o) {
    try {
      if (!o) return false;
      const pr = mktParseItem(o.item, o.card);
      let rarity = (o.card && o.card.rarity) || (pr && pr.rarity) || (typeof o.rarity === 'string' ? o.rarity : '') || '';
      if (!rarity) rarity = tboRarityOfKey((o.card && o.card.key != null ? o.card.key : null) ?? String(o.item || '').split('|')[1]);
      const mods = (o.card && Array.isArray(o.card.modifiers) ? o.card.modifiers : null) || (pr && pr.mods) || (String(o.item || '').split('|')[2] ? String(o.item).split('|')[2].split('+') : []);
      return rarity === 'legendary' && tboComboOf(mods) === 'icon';
    } catch (_) { return false; }
  }
  function tboOpenOrders(m = null) {
    const mine = m || (S.mine && !S.mine.bad ? S.mine : aucMineRef());
    if (!mine || !Array.isArray(mine.open)) return [];
    return mine.open.filter((o) => o && o.side === 'buy' && (o.status === undefined || o.status === 'open') && !ordSpecOf(o) && typeof o.item === 'string' && o.item.startsWith('plain|') && (Number(o.qty) || 0) > (Number(o.filled) || 0));
  }
  // v14.0.3: pilot "Open" counts only single-card orders the Sweeper itself placed (proof-tracked ids, pending placements,
  // or a just-placed item within 20 min). Other plain single-card orders (manual / older features) are reported separately
  // instead of inflating the pilot count past its cap (live 21:17 ET: "Open: 2/1" with only 1 Sweeper order tracked).
  function tboIsSweeperOrder(o) {
    try {
      if (!o) return false;
      const v = tboProofMem();
      if (o.id != null && v.orders[String(o.id)]) return true;
      const item = String(o.item || ''), price = Number(o.price);
      if ((v.pending || []).some((p) => p && String(p.item) === item && Number(p.price) === price)) return true;
      const rec = S.tboRecentItems;
      if (rec && typeof rec.get === 'function') {
        const ts = rec.get(item);
        if (ts && Date.now() - ts < 20 * 60e3) {
          const seen = o.id != null ? ordSeen().ids[String(o.id)] : null;
          const c = Date.parse(o.createdAt || o.created || '') || 0;
          const t0 = c > 0 ? c : (seen && seen.t > 0 ? seen.t : 0);
          if (!(t0 > 0) || Math.abs(t0 - ts) < 10 * 60e3) return true;
        }
      }
      return false;
    } catch (_) { return false; }   // v14.5.0 (C3): fail closed instead of over-counting
  }
  function tboPilotOpenOrders(m = null) {
    const seen = new Set(), out = [];
    const lists = [];
    if (m) lists.push(m);
    else {
      if (S.mine && !S.mine.bad && Array.isArray(S.mine.open)) lists.push(S.mine);
      else { const r = aucMineRef(); if (r) lists.push(r); }
      if (S.mineGood && !S.mineGood.bad && Array.isArray(S.mineGood.open) && (!lists.length || (S.mine && S.mine.bad))) lists.push(S.mineGood);
    }
    for (const l of lists) for (const o of tboOpenOrders(l)) {
      const k = o.id != null ? 'id:' + o.id : 'x:' + o.item + ':' + o.price;
      if (seen.has(k)) continue;
      seen.add(k);
      if (tboIsSweeperOrder(o)) out.push(o);
    }
    return out;
  }
  function tboOtherPlainOpen(m = null) {
    const mine = tboPilotOpenOrders(m);
    const ids = new Set(mine.map((o) => String(o.id)));
    const all = [];
    const seen = new Set();
    for (const l of [m || (S.mine && !S.mine.bad ? S.mine : aucMineRef())]) if (l) for (const o of tboOpenOrders(l)) { const k = String(o.id); if (!seen.has(k)) { seen.add(k); all.push(o); } }
    return all.filter((o) => !ids.has(String(o.id)));
  }
  function tboOpenPrintSet(m = null) {
    const set = new Set();
    for (const o of tboOpenOrders(m)) {
      const pr = mktParseItem(o.item, o.card);
      let rarity = (o.card && o.card.rarity) || (pr && pr.rarity) || '';
      const key = (o.card && o.card.key != null ? String(o.card.key) : '') || (pr && pr.key ? String(pr.key) : String(o.item).split('|')[1] || '');
      if (!rarity && key) rarity = tboRarityOfKey(key);
      const mods = (o.card && Array.isArray(o.card.modifiers) ? o.card.modifiers : null) || (pr && pr.mods) || (String(o.item).split('|')[2] ? String(o.item).split('|')[2].split('+') : []);
      if (key) {
        set.add(String(o.item));
        if (rarity) set.add(tboPrintKey(key, rarity, mods, '-'));
        set.add(String(key) + '|' + tboComboOf(mods));
      }
    }
    if (S.tboRecentItems && typeof S.tboRecentItems.forEach === 'function') {
      const now = Date.now();
      S.tboRecentItems.forEach((ts, k) => {
        if (now - ts < 20 * 60e3) set.add(k);
        else S.tboRecentItems.delete(k);
      });
    }
    return set;
  }

  function tboOwnershipSets(cards = null) {
    const arr = Array.isArray(cards) ? cards : (Array.isArray(S.ownedCards) ? S.ownedCards : []);
    const ownedPrints = new Set();
    const ownedLevels = new Set();
    const extremeLegLevels = new Map();
    const emLegLevels = new Map();
    for (const c of arr) {
      if (!c || c.key == null || !c.rarity) continue;
      if (c.valueless) continue;
      const k = String(c.key);
      ownedLevels.add(k);
      if (c.signature || c.misprint || c.artistCopy) {
        ownedPrints.add(printKey(c));
        continue;
      }
      const mods = Array.isArray(c.modifiers) ? c.modifiers : [];
      if (mods.includes('special') || mods.includes('vintage')) {
        ownedPrints.add(printKey(c));
        continue;
      }
      ownedPrints.add(tboPrintKey(k, c.rarity, mods, '-'));
      if (c.rarity === 'legendary') {
        const diff = String(c.difficulty || '');
        const pf = c.pulledFrom ? String(c.pulledFrom.id || '') : '';
        if (diff === 'Extreme' || /extreme|list[-_]?demon/i.test(pf)) {
          if (!extremeLegLevels.has(k)) extremeLegLevels.set(k, { key: k, name: c.name || k, difficulty: 'Extreme' });
        } else if (diff === 'Easy' || diff === 'Medium' || /easy[-_]?med/i.test(pf)) {
          if (!emLegLevels.has(k)) emLegLevels.set(k, { key: k, name: c.name || k, difficulty: diff === 'Medium' ? 'Medium' : 'Easy' });
        }
      }
    }
    if (S.verCount && typeof S.verCount.forEach === 'function') {
      S.verCount.forEach((cnt, vk) => {
        if (cnt > 0 && typeof vk === 'string') {
          if (vk.includes(':')) {
            ownedPrints.add(vk);
          } else if (vk.includes('|')) {
            const parts = vk.split('|');
            if (parts.length >= 3) ownedPrints.add(tboPrintKey(parts[0], parts[1], parts[2] ? parts[2].split('+') : [], '-'));
          }
        }
      });
    }
    if (S.own && S.own.groups && typeof S.own.groups.forEach === 'function') {
      S.own.groups.forEach((vals, pk) => {
        if (Array.isArray(vals) && vals.length > 0 && typeof pk === 'string') ownedPrints.add(pk);
      });
    }
    return { ownedPrints, ownedLevels, extremeLegLevels, emLegLevels };
  }

  // v13.6.0: Priority A (>=1.35/O owned Extreme Leg missing icon) -> Priority B (>=1.25/O owned E&M Leg missing FA/foil/std); em-leg-golden retired (0 supply)
  const TBO_TARGET_BIDS = {
    'extreme|legendary|icon': { target: 2700, maxBid: 2795, minPpo: TBO_TIER_A_MIN_PPO, tier: 'A', refSpecId: 'leg-icon' },   // v14.4.0: <= 2,795 (>= 1.45/O)
    'easy-medium|legendary|full-art': { target: 655, maxBid: 703, minPpo: TBO_TIER_B_MIN_PPO, tier: 'B', refSpecId: 'em-leg-fa' },
    'easy-medium|legendary|foil': { target: 570, maxBid: 609, minPpo: TBO_TIER_B_MIN_PPO, tier: 'B', refSpecId: 'em-leg-holo' },
    'easy-medium|legendary|': { target: 155, maxBid: 172, minPpo: TBO_TIER_B_MIN_PPO, tier: 'B', refSpecId: 'em-leg-std' },
    'easy-medium|mythic|foil': { target: 2250, maxBid: 2380, minPpo: TBO_TIER_C_MIN_PPO, tier: 'C', refSpecId: 'em-myth-holo' },
    'easy-medium|mythic|full-art': { target: 2675, maxBid: 2750, minPpo: TBO_TIER_C_MIN_PPO, tier: 'C', refSpecId: 'em-myth-fa' },
    'easy-medium|mythic|': { target: 801, maxBid: 845, minPpo: TBO_TIER_C_MIN_PPO, tier: 'C', refSpecId: 'em-myth-std' },
    'hard-insane|mythic|': { target: 801, maxBid: 845, minPpo: TBO_TIER_C_MIN_PPO, tier: 'C', refSpecId: 'hi-myth-std' },
    'hard-insane|legendary|': { target: 205, maxBid: 211, minPpo: TBO_TIER_C_MIN_PPO, tier: 'C', refSpecId: 'hi-leg-std' },
  };


  // ───── v14.0.11: Sweeper per-bucket price learning ─────
  const TBO_LEARN_LS = 'gdao:tbolearn:v1';
  const TBO_LEARN_STEP_UP = 1.05, TBO_LEARN_STEP_DN = 0.97, TBO_LEARN_FAST_MS = 20 * 60e3;
  const TBO_LEARN_FLOOR_MISS_MAX = 2, TBO_LEARN_COOL_MS = 4 * 3600e3, TBO_LEARN_SYNC_MISS_MS = 45 * 60e3;
  function tboLearnMem() {
    if (!S.tboLearnV) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(TBO_LEARN_LS) || 'null'); } catch (_) {}
      S.tboLearnV = v && typeof v === 'object' ? v : {};
      if (!S.tboLearnV.buckets || typeof S.tboLearnV.buckets !== 'object') S.tboLearnV.buckets = {};
      if (!S.tboLearnV.done || typeof S.tboLearnV.done !== 'object') S.tboLearnV.done = {};
    }
    return S.tboLearnV;
  }
  function tboLearnSave() { try { localStorage.setItem(TBO_LEARN_LS, JSON.stringify(tboLearnMem())); } catch (_) {} }
  function tboLearnBucket(bucket) {
    const m = tboLearnMem(), k = String(bucket || '');
    let b = m.buckets[k];
    if (!b || typeof b !== 'object') b = m.buckets[k] = { bid: 0, fills: 0, misses: 0, floorMisses: 0, lat: [], coolUntil: 0, lastAt: 0 };
    if (!Array.isArray(b.lat)) b.lat = [];
    return b;
  }
  function tboEffFloor(rule, now = Date.now()) {
    const fl = dynNormalFloor(now);
    return rule && rule.tier === 'C' ? Math.max(rule.minPpo, fl) : fl;
  }
  function tboLearnMaxBid(rec, now = Date.now()) {
    try {
      const rule = rec && rec.bucket ? TBO_TARGET_BIDS[rec.bucket] : null;
      if (rule) {
        const pts = Number(rec.pts) > 0 ? Number(rec.pts) : Infinity;
        return Math.min(MKT_PER_BUY_MAX, rule.maxBid, Math.floor(pts / tboEffFloor(rule, now)));
      }
      if (rec && rec.maxBid > 0) return rec.maxBid;
      return MKT_PER_BUY_MAX;
    } catch (_) { return MKT_PER_BUY_MAX; }
  }
  function tboLearnDedup(rec, now) {
    if (!rec || rec.id == null) return false;
    const m = tboLearnMem(), id = String(rec.id);
    if (m.done[id]) return true;
    m.done[id] = now;
    for (const [k, t] of Object.entries(m.done)) if (now - t > 48 * 3600e3) delete m.done[k];
    return false;
  }
  function tboLearnOnStale(rec, now = Date.now()) {
    try {
      if (!rec || !rec.bucket) return null;
      if (tboLearnDedup(rec, now)) return null;
      const b = tboLearnBucket(rec.bucket);
      const placed = Math.round(Number(rec.price) || 0);
      if (!(placed > 0)) return null;
      const maxBid = tboLearnMaxBid(rec, now);
      b.misses = (b.misses || 0) + 1;
      b.lastAt = now;
      if (placed >= maxBid - 2) {
        b.floorMisses = (b.floorMisses || 0) + 1;
        if (b.floorMisses >= TBO_LEARN_FLOOR_MISS_MAX) { b.coolUntil = now + TBO_LEARN_COOL_MS; b.coolMaxBid = maxBid; b.floorMisses = 0; }
      } else {
        const nextBid = Math.min(maxBid, Math.max(placed + 5, Math.round(placed * TBO_LEARN_STEP_UP)));
        b.bid = Math.max(b.bid > 0 ? Math.min(b.bid, maxBid) : 0, nextBid);
        b.floorMisses = 0;
      }
      tboLearnSave();
      return b;
    } catch (_) { return null; }
  }
  function tboLearnOnFill(rec, latMs, now = Date.now()) {
    try {
      if (!rec || !rec.bucket) return null;
      if (tboLearnDedup(rec, now)) return null;
      const b = tboLearnBucket(rec.bucket);
      const placed = Math.round(Number(rec.price) || 0);
      b.fills = (b.fills || 0) + 1;
      b.floorMisses = 0;
      b.coolUntil = 0;
      b.lastAt = now;
      const lat = Math.max(0, Math.round(Number(latMs) || 0));
      b.lat.push([now, lat]); if (b.lat.length > 20) b.lat = b.lat.slice(-20);
      if (placed > 0) {
        if (lat <= TBO_LEARN_FAST_MS) {
          const qf = Number(rec.qsFloor) > 0 ? Number(rec.qsFloor) : 0;
          b.bid = Math.max(qf, Math.round(placed * TBO_LEARN_STEP_DN));
        } else b.bid = placed;
      }
      tboLearnSave();
      return b;
    } catch (_) { return null; }
  }
  function tboLearnDiagLine(now = Date.now()) {
    try {
      const bs = tboLearnMem().buckets || {};
      const parts = [];
      for (const [k, b] of Object.entries(bs)) {
        if (!b || !((b.fills || 0) + (b.misses || 0) > 0 || b.bid > 0 || now < (b.coolUntil || 0))) continue;
        parts.push(k + ' bid ' + (b.bid > 0 ? b.bid + 'o' : '-') + ' · fills ' + (b.fills || 0) + ' · misses ' + (b.misses || 0) + (b.floorMisses ? ' · ceiling misses ' + b.floorMisses : '') + (now < (b.coolUntil || 0) ? ' · cooling ' + fmtDur(b.coolUntil - now) : ''));
      }
      return '  Sweeper Learning: ' + (parts.length ? parts.join(' | ') : 'no fills/misses yet');
    } catch (_) { return '  Sweeper Learning: -'; }
  }

  // ───── v13.6.0: Prove-It-First Pilot Mode (Main Core Priority + Proof Telemetry) ─────
  function tboProofMem() {
    if (!S.tboProofV) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(TBO_PROOF_LS) || 'null'); } catch (_) {}
      S.tboProofV = v && typeof v === 'object' ? v : {};
    }
    const v = S.tboProofV;
    if (!v.orders || typeof v.orders !== 'object') v.orders = {};
    if (!Array.isArray(v.pending)) v.pending = [];
    if (!Array.isArray(v.fills)) v.fills = [];
    if (!(v.placed >= 0)) v.placed = 0;
    if (!(v.filledCount >= 0)) v.filledCount = 0;
    if (!(v.orbsSpent >= 0)) v.orbsSpent = 0;
    if (!(v.ptsGained >= 0)) v.ptsGained = 0;
    return v;
  }
  function tboProofSave() { try { localStorage.setItem(TBO_PROOF_LS, JSON.stringify(tboProofMem())); } catch (_) {} }
  function tboProofRecordFill(meta, cost, df, now = Date.now()) {
    const v = tboProofMem();
    const n = Math.max(1, Number(df) || 1);
    const orbs = Math.max(0, Number(cost) || 0);
    const pts = Math.max(0, Number(meta && meta.pts) || 0) * n;
    v.filledCount = (v.filledCount || 0) + n;
    v.orbsSpent = (v.orbsSpent || 0) + orbs;
    v.ptsGained = (v.ptsGained || 0) + pts;
    v.fills.push({
      ts: now,
      id: meta && meta.id != null ? String(meta.id) : null,
      item: meta && meta.item || '',
      printKey: meta && meta.printKey || '',
      tier: meta && meta.tier || '',
      price: orbs,
      pts,
      ppo: orbs > 0 ? pts / orbs : 0,
    });
    if (v.fills.length > 50) v.fills = v.fills.slice(-50);
    tboProofSave();
  }
  function tboProofOnPlaced(cand, resJson, now = Date.now()) {
    const v = tboProofMem();
    v.placed = (v.placed || 0) + 1;
    const filledNow = resJson && Number(resJson.filled) > 0 ? Number(resJson.filled) : 0;
    const oid = resJson && (resJson.id ?? resJson.orderId ?? (resJson.order && resJson.order.id));
    if (filledNow >= 1) {
      const paid = (resJson && Number(resJson.avgPrice || resJson.fillPrice || resJson.price)) || cand.price;
      tboProofRecordFill({ id: oid, item: cand.item, printKey: cand.printKey, tier: cand.tier, pts: cand.pts }, paid * filledNow, filledNow, now);
      try { tboLearnOnFill({ id: oid != null ? oid : 'imm' + now, bucket: cand.bucket, price: cand.price, qsFloor: cand.qsFloor }, 0, now); } catch (_) {}   // v14.0.11: filled on placement
      return;
    }
    const rec = { item: cand.item, printKey: cand.printKey, name: cand.name, rarity: cand.rarity, combo: cand.combo, tier: cand.tier, price: cand.price, pts: cand.pts, placedAt: now, countedFill: 0, bucket: cand.bucket || '', maxBid: cand.maxBid || 0, qsFloor: cand.qsFloor || 0 };   // v14.0.11
    if (oid != null) v.orders[String(oid)] = rec;
    else v.pending.push(rec);
    tboProofSave();
  }
  function tboSyncMine(j, now = Date.now()) {
    if (!j || j.bad) return;
    const v = tboProofMem();
    const openArr = Array.isArray(j.open) ? j.open : [];
    const closedArr = Array.isArray(j.closed) ? j.closed : [];
    const all = [...openArr, ...closedArr];
    let dirty = false;
    if (v.pending.length) {
      const keep = [];
      for (const p of v.pending) {
        if (!p || now - p.placedAt > 30 * 60e3) { dirty = true; continue; }
        const match = all.find((o) => o && o.side === 'buy' && !ordSpecOf(o) && o.id != null && !v.orders[String(o.id)] && String(o.item || '') === String(p.item) && Number(o.price) === Number(p.price));
        if (match) {
          v.orders[String(match.id)] = { ...p, countedFill: 0 };
          dirty = true;
        } else {
          keep.push(p);
        }
      }
      v.pending = keep;
    }
    const openById = new Map(openArr.filter((o) => o && o.id != null).map((o) => [String(o.id), o]));
    const closedById = new Map(closedArr.filter((o) => o && o.id != null).map((o) => [String(o.id), o]));
    for (const [id, tr] of Object.entries(v.orders)) {
      const o = openById.get(id) || closedById.get(id);
      if (!o) {
        if (now - (tr.placedAt || 0) > 24 * 3600e3) { delete v.orders[id]; dirty = true; }
        continue;
      }
      const filled = Math.max(0, Number(o.filled) || 0);
      const prev = Math.max(0, Number(tr.countedFill) || 0);
      if (filled > prev) {
        try { tboLearnOnFill({ ...tr, id }, now - (tr.placedAt || now), now); } catch (_) {}   // v14.0.11
        const df = filled - prev;
        const unit = Number(o.avgPrice || o.fillPrice || o.price) || tr.price || 0;
        tboProofRecordFill({ id, item: tr.item, printKey: tr.printKey, tier: tr.tier, pts: tr.pts }, unit * df, df, now);
        tr.countedFill = filled;
        dirty = true;
      }
      const qty = Number(o.qty) || 1;
      if (closedById.has(id) && filled <= 0 && now - (tr.placedAt || now) >= TBO_LEARN_SYNC_MISS_MS) {
        try { tboLearnOnStale({ ...tr, id }, now); } catch (_) {}   // v14.0.11: closed unfilled after >= 45 min
      }
      if (closedById.has(id) || filled >= qty) {
        delete v.orders[id];
        dirty = true;
      }
    }
    if (dirty) tboProofSave();
  }
  function tboProofStats() {
    const v = tboProofMem();
    const orbs = Math.round(v.orbsSpent || 0);
    const pts = Math.round(v.ptsGained || 0);
    return {
      placed: v.placed || 0,
      fills: v.filledCount || 0,
      orbsSpent: orbs,
      ptsGained: pts,
      realizedPpo: orbs > 0 ? pts / orbs : null,
      openTracked: Object.keys(v.orders || {}).length,
    };
  }
  // Core (generic leg-icon + active Tier Learning probes) is active whenever unowned leg-icon levels remain (or unknown)
  // OR Tier Learning has an open probe or any active ungraduated tier in TL_WHITELIST.
  function tboCoreActive(now = Date.now()) {
    try {
      if (cfg.orders === false) return false;
      const liLeft = ordLegIconLeft();
      if (liLeft === null || liLeft > 0) return true;
      if (tierLearnOn()) {
        if (tlOpenProbes(now).length > 0) return true;
        for (const id of TL_WHITELIST) {
          const sp = ORD_SPECS.find((x) => x.id === id);
          if (!sp) continue;
          if (ordEmStdBlocked(sp) || ordSpecLeft(sp) === 0) continue;
          const t = tlTier(id);
          if (t.status === 'consistent') continue;
          if (t.status === 'floor-miss' && now < (t.deadUntil || 0)) continue;
          return true;
        }
      }
      return false;
    } catch (_) { return true; }
  }
  function tboMaxOpen(now = Date.now()) {
    return tboCoreActive(now) ? TBO_SIDE_MAX_OPEN : TBO_MAX_OPEN;   // v14.5.0 (C3): strictly 1 pilot while core is active
  }
  // Returns a non-empty reason whenever the Main Core (generic leg-icon or active Tier Learning probes)
  // has pending work that must run first — ensuring Targeted Print Sweeper never displaces or delays core orders.
  function tboCorePendingWhy(now = Date.now()) {
    try {
      if (cfg.orders === false) return '';
      const surp = tboSurplusBal(now);
      if (surp != null && surp >= 150) return '';   // v14.1.0: surplus above core reserve is free to spend
      if (legIconReserve(now) > 0) return 'core priority: generic leg-icon needs first slot';
      if (ordLiWantsMore(now)) return 'core priority: generic leg-icon wants another slot';
      if (tierLearnOn()) {
        const pr = tlPickProbe(now);
        if (pr && pr.sp) return 'core priority: Tier Learning probe ready (' + pr.sp.id + ')';
      }
      return '';
    } catch (_) { return ''; }
  }
  // Orbs held back for the Main Core (generic leg-icon + remaining active Tier Learning probe slots)
  // on top of ordReserveStrict (already-open orders). Targeted Print Sweeper only spends surplus above this.
  function tboCoreReserve(now = Date.now()) {
    try {
      if (cfg.orders === false) return 0;
      let res = legIconReserve(now);
      const li = ORD_SPECS.find((q) => q.id === 'leg-icon');
      if (li && ordLiWantsMore(now)) {
        const fp = ordFillPrice(li, now);
        if (fp > 0) res += fp;
      }
      if (tierLearnOn()) {
        const free = ordFreeBal();
        const freeAfter = free == null ? 0 : Math.max(0, free - res - ordKeep());
        const remSlots = Math.max(0, tlMaxOpenProbes(freeAfter) - tlOpenProbes(now).length);
        if (remSlots > 0) {
          const prices = [];
          for (const id of TL_WHITELIST) {
            const sp = ORD_SPECS.find((x) => x.id === id);
            if (!sp || tlSpecBusy(sp, now) || ordEmStdBlocked(sp) || ordSpecLeft(sp) === 0 || ordCool(sp, now)) continue;
            const t = tlTier(id);
            if (t.status === 'consistent') continue;
            if (t.status === 'floor-miss' && now < (t.deadUntil || 0)) continue;
            const pp = tlProbePrice(sp, now);
            if (pp > 0) prices.push(pp);
          }
          prices.sort((a, b) => b - a);
          for (let i = 0; i < Math.min(remSlots, prices.length); i++) res += prices[i];
        }
      }
      return res;
    } catch (_) { return 0; }
  }
  function tboSurplusBal(now = Date.now()) {
    const free = ordFreeBal();
    if (free == null) return null;
    return Math.max(0, free - ordKeep() - tboCoreReserve(now));
  }

  function tboPlanCandidates(now = Date.now(), opts = {}) {
    if (!opts.cards && (!S.colKnown || !Array.isArray(S.ownedCards))) return [];
    const { ownedPrints, ownedLevels, extremeLegLevels, emLegLevels } = tboOwnershipSets(opts.cards || null);
    const openPrints = opts.openPrints || tboOpenPrintSet(opts.mine || null);
    const seen = new Set();
    const out = [];

    const addCand = (key, name, rarity, mods, diff, marketMeta = null) => {
      if (!key || !name || !rarity) return;
      const k = String(key);
      if (k === AUC_NEVER_KEY) return;
      // v13.6.0: strictly ONLY target prints on ALREADY-OWNED levels so Targeted Print Sweeper
      // NEVER steals or duplicates an unowned level chased by generic leg-icon or generic Easy/Medium orders.
      if (!ownedLevels.has(k)) return;
      const norm = tboNormMods(mods);
      const combo = norm.join('+');
      const pk = tboPrintKey(k, rarity, norm, '-');
      if (seen.has(pk)) return;
      if (ownedPrints.has(pk)) return;
      const item = tboItemKey(k, norm, 1);
      if (openPrints.has(item) || openPrints.has(pk) || openPrints.has(k + '|' + combo)) return;
      const dTier = tboDiffTier(diff);
      const bucket = dTier + '|' + rarity + '|' + combo;
      const rule = TBO_TARGET_BIDS[bucket];
      if (!rule) return;
      if (rule.refSpecId === 'em-myth-holo' || rule.refSpecId === 'em-myth-fa') return;   // v14.0.8: retired
      const pts = copyScore({ rarity, modifiers: norm });
      if (!(pts > 0)) return;
      const effFloor = tboEffFloor(rule, now);   // v14.1.0: dynamic floor 1.40 -> 1.20
      const qsFloor = tboQuickFloor(rarity, norm, diff);
      const maxByRate = Math.floor(pts / effFloor);
      const maxBid = Math.min(MKT_PER_BUY_MAX, rule.maxBid, maxByRate);
      const lb = tboLearnBucket(bucket);
      if (now < (lb.coolUntil || 0) && !(lb.coolMaxBid > 0 && maxBid >= lb.coolMaxBid + 5)) return;   // v14.1.0: skip cooling bucket unless dynamic floor lifted maxBid
      const learned = lb.bid > 0 ? lb.bid : 0;
      if (qsFloor > maxBid) return;

      const obsTop = marketMeta && Number(marketMeta.topBid) > 0 ? Math.round(Number(marketMeta.topBid)) + 1 : 0;
      const obsSold = marketMeta && Number(marketMeta.sold) > 0 ? Math.round(Number(marketMeta.sold) * 0.92) : 0;
      let refAnchor = 0, refBookBid = 0;
      if (rule.refSpecId) {
        try {
          const refSp = ORD_SPECS.find((q) => q.id === rule.refSpecId);
          const rt = refSp ? ordBookTop(refSp, now) : null;
          if (rt > 0) refBookBid = Math.round(rt) + 1;   // v14.2.0: never bid below known competing spec top bid
          const x = refSp ? tlExchangeAsk(refSp, now) : null;
          if (x && x.ref > 0) {
            const floorBid = Math.max(qsFloor, obsTop, refBookBid);
            refAnchor = Math.min(Math.floor(x.ref * TL_ASK_DISC), Math.round(floorBid + TL_ASK_MID_K * (x.ref - floorBid)));
          }
        } catch (_) {}
      }
      const bookFloor = Math.max(qsFloor, obsTop, refBookBid);
      let price;
      if (learned > 0) price = Math.max(bookFloor, learned);   // v14.2.0: learned bucket price anchored to live ref book
      else {
      price = Math.max(bookFloor, obsTop > 0 || refBookBid > 0 ? bookFloor : rule.target);   // v14.2.0: anchor to live book top when known
      if (refAnchor >= bookFloor && refAnchor < price) price = Math.max(bookFloor, refAnchor);
      if (obsSold >= bookFloor && obsSold < price) price = Math.max(bookFloor, obsSold);
      }
      if (price > maxBid) price = maxBid;
      if (price < qsFloor) return;
      const ppo = pts / price;
      if (ppo < BUY_FLOOR_PPO || ppo < effFloor) return;   // v14.1.0: strict >= dynNormalFloor (>= 1.20/O)

      seen.add(pk);
      out.push({
        tier: rule.tier,
        bucket,
        item,
        printKey: pk,
        key: k,
        name: String(name),
        rarity,
        mods: norm,
        combo,
        verLabel: tboVerLabel(norm),
        difficulty: diff,
        setTier: dTier,
        pts,
        qsFloor,
        maxBid,
        price,
        qty: 1,
        ppo,
        volume: Number(marketMeta && marketMeta.volume) || 0,
      });
    };

    const mktItems = Array.isArray(opts.marketItems)
      ? opts.marketItems
      : (S.mkt && S.mkt.list ? [...S.mkt.list.values()] : []);
    for (const e of mktItems) {
      if (!e) continue;
      const card = e.card || e;
      const key = card.key != null ? String(card.key) : (e.key != null ? String(e.key) : '');
      const name = card.name || e.name || '';
      const rarity = card.rarity || e.rarity || '';
      const diff = card.difficulty || e.difficulty || '';
      const mods = Array.isArray(card.modifiers) ? card.modifiers : (Array.isArray(e.mods) ? e.mods : []);
      if (!key || !name || !rarity) continue;
      if (card.signature || card.misprint || mods.includes('special') || mods.includes('vintage')) continue;
      addCand(key, name, rarity, mods, diff, { sold: e.sold, est: e.est, volume: e.volume, topBid: e.topBid });
      if (rarity === 'legendary' && diff === 'Extreme') {
        addCand(key, name, 'legendary', ['icon'], 'Extreme', { volume: e.volume });
      }
      if (tboDiffTier(diff) === 'easy-medium' && rarity === 'legendary') {
        for (const m of [['full-art'], ['foil'], []]) addCand(key, name, 'legendary', m, diff, { volume: e.volume });
      } else if (tboDiffTier(diff) === 'easy-medium' && rarity === 'mythic') {
        for (const m of [['foil'], ['full-art'], []]) addCand(key, name, 'mythic', m, diff, { volume: e.volume });
      }
    }

    // v14.0.7: market items first so a known topBid reaches addCand (owned-level candidates used to be added first and deduped the market copy)
    for (const lv of extremeLegLevels.values()) {
      addCand(lv.key, lv.name, 'legendary', ['icon'], 'Extreme');
    }
    for (const lv of emLegLevels.values()) {
      for (const m of [['full-art'], ['foil'], []]) addCand(lv.key, lv.name, 'legendary', m, lv.difficulty);
    }

    const contents = opts.contents || S.contents;
    if (contents && typeof contents === 'object') {
      for (const [pid, pack] of Object.entries(contents)) {
        if (!pack || !pack.tabs) continue;
        let diff = '';
        if (ORD_SET_PACK_MATCH['easy-medium'](pid)) diff = 'Easy';
        else if (ORD_SET_PACK_MATCH['hard-insane'](pid)) diff = 'Hard';
        else if (ORD_SET_PACK_MATCH.extreme(pid)) diff = 'Extreme';
        if (!diff) continue;
        for (const rar of ['legendary', 'mythic']) {
          for (const row of (pack.tabs[rar] || [])) {
            if (!row || row[0] == null) continue;
            const k = String(row[0]), nm = String(row[1] || row[0]);
            if (diff === 'Extreme' && rar === 'legendary') {
              addCand(k, nm, 'legendary', ['icon'], 'Extreme');
            } else if (diff === 'Easy' && rar === 'legendary') {
              for (const m of [['full-art'], ['foil'], []]) addCand(k, nm, 'legendary', m, 'Easy');
            } else if (diff === 'Easy' && rar === 'mythic') {
              for (const m of [['foil'], ['full-art'], []]) addCand(k, nm, 'mythic', m, 'Easy');
            } else if (diff === 'Hard') {
              addCand(k, nm, rar, [], 'Hard');
            }
          }
        }
      }
    }

    if (legIconOnlyOn() && !tierLearnOn()) {
      for (let i = out.length - 1; i >= 0; i--) if (!(out[i].rarity === 'legendary' && out[i].combo === 'icon')) out.splice(i, 1);
    }
    const hasAB = out.some((x) => x.tier === 'A' || x.tier === 'B');
    const dynFlTbo = dynNormalFloor(now);
    const filtered = (opts.includeTierC ? out : (hasAB ? out.filter((x) => x.tier === 'A' || x.tier === 'B') : out)).filter((x) => x.pts / x.price >= dynFlTbo - 1e-9);   // v14.1.0
    const rankTier = { A: 0, B: 1, C: 2 };
    filtered.sort((a, b) => (rankTier[a.tier] - rankTier[b.tier]) || (b.ppo - a.ppo) || (b.volume - a.volume) || (b.pts - a.pts));
    return filtered;
  }

  // EV-weighted randomized selection across eligible targeted buckets:
  // Priority A (>=1.35/O owned Extreme Leg missing icon) strictly before Priority B (>=1.25/O owned E&M Leg missing FA/foil/std).
  function tboMixPick(cands, maxSpend = Infinity, now = Date.now(), rng = Math.random) {
    const allowB = !legIconOnlyOn() || tierLearnOn();
    const dynFlMix = dynNormalFloor(now);
    let afford = (cands || []).filter((c) => c && c.qty === 1 && c.price <= maxSpend && (allowB || tboCandIsLegIcon(c)) && c.pts > 0 && c.price > 0 && c.pts / c.price >= dynFlMix - 1e-9);   // v14.1.0
    if (!legIconOnlyOn() && !tierLearnOn()) {
      afford = afford.filter((c) => tboCandIsLegIcon(c) || !fishBlockWhy(c.price, now));
    }
    if (!afford.length) return null;
    const tierA = afford.filter((c) => c.tier === 'A');
    const tierB = afford.filter((c) => c.tier === 'B');
    const pool = tierA.length ? tierA : (tierB.length ? tierB : afford);
    const byBucket = new Map();
    for (const c of pool) {
      const bk = c.bucket || (c.setTier + '|' + c.rarity + '|' + c.combo);
      if (!byBucket.has(bk)) byBucket.set(bk, []);
      byBucket.get(bk).push(c);
    }
    const buckets = [...byBucket.entries()];
    const prof = ordMixProfile(now, rng);
    const weights = buckets.map(([bk, arr]) => {
      const topPpo = arr[0] ? arr[0].ppo : 1;
      const dw = (prof.w && prof.w[bk]) || 1;
      return Math.pow(topPpo, 2) * dw;
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    let r = rng() * sum, pickedArr = buckets[buckets.length - 1][1];
    for (let i = 0; i < buckets.length; i++) { r -= weights[i]; if (r <= 0) { pickedArr = buckets[i][1]; break; } }
    const topK = pickedArr.slice(0, Math.min(8, pickedArr.length));
    return topK[Math.floor(rng() * topK.length)] || topK[0];
  }

  // v14.2.2: per-order stale-cancel failure backoff (session state). 1st fail 10-18m, 2nd 30-45m, 3rd+ 2 h.
  function tboCancelFailActive(o, now = Date.now()) {
    const m = S.tboCancelFail; if (!m || !o || o.id == null) return false;
    const f = m[String(o.id)];
    return !!(f && f.until > now);
  }
  function tboCancelFailNote(o, er, now = Date.now()) {
    if (!o || o.id == null) return 0;
    const m = S.tboCancelFail || (S.tboCancelFail = {});
    const f = m[String(o.id)] || (m[String(o.id)] = { n: 0, until: 0 });
    f.n++;
    const ms = f.n <= 1 ? rnd(10, 18) * 60e3 : f.n === 2 ? rnd(30, 45) * 60e3 : 2 * 3600e3;
    f.until = now + ms;
    warn('targeted stale cancel failed ' + f.n + 'x (' + String(er || '').slice(0, 220) + ') - backing off ' + Math.round(ms / 60e3) + 'm for this order');
    return ms;
  }
  function tboCancelFailClear(o) { try { if (o && o.id != null && S.tboCancelFail) delete S.tboCancelFail[String(o.id)]; } catch (_) {} }
  function tboCancelFailPrune(open) {
    const m = S.tboCancelFail; if (!m) return;
    const ids = new Set((open || []).filter((o) => o && o.id != null).map((o) => String(o.id)));
    for (const k of Object.keys(m)) if (!ids.has(k)) delete m[k];
  }

  function tboStalePick(now = Date.now()) {
    const open = tboOpenOrders();
    if (open.length || (S.mine && !S.mine.bad && Array.isArray(S.mine.open))) { try { tboCancelFailPrune(open); } catch (_) {} }   // v14.2.2: never prune on an unknown/bad Orders read
    if (!open.length) return null;
    const { ownedPrints } = tboOwnershipSets();
    const ids = ordSeen().ids || {};
    for (const o of open) {
      if (tboCancelFailActive(o, now)) continue;   // v14.2.2: backed off after repeated cancel failures
      if (legIconOnlyOn() && !tboOrderIsLegIcon(o) && !(tierLearnOn() && tboIsSweeperOrder(o))) continue;   // v14.2.0: allow cancelling Sweeper's own Tier B orders when tierLearnOn
      const parts = typeof o.item === 'string' && o.item.startsWith('plain|') ? o.item.split('|') : [];
      const trRec = o.id != null ? (tboProofMem().orders || {})[String(o.id)] : null;
      const key = (o.card && o.card.key != null ? String(o.card.key) : '') || (parts[1] || '');
      const rarity = (o.card && o.card.rarity) || (trRec && trRec.rarity) || (key ? tboRarityOfKey(key) : '') || '';
      const pr = mktParseItem(o.item, o.card);
      const mods = (o.card && Array.isArray(o.card.modifiers) ? o.card.modifiers : null) || (pr && pr.mods) || (parts[2] ? parts[2].split('+').filter(Boolean) : []);
      if (key && rarity && ownedPrints.has(tboPrintKey(key, rarity, mods, '-'))) {
        return { o, why: 'print already owned' };
      }
      const x = o.id != null ? ids[String(o.id)] : null;
      const t0 = Date.parse(o.createdAt || o.created || o.at || '') || (x && x.t) || 0;
      if (t0 > 0 && now - t0 >= TBO_STALE_MS) {
        return { o, why: 'unfilled for ' + Math.round((now - t0) / 60e3) + 'm' };
      }
      // v14.2.0: outbid rotation when a known live ref spec top bid exceeds our Sweeper order (>= 20m old) and re-pricing still fits maxBid
      if (t0 > 0 && now - t0 >= 20 * 60e3 && Number(o.price) > 0) {
        const rec = o.id != null ? (tboProofMem().orders || {})[String(o.id)] : null;
        const rule = rec && rec.bucket ? TBO_TARGET_BIDS[rec.bucket] : null;
        const refSp = rule && rule.refSpecId ? ORD_SPECS.find((q) => q.id === rule.refSpecId) : null;
        const rt = refSp ? ordBookTop(refSp, now) : null;
        const mb = rec ? tboLearnMaxBid(rec, now) : 0;
        if (rt > 0 && Number(o.price) < rt && rt + 1 <= mb) {
          return { o, why: 'outbid by spec book (' + Number(o.price) + ' < ' + rt + ')', outbid: true };
        }
      }
    }
    return null;
  }

  function tboCardPanel() {
    const tl = $$('[role="tablist"]').find((t) => $$('[role="tab"]', t).some((b) => /^By card$/.test(txt(b))));
    return tl ? tl.parentElement : null;
  }
  function tboReadForm(panel) {
    if (!panel) return null;
    const h2 = panel.querySelector('h2');
    const title = h2 ? txt(h2).trim() : '';
    const headSmall = h2 && h2.parentElement ? txt(h2.parentElement.querySelector('small')) : '';
    const verBtns = $$('button[aria-pressed]', panel).filter((b) => (b.closest && b.closest('[class*="vpick"]')) || /^(Standard|Holo|Full art|Icon|Gold)/i.test(txt(b)));
    const activeVerBtn = verBtns.find((b) => b.getAttribute('aria-pressed') === 'true');
    const activeVer = activeVerBtn ? (activeVerBtn.querySelector('b') ? txt(activeVerBtn.querySelector('b')) : txt(activeVerBtn)).trim() : '';
    const yourOrder = $$('small', panel).some((s) => /^Your buy order$/i.test(txt(s)));
    const orderRadio = $$('[role="radio"]', panel).find((r) => /^Buy order\b/i.test(txt(r)) || /^Buy order$/i.test(txt(r.querySelector && r.querySelector('b'))));
    // v14.0.2: live "By card" DOM (Market bundle): the "Price each" input sits INSIDE its <label><small>Price each</small>…<input></label>,
    // but "How many" is a stepper <div class=field><label class=caps for=ID>How many</label><span class=stepper><button>−</button><input id=ID>…
    // so the qty input is only reachable through label[for] -> input#ID (the same lookup the working generic ordReadForm uses).
    const forLabels = (i) => {
      if (!i.id) return '';
      try { return $$('label[for]', panel).filter((l) => l.htmlFor === i.id || l.getAttribute('for') === i.id).map((l) => txt(l)).join(' '); } catch (_) { return ''; }
    };
    const inpLabel = (i) => txt(i.closest && i.closest('label')) + ' ' + forLabels(i) + ' ' + (i.getAttribute('aria-label') || '') + ' ' + (i.placeholder || '');
    const fieldText = (i) => { const d = i.closest && i.closest('[class*="field"]'); return d ? txt(d) : ''; };
    const allIn = $$('input', panel).filter((i) => i.type !== 'search' && i.type !== 'checkbox');
    const priceIn = allIn.find((i) => /Price each/i.test(inpLabel(i))) || allIn.find((i) => i.parentElement && /Price each/i.test(txt(i.parentElement)));
    const qtyIn = allIn.find((i) => i !== priceIn && /How many/i.test(inpLabel(i))) || allIn.find((i) => i !== priceIn && i.parentElement && /How many/i.test(txt(i.parentElement))) || allIn.find((i) => i !== priceIn && /^How many\b/i.test(fieldText(i)));
    const place = $$('button', panel).find((b) => /^Place buy order$/i.test(txt(b)));
    return {
      title,
      headSmall,
      activeVer,
      hasVerBtns: verBtns.length > 0,
      yourOrder,
      order: orderRadio ? orderRadio.getAttribute('aria-checked') === 'true' : null,
      orderRadio,
      priceIn,
      qtyIn,
      price: priceIn ? Number(String(priceIn.value).replace(/[^\d]/g, '')) : NaN,
      qty: qtyIn ? Number(String(qtyIn.value).replace(/[^\d]/g, '')) : NaN,
      place,
    };
  }
  function tboCandPpo(cand, price = null) {
    if (!cand) return NaN;
    let pts = Number(cand.pts);
    if (!(pts > 0)) { try { pts = copyScore({ rarity: cand.rarity, modifiers: cand.mods || (cand.combo ? String(cand.combo).split('+') : []) }); } catch (_) { pts = NaN; } }
    const p = price != null ? Number(price) : Number(cand.price);
    return pts > 0 && p > 0 ? pts / p : NaN;
  }
  function tboFormOk(f, cand) {
    if (!f) return 'card buy form not found';
    if (!cand || cand.qty !== 1) return 'invalid targeted candidate (qty must be 1)';
    if (f.title.toLowerCase() !== String(cand.name).trim().toLowerCase()) return 'title mismatch: "' + f.title + '" vs "' + cand.name + '"';
    const rarLab = RLAB[cand.rarity] || cand.rarity;
    if (!f.headSmall || !new RegExp('\\b' + rarLab + '\\b', 'i').test(f.headSmall)) return 'rarity mismatch: "' + (f.headSmall || 'missing') + '" vs "' + rarLab + '"';
    if (f.hasVerBtns) {
      if (!f.activeVer || f.activeVer.toLowerCase() !== cand.verLabel.toLowerCase()) return 'version mismatch: "' + (f.activeVer || 'none') + '" vs "' + cand.verLabel + '"';
    } else {
      const verRe = new RegExp('\\b' + String(cand.verLabel).replace(/[.*+?^$()|[\]\\]/g, '\\$&') + '\\b', 'i');
      if (!verRe.test(f.headSmall)) return 'version mismatch (single-ver): "' + f.headSmall + '" vs "' + cand.verLabel + '"';
    }
    if (f.yourOrder) return 'already have an open buy order on this item';
    if (f.order !== true) return '"Buy order" mode is not selected';
    if (f.price !== cand.price) return 'price mismatch: ' + f.price + ' vs ' + cand.price;
    { const fl = dynNormalFloor(); const pp = tboCandPpo(cand, f.price); if (!(pp >= fl - 1e-9)) return 'below ' + fl.toFixed(2) + ' pts/orb at ' + f.price + 'o (' + (Number.isFinite(pp) ? pp.toFixed(2) : '?') + '/O)'; }   // v14.0.2
    if (f.qty !== 1) return 'qty mismatch: ' + f.qty + ' (must be 1)';
    if (!usable(f.place)) return '"Place buy order" button is disabled';
    return '';
  }

  function tboCanPlace(now = Date.now()) {
    if (cfg.targetedOrders === false || cfg.orders === false) return { ok: false, why: 'disabled' };
    if (!cfg.running) return { ok: false, why: 'paused' };
    const dr = dayRestActive(now);
    if (dr.active) return { ok: false, why: dr.why };
    if (now < (S.tboPausedUntil || 0)) return { ok: false, why: 'circuit breaker (' + fmtDur(S.tboPausedUntil - now) + ')' };
    if (now < (S.tboNextAt || 0)) return { ok: false, why: 'spacing (' + fmtDur(S.tboNextAt - now) + ')' };
    if (!S.colKnown || !Array.isArray(S.ownedCards) || S.colSuspect) return { ok: false, why: 'collection not ready' };
    const m = S.mine && !S.mine.bad ? S.mine : aucMineRef();
    if (!m || !Array.isArray(m.open)) return { ok: false, why: 'open orders unknown' };
    const d = tboDay(now);
    if (d.placed >= TBO_DAY_MAX) return { ok: false, why: 'daily cap (' + d.placed + '/' + TBO_DAY_MAX + ')' };
    const maxOpen = tboMaxOpen(now);
    const open = tboPilotOpenOrders(m);   // v14.0.3
    const openCnt = open.length + (S.tboPend || 0);   // v14.5.0 (C3): include placements since last Orders read
    if (openCnt >= maxOpen) return { ok: false, why: (tboCoreActive(now) ? 'side-task cap (' : 'open cap (') + openCnt + '/' + maxOpen + ')' };
    const coreWhy = tboCorePendingWhy(now);
    if (coreWhy) return { ok: false, why: coreWhy };
    return { ok: true, why: 'ready', openCount: open.length, maxOpen, dayPlaced: d.placed, pilotMode: tboCoreActive(now) };
  }

  async function tboPlaceOne(cand) {
    const now = Date.now();
    if (!cand || cand.qty !== 1) return { ok: false, why: 'invalid candidate' };
    { const pp = tboCandPpo(cand);   // v14.0.2: per-order >= 1.25/O filter — skip THIS candidate only; the Sweeper keeps running for other >= 1.25/O targets
      const fl = dynNormalFloor(); if (!(pp >= fl - 1e-9)) return { ok: false, skip: true, why: 'below ' + fl.toFixed(2) + ' pts/orb (' + (Number.isFinite(pp) ? pp.toFixed(2) : '?') + '/O) — skipped this candidate' }; }
    if (legIconOnlyOn() && !tierLearnOn() && !(cand.rarity === 'legendary' && cand.combo === 'icon')) return { ok: false, why: 'Legendary Icon only: targeted orders are limited to Legendary Icon' };   // v13.2.1 / v13.6.0
    const coreWhy = tboCorePendingWhy(now);
    if (coreWhy) return { ok: false, why: coreWhy };   // v13.6.0: main core (generic leg-icon + Tier Learning) always keeps strict priority
    { const tboCnt = tboPilotOpenOrders().length + (S.tboPend || 0); if (tboCnt >= tboMaxOpen(now)) return { ok: false, why: 'side-task cap reached (' + tboCnt + '/' + tboMaxOpen(now) + ')' }; }
    if (!legIconOnlyOn() && !tierLearnOn() && !tboCandIsLegIcon(cand)) { const fw = fishBlockWhy(cand.price); if (fw) return { ok: false, why: fw }; }   // v13.2.3
    { const rs = ordReserveStrict(), b = balance(), surp = tboSurplusBal(now);   // v13.2.1 / v13.6.0: strict reserve + core surplus only
      if (rs == null || b == null || surp == null) return { ok: false, why: ORD_RESERVE_UNKNOWN };
      if (rs + cand.price > b) return { ok: false, why: 'would leave less than the ' + Math.round(rs).toLocaleString() + ' orbs open buy orders need' };
      if (cand.price > surp) return { ok: false, why: 'price ' + cand.price + ' exceeds surplus ' + Math.floor(surp) + ' after core leg-icon & Tier Learning reserve' }; }
    const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
    if (!ex) return { ok: false, why: 'no Exchange tab' };
    if (!pressed(ex)) { await pause(400, 900); await hpress(ex); await sleep(rnd(800, 1500)); }
    const buySeg = byText(document, 'button[aria-pressed]', /^Buy$/);
    if (!buySeg) return { ok: false, why: 'no Buy section' };
    if (!pressed(buySeg)) { await pause(400, 900); await hpress(buySeg); await sleep(rnd(800, 1400)); }
    const cardTab = $$('[role="tab"]').find((b) => /^By card$/.test(txt(b)));
    if (!cardTab) return { ok: false, why: 'no "By card" tab' };
    if (cardTab.getAttribute('aria-selected') !== 'true') { await pause(400, 900); await hpress(cardTab); await sleep(rnd(800, 1400)); }

    let panel = tboCardPanel();
    if (!panel) return { ok: false, why: 'By card panel not found' };
    const searchIn = panel.querySelector('input[type="search"], input[placeholder="Search levels"]');
    if (!searchIn) return { ok: false, why: 'Search levels input not found' };
    if (!(await htype(searchIn, cand.name))) return { ok: false, why: 'could not type level name' };
    await sleep(rnd(700, 1400));

    const rarLab = RLAB[cand.rarity] || cand.rarity;
    const rows = $$('button', panel).filter((b) => /bo-res/.test(b.className || '') || (b.querySelector('small') && b.closest && b.closest('[class*="bo-list"]')));
    const wantName = String(cand.name).trim().toLowerCase();
    const exactRows = rows.filter((b) => {
      const grow = b.querySelector('[class*="grow"]') || b;
      const smEl = grow.querySelector('small') || b.querySelector('small');
      const amtEl = b.querySelector('[class*="bo-amt"]');
      const sm = smEl ? txt(smEl) : '';
      const amt = amtEl ? txt(amtEl) : '';
      let nm = txt(grow);
      if (sm) nm = nm.replace(sm, '');
      if (amt && grow === b) nm = nm.replace(amt, '');
      nm = nm.replace(/\s+/g, ' ').trim().toLowerCase();
      if (nm !== wantName) return false;
      if (!new RegExp('\\b' + rarLab + '\\b', 'i').test(sm)) return false;
      if (cand.difficulty && /\b(Easy|Medium|Hard|Insane|Extreme)\b/i.test(sm) && !new RegExp('\\b' + cand.difficulty + '\\b', 'i').test(sm)) return false;
      return true;
    });
    if (exactRows.length !== 1) return { ok: false, why: exactRows.length === 0 ? 'no exact search result for ' + cand.name + ' (' + rarLab + ')' : 'ambiguous search results (' + exactRows.length + ') for ' + cand.name + ' (' + rarLab + ')' };
    await pause(350, 800);
    await hpress(exactRows[0]);
    await sleep(rnd(900, 1600));

    panel = tboCardPanel();
    if (!panel) return { ok: false, why: 'card detail panel vanished' };
    const verBtns = $$('button[aria-pressed]', panel).filter((b) => (b.closest && b.closest('[class*="vpick"]')) || /^(Standard|Holo|Full art|Icon|Gold)/i.test(txt(b)));
    if (verBtns.length) {
      const targetVerBtn = verBtns.find((b) => {
        const lbl = (b.querySelector('b') ? txt(b.querySelector('b')) : txt(b)).trim();
        return lbl.toLowerCase() === cand.verLabel.toLowerCase();
      });
      if (!targetVerBtn) return { ok: false, why: 'version button "' + cand.verLabel + '" not found' };
      if (!pressed(targetVerBtn)) { await pause(350, 800); await hpress(targetVerBtn); await sleep(rnd(700, 1300)); }
    }

    panel = tboCardPanel();
    let f = tboReadForm(panel);
    if (f && f.orderRadio && f.order !== true) {
      await pause(350, 750); await hpress(f.orderRadio); await sleep(rnd(500, 1000));
      f = tboReadForm(tboCardPanel());
    }
    if (!f || !f.priceIn || !f.qtyIn) return { ok: false, why: 'Price each / How many inputs missing' };
    if (!(await htype(f.priceIn, String(cand.price)))) return { ok: false, why: 'could not type bid price' };
    if (f.qty !== 1) {
      if (!(await htype(f.qtyIn, '1'))) return { ok: false, why: 'could not set qty=1' };
    }
    await sleep(rnd(700, 1400));

    f = tboReadForm(tboCardPanel());
    const bad = tboFormOk(f, cand);
    if (bad) return { ok: false, why: 'fail-closed abort: ' + bad };

    await pause(450, 1000);
    await hpress(f.place, () => f.place.isConnected && !agreeGate());
    const cb = await waitFor(() => $$('[role="alertdialog"], [role="dialog"]').find((x) => !x.closest('#' + HUD_ID) && /Buy order for/i.test(txt(x)) && $$('button', x).some((b) => /^Place buy order$/i.test(txt(b)))), 8000);
    if (!cb) return { ok: false, why: 'no confirm dialog for ' + cand.name };
    const ct = txt(cb);
    const cq = Number((/Buy order for\s+(\d+)\b/i.exec(ct) || [])[1]);
    const cpRaw = (/at\s+(?:up to\s+)?([\d,]+)\b/i.exec(ct) || [])[1];
    const cp = cpRaw ? Number(cpRaw.replace(/,/g, '')) : NaN;
    if (cq !== 1 || cp !== cand.price) {
      const cancelB = $$('button', cb).find((b) => /^Cancel$/i.test(txt(b)));
      if (cancelB) await hpress(cancelB);
      return { ok: false, why: 'confirm modal mismatch (qty=' + cq + ', price=' + cp + ', expected 1 @ ' + cand.price + ')' };
    }
    const okB = $$('button', cb).find((b) => /^Place buy order$/i.test(txt(b)) && usable(b));
    if (!okB) return { ok: false, why: 'confirm button unavailable' };

    const seq0 = S.mktSeq || 0;
    S.ordArm = { kind: 'item', item: cand.item, key: cand.key, rarity: cand.rarity, combo: cand.combo, qty: 1, price: cand.price, until: Date.now() + 25e3 };
    try {
      await pause(450, 1000);
      await hpress(okB, () => okB.isConnected && !agreeGate());
      const done = await waitFor(() => (S.mktSeq || 0) > seq0 && !!S.lastMkt && mktReqMatches(S.lastMkt.req, 'item'), 15000);
      if (!done || !S.lastMkt || !S.lastMkt.ok) return { ok: false, why: 'order request failed' };
    } finally {
      S.ordArm = null;
    }

    ordPendAdd(cand.price, cand.price);   // v13.2.1
    S.tboPend = (S.tboPend || 0) + 1;   // v14.5.0 (C3): track Sweeper pending separately from core FISH_MAX_OPEN
    if (S.mine) S.mine.at = 0;
    if (!S.tboRecentItems) S.tboRecentItems = new Map();
    const placedAt = Date.now();
    S.tboRecentItems.set(cand.item, placedAt);
    S.tboRecentItems.set(cand.printKey, placedAt);
    S.tboRecentItems.set(cand.key + '|' + cand.combo, placedAt);
    const d = tboDay(now);
    d.placed = (d.placed || 0) + 1;
    d.orbs = (d.orbs || 0) + cand.price;
    d.lastAt = Date.now();
    tboDaySave();
    try { tboProofOnPlaced(cand, S.lastMkt && S.lastMkt.json, placedAt); } catch (_) {}
    S.tboFails = 0;
    S.tboNextAt = Date.now() + logNormMs(8 * 60e3, 0.5, 4 * 60e3, 28 * 60e3);
    tboNote('placed [Pilot T' + cand.tier + '] ' + cand.name + ' (' + cand.rarity + ' · ' + cand.verLabel + ') x1 @ ' + cand.price.toLocaleString() + 'o (' + cand.ppo.toFixed(2) + ' pts/o)');
    return { ok: true, cand };
  }

  // v14.2.2: read an Orders-table row CELL BY CELL. tr.textContent glues adjacent <td>s together
  // ("The YangireIcon · Legendary2,7000 of 1OpenCancel"), which broke price (?!\d), "(^|\D)0 of 1" and "\bOpen\b" row matching.
  function ordRowCells(tr) {
    try { return $$('td', tr).map((td) => txt(td).replace(/\s+/g, ' ').trim()); } catch (_) { return []; }
  }
  function ordRowSummary(rows) {
    try { return rows.slice(0, 4).map((tr) => ordRowCells(tr).filter(Boolean).join(' | ').slice(0, 90)).join(' ; ') || 'none'; } catch (_) { return '?'; }
  }
  function ordPriceCellRe(price, upTo) {
    const p = String(Number(price)).replace(/\B(?=(\d{3})+(?!\d))/g, ',?');
    return upTo ? new RegExp('^up to\\s*' + p + '$') : new RegExp('^(?:up to\\s*)?' + p + '$');
  }
  function ordQtyCellOk(cell, filled, qty) { return new RegExp('^' + (Number(filled) || 0) + '\\s*of\\s*' + (Number(qty) || 1) + '$').test(String(cell || '')); }
  function ordStatusCellOk(cell) { return /^(Open|Not enough orbs)$/i.test(String(cell || '').trim()); }
  function ordRowHasCancel(tr) { try { return $$('button', tr).some((x) => /^Cancel$/.test(txt(x))); } catch (_) { return false; } }
  // single-card (targeted / Sweeper) buy order row: [name + version · rarity] [price] [filled of qty] [status] [Cancel]
  function tboRowIsOrder(tr, o, nm) {
    const c = ordRowCells(tr);
    if (c.length < 4) return false;
    if (tr.querySelector('[data-rarity]') && /^up to\b/.test(c[1] || '')) return false;   // a rarity (spec) order row, never a single-card order
    if (nm && !c[0].toLowerCase().includes(nm)) return false;
    if (!ordPriceCellRe(o.price, false).test(c[1] || '')) return false;
    if (!ordQtyCellOk(c[2], Number(o.filled) || 0, Number(o.qty) || 1)) return false;
    if (!ordStatusCellOk(c[3])) return false;
    return ordRowHasCancel(tr);
  }
  // rarity (spec) buy order row: [rarity + version cards + set] [up to price] [filled of qty] [status] [Cancel]
  function ordRowIsSpec(tr, sp, price, filled, qty, vlab, looseVer) {
    const c = ordRowCells(tr);
    if (c.length < 4) return false;
    const r = tr.querySelector('[data-rarity]');
    if (!r || r.getAttribute('data-rarity') !== sp.rarity) return false;
    if (!ordPriceCellRe(price, true).test(c[1] || '')) return false;
    if (!ordQtyCellOk(c[2], filled, qty)) return false;
    if (vlab && !(looseVer ? new RegExp('\\b' + vlab + '\\b', 'i').test(c[0]) : c[0].includes(vlab + ' cards'))) return false;
    if (!ordStatusCellOk(c[3])) return false;
    return ordRowHasCancel(tr);
  }

  async function tboCancelOne(stale) {
    const o = stale && stale.o;
    if (legIconOnlyOn() && !tboOrderIsLegIcon(o) && !(tierLearnOn() && tboIsSweeperOrder(o))) return 'Legendary Icon only is ON - existing non-Legendary-Icon orders are never auto-cancelled';   // v14.2.0
    if (!o || o.id == null) return 'no order id';
    const bo = $$('main button').find((x) => /^Buy orders/.test(txt(x)));
    if (!bo) return 'no "Buy orders" list';
    await pause(350, 800); await hpress(bo); await sleep(rnd(900, 1600));
    const trRec0 = o.id != null ? (tboProofMem().orders || {})[String(o.id)] : null;
    const nm = String((o.card && o.card.name) || (trRec0 && trRec0.name) || '').trim().toLowerCase();   // v14.2.2: proof-record name when o.card is absent
    const allRows = $$('main table tbody tr');
    const rows = allRows.filter((tr) => tboRowIsOrder(tr, o, nm));
    if (rows.length !== 1) return 'could not isolate targeted order row (' + rows.length + ' rows; table rows ' + allRows.length + '; seen: ' + ordRowSummary(allRows) + ')';
    const btn = $$('button', rows[0]).find((x) => /^Cancel$/.test(txt(x)) && usable(x));
    if (!btn) return 'no Cancel button on targeted order row';
    const seq = S.cancelSeq || 0;
    S.cancelArm = { id: o.id, until: Date.now() + 25e3 };
    try {
      await pause(500, 1100);
      await hpress(btn, () => btn.isConnected && !agreeGate());
      const answered = await waitFor(() => (S.cancelSeq || 0) > seq, 18e3);
      const r = S.lastCancel;
      if (!(answered && r && r.ok && String(r.id) === String(o.id))) return answered ? 'cancel refused' : 'no answer from cancel';
    } finally { S.cancelArm = null; }
    const d = tboDay();
    d.rotated = (d.rotated || 0) + 1;
    tboDaySave();
    if (S.mine) S.mine.at = 0;
    tboNote('cancelled targeted order (' + stale.why + ')');
    if (/^unfilled/.test(String(stale.why || ''))) {   // v14.0.11: stale -> learn a higher bid for this bucket
      try {
        const tr = (tboProofMem().orders || {})[String(o.id)];
        let rec = tr ? { ...tr, id: o.id } : null;
        if (!rec) {
          const parts = typeof o.item === 'string' && o.item.startsWith('plain|') ? o.item.split('|') : [];
          const key = (o.card && o.card.key != null ? String(o.card.key) : '') || (parts[1] || '');
          const pr = mktParseItem(o.item, o.card);
          const rarity = (o.card && o.card.rarity) || (key ? tboRarityOfKey(key) : '') || '';
          const mods = (o.card && Array.isArray(o.card.modifiers) ? o.card.modifiers : null) || (pr && pr.mods) || (parts[2] ? parts[2].split('+').filter(Boolean) : []);
          const diff = (o.card && o.card.difficulty) || '';
          const norm = tboNormMods(mods);
          const bucket = diff ? tboDiffTier(diff) + '|' + rarity + '|' + norm.join('+') : '';
          rec = { id: o.id, bucket, price: Number(o.price) || 0, pts: copyScore({ rarity, modifiers: norm }) };
        }
        if (!(Number(rec.price) > 0)) rec.price = Number(o.price) || 0;
        tboLearnOnStale(rec, Date.now());
        try { nlNoteStaleCancel(o.id, Date.now()); } catch (_) {}
      } catch (_) {}
    }
    return null;
  }

  async function maybeTargetedOrders(now = Date.now()) {
    if (cfg.targetedOrders === false || cfg.orders === false || !cfg.running) return 0;
    if (S.breakUntil > now || agreeGate() || restGate(now) || dayRestActive(now).active) return 0;
    if ((S.tboPausedUntil || 0) > now || (S.tboNextAt || 0) > now) return 0;   // v14.2.2: spacing / breaker apply to stale rotations too (was bypassed whenever stale0 was set -> ~20 s loop)
    const stale0 = tboStalePick(now);
    const chk = tboCanPlace(now);
    if (!stale0 && !chk.ok) return 0;
    let picked = null;
    if (!stale0) {
      const surplus = tboSurplusBal(now);
      if (surplus == null || surplus < 150) return 0;
      const cands = tboPlanCandidates(now);
      picked = tboMixPick(cands, surplus, now);
      if (!picked) { S.tboNextAt = now + rnd(TBO_GAP_MS[0], TBO_GAP_MS[1]); return 0; }
    }
    if (!visitOk(now)) { S.tboNextAt = now + Math.min(visitWaitMs(now), Math.max(60e3, hDelay(visitWaitMs(now), now))); return 0; }
    visitNote(now);
    let wentMarket = false;
    try {
      if (!location.pathname.startsWith('/market')) {
        setStatus(stale0 ? 'Rotating stale targeted buy order…' : 'Placing targeted single-card buy order…', 'work');
        const mk = navLink(/^Market$/);
        if (!mk) { warn('targeted orders: no Market link'); S.tboNextAt = Date.now() + logNormMs(8 * 60e3, 0.5, 4 * 60e3, 28 * 60e3); return 0; }
        S.mktAway = true;
        wentMarket = true;
        await pause(450, 1000); await hpress(mk);
        if (!(await waitFor(() => location.pathname.startsWith('/market'), 8000))) { warn('targeted orders: Market page did not open'); return 0; }
        await sleep(rnd(1000, 1800));
      }
      if (!S.mine || S.mine.bad || now - (S.mine.at || 0) > ORD_MINE_MAX_AGE || stale0) {
        const t0 = Date.now();
        const ot = byText(document, 'button[aria-pressed]', /^Orders$/);
        if (ot) {
          if (!pressed(ot)) { await pause(350, 800); await hpress(ot); }
          await waitFor(() => S.mine && S.mine.at > t0 && !S.mine.bad, 8000);
          await sleep(rnd(800, 1400));
        }
      }
      const stale = tboStalePick(Date.now());
      if (stale) {
        const er = await tboCancelOne(stale);
        if (er) tboCancelFailNote(stale.o, er); else tboCancelFailClear(stale.o);   // v14.2.2: per-order backoff on failure
        S.tboNextAt = Date.now() + logNormMs(8 * 60e3, 0.5, 4 * 60e3, 28 * 60e3);
        paint();
        return rnd(1500, 3000);
      }
      if (!picked) return 0;
      const res = await tboPlaceOne(picked);
      if (!res.ok && res.skip) {   // v14.0.2: a < 1.25/O candidate skip is not a failure (no circuit breaker)
        tboNote('skipped ' + picked.name + ': ' + res.why);
        S.tboNextAt = Date.now() + logNormMs(8 * 60e3, 0.5, 4 * 60e3, 28 * 60e3);
        paint();
        return rnd(1500, 3000);
      }
      if (!res.ok) {
        S.tboFails = (S.tboFails || 0) + 1;
        warn('targeted order failed (' + S.tboFails + '/' + TBO_CB_MAX_FAILS + '): ' + res.why);
        if (S.tboFails >= TBO_CB_MAX_FAILS) {
          S.tboPausedUntil = Date.now() + TBO_CB_PAUSE_MS;
          warn('targeted orders circuit breaker tripped — pausing for 45 min');
        } else {
          S.tboNextAt = Date.now() + logNormMs(8 * 60e3, 0.5, 4 * 60e3, 28 * 60e3);
        }
        paint();
        return rnd(1500, 3000);
      }
      paint();
      return rnd(1500, 3000);
    } finally {
      // v14.2.2: every path that started a targeted visit (early return, exception, "Market page did not open") leaves at least the 4 min minimum gap
      if (!((S.tboNextAt || 0) > Date.now() + 60e3)) S.tboNextAt = Date.now() + logNormMs(8 * 60e3, 0.5, 4 * 60e3, 28 * 60e3);
      try { await closeMktDialogs(); } catch (_) {}
      if (wentMarket) {
        await sleep(rnd(800, 1600));
        await goHome();
      }
    }
  }


  // ───── v14.3.0: Instant Sell-to-Buy-Order Arbitrage (Market -> Exchange -> Sell -> "Buy orders first") ─────
  const SBO_LS = 'gdao:sboday:v1';
  const SBO_DAY_MAX = 60;          // v14.6.0: wider stealth ceiling (configurable via cfg.sboDayMax)
  const SBO_BATCH_MAX = 8;         // v14.6.0: wider per-visit ceiling (configurable via cfg.sboBatchMax)
  const SBO_LOSS_MARGIN = 0.12;    // v14.6.0: require loss_per_orb < rate - 0.12
  const SBO_GAP_MS = [8 * 60e3, 30 * 60e3];
  const sboDayMax = () => Math.max(5, Math.min(120, Number(cfg.sboDayMax) || SBO_DAY_MAX));
  const sboBatchMax = () => Math.max(1, Math.min(15, Number(cfg.sboBatchMax) || SBO_BATCH_MAX));
  const SBO_CB_MAX_FAILS = 3, SBO_CB_PAUSE_MS = 45 * 60e3;
  const SBO_REGEN_CEIL = 4200;   // never sell dupes when regenBal >= 4,200 (never push wallet near 5,000 cap)

  function sboDay(now = Date.now()) {
    const k = new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!S.sboDayV || S.sboDayV.k !== k) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(SBO_LS) || 'null'); } catch (_) {}
      S.sboDayV = v && v.k === k ? v : { k, sold: 0, orbs: 0, netPts: 0, lastAt: 0 };
    }
    return S.sboDayV;
  }
  function sboDaySave() { try { localStorage.setItem(SBO_LS, JSON.stringify(S.sboDayV)); } catch (_) {} }
  function sboNote(t) { S.sboLog = [fmtCheckTime(Date.now()) + ' ' + t, ...(S.sboLog || [])].slice(0, 6); log('sell-to-buy-order:', t); }

  function sboItemFailActive(item, now = Date.now()) {
    const m = S.sboItemFail; if (!m || !item) return false;
    const f = m[String(item)];
    return !!(f && f.until > now);
  }
  function sboItemFailNote(item, why, now = Date.now()) {
    if (!item) return 0;
    const m = S.sboItemFail || (S.sboItemFail = {});
    const f = m[String(item)] || (m[String(item)] = { n: 0, until: 0 });
    f.n++;
    const ms = f.n <= 1 ? rnd(10, 18) * 60e3 : f.n === 2 ? rnd(30, 45) * 60e3 : 2 * 3600e3;
    f.until = now + ms;
    warn('sell-to-buy-order skipped ' + item + ' (' + f.n + 'x: ' + String(why || '').slice(0, 160) + ') - backing off ' + Math.round(ms / 60e3) + 'm');
    return ms;
  }
  function sboItemFailClear(item) { try { if (item && S.sboItemFail) delete S.sboItemFail[String(item)]; } catch (_) {} }

  function sboNetFromGross(gross) {
    const g = Math.floor(Number(gross) || 0);
    if (!(g > 0)) return 0;
    return Math.max(0, g - Math.max(1, Math.floor(g * 0.02)));   // exact AppState Mt(price, 'plain') 2% fee
  }
  // Evaluate one /api/market/sellable item strictly: n>=2 keep-1, never Zorin/fav/special/signed/supreme/vintage, beats QS & EV gate
  function sboEvalItem(it, now = Date.now()) {
    const no = (why) => ({ ok: false, why });
    if (!it || typeof it.item !== 'string' || !it.card) return no('invalid item');
    if (sboItemFailActive(it.item, now)) return no('item backoff');
    if (!it.item.startsWith('plain|')) return no('not plain');
    const c = it.card;
    if (String(c.key) === AUC_NEVER_KEY || String(c.uid) === AUC_NEVER_UID) return no('Zorin');
    if (c.signature || c.misprint || c.artistCopy || c.valueless || c.rarity === 'impossible') return no('trophy/protected');
    if ((c.modifiers || []).includes('special')) return no('special');
    if (S.favs && S.favs.has(String(c.key))) return no('favorite');
    if (protectReason(c)) return no('protected: ' + protectReason(c));
    const pr = mktParseItem(it.item, c);
    if (!pr) return no('unparseable plain item');
    const cntSite = Number(it.count) || 0;
    if (cntSite < 2) return no('need n>=2 (site count ' + cntSite + ')');
    if (!S.colKnown || !S.own || !S.own.groups || S.colSuspect) return no('collection not ready');
    const pk = printKey({ key: c.key, rarity: c.rarity, modifiers: pr.mods });
    const grp = S.own.groups.get(pk);
    const nHave = grp ? grp.length : 0;
    if (nHave < 2) return no('need n>=2 (owned ' + nHave + ')');
    const gross = Number(it.sellNow) || 0;
    if (!(gross > 0)) return no('no buy order');
    const net = sboNetFromGross(gross);
    const qs = dqsQuickSellOrbs(c) || sellPrice(c) || 0;
    if (!(net > qs)) return no('net ' + net + ' <= quick-sell ' + qs);
    const rate = Math.max(dqsRate(now) || 0, aucSafeRate() || 0);
    if (!(rate > 0)) return no('reinvestment rate unknown');
    const sc = copyScore({ rarity: c.rarity, modifiers: pr.mods });
    const loss = dupMarginal(sc, nHave);
    const lossPerOrb = loss / Math.max(1, net);
    const gain = net * rate - loss;
    const minGain = Math.max(0.15 * loss, 12);
    if (!(lossPerOrb < rate - SBO_LOSS_MARGIN)) return no('loss/orb ' + lossPerOrb.toFixed(2) + ' >= ' + (rate - SBO_LOSS_MARGIN).toFixed(2));
    if (!(gain >= minGain)) return no('net pts gain ' + gain.toFixed(1) + ' < ' + minGain.toFixed(1));
    const verLabel = tboVerLabel(pr.mods);
    return { ok: true, item: it.item, name: String(c.name || ''), key: String(c.key), uid: c.uid || null, rarity: c.rarity, mods: pr.mods, verLabel, nHave, cntSite, gross, net, qs, loss, lossPerOrb, gain, rate };
  }
  // Structured DOM reader for the card drawer's Sell-now block (.sellopt) — never brittle flat-row text regex
  function sboReadSellOpt(root = document) {
    const blocks = $$('div[class*="sellopt"]', root);
    for (const blk of blocks) {
      const btn = $$('button', blk).find((b) => /^Sell now\b/i.test(txt(b)) && usable(b));
      if (!btn) continue;
      let price = 0, net = 0;
      const kids = $$('div, span, p', blk);
      for (const el of kids) {
        const t = txt(el);
        const m1 = /^Sell now\s+([\d,]+)$/i.exec(t);
        if (m1 && !price) price = Number(m1[1].replace(/,/g, '')) || 0;
        const m2 = /^You get\s+([\d,]+)$/i.exec(t);
        if (m2 && !net) net = Number(m2[1].replace(/,/g, '')) || 0;
      }
      if (!price) {
        const mb = /^Sell now\s+([\d,]+)$/i.exec(txt(btn));
        if (mb) price = Number(mb[1].replace(/,/g, '')) || 0;
      }
      if (!net && price > 0) net = sboNetFromGross(price);
      if (price > 0 && net > 0) return { blk, btn, price, net };
    }
    return null;
  }
  // Find exact duplicate tile on Exchange -> Sell grid (requires name + version + xN badge with N >= 2)
  function sboFindTile(cand, root = document) {
    const nm = cand.name.trim().toLowerCase();
    const ver = cand.verLabel.trim().toLowerCase();
    const tiles = $$('section[class*="grid"] button', root);
    const hits = tiles.filter((b) => {
      const titleEl = b.querySelector('b');
      if (!titleEl || txt(titleEl).trim().toLowerCase() !== nm) return false;
      const verEl = b.querySelector('[class*="version"]');
      if (verEl && !txt(verEl).toLowerCase().includes(ver)) return false;
      const badgeMatch = /\u00d7(\d+)/.exec(txt(b));
      if (!badgeMatch || Number(badgeMatch[1]) < 2) return false;
      return usable(b);
    });
    return hits.length === 1 ? hits[0] : null;
  }
  function sboCanRun(now = Date.now()) {
    if (cfg.sellToBuyOrder === false || cfg.sell === false || !cfg.running) return { ok: false, why: 'disabled' };
    if (S.breakUntil > now || agreeGate() || restGate(now) || dayRestActive(now).active) return { ok: false, why: 'paused/rest' };
    if (S.aucLive || S.tgt) return { ok: false, why: 'auction/save active' };
    if ((S.sboPausedUntil || 0) > now) return { ok: false, why: 'circuit breaker (' + fmtDur(S.sboPausedUntil - now) + ')' };
    if ((S.sboNextAt || 0) > now) return { ok: false, why: 'spacing (' + fmtDur(S.sboNextAt - now) + ')' };
    const reg = regenBal(balance());
    if (reg != null && reg >= SBO_REGEN_CEIL) return { ok: false, why: 'regen ' + Math.round(reg) + ' >= ' + SBO_REGEN_CEIL + ' (cap-safe pause)' };
    if (!S.colKnown || !S.own || !S.own.groups || S.colSuspect) return { ok: false, why: 'collection not ready' };
    const d = sboDay(now), cap = sboDayMax();
    if (d.sold >= cap) { liqCapHit('sboDay', now); return { ok: false, why: 'daily cap (' + d.sold + '/' + cap + ')' }; }
    return { ok: true, why: 'ready' };
  }
  async function maybeSellToBuyOrder(now = Date.now()) {
    const chk = sboCanRun(now);
    if (!chk.ok) return 0;
    if (!visitOk(now)) { S.sboNextAt = now + Math.min(visitWaitMs(now), Math.max(60e3, hDelay(visitWaitMs(now), now))); return 0; }
    visitNote(now);
    S.sboNextAt = now + logNormMs(15 * 60e3, 0.4, SBO_GAP_MS[0], SBO_GAP_MS[1]);
    let wentMarket = false, soldNow = 0;
    try {
      setStatus('Checking Sell -> Buy orders first for high-EV duplicate arbitrage…', 'work');
      if (!location.pathname.startsWith('/market')) {
        const mk = navLink(/^Market$/);
        if (!mk) { sboNote('no Market link'); return 0; }
        S.mktAway = true; wentMarket = true;
        await pause(450, 1000); await hpress(mk);
        if (!(await waitFor(() => location.pathname.startsWith('/market'), 8000))) { sboNote('Market page did not open'); return 0; }
        await sleep(rnd(900, 1600));
      }
      const ex = byText(document, 'button[aria-pressed]', /^Exchange$/);
      if (!ex) { sboNote('no Exchange tab'); return 0; }
      if (!pressed(ex)) { await pause(350, 800); await hpress(ex); await sleep(rnd(700, 1300)); }
      const t0 = Date.now();
      const sellSeg = byText(document, 'button[aria-pressed]', /^Sell$/);
      if (!sellSeg) { sboNote('no Sell sub-tab'); return 0; }
      const wasSell = pressed(sellSeg);
      if (!wasSell) { await pause(350, 800); await hpress(sellSeg); }
      if (!wasSell || !S.sellable || Date.now() - S.sellable.at > 60e3) await waitFor(() => S.sellable && S.sellable.at > t0, 7000);
      await sleep(rnd(600, 1200));
      const sortSel = document.querySelector('select[aria-label="Sort"]');
      if (sortSel && sortSel.value !== 'orders') {
        const t1 = Date.now();
        const selSet = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
        if (selSet) selSet.call(sortSel, 'orders'); else sortSel.value = 'orders';
        sortSel.dispatchEvent(new Event('change', { bubbles: true }));
        await waitFor(() => S.sellable && S.sellable.at > t1 && S.sellable.sort === 'orders', 6000);
        await sleep(rnd(500, 1000));
      }
      const items = (S.sellable && Array.isArray(S.sellable.items)) ? S.sellable.items : [];
      const cands = items.map((it) => sboEvalItem(it, Date.now())).filter((x) => x.ok).sort((a, b) => (a.lossPerOrb - b.lossPerOrb) || (b.gain - a.gain)).slice(0, sboBatchMax());
      if (!cands.length) {
        sboNote('no qualifying duplicate buy-order arbitrage on page 1');
        S.sboNextAt = Date.now() + rnd(20, 35) * 60e3;
        return 0;
      }
      const d = sboDay();
      for (const cand of cands) {
        if (d.sold >= sboDayMax()) break;
        const regNow = regenBal(balance());
        if (regNow != null && regNow >= SBO_REGEN_CEIL) break;
        const tile = sboFindTile(cand, document);
        if (!tile) { sboItemFailNote(cand.item, 'tile not uniquely isolated on grid'); continue; }
        const seqItem = (S.pageItem && S.pageItem.seq) || 0;
        await pause(400, 900); await hpress(tile);
        await waitFor(() => S.pageItem && S.pageItem.seq > seqItem && S.pageItem.item === cand.item, 6000);
        await sleep(rnd(500, 1000));
        const liveMine = S.pageItem && S.pageItem.item === cand.item ? S.pageItem.mine : null;
        if (liveMine && Number(liveMine.have) < 2) { sboItemFailNote(cand.item, 'live have < 2'); await closeMktDialogs(); continue; }
        const opt = sboReadSellOpt(document);
        const liveNet = liveMine && liveMine.sale && liveMine.sale.to === 'order' ? Number(liveMine.sale.net) || 0 : 0;
        const expectNet = liveNet > 0 ? liveNet : (opt ? opt.net : 0);
        if (!opt || !(expectNet > cand.qs) || expectNet * cand.rate - cand.loss < Math.max(0.20 * cand.loss, 15)) {
          sboItemFailNote(cand.item, 'drawer Sell-now payout dropped or missing');
          await closeMktDialogs();
          continue;
        }
        const seq = S.sellNowSeq || 0;
        S.sellNowBlocked = false;
        S.sellNowArm = { item: cand.item, expect: expectNet, uid: cand.uid, until: Date.now() + 25e3 };
        try {
          await pause(400, 900); await hpress(opt.btn);
          const cb = await waitFor(() => { const b = confirmBox(); return b && /Sell now for/i.test(txt(b)) ? b : null; }, 5000);
          const sb = cb && $$('button', cb).find((x) => /^Sell now$/i.test(txt(x)) && usable(x));
          if (!sb) { S.sellNowArm = null; sboItemFailNote(cand.item, 'confirm box missing'); await closeMktDialogs(); continue; }
          await pause(450, 1000);
          if (!(await hpress(sb, () => S.sellNowArm && confirmBox() === cb))) { S.sellNowArm = null; await closeMktDialogs(); continue; }
          const answered = await waitFor(() => (S.sellNowSeq || 0) > seq || S.sellNowBlocked, 20e3);
          S.sellNowArm = null;
          if (S.sellNowBlocked) { S.sellNowBlocked = false; cfg.sellToBuyOrder = false; save(); warn('sell-to-buy-order switched OFF by safety interlock'); break; }
          const res = S.lastSellNow;
          if (answered && res && res.ok) {
            const amt = Number(res.amount) || expectNet;
            d.sold++; d.orbs += amt; d.netPts += Math.round(amt * cand.rate - cand.loss); d.lastAt = Date.now(); sboDaySave();
            liqRecord('sbo', amt, cand.loss, 1);
            soldNow++; S.sboFails = 0; sboItemFailClear(cand.item);
            stats.sold++; stats.soldOrbs += amt; stats.soldPts += cand.loss;
            sboNote('sold ' + cand.name + ' (' + cand.verLabel + ' ' + cand.rarity + ', kept ' + (cand.nHave - 1) + ') for +' + amt + 'o net (+' + Math.round(amt * cand.rate - cand.loss) + ' net pts)');
            markCollectionStale('sell-to-buy-order');
          } else {
            S.sboFails = (S.sboFails || 0) + 1;
            sboItemFailNote(cand.item, answered ? 'HTTP ' + (res && res.status) : 'no answer');
            if (S.sboFails >= SBO_CB_MAX_FAILS) { S.sboPausedUntil = Date.now() + SBO_CB_PAUSE_MS; warn('sell-to-buy-order circuit breaker tripped — pausing 45 min'); break; }
          }
        } finally { S.sellNowArm = null; }
        await closeMktDialogs();
        await sleep(rnd(800, 1500));
      }
      if (soldNow > 0) { paint(); return rnd(1500, 3000); }
      return 0;
    } finally {
      if (!((S.sboNextAt || 0) > Date.now() + 60e3)) S.sboNextAt = Date.now() + logNormMs(15 * 60e3, 0.4, SBO_GAP_MS[0], SBO_GAP_MS[1]);
      try { await closeMktDialogs(); } catch (_) {}
      if (wentMarket) { await sleep(rnd(800, 1600)); await goHome(); }
    }
  }

  // ───── v14.3.0: Passive Collector Trophy Alert (Read-Only, Non-Zorin Special / Signed / Supreme) ─────
  // Strictly read-only: NEVER auto-lists, NEVER clicks sell/auction, Zorin hard-banned, 0 extra API calls.
  function trophyAlerts() {
    try {
      if (!S.colKnown || !Array.isArray(S.ownedCards)) return [];
      const out = [];
      for (const c of S.ownedCards) {
        if (!c || !c.uid) continue;
        if (String(c.key) === AUC_NEVER_KEY || String(c.uid) === AUC_NEVER_UID) continue;   // Zorin hard-banned
        const isSpec = (c.modifiers || []).includes('special');
        const isSig = !!c.signature;
        const isSup = c.rarity === 'impossible';
        if (!isSpec && !isSig && !isSup) continue;
        const pts = copyScore(c);
        if (!(pts > 0)) continue;
        const estGross = Math.round(pts / 0.25);   // conservative collector market baseline (~0.25 pts/orb -> ~5.3x after 5% fee @ 1.40/O)
        const estNet = Math.floor(estGross * 0.95);
        const redeployPts = Math.round(estNet * 1.40);
        const mult = redeployPts / pts;
        const tag = isSup ? 'Supreme' : isSpec ? 'Special' : 'Signed';
        out.push({ uid: c.uid, key: String(c.key), name: c.name || ('#' + c.key), rarity: c.rarity, tag, pts: Math.round(pts), estNet, redeployPts, mult });
      }
      out.sort((a, b) => b.redeployPts - a.redeployPts);
      return out.slice(0, 6);
    } catch (_) { return []; }
  }
  function trophyDiagLine() {
    const a = trophyAlerts();
    if (!a.length) return 'Trophy Alert: none (non-Zorin Special/Signed/Supreme; read-only)';
    return 'Trophy Alert (read-only, manual approval): ' + a.map((x) => x.name + ' [' + x.tag + '] ~' + x.estNet.toLocaleString() + 'o net -> +' + Math.round(x.redeployPts - x.pts).toLocaleString() + ' net pts (' + x.mult.toFixed(1) + 'x)').join(' ; ');
  }
  function sboDiagLine(now = Date.now()) {
    const d = sboDay(now), chk = sboCanRun(now);
    return 'Sell-to-Buy-Order: ' + (cfg.sellToBuyOrder !== false ? 'ON' : 'OFF') + ' | Today: ' + d.sold + '/' + sboDayMax() + ' sold, +' + d.orbs.toLocaleString() + 'o, +' + d.netPts.toLocaleString() + ' net pts | ' + chk.why;
  }

  function aucSnipeReserve(ppo) {
    return ppo >= AUC_SNIPE_RELAX_RESERVE_PPO ? ordReserveOverflow() : ordReserveStrict();
  }
  function aucSnipeEval(e, bid, now = Date.now()) {
    const no = (why) => ({ ok: false, why, ppo: 0, marg: 0, unowned: false });
    if (!e || !(bid > 0)) return no('invalid auction');
    const p = aucPlain(e);
    if (!p) return no('not an eligible plain card');
    if (!S.colKnown || !S.own || !S.own.groups) return no('collection unknown');
    if (S.colPartial) return no('collection read is partial (holdings versions still loading)');   // v14.6.0 fix
    const c = mktCard(p);
    const ownedGrp = S.own.groups.get(printKey(c));
    const verOwned = (S.verCount && S.verCount.get(versionKey(c))) || 0;
    const unowned = (!ownedGrp || !ownedGrp.length) && !(verOwned > 0);
    const marg = unowned ? copyScore(c) : mktValue(p);
    if (!(marg > 0)) return no('marginal points unknown');
    const ppo = marg / bid;
    if (ppo < BUY_FLOOR_PPO) return no('below 0.70 hard floor');
    if (cfg.aucSnipeAll !== false) {
      const snFloor = dynNormalFloor(now);
      if (ppo < snFloor) return no('below ' + snFloor.toFixed(2) + ' snipe floor');
      const d = aucDay();
      if ((d.wins || 0) >= AUC_SNIPE_DAY_WINS) return no('daily snipe win cap (' + d.wins + '/' + AUC_SNIPE_DAY_WINS + ')');
      if ((d.orbs || 0) + bid > AUC_SNIPE_DAY_ORBS) return no('daily snipe orb cap (' + (d.orbs || 0) + '/' + AUC_SNIPE_DAY_ORBS + ')');
      if (buyWaitForCap(now)) {
        const left = (e.endsAt || 0) - aucNow();
        const b = balance() || 0, reg = regenBal(b) || 0, nonReg = Math.max(0, b - reg);
        const held = aucSnipeReserve(ppo);
        const highEvOk = unowned && ppo >= AUC_SNIPE_HIGH_PPO && left > 0 && left <= AUC_SNIPE_HIGH_WIN_MS && held != null && (nonReg - held) >= bid + ordKeep();
        // v13.3.5: real surplus above the strict open-order reserve + reserve may snipe: non-regen payout orbs (ending < 2 h) or regen orbs (>= 1.35, ending within 12 min)
        const surplusOk = held != null && (b - held) >= bid + ordKeep();
        const nonRegOk = surplusOk && nonReg > 0 && left > 0 && left <= AUC_SNIPE_HIGH_WIN_MS && (nonReg - held) >= bid + ordKeep();
        const regenOk = surplusOk && ppo >= snFloor && left > AUC_BID_MIN_LEFT && left <= AUC_END_WIN;
        if (!highEvOk && !nonRegOk && !regenOk) return no(BUY_WAIT_WHY);
      }
    }
    return { ok: true, why: 'ok', ppo, marg, unowned };
  }

  function tboStatusShort(now = Date.now()) {
    const chk = tboCanPlace(now);
    const open = tboPilotOpenOrders().length, maxOpen = tboMaxOpen(now), d = tboDay(now);
    const pf = tboProofStats();
    const modeTag = tboCoreActive(now) ? 'pilot' : 'full';
    const cands = S.colKnown ? tboPlanCandidates(now) : [];
    const top = cands[0];
    const proofStr = 'proof ' + pf.fills + '/' + pf.placed + ' fills (+' + pf.ptsGained.toLocaleString() + ' pts' + (pf.realizedPpo != null ? ', ' + pf.realizedPpo.toFixed(2) + '/O' : '') + ')';
    return open + '/' + maxOpen + ' ' + modeTag + ' · ' + d.placed + '/' + TBO_DAY_MAX + ' today · ' + proofStr + (top ? ' · next [T' + top.tier + '] ' + top.name + ' (' + top.verLabel + ') @ ' + top.price + 'o (' + top.ppo.toFixed(2) + ')' : ' · ' + chk.why);
  }
  function tboDiagLines(now = Date.now()) {
    try {
      const open = tboPilotOpenOrders().length, maxOpen = tboMaxOpen(now), pilot = tboCoreActive(now), otherPlain = tboOtherPlainOpen().length;
      const coreRes = Math.round(tboCoreReserve(now) || 0);
      const surp = tboSurplusBal(now);
      const coreWhy = tboCorePendingWhy(now);
      const pf = tboProofStats();
      const cands = S.colKnown ? tboPlanCandidates(now) : [];
      const nA = cands.filter((c) => c.tier === 'A').length, nB = cands.filter((c) => c.tier === 'B').length;
      return [
        `Targeted Print Sweeper: ${cfg.targetedOrders !== false ? 'ON' : 'OFF'} | Mode: ${pilot ? 'SIDE PILOT (max 1 open while core active)' : 'FULL (max 3 open)'} | Open: ${open}/${maxOpen}${otherPlain ? ' (+' + otherPlain + ' other single-card order' + (otherPlain > 1 ? 's' : '') + ' not placed by the Sweeper)' : ''} | Core reserve: ${coreRes.toLocaleString()}o | Surplus: ${surp == null ? '?' : Math.round(surp).toLocaleString()}o${coreWhy ? ' | Gate: ' + coreWhy : ''}`,
        tboLearnDiagLine(now),
        `  Proof telemetry: placed ${pf.placed} · fills ${pf.fills} · orbs spent ${pf.orbsSpent.toLocaleString()} · pts gained +${pf.ptsGained.toLocaleString()} · realized ${pf.realizedPpo != null ? pf.realizedPpo.toFixed(2) + ' pts/orb' : '-'} | Eligible owned prints: T-A ${nA}, T-B ${nB} | Min per order: ${dynNormalFloor(now).toFixed(2)} pts/orb (dynamic 1.35->1.30)`,
      ];
    } catch (_) { return []; }
  }

  const ORD_SPECS = [
    { id: 'leg-icon', rarity: 'legendary', combo: 'icon', ver: 'Icon', set: 'any', p0: 3000, qmax: 2, multi: 4 },
    { id: 'em-leg-golden', rarity: 'legendary', combo: 'golden', ver: 'Gold', set: 'easy-medium', p0: 420, qmax: 1, passive: true },
    { id: 'em-leg-holo', rarity: 'legendary', combo: 'foil', ver: 'Holo', set: 'easy-medium', p0: 525, qmax: 3, passive: true },   // v14.6.0: qmax 1 -> 3 (slot uptime)
    { id: 'em-leg-fa', rarity: 'legendary', combo: 'full-art', ver: 'Full art', set: 'easy-medium', p0: 625, qmax: 3, passive: true },   // v14.6.0: qmax 1 -> 3 (slot uptime)
    { id: 'em-myth-holo', rarity: 'mythic', combo: 'foil', ver: 'Holo', set: 'easy-medium', p0: 2250, qmax: 1, passive: true },
    { id: 'em-myth-fa', rarity: 'mythic', combo: 'full-art', ver: 'Full art', set: 'easy-medium', p0: 2675, qmax: 1, passive: true },
    { id: 'em-leg-std', rarity: 'legendary', combo: '', ver: 'Standard', set: 'easy-medium', p0: 155, qmax: 8, protectSetLevels: true },   // v14.6.0: qmax 2 -> 8 (slot uptime)
    { id: 'em-myth-std', rarity: 'mythic', combo: '', ver: 'Standard', set: 'easy-medium', p0: 801, qmax: 1 },
    { id: 'hi-myth-std', rarity: 'mythic', combo: '', ver: 'Standard', set: 'hard-insane', p0: 801, qmax: 1 },
    { id: 'hi-leg-std', rarity: 'legendary', combo: '', ver: 'Standard', set: 'hard-insane', p0: 205, qmax: 1 },
    { id: 'leg-std', rarity: 'legendary', combo: '', ver: 'Standard', set: 'any', p0: 320, qmax: 1, protectSetLevels: true },
    { id: 'leg-fa', rarity: 'legendary', combo: 'full-art', ver: 'Full art', set: 'any', p0: 1550, qmax: 1 },
    { id: 'myth-std', rarity: 'mythic', combo: '', ver: 'Standard', set: 'any', p0: 1365, qmax: 1 },
    { id: 'epic-icon', rarity: 'epic', combo: 'icon', ver: 'Icon', set: 'any', p0: 480, qmax: 1 },
    { id: 'leg-holo', rarity: 'legendary', combo: 'foil', ver: 'Holo', set: 'any', p0: 1300, qmax: 1 },
    { id: 'myth-fa', rarity: 'mythic', combo: 'full-art', ver: 'Full art', set: 'any', p0: 5800, qmax: 1 },
    { id: 'myth-holo', rarity: 'mythic', combo: 'foil', ver: 'Holo', set: 'any', p0: 5400, qmax: 1 },
  ];
  const ORD_HOLD_MAX = Infinity, ORD_DAY_N = Infinity, ORD_DAY_ORBS = Infinity,   // v11.1: no held / daily order limits   // v10.5: +epic icon spec and the 3,000 icon bid (was 9,000 / 6 / 16,000)
    ORD_MINE_MAX_AGE = 10 * 60e3, ORD_QUOTE_MAX_AGE = 20e3;
  const OD_LS = 'gdao:ordday:v1';
  const RLAB = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic' };
  function ordDay() {
    const k = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    if (!S.ordDayV || S.ordDayV.k !== k) { let v = null; try { v = JSON.parse(localStorage.getItem(OD_LS) || 'null'); } catch (_) {} S.ordDayV = v && v.k === k ? v : { k, orbs: 0, n: 0, fails: 0 }; }
    return S.ordDayV;
  }
  function ordDaySave() { try { localStorage.setItem(OD_LS, JSON.stringify(S.ordDayV)); } catch (_) {} }
  function ordNote(t) { S.ordLog = [fmtCheckTime(Date.now()) + ' ' + t, ...(S.ordLog || [])].slice(0, 4); log('buy orders:', t); }
  const ordScore = (sp) => copyScore({ rarity: sp.rarity, modifiers: sp.combo ? [sp.combo] : [] });
  // v11.5/11.6 (David: replace the fixed price caps with the Exchange's points gate): the highest price that still passes is floor(marginal / max(MKT_MIN_PPO, MKT_EDGE x best pack pts/orb)),
  // at most MKT_PER_BUY_MAX (6,000) per card, so every fill - at the limit or cheaper - beats the best pack by at least 15%. sp.p0 is only the legacy figure the ledger uses to recognise old orders.
  // No held-orb cap (v11.1 removed it on purpose): orders are limited only by this gate, the 150 + next-pack reserve and the 6,000 per-card limit.
  function ordGatePrice(sp) { const best = mktBestPts(); if (!(best > 0)) return null; const s = ordScore(sp); if (!(s > 0)) return null; return Math.min(MKT_PER_BUY_MAX, Math.floor(s / ordNeedPpo(best))); }
  // ───── v12.1: buy-order fill model (David, Dec 16: "buy orders must have a certain minimum to what will actually buy something") ─────
  // How an order fills (site bundle + public order books, Dec 16): a seller's card goes to the HIGHEST matching bid (item bids and "any <rarity> <version>"
  // spec bids together; a skip-owned bid only matches levels its owner lacks), and the Sell sheet only offers "sell to order" when the order pays more than
  // quick-sell after the 2% fee. So an order fills only if  price > quick-sell of the card (after fee)  AND  price > every competing bid for that card.
  // Below that line it sits forever with its orbs held (David's orders at a wallet-capped 633). Price = the fill line, never the gate (the seller gets OUR price).
  // starting fill lines = the median price sellers actually took from orders, Dec 14-16 (public item books, 90 sampled items; ANALYSIS.md §12)
  const ORD_SUPER_FAST_MS = 15 * 60e3, ORD_LINE_SUPER_DN = 0.985;   // v14.2.0: gentler fast-fill step-down -1.5% (was -3% = -93o on leg-icon)
  const ORD_LINE_DN = 0.9925;   // v14.2.0: -0.75% on 15-25m fills (was -1.5%); never walks below live book top+1
  const ORD_FILL_DEFAULT = { 'leg-icon': 2700, 'em-leg-golden': 420, 'em-leg-holo': 525, 'em-leg-fa': 625, 'em-myth-holo': 2250, 'em-myth-fa': 2675, 'em-leg-std': 155, 'em-myth-std': 801, 'hi-myth-std': 801, 'hi-leg-std': 205, 'epic-icon': 610, 'leg-std': 346, 'myth-std': 1510, 'leg-holo': 1510, 'leg-fa': 1550, 'myth-fa': 5900, 'myth-holo': 5400 };   // v13.2.0
  const ORD_BOOK_LS = 'gdao:ordbook:v1', ORD_BOOK_TTL = 45 * 60e3, ORD_SEEN_LS = 'gdao:ordseen:v1', ORD_CANCEL_DAY_MAX = 18, ORD_REAL_K = 0.8;   // v14.2.0: 45m book TTL, 18 cancels/day (>=8m spacing)
  function ordSpecGraduated(sp) { try { return !!(sp && tierLearnOn() && TL_WHITELIST.includes(sp.id) && tlTier(sp.id).status === 'consistent'); } catch (_) { return false; } }
  const ordFee = (p) => Math.max(1, Math.floor(p * 0.02));
  function ordQuickFloor(sp) {   // smallest price whose seller net beats quick-sell for the best-paying difficulty in sp.set
    let q = 0; for (const d of ordSetDiffs(ordSpecSet(sp))) q = Math.max(q, sellPrice({ rarity: sp.rarity, modifiers: sp.combo ? [sp.combo] : [], difficulty: d }) || 0);
    let p = q + 1; while (p - ordFee(p) <= q) p++; return p;
  }
  function ordBookMem() { if (!S.ordBook) { let v = null; try { v = JSON.parse(localStorage.getItem(ORD_BOOK_LS) || 'null'); } catch (_) {} S.ordBook = v && typeof v === 'object' ? v : {}; } return S.ordBook; }
  // v14.4.2: leg-icon book top expires after 15m while regen >= 4,100 (45m otherwise / other specs)
  function ordBookTtl(sp) { try { if (sp && sp.id === 'leg-icon') { const r = regenBal(balance()); if (r != null && r >= LI_PRE_TTL_REGEN) return LI_PRE_BOOK_TTL; } } catch (_) {} return ORD_BOOK_TTL; }
  function ordBookTop(sp, now = Date.now()) { const b = ordBookMem()[sp.id]; return b && b.src === 'v1443' && now - b.at < ordBookTtl(sp) && b.top > 0 ? b.top : null; }   // v14.4.3: ignore tops cached by the old listed-median reader
  function ordBookSingleTop(sp, now = Date.now()) { const b = ordBookMem()[sp.id]; if (!b || b.src !== 'v1443' || !(now - b.at < ordBookTtl(sp))) return null; const t1 = b.top1 > 0 ? b.top1 : (Array.isArray(b.obs) ? b.obs.reduce((mx, x) => (x && Array.isArray(x.p) && x.p[0] > mx ? x.p[0] : mx), 0) : 0); return t1 > 0 ? t1 : null; }
  // ───── v14.4.2 pre-cap leg-icon step-up (fill leg-icon before the 4,700 daytime overflow-on line) ─────
  const LI_PRE_TTL_REGEN = 4100, LI_PRE_BOOK_TTL = 15 * 60e3, LI_PRE_REGEN = 4250, LI_PRE_KEEP_REGEN = 3800;
  const LI_PRE_IDLE_MS = 25 * 60e3, LI_PRE_OUTBID_MS = 5 * 60e3, LI_PRE_GAP_MS = 15 * 60e3, LI_PRE_STEP = 1.035, LI_PRE_MIN_PPO = 1.38;
  // v14.5.0 (H1): smooth time-to-cap pts/orb ladder across all active tiers (anchored at top+1 so cheap books cost 0 extra)
  function preCapMinPpo(sp, reg) {
    const base = sp && sp.id === 'leg-icon' ? ORD_ADAPT_LI_MIN_PPO : ORD_ADAPT_MIN_PPO;
    if (reg == null || !isFinite(reg) || reg < 4250) return base;
    const pts = [[4250, 1.38], [4500, 1.30], [4700, 1.25], [4900, 1.20]];   // v14.6.4: smooth pre-cap floor >= 1.20
    if (reg >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      if (reg >= x0 && reg <= x1) return y0 + (y1 - y0) * ((reg - x0) / (x1 - x0));
    }
    return base;
  }
  function liPreCapPrice(sp) { const sc = ordScore(sp); let r = null; try { r = regenBal(balance()); } catch (_) {} const mp = preCapMinPpo(sp, r != null ? Math.max(r, 4250) : 4250); return sc > 0 ? Math.floor(sc / mp + 1e-9) : 0; }
  function liPreTarget(sp, p, top) {
    const cap = liPreCapPrice(sp); if (!(cap > 0) || !(p > 0)) return 0;
    const stepF = LI_PRE_STEP * rnd(0.985, 1.015);   // v14.5.0 (S4): jitter step +/-1.5%
    let t = Math.ceil(p * stepF / 5 - 1e-9) * 5;
    if (top != null && top > 0) t = Math.max(t, Math.ceil((top + rnd(4, 12)) / 5 - 1e-9) * 5);
    return Math.min(t, cap);
  }
  // open (unfilled-remaining) non-probe leg-icon orders from a fresh Orders read
  function liPreOpen(now) {
    const m = S.mine; if (!m || m.bad || !Array.isArray(m.open) || now - m.at > ORD_MINE_MAX_AGE) return [];
    const sp = ORD_SPECS.find((q) => q.id === 'leg-icon'); if (!sp) return [];
    return m.open.filter((o) => { if (!o || o.side !== 'buy' || o.id == null || !(o.status === undefined || o.status === 'open')) return false; const s = ordSpecOf(o); if (!s || s.skipOwned !== true) return false; return ordSpecMatch(s, sp) && Number(o.qty) > (Number(o.filled) || 0) && Number(o.price) > 0 && !tlIsProbeOrder(o.id); });
  }
  // temporary bump still valid? cleared when regen < 3,800
  function liPreBump(sp, now = Date.now()) {
    try {
      const v = ordSeen(), b = v.liPre; if (!b || !(b.p > 0)) return 0;
      const reg = regenBal(balance());
      if (reg != null && reg < LI_PRE_KEEP_REGEN) { delete v.liPre; ordSeenSave(); return 0; }
      const cap = liPreCapPrice(sp); let bp = cap > 0 ? Math.min(b.p, cap) : 0;
      const gt = ordGatePrice(sp); if (gt != null && bp > gt) bp = gt;   // never above today's points gate (ordPlan skips fp > gate)
      return bp;
    } catch (_) { return 0; }
  }
  // the price that wins sellers: max(quick-sell line, best competing bid + 1), humanised up to +2% and rounded like a person (never above the gate)
  // learned fill line per spec: +6% after an order sat 3-5 h unfilled, -3% after one filled within 90 min (never under the quick-sell line)
  function ordTlAnchorCeil(sp) {   // v14.6.4: anchor graduated Tier Learning specs to ~1.015x proven clearing price
    try {
      if (!sp || !ordSpecGraduated(sp)) return 0;
      const t = tlTier(sp.id);
      return t && t.price > 0 ? Math.round(t.price * 1.015) : 0;
    } catch (_) { return 0; }
  }
  function ordLine(sp) {
    const v = ordSeen();
    let l = v.line && v.line[sp.id];
    l = l > 0 ? l : (ORD_FILL_DEFAULT[sp.id] || 0);
    const anc = ordTlAnchorCeil(sp);
    if (anc > 0 && l > anc) {
      const top = ordBookTop(sp);
      if (!(top != null && top + 1 > anc)) l = anc;
    }
    return l;
  }
  function ordLineAdj(sp, f) {
    const v = ordSeen(); v.line = v.line || {};
    const sc = ordScore(sp), c0 = sc > 0 ? Math.min(MKT_PER_BUY_MAX, Math.floor(sc / DYN_FLOOR_LO)) : MKT_PER_BUY_MAX;
    let ceil = sp && sp.id === 'em-leg-std' ? Math.min(c0, ordEmStdCap()) : c0;
    const anc = ordTlAnchorCeil(sp);
    if (anc > 0) { const top = ordBookTop(sp); if (!(top != null && top + 1 > anc)) ceil = Math.min(ceil, anc); }
    v.line[sp.id] = Math.max(ordQuickFloor(sp), Math.min(ceil, Math.round(ordLine(sp) * f)));
    ordSeenSave();
  }   // v14.3.0 / v14.6.4: TL anchor clamp
  function ordFillPrice(sp, now = Date.now()) {
    const top = ordBookTop(sp, now);
    const aCeil = ordAdaptCeil(sp);
    const topOk = top != null && !(aCeil > 0 && top + 1 > aCeil && top + 1 > ordLine(sp));   // v14.4.3: never anchor above the 1.30 pts/orb ceiling
    const topBump = top != null && topOk ? (top < 2000 ? Math.min(aCeil > 0 ? aCeil : top + 15, top + Math.round(rnd(2, 15))) : top + 1) : 0;   // v14.5.0 (S4): avoid exact +1 penny-bid under 2k
    const base = Math.max(ordQuickFloor(sp), ordLine(sp), topBump);
    if (!S.ordJit || now > S.ordJit.until) S.ordJit = { f: 1 + rnd(0, 0.005), until: now + rnd(2, 5) * 3600e3 };   // v14.6.4: tighter 0-0.5% jitter keeps em-leg-fa/holo >= 1.48/O
    const jit = base >= 2000 ? 1 + (S.ordJit.f - 1) * 0.5 : S.ordJit.f;
    const p = Math.ceil(base * jit), step = base >= 2000 ? 5 : p >= 500 ? 5 : 5;
    let out = Math.ceil(p / step) * step;
    if (aCeil > 0 && out > aCeil && base <= aCeil) out = aCeil;
    if (sp && sp.id === 'leg-icon') { const b = liPreBump(sp, now); if (b > out) out = b; }
    { const db = ordDryBump(sp, now); if (db > out && !(aCeil > 0 && db > aCeil)) out = db; }   // v14.4.3: adaptive dry/outbid step-up (<= 1.30 pts/orb ceiling)   // v14.4.2: temporary pre-cap step-up (already capped at 1.38 pts/orb)
    return sp && sp.id === 'em-leg-std' ? Math.min(out, ordEmStdCap(now)) : out;
  }
  // ───── v14.4.3 adaptive 1.30-1.60 pts/orb band + best live pts/orb ─────
  const ORD_ADAPT_MIN_PPO = 1.30, ORD_ADAPT_LI_BAND = 0.03, ORD_DRY_IDLE_MS = 60 * 60e3, ORD_DRY_GAP_MS = 20 * 60e3, ORD_DRY_STEP = 1.035;
  // v14.4.3 per-tier adaptive floor: leg-icon 1.40 (1.38 only in the v14.4.2 pre-cap release, regen >= 4,250); other tiers 1.30
  const ORD_ADAPT_LI_MIN_PPO = 1.40;
  function ordAdaptMinPpo(sp) {
    let r = null; try { r = regenBal(balance()); } catch (_) {}
    return preCapMinPpo(sp, r);
  }
  function ordAdaptCeil(sp) { const sc = ordScore(sp); return sc > 0 ? Math.floor(sc / ordAdaptMinPpo(sp) + 1e-9) : 0; }   // highest price still >= the tier's adaptive floor
  // a tier is overbid when beating its live tier-wide top (top+1) would drop it under 1.30 pts/orb
  function ordOverbid(sp, now = Date.now()) { try { const top = ordBookTop(sp, now), c = ordAdaptCeil(sp); return top != null && top > 0 && c > 0 && top + 1 > c; } catch (_) { return false; } }
  function ordLivePpo(sp, now = Date.now()) { const fp = ordFillPrice(sp, now), sc = ordScore(sp); return fp > 0 && sc > 0 ? sc / fp : 0; }
  function ordDryBumpMem() { const v = ordSeen(); return v.dryB || (v.dryB = {}); }
  function ordDryBump(sp, now = Date.now()) {
    try {
      const v = ordSeen(), b = v.dryB && v.dryB[sp.id]; if (!b || !(b.p > 0)) return 0;
      const reg = regenBal(balance());
      if (reg != null && reg < LI_PRE_KEEP_REGEN) { delete v.dryB[sp.id]; ordSeenSave(); return 0; }
      const c = ordAdaptCeil(sp); let bp = Math.min(b.p, c > 0 ? c : b.p);
      const gt = ordGatePrice(sp); if (gt != null && bp > gt) bp = gt;
      return bp;
    } catch (_) { return 0; }
  }
  // open non-probe orders of active tiers that are outbid by the live tier top while top+1 >= 1.30, or dry (>= 60m) / regen elevated, and can still step up
  function ordDryStale(now, v) {
    try {
      const m = S.mine; if (!m || m.bad || !Array.isArray(m.open) || now - m.at > ORD_MINE_MAX_AGE) return null;
      const reg = regenBal(balance());
      const db = ordDryBumpMem();
      for (const o of m.open) {
        if (!o || o.side !== 'buy' || o.id == null || !(o.status === undefined || o.status === 'open')) continue;
        const s = ordSpecOf(o); if (!s || s.skipOwned !== true) continue;
        const sp = ORD_SPECS.find((x) => ordSpecMatch(s, x)); if (!sp || ORD_RETIRED_IDS.includes(sp.id)) continue;
        if (tlIsProbeOrder(o.id)) continue;
        if (sp.id === 'leg-icon' && reg != null && reg >= LI_PRE_REGEN) continue;   // v14.4.2 pre-cap leg-icon step-up owns this case
        const q = Number(o.qty), f = Number(o.filled) || 0, p = Number(o.price); if (!(q > f) || !(p > 0)) continue;
        const x = v.ids[String(o.id)] || { t: now, last: now }, idle = now - (x.last || x.t || now);
        const top = ordBookTop(sp, now), ceil = ordAdaptCeil(sp); if (!(ceil > 0)) continue;
        const isOb = top != null && top > 0 && p < top;
        const elevated = reg != null && reg >= LI_PRE_TTL_REGEN;
        if (isOb) { if (!(top + 1 <= ceil)) continue; }   // overbid below 1.30: never chase
        else if (!(idle >= ORD_DRY_IDLE_MS && (elevated || idle >= 90 * 60e3))) continue;
        if (db[sp.id] && db[sp.id].at > 0 && now - db[sp.id].at < ORD_DRY_GAP_MS) continue;   // >= 20m between step-ups
        let tgt;
        if (isOb) tgt = top + 1;
        else { tgt = Math.ceil(p * ORD_DRY_STEP); if (top != null && top >= tgt) tgt = top + 1; }
        tgt = Math.min(tgt, ceil);
        const gt = ordGatePrice(sp); if (gt != null && tgt > gt) tgt = gt;
        if (!(tgt > p)) continue;   // already at the winning price / ceiling: never loop-cancel
        db[sp.id] = { p: tgt, at: now, from: p };
        ordSeenSave();
        return { o, sp, held: (q - f) * p, price: p, qty: q, filled: f, why: (isOb ? 'outbid by live tier top ' + top : 'dry ' + fmtDur(idle)) + ': adaptive step-up ' + p + ' -> ' + tgt + ' (>= 1.30 pts/orb)', idle: false, outbid: isOb, top, dry: true };
      }
      return null;
    } catch (_) { return null; }
  }
  // order book probe: the same item read the page makes when a card is opened, for up to 3 listed items of the spec (≤ once per 3 h per spec)
  function ordBookAt(sp) { const b = ordBookMem()[sp.id]; return (b && b.src === 'v1443' && b.at) || 0; }
  // ───── v14.4.3 book reader: candidate pool beyond the listed Exchange page + tier-wide (repeated) bid detection ─────
  // Why: skip-owned rarity buy orders only show on the item books of levels THAT bidder does not own, so a tier's real top bid appears
  // on only a fraction of its item books (live Dec 20: leg-icon 2,765 on 29/152 books, 100 on 99, targeted single-print bids 2,200-3,100 on 1-5).
  // v14.4.2 sampled <= 3 LISTED items and took the MEDIAN of their tops -> usually 0/100, and with < 1 listed match it never updated at all.
  const ORD_BOOK_READS = 6, ORD_BOOK_READS_FAST = 8, ORD_BOOK_OBS_MS = 2 * 3600e3;
  function ordBookCands(sp) {
    const out = [], seen = new Set();
    const setVal = ordSpecSet(sp), diffs = setVal !== 'any' ? ordSetDiffs(setVal) : null;
    const combo = sp.combo || '';
    const add = (key, diff) => {
      if (key == null) return;
      if (diffs && diff && !diffs.includes(diff)) return;
      if (diffs && !diff) return;   // set-filtered tier: only levels whose difficulty is known to be in the set
      const it = 'plain|' + String(key) + '|' + combo + '|1';
      if (!seen.has(it)) { seen.add(it); out.push(it); }
    };
    // 1) Exchange listings already in memory (as before)
    try {
      if (S.mkt && S.mkt.list) for (const e of S.mkt.list.values()) {
        const mods = e && Array.isArray(e.mods) ? e.mods : (e && e.item && e.card ? (mktParseItem(e.item, e.card) || {}).mods : null);
        if (mods && e.rarity === sp.rarity && String(e.item).startsWith('plain|') && mods.join('+') === combo && (!diffs || (e.difficulty && diffs.includes(e.difficulty)))) { if (!seen.has(e.item)) { seen.add(e.item); out.push(e.item); } }
      }
    } catch (_) {}
    // 2) pack contents already loaded (level keys per rarity; pack id tells the set; row[1] = Extreme flag)
    try {
      if (S.contents) for (const [pid, c] of Object.entries(S.contents)) {
        let setOk = true, setDiff = null;
        if (diffs) {
          const m = ORD_SET_PACK_MATCH[setVal];
          setOk = !!(m && m(pid));
          setDiff = setOk ? diffs[0] : null;
        }
        if (!setOk) continue;
        for (const row of ((c && c.tabs && c.tabs[sp.rarity]) || [])) {
          if (!row || row[0] == null) continue;
          if (combo === 'icon' && row[1] !== 1) continue;   // icon prints only exist on Extreme levels
          add(row[0], diffs ? setDiff : null);
        }
      }
    } catch (_) {}
    // 3) level bases from the collection read (difficulty + rarity known)
    try {
      if (S.levelBases && typeof S.levelBases === 'object') for (const [k, b] of Object.entries(S.levelBases)) {
        if (b && typeof b === 'object' && b.rarity === sp.rarity) add(b.key != null ? b.key : k, b.difficulty || null);
      }
    } catch (_) {}
    // 4) owned copies (difficulty + rarity known)
    try {
      if (Array.isArray(S.ownedCards)) for (const c of S.ownedCards) if (c && c.key != null && c.rarity === sp.rarity) add(c.key, c.difficulty || null);
    } catch (_) {}
    return out;
  }
  // v14.5.0 (C1): passively ingest any /api/market/item response opened by the site or UI drawer into the tier book
  function ordBookIngest(it, j, now = Date.now()) {
    try {
      if (!it || !j || typeof j !== 'object' || !Array.isArray(j.buys)) return false;
      const prItem = mktParseItem(it, j.card);
      if (!prItem) return false;
      const mem = ordBookMem();
      let updated = false;
      for (const sp of ORD_SPECS) {
        if (ORD_RETIRED_IDS.includes(sp.id)) continue;
        if (sp.rarity !== (j.card && j.card.rarity)) continue;   // v14.6.0: mktParseItem returns {mods}; rarity is on j.card.rarity
        const spMods = sp.combo ? sp.combo.split('+') : [];
        if (!mktSameMods(prItem.mods, spMods)) continue;
        if (ordSpecSet(sp) !== 'any' && !ordBookCands(sp).includes(it)) continue;
        const mineQty = new Map();
        for (const o of ((S.mine && S.mine.open) || [])) {
          if (!o || o.side !== 'buy' || !(Number(o.price) > 0)) continue;
          const os = ordSpecOf(o);
          if (!os || !ordSpecMatch(os, sp)) continue;
          const p0 = Number(o.price), remQ = Math.max(1, (Number(o.qty) || 1) - (Number(o.filled) || 0));
          mineQty.set(p0, (mineQty.get(p0) || 0) + remQ);
        }
        const rem = new Map(mineQty), ladderMap = new Map();
        for (const b of j.buys) {
          const bp = Number(b && b.price); if (!(bp > 0)) continue;
          const bq = Math.max(1, Number(b && b.qty) || 1), mq = rem.get(bp) || 0;
          if (mq >= bq) { rem.set(bp, mq - bq); continue; }
          const netQ = mq > 0 ? (rem.set(bp, 0), bq - mq) : bq;
          ladderMap.set(bp, (ladderMap.get(bp) || 0) + netQ);
        }
        const ld = [...ladderMap.entries()].sort((a, b) => b[0] - a[0]).slice(0, 12);
        const numOrNull = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
        const prev = mem[sp.id] || {};
        const obs = (Array.isArray(prev.obs) ? prev.obs : []).filter((x) => x && x.it && now - x.at < ORD_BOOK_OBS_MS);
        const i0 = obs.findIndex((x) => x.it === it); if (i0 >= 0) obs.splice(i0, 1);
        obs.push({ it, p: ld.map((x) => x[0]), ld, q: numOrNull(j.quick), sa: numOrNull(j.sales), v: numOrNull(j.volume), so: numOrNull(j.sold), e: numOrNull(j.est), at: now });
        while (obs.length > 48) obs.shift();
        const cnt = new Map();
        for (const x of obs) for (const bp of (x.p || [])) cnt.set(bp, (cnt.get(bp) || 0) + 1);
        let top = 0, top1 = 0;
        for (const [bp, n] of cnt) { if (bp > top1) top1 = bp; if (n >= 2 && bp > top) top = bp; }
        const witNew = top > 0 ? obs.filter((x) => (x.p || []).includes(top)).map((x) => x.it).slice(-4) : [];
        mem[sp.id] = { top, top1, at: now, n: obs.length, obs, wit: witNew, rot: prev.rot || 0, src: 'v1443', unreliable: false };
        updated = true;
      }
      if (updated) {
        try {
          let s = JSON.stringify(mem);
          const ORD_BOOK_MAX_BYTES = 200000;
          let guard = 0;
          while (s.length > ORD_BOOK_MAX_BYTES && guard++ < 40) {
            let maxK = null, maxL = 0;
            for (const k of Object.keys(mem)) {
              const a = mem[k] && Array.isArray(mem[k].obs) ? mem[k].obs : null;
              if (a && a.length > maxL) { maxL = a.length; maxK = k; }
            }
            if (!maxK || maxL <= 4) break;
            mem[maxK].obs = mem[maxK].obs.slice(Math.ceil(maxL * 0.25));
            mem[maxK].n = mem[maxK].obs.length;
            s = JSON.stringify(mem);
          }
          localStorage.setItem(ORD_BOOK_LS, s);
        } catch (_) {}
      }
      return updated;
    } catch (_) { return false; }
  }
  // v14.5.0 (C1): UI-only book probe (opens at most 2 visible Exchange tiles via hpress, zero direct API GETs)
  async function ordBookProbe(sp, now = Date.now(), opt = {}) {
    if (!sp) return;
    if (!opt.force && ordBookTop(sp, now) != null) return;
    const mem = ordBookMem(), prev = mem[sp.id] || {};
    if (prev && prev.unreliable) {   // v14.6.4: clear any stale unreliable flag before probing
      mem[sp.id] = { ...prev, unreliable: false };
      try { localStorage.setItem(ORD_BOOK_LS, JSON.stringify(mem)); } catch (_) {}
    }
    const cands = ordBookCands(sp);
    if (!cands.length) return;
    let okReads = 0;
    try {
      if (location.pathname.startsWith('/market')) {
        const spMods = sp.combo ? sp.combo.split('+') : [];
        const scanMatched = () => $$('main button article[data-key]')
          .filter((a) => !a.closest('[role="dialog"]') && !a.closest('#' + HUD_ID))
          .filter((a) => a.dataset.rarity === sp.rarity && mktSameMods(mktTileMods(a), spMods))
          .slice(0, 2);
        let matched = scanMatched();
        if (!matched.length && typeof mktSetFilters === 'function') {   // v14.6.4: apply /market UI rarity/version filters (zero extra API calls)
          try {
            const verLab = sp.ver === 'Full art' ? 'Full Art' : (sp.ver || 'Any');
            await mktSetFilters(sp.rarity, verLab);
            await sleep(rnd(400, 800));
            matched = scanMatched();
            if (!matched.length && verLab !== 'Any') {
              await mktSetFilters(sp.rarity, 'Any');
              await sleep(rnd(400, 800));
              matched = scanMatched();
            }
          } catch (_) {}
        }
        for (const art of matched) {
          const btn = art.closest('button'); if (!btn || !usable(btn)) continue;
          const seq0 = (S.pageItem && S.pageItem.seq) || 0;
          await pause(350, 800);
          await hpress(btn);
          const got = await waitFor(() => S.pageItem && S.pageItem.seq > seq0 && Array.isArray(S.pageItem.buys), 5000);
          if (got) okReads++;
          await sleep(rnd(400, 900));
          await closeMktDialogs();
        }
      }
    } catch (_) { try { await closeMktDialogs(); } catch (_) {} }
    if (prev && prev.unreliable) {   // v14.6.4: never poison outbid recovery because page 1 had no matching tile
      mem[sp.id] = { ...prev, unreliable: false };
      try { localStorage.setItem(ORD_BOOK_LS, JSON.stringify(mem)); } catch (_) {}
    }
  }
  // when each open order was placed / last filled (the Orders list may not say); cancels per day
  function ordSeen() { if (!S.ordSeenV) { let v = null; try { v = JSON.parse(localStorage.getItem(ORD_SEEN_LS) || 'null'); } catch (_) {} S.ordSeenV = v && typeof v === 'object' ? v : { ids: {}, cancels: {} }; } return S.ordSeenV; }
  function ordSeenSave() { try { const v = ordSeen(), ks = Object.keys(v.ids); for (const k of ks.slice(0, Math.max(0, ks.length - 60))) delete v.ids[k]; localStorage.setItem(ORD_SEEN_LS, JSON.stringify(v)); } catch (_) {} }
  function ordTouch(j, now = Date.now()) {
    try { nlNoteOrderFill(j, now); nlSampleRegen(now); } catch (_) {}   // v14.0.4 passive night learning
    const v = ordSeen();
    // v12.3.2 audit: an order that filled completely between two reads moves to "closed" - its last fills were never counted (fill rate, fill evidence,
    // a qty-1 order's fill was never seen at all). Closed orders are read only when already tracked (no new entries).
    // The quick-fill line step is NOT applied to these (unchanged from v12.3.1: it fires only on a fill seen on a still-open order; sim: extending it cost 180-280 pts/h).
    const closedT = (j && Array.isArray(j.closed) ? j.closed : []).filter((o) => o && o.side === 'buy' && o.id != null && v.ids[String(o.id)]), closedS = new Set(closedT);
    for (const o of [...((j && j.open) || []), ...closedT]) {
      if (!o || o.side !== 'buy' || o.id == null) continue;
      const id = String(o.id), f = Number(o.filled) || 0, t0 = Date.parse(o.createdAt || o.created || o.at || '') || 0, x = v.ids[id];
      if (!x) {
        const s0 = ordSpecOf(o), sp0 = s0 && ORD_SPECS.find((y) => ordSpecMatch(s0, y));
        v.ids[id] = { t: t0 > 0 ? t0 : now, f, last: t0 > 0 ? t0 : now, price: Number(o.price) || 0, stale: ordAdaptiveStaleMs(sp0, now) };
      } else if (f > x.f) {
        v.lastFill = now;
        try { if (v.liPre) { const sf = ordSpecOf(o), spf = sf && ORD_SPECS.find((y) => ordSpecMatch(sf, y)); if (spf && spf.id === 'leg-icon') { delete v.liPre; ordSeenSave(); } } } catch (_) {}   // v14.4.2: leg-icon fill clears the pre-cap bump
        const s2 = ordSpecOf(o), sp = s2 && ORD_SPECS.find((y) => ordSpecMatch(s2, y));
        if (sp) (v.fills || (v.fills = [])).push([now, sp.id, f - x.f]);
        try { if (sp && v.dryB && v.dryB[sp.id]) { delete v.dryB[sp.id]; ordSeenSave(); } } catch (_) {}   // v14.4.3: a fill clears the adaptive step-up
        const lat = now - (x.last || x.t);
        // v14.6.0: measure latency from last fill (or placement for 1st fill); log every partial fill to fillLog,
        // but only allow price-walk once per order (plus 30m per-tier step-down cooldown in ordFillTimed).
        if (sp && !ORD_RETIRED_IDS.includes(sp.id)) {
          const canWalk = !x.adj;
          x.adj = 1;
          let hET = null; try { hET = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date(now))); } catch (_) {}
          ordFillTimed(sp, lat, { price: Number(o.price) || x.price || 0, qty: f - x.f, top: ordBookTop(sp, now), reg: regenBal(balance()), h: hET, walk: canWalk });
        }
        x.f = f; x.last = now;
      }
    }
    // v12.1.1 exposure: time each spec had an open order (between two reads <= 40 min apart), for the attainable fill rate
    const up = new Set();
    for (const o of (j && j.open) || []) { const s4 = o && o.side === 'buy' && ordSpecOf(o), sp4 = s4 && ORD_SPECS.find((y) => ordSpecMatch(s4, y)); if (sp4 && (Number(o.qty) || 0) > (Number(o.filled) || 0)) up.add(sp4.id); }
    const ex = v.expo || (v.expo = {}), prev = v.upAt || 0;
    for (const id of up) { if (prev && now - prev <= 40 * 60e3 && (v.upIds || []).includes(id)) (ex[id] || (ex[id] = [])).push([now, now - prev]); }
    for (const id of Object.keys(ex)) ex[id] = ex[id].filter((x) => now - x[0] < ATT_WIN_MS).slice(-200);
    v.fills = (v.fills || []).filter((x) => now - x[0] < ATT_WIN_MS).slice(-200);
    v.upAt = now; v.upIds = [...up];
    ordSeenSave();
    try { tlSyncMine(j, now); } catch (_) {}
    try { tboSyncMine(j, now); } catch (_) {}
  }
  // the one open order (if any) to cancel now: below the fill line, above the gate (overpaying), or no fill for 3–5 h while its orbs could buy Exchange deals
  // v14.1.0: adaptive per-tier stale timer (medFill x 2 clamped 75-135 min ±10%, default 90-120 min, 60-85 min when pressure >= 0.5)
  function ordAdaptiveStaleMs(sp, now = Date.now(), rng = Math.random) {
    try {
      const reg = regenBal(balance());
      if (reg != null && reg < 3800) return Math.round((85 + rng() * 10) * 60e3);   // v14.4.0: ~90 min when regen < 3,800
      if (orbPressure(now) >= 0.5) return Math.round((60 + rng() * 25) * 60e3);
      const st = sp ? ordFillStats(sp, now) : null;
      if (st && st.medLat > 0) {
        const base = Math.max(75 * 60e3, Math.min(135 * 60e3, st.medLat * 2.0));
        return Math.round(base * (0.9 + rng() * 0.2));
      }
      return Math.round((90 + rng() * 30) * 60e3);
    } catch (_) { return Math.round(105 * 60e3); }
  }
  function ordStalePick(now = Date.now()) {
    const m = S.mine; if (!m || m.bad || !Array.isArray(m.open) || now - m.at > ORD_MINE_MAX_AGE) return null;
    const v = ordSeen(), dk = new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    const capHit = (v.cancels[dk] || 0) >= ORD_CANCEL_DAY_MAX, spacing = now < (v.cancelNext || 0);
    if (capHit || spacing) { const pc0 = (!spacing && capHit) ? liPreStale(now, v) : null; return pc0; }   // v14.4.2: a pre-cap leg-icon reprice is not starved by the daily cancel cap
    const out = [], nc = ordNearCapFallback(now);   // v12.6: near the cap a stuck order is recovered sooner (idle 45-90 min, under the line 10 min) - still max 6 cancels/day
    for (const o of m.open) {
      const s = ordSpecOf(o); if (!o || o.side !== 'buy' || !s || !(o.status === undefined || o.status === 'open') || o.id == null) continue;
      const isProbe0 = tlIsProbeOrder(o.id);   // v14.0.3: a tracked Tier Learning probe is ours even if the list omits spec.skipOwned
      if (s.skipOwned !== true && !(isProbe0 && s.skipOwned !== false)) continue;
      const sp = ORD_SPECS.find((x) => ordSpecMatch(s, x)); if (!sp) continue;
      const isProbe = isProbe0;   // v13.3.0: only orders placed as learning probes use the calibration timer
      if (legIconOnlyOn() && sp.id !== 'leg-icon' && !isProbe && !ordSpecGraduated(sp)) continue;   // v14.2.0: graduated Tier Learning specs managed too
      const q = Number(o.qty), f = Number(o.filled) || 0, p = Number(o.price); if (!(q > f) || !(p > 0)) continue;
      const x = v.ids[String(o.id)] || { t: now, last: now, stale: 4 * 3600e3 }, age = now - x.t, idle = now - x.last;
      const held = (q - f) * p;
      if (isProbe) {
        const pr = tlMem().probes[String(o.id)];
        let pStart = pr && pr.placedAt > 0 ? pr.placedAt : x.t;
        { const c0 = Date.parse(o.createdAt || o.created || '') || 0; if (c0 > 0 && c0 < pStart) pStart = c0; }   // v14.0.3: site createdAt wins when earlier
        const pIdle = Math.max(0, now - pStart);
        const pStale = nlStaleMs((pr && pr.staleMs > 0) ? pr.staleMs : TL_PROBE_STALE_MIN_MS, now);   // v14.0.4: wider on learned slow nights
        const pTop = ordBookTop(sp, now), pCeil = tlCeilPrice(sp);
        const obHistP = ((v.ob && v.ob[sp.id]) || []).filter((t) => now - t < 2 * 3600e3);
        if (pTop != null && pTop > 0 && p < pTop && pTop + 1 <= pCeil && pIdle >= 15 * 60e3 && obHistP.length < 2) {
          out.push({ o, sp, held, price: p, qty: q, filled: f, why: 'tier-learn probe outbid: ' + p + ' < live top ' + pTop, idle: false, outbid: true, top: pTop, probe: true });
        } else if (pIdle > pStale) {
          out.push({ o, sp, held, price: p, qty: q, filled: f, why: 'tier-learn probe unfilled for ' + fmtDur(pIdle) + ' (' + held.toLocaleString() + ' orbs held)', idle: true, probe: true });
        }
        continue;
      }
      const fp = ordFillPrice(sp, now), g = ordGatePrice(sp), top = ordBookTop(sp, now) || ordBookSingleTop(sp, now);   // v14.6.4: allow fresh single-witness outbid top (bounded by ordAdaptCeil below)
      const stlBase = x.stale > 0 ? Math.min(x.stale, 135 * 60e3) : ordAdaptiveStaleMs(sp, now);   // v14.2.0: clamp legacy 3-5h stored stale timers
      const hiP = nc || orbPressure(now) >= 0.40;
      const regNow = regenBal(balance());
      let stl = (nc || orbPressure(now) >= 0.5) ? Math.min(stlBase, x.ncStale || (x.ncStale = Math.round(rnd(60, 85) * 60e3))) : stlBase;
      if (f === 0 && regNow != null && regNow < 3800) stl = Math.min(stl, x.lowRegStale || (x.lowRegStale = Math.round(rnd(85, 95) * 60e3)));   // v14.4.0: unfilled core orders cancel after ~90 min when regen < 3,800
      const obWinMs = (regNow != null && regNow >= LI_PRE_REGEN) ? 45 * 60e3 : 2 * 3600e3;   // v14.5.0 (H5c): faster re-chase near cap
      const obHist = ((v.ob && v.ob[sp.id]) || []).filter((t) => now - t < obWinMs);
      const bookUnrel = !!(ordBookMem()[sp.id] && ordBookMem()[sp.id].unreliable);   // v14.5.0 (H5b)
      let why = null, outbid = false;
      if (top != null && top > 0 && p < top && top + 1 <= (g != null ? g : MKT_PER_BUY_MAX) && !(ordAdaptCeil(sp) > 0 && top + 1 > ordAdaptCeil(sp)) && age > (hiP ? 8 : 15) * 60e3 && obHist.length < 2) {
        why = 'outbid: our ' + p + ' < live top bid ' + top + ' (re-pricing to ' + fp + ')'; outbid = true;
      }
      else if (top != null && top > 0 && p === top && idle > 30 * 60e3 && top + 5 <= (g != null ? g : MKT_PER_BUY_MAX) && !(ordAdaptCeil(sp) > 0 && top + 5 > ordAdaptCeil(sp)) && obHist.length < 2) {   // v14.5.0 (H5a): break hidden tie
        why = 'tied at top bid ' + top + ' for ' + fmtDur(idle) + ' (bumping +5o)'; outbid = true;
      }
      else if (!bookUnrel && p < fp * 0.98 && age > (nc ? 10 : 20) * 60e3) { why = 'priced ' + p + ' under the fill line ' + fp + ' (sellers go to higher bids / quick-sell)'; outbid = true; }
      else if (g != null && p > g * 1.02) why = 'priced ' + p + ' over today\'s points gate ' + g;
      else if (!bookUnrel && p > fp * 1.25 && age > 30 * 60e3) why = 'priced ' + p + ', ' + Math.round((p / fp - 1) * 100) + '% over the fill line ' + fp + ' (re-price lower)';
      else if (idle > stl) why = 'no fill for ' + fmtDur(idle) + ' (' + held.toLocaleString() + ' orbs held)';
      if (why) out.push({ o, sp, held, price: p, qty: q, filled: f, why, idle: !outbid && idle > stl && p >= fp * 0.98, outbid, top });
    }
    out.sort((a, b) => b.held - a.held);
    if (out[0]) out[0].all = out;   // v13.5.1: every stale candidate this read (for look-alike leg-icon orders)
    { const pc = liPreStale(now, v); if (pc) { if (out[0] && out[0].all) pc.all = out[0].all; return pc; } }   // v14.4.2: pre-cap leg-icon step-up takes priority over ordinary stale picks
    { const dz = ordDryStale(now, v); if (dz && !out.some((c) => c.o && dz.o && String(c.o.id) === String(dz.o.id) && c.outbid)) { if (out[0] && out[0].all) dz.all = out[0].all; return dz; } }   // v14.4.3: adaptive step-up across active tiers
    return out[0] || null;
  }
  // v14.4.2: pick an open leg-icon order for a pre-cap cancel-and-reprice (records the temporary bump)
  function liPreStale(now, v) {
    try {
      const reg = regenBal(balance()); if (reg == null || reg < LI_PRE_REGEN) return null;
      if (v.liPreAt > 0 && now - v.liPreAt < LI_PRE_GAP_MS) return null;   // >= 15 min between pre-cap reprices
      const sp = ORD_SPECS.find((q) => q.id === 'leg-icon'); if (!sp) return null;
      const top = ordBookTop(sp, now), cap = liPreCapPrice(sp); if (!(cap > 0)) return null;
      for (const o of liPreOpen(now)) {
        const p = Number(o.price), q = Number(o.qty), f = Number(o.filled) || 0;
        const x = v.ids[String(o.id)] || { t: now, last: now }, idle = now - (x.last || x.t || now);
        const isOb = top != null && top > 0 && p < top;
        if (isOb) { if (!(x.liObAt > 0)) { x.liObAt = now; v.ids[String(o.id)] = x; ordSeenSave(); } } else if (x.liObAt) { delete x.liObAt; }
        const obFor = isOb && now - x.liObAt >= LI_PRE_OUTBID_MS;
        if (!(idle >= LI_PRE_IDLE_MS || obFor)) continue;
        if (isOb && !(top + 1 <= cap)) continue;   // outbid above the 1.38 ceiling: cannot win without dropping under 1.38
        let tgt = liPreTarget(sp, p, top);
        const gt = ordGatePrice(sp); if (gt != null && tgt > gt) tgt = gt;   // replacement must pass the points gate
        if (!(tgt > p)) continue;   // already at the ceiling (or step would not raise): never loop-cancel
        if (p >= cap - 5 && !(isOb && top + 1 <= cap)) continue;
        v.liPre = { p: tgt, at: now, from: p }; v.liPreAt = now; ordSeenSave();
        return { o, sp, held: (q - f) * p, price: p, qty: q, filled: f, why: 'pre-cap leg-icon step-up ' + p + ' -> ' + tgt + ' (regen ' + Math.round(reg) + ', unfilled ' + fmtDur(idle) + (isOb ? ', outbid by ' + top : '') + ')', idle: false, outbid: false, top, precap: true };
      }
      return null;
    } catch (_) { return null; }
  }
  // v13.5.1: ids of open look-alike orders (same spec, price, qty, filled) that may be cancelled in place of pk when the rows cannot be told apart:
  // only when EVERY look-alike is itself a stale candidate (same spec), and never mixing probes with normal orders.
  function ordCancelLookalikes(pk, rows) {
    try {
      if (!pk || !pk.o || !pk.sp || pk.sp.id !== 'leg-icon' || !Array.isArray(pk.all)) return null;
      const same = S.mine.open.filter((o) => o && o.side === 'buy' && (o.status === undefined || o.status === 'open') && ordSpecMatch(ordSpecOf(o), pk.sp) && Number(o.price) === pk.price && Number(o.qty) === pk.qty && (Number(o.filled) || 0) === pk.filled);
      if (same.length < 2 || rows.length !== same.length) return null;
      const staleIds = new Set(pk.all.filter((c) => c && c.sp && c.sp.id === pk.sp.id && !!c.probe === !!pk.probe).map((c) => String(c.o.id)));
      if (!same.every((o) => o.id != null && staleIds.has(String(o.id)))) return null;
      return same.map((o) => String(o.id));
    } catch (_) { return null; }
  }
  async function ordCancelOne(pk) {
    if (legIconOnlyOn() && !(pk && pk.sp && (pk.sp.id === 'leg-icon' || ordSpecGraduated(pk.sp))) && !(pk && pk.probe && tlIsProbeOrder(pk.o && pk.o.id))) return 'Legendary Icon only is ON - existing non-Legendary-Icon orders are never auto-cancelled';   // v14.2.0
    const bo = $$('main button').find((x) => /^Buy orders/.test(txt(x))); if (!bo) return 'no "Buy orders" list';
    await pause(400, 900); await hpress(bo); await sleep(rnd(1000, 2000));
    const vlab = { icon: 'Icon', foil: 'Holo', 'full-art': 'Full art', golden: 'Gold' }[pk.sp.combo] || '';
    const priceRe = new RegExp('up to\\s*' + String(pk.price).replace(/\B(?=(\d{3})+(?!\d))/g, ',?') + '(?!\\d)');
    const allRowsO = $$('main table tbody tr');
    let rows = allRowsO.filter((tr) => ordRowIsSpec(tr, pk.sp, pk.price, pk.filled, pk.qty, vlab, false));   // v14.2.2: cell-by-cell match
    if (pk.probe && rows.length === 0) {   // v14.0.3: looser probe row match (version label without " cards"), only if exactly one row and one matching open order
      const loose = allRowsO.filter((tr) => ordRowIsSpec(tr, pk.sp, pk.price, pk.filled, pk.qty, vlab, true));
      if (loose.length === 1) rows = loose;
    }
    const same = S.mine.open.filter((o) => o && o.side === 'buy' && ordSpecMatch(ordSpecOf(o), pk.sp) && Number(o.price) === pk.price && Number(o.qty) === pk.qty);
    const pendPlaced = Number(S.ordPendCost) > 0;   // v13.5.1: an order placed since the last good read may be a hidden look-alike row
    const look = !pendPlaced && (rows.length !== 1 || same.length !== 1) ? ordCancelLookalikes(pk, rows) : null;   // v13.5.1
    if ((rows.length !== 1 || same.length !== 1) && !look) return 'could not tell the ' + pk.sp.id + ' order row apart (' + rows.length + ' rows; table rows ' + allRowsO.length + '; seen: ' + ordRowSummary(allRowsO) + ')';
    // look-alikes: the oldest stale one is the pick; any look-alike row cancels an equally stale order, and the reply id must be one of them
    const row = look ? rows.slice().sort((a, b) => rows.indexOf(a) - rows.indexOf(b))[0] : rows[0];
    const btn = $$('button', row).find((x) => /^Cancel$/.test(txt(x)) && usable(x)); if (!btn) return 'no Cancel button on the ' + pk.sp.id + ' row';
    const seq = S.cancelSeq || 0;
    S.cancelArm = look ? { id: pk.o.id, ids: look, until: Date.now() + 25e3 } : { id: pk.o.id, until: Date.now() + 25e3 };
    try {
      await pause(700, 1500);
      await hpress(btn, () => btn.isConnected && !agreeGate());
      const answered = await waitFor(() => (S.cancelSeq || 0) > seq, 20e3);
      const r = S.lastCancel;
      if (!(answered && r && r.ok && (String(r.id) === String(pk.o.id) || (look && look.includes(String(r.id)))))) return answered ? 'cancel refused (' + (r && (r.j && r.j.error || r.status)) + ')' : 'no answer from the cancel';
      if (look && String(r.id) !== String(pk.o.id)) { const real = S.mine.open.find((o) => o && String(o.id) === String(r.id)); if (real) pk = { ...pk, o: real, all: pk.all }; }   // v13.5.1: bookkeeping for the look-alike actually cancelled
    } finally { S.cancelArm = null; }
    const v = ordSeen(), dk = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    const nowC = Date.now(); v.cancels[dk] = (v.cancels[dk] || 0) + 1; const nc = ordNearCapFallback(nowC) || orbPressure(nowC) >= 0.40;
    v.cancelNext = nowC + (pk.outbid || nc ? rnd(8, 12) : rnd(10, 18)) * 60e3;
    // v14.2.0: outbid/under-line cancel cools 2-4m so the 3-6m follow-up visit re-places at the winning bid (was 20-45m trap)
    (v.cool || (v.cool = {}))[pk.sp.id] = pk.precap ? nowC + Math.round(rnd(0, 60) * 1e3) : nowC + (pk.outbid ? rnd(2, 4) : (nc ? rnd(6, 10) : rnd(8, 15))) * 60e3;   // v14.4.2: pre-cap leg-icon re-place within <= 60s
    delete v.ids[String(pk.o.id)]; ordSeenSave();
    stats.ordCancelled = (stats.ordCancelled || 0) + 1;
    if (pk.outbid) {
      stats.ordOutbidRecovered = (stats.ordOutbidRecovered || 0) + 1;
      v.ob = v.ob || {}; v.ob[pk.sp.id] = (v.ob[pk.sp.id] || []).filter((t) => nowC - t < 2 * 3600e3); v.ob[pk.sp.id].push(nowC); ordSeenSave();
      if (pk.top > 0 && !nlIsolate(nowC)) { const cur = ordLine(pk.sp); if (pk.top + 1 > cur) ordLineAdj(pk.sp, (pk.top + 1) / Math.max(1, cur)); }
    }
    if (pk.probe) {
      if (pk.outbid && pk.top > 0) {
        const tm = tlMem(), oid = pk.o && pk.o.id != null ? String(pk.o.id) : null;
        if (oid && tm.probes[oid]) { tm.probes[oid].done = true; delete tm.probes[oid]; }
        if (!nlIsolate(nowC)) { const tt = tlTier(pk.sp.id), cl = tlCeilPrice(pk.sp); if (cl > 0) { tt.price = Math.min(cl, Math.max(tt.price || 0, pk.top + 1)); tt.floorMisses = 0; } }
        tlSave();
      } else { try { nlNoteStaleCancel(pk.o && pk.o.id, nowC); } catch (_) {} tlOnProbeCancelled(pk.sp, pk.o && pk.o.id, pk.price, nowC); }
    }
    else if (pk.idle) { try { nlNoteStaleCancel(pk.o && pk.o.id, nowC); } catch (_) {} if (!nlIsolate(nowC)) ordLineAdj(pk.sp, 1.06); }   // v14.4.0: count core stale cancels in Night Learning
    ledRefund((pk.qty - pk.filled) * pk.price, 'the cancelled ' + pk.sp.id + ' order');
    return null;
  }
  // v12.5 (David, Dec 17: leg-icon at ~2,725-2,750 = 1.49 pts/orb is the top target): the best buy order by pts/orb at its real fill line that is not
  // open yet (last good Orders read), passes the points gate and is not cooling down. Orbs are allocated to it first.
  function ordBestSpec(now = Date.now()) {
    try {
      if (cfg.orders === false) return null;
      const best = mktBestPts(); if (!(best > 0)) return null;
      const m = aucMineRef(), need = ordNeedPpo(best);
      const isOpen = (sp) => !!m && ordOpenIn(sp, m);
      let top = null;
      for (const sp of ORD_SPECS) {
        if (ORD_RETIRED_IDS.includes(sp.id)) continue;   // v14.0.8
        if (legIconOnlyOn() && sp.id !== 'leg-icon' && !ordSpecGraduated(sp)) continue;   // v14.2.0
        if (ordSpecSet(sp) !== 'any' && cfg.setCascade === false) continue;
        if (ordEmStdBlocked(sp)) continue;
        if (ordSpecLeft(sp) === 0) continue;
        const fp = ordFillPrice(sp, now), g = ordGatePrice(sp), sc = ordScore(sp);
        if (!(fp > 0) || g == null || fp > g || !(sc > 0) || fp > mktPerBuyMax()) continue;
        const ppo = sc / fp; if (!(ppo >= need)) continue;
        if (isOpen(sp) || ordCool(sp, now) || ordFallbackBlocked(sp)) continue;   // v12.5.5
        if (!top || ppo > top.ppo) top = { sp, price: fp, ppo, cost: fp + ordKeep() };
      }
      return top;
    } catch (_) { return null; }
  }
  // v12.5 gain-only price walk for leg-icon, by how long a fill took (placement → first read showing it filled; reads are every few minutes):
  //   ≤ 20 min: the line is above the market → 1.5% lower next time (saves ~40 orbs ≈ 60 pts a card at 1.49 pts/orb)
  //   20-60 min: keep it (an order still fills well before the next one is funded, ~2 h of regen, so the orbs are not idle)
  //   > 60 min after a step-down: undo the last step (+1.5%); > 2 h: +4%. Never under the quick-sell line, never over the points gate.
  const ORD_FAST_MS = 25 * 60e3, ORD_SLOW_MS = 60 * 60e3;   // v14.1.0: <= 15m -3%, 15-25m -1.5%
  function ordFillTimed(sp, lat, meta = null) {
    const now = Date.now();
    const v = ordSeen(); v.lat = v.lat || {}; const L = v.lat[sp.id] || (v.lat[sp.id] = []);
    L.push([now, Math.round(lat)]); while (L.length > 30) L.shift();
    try {
      const m = meta && typeof meta === 'object' ? meta : {};
      const p = Number(m.price) || 0, top = m.top != null && Number(m.top) > 0 ? Number(m.top) : null;
      const rank = top != null && p > 0 ? (p > top ? 'above' : p === top ? 'tie' : 'below') : 'unk';
      const fl = v.fillLog || (v.fillLog = []);
      fl.push({ t: now, id: sp.id, p, q: Math.max(1, Number(m.qty) || 1), top, rank, lat: Math.round(lat), reg: m.reg != null ? Math.round(Number(m.reg)) : null, h: Number.isFinite(m.h) ? m.h : null });
      while (fl.length > 120) fl.shift();
    } catch (_) {}
    const st = v.walk || (v.walk = {}), w = st[sp.id] || (st[sp.id] = { dn: 0, lastDnAt: 0 });
    const allowWalk = !(meta && meta.walk === false);
    const ORD_WALK_DN_COOL_MS = 30 * 60e3;   // v14.6.0: prevent burst fills from ratcheting bid price down
    const stepDn = (f, maxDrop) => {
      if (now - (w.lastDnAt || 0) < ORD_WALK_DN_COOL_MS) return false;
      const cur = ordLine(sp), top = ordBookTop(sp);
      let next = Math.round(cur * f);
      if (cur >= 2000 && cur - next > maxDrop) next = cur - maxDrop;
      if (top != null && top > 0 && next < top + 1) next = Math.min(cur, top + 1);
      if (next < cur) { ordLineAdj(sp, next / Math.max(1, cur)); w.lastDnAt = now; return true; }
      return false;
    };
    if (allowWalk) {
      if (lat <= ORD_SUPER_FAST_MS) { if (stepDn(ORD_LINE_SUPER_DN, 25)) w.dn++; }   // v14.2.0: gentle book-anchored step-down
      else if (lat <= ORD_FAST_MS) { if (stepDn(ORD_LINE_DN, 15)) w.dn++; }
      else if (lat > 2 * ORD_SLOW_MS) { ordLineAdj(sp, 1.04); w.dn = 0; }
      else if (lat > ORD_SLOW_MS && w.dn > 0) { ordLineAdj(sp, 1 / ORD_LINE_DN); w.dn--; }
    }
    ordSeenSave();
  }
  // v14.6.0: Passive book & fill telemetry + THETA + unowned supply diagnostic line
  function bookTelemetryDiagLine(now = Date.now()) {
    try {
      const mem = ordBookMem();
      let books = 0, withDepth = 0;
      for (const k of Object.keys(mem)) {
        const obs = mem[k] && Array.isArray(mem[k].obs) ? mem[k].obs : [];
        for (const x of obs) {
          if (!x || now - (x.at || 0) >= ORD_BOOK_OBS_MS) continue;
          books++;
          if (Array.isArray(x.ld) && x.ld.length) withDepth++;
        }
      }
      const fl = (ordSeen().fillLog || []).filter((x) => x && now - x.t < 24 * 3600e3);
      const activeIds = ['leg-icon', 'em-leg-holo', 'em-leg-fa', 'em-leg-std'];
      const leftStr = activeIds.map((id) => {
        const sp = ORD_SPECS.find((q) => q.id === id);
        const lf = sp ? ordSpecLeft(sp) : null;
        return id.replace('em-leg-', '') + ':' + (lf == null ? '?' : lf);
      }).join(' ');
      return 'Book Telemetry: ' + books + ' books (' + withDepth + ' w/ depth) · ' + fl.length + ' rich fills/24h | THETA: ' + ordTheta().toFixed(2) + ' (unfunded: ' + (S.notEnoughOrbsCount || 0) + ') | Unowned left: ' + leftStr;
    } catch (_) { return 'Book Telemetry: unavailable'; }
  }
  // fills of a spec in the last 24 h and the median fill time (panel; also "fills are fast" evidence for the orb value)
  function ordFillStats(sp, now = Date.now()) {
    const v = ordSeen(), f = (v.fills || []).filter((x) => x[1] === sp.id && now - x[0] < 24 * 3600e3), n = f.reduce((a, x) => a + (x[2] || 1), 0);
    const lat = ((v.lat || {})[sp.id] || []).filter((x) => now - x[0] < 24 * 3600e3).map((x) => x[1]).sort((a, b) => a - b);
    const today = (v.fills || []).filter((x) => x[1] === sp.id && new Date(x[0]).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }) === new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/New_York' })).reduce((a, x) => a + (x[2] || 1), 0);
    const last = f.length ? Math.max(...f.map((x) => x[0])) : 0;
    return { n24: n, today, medLat: lat.length ? lat[Math.floor(lat.length / 2)] : null, last };
  }
  // v12.5 (David: "more orbs = more buy orders"): what one orb is worth right now = 0.85 × the pts/orb of the best fillable buy order while it fills
  // (a fill in the last 6 h) and has room for the orbs (open slots × fill line), else the best pack rate. Used by every sell decision via sellDest.
  const ORB_VAL_K = 0.85, ORB_VAL_EDGE = 1.25, SELL_LOSS_K = 0.8;
  // v12.5 (David: "eventually I will run out of icon legendaries"): legendary levels you don't own yet = what a skip-owned leg-icon order can still
  // deliver. From today's level data (or the pack card lists); null when unknown → no order-valued selling.
  // v12.6.2: S.levelBases (/api/collection?format=split) only lists levels you ALREADY own, so it always gave 0 unowned and the
  // Exchange / auction-buying pause never engaged. The catalog is S.contents (pack card lists, cached in localStorage at boot).
  const LEG_CAT_LS = 'gdao:legcatalog:v1', LEG_CAT_FALLBACK = 658;   // 658 distinct legendary levels across all packs (Dec 16 catalog crawl)
  function ordLegCatalog() {
    const keys = new Set();
    if (S.contents) for (const c of Object.values(S.contents)) for (const row of ((c && c.tabs && c.tabs.legendary) || [])) keys.add(String(row[0]));
    return keys;
  }
  // v13.0.1: distinct owned level keys, rebuilt only when the collection model changed (array identity / length / colAt /
  // plus a mutation counter bumped by every in-place push (pulls) / splice (forgetCopy))
  let ownedKeysMemo = null;
  function ownedKeySig() {
    const a = S.ownedCards; if (!Array.isArray(a)) return '';
    const n = a.length, f = n ? a[0] : null, l = n ? a[n - 1] : null;
    return n + '|' + (f && f.uid) + '|' + (l && l.uid) + '|' + (S.colAt || 0) + '|' + (S.ownedMut || 0);
  }
  function ownedKeysAll() {
    const sig = ownedKeySig();
    if (ownedKeysMemo && ownedKeysMemo.arr === S.ownedCards && ownedKeysMemo.sig === sig) return ownedKeysMemo;
    const all = new Set(), leg = new Set();
    for (const c of S.ownedCards) { if (!c) continue; all.add(String(c.key)); if (c.rarity === 'legendary') leg.add(String(c.key)); }
    ownedKeysMemo = { arr: S.ownedCards, sig, all, leg };
    return ownedKeysMemo;
  }
  function ordLegIconLeft() {
    try {
      if (!S.colKnown || !Array.isArray(S.ownedCards)) return null;
      const owned = ownedKeysAll().all, keys = ordLegCatalog();
      if (keys.size) {
        try { localStorage.setItem(LEG_CAT_LS, String(keys.size)); } catch (_) {}
        let n = 0; for (const k of keys) if (!owned.has(k)) n++;
        return n;
      }
      // pack lists not loaded yet: estimate from the last known catalog size (else the Dec 16 count) minus distinct owned legendary levels
      let total = 0; try { total = Number(localStorage.getItem(LEG_CAT_LS)) || 0; } catch (_) {}
      if (!(total > 0)) total = LEG_CAT_FALLBACK;
      const ownedLeg = ownedKeysAll().leg;
      return Math.max(0, total - ownedLeg.size);
    } catch (_) { return null; }
  }
  // v12.6.1: genuine Legendary Icon stall for the Exchange pause only (ordFillsFast stays strict for auction selling / order-backed break-even)
  function ordFillsStalled(sp, now = Date.now()) {
    const L = ((ordSeen().lat || {})[sp.id] || []).slice(-2);
    if (!L.length) return false;
    if (now - L[L.length - 1][0] >= 6 * 3600e3) return true;
    return L.length >= 2 && L.every((x) => x[1] > 60 * 60e3);
  }
  function ordFillsFast(sp, now = Date.now()) {
    const L = ((ordSeen().lat || {})[sp.id] || []).slice(-2);
    return L.length >= 2 && L.every((x) => x[1] <= 30 * 60e3) && now - L[L.length - 1][0] < 6 * 3600e3;
  }
  // daily sell-loss guard for order-valued sales: points lost to them today stay under 80% of the points buy orders brought in today
  function sellLossOk(lost) {
    try { const d = sellDay(), o = (ledDay().src || {}).orders, got = o && o.pts > 0 ? o.pts : 0; return (d.ovLost || 0) + lost <= SELL_LOSS_K * got; } catch (_) { return false; }
  }
  function ordSink(now = Date.now(), dry = false) {
    try {
      if (cfg.orders === false || (!dry && !cfg.sellOrbVal)) return null;   // v12.5: OFF by default (panel toggle); the panel shows a dry run
      const best = mktBestPts(); if (!(best > 0)) return null;
      const m = aucMineRef(); if (!m) return null;
      let top = null;
      for (const sp of ORD_SPECS) {
        if (!sp.multi) continue;
        const fp = ordFillPrice(sp, now), g = ordGatePrice(sp), sc = ordScore(sp);
        if (!(fp > 0) || g == null || fp > g || !(sc > 0)) continue;
        const ppo = sc / fp; if (!(ppo * ORB_VAL_K > best) || !(ppo >= ordNeedPpo(best))) continue;
        if (!ordFillsFast(sp, now)) continue;   // the last 2 fills each came within 30 min and the latest in the last 6 h; else pack rate
        const left = ordLegIconLeft(), pend = (m.open || []).filter((o) => o && o.side === 'buy' && ordSpecOf(o) && ordSpecOf(o).rarity === sp.rarity && (ordSpecOf(o).combo || '') === sp.combo).reduce((a, o) => a + Math.max(0, (Number(o.qty) || 0) - (Number(o.filled) || 0)), 0);
        const placeable = left == null ? 0 : left - pend; if (!(placeable > 0)) continue;   // nothing left to buy (or unknown): never sell for it
        const slots = Math.min(2, placeable, Math.max(0, ordMultiCap(sp) - ordOpenN(sp, m))); if (!slots) continue;
        const room = slots * fp + ordKeep();   // only enough for the next 1-2 orders - never an orb pile
        if (!top || ppo > top.ppo) top = { sp, ppo, fp, room, val: ppo * ORB_VAL_K, left, placeable };
      }
      return top;
    } catch (_) { return null; }
  }
  const ordCool = (sp, now = Date.now()) => { const c = ordSeen().cool; return !!c && now < (c[sp.id] || 0); };
  // dynamic gate for orders: max(Exchange gate, 0.8 × the realised Exchange/order rate) - David: 0.47 is not the best
  const ordNeedPpo = (best) => Math.max(MKT_MIN_PPO, MKT_EDGE * best, ATT_K * attMarginal());   // v12.1.1: the attainable bar (was >= 0.8 x the survivorship-biased realised rate)   // orders bid their fill line; the gate only caps it

  const ordPrice = ordGatePrice;
  // pure: {price, qty} for one spec, or null. g = gate price, qmax = most copies wanted, bal = wallet, keep = reserve.
  // The price is the gate price; it only goes lower when the wallet minus the reserve cannot pay the gate price for one card.
  function ordSizing(g, qmax, bal, keep) {
    const budget = bal - keep;
    if (!(g >= 1) || !(qmax >= 1) || !(budget >= 1)) return null;
    const q = Math.min(Math.floor(qmax), Math.floor(budget / g));
    return q >= 1 ? { price: g, qty: q } : null;   // v12.1: never price down to the wallet - an order under the fill line only holds orbs
  }
  // GET /api/market/mine (the Orders tab) → {open:[…], closed:[…], balance}
  function onMine(j) {
    if (!j || !Array.isArray(j.open) || !Array.isArray(j.closed)) { S.mine = { at: Date.now(), bad: true }; return; }
    S.mine = { at: Date.now(), open: j.open, closed: j.closed, balance: j.balance };
    try { ordNoteUnfunded(j.open, Date.now()); ordThetaUpdate(Date.now()); } catch (_) {}   // v14.6.0 fix: count each unfunded order id once per rolling 24h   // v14.5.0 (H6) / v14.6.0 (THETA)
    S.mineGood = S.mine;   // v12.5: the last good read, used by the auction buyer while the list is being re-read / errored
    S.ordPendCost = 0;   // v13.2.1: the fresh read now lists orders placed since the previous read
    S.ordersDirty = false;   // v14.3.2
    S.fishPend = []; S.liPend = false; S.tboPend = 0; S.aucCreatePend = 0;   // v13.2.3 / v14.5.0 (C2/C3/N7f)
    try { ordTouch(j); } catch (_) {}
    ledOrdersSeen(j);
    S.ordPendList = [];   // v14.3.2: cleared after ledOrdersSeen so drop-attributed fills are not double counted
  }
  // POST /api/market/spec-quote, request body + answer
  function onSpecQuote(body, j) { let b = null; try { b = JSON.parse(body || 'null'); } catch (_) {} S.specQ = { at: Date.now(), req: b, res: j && typeof j === 'object' ? j : null }; }
  // v13.3.4: spec may arrive as an object, a JSON string, or (defensively) as top-level rarity/combo/set fields on a generic order
  const ordSpecOf = (o) => {
    if (!o) return null;
    let s = o.spec;
    if (typeof s === 'string') { try { s = JSON.parse(s); } catch (_) { s = null; } }
    if (s && typeof s === 'object' && !Array.isArray(s)) return s;
    if (s == null && typeof o.item !== 'string' && typeof o.rarity === 'string' && ('combo' in o || 'set' in o || 'difficulties' in o)) return { rarity: o.rarity, combo: o.combo, set: o.set, difficulties: o.difficulties, pack: o.pack, packId: o.packId, pool: o.pool, skipOwned: o.skipOwned, vintage: o.vintage };
    return null;
  };
  // v13.3.4: normalize a set value from any API shape -> 'any' | 'extreme' | 'hard-insane' | 'easy-medium' (unknown strings returned cleaned)
  function ordSpecNormSet(v) {
    if (v == null) return null;
    if (Array.isArray(v)) {
      const ds = v.map((x) => String(x && typeof x === 'object' ? (x.name || x.difficulty || x.id || '') : x).trim().toLowerCase()).filter(Boolean);
      if (!ds.length) return null;
      const hi = ds.some((d) => d === 'hard' || d === 'insane'), em = ds.some((d) => d === 'easy' || d === 'medium'), ex = ds.some((d) => d === 'extreme');
      if ((hi && em) || (ex && (hi || em)) || ds.includes('any')) return 'any';
      if (hi) return 'hard-insane';
      if (em) return 'easy-medium';
      if (ex) return 'extreme';
      return null;
    }
    if (typeof v === 'object') return ordOrderSet(v);
    let t = String(v).trim().toLowerCase();
    if (!t) return null;
    t = t.replace(/&|\band\b|\+/g, '-').replace(/[\s_/]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    if (t === 'any' || t === 'all' || t === 'any-set' || t === 'all-sets') return 'any';
    const hi = /hard|insane/.test(t), em = /easy|medium/.test(t), ex = /extreme/.test(t);
    if ((hi && em) || (ex && (hi || em))) return 'any';
    if (hi) return 'hard-insane';
    if (em) return 'easy-medium';
    if (ex) return 'extreme';
    return t;
  }
  // set of an order spec: first recognizable of set / setId / difficulties / pack / packId / pool / setName; missing -> 'any' (as before)
  function ordOrderSet(s) {
    if (!s || typeof s !== 'object') return 'any';
    for (const k of ['set', 'setId', 'difficulties', 'sets', 'pack', 'packId', 'pool', 'setName']) {
      if (s[k] == null) continue;
      const n = Array.isArray(s[k]) || typeof s[k] !== 'object' ? ordSpecNormSet(s[k]) : null;
      if (n) return n;
    }
    return 'any';
  }
  function ordNormCombo(c) {
    if (c == null) return '';
    if (Array.isArray(c)) return c.map((x) => ordNormCombo(x)).filter(Boolean).sort().join('+');
    const t = String(c).trim().toLowerCase();
    if (!t || t === 'standard' || t === 'std' || t === 'none' || t === 'normal') return '';
    if (t === 'holo') return 'foil';
    if (t === 'gold') return 'golden';
    return t;
  }
  // ───── v13.2.1 strict open buy-order Orb reserve (always on) ─────
  // David: "make sure it makes it so I always have enough orbs to fill the open buy orders". Open buy orders do NOT leave the displayed
  // wallet until they fill, so every spend path must keep balance - cost >= the orbs ALL open buy orders (generic + targeted) still need.
  const legIconOnlyOn = () => cfg.legIconOnly !== false;
  const tierLearnOn = () => cfg.tierLearn !== false;

  // ───── v14.0.4: Night-Time Learning (ET 22:00-06:59) ─────
  // Tonight (observeNightId) is OBSERVE ONLY: passive records, zero behavioural change. From the next night on, once a completed night with
  // real samples exists, nlAdjust(now) may adjust NIGHT HOURS ONLY: overflow wake/snapback, overflow floor (cap-loss protection first:
  // "even lower pts/orb is better than losing orbs"), probe stale window and a gentle probe bid relaxation. Daytime is never touched.
  // Zero extra API calls: fed only by Orders reads, Exchange/auction list responses and balance data the page already has.
  const NL_LS = 'gdao:nightlearn:v1', NL_START_H = 22, NL_END_H = 7, NL_SAMPLE_GAP = 5 * 60e3, NL_KEEP_NIGHTS = 14, NL_ROLL = 7;
  const NL_CAP_HIT = 4950, NL_NEAR_CAP = 4500, NL_PINNED = 4990;
  const NL_WAKE_MIN = 4000, NL_SLEEP_MIN = 3500, NL_FLOOR_MIN = 0.50, NL_EMERG_FLOOR = 0.40, NL_EMERG_REGEN = 4850;
  const NL_NIGHT_STALE_MIN_MS = 65 * 60e3, NL_NIGHT_STALE_MAX_MS = 80 * 60e3;
  const NL_PROBE_RELAX_PPO = 1.15, NL_EX_NIGHT_FLOOR_PPO = 1.20, NL_PROBE_UP = 1.03;
  const nlNeutral = () => ({ active: false, level: 0, wake: OVF_WAKE, sleep: OVF_SLEEP, floor: null, staleScale: 1, probeRelax: false, exRelax: false, why: '' });
  function nlEt(now = Date.now()) {
    const p = dayRestEtParts(now);
    return { h: Math.floor(p.minOfDay / 60) % 24, dayKey: p.dayKey };
  }
  function nlShiftDay(dayKey, d) {
    const [y, m, dd] = String(dayKey).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, dd + d, 12)).toISOString().slice(0, 10);
  }
  const nlIsNight = (now = Date.now()) => { try { const h = nlEt(now).h; return h >= NL_START_H || h < NL_END_H; } catch (_) { return false; } };
  // night id = ET date of the 22:00 start (22:00 Dec 18 and 02:00 Dec 19 -> 2026-12-18); daytime -> the night that starts that evening
  function nlNightId(now = Date.now()) {
    const e = nlEt(now);
    return e.h < NL_END_H ? nlShiftDay(e.dayKey, -1) : e.dayKey;
  }
  function nlMem() {
    if (!S.nlV) {
      let v = null; try { v = JSON.parse(localStorage.getItem(NL_LS) || 'null'); } catch (_) {}
      if (!v || typeof v !== 'object') v = {};
      if (!v.nights || typeof v.nights !== 'object') v.nights = {};
      if (!v.observeNightId) {
        const now = Date.now();
        v.observeNightId = nlIsNight(now) ? nlNightId(now) : nlEt(now).dayKey;   // next upcoming night when initialised in daytime
        v.initAt = now;
        try { localStorage.setItem(NL_LS, JSON.stringify(v)); } catch (_) {}
      }
      S.nlV = v;
    }
    return S.nlV;
  }
  function nlSave() {
    try {
      const m = nlMem(), ks = Object.keys(m.nights).sort();
      for (const k of ks.slice(0, Math.max(0, ks.length - NL_KEEP_NIGHTS))) delete m.nights[k];
      localStorage.setItem(NL_LS, JSON.stringify(m));
    } catch (_) {}
  }
  function nlNight(id, create = true) {
    const m = nlMem();
    if (!m.nights[id] && create) m.nights[id] = { id, regenN: 0, maxRegen: 0, capHits: 0, nearCapSamples: 0, estOrbsCapped: 0, lastRegenAt: 0, lastRegen: null, fills: [], ordFills: 0, ordFillLog: [], ordFillsBySpec: {}, stale: 0, sup: [], probeIds: {} };
    const n = m.nights[id];
    if (n) { if (!Array.isArray(n.fills)) n.fills = []; if (!Array.isArray(n.sup)) n.sup = []; if (!n.probeIds || typeof n.probeIds !== 'object') n.probeIds = {}; if (!Array.isArray(n.ordFillLog)) n.ordFillLog = []; if (!n.ordFillsBySpec || typeof n.ordFillsBySpec !== 'object') n.ordFillsBySpec = {}; }
    return n || null;
  }
  const nlHasData = (n) => !!n && ((n.regenN || 0) > 0 || (n.fills || []).length > 0 || (n.ordFills || 0) > 0 || (n.stale || 0) > 0 || (n.sup || []).length > 0);
  // completed nights with real samples, strictly before the reference night, newest last, max 7
  function nlCompletedNights(refId) {
    const m = nlMem();
    return Object.keys(m.nights).filter((k) => k < refId && k >= m.observeNightId && nlHasData(m.nights[k])).sort().slice(-NL_ROLL).map((k) => m.nights[k]);
  }
  // 'day' | 'observe' | 'active' (active = a future night after the observe night, with >= 1 completed night of real samples)
  function nlMode(now = Date.now()) {
    try {
      const m = nlMem();
      if (!nlIsNight(now)) return 'day';
      const id = nlNightId(now);
      if (!(id > m.observeNightId)) return 'observe';
      return nlCompletedNights(id).length ? 'active' : 'observe';
    } catch (_) { return 'day'; }
  }
  function nlMed(a) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), k = Math.floor(s.length / 2); return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; }
  function nlProfile(refId) {
    const ns = nlCompletedNights(refId);
    const fills = ns.flatMap((n) => n.fills || []);
    const lats = fills.map((f) => f.latMs).filter((x) => x >= 0);
    const stale = ns.reduce((a, n) => a + (n.stale || 0), 0);
    const capHits = ns.reduce((a, n) => a + (n.capHits || 0), 0);
    const nearCapSamples = ns.reduce((a, n) => a + (n.nearCapSamples || 0), 0);
    const maxRegen = ns.reduce((a, n) => Math.max(a, n.maxRegen || 0), 0);
    const estOrbsCapped = ns.reduce((a, n) => a + (n.estOrbsCapped || 0), 0);
    const sup = ns.flatMap((n) => n.sup || []);
    return { nights: ns.length, fills: fills.length, ordFills: ns.reduce((a, n) => a + (n.ordFills || 0), 0), medWaitMs: nlMed(lats), medPpo: nlMed(fills.map((f) => f.ppo).filter((x) => x > 0)), stale, capHits, nearCapSamples, maxRegen, estOrbsCapped, bestSupplyPpo: sup.length ? Math.max(...sup) : null, ids: ns.map((n) => n.id) };
  }
  function nlAdjust(now = Date.now()) {
    const out = nlNeutral();
    try {
      if (nlMode(now) !== 'active') { out.why = nlMode(now) === 'observe' ? 'observe only' : 'day (idle)'; return out; }
      const P = nlProfile(nlNightId(now));
      out.profile = P;
      // cap pressure: level 1 light, 2 moderate, 3 hit the cap
      let lvl = 0;
      if (P.maxRegen >= 4600 || P.nearCapSamples >= 1) lvl = 1;
      if (P.maxRegen >= 4900 || P.nearCapSamples >= 4) lvl = 2;
      if (P.capHits >= 1 || P.maxRegen >= 4950) lvl = 3;
      const slow = (P.fills >= 1 && P.medWaitMs != null && P.medWaitMs > 60 * 60e3) || (P.stale > P.fills && P.stale >= 1);
      if (!lvl && !slow) { out.why = 'no adjustment needed'; return out; }
      out.active = true; out.level = lvl;
      const why = [];
      if (lvl) {
        out.wake = [OVF_NIGHT_WAKE, 4150, 4050, 4000][lvl];    // v14.0.6: never above the 4,200 night baseline
        out.sleep = [OVF_NIGHT_SLEEP, 3950, 3850, 3800][lvl];   // v14.0.6: 200-orb hysteresis
        out.floor = [null, 0.65, 0.58, NL_FLOOR_MIN][lvl];
        out.emergency = lvl >= 2;
        why.push('cap pressure L' + lvl + ' (max regen ' + Math.round(P.maxRegen).toLocaleString() + ', cap hits ' + P.capHits + ', near-cap samples ' + P.nearCapSamples + ')');
      }
      if (slow) {
        out.staleScale = NL_NIGHT_STALE_MIN_MS / TL_PROBE_STALE_MIN_MS;   // 45-55 min -> 65-80 min
        out.probeRelax = true;
        why.push('slow night fills (med ' + (P.medWaitMs != null ? Math.round(P.medWaitMs / 60e3) + 'm' : '-') + ', ' + P.fills + ' probe fills, ' + P.stale + ' stale cancels)');
      }
      out.exRelax = false;   // v14.4.0: never pin non-overflow normal floor to 1.20 at night
      out.why = why.join('; ');
      return out;
    } catch (_) { return nlNeutral(); }
  }
  // future-night isolation: on nights after the observe night, night probe fills / cancels do not move the shared Tier Learning prices
  function nlIsolate(now = Date.now()) {
    try { const m = nlMem(); return nlIsNight(now) && nlNightId(now) > m.observeNightId; } catch (_) { return false; }
  }
  // passive regen sample (<= 1 per 5 min, night hours only)
  function nlSampleRegen(now = Date.now()) {
    try {
      if (!nlIsNight(now)) return;
      const m = nlMem();
      if (S.nlLastSample && now - S.nlLastSample < NL_SAMPLE_GAP) return;
      const b = balance(); if (b == null) return;
      const rb = regenBal(b); if (rb == null || !isFinite(rb)) return;
      S.nlLastSample = now;
      const n = nlNight(nlNightId(now));
      const dt = n.lastRegenAt > 0 ? now - n.lastRegenAt : 0;
      if (n.lastRegen != null && n.lastRegen >= NL_PINNED && rb >= NL_PINNED && dt > 0 && dt <= 15 * 60e3) {
        const rate = (typeof refillPerHour === 'function' && refillPerHour() > 0) ? refillPerHour() : 1200;
        n.estOrbsCapped += Math.round(rate * dt / 3600e3);
      }
      n.regenN = (n.regenN || 0) + 1;
      n.maxRegen = Math.max(n.maxRegen || 0, Math.round(rb));
      if (rb >= NL_CAP_HIT) n.capHits = (n.capHits || 0) + 1;
      if (rb >= NL_NEAR_CAP) n.nearCapSamples = (n.nearCapSamples || 0) + 1;
      n.lastRegenAt = now; n.lastRegen = Math.round(rb);
      nlSave();
    } catch (_) {}
  }
  function nlNoteProbeFill(sp, price, latMs, now = Date.now()) {
    try {
      if (!nlIsNight(now) || !sp) return;
      const n = nlNight(nlNightId(now));
      let ppo = 0; try { const ev = ordEvPts(sp); ppo = ev > 0 && price > 0 ? ev / price : 0; } catch (_) {}
      n.fills.push({ ts: now, sp: sp.id, price: Math.round(price) || 0, ppo: Math.round(ppo * 1000) / 1000, latMs: Math.max(0, Math.round(latMs || 0)) });
      if (n.fills.length > 60) n.fills = n.fills.slice(-60);
      nlSave();
    } catch (_) {}
  }
  // every buy-order fill seen on an Orders read (probes + leg-icon + others)
  function nlNoteOrderFill(j, now = Date.now()) {
    try {
      if (!j || j.bad || !nlIsNight(now)) return;
      const v = ordSeen(), seen = S.nlFillSeen || (S.nlFillSeen = {});
      let add = 0;
      const events = [];
      for (const o of [...(Array.isArray(j.open) ? j.open : []), ...(Array.isArray(j.closed) ? j.closed : [])]) {
        if (!o || o.side !== 'buy' || o.id == null) continue;
        const id = String(o.id), f = Number(o.filled) || 0;
        if (seen[id] == null) { const x = v.ids[id]; seen[id] = x ? (f > x.f ? x.f : f) : f; }
        if (f > seen[id]) {
          const delta = f - seen[id];
          add += delta; seen[id] = f;
          const s2 = ordSpecOf(o), spObj = s2 && ORD_SPECS.find((y) => ordSpecMatch(s2, y));
          const spId = spObj ? spObj.id : (s2 ? [s2.rarity, s2.combo || 'std'].filter(Boolean).join('-') : (tboIsSweeperOrder(o) ? 'sweeper:' + (tboOrderIsLegIcon(o) ? 'leg-icon' : 'card') : 'other'));
          const price = Math.round(Number(o.price || o.maxPrice) || 0);
          const ev = spObj ? ordEvPts(spObj) : 0;
          const ppo = ev > 0 && price > 0 ? Math.round((ev / price) * 1000) / 1000 : 0;
          events.push({ ts: now, id, sp: spId, qty: delta, price, ppo });
        }
      }
      const ks = Object.keys(seen); if (ks.length > 120) for (const k of ks.slice(0, ks.length - 120)) delete seen[k];
      if (add > 0) {
        const n = nlNight(nlNightId(now));
        n.ordFills = (n.ordFills || 0) + add;
        for (const ev of events) {
          n.ordFillsBySpec[ev.sp] = (n.ordFillsBySpec[ev.sp] || 0) + ev.qty;
          n.ordFillLog.push(ev);
        }
        if (n.ordFillLog.length > 60) n.ordFillLog = n.ordFillLog.slice(-60);
        nlSave();
      }
    } catch (_) {}
  }
  function nlNoteStaleCancel(orderId, now = Date.now()) {
    try {
      if (!nlIsNight(now)) return;
      const n = nlNight(nlNightId(now));
      if (orderId != null && n.probeIds[String(orderId)]) return;
      n.stale = (n.stale || 0) + 1;
      if (orderId != null) n.probeIds[String(orderId)] = now;
      nlSave();
    } catch (_) {}
  }
  function nlNoteSupply(best, now = Date.now()) {
    try {
      if (!nlIsNight(now) || !(best > 0) || !isFinite(best)) return;
      const n = nlNight(nlNightId(now)), b = Math.round(Math.min(best, 20) * 1000) / 1000;
      const last = n.sup[n.sup.length - 1];
      if (n.supAt && now - n.supAt < 60e3) { if (b > last) n.sup[n.sup.length - 1] = Math.max(last || 0, b); return; }
      n.supAt = now; n.sup.push(b); if (n.sup.length > 80) n.sup = n.sup.slice(-80);
      nlSave();
    } catch (_) {}
  }
  // ── night-only hooks used by the existing mechanics (all return the unchanged v14.0.3 value unless nlAdjust is active) ──
  // v14.0.6: time-of-day baseline; at night an active Night Learning adjustment may only lower it (never raise it)
  function ordCoreOpenCount() {
    try {
      const m = S.mine && !S.mine.bad && Array.isArray(S.mine.open) ? S.mine : (S.mineGood && !S.mineGood.bad && Array.isArray(S.mineGood.open) ? S.mineGood : null);
      if (!m) return 0;
      let n = 0;
      for (const o of m.open) {
        if (!o || o.side !== 'buy' || !(o.status === undefined || o.status === 'open')) continue;
        const q = Number(o.qty), f = Number(o.filled) || 0;
        if (Number.isFinite(q) && !(q > f)) continue;
        if (ordSpecOf(o) && !tlIsProbeOrder(o.id)) n++;
      }
      return n;
    } catch (_) { return 0; }
  }
  function nlOvfWake(now = Date.now()) {
    const base = ovfTodWake(now);
    if (!ovfTodNight(now)) return base;
    if (ordCoreOpenCount() >= 2) return 4650;   // v14.6.4: >= 2 active core orders at night -> hold overflow until 4,650
    const a = nlAdjust(now);
    return a.active && a.wake > 0 ? Math.min(base, a.wake) : base;
  }
  function nlOvfSleep(now = Date.now()) {
    const base = ovfTodSleep(now);
    if (!ovfTodNight(now)) return base;
    if (ordCoreOpenCount() >= 2) return 4400;   // v14.6.4: paired snapback when >= 2 core orders active
    const a = nlAdjust(now);
    return a.active && a.sleep > 0 ? Math.min(base, a.sleep) : base;
  }
  function nlOvfFloor(f, now = Date.now()) {
    try {
      const a = nlAdjust(now); if (!a.active || !(a.floor > 0)) return Math.max(OVF_HARD_MIN_PPO, f);
      const rb = regenBal(balance());
      if (rb != null && rb >= NL_EMERG_REGEN) {
        const hard = a.emergency ? NL_EMERG_FLOOR : Math.min(OVF_HARD_MIN_PPO, NL_FLOOR_MIN);
        const nf = Math.min(f, a.emergency ? NL_EMERG_FLOOR : a.floor);
        return Math.round(Math.max(hard, nf) * 100) / 100;
      }
      // v14.4.0: clamp Night Learning overflow floor >= OVF_HARD_MIN_PPO (0.65) unless regen >= 4,850
      return Math.round(Math.max(OVF_HARD_MIN_PPO, Math.min(f, Math.max(OVF_HARD_MIN_PPO, a.floor))) * 100) / 100;
    } catch (_) { return Math.max(OVF_HARD_MIN_PPO, f); }
  }
  function nlOvfHardMin(now = Date.now()) {
    try {
      const a = nlAdjust(now); if (!a.active || !(a.floor > 0)) return OVF_HARD_MIN_PPO;
      const rb = regenBal(balance());
      if (rb != null && rb >= NL_EMERG_REGEN) return a.emergency ? NL_EMERG_FLOOR : Math.min(OVF_HARD_MIN_PPO, NL_FLOOR_MIN);
      return OVF_HARD_MIN_PPO;
    } catch (_) { return OVF_HARD_MIN_PPO; }
  }
  function nlStaleMs(pStale, now = Date.now()) { try { const a = nlAdjust(now); return a.active && a.staleScale > 1 ? Math.round(pStale * a.staleScale) : pStale; } catch (_) { return pStale; } }
  function nlProbeCeil(sp, ceil, now = Date.now()) {
    try {
      const a = nlAdjust(now); if (!a.active || !a.probeRelax || !sp || sp.id === 'leg-icon') return ceil;
      const ev = ordEvPts(sp); if (!(ev > 0)) return ceil;
      return Math.max(ceil, Math.min(mktPerBuyMax(), Math.floor(ev / NL_PROBE_RELAX_PPO)));
    } catch (_) { return ceil; }
  }
  function nlProbePrice(sp, p, now = Date.now()) {
    try {
      const a = nlAdjust(now); if (!a.active || !a.probeRelax || !(p > 0) || !sp || sp.id === 'leg-icon') return p;
      const ceil = nlProbeCeil(sp, tlCeilPrice(sp), now);
      return Math.min(ceil, Math.max(p, tlRoundPrice(p * NL_PROBE_UP)));
    } catch (_) { return p; }
  }
  function nlExFloor(floor, relaxed, now = Date.now()) {
    return floor;   // v14.4.0: non-overflow normal floor is governed solely by dynNormalFloor (1.45->1.40), never pinned to 1.20
  }
  function nlDiagLine(now = Date.now()) {
    try {
      nlSampleRegen(now);
      const m = nlMem(), mode = nlMode(now), id = nlNightId(now);
      const done = Object.keys(m.nights).filter((k) => k >= m.observeNightId && nlHasData(m.nights[k]) && (k < id || !nlIsNight(now))).length;
      const cur = m.nights[id] || null;
      const prevIds = Object.keys(m.nights).filter((k) => k < id && nlHasData(m.nights[k])).sort();
      const last = prevIds.length ? m.nights[prevIds[prevIds.length - 1]] : null;
      const show = nlIsNight(now) ? cur : (last || cur);
      const showLbl = nlIsNight(now) ? 'tonight ' + id : (last ? 'last night ' + last.id : 'none');
      const modeTxt = mode === 'observe' ? 'OBSERVE ONLY (' + (id === m.observeNightId || !nlIsNight(now) ? 'tonight ' : 'night ') + m.observeNightId + ')' : mode === 'active' ? 'ACTIVE' : 'DAY (idle)';
      const a = nlAdjust(now);
      const fm = (n) => n ? Math.round(n.maxRegen || 0).toLocaleString() : '-';
      const fills = show ? (show.fills || []) : [];
      const medW = fills.length ? Math.round(nlMed(fills.map((f) => f.latMs)) / 60e3) + 'm' : '-';
      let adj = 'none';
      if (mode === 'observe') adj = 'none (observe only)';
      else if (mode === 'day') {   // preview what the coming night would do
        const nxId = id > m.observeNightId && nlCompletedNights(id).length ? nlAdjust(ptNyToUtcSafe(id)) : null;
        adj = !nxId ? 'none (coming night ' + id + ' is observe only)' : nxId.active ? 'next night ' + id + ': wake ' + nxId.wake + '/snapback ' + nxId.sleep + (nxId.floor ? ', overflow floor >=0.65 (0.40/0.50 only if regen >= 4,850)' : '') + (nxId.staleScale > 1 ? ', probe stale 65-80m' : '') + (nxId.probeRelax ? ', probe bid +3% (>= 1.15/O)' : '') + ' — ' + nxId.why : 'none — ' + nxId.why;
      }
      else if (a.active) adj = 'wake ' + a.wake + '/snapback ' + a.sleep + (a.floor ? ', overflow floor >=0.65 (0.40/0.50 only if regen >= 4,850)' : '') + (a.staleScale > 1 ? ', probe stale 65-80m' : '') + (a.probeRelax ? ', probe bid +3% (>= 1.15/O)' : '') + ' — ' + a.why;
      else adj = a.why || 'none';
      return 'Night Learning: ' + modeTxt + ' | nights logged ' + done + ' | ' + showLbl + ': max regen ' + fm(show) + ', cap hits ' + (show ? show.capHits || 0 : 0) + ', near-cap ' + (show ? show.nearCapSamples || 0 : 0) + ', ~' + (show ? Math.round(show.estOrbsCapped || 0) : 0) + 'o capped, probe fills ' + fills.length + ' (med wait ' + medW + '), all order fills ' + (show ? show.ordFills || 0 : 0) + ', stale cancels ' + (show ? show.stale || 0 : 0) + ', best night supply ' + (show && (show.sup || []).length ? Math.max(...show.sup).toFixed(2) + '/O' : '-') + ' | adjustments: ' + adj;
    } catch (e) { return 'Night Learning: ?'; }
  }
  function ptNyToUtcSafe(id) { try { const [y, m, d] = id.split('-').map(Number); return ptNyToUtc(y, m, d, 23, 0); } catch (_) { return Date.now(); } }
  // ───── v13.3.0: Tier Learning Mode (calibration probes alongside Legendary Icon only) ─────
  // Runs small qty=1 calibration probe orders on non-leg-icon tiers to discover each tier's consistent clearing price
  // (starting near 1.50 pts/orb, walking down to 1.20 pts/orb floor on unfilled cancels, tightening -3% on fast fills <=25m,
  // and graduating consistent tiers into ordSeen().line). Always reserves leg-icon first + strict full-sum ordReserveStrict().
  const TIER_LEARN_LS = 'gdao:tierlearn:v1';
  const TL_START_PPO = 1.50;
  const TL_FLOOR_PPO = 1.20;
  const TL_GRAD_MIN_FILLS = 3;
  const TL_GRAD_MAX_MED_MS = 60 * 60e3;
  const TL_GRAD_MIN_MED_PPO = 1.35;
  const TL_FAST_MS = 25 * 60e3;
  const TL_STEADY_MAX_MS = 75 * 60e3;
  const TL_STEP_UP = 1.03;   // v14.0.3 overnight audit: +3% after a stale probe cancel (was +6%): lands near the proven fast-fill prices without overshooting
  const TL_STEP_DN = 0.97;
  const TL_DEAD_COOLDOWN_MS = 24 * 3600e3;
  const TL_FLOOR_MISS_MAX = 2;
  const TL_PROBE_STALE_MIN_MS = 45 * 60e3;
  const TL_PROBE_STALE_MAX_MS = 55 * 60e3;   // v13.3.4 (David): unfilled probe cancelled after 45 min + small jitter (was 45-70 min)
  const TL_DEFAULT_PRICE_CAP = 3500;
  const ordEvPts = (sp) => ordScore(sp);

  function tlMem() {
    if (!S.tierLearnV) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(TIER_LEARN_LS) || 'null'); } catch (_) {}
      S.tierLearnV = v && typeof v === 'object' ? v : {};
    }
    const v = S.tierLearnV;
    if (!v.tiers || typeof v.tiers !== 'object') v.tiers = {};
    if (!v.probes || typeof v.probes !== 'object') v.probes = {};
    if (!Array.isArray(v.pending)) v.pending = [];
    return v;
  }
  function tlSave() {
    try {
      const v = tlMem();
      const pks = Object.keys(v.probes);
      if (pks.length > 80) for (const k of pks.slice(0, pks.length - 80)) delete v.probes[k];
      if (v.pending.length > 20) v.pending = v.pending.slice(-20);
      localStorage.setItem(TIER_LEARN_LS, JSON.stringify(v));
    } catch (_) {}
  }
  function tlTier(spId) {
    const v = tlMem();
    if (!v.tiers[spId]) v.tiers[spId] = { price: 0, status: 'probing', fills: [], floorMisses: 0, deadUntil: 0, lastAttemptAt: 0, attempts: 0 };
    const t = v.tiers[spId];
    if (!Array.isArray(t.fills)) t.fills = [];
    return t;
  }
  function tlMedian(arr) {
    if (!arr || !arr.length) return 0;
    const s = [...arr].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function tlRoundPrice(p) {
    const x = Math.max(1, Math.ceil(p));
    const step = x >= 2000 ? 25 : x >= 500 ? 5 : 1;
    return Math.ceil(x / step) * step;
  }
  function tlCeilPrice(sp) {
    const ev = ordEvPts(sp);
    if (!(ev > 0)) return 0;
    return nlProbeCeil(sp, Math.min(mktPerBuyMax(), Math.floor(ev / TL_FLOOR_PPO)));   // v14.0.4: night-only relaxation down to 1.15/O on learned slow nights
  }
  // ───── v13.3.4 passive Exchange reference per buy-order tier (sold = last sale, from = current lowest ask) ─────
  const TL_ASK_LS = 'gdao:tl-ask:v1';
  const TL_ASK_WIN = 24 * 3600e3, TL_ASK_MAX = 80, TL_ASK_MID_K = 0.45, TL_ASK_DISC = 0.90;
  function tlAskMem() {
    if (!S.tlAskV) {
      let v = null; try { v = JSON.parse(localStorage.getItem(TL_ASK_LS) || 'null'); } catch (_) {}
      S.tlAskV = v && typeof v === 'object' && v.tiers && typeof v.tiers === 'object' ? v : { tiers: {} };
    }
    return S.tlAskV;
  }
  function tlAskSave() { try { localStorage.setItem(TL_ASK_LS, JSON.stringify(tlAskMem())); } catch (_) {} }
  function tlAskSetsForDiff(d) {
    const out = ['any'];
    for (const k of ['easy-medium', 'hard-insane', 'extreme']) if ((ORD_SET_DIFFS[k] || []).includes(d)) out.push(k);
    return out;
  }
  // called from onMarketList with the page's own /api/market response; records per item (latest value wins) so re-reads don't multiply samples
  function tlAskNoteMarket(j, now = Date.now()) {
    if (!j || !Array.isArray(j.items)) return;
    const mem = tlAskMem(); let touched = false;
    for (const it of j.items) {
      if (!it || it.kind !== 'plain' || !it.card || typeof it.item !== 'string') continue;
      const pr = mktParseItem(it.item, it.card); if (!pr) continue;   // plain only, no signed / misprint / artist copy / ambiguous
      const combo = pr.mods.join('+'), rar = String(it.card.rarity || '').toLowerCase(), diff = it.card.difficulty || '';
      const from = Number(it.from), sold = Number(it.sold), listed = Number(it.listed) || 0;
      const hasAsk = from > 0 && listed > 0, hasSold = sold > 0;
      if (!hasAsk && !hasSold) continue;
      for (const sp of ORD_SPECS) {
        if (sp.rarity !== rar || (sp.combo || '') !== combo) continue;
        if (!tlAskSetsForDiff(diff).includes(ordSpecSet(sp))) continue;
        const b = mem.tiers[sp.id] || (mem.tiers[sp.id] = { a: {}, s: {} });
        if (!b.a) b.a = {}; if (!b.s) b.s = {};
        if (hasAsk) b.a[it.item] = [now, from];
        if (hasSold) b.s[it.item] = [now, sold];
        touched = true;
      }
    }
    if (!touched) return;
    for (const id of Object.keys(mem.tiers)) {
      const b = mem.tiers[id];
      for (const k of ['a', 's']) {
        const o = b[k] || {};
        let ks = Object.keys(o).filter((x) => o[x] && now - o[x][0] <= TL_ASK_WIN && o[x][1] > 0);
        if (ks.length > TL_ASK_MAX) ks = ks.sort((x, y) => o[y][0] - o[x][0]).slice(0, TL_ASK_MAX);
        const n = {}; for (const x of ks) n[x] = o[x]; b[k] = n;
      }
    }
    tlAskSave();
  }
  function tlPct(arr, p) {
    if (!arr.length) return 0;
    const a = [...arr].sort((x, y) => x - y), i = (a.length - 1) * p, lo = Math.floor(i), hi = Math.min(a.length - 1, lo + 1);
    return a[lo] + (a[hi] - a[lo]) * (i - lo);
  }
  // { low, p25, med, n, soldMed, soldP75, soldN, ref, src } ; ref prefers sold (median of last sales), falls back to p25 ask
  function tlExchangeAsk(sp, now = Date.now()) {
    const out = { low: 0, p25: 0, med: 0, n: 0, soldMed: 0, soldP75: 0, soldN: 0, ref: 0, src: '' };
    try {
      const b = sp && tlAskMem().tiers[sp.id]; if (!b) return out;
      const vals = (o) => Object.values(o || {}).filter((x) => Array.isArray(x) && now - x[0] <= TL_ASK_WIN && x[1] > 0).map((x) => Number(x[1]));
      const a = vals(b.a), sd = vals(b.s);
      if (a.length) { out.n = a.length; out.low = Math.min(...a); out.p25 = Math.round(tlPct(a, 0.25)); out.med = Math.round(tlPct(a, 0.5)); }
      if (sd.length) { out.soldN = sd.length; out.soldMed = Math.round(tlPct(sd, 0.5)); out.soldP75 = Math.round(tlPct(sd, 0.75)); }
      if (out.soldN > 0) { out.ref = out.soldMed; out.src = 'sold'; }
      else if (out.n > 0) { out.ref = out.p25 > 0 ? out.p25 : out.low; out.src = 'ask'; }
    } catch (_) {}
    return out;
  }
  // middle-ground anchor price, or null when no reference observed (-> caller uses the 1.50 pts/orb start)
  function tlAnchorPrice(sp, now = Date.now()) {
    const x = tlExchangeAsk(sp, now);
    if (!(x.ref > 0)) return null;
    const ceil = tlCeilPrice(sp), qf = ordQuickFloor(sp);
    if (!(ceil >= qf)) return null;
    const top = ordBookTop(sp, now);
    const floorBid = Math.max(qf, top != null ? top + 1 : 0);
    let p;
    if (x.ref > floorBid && x.ref > qf) {
      p = Math.round(floorBid + TL_ASK_MID_K * (x.ref - floorBid));
      p = Math.min(p, Math.floor(x.ref * TL_ASK_DISC));
      p = Math.max(p, floorBid);
    } else p = floorBid;
    return Math.min(ceil, Math.max(qf, Math.floor(p)));
  }

  const TL_WHITELIST = ['em-leg-holo', 'em-leg-fa'];   // v14.6.4: em-leg-std removed while unowned E&M Legendary levels remain (protects 1.55-1.56/O fa/holo capacity)
  function tlStartPrice(sp, now = Date.now()) {
    const ev = ordEvPts(sp);
    if (!(ev > 0)) return null;
    const ceil = tlCeilPrice(sp), qf = ordQuickFloor(sp);
    if (!(ceil >= qf)) return null;
    const anchor = tlAnchorPrice(sp, now);   // v13.3.4: Exchange-anchored middle ground when a sold/ask reference was observed
    if (anchor != null) return anchor;
    const top = ordBookTop(sp, now);
    const raw = Math.max(qf, top != null ? top + 1 : 0, Math.round(ev / TL_START_PPO));
    return Math.min(ceil, Math.max(qf, tlRoundPrice(raw)));
  }
  function tlProbePriceDay(sp, now = Date.now()) {
    const ev = ordEvPts(sp);
    if (!(ev > 0)) return null;
    const ceil = tlCeilPrice(sp), qf = ordQuickFloor(sp);
    if (!(ceil >= qf)) return null;
    const t = tlMem().tiers[sp.id];
    if (t && t.price > 0) {
      let p = Math.floor(t.price);
      try {   // v14.0.3: a tier whose median fill wait is > 75 min re-bids at its fastest proven fill price (still <= 1.20/O ceiling)
        const fills = Array.isArray(t.fills) ? t.fills : [];
        if (fills.length >= 2 && tlMedian(fills.map((f) => f.latMs)) > TL_STEADY_MAX_MS) {
          const fast = fills.filter((f) => f.latMs <= TL_STEADY_MAX_MS && f.price > 0).map((f) => f.price);
          if (fast.length) p = Math.max(p, Math.min(...fast));
        }
      } catch (_) {}
      const bt = ordBookTop(sp, now);
      if (bt != null && bt > 0) p = Math.max(p, bt + 1);   // v14.2.0: never place a probe below a known live top bid
      return Math.min(ceil, Math.max(qf, p));
    }
    return tlStartPrice(sp, now);
  }
  function tlProbePrice(sp, now = Date.now()) { const p = tlProbePriceDay(sp, now); return p > 0 ? nlProbePrice(sp, p, now) : p; }
  // v14.0.3: adopt an open qty-1 order on an active Tier Learning tier whose price equals that tier's last probe price but whose id
  // was never tracked (placement reply without an id and no promotion). Without this, Legendary Icon only treats it as a user order
  // and the 45-55 min probe stale timer never applies. Adoption time = the site's createdAt when known, else when first seen.
  function tlAdoptProbe(o, now = Date.now()) {
    try {
      if (!tierLearnOn() || !o || o.id == null || o.side !== 'buy') return false;
      const v = tlMem(), id = String(o.id);
      if (v.probes[id]) return false;
      if (Number(o.qty) !== 1) return false;
      const s = ordSpecOf(o); if (!s || s.skipOwned === false || s.vintage === true) return false;
      const sp = ORD_SPECS.find((x) => ordSpecMatch(s, x)); if (!sp || sp.id === 'leg-icon' || !TL_WHITELIST.includes(sp.id)) return false;
      const t = v.tiers[sp.id]; if (!t || !(t.price > 0) || !(t.lastAttemptAt > 0) || Number(o.price) !== Number(t.price)) return false;
      for (const pr of Object.values(v.probes)) if (pr && pr.spId === sp.id && !pr.done) return false;   // that tier already has a tracked probe
      const seen = ordSeen().ids[id];
      const c = Date.parse(o.createdAt || o.created || '') || 0;
      const placedAt = c > 0 ? c : (seen && seen.t > 0 ? seen.t : now);
      if (placedAt < t.lastAttemptAt - 10 * 60e3) return false;   // older than the tier's last probe placement: not this probe
      v.probes[id] = { spId: sp.id, price: Number(o.price), placedAt, staleMs: Math.round(rnd(TL_PROBE_STALE_MIN_MS, TL_PROBE_STALE_MAX_MS)), adopted: true };
      tlSave();
      return true;
    } catch (_) { return false; }
  }
  function tlIsProbeOrder(id) {
    if (id == null) return false;
    const pr = tlMem().probes[String(id)];
    return !!pr && !pr.done;
  }
  function tlMaxOpenProbes(freeAfterLegIcon) {
    if (!(freeAfterLegIcon > 0)) return 0;
    if (freeAfterLegIcon >= 12000) return 4;   // v13.5.1 / v13.6.0: scales 1/2/3/4 by surplus after leg-icon (capped naturally by active TL_WHITELIST)
    if (freeAfterLegIcon >= 8000) return 3;
    if (freeAfterLegIcon >= 4000) return 2;
    return 1;
  }
  function tlFreeAfterLegIcon(now = Date.now()) {
    const free = ordFreeBal();
    if (free == null) return null;
    return free - legIconReserve(now) - ordKeep();
  }
  // v13.3.4: every Orders read we can trust (current + last good)
  function ordMineLists() {
    const out = [];
    if (S.mine && !S.mine.bad && Array.isArray(S.mine.open)) out.push(S.mine);
    if (S.mineGood && S.mineGood !== S.mine && !S.mineGood.bad && Array.isArray(S.mineGood.open)) out.push(S.mineGood);
    return out;
  }
  const ordIsOpenBuy = (o) => !!o && o.side === 'buy' && (o.status === undefined || o.status === 'open') && !(o.qty != null && (Number(o.qty) || 0) <= (Number(o.filled) || 0));
  function tlProbeBand(sp) {
    const t = tlMem().tiers[sp.id];
    return t && t.price > 0 ? t.price : 0;
  }
  // v13.3.4: strict max 1 open order per spec. True when sp already has an open order in S.mine / S.mineGood, a tracked probe still open,
  // a fresh pending probe, or an open qty-1 order of the same rarity+combo at this tier's probe price whose set the read did not include.
  function tlSpecBusy(sp, now = Date.now()) {
    if (!sp) return false;
    const lists = ordMineLists();
    for (const m of lists) if (ordOpenN(sp, m) > 0) return true;
    const v = tlMem();
    const openIds = new Set(), closedIds = new Set();
    for (const m of lists) {
      for (const o of m.open) if (o && o.id != null && ordIsOpenBuy(o)) openIds.add(String(o.id));
      for (const o of (Array.isArray(m.closed) ? m.closed : [])) if (o && o.id != null) closedIds.add(String(o.id));
    }
    for (const [id, pr] of Object.entries(v.probes || {})) {
      if (!pr || pr.done || pr.spId !== sp.id) continue;
      if (openIds.has(String(id))) return true;
      if (!closedIds.has(String(id)) && now - (pr.placedAt || 0) <= 20 * 60e3) return true;   // placed recently, not seen closed yet
    }
    if ((v.pending || []).some((p) => p && p.spId === sp.id && now - p.placedAt <= 30 * 60e3)) return true;
    const band = tlProbeBand(sp);
    if (band > 0 && ordSpecSet(sp) !== 'any') {
      for (const m of lists) for (const o of m.open) {
        if (!ordIsOpenBuy(o) || Number(o.qty) !== 1) continue;
        const s = ordSpecOf(o); if (!s || s.skipOwned === false) continue;
        if (String(s.rarity || '').toLowerCase() !== sp.rarity || ordNormCombo(s.combo) !== ordNormCombo(sp.combo)) continue;
        const hasSet = ['set', 'setId', 'difficulties', 'sets', 'pack', 'packId', 'pool', 'setName'].some((k) => s[k] != null && s[k] !== '');
        if (!hasSet && Math.abs(Number(o.price) - band) <= Math.max(1, band * 0.02)) return true;
      }
    }
    return false;
  }
  // names of the actually open buy orders (spec ids, xN for repeats), from the current Orders read (last good read if it failed)
  function ordOpenSpecNames() {
    let m = S.mine && !S.mine.bad && Array.isArray(S.mine.open) ? S.mine : (S.mineGood && !S.mineGood.bad && Array.isArray(S.mineGood.open) ? S.mineGood : null);
    if (!m) return null;
    const cnt = new Map();
    for (const o of m.open) {
      if (!ordIsOpenBuy(o)) continue;
      const s = ordSpecOf(o);
      let name;
      if (s) { const sp = ORD_SPECS.find((y) => ordSpecMatch(s, y)); name = sp ? sp.id : (String(s.rarity || '?') + '-' + (ordNormCombo(s.combo) || 'std') + (ordOrderSet(s) !== 'any' ? '-' + ordOrderSet(s) : '')); }
      else if (typeof o.item === 'string') name = 'card:' + (o.item.split('|')[1] || '?');
      else name = 'order';
      cnt.set(name, (cnt.get(name) || 0) + 1);
    }
    return [...cnt.entries()].map(([n, c]) => c > 1 ? n + ' ×' + c : n);
  }
  function ordSpecOpenAnywhere(sp) {
    for (const m of ordMineLists()) if (ordOpenN(sp, m) > 0) return true;
    return false;
  }

  function tlOpenProbes(now = Date.now()) {
    const v = tlMem();
    const out = [];
    const seenIds = new Set();
    let m = S.mine && !S.mine.bad && Array.isArray(S.mine.open) ? S.mine : null;
    if (!m) m = S.mineGood && !S.mineGood.bad && Array.isArray(S.mineGood.open) ? S.mineGood : null;
    if (m) {
      for (const o of m.open) {
        if (!o || o.side !== 'buy' || o.id == null) continue;
        if (!(o.status === undefined || o.status === 'open')) continue;
        const q = Number(o.qty), f = Number(o.filled) || 0;
        if (Number.isFinite(q) && !(q > f)) continue;
        const id = String(o.id);
        const pr = v.probes[id];
        if (pr && !pr.done) { seenIds.add(id); out.push({ id, spId: pr.spId, price: Number(o.price) || pr.price, placedAt: pr.placedAt }); }
      }
    }
    const openSp = new Set(out.map((x) => x.spId));
    for (const p of v.pending) {
      if (!p || now - p.placedAt > 15 * 60e3) continue;
      if (!openSp.has(p.spId)) { openSp.add(p.spId); out.push({ id: null, spId: p.spId, price: p.price, placedAt: p.placedAt, pending: true }); }
    }
    return out;
  }
  function tlEvalProbe(sp, price, qty, now = Date.now()) {
    const no = (why) => ({ ok: false, why });
    if (!tierLearnOn()) return no('tier learning disabled');
    if (cfg.orders === false) return no('buy orders disabled');
    if (!sp || !RLAB[sp.rarity]) return no('unknown spec');
    if (sp.id === 'leg-icon') return no('leg-icon uses main engine, not tier-learn probe');
    if (sp.rarity === 'mythic') return no('mythic tiers are excluded from tier learning');   // v13.3.3 (David: mythics are not worth probing)
    if (!TL_WHITELIST.includes(sp.id)) return no(sp.id + ' is not a Tier Learning backup tier (only ' + TL_WHITELIST.join(', ') + ')');   // v13.3.4
    if (qty !== 1) return no('tier-learn probe must have qty=1');
    const best = mktBestPts(); if (!(best > 0)) return no('best pack rate unknown');
    if (!S.colKnown) return no('collection unknown');
    if (!S.mine || !(S.mine.at > 0)) return no('your open orders are unknown');
    if (S.mine.bad) return no('could not read your open orders');
    if (!S.ordIdleNoStale && now - S.mine.at > ORD_MINE_MAX_AGE) return no('open orders list is stale');
    const held = ordCommitted(); if (held == null) return no('orbs held in orders unknown');
    if (ordOpenFor(sp)) return no('an order for ' + sp.id + ' is already open');
    if (tlSpecBusy(sp, now)) return no('an order / probe for ' + sp.id + ' is already open or pending (max 1 per tier)');   // v13.3.4
    const v = tlMem();
    if (ordSpecSet(sp) !== 'any' && cfg.setCascade === false) return no('set-filtered cascade disabled');
    if (ordEmStdBlocked(sp)) return no('protecting unowned Easy & Medium Legendary levels');
    if (ordSpecLeft(sp) === 0) return no('no unowned ' + sp.rarity + ' levels left');
    if (ordCool(sp, now)) return no('just cancelled - cooling down');
    const ev = ordEvPts(sp); if (!(ev > 0)) return no('score unknown');
    if (!(price > 0) || !isFinite(price) || price !== Math.floor(price)) return no('price unknown');
    const ceil = tlCeilPrice(sp), qf = ordQuickFloor(sp);
    if (price < qf) return no('price ' + price + ' < quick-sell floor ' + qf);
    if (price > ceil) return no('price ' + price + ' > calibration ceiling ' + ceil + ' (1.20 pts/orb)');
    if (price > mktPerBuyMax()) return no('price ' + price + ' > ' + mktPerBuyMax() + ' per card');
    const d = ordDay();
    if (d.n >= ORD_DAY_N) return no('daily order count reached');
    if (d.orbs + price > ORD_DAY_ORBS) return no('daily order orbs exceeded');
    const rs = ordReserveStrict(), bb = balance();
    if (rs == null || bb == null) return no(ORD_RESERVE_UNKNOWN);
    if (rs + price > bb) return no('would violate strict open buy-order reserve');
    const freeAfter = tlFreeAfterLegIcon(now);
    if (freeAfter == null) return no('balance unknown');
    const maxP = tlMaxOpenProbes(freeAfter);
    const openP = tlOpenProbes(now);
    if (openP.length >= maxP) return no('tier-learn probe cap reached (' + openP.length + '/' + maxP + ' open)');
    const maxProbePrice = freeAfter >= 6000 ? Math.min(mktPerBuyMax(), freeAfter) : Math.min(TL_DEFAULT_PRICE_CAP, freeAfter);
    if (price > maxProbePrice) return no('probe price ' + price + ' exceeds surplus cap ' + Math.floor(maxProbePrice) + ' (keeping leg-icon + reserve first)');
    if (agreeGate()) return no('Rules gate');
    const ppo = ev / price;
    return { ok: true, why: 'ok (tier-learn probe)', score: ev, price, qty: 1, ppo, need: TL_FLOOR_PPO, best, held, probe: true };
  }
  function tlPickProbe(now = Date.now()) {
    if (!tierLearnOn() || cfg.orders === false) return null;
    const freeAfter = tlFreeAfterLegIcon(now);
    if (!(freeAfter > 0)) return null;
    const maxP = tlMaxOpenProbes(freeAfter);
    if (tlOpenProbes(now).length >= maxP) return null;
    const cands = [];
    for (const sp of ORD_SPECS) {
      if (sp.id === 'leg-icon') continue;
      if (sp.rarity === 'mythic') continue;   // v13.3.3: Mythic tiers are never Tier Learning probe candidates
      if (!TL_WHITELIST.includes(sp.id)) continue;   // v13.6.0: active working backup tiers only (em-leg-golden & epic-icon retired)
      const t = tlTier(sp.id);
      if (t.status === 'consistent') continue;
      if (t.status === 'floor-miss') {
        if (now < (t.deadUntil || 0)) continue;
        t.status = 'probing'; t.floorMisses = 0; t.deadUntil = 0; tlSave();
      }
      const price = tlProbePrice(sp, now);
      if (!(price > 0)) continue;
      const ev = tlEvalProbe(sp, price, 1, now);
      if (!ev.ok) continue;
      cands.push({ sp, price, qty: 1, probe: true, v: ev, fillsN: t.fills.length, lastAt: t.lastAttemptAt || 0 });
    }
    if (!cands.length) return null;
    // v13.3.4: highest value first (pts/orb, then EV); round-robin (fewer fills, older attempt) only among near-equal top tiers
    const topPpo = Math.max(...cands.map((c) => c.v.ppo || 0)), topScore = Math.max(...cands.filter((c) => (topPpo - (c.v.ppo || 0)) <= 0.03).map((c) => c.v.score || 0));
    const tierOf = (c) => ((topPpo - (c.v.ppo || 0)) <= 0.03 && (c.v.score || 0) >= 0.85 * topScore) ? 0 : 1;
    cands.sort((a, b) => (tierOf(a) - tierOf(b)) || (tierOf(a) === 0 ? ((a.fillsN - b.fillsN) || (a.lastAt - b.lastAt)) : 0) || ((b.v.ppo || 0) - (a.v.ppo || 0)) || ((b.v.score || 0) - (a.v.score || 0)) || (a.fillsN - b.fillsN) || (a.lastAt - b.lastAt));
    const best = cands[0];
    return { sp: best.sp, price: best.price, qty: 1, probe: true, v: best.v };
  }
  function tlOnProbePlaced(sp, price, resJson, now = Date.now()) {
    const v = tlMem();
    const t = tlTier(sp.id);
    t.price = price;
    t.lastAttemptAt = now;
    t.attempts = (t.attempts || 0) + 1;
    const filledNow = resJson && Number(resJson.filled) > 0 ? Number(resJson.filled) : 0;
    if (filledNow >= 1) {
      tlRecordFill(sp, price, 0, now);
      return;
    }
    const staleMs = Math.round(rnd(TL_PROBE_STALE_MIN_MS, TL_PROBE_STALE_MAX_MS));
    const oid = resJson && (resJson.id ?? resJson.orderId ?? (resJson.order && resJson.order.id));
    if (oid != null) {
      v.probes[String(oid)] = { spId: sp.id, price, placedAt: now, staleMs };
    } else {
      v.pending.push({ spId: sp.id, price, placedAt: now, staleMs });
    }
    tlSave();
  }
  function tlRecordFill(sp, price, latMs, now = Date.now()) {
    try { nlNoteProbeFill(sp, price, latMs, now); } catch (_) {}
    if (nlIsolate(now)) return;   // v14.0.4: later-night fills are logged for night learning only; shared Tier Learning price/median untouched
    const t = tlTier(sp.id);
    const ev = ordEvPts(sp);
    const ppo = ev > 0 && price > 0 ? ev / price : 0;
    t.fills.push({ ts: now, price, ppo, latMs: Math.max(0, Math.round(latMs)) });
    if (t.fills.length > 20) t.fills = t.fills.slice(-20);
    t.floorMisses = 0;
    t.deadUntil = 0;
    const qf = ordQuickFloor(sp), ceil = tlCeilPrice(sp);
    if (latMs <= TL_FAST_MS) {
      const raw = Math.floor(price * TL_STEP_DN);
      const step = raw >= 2000 ? 25 : raw >= 500 ? 5 : 1;
      let dn = Math.max(qf, Math.floor(raw / step) * step);
      if (dn >= price && price > qf) dn = Math.max(qf, price - 1);
      t.price = Math.min(ceil, dn);
    } else {
      t.price = Math.min(ceil, Math.max(qf, price));
    }
    const medLat = tlMedian(t.fills.map((x) => x.latMs));
    const medPpo = tlMedian(t.fills.map((x) => x.ppo));
    if (t.fills.length >= TL_GRAD_MIN_FILLS && medLat <= TL_GRAD_MAX_MED_MS && medPpo >= TL_GRAD_MIN_MED_PPO) {
      t.status = 'consistent';
      const seen = ordSeen(); seen.line = seen.line || {};
      seen.line[sp.id] = Math.max(qf, Math.round(t.price));
      ordSeenSave();
      ordNote('tier-learn graduated ' + sp.id + ' -> consistent @ ' + t.price + 'o (' + medPpo.toFixed(2) + '/O, ' + t.fills.length + ' fills, med ' + Math.round(medLat / 60e3) + 'm)');
    } else {
      t.status = 'probing';
    }
    tlSave();
  }
  function tlOnProbeCancelled(sp, orderId, price, now = Date.now()) {
    const v = tlMem();
    if (orderId != null && v.probes[String(orderId)]) {
      v.probes[String(orderId)].done = true;
      delete v.probes[String(orderId)];
    }
    const t = tlTier(sp.id);
    if (nlIsolate(now)) { tlSave(); return; }   // v14.0.4: later-night stale cancels don't step the shared price up
    const ceil = tlCeilPrice(sp), qf = ordQuickFloor(sp);
    if (price >= ceil) {
      t.floorMisses = (t.floorMisses || 0) + 1;
      t.price = ceil;
      if (t.floorMisses >= TL_FLOOR_MISS_MAX) {
        t.status = 'floor-miss';
        t.deadUntil = now + TL_DEAD_COOLDOWN_MS;
        ordNote('tier-learn ' + sp.id + ' marked floor-miss @ ' + ceil + 'o (1.20/O floor) — 24h cooldown');
      }
    } else {
      const next = Math.min(ceil, Math.max(qf, price + 1, tlRoundPrice(price * TL_STEP_UP)));
      t.price = next;
      t.floorMisses = 0;
    }
    tlSave();
  }
  function tlSyncMine(j, now = Date.now()) {
    if (!j || j.bad) return;
    const v = tlMem();
    const openArr = Array.isArray(j.open) ? j.open : [];
    const closedArr = Array.isArray(j.closed) ? j.closed : [];
    const all = [...openArr, ...closedArr];
    // 1) Promote pending probes to tracked probe IDs
    if (v.pending.length) {
      const keep = [];
      for (const p of v.pending) {
        if (!p || now - p.placedAt > 30 * 60e3) continue;
        const sp = ORD_SPECS.find((x) => x.id === p.spId);
        const match = sp && all.find((o) => o && o.side === 'buy' && o.id != null && !v.probes[String(o.id)] && Number(o.qty) === 1 && Number(o.price) === p.price && ordSpecMatch(ordSpecOf(o), sp));
        if (match) {
          v.probes[String(match.id)] = { spId: p.spId, price: p.price, placedAt: p.placedAt, staleMs: p.staleMs };
        } else {
          keep.push(p);
        }
      }
      v.pending = keep;
    }
    // v14.0.3: adopt untracked probe orders (see tlAdoptProbe)
    for (const o of openArr) { try { tlAdoptProbe(o, now); } catch (_) {} }
    // 2) Record fills on tracked probes
    let changed = false;
    const byId = new Map();
    for (const o of all) { if (o && o.side === 'buy' && o.id != null) byId.set(String(o.id), o); }
    for (const [id, pr] of Object.entries(v.probes)) {
      if (!pr || pr.done) { delete v.probes[id]; changed = true; continue; }
      const o = byId.get(id);
      if (o && (Number(o.filled) || 0) > 0) {
        const sp = ORD_SPECS.find((x) => x.id === pr.spId);
        if (sp) {
          const latMs = Math.max(0, now - (pr.placedAt || now));
          tlRecordFill(sp, Number(o.price) || pr.price, latMs, now);
        }
        pr.done = true;
        delete v.probes[id];
        changed = true;
      } else if (!o && now - (pr.placedAt || 0) > 24 * 3600e3) {
        delete v.probes[id];
        changed = true;
      }
    }
    if (changed) tlSave();
  }
  function tlDiagLines(now = Date.now()) {
    try {
      const v = tlMem();
      const entries = Object.entries(v.tiers).filter(([id, t]) => TL_WHITELIST.includes(id) && t && (t.attempts > 0 || (t.fills && t.fills.length > 0) || t.price > 0));   // v14.0.0: hide retired & hi-leg-std noise; keep active learned tiers
      let nCons = 0, nProb = 0, nDead = 0;
      for (const [, t] of entries) {
        if (t.status === 'consistent') nCons++;
        else if (t.status === 'floor-miss' && now < (t.deadUntil || 0)) nDead++;
        else nProb++;
      }
      const openP = tlOpenProbes(now).length;
      const freeAfter = tlFreeAfterLegIcon(now);
      const maxP = freeAfter != null ? tlMaxOpenProbes(freeAfter) : 1;
      const out = [`Tier Learning: ${tierLearnOn() ? 'ON' : 'OFF'} | Probes: ${openP}/${maxP} open | Consistent: ${nCons} | Probing: ${nProb} | Floor-miss: ${nDead}`];
      try {
        const ax = [];
        for (const sp of ORD_SPECS) {
          if (!TL_WHITELIST.includes(sp.id)) continue;   // v14.0.0: active Tier Learning backup tiers only (no hi-leg-std / retired noise)
          const x = tlExchangeAsk(sp, now); if (!(x.ref > 0)) continue;
          const an = tlAnchorPrice(sp, now);
          ax.push(`${sp.id} sold ${x.soldN ? x.soldMed + '/' + x.soldP75 + ' (n' + x.soldN + ')' : '-'} ask ${x.n ? x.low + '/' + x.p25 + '/' + x.med + ' (n' + x.n + ')' : '-'} -> ref ${x.ref} (${x.src}), anchor ${an != null ? an + 'o' : '-'}`);
        }
        out.push('  Exchange ref (24h, sold med/p75; ask low/p25/med): ' + (ax.length ? '' : 'none observed yet'));
        for (const l of ax) out.push('    ' + l);
      } catch (_) {}
      const rank = (s) => s === 'consistent' ? 0 : s === 'probing' ? 1 : 2;
      entries.sort((a, b) => rank(a[1].status) - rank(b[1].status) || a[0].localeCompare(b[0]));
      for (const [id, t] of entries) {
        const sp = ORD_SPECS.find((x) => x.id === id);
        const ev = sp ? ordEvPts(sp) : 0;
        const p = t.price > 0 ? t.price : (sp ? tlProbePrice(sp, now) || 0 : 0);
        const ppo = ev > 0 && p > 0 ? (ev / p).toFixed(2) : '?';
        const nF = (t.fills || []).length;
        const medM = nF ? Math.round(tlMedian(t.fills.map((x) => x.latMs)) / 60e3) : null;
        const cd = t.status === 'floor-miss' && now < (t.deadUntil || 0) ? `, cd ${Math.ceil((t.deadUntil - now) / 3600e3)}h` : '';
        const retTag = TL_WHITELIST.includes(id) ? '' : ' [retired]';
        out.push(`  ${id}${retTag}: ${t.status} @ ${p.toLocaleString()}o (${ppo}/O, ${nF} ${nF === 1 ? 'fill' : 'fills'}${medM != null ? `, med ${medM}m` : ''}${cd})`);
      }
      return out;
    } catch (_) { return []; }
  }
  function ordCommitOf(m) {
    if (!m || m.bad || !Array.isArray(m.open)) return null;
    let t = 0;
    for (const o of m.open) {
      if (!o || o.side !== 'buy') continue;
      if (!(o.status === undefined || o.status === 'open')) continue;
      const q = Number(o.qty), f = Number(o.filled) || 0;
      let p = Number(o.price); if (!(p > 0)) p = Number(o.maxPrice);
      if (!(q >= 0) || !(p > 0)) {
        const left = Number.isFinite(q) && Number.isFinite(f) ? q - f : 1;
        if (left > 0) return null;   // an open order we cannot price: commitment unknown
        continue;
      }
      t += Math.max(0, q - f) * p;
    }
    return t;
  }
  // orbs owed by all open buy orders + orders placed since the last good Orders read + escrow of a live auction bid.
  // Unknown order list: the last good read, else null (= unknown -> spending paths fail safe and spend nothing).
  function ordReserveStrict() {
    let c = ordCommitOf(S.mine);
    if (c == null) c = ordCommitOf(S.mineGood);
    if (c == null) return null;
    c += Number(S.ordPendCost) > 0 ? Number(S.ordPendCost) : 0;
    if (S.aucLive && Number(S.aucLive.amount) > 0) c += Number(S.aucLive.amount);
    return c;
  }
  // v13.2.2: reserve for a verified overflow-regen buy only (relaxed Exchange / Auction Buy-now near the 5,000 cap):
  // the LARGEST single open buy order still owed + orders placed since the last good Orders read + live auction top-bid escrow.
  // Unknown open order list (ordReserveStrict() == null) -> null (fail closed). Every normal spend path keeps ordReserveStrict().
  function ordMaxOpenOf(m) {
    if (!m || m.bad || !Array.isArray(m.open)) return null;
    let mx = 0;
    for (const o of m.open) {
      if (!o || o.side !== 'buy') continue;
      if (!(o.status === undefined || o.status === 'open')) continue;
      const q = Number(o.qty), f = Number(o.filled) || 0;
      let p = Number(o.price); if (!(p > 0)) p = Number(o.maxPrice);
      if (!(q >= 0) || !(p > 0)) {
        const left = Number.isFinite(q) && Number.isFinite(f) ? q - f : 1;
        if (left > 0) return null;
        continue;
      }
      mx = Math.max(mx, Math.max(0, q - f) * p);
    }
    return mx;
  }
  function ordReserveOverflow() {
    if (ordReserveStrict() == null) return null;
    let mx = ordMaxOpenOf(S.mine);
    if (mx == null) mx = ordMaxOpenOf(S.mineGood);
    if (mx == null) return null;
    mx = Math.max(mx, Number(S.ordPendCost) > 0 ? Number(S.ordPendCost) : 0);   // orders placed since the last Orders read (summed; conservative)
    if (S.aucLive && Number(S.aucLive.amount) > 0) mx += Number(S.aucLive.amount);
    return mx;
  }
  // orbs a verified overflow-regen buy may spend: balance - ordReserveOverflow(); null = unknown (spend nothing)
  function ovfSpendBal() { const b = balance(), r = ordReserveOverflow(); if (b == null || r == null) return null; return b - r; }
  function ordSpendFree() { const b = balance(), r = ordReserveStrict(); if (b == null || r == null) return null; return b - r; }
  // v14.3.0: GachaGD does not escrow buy-order orbs. For placing the FIRST leg-icon buy order, keep headroom for the largest
  // single other open order (ordReserveOverflow) instead of subtracting 100% of all open orders — breaks the 4-way deadlock.
  // v14.4.1: first leg-icon slot subtracts ONLY the live auction bid escrow (open buy orders are not escrowed), so a qty-2
  // fishing order (e.g. em-leg-fa 660 x 2 = 1,320) can no longer push leg-icon's requirement to price + 1,320 + keep.
  // v14.6.0: Non-escrow over-commit factor THETA for non-leg-icon buy orders, gated by S.notEnoughOrbsCount
  const ORD_THETA_LS = 'gdao:theta:v1', ORD_THETA_SEED = 1.0, ORD_THETA_MIN = 1.0, ORD_THETA_MAX = 1.5;
  function ordThetaState() {
    if (!S.thetaV) {
      let v = null;
      try { v = JSON.parse(localStorage.getItem(ORD_THETA_LS) || 'null'); } catch (_) {}
      S.thetaV = v && Number.isFinite(v.val) ? v : { val: ORD_THETA_SEED, lastAdj: 0, lastNe: 0 };
      S.thetaV.val = Math.max(ORD_THETA_MIN, Math.min(ORD_THETA_MAX, Number(S.thetaV.val) || ORD_THETA_SEED));
      if (!S.thetaV.unfundedIds || typeof S.thetaV.unfundedIds !== 'object') S.thetaV.unfundedIds = {};
    }
    return S.thetaV;
  }
  const ORD_UNFUNDED_WIN_MS = 24 * 3600e3;
  // distinct unfunded order ids seen in the rolling last 24h (prunes stale ids)
  function ordUnfunded24(now = Date.now()) {
    const st = ordThetaState(), ids = st.unfundedIds || (st.unfundedIds = {});
    let pruned = false;
    for (const k of Object.keys(ids)) if (!(now - Number(ids[k]) < ORD_UNFUNDED_WIN_MS)) { delete ids[k]; pruned = true; }
    if (pruned) ordThetaSave();
    return Object.keys(ids).length;
  }
  function ordNoteUnfunded(open, now = Date.now()) {
    const st = ordThetaState(), ids = st.unfundedIds || (st.unfundedIds = {});
    let added = 0;
    for (const o of (Array.isArray(open) ? open : [])) {
      if (!o || !(/not enough|insufficient/i.test(String(o.status || o.reason || o.note || '')) || o.unfunded === true)) continue;
      const id = o.id != null ? String(o.id) : ('k:' + JSON.stringify([o.spec || o.item || '', o.price, o.createdAt || o.created || '']));
      if (ids[id] != null && now - Number(ids[id]) < ORD_UNFUNDED_WIN_MS) continue;   // already counted in this 24h window
      ids[id] = now; added++;
    }
    const n = ordUnfunded24(now);
    S.notEnoughOrbsCount = n;
    if (added) ordThetaSave();
    return n;
  }
  function ordThetaSave() { try { localStorage.setItem(ORD_THETA_LS, JSON.stringify(ordThetaState())); } catch (_) {} }
  function ordTheta(sp = null, now = Date.now()) {
    if (sp && sp.id === 'leg-icon') return 1.0;
    return ordThetaState().val;
  }
  function ordThetaUpdate(now = Date.now()) {
    try {
      const st = ordThetaState();
      const ne = ordUnfunded24(now);
      S.notEnoughOrbsCount = ne;
      const fills24 = ((ordSeen().fills || []).filter((x) => now - x[0] < 24 * 3600e3).reduce((a, x) => a + (x[2] || 1), 0));
      const rate = fills24 > 0 ? ne / fills24 : (ne > 0 ? 1 : 0);
      const lastNe = Math.min(Number(st.lastNe) || 0, ne);   // ids that aged out of the 24h window lower the baseline
      if (ne > lastNe && rate > 0.08 && st.val > ORD_THETA_MIN) {
        st.val = Math.max(ORD_THETA_MIN, Math.round((st.val - 0.15) * 100) / 100);
        st.lastAdj = now; st.lastNe = ne; ordThetaSave();
        log('buy orders: THETA stepped down to ' + st.val.toFixed(2) + ' (unfunded ' + ne + '/' + fills24 + ')');
      } else if (fills24 >= 10 && rate < 0.03 && now - (st.lastAdj || 0) >= 24 * 3600e3 && st.val < ORD_THETA_MAX) {
        st.val = Math.min(ORD_THETA_MAX, Math.round((st.val + 0.05) * 100) / 100);
        st.lastAdj = now; st.lastNe = ne; ordThetaSave();
      }
      return st.val;
    } catch (_) { return ORD_THETA_SEED; }
  }
  function ordOrderFreeBal(sp, now = Date.now()) {
    const b = balance(); if (b == null) return null;
    const aucH = S.aucLive && Number(S.aucLive.amount) > 0 ? Number(S.aucLive.amount) : 0;
    if (sp && sp.id === 'leg-icon' && !ordLegIconOpen()) return b - aucH;
    if (sp && sp.id !== 'leg-icon') {
      const mx = ordReserveOverflow();
      if (mx == null) return null;
      const liRes = legIconReserve(now);
      return b - Math.max(liRes, mx);   // v14.6.0: non-escrow sizing against max(missing leg-icon, largest open)
    }
    return ordFreeBal();
  }
  function ordPendAdd(cost, unit) { if (cost > 0) { S.ordPendCost = (Number(S.ordPendCost) || 0) + cost; (S.ordPendList || (S.ordPendList = [])).push({ t: Date.now(), cost, left: cost, price: unit > 0 ? unit : cost, filledSeen: 0 }); S.ordersDirty = true; } }   // v14.3.2: track each pending placement
  function fishPendAdd(cost, isLi) { if (isLi) S.liPend = true; else (S.fishPend || (S.fishPend = [])).push(cost > 0 ? cost : 0); }   // v13.2.3

  // ───── v13.2.3: Legendary Icon first dibs + fishing-order caps ─────
  // David (Dec 18): slow 1.5-1.7 pts/orb "fishing" orders (E&M Mythic Holo 2,300 + Leg Gold 427 x 2 + Leg Holo 535 = 3,689) filled every order slot's
  // budget, so no fast-filling Legendary Icon order could be placed. Only matters while "Legendary Icon only" is OFF (ON already limits new orders to leg-icon).
  // Fishing order = any open buy order that is not Legendary Icon (generic non-leg-icon spec, targeted non-leg-icon card, or an unreadable order).
  // Caps gate NEW fishing placements only; open orders are never cancelled because of them.
  const FISH_MAX_OPEN = 4;                 // v14.4.3 (David): max open fishing orders (generic + targeted combined) 2 -> 4 so em-leg-fa, em-leg-holo and em-leg-std can all stay open alongside leg-icon
  const FISH_ORB_CAP = 2500, FISH_ORB_FRAC = 0.45;   // fishing orbs <= min(2,500, 45% of the orb cap)
  function fishOrbCap(now = Date.now()) { const w = Math.max(Number(balance()) || 0, orbCap()); return Math.max(FISH_ORB_CAP, Math.floor(w * ordTheta(null, now))); }
  function ordOpenIsLegIcon(o) {
    try {
      const s = ordSpecOf(o);
      if (s) { const li = ORD_SPECS.find((q) => q.id === 'leg-icon'); return !!li && s.rarity === 'legendary' && (s.combo || '') === 'icon'; }
      return tboOrderIsLegIcon(o);
    } catch (_) { return false; }
  }
  // { n, orbs, liOpen } over open buy orders + placements since the last good Orders read; null when the order list is unknown
  function fishStats() {
    let m = S.mine && !S.mine.bad && Array.isArray(S.mine.open) ? S.mine : null;
    if (!m) m = S.mineGood && !S.mineGood.bad && Array.isArray(S.mineGood.open) ? S.mineGood : null;
    if (!m) return null;
    let coreN = 0, sweeperN = 0, orbs = 0, liOpen = !!S.liPend;
    for (const o of m.open) {
      if (!o || o.side !== 'buy') continue;
      if (!(o.status === undefined || o.status === 'open')) continue;
      const q = Number(o.qty), f = Number(o.filled) || 0;
      if (Number.isFinite(q) && !(q > f)) continue;
      if (ordSpecOf(o) && ordOpenIsLegIcon(o)) { liOpen = true; continue; }   // v14.5.0 (C3): spec-only so single-print Sweeper leg-icon orders do not zero legIconReserve()
      let p = Number(o.price); if (!(p > 0)) p = Number(o.maxPrice);
      if (tboIsSweeperOrder(o)) sweeperN++;
      else coreN++;
      const left = Number.isFinite(q) ? Math.max(0, q - f) : 1;
      orbs += p > 0 ? left * p : 0;
    }
    let pendN = 0;
    for (const c of (Array.isArray(S.fishPend) ? S.fishPend : [])) { pendN++; orbs += Number(c) || 0; }
    const n = coreN + pendN;   // v14.4.4: Sweeper pilot orders never count against FISH_MAX_OPEN (own tboMaxOpen cap) so core tiers keep all 4 slots; was coreN + min(1, sweeperN) + pendN
    return { n, coreN, sweeperN, orbs, liOpen };
  }
  // leg-icon price to hold back for a leg-icon order that could be placed but is not open; 0 = no reservation
  const LEG_ICON_WAIT_MAX_MS = 30 * 60e3;   // v14.1.0: only reserve for leg-icon if affordable now or <= 30 min regen away
  function legIconReserve(now = Date.now()) {
    try {
      if (cfg.orders === false) return 0;
      const li = ORD_SPECS.find((q) => q.id === 'leg-icon'); if (!li) return 0;
      const st = fishStats(); if (!st || st.liOpen) return 0;
      if (ordLegIconLeft() === 0) return 0;
      if (ordCool(li, now)) return 0;
      if (ordFillsStalled(li, now)) return 0;   // stalled by fill history: fishing orders may use the orbs (within their caps)
      const fp = ordFillPrice(li, now), g = ordGatePrice(li);
      if (!(fp > 0) || g == null || fp > g) return 0;   // over the points gate: not placeable
      const free = ordOrderFreeBal(li);   // v14.3.0: non-escrow headroom for first leg-icon slot
      if (free != null) {
        const need = fp + ordKeep();
        if (free < need) {
          const rate = refillPerHour() > 0 ? refillPerHour() : 1200;
          const waitMs = ((need - free) / rate) * 3600e3;
          if (waitMs > LEG_ICON_WAIT_MAX_MS) return 0;   // v14.1.0: > 30 min away -> do not freeze other spenders
        }
      }
      return fp;
    } catch (_) { return 0; }
  }
  // '' = a new fishing order costing `cost` may be placed; otherwise the reason it is held back
  function fishBlockWhy(cost, now = Date.now()) {
    const st = fishStats();
    if (!st) return ORD_RESERVE_UNKNOWN;
    if (st.n >= FISH_MAX_OPEN) return 'fishing-order cap: ' + st.n + ' non-Legendary-Icon buy orders already open (max ' + FISH_MAX_OPEN + ') - room kept for Legendary Icon';
    const capO = fishOrbCap();
    if (st.orbs + cost > capO) return 'fishing-order Orb cap: ' + Math.round(st.orbs).toLocaleString() + ' + ' + Math.round(cost).toLocaleString() + ' > ' + capO.toLocaleString();
    const res = legIconReserve(now);
    if (res > 0) {
      const free = ordOrderFreeBal({ id: 'fishing' }, now); if (free == null) return ORD_RESERVE_UNKNOWN;   // v14.6.4: non-escrow headroom
      if (free - cost < ordKeep()) return 'holding ' + res.toLocaleString() + ' orbs for the next Legendary Icon order first';
    }
    return '';
  }
  const tboCandIsLegIcon = (c) => !!c && c.rarity === 'legendary' && c.combo === 'icon';
  const ORD_RESERVE_UNKNOWN = 'open buy orders not read yet - not spending until their Orb commitment is known';

  // orbs held by open buy orders; null when the order list is unknown or has a shape we can't read
  function ordCommitted() {
    const m = S.mine; if (!m || m.bad || !Array.isArray(m.open)) return null;
    let t = 0;
    for (const o of m.open) {
      if (!o || o.side !== 'buy') continue;
      const q = Number(o.qty), f = Number(o.filled) || 0, p = Number(o.price);
      if (!(q >= 0) || !(p > 0)) return null;
      t += Math.max(0, q - f) * p;
    }
    return t;
  }
  // v12.5.5 (David, Dec 17 12:28 PM: near the cap, fall back to cheaper buy orders with more supply, "while leaving enough to
  // fill the cost of the icon legendary"). David confirmed open buy orders do NOT take orbs from the displayed wallet until they fill,
  // so the orbs an open order will need are still shown in balance(): free orbs = balance - ordCommitted().
  function ordFreeBal() { const b = balance(), h = ordCommitted(); if (b == null || h == null) return null; const r = ordReserveStrict(); return b - Math.max(h, r == null ? h : r); }   // v13.2.1: also counts orders placed since the last read + live bid escrow
  const ORD_FB_LINE = 4200;   // displayed (regen) balance at/above this = near the cap (~40 min of 1,200/h regen before 5,000), before the cap guard line
  function ordNearCapFallback() {
    const b = regenBal(balance()); if (b == null) return false;
    if (b >= Math.min(ORD_FB_LINE, orbCap() - 800)) return true;
    const rate = refillPerHour();
    return rate > 0 && b < orbCap() && (orbCap() - b) / rate <= 40 / 60;
  }
  function ordLegIconOpen() { try { const sp = ORD_SPECS.find((q) => q.id === 'leg-icon'); const m = S.mine && !S.mine.bad ? S.mine : aucMineRef(); return !!sp && !!m && ordOpenN(sp, m) > 0; } catch (_) { return false; } }
  // v13.0.0: Self-adapting buy-order intelligence.
  // Scores ALL buy-order specs dynamically by live pts/orb (accounting for actual unowned levels & fill velocity).
  // Keeps the #1 spec (normally leg-icon) prioritized, and when it stalls (>= 60 min unfilled or slow fill history),
  // automatically picks the highest-pts/orb secondary spec meeting BUY_FLOOR_PPO (0.70) for 1 order (qty 1) using surplus orbs.
  const ORD_LI_STALL_MS = 60 * 60e3;
  function ordSpecLeft(sp) {
    try {
      if (!sp) return null;
      if (ordSpecSet(sp) !== 'any') return ordSetSpecLeft(sp);
      if (sp.rarity === 'legendary') return ordLegIconLeft();
      if (!S.colKnown || !Array.isArray(S.ownedCards) || !S.contents) return null;
      const keys = new Set();
      for (const c of Object.values(S.contents)) for (const row of ((c && c.tabs && c.tabs[sp.rarity]) || [])) keys.add(String(row[0]));
      if (!keys.size) return null;
      const owned = ownedKeysAll().all;   // v13.0.1
      let n = 0; for (const k of keys) if (!owned.has(k)) n++;
      return n;
    } catch (_) { return null; }
  }
  function ordSpecOpenAge(sp, now = Date.now()) {
    try {
      const m = S.mine && !S.mine.bad && Array.isArray(S.mine.open) ? S.mine : null;
      if (!sp || !m) return null;
      const ids = ordSeen().ids || {}; let best = null;
      for (const o of m.open) {
        if (!o || o.side !== 'buy' || !(o.status === undefined || o.status === 'open') || !((Number(o.qty) || 0) > (Number(o.filled) || 0))) continue;
        const s = ordSpecOf(o); if (!ordSpecMatch(s, sp)) continue;
        const x = o.id != null ? ids[String(o.id)] : null, t0 = Date.parse(o.createdAt || o.created || o.at || '') || 0;
        const since = Math.max(t0, x && x.last > 0 ? x.last : 0, x && x.t > 0 ? x.t : 0);
        if (!(since > 0)) continue;
        const age = now - since; if (best == null || age > best) best = age;
      }
      return best;
    } catch (_) { return null; }
  }
  function ordSpecStalled(sp, now = Date.now()) {
    try {
      if (!sp) return false;
      const m = S.mine && !S.mine.bad ? S.mine : aucMineRef();
      if (!m || !(ordOpenN(sp, m) > 0)) return false;
      const age = ordSpecOpenAge(sp, now); if (age != null && age >= ORD_LI_STALL_MS) return true;
      return ordFillsStalled(sp, now);
    } catch (_) { return false; }
  }
  function ordLegIconOpenAge(now = Date.now()) { return ordSpecOpenAge(ORD_SPECS.find((q) => q.id === 'leg-icon'), now); }
  function ordLegIconStalled(now = Date.now()) { return ordSpecStalled(ORD_SPECS.find((q) => q.id === 'leg-icon'), now); }
  const ORD_RETIRED_IDS = ['em-leg-golden', 'epic-icon', 'em-myth-holo', 'em-myth-fa'];   // v14.0.8: + em-myth-holo, em-myth-fa   // v14.0.2: retired dead ends never rank as Primary / Secondary
  function ordRankSpecs(now = Date.now()) {
    const out = [];
    const best = mktBestPts();
    for (const sp of ORD_SPECS) {
      if (ORD_RETIRED_IDS.includes(sp.id)) continue;   // v14.0.2
      if (ordSpecSet(sp) !== 'any' && cfg.setCascade === false) continue;
      if (ordEmStdBlocked(sp)) continue;
      const left = ordSpecLeft(sp); if (left === 0) continue;
      const fp = ordFillPrice(sp, now), sc = ordScore(sp), g = best > 0 ? ordGatePrice(sp) : MKT_PER_BUY_MAX;
      if (!(fp > 0) || !(sc > 0) || fp > MKT_PER_BUY_MAX || (g != null && fp > g)) continue;
      const ppo = sc / fp;
      const st = ordFillStats(sp, now);
      const vel = st.n24 >= 2 && (st.medLat == null || st.medLat <= 60 * 60e3) ? 1.05 : st.n24 >= 1 ? 1.02 : 1.0;
      out.push({ sp, fp, ppo, eff: ppo * vel, vel, left, n24: st.n24 });
    }
    return out.sort((a, b) => b.eff - a.eff || b.ppo - a.ppo);
  }
  function ordPrimarySpec(now = Date.now()) {
    const r = ordRankSpecs(now);
    return (r[0] && r[0].sp) || ORD_SPECS.find((q) => q.id === 'leg-icon');
  }
  function ordSecondarySpec(now = Date.now()) {
    const prim = ordPrimarySpec(now);
    const r = ordRankSpecs(now).filter((x) => (!prim || x.sp.id !== prim.id) && x.ppo >= BUY_FLOOR_PPO && !ordCool(x.sp, now));
    return (r[0] && r[0].sp) || null;
  }
  // a secondary spec is held back while the primary spec is open, unowned levels remain, and the wallet is not near the cap —
  // EXCEPT the dynamically ranked best secondary spec (>= 0.70 pts/orb) when the primary spec is stalled.
  function ordFallbackBlocked(sp, now = Date.now()) {
    try {
      if (!sp) return false;
      // v13.0.2: orbs are only held back for leg-icon (the ~1.5 pts/orb spec), exactly as in v12.6.x. v13.0.0/13.0.1 used the dynamic #1 spec
      // here, so when leg-icon was over the points gate and leg-std became #1, an open leg-std held back epic-icon / myth-std / leg-fa and
      // regen overflowed the 5,000 cap (sim B3: -5%).
      const li = ORD_SPECS.find((q) => q.id === 'leg-icon');
      if (!li || sp.id === li.id) return false;
      if (!ordLegIconOpen()) return false;
      const left = ordLegIconLeft(); if (left === 0) return false;
      { const free = ordOrderFreeBal(sp, now), fp = ordFillPrice(sp, now), sc = ordScore(sp);   // v14.6.4: non-escrow headroom so em-leg-fa & em-leg-holo run in parallel with leg-icon
        if (free != null && fp > 0 && sc > 0 && (sc / fp) >= dynNormalFloor(now) && free - ordKeep() >= fp) return false; }
      if (ordLegIconStalled(now)) {
        const sec = ordSecondarySpec(now);
        if (sec && sp.id === sec.id) return false;
      }
      return !ordNearCapFallback();
    } catch (_) { return false; }
  }
  function ordFallbackStatus(now = Date.now()) {
    try {
      const b = balance(), h = ordCommitted();
      if (b == null || h == null) return '';
      if (!ordLegIconOpen()) return '';
      const free = b - h, surplus = free - ordKeep();
      const base = 'wallet ' + Math.round(b).toLocaleString() + ' · reserved for open orders ' + Math.round(h).toLocaleString() + ' · free ' + Math.round(free).toLocaleString() + ' · surplus after reserve ' + Math.round(surplus).toLocaleString();
      if (!ordNearCapFallback()) return 'Near-cap fallback waiting (starts at ' + ORD_FB_LINE.toLocaleString() + '): ' + base + ' · cheaper orders held back for the next leg-icon order';
      const ok = ordPlan().filter((x) => x.ok && x.sp.id !== 'leg-icon');
      return 'Near-cap fallback active: ' + base + (ok.length ? ' · ready: ' + ok.map((x) => x.sp.id + ' ×' + x.qty).join(', ') : ' · no cheaper order fits the surplus right now');
    } catch (_) { return ''; }
  }
  // v12.5.4 (David, Dec 17: two identical open leg-icon orders "will cause a backlog"; 12:22 PM correction: no near-cap exception):
  // at most ONE open order per spec. The leg-icon spec keeps its 'multi' flag only for qty-1 fill timing.
  // v13.5.1 (David, Dec 18: "hardly placing buy orders with 20k orbs"): on big wallets leg-icon may hold up to 3 open orders.
  // Scale base = free orbs + orbs still owed by open leg-icon orders, so placing a leg-icon order does not shrink its own cap.
  const ORD_LI_CAP2_BASE = 7000, ORD_LI_CAP3_BASE = 12000;
  function ordLiOpenList(m) {
    const li = ORD_SPECS.find((q) => q.id === 'leg-icon');
    return (li && m && Array.isArray(m.open) ? m.open : []).filter((o) => o && o.side === 'buy' && (o.status === undefined || o.status === 'open') && ordSpecMatch(ordSpecOf(o), li) && (Number(o.qty) || 0) > (Number(o.filled) || 0));
  }
  function ordLiScaleBase() {
    try {
      const free = ordFreeBal(); if (free == null) return null;
      let held = 0;
      for (const o of ordLiOpenList(S.mine && !S.mine.bad ? S.mine : S.mineGood)) { const p = Number(o.price); if (p > 0) held += ((Number(o.qty) || 0) - (Number(o.filled) || 0)) * p; }
      return free + held;
    } catch (_) { return null; }
  }
  function ordMultiCap(sp) {
    if (!sp || sp.id !== 'leg-icon' || !sp.multi) return 1;
    const base = ordLiScaleBase(); if (base == null) return 1;
    let cap = base >= ORD_LI_CAP3_BASE ? 3 : base >= ORD_LI_CAP2_BASE ? 2 : 1;
    if (cap > 1) {   // never more open leg-icon orders than unowned leg-icon levels
      const left = ordLegIconLeft();
      if (left != null) cap = Math.max(1, Math.min(cap, left));
    }
    return cap;
  }
  // v13.5.1: leg-icon qty per order stays at qmax 2 (3 orders x 2 = up to 6 cards) so backup probes keep surplus; never more copies than unowned levels minus copies already on order
  function ordLiQmax(sp) {
    let q = sp.qmax;
    try {
      const base = ordLiScaleBase();
      const left = ordLegIconLeft();
      if (left != null) {
        const pend = ordLiOpenList(S.mine && !S.mine.bad ? S.mine : S.mineGood).reduce((a, o) => a + Math.max(0, (Number(o.qty) || 0) - (Number(o.filled) || 0)), 0);
        q = Math.min(q, Math.max(0, left - pend));
      }
    } catch (_) {}
    return q;
  }
  // v13.5.1: an EXTRA leg-icon order (one is already open) on a big wallet leaves room for the Tier Learning backup probes still to come:
  // largest qty <= q whose cost keeps free-after-leg-icon >= 8,000 (probe cap 3, room for the backup probes).
  // If no backup probe is waiting, or not even qty 1 keeps that room, the normal qty is used.
  const ORD_LI_PROBE_ROOM = 8000;
  function ordLiExtraQty(sp, price, q, bal, now = Date.now()) {
    try {
      if (!(q >= 1) || !(price > 0) || !tierLearnOn()) return q;
      let need = 0, waiting = 0;
      for (const b of ORD_SPECS) {
        if (!TL_WHITELIST.includes(b.id) || tlSpecBusy(b, now) || ordCool(b, now) || ordSpecLeft(b) === 0) continue;
        const t = tlTier(b.id); if (t.status === 'consistent') continue;
        if (t.status === 'floor-miss' && now < (t.deadUntil || 0)) continue;
        const pp = tlProbePrice(b, now); if (!(pp > 0)) continue;
        waiting++; need += pp;
      }
      if (!waiting) return q;
      const room = ORD_LI_PROBE_ROOM + ordKeep();   // free-after-leg-icon after this order stays >= 8,000 -> probe cap 3
      for (let k = q; k >= 1; k--) if (bal - k * price >= room) return k;
      return q;
    } catch (_) { return q; }
  }
  // v13.5.1: leg-icon can still take another order (a free slot under its scaled cap)
  function ordLiWantsMore(now = Date.now()) {
    try {
      if (cfg.orders === false) return false;
      const li = ORD_SPECS.find((q) => q.id === 'leg-icon'); if (!li) return false;
      const m = S.mine && !S.mine.bad && Array.isArray(S.mine.open) ? S.mine : null; if (!m) return false;
      if (!(ordOpenN(li, m) > 0) || ordOpenIn(li, m)) return false;
      if (ordLegIconLeft() === 0 || ordCool(li, now)) return false;
      const fp = ordFillPrice(li, now), g = ordGatePrice(li);
      return fp > 0 && g != null && fp <= g;
    } catch (_) { return false; }
  }
  // v12.5: open orders of a spec in a given Orders read; a "multi" spec (leg-icon) counts as open only when that many orders with qty left are open
  function ordOpenN(sp, m) { return (m && Array.isArray(m.open) ? m.open : []).filter((o) => o && o.side === 'buy' && (o.status === undefined || o.status === 'open') && ordSpecMatch(ordSpecOf(o), sp) && (!sp.multi || (Number(o.qty) || 0) > (Number(o.filled) || 0))).length; }
  const ordOpenIn = (sp, m) => { const n = ordOpenN(sp, m); return sp.multi ? n >= ordMultiCap(sp) : n > 0; };   // v12.5.4
  const ordOpenFor = (sp) => ordOpenIn(sp, S.mine);
  function ordKeep() { return MKT_RESERVE + ((packInfo(S.ptsChoice?.id) || {}).price || 75); }
  // the single decision function for one rarity buy order: {ok, why, ...}
  function ordEval(sp, price, qty, now = Date.now()) {
    const no = (why) => ({ ok: false, why });
    if (!sp || !RLAB[sp.rarity]) return no('unknown spec');
    if (sp.id === 'em-myth-holo' || sp.id === 'em-myth-fa') return no(sp.id + ' retired: never placed');
    const best = mktBestPts(); if (!(best > 0)) return no('best pack rate unknown');
    if (!S.colKnown) return no('collection unknown');
    if (!S.mine || !(S.mine.at > 0)) return no('your open orders are unknown');
    if (S.mine.bad) return no('could not read your open orders');
    if (!S.ordIdleNoStale && now - S.mine.at > ORD_MINE_MAX_AGE) return no('open orders list is stale');   // v12.6.4: idle-skip check only
    const held = ordCommitted(); if (held == null) return no('orbs held in orders unknown');
    if (ordOpenFor(sp)) return no(sp.multi ? ordMultiCap(sp) + ' ' + sp.id + ' order' + (ordMultiCap(sp) > 1 ? 's are' : ' is') + ' already open' : 'an order for ' + sp.rarity + ' ' + (sp.combo || 'standard') + ' is already open');
    if (ordSpecSet(sp) !== 'any' && cfg.setCascade === false) return no('set-filtered cascade disabled');
    if (legIconOnlyOn() && sp.id !== 'leg-icon' && !ordSpecGraduated(sp) && !(sp.id === 'em-leg-std' && (ordLegIconOpen() || orbPressure(now) >= 0.35))) return no('Legendary Icon only: new buy orders are limited to Legendary Icon');   // v14.3.0: allow em-leg-std alongside open leg-icon or pressure
    if (sp.id !== 'leg-icon') { const fw = fishBlockWhy(qty * price, now); if (fw) return no(fw); }   // v14.2.0: leg-icon first dibs + fishing caps for all non-leg-icon specs
    if (ordEmStdBlocked(sp)) return no('protecting unowned Easy & Medium Legendary levels for foil/full-art/golden');
    if (ordSpecLeft(sp) === 0) return no('no unowned ' + sp.rarity + ' levels left');
    if (sp.id === 'leg-icon' && ordOpenN(sp, S.mine) > 0) {   // v13.5.1: an extra leg-icon order never asks for more copies than the unowned levels left after the open ones
      const lf = ordLegIconLeft();
      const pend = ordLiOpenList(S.mine).reduce((a, o) => a + Math.max(0, (Number(o.qty) || 0) - (Number(o.filled) || 0)), 0);
      if (lf != null && qty > lf - pend) return no('only ' + Math.max(0, lf - pend) + ' unowned leg-icon levels left after the open leg-icon orders');
    }
    const score = ordScore(sp), need = ordNeedPpo(best);
    if (!(score > 0)) return no('score unknown');
    if (!(price > 0) || !isFinite(price) || price !== Math.floor(price)) return no('price unknown');
    if (!(qty >= 1) || qty !== Math.floor(qty)) return no('quantity unknown');
    const ppo = score / price, r = { score, price, qty, ppo, need, best, held };
    if (!(ppo >= need)) return { ...r, ok: false, why: ppo.toFixed(2) + ' pts/orb < ' + need.toFixed(2) + ' needed' };
    if (price > MKT_PER_BUY_MAX) return { ...r, ok: false, why: 'price ' + price + ' > ' + MKT_PER_BUY_MAX + ' per card' };
    if (held + qty * price > ORD_HOLD_MAX) return { ...r, ok: false, why: 'orbs held in orders would pass ' + ORD_HOLD_MAX };
    const fl = ordFillPrice(sp, now); if (price < fl) return { ...r, ok: false, why: 'price ' + price + ' is under the fill line ' + fl + ' - it would only hold orbs' };
    if (ordCool(sp, now)) return { ...r, ok: false, why: 'just cancelled - waiting before a new ' + sp.id + ' order' };
    const d = ordDay();
    if (d.n >= ORD_DAY_N) return { ...r, ok: false, why: 'daily order count reached' };
    if (d.orbs + qty * price > ORD_DAY_ORBS) return { ...r, ok: false, why: 'daily order orbs ' + ORD_DAY_ORBS + ' would be exceeded' };
    const bal = ordOrderFreeBal(sp, now); if (bal == null) return { ...r, ok: false, why: 'balance unknown' };   // v14.6.0: non-escrow headroom
    const keep = ordKeep();
    if (ordFallbackBlocked(sp)) return { ...r, ok: false, why: 'a leg-icon order is open and the wallet is not near the cap - keeping these orbs for leg-icon orders' };
    const theta = ordTheta(sp, now);
    const effBudget = Math.max(0, bal - keep) * theta;
    const rawBal = balance(), aucH = S.aucLive && Number(S.aucLive.amount) > 0 ? Number(S.aucLive.amount) : 0;
    const oneFillOk = rawBal != null && (rawBal - aucH - keep) >= price;
    if (effBudget < qty * price || !oneFillOk) { if (sp.id === 'leg-icon' && !ordLegIconOpen()) { return { ...r, ok: false, why: 'would leave less than the ' + keep + '-orb reserve' + (aucH > 0 ? ' after the ' + aucH.toLocaleString() + ' orbs in the live auction bid' : '') }; } return { ...r, ok: false, why: 'would leave less than the ' + keep + '-orb reserve after the ' + held.toLocaleString() + ' orbs open orders will take' }; }   // v14.6.0
    if (agreeGate()) return { ...r, ok: false, why: 'Rules gate' };
    return { ...r, ok: true, why: 'ok' };
  }
  // biggest qty that fits the hold cap and the reserve
  function ordQty(sp, price, now = Date.now()) {
    const held = ordCommitted(), bal = ordOrderFreeBal(sp, now);   // v14.6.0
    if (held == null || bal == null || !(price > 0)) return 0;
    const keep = ordKeep(), theta = ordTheta(sp, now);
    const rawBal = balance(), aucH = S.aucLive && Number(S.aucLive.amount) > 0 ? Number(S.aucLive.amount) : 0;
    if (rawBal == null || rawBal - aucH - keep < price) return 0;
    const budget = Math.max(0, bal - keep) * theta;
    return Math.max(0, Math.min(sp.id === 'leg-icon' ? ordLiQmax(sp) : sp.qmax, Math.floor((ORD_HOLD_MAX - held) / price), Math.floor(budget / price)));   // v14.6.0
  }
  function ordPlan() {
    const out = [];
    const held = ordCommitted(), bal = ordFreeBal();   // v12.5.5
    for (const sp of ORD_SPECS) {
      const g0 = ordPrice(sp); if (g0 == null) continue;
      const fp = ordFillPrice(sp);
      if (fp > g0) { out.push({ sp, price: fp, qty: 0, v: { ok: false, why: 'fills need ' + fp + ', the points gate allows ' + g0 }, ok: false }); continue; }
      const g = fp;   // v12.1: bid the fill line, not the gate
      let liQ = sp.id === 'leg-icon' ? ordLiQmax(sp) : sp.qmax;
      if (sp.id === 'leg-icon' && bal != null && ordOpenN(sp, S.mine) > 0) liQ = ordLiExtraQty(sp, g, liQ, bal);   // v13.5.1
      const spBal = ordOrderFreeBal(sp);   // v14.6.0: non-escrow headroom for all tiers (strict stays on cash spends)
      const keepNow = ordKeep(), theta = ordTheta(sp);
      const effBal = spBal == null ? null : (keepNow + Math.max(0, spBal - keepNow) * theta);
      const sz = held == null || effBal == null ? null : ordSizing(g, liQ, effBal, keepNow);   // v14.6.0
      const p = sz ? sz.price : g, q = sz ? sz.qty : 0;
      const prim = ordPrimarySpec(), sec = prim && ordSpecStalled(prim) ? ordSecondarySpec() : null;
      const isStallSec = !!(sec && sp.id === sec.id && !ordNearCapFallback());
      let qq = isStallSec ? 1 : Math.max(1, q);
      let v = ordEval(sp, p, qq);
      if (!v.ok && !legIconOnlyOn() && sp.id !== 'leg-icon' && qq > 1 && /^fishing-order|^holding /.test(v.why || '')) {   // v13.2.3: smaller fishing order that fits
        for (let k = qq - 1; k >= 1 && !v.ok; k--) { const vk = ordEval(sp, p, k); if (vk.ok) { qq = k; v = vk; } else if (!/^fishing-order|^holding /.test(vk.why || '')) break; }
      }
      let outQty = isStallSec && q >= 1 ? 1 : q;
      if (qq < outQty && v.ok && !legIconOnlyOn() && sp.id !== 'leg-icon') outQty = qq;   // v13.2.3: shrunk to fit the fishing caps
      out.push({ sp, price: p, qty: outQty, v, ok: v.ok && outQty >= 1 });
    }
    return out;
  }
  // humanised typing into a React-controlled input
  async function htype(inp, str) {
    passGuard();
    if (!inp) return false;
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    await hpress(inp, () => inp.isConnected); await sleep(rnd(150, 350));
    let cur = '';
    passGuard(); set.call(inp, ''); inp.dispatchEvent(new Event('input', { bubbles: true }));
    for (const ch of String(str)) { cur += ch; await sleep(rnd(60, 170)); set.call(inp, cur); inp.dispatchEvent(new Event('input', { bubbles: true })); }
    await sleep(rnd(200, 500));
    return inp.value === String(str);
  }
  const ordPanel = () => { const tl = $$('[role="tablist"]').find((t) => $$('[role="tab"]', t).some((b) => /^By rarity$/.test(txt(b)))); return tl ? tl.parentElement : null; };
  const pressed = (b) => !!b && b.getAttribute('aria-pressed') === 'true';
  // read the "By rarity" form back; null when anything is missing
  function ordReadForm(panel) {
    if (!panel) return null;
    const btn = (re) => $$('button[aria-pressed]', panel).find((b) => re.test(txt(b)));
    const rar = Object.keys(RLAB).filter((r) => pressed(btn(new RegExp('^' + RLAB[r] + '$'))));
    const vers = ['Standard', 'Holo', 'Full art', 'Icon', 'Gold'].filter((v) => pressed(btn(new RegExp('^' + v + '$'))));
    const activeSetKey = Object.keys(ORD_SET_LABELS).find((k) => pressed(btn(new RegExp('^' + ORD_SET_LABELS[k].replace(/[.*+?^$()|[\]\\]/g, '\\$&') + '$')))) || null;
    const anySet = activeSetKey === 'any';
    const cb = $$('input[type="checkbox"]', panel).find((i) => /Skip levels I have/.test(txt(i.closest('label'))));
    const priceIn = $$('input', panel).find((i) => /MAX PRICE EACH|Max price each/i.test(txt(i.closest('label')) + ' ' + (i.getAttribute('aria-label') || '')) || /Set price/i.test(i.placeholder || ''));
    const hm = $$('label', panel).find((l) => /^How many$/i.test(txt(l)));
    let qtyIn = hm && hm.htmlFor ? document.getElementById(hm.htmlFor) : null;
    if (!qtyIn || !panel.contains(qtyIn)) qtyIn = $$('input', panel).find((i) => /How many/i.test(txt(i.closest('label')) + ' ' + (i.getAttribute('aria-label') || '')) || (i.closest('div') && /^How many/i.test(txt(i.closest('div').parentElement))));
    const orderRadio = $$('[role="radio"]', panel).find((r) => /^Buy order/.test(txt(r)));
    const place = $$('button', panel).find((b) => /^Place buy order$/.test(txt(b)));
    return { rar, vers, anySet, set: activeSetKey, skip: cb ? cb.checked : null, cb, priceIn, qtyIn, price: priceIn ? Number(String(priceIn.value).replace(/[^\d]/g, '')) : NaN, qty: qtyIn ? Number(String(qtyIn.value).replace(/[^\d]/g, '')) : NaN, order: orderRadio ? orderRadio.getAttribute('aria-checked') === 'true' : null, orderRadio, place };
  }
  function ordFormOk(f, sp, price, qty) {
    if (!f) return 'form not found';
    if (f.rar.length !== 1 || f.rar[0] !== sp.rarity) return 'rarity shows ' + f.rar.join('/');
    if (f.vers.length !== 1 || f.vers[0] !== sp.ver) return 'version shows ' + f.vers.join('/');
    const wantSet = ordSpecSet(sp);
    if (f.set !== wantSet) return 'set filter shows "' + (f.set || 'none') + '" (want "' + ordSetLabel(wantSet) + '")';
    if (f.skip !== true) return '"Skip levels I have" is not ticked';
    if (f.price !== price) return 'price box shows ' + f.price;
    if (f.qty !== qty) return 'quantity box shows ' + f.qty;
    if (f.order !== true) return '"Buy order" is not selected';
    if (!usable(f.place)) return '"Place buy order" is not available';
    return '';
  }
  function ordQuoteOk(sp, price, qty, since) {
    const q = S.specQ; if (!q || !(q.at > since) || Date.now() - q.at > ORD_QUOTE_MAX_AGE) return 'no fresh quote from the site';
    const b = q.req, s = b && b.spec;
    if (!s || s.rarity !== sp.rarity || (s.combo || '') !== sp.combo || (s.set || 'any') !== ordSpecSet(sp) || s.skipOwned !== true || s.vintage === true) return 'quote is for another spec';
    if (b.qty !== qty || b.price !== price) return 'quote is for another qty/price';
    const r = q.res; if (!r || !r.now || !(Number(r.now.qty) >= 0)) return 'quote answer unreadable';
    if (r.now.qty > qty || (r.now.qty > 0 && !(r.now.total <= r.now.qty * price))) return 'quote buys more or dearer than asked';
    return '';
  }
  async function ordClickBtn(root, re, sel = 'button') { const b = $$(sel, root).find((x) => re.test(txt(x)) && usable(x)); if (!b) return false; await pause(300, 800); await hpress(b, () => b.isConnected); await sleep(rnd(500, 1100)); return true; }
  // v10.5: cancel ONE of our open rarity orders through the Orders tab, only when refill alone can't fund the armed save in time.
  // Never cancels an order with a better pts/orb than the armed listing. Returns the plan or null.
  function ordReleasePlan(now = Date.now()) {
    // v12.6: never cancel an open buy order to fund an Exchange save (its orbs were never spent; the save funds from balance - open orders - reserve)
    return null;
    const t = S.tgt; if (!t || tgtFunded()) return null;
    const b = balance(), rate = refillPerHour(); if (b == null || !(rate > 0)) return null;
    const need = tgtNeed(t), short = need - b; if (!(short > 0)) return null;
    const deadline = now + Math.max(0, TGT_MAX_MS - tgtAwakeMs(t, now));
    const left = deadline - now - 20 * 60e3, fundMs = short / rate * 3600e3;
    if (fundMs <= left) return null;   // refill alone gets there in time: keep the orders
    if (restPct() > 0 && S.rest && S.rest.state === 'planned' && S.rest.startAt > now && S.rest.startAt - now <= left) return null;   // the rest refills it; bought on waking
    const m = S.mine; if (!m || m.bad || !Array.isArray(m.open) || !(m.at > 0) || now - m.at > ORD_MINE_MAX_AGE) return { need, short, fundMs, left, unknown: true };
    const opts = [];
    for (const o of m.open) {
      const s = ordSpecOf(o); if (!o || o.side !== 'buy' || !s || !(o.status === undefined || o.status === 'open') || o.id == null) continue;
      const sp = ORD_SPECS.find((x) => ordSpecMatch(s, x)); if (!sp || s.skipOwned !== true) continue;
      const q = Number(o.qty), f = Number(o.filled) || 0, p = Number(o.price); if (!(q > 0) || !(p > 0)) continue;
      const held = Math.max(0, q - f) * p, ppo = ordScore(sp) / p;
      if (!(held > 0) || ppo > t.ppo) continue;
      if (b + held < need || b + held + rate * 5 / 60 >= TGT_ABORT_BAL) continue;
      opts.push({ o, sp, held, ppo, price: p, qty: q, filled: f });
    }
    opts.sort((a, c) => a.ppo - c.ppo || a.held - c.held);
    return { need, short, fundMs, left, pick: opts[0] || null };
  }
  async function maybeRelease() {
    const now = Date.now();
    if (now < (S.relNextAt || 0) || S.breakUntil > now || agreeGate() || restWithin(0, now)) return 0;
    const pre = ordReleasePlan(now); if (!pre) return 0;
    if (!pre.unknown && !pre.pick) { S.relNextAt = now + rnd(20, 40) * 60e3; return 0; }
    S.relNextAt = now + rnd(25, 50) * 60e3;
    let failed = '';
    const stop = async (msg) => { ordNote(msg); await closeMktDialogs(); return 0; };
    try {
      setStatus('Checking whether a buy order should be cancelled to fund the Exchange save…', 'work');
      const mk = navLink(/^Market$/); if (!mk) { failed = 'no Market link'; return 0; }
      S.mktAway = true;
      await pause(500, 1200); await hpress(mk);
      if (!(await waitFor(() => location.pathname.startsWith('/market'), 8000))) { failed = 'Market page did not open'; return 0; }
      await sleep(rnd(1200, 2400));
      const t0 = Date.now();
      const ot = byText(document, 'button[aria-pressed]', /^Orders$/); if (!ot) { failed = 'no Orders tab'; return 0; }
      if (!pressed(ot)) { await pause(400, 900); await hpress(ot); }
      if (!(await waitFor(() => S.mine && S.mine.at > t0 && !S.mine.bad, 9000))) return stop('release skipped: the site did not list your open orders');
      await sleep(rnd(1000, 2200));
      const bo = $$('main button').find((x) => /^Buy orders/.test(txt(x))); if (!bo) return stop('release skipped: no "Buy orders" list');
      await pause(400, 900); await hpress(bo); await sleep(rnd(1000, 2000));
      const plan = ordReleasePlan(); const pk = plan && plan.pick;
      if (!pk) return stop('kept buy orders: ' + (!plan ? 'not needed any more' : plan.unknown ? 'open orders unknown' : 'none can fund the save without giving up a better rate'));
      const vlab = { icon: 'Icon', foil: 'Holo', 'full-art': 'Full art', golden: 'Gold' }[pk.sp.combo] || '';
      const priceRe = new RegExp('up to\\s*' + String(pk.price).replace(/\B(?=(\d{3})+(?!\d))/g, ',?') + '(?!\\d)');
      const rows = $$('main table tbody tr').filter((tr) => ordRowIsSpec(tr, pk.sp, pk.price, pk.filled, pk.qty, vlab, false));   // v14.2.2: cell-by-cell match
      const same = S.mine.open.filter((o) => o && o.side === 'buy' && ordSpecMatch(ordSpecOf(o), pk.sp) && Number(o.price) === pk.price && Number(o.qty) === pk.qty);
      if (rows.length !== 1 || same.length !== 1) return stop('release skipped: could not tell the ' + pk.sp.id + ' order row apart (' + rows.length + ' rows)');
      const btn = $$('button', rows[0]).find((x) => /^Cancel$/.test(txt(x)) && usable(x)); if (!btn) return stop('release skipped: no Cancel button on the ' + pk.sp.id + ' row');
      const seq = S.cancelSeq || 0;
      S.cancelArm = { id: pk.o.id, until: Date.now() + 25e3 };
      try {
        await pause(600, 1300);
        await hpress(btn, () => btn.isConnected && !agreeGate());
        const answered = await waitFor(() => (S.cancelSeq || 0) > seq, 20e3);
        const r = S.lastCancel;
        if (answered && r && r.ok && String(r.id) === String(pk.o.id)) { stats.ordReleased = (stats.ordReleased || 0) + 1; ordNote('cancelled the ' + pk.sp.id + ' order (' + pk.held.toLocaleString() + ' orbs back) to fund ' + (S.tgt ? S.tgt.name : 'the save') + ' — refill alone would take ' + fmtDur(plan.fundMs) + ', only ' + fmtDur(Math.max(0, plan.left)) + ' left'); }
        else failed = answered ? 'cancel refused (' + (r && (r.j && r.j.error || r.status)) + ')' : 'no answer from the cancel';
      } finally { S.cancelArm = null; }
      await sleep(rnd(1000, 2000));
      return 0;
    } catch (e) { failed = String(e && e.message || e); return 0; }
    finally {
      if (failed) ordNote('release failed: ' + failed);
      try { await closeMktDialogs(); } catch (_) {}
      await sleep(rnd(800, 2000));
      await goHome();
    }
  }
  // best planned buy order (not open yet, passes its gate at the fill line) beats the saved target's pts/orb?
  function ordBeatsTarget() {
    try {
      const t = S.tgt; if (!t || !(t.ppo > 0) || cfg.orders === false) return false;
      for (const row of ordPlan()) {
        const v = row.v; if (!v || !(v.ppo > t.ppo) || !(v.ppo >= v.need) || ordOpenFor(row.sp)) continue;
        if (/already open|stale|unknown|cancelled/i.test(v.why || '')) continue;
        return true;
      }
      return false;
    } catch (_) { return false; }
  }
  // v12.6.3 (David, Dec 17 1:50 PM: minimize Market checks to look more human): skip an idle Market -> Orders visit when the Orders list was read
  // since the reload, no buy order is open, and nothing could be placed right now (wallet below the next order). A quiet safety read still happens
  // every 60-90 min (catches an order placed by hand). Returns a reason, or '' to visit as usual.
  function ordIdleSkip(now = Date.now()) {
    try {
      if (cfg.orders === false || mfOrdersUnread()) return '';
      const m = S.mine; if (!m || m.bad || !Array.isArray(m.open) || !(m.at > 0)) return '';
      if (S.ordIdleSeenAt !== m.at) { S.ordIdleSeenAt = m.at; S.ordIdleGap = 0; }   // a real Orders read: fresh jittered quiet-check interval
      if (!S.colKnown || !(mktBestPts() > 0)) return '';
      if (m.open.some((o) => o && o.side === 'buy' && (Number(o.qty) || 0) > (Number(o.filled) || 0))) return '';
      if (capSweepMode(now) || ordNearCapFallback(now)) return '';
      // v12.6.4: the last Orders read showed 0 open buy orders, so an older read (> 10 min) is still usable here (held = 0).
      // Placement itself keeps the 10 min staleness rule (ORD_MINE_MAX_AGE) in ordCommitted / ordEval.
      let pick = null, top = null;
      S.ordIdleNoStale = true;
      try {
        pick = ordPlan().filter((x) => x.ok).sort((p, q) => (q.v.ppo || 0) - (p.v.ppo || 0))[0] || null;
        if (pick) top = ordBestSpec();
        else if (tierLearnOn()) pick = tlPickProbe(now);
      } finally { S.ordIdleNoStale = false; }
      if (pick) {
        const blocked = !pick.probe && top && pick.sp.id !== top.sp.id && pick.v.ppo < 0.8 * top.ppo && (balance() || 0) - pick.price * pick.qty < top.cost;
        if (!blocked) return '';   // an order can be placed now: visit
      }
      if (!(S.ordIdleGap > 0)) S.ordIdleGap = Math.round(rnd(60, 90) * 60e3);
      if (now - m.at >= S.ordIdleGap) return '';   // quiet safety check due
      const b = balance();
      return 'Orders check skipped: no open buy orders and the wallet ' + (b == null ? '?' : Math.round(b).toLocaleString()) + ' cannot place the next order yet (re-checks every 2-4 min without visiting; a quiet Orders read about every 60-90 min)';
    } catch (_) { return ''; }
  }
  // v13.5.1: after a successful placement, is another eligible order still waiting while >= 6,000 free orbs remain?
  // The just-placed order is not in S.mine yet (orders placed since the last read are in S.ordPendCost / S.liPend / probe pending),
  // so leg-icon slots are counted with it added, and probes are checked against the reserve / surplus rules.
  function ordMoreWaiting(placedSp, isProbe, now = Date.now()) {
    try {
      const free = ordFreeBal();
      if (free == null || !(free >= 6000)) return false;
      const li = ORD_SPECS.find((q) => q.id === 'leg-icon');
      const m = S.mine && !S.mine.bad && Array.isArray(S.mine.open) ? S.mine : null;
      if (li && m && !ordCool(li, now) && ordLegIconLeft() !== 0) {
        const fp = ordFillPrice(li, now), g = ordGatePrice(li);
        const n = ordOpenN(li, m) + (placedSp && placedSp.id === 'leg-icon' ? 1 : 0);
        if (fp > 0 && g != null && fp <= g && n < ordMultiCap(li) && free - ordKeep() >= fp && ordLiQmax(li) >= 1) return true;
        if (fp > 0 && g != null && fp <= g && n === 0 && free - ordKeep() >= fp) return true;   // leg-icon not open yet: it goes first
      }
      if (tierLearnOn()) {
        const fa = tlFreeAfterLegIcon(now);
        if (fa > 0) {
          const maxP = tlMaxOpenProbes(fa);
          const openP = tlOpenProbes(now);
          const ids = new Set(openP.map((x) => x.spId));
          const nOpen = openP.length + (isProbe && placedSp && !ids.has(placedSp.id) ? 1 : 0);
          if (nOpen < maxP) {
            for (const sp of ORD_SPECS) {
              if (!TL_WHITELIST.includes(sp.id) || ids.has(sp.id) || (placedSp && sp.id === placedSp.id)) continue;
              const t = tlTier(sp.id); if (t.status === 'consistent') continue;
              if (t.status === 'floor-miss' && now < (t.deadUntil || 0)) continue;
              if (tlSpecBusy(sp, now) || ordCool(sp, now) || ordSpecLeft(sp) === 0) continue;
              const price = tlProbePrice(sp, now); if (!(price > 0)) continue;
              const cap = fa >= 6000 ? Math.min(mktPerBuyMax(), fa) : Math.min(TL_DEFAULT_PRICE_CAP, fa);
              if (price > cap) continue;
              const rs = ordReserveStrict(), bb = balance();
              if (rs == null || bb == null || rs + price > bb) continue;
              return true;
            }
          }
        }
      }
      if (!legIconOnlyOn()) {
        const wasStale = S.ordIdleNoStale; S.ordIdleNoStale = true;
        try { if (ordPlan().some((x) => x.ok && x.sp.id !== 'leg-icon' && !(placedSp && x.sp.id === placedSp.id))) return true; } finally { S.ordIdleNoStale = wasStale; }
      }
      return false;
    } catch (_) { return false; }
  }
  async function maybeOrders() {
    const now = Date.now();
    if (cfg.orders === false) return 0;
    // v12.3 audit: a save for an Exchange / Buy-now listing must not block a buy order worth more pts/orb (orders were skipped entirely while saving)
    if (S.tgt && !ordBeatsTarget()) {
      // v14.0.3: a stale Tier Learning probe must still be cancelled on its timer while saving (maybeRelease only runs its own release plan)
      let staleProbe = false; try { const pk = ordStalePick(); staleProbe = !!(pk && pk.probe); } catch (_) {}
      if (!staleProbe) return maybeRelease();
    }
    if (S.ordNextAt == null) S.ordNextAt = now + (mfOrdersUnread() ? rnd(0.75, 2.5) * 60e3 : rnd(6, 20) * 60e3);   // v12.4: after a reload the Orders list is read within ~1-2.5 min
    if (now < S.ordNextAt || S.breakUntil > now || agreeGate() || dayRestActive(now).active) return 0;
    if ((!S.colKnown || !(mktBestPts() > 0)) && !mfOrdersUnread()) { if (!S.ordWaitNoteAt || now - S.ordWaitNoteAt > 5 * 60e3) { S.ordWaitNoteAt = now; ordNote('waiting for ' + (!S.colKnown ? 'the collection read' : 'the best pack rate') + ' before placing'); } return 0; }   // v12.5: an unread Orders list is read anyway (v12.4 left "held in orders ?" and auctions blocked until the collection loaded)
    const d = ordDay();
    if (d.fails >= 3 && now - (d.failAt || 0) >= 60 * 60e3) { d.fails = 0; ordDaySave(); ordNote('buy orders back on after a 1 h pause'); }   // v12.5: was off for the rest of the ET day
    if (d.fails >= 3 || d.n >= ORD_DAY_N) { S.ordNextAt = now + 60 * 60e3; return 0; }
    if ((balance() || 0) < ordKeep() + 300) {
      let staleProbe = false; try { staleProbe = Object.values(tlMem().probes).some((pr) => pr && !pr.done && now - (pr.placedAt || now) > nlStaleMs(pr.staleMs || TL_PROBE_STALE_MAX_MS, now)); } catch (_) {}
      if (!staleProbe) { S.ordNextAt = now + rnd(8, 15) * 60e3; return 0; }   // v14.0.3: still visit to cancel a stale probe (cancelling frees its orbs)
    }
    { const idle = ordIdleSkip(now);   // v12.6.3: no visit, no hourly visit budget spent
      if (idle) {
        S.ordNextAt = now + nonRepeatGap('ordIdle', 2 * 60e3, 4 * 60e3);
        if (!S.ordIdleNoteAt || now - S.ordIdleNoteAt > 15 * 60e3) { S.ordIdleNoteAt = now; ordNote(idle); }
        return 0;
      } }
    if (!visitOk(now)) { S.ordNextAt = now + Math.min(visitWaitMs(now), Math.max(60e3, hDelay(visitWaitMs(now), now))); return 0; }   // v12.5: hourly visit limit (never near the cap)
    { const rbSkip = regenBal(balance()); if (rbSkip != null && rbSkip < 3800 && !mfOrdersUnread() && Math.random() < 0.15) { S.ordNextAt = now + logNormMs(14 * 60e3, 0.5, 4 * 60e3, 55 * 60e3); return 0; } }   // v14.5.0 (S2): ~15% natural skip at low regen
    visitNote(now);
    { const bW = balance(), rW = regenBal(bW); const windfall = bW != null && rW != null && (bW - rW) >= 1000;
      S.ordNextAt = now + (windfall ? logNormMs(4.5 * 60e3, 0.35, 3 * 60e3, 9 * 60e3) : logNormMs(14 * 60e3, 0.5, 4 * 60e3, 55 * 60e3)); }   // v14.5.0 (S2 + EXTRA-1: deploy non-regen windfalls promptly)
    let failed = '', placed = false, placedSp = null, placedProbe = false;   // v13.5.1
    const stop = async (msg) => { ordNote(msg); await closeMktDialogs(); return 0; };
    try {
      setStatus('Checking rarity buy orders (levels you don\'t own, at their real fill prices)…', 'work');
      const mk = navLink(/^Market$/); if (!mk) { failed = 'no Market link'; return 0; }
      S.mktAway = true;
      await pause(500, 1200); await hpress(mk);
      if (!(await waitFor(() => location.pathname.startsWith('/market'), 8000))) { failed = 'Market page did not open'; return 0; }
      await sleep(rnd(1200, 2400));
      // 1) Orders tab → the site reads your open orders (GET /api/market/mine)
      const t0 = Date.now();
      const ot = byText(document, 'button[aria-pressed]', /^Orders$/); if (!ot) { failed = 'no Orders tab'; return 0; }
      if (!pressed(ot)) { await pause(400, 900); await hpress(ot); }
      if (!(await waitFor(() => S.mine && S.mine.at > t0 && !S.mine.bad, 9000))) { S.ordReadFail = true; return stop('skip: the site did not list your open orders'); }   // v12.4: an error reply counts as not read
      await sleep(rnd(1500, 3500));
      // v12.1: one stale order (under the fill line / over the gate / idle 3-5 h) is cancelled per visit, then nothing else this visit (no cancel/re-place loop)
      try { ordTouch(S.mine); } catch (_) {}
      { // v14.2.0: actively re-probe up to 1 open buy-order spec per visit (25-40m normal, 15-25m under pressure/near-cap) so outbids are caught in minutes, not 90-135m
        const nowP = Date.now(), fastP = ordNearCapFallback(nowP) || orbPressure(nowP) >= 0.40 || (() => { try { const r = regenBal(balance()); return r != null && r >= LI_PRE_TTL_REGEN; } catch (_) { return false; } })();
        const gapP = S.ordOpenProbeGap || (S.ordOpenProbeGap = Math.round(rnd(fastP ? 15 : 25, fastP ? 25 : 40) * 60e3));   // v14.4.3: fastP also when regen >= 4,100
        let pickSp = null, oldest = Infinity;
        for (const sp of ORD_SPECS) {
          if (ORD_RETIRED_IDS.includes(sp.id) || !(ordOpenN(sp, S.mine) > 0)) continue;
          const at = ordBookAt(sp);
          const gapS = Math.min(gapP, ordBookTtl(sp));   // v14.4.2: leg-icon re-read after 15m while regen >= 4,100 (same probe, no extra call sites)
          if (nowP - at >= gapS && at < oldest) { oldest = at; pickSp = sp; }
        }
        if (pickSp) { S.ordOpenProbeGap = 0; try { await ordBookProbe(pickSp, nowP, { force: true }); } catch (_) {} }
      }
      const stale = ordStalePick();
      if (stale) {
        const er = await ordCancelOne(stale);
        if (er) return stop('stale order kept: ' + er);
        { const rbC = regenBal(balance()); const delayCancel = !(stale && stale.liPre) && (rbC == null || rbC < LI_PRE_REGEN) && Math.random() < 0.25;
          S.ordNextAt = Date.now() + (delayCancel ? logNormMs(14 * 60e3, 0.5, 6 * 60e3, 40 * 60e3) : rnd(3, 6) * 60e3); }   // v14.5.0 (S6)
        return stop('cancelled the ' + stale.sp.id + ' order: ' + stale.why + ' - ' + ((stale.qty - stale.filled) * stale.price).toLocaleString() + ' orbs back');
      }
      // v14.2.0: pre-probe 1 active unopened spec per visit (skip retired/inactive specs so em-leg-golden never traps the loop)
      for (const sp of ORD_SPECS) {
        if (ORD_RETIRED_IDS.includes(sp.id) || ordOpenN(sp, S.mine) > 0) continue;
        if (legIconOnlyOn() && sp.id !== 'leg-icon' && !ordSpecGraduated(sp) && !(tierLearnOn() && TL_WHITELIST.includes(sp.id))) continue;
        if (Date.now() - ordBookAt(sp) >= ORD_BOOK_TTL) { try { await ordBookProbe(sp); } catch (_) {} break; }
      }
      const plan = ordPlan();
      let pick = ordMixPick(plan, now);   // v13.2.0: EV-weighted randomized tier mixing across eligible >=1.48 pools
      if (!pick && tierLearnOn()) pick = tlPickProbe(now);   // v13.3.0: tier-learning calibration probe (always after leg-icon first dibs)
      const isProbePick = !!(pick && pick.probe);
      { const top = ordBestSpec();   // v12.5: don't spend the orbs a much better order is waiting for
        if (pick && !isProbePick && top && pick.sp.id !== top.sp.id && pick.v.ppo < 0.8 * top.ppo && (balance() || 0) - pick.price * pick.qty < top.cost)
          return stop('saving for the ' + top.sp.id + ' order (' + top.price.toLocaleString() + ' orbs, ' + top.ppo.toFixed(2) + ' pts/orb) — not placing ' + pick.sp.id + ' at ' + pick.v.ppo.toFixed(2)); }
      if (!pick) return stop('no order placed: ' + (plan.map((x) => x.sp.id + ' ' + (!x.v.ok ? x.v.why : x.qty < 1 ? 'no room' : 'ok')).join(' · ') || 'best pack rate unknown'));
      const { sp, price, qty } = pick;
      // 2) Exchange → Buy → By rarity
      const ex = byText(document, 'button[aria-pressed]', /^Exchange$/); if (!ex) { failed = 'no Exchange tab'; return 0; }
      await pause(500, 1100); await hpress(ex); await sleep(rnd(900, 1600));
      const buySeg = byText(document, 'button[aria-pressed]', /^Buy$/); if (!buySeg) { failed = 'no Buy section'; return 0; }
      if (!pressed(buySeg)) { await pause(400, 900); await hpress(buySeg); await sleep(rnd(900, 1500)); }
      const tab = $$('[role="tab"]').find((b) => /^By rarity$/.test(txt(b))); if (!tab) { failed = 'no "By rarity" tab'; return 0; }
      if (tab.getAttribute('aria-selected') !== 'true') { await pause(400, 900); await hpress(tab); await sleep(rnd(900, 1500)); }
      let panel = ordPanel(); if (!panel) { failed = 'buy order form not found'; return 0; }
      // 3) fill the form like a person
      const pb = (re) => $$('button[aria-pressed]', panel).find((b) => re.test(txt(b)));
      const rb = pb(new RegExp('^' + RLAB[sp.rarity] + '$')); if (!rb) return stop('skip: no ' + RLAB[sp.rarity] + ' button');
      if (!pressed(rb)) { await pause(400, 900); await hpress(rb); await sleep(rnd(600, 1200)); }
      const vb = pb(new RegExp('^' + sp.ver + '$')); if (!vb) return stop('skip: no ' + sp.ver + ' button');
      if (!pressed(vb)) { await pause(400, 900); await hpress(vb); await sleep(rnd(600, 1200)); }
      const wantSetLbl = ordSetLabel(ordSpecSet(sp));
      const sb = pb(new RegExp('^' + wantSetLbl.replace(/[.*+?^$()|[\]\\]/g, '\\$&') + '$'));
      if (!sb) return stop('skip: no ' + wantSetLbl + ' set button');
      if (!pressed(sb)) { await pause(400, 900); await hpress(sb); await sleep(rnd(600, 1200)); }
      panel = ordPanel();
      let f = ordReadForm(panel);
      if (f && f.cb && f.skip !== true) { await pause(400, 900); await hpress(f.cb.closest('label') || f.cb, () => f.cb.isConnected); await sleep(rnd(600, 1200)); f = ordReadForm(ordPanel()); }
      if (f && f.orderRadio && f.order !== true) { await pause(400, 900); await hpress(f.orderRadio); await sleep(rnd(500, 1000)); f = ordReadForm(ordPanel()); }
      if (!f || !f.priceIn || !f.qtyIn) return stop('skip: price/quantity boxes not found');
      if (!(await htype(f.priceIn, String(price)))) return stop('skip: could not type the price');
      const tq = Date.now();
      if (!(await htype(f.qtyIn, String(qty)))) return stop('skip: could not type the quantity');
      await waitFor(() => S.specQ && S.specQ.at > tq && S.specQ.req && S.specQ.req.qty === qty && S.specQ.req.price === price, 6000);
      await sleep(rnd(900, 1800));   // read the summary
      f = ordReadForm(ordPanel());
      let why = ordFormOk(f, sp, price, qty); if (why) return stop('not placing ' + sp.id + ': ' + why);
      why = ordQuoteOk(sp, price, qty, tq); if (why) return stop('not placing ' + sp.id + ': ' + why);
      let v = isProbePick ? tlEvalProbe(sp, price, qty) : ordEval(sp, price, qty); if (!v.ok) return stop('not placing ' + sp.id + ': ' + v.why);
      // 4) Place buy order → the site's confirm box
      await pause(500, 1200); await hpress(f.place, () => f.place.isConnected && !agreeGate());
      const cb = await waitFor(() => $$('[role="alertdialog"], [role="dialog"]').find((x) => !x.closest('#' + HUD_ID) && /Buy order for/.test(txt(x)) && $$('button', x).some((b) => /^Place buy order$/.test(txt(b)))), 8000);
      if (!cb) return stop('no confirm box for the ' + sp.id + ' order');
      const ct = txt(cb);
      const cq = Number((/Buy order for\s+(\d+)\b/.exec(ct) || [])[1]);
      const cp = num((/up to\s*([\d,]+)\s*each/i.exec(ct) || [])[1]);
      const nowM = /Buys\s+(\d+)\s+cards?\s+now for\s+([\d,]+)/i.exec(ct);
      if (cq !== qty || cp !== price) return stop('cancel ' + sp.id + ' order: confirm says "' + ct.slice(0, 80) + '" (wanted ' + qty + ' at ' + price + ')');
      if (nowM && (Number(nowM[1]) > qty || num(nowM[2]) > Number(nowM[1]) * price)) return stop('cancel ' + sp.id + ' order: immediate buy ' + nowM[0] + ' is over the limit');
      v = isProbePick ? tlEvalProbe(sp, price, qty) : ordEval(sp, price, qty); if (!v.ok) return stop('cancel ' + sp.id + ' order: ' + v.why);
      if (legIconOnlyOn() && sp.id !== 'leg-icon' && !isProbePick && !ordSpecGraduated(sp)) return stop('cancel ' + sp.id + ' order: Legendary Icon only is ON');   // v14.2.0
      { const rs = ordReserveStrict(), bb = balance();   // v13.2.1: strict reserve
        if (rs == null || bb == null || rs + qty * price > bb) return stop('cancel ' + sp.id + ' order: would leave less than the orbs open buy orders need'); }
      const seq = S.mktSeq || 0;
      S.ordArm = { kind: 'spec', rarity: sp.rarity, combo: sp.combo, set: ordSpecSet(sp), qty, price, until: Date.now() + 25e3 };
      try {
        await pause(600, 1300);
        await hpress($$('button', cb).find((b) => /^Place buy order$/.test(txt(b))), () => cb.isConnected && !agreeGate());
        const answered = await waitFor(() => (S.mktSeq || 0) > seq && !!S.lastMkt && mktReqMatches(S.lastMkt.req, 'spec'), 20e3);
        const r = S.lastMkt;
        if (answered && r && r.ok) {
          const dd = ordDay(); dd.n++; dd.orbs += qty * price; ordDaySave(); placed = true;
          stats.ordPlaced = (stats.ordPlaced || 0) + 1;
          const filledNow = r.j && Number(r.j.filled) > 0 ? ' (' + r.j.filled + ' bought right away)' : '';
          if (isProbePick) tlOnProbePlaced(sp, price, r.j, Date.now());   // v13.3.0: track probe order ID & timer
          ordNote((isProbePick ? 'tier-learn probe placed: ' : 'placed: ') + qty + ' × ' + sp.rarity + ' ' + (sp.combo || 'standard') + ' (levels you don\'t own) at up to ' + price + ' orbs = ' + v.score.toFixed(0) + ' pts each, ' + v.ppo.toFixed(2) + ' pts/orb vs best pack ' + v.best.toFixed(2) + filledNow);
          try { const fl = r.j && Number(r.j.filled) > 0 ? Number(r.j.filled) : 0; ledOrderPlaced(qty * price, 'a ' + sp.rarity + ' ' + (sp.combo || 'standard') + ' buy order (' + qty + ' x up to ' + price + ')'); /* v14.3.2: buy orders do not escrow at placement */ (S.ledPlaced || (S.ledPlaced = [])).push({ t: Date.now(), rarity: sp.rarity, combo: sp.combo || '', price, immediate: fl }); if (fl > 0) { const sc0 = ordScore(sp); ledEvent('orders', { orbs: fl * price, pts: fl * (sc0 > 0 ? sc0 : 0), n: fl, cash: false, why: 'buy order filled right away x' + fl }); } } catch (_) {}
          ordPendAdd(qty * price, price);   // v13.2.1
          placedSp = sp; placedProbe = isProbePick;   // v13.5.1
          fishPendAdd(qty * price, sp.id === 'leg-icon');   // v13.2.3
          if (S.mine) S.mine.at = 0;   // re-read before the next order
          if (S.tgt && v.ppo > S.tgt.ppo) tgtDisarm('a ' + sp.id + ' buy order at ' + v.ppo.toFixed(2) + ' pts/orb is worth more than ' + S.tgt.name + ' at ' + S.tgt.ppo.toFixed(2));
        } else { failed = answered ? 'order refused (' + (r && (r.j && r.j.error || r.status)) + ')' : 'no answer from the order'; }
      } finally { S.ordArm = null; }
      await sleep(rnd(1200, 2200));
      await closeMktDialogs();
      return 0;
    } catch (e) { failed = String(e && e.message || e); return 0; }
    finally {
      if (failed) { const dd = ordDay(); dd.fails = (dd.fails || 0) + 1; dd.failAt = Date.now(); ordDaySave(); ordNote('visit failed: ' + failed + (dd.fails >= 3 ? ' — buy orders paused 1 h' : '')); }
      if (placed) { const top = ordBestSpec(), eta = top ? orbEta(top.cost) : null; S.ordNextAt = Date.now() + (top && eta != null ? Math.max(rnd(1, 3) * 60e3, eta + rnd(1, 6) * 60e3) : rnd(10, 20) * 60e3); }   // v12.5: next order once it is funded (was 10-20 min)
      if (placed && !failed && ordMoreWaiting(placedSp, placedProbe)) S.ordNextAt = Date.now() + nonRepeatGap('ordFastNext', 2 * 60e3, 4 * 60e3);   // v13.5.1: big surplus + more orders/probes waiting -> next Orders visit in 2-4 min (visitOk still applies)
      if ((failed || S.ordReadFail) && mfOrdersUnread()) { S.ordNextAt = Math.min(S.ordNextAt || Infinity, Date.now() + rnd(2, 5) * 60e3); ordNote('orders not read — retrying in a few minutes'); }   // v12.4
      S.ordReadFail = false;
      try { await closeMktDialogs(); } catch (_) {}
      await sleep(rnd(800, 2000));
      await goHome();
    }
  }
  async function maybeSell() {
    if (!cfg.sell || Date.now() < S.sellPausedUntil) return 0;
    // v12.6: sale orbs are not regen orbs and never stop regen, so sales are no longer held back near the cap (v10 skipped them)
    { const d = sellDay(); if (d.n >= SELL_MAX_PER_DAY) return 0; }
    if (cfg.sellOlder) queueOlder();
    if (!S.queue.length) return 0;
    const now = Date.now();
    S.sellTimes = S.sellTimes.filter((t) => now - t < 10 * 60e3);
    if (S.sellTimes.length >= SELL_MAX_PER_10MIN) return 0;
    { // v12.5: sales an hour, a limit drawn per hour (5-8 in the first 3 h of a session, 10-16 after); spacing 1-4 min (sells only add orbs, so the cap guard is unaffected)
      const H = S.sellHr || (S.sellHr = []); while (H.length && now - H[0] > 3600e3) H.shift();
      if (!S.sellHrCap || now > (S.sellHrCapUntil || 0)) { const early = now - (S.bootAt || now) < 3 * 3600e3; S.sellHrCap = Math.round(early ? rnd(4, 7) : rnd(6, 10)); S.sellHrCapUntil = now + rnd(50, 70) * 60e3; }   // v14.5.0 (N5c)
      if (H.length >= S.sellHrCap) return 0;
      if (S.sellGapMs == null) S.sellGapMs = Math.round(Math.min(10 * 60e3, Math.max(60e3, 2.5 * 60e3 * Math.exp(0.5 * (Math.random() + Math.random() - 1)))));
      if (S.lastSellAt && now - S.lastSellAt < S.sellGapMs) return 0; }
    const gapLeft = SELL_MIN_GAP + (S.sellJitter ??= rnd(0, 8000)) - (now - S.lastSellAt);
    if (gapLeft > 0) {
      // v10: copies only stay sellable while they are in "Recent pulls" — hold the next open for the short gap instead of losing them
      if (S.queue.some((q) => S.recent.includes(q.uid))) { S.nextAt = now + gapLeft; setStatus(`Next duplicate sale in ${fmtDur(gapLeft)} (the pull is still in Recent pulls)`, 'idle'); return Math.max(500, Math.min(gapLeft, 8000)) + rnd(0, 400); }
      return 0;
    }
    S.sellJitter = rnd(0, 8000); S.sellGapMs = Math.round(Math.min(10 * 60e3, Math.max(60e3, 2.5 * 60e3 * Math.exp(0.5 * (Math.random() + Math.random() - 1))))); (S.sellHr || (S.sellHr = [])).push(now);
    S.selling = true;
    try {
      const r = await sellOne();
      return r === -1 ? 0 : r;
    } finally { S.selling = false; }
  }

  // ───────────────────────── v8.9: pack odds cache, pull history, collection sync ─────────────────────────
  const CT_LS = 'gdao:contents:v2', PH_LS = 'gdao:pullhist:v2';   // v10: v2 drops pull samples taken under the pre-Dec-11 odds (they overstated E&M/H&I and steered the first picks)
  const PH_LS_OLD = 'gdao:pullhist:v1';   // v9.5: v2 = remembers the pack odds each list was read under (forces one re-read after the Dec 11 odds change)
  function encodeTabs(tabs) {
    const o = {};
    for (const r of Object.keys(tabs || {})) {
      const rows = tabs[r] || [];
      const u = rows.length && rows.every((x) => x[2] === rows[0][2]) ? rows[0][2] : null;
      o[r] = { k: rows.map((x) => x[0]), x: rows.map((x) => (x[1] ? '1' : '0')).join(''), ...(u != null ? { u } : { p: rows.map((x) => x[2]) }) };
    }
    return o;
  }
  function decodeTabs(o) {
    const t = {};
    for (const r of Object.keys(o || {})) { const e = o[r] || {}; t[r] = (e.k || []).map((k, i) => [String(k), e.x && e.x[i] === '1' ? 1 : 0, e.u != null ? e.u : (e.p || [])[i]]); }
    return t;
  }
  function loadContents() {
    try {
      const j = JSON.parse(localStorage.getItem(CT_LS) || '{}') || {}, out = {};
      for (const id of Object.keys(j)) out[id] = { at: j[id].at || 0, cardCount: j[id].cardCount, size: j[id].size, odds: j[id].odds || null, tabs: decodeTabs(j[id].tabs) };
      return out;
    } catch (_) { return {}; }
  }
  function saveContents() {
    try {
      const o = {};
      for (const id of Object.keys(S.contents || {})) { const c = S.contents[id]; o[id] = { at: c.at, cardCount: c.cardCount, size: c.size, odds: c.odds || null, tabs: encodeTabs(c.tabs) }; }
      localStorage.setItem(CT_LS, JSON.stringify(o));
    } catch (e) { if (!S.ctSaveWarned) { S.ctSaveWarned = true; warn('pack odds cache did not fit in localStorage; keeping it in memory for this tab'); } }
  }
  function loadHist() { try { const j = JSON.parse(localStorage.getItem(PH_LS) || '{}'); return j && typeof j === 'object' ? j : {}; } catch (_) { return {}; } }
  function saveHist() { try { localStorage.setItem(PH_LS, JSON.stringify(S.pullHist || {})); } catch (_) {} }
  // every pull updates the copy counts right away, so the next pick already sees the new marginals (no extra request)
  function onPulledForEV(packId, cards) {
    if (!S.own) S.own = buildOwnership([]);
    const h = S.pullHist[packId] || (S.pullHist[packId] = []);
    for (const c of cards || []) {
      if (!c || !c.key) continue;
      if (S.colKnown && !S.own.cards.has(String(c.key))) stats.newCards++;
      ownAdd(S.own, c);
      if (!c.signature) h.push([String(c.key), c.rarity, verKey(c.modifiers)]);
    }
    if (h.length > HIST_MAX) h.splice(0, h.length - HIST_MAX);
    saveHist();
    S.evDirty = true;
  }
  function contentsStale(p, c, now) {
    if (!c || !c.tabs || !Object.keys(c.tabs).length) return true;
    const age = now - (c.at || 0);
    if (age > CONTENTS_MAX_AGE) return true;
    if (p.odds && c.odds && JSON.stringify(p.odds) !== JSON.stringify(c.odds) && age > CONTENTS_RECHECK_AGE) return true;   // v9.5: odds moved for good
    return p.cardCount != null && c.cardCount != null && c.cardCount !== p.cardCount && age > CONTENTS_RECHECK_AGE;
  }
  const crawlPause = () => sleep(cfg.humanPace !== false ? (S.crawlFast ? rnd(1200, 3000) : rnd(2500, 6000)) : rnd(700, 1400));   // v10: faster while no pack list is known yet (first read after an update)
  // reads each paid pack's card list (the same public pages the site's "pack contents" panel uses), one page at a time
  async function crawlContents() {
    if (paidPacksOff()) return;   // v14.5.0 (C1): paid packs locked OFF; no direct pack card crawling
    if (S.crawling && Date.now() - (S.crawlStartedAt || 0) > 25 * 60e3) { S.crawlGen = (S.crawlGen || 0) + 1; S.crawling = false; }
    if (S.crawling || !cfg.running || Date.now() < (S.crawlRetryAt || 0)) return;
    const todo = paidPacks().filter((p) => contentsStale(p, S.contents[p.id], Date.now())).sort((a, b) => (a.price || 0) - (b.price || 0));   // cheapest first: the packs it opens most get real odds soonest
    if (!todo.length) return;
    S.crawling = true; S.crawlStartedAt = Date.now();
    S.crawlFast = paidPacks().some((p) => !(S.contents[p.id] && S.contents[p.id].tabs && Object.keys(S.contents[p.id].tabs).length));
    const gen = S.crawlGen = (S.crawlGen || 0) + 1;
    try {
      let done = 0;
      for (const p of todo) {
        if (gen !== S.crawlGen) return;
        S.crawlNote = `Reading pack odds: ${p.name} (${done + 1}/${todo.length}) — in the background, opening continues with estimates`;
        const tabs = {};
        const first = null; if (!first) break;   // v14.5.0 (C1): direct API disabled
        const tabList = Array.isArray(first.tabs) && first.tabs.length ? first.tabs.map((t) => t.tab) : [first.tab || 'common'];
        for (const tab of tabList) {
          const rows = []; let page = 1, total = Infinity, j = first.tab === tab ? first : null;
          while ((page - 1) * 200 < total && page <= 80) {
            if (gen !== S.crawlGen) return;
            S.crawlNote = `Reading pack odds: ${p.name} (${done + 1}/${todo.length}) · ${tab} page ${page} — in the background, opening continues with estimates`;
            if (!j) break;   // v14.5.0 (C1): direct API disabled
            const cs = Array.isArray(j.cards) ? j.cards : [];
            ingestPackChances(p.id, cs);
            for (const c of cs) if (c && c.key != null && c.chance > 0) rows.push([String(c.key), c.difficulty === 'Extreme' ? 1 : 0, c.chance]);
            total = typeof j.total === 'number' ? j.total : rows.length;
            if (!cs.length) break;
            page++; j = null;
          }
          tabs[tab] = rows;
        }
        S.contents[p.id] = { at: Date.now(), cardCount: p.cardCount, size: p.size, odds: p.odds && typeof p.odds === 'object' ? { ...p.odds } : null, tabs };
        saveContents(); S.evDirty = true; done++;
        log(`pack odds read: ${p.name} — ${Object.values(tabs).reduce((t, r) => t + r.length, 0)} cards`);
        await crawlPause();
      }
      S.crawlNote = '';
    } catch (err) {
      warn('pack odds read failed', err?.message || err);
      S.crawlNote = 'Pack odds read failed — retrying in 10 min (using estimates meanwhile)';
      S.crawlRetryAt = Date.now() + 10 * 60e3;
    } finally { if (gen === S.crawlGen) S.crawling = false; }
  }
  // v9.5: trade-ins, market buys and bulk sells change your cards; re-read the collection before the next paid open
  function markCollectionStale(why) {
    S.colAt = 0; S.colRetryAt = 0; S.evDirty = true;
    log(`collection changed on the site (${why}) — re-reading it before the next paid open`);
  }
  function onTradeInRead(path, j) {
    if (path === '/api/trade-in/duplicates') {
      const v = Number(j.value), n = Number(j.n);
      S.tradeQuote = { at: Date.now(), value: isFinite(v) ? v : null, n: isFinite(n) ? n : null, odds: !!j.odds };
    } else {
      S.tradeInfo = { at: Date.now(), caps: j.caps || null, rows: Array.isArray(j.rows) ? j.rows.length : null, kinds: Array.isArray(j.kinds) ? j.kinds.length : null };
    }
    S.tradeDirty = true;
  }
  // v10: a failed collection read is shown in the panel (it used to be silent: values then assume an empty binder and "Cards in packs" shows 0%) and retried after 1.5 min, then 5, then 10
  function colFailed(e) {
    S.colFails = (S.colFails || 0) + 1;
    const wait = S.colFails <= 1 ? 90e3 : S.colFails === 2 ? 5 * 60e3 : 10 * 60e3;
    S.colRetryAt = Date.now() + wait;
    S.colNote = `Collection read failed (${String(e && e.message || e).slice(0, 60)}) — retrying in ${fmtDur(wait)}; until then values assume nothing is owned`;
  }
  // v14.5.1: v14.5.0 (C1) left this a bare return, so after a reload only Home's /api/collection?recent=1 (partial, ignored) arrived and S.colKnown stayed false
  // ("collection not ready" blocked buy orders, DQS, Targeted Orders, Exchange and Auction checks). The Collection page itself asks the site for the full
  // /api/collection (no query), which observe() -> onCollection() captures passively. So when the collection is unread / changed / older than 55 min, open
  // Collection through the normal nav link, wait for that read, and go back Home. Zero direct API calls.
  const COL_UI_SYNC_MAX_AGE = 55 * 60e3, COL_UI_SYNC_OK_GAP = 10 * 60e3, COL_UI_SYNC_FAIL_GAP = 5 * 60e3, COL_UI_SYNC_WAIT = 15e3;
  function colUiSyncNeeded(now = Date.now()) {
    return !S.colKnown || !(S.colAt > 0) || S.colAt < (S.lastColChangeAt || 0) || now - S.colAt > COL_UI_SYNC_MAX_AGE;
  }
  function colUiSyncAllowed(now = Date.now()) {
    if (S.colUiSyncing || S.colFetching || S.inFlight || S.dqsBusy || S.selling || S.claiming) return false;
    if (agreeGate() || otherDialog() || packDialog()) return false;
    if (S.breakUntil > now || restActive(now)) return false;
    try { if (dayRestActive(now).active) return false; } catch (_) {}
    if (cfg.auctions !== false && (aucSnipeReturnPending(now) || aucSnipeImminent(now) || S.aucLive)) return false;   // never wander off before a snipe
    if (S.colUiSyncAt > 0) {   // cooldown: >= 10 min after a successful UI sync, >= 5 min backoff after a failed one
      const gap = S.colUiSyncOk ? COL_UI_SYNC_OK_GAP : COL_UI_SYNC_FAIL_GAP;
      if (now - S.colUiSyncAt < gap) return false;
    }
    return true;
  }
  async function maybeSyncCollection(opts = {}) {
    const now = Date.now();
    if (!colUiSyncNeeded(now) || !colUiSyncAllowed(now) || !signedIn()) return false;
    const onCol = location.pathname === '/collection' || location.pathname.startsWith('/collection/');
    if (!onHome() && !onCol && !opts.fromVisit) return false;   // the main loop only leaves Home by itself; visits may come from Market
    const startedAt = Date.now();
    S.colUiSyncing = true; S.colFetching = true; S.mktAway = true;
    let ok = false;
    try {
      S.phase = { what: 'your collection (Collection page)', at: startedAt };
      if (S.colKnown && !S.colSuspect && S.colAt >= startedAt && S.colAt > 0) {
        ok = true;   // v14.6.0: Home already delivered /api/holdings
      } else {
        if (onCol && !(S.colKnown && S.colAt >= startedAt)) {
          // already on Collection but no fresh full read arrived: re-enter it through Home so the page loads the collection again
          await goHome();
        }
        if (S.colKnown && !S.colSuspect && S.colAt >= startedAt && S.colAt > 0) {
          ok = true;
        } else if (await goCollection()) {
          ok = !!(await waitFor(() => S.colKnown && !S.colSuspect && S.colAt >= startedAt && S.colAt > 0, COL_UI_SYNC_WAIT));
        }
      }
    } catch (e) { warn('collection UI sync failed', e && e.message || e); }
    finally {
      S.colUiSyncAt = Date.now(); S.colUiSyncOk = ok;
      S.colFetching = false; S.colUiSyncing = false;
      try { await goHome(); } catch (_) {}
    }
    if (ok) log('collection read from the Collection page (UI visit)');
    else log('Collection page visit did not deliver a full collection read — trying again in ' + fmtDur(COL_UI_SYNC_FAIL_GAP));
    return ok;
  }
  async function ensureFreshForOpen() {   // v14.5.0 (C1): paid packs locked OFF; free packs need no direct GETs
    return;
  }
  const ptsFallbackPack = () => packInfo(S.ptsChoice?.id) || packInfo(DEFAULT_PACK);
  function logDecision(pk, pick, decision) {
    const rows = S.evRows || [];
    const why = pk.id === pick.id ? pick.why : `${decision.reason || decision.action} → ${pk.name}`;
    log(`decision: ${pk.name} · ${pk.price} — ${why} | value/orb: ${rows.length ? fmtEvTable(rows) : "n/a"}`);
  }

  // v10.4: daily orbs + free packs, pulled out of step() so the nightly rest can run it first. Returns the wait in ms if it did something, else 0.
  async function claimPhase() {
    if (cfg.freePacks !== false || cfg.mode === 'points') {
      S.phase = { what: 'the daily orbs / free packs', at: Date.now() };
      if (await claimOrbs()) return rnd(1200, 2000);
      for (const p of freePacks()) {
        if (!packBtn(p.name)) continue;
        if ((S.freeBackoff[p.id] || 0) > Date.now()) continue;   // v9.3: claimed / cooling down — don't keep paging the carousel to it every cycle
        const r = await open(p);
        if (r !== 'skipped') { delete S.freeSkips[p.id]; delete S.freeBackoff[p.id]; return r === 'ok' ? openPaceDelay(p, { free: true }) : 1000; }
        if (!S.inFlight && (S.freeSkips[p.id] = (S.freeSkips[p.id] || 0) + 1) >= 2) {   // two skips in a row = the site isn't offering it right now (already claimed, or on cooldown)
          delete S.freeSkips[p.id];
          S.freeBackoff[p.id] = Date.now() + (p.once ? 15 * 60e3 : 4 * 60e3) + rnd(0, 60e3);
          log(`${p.name} isn't open-able right now — checking again in ${fmtDur(S.freeBackoff[p.id] - Date.now())}`);
        }
      }
    }
    return 0;
  }


  // ───── v12.4 hotfix (David Dec 17 2026): market first. When spendable orbs exist, shop buy orders -> auction snipes -> Exchange before any paid pack
  // open; packs get only what the market pass leaves, or open when the cap is imminent (cap guard overrides). Orders list read soon after a reload and
  // retried a few minutes after an error. Normal UI navigation only; no extra requests. ─────
  function mfOrdersUnread() { const m = S.mine; return !m || !!m.bad || !Array.isArray(m.open) || !(m.at > 0); }
  function mfOrdersStale(now = Date.now()) { return mfOrdersUnread() || now - S.mine.at > ORD_MINE_MAX_AGE; }
  function mfCapImminent() {
    const b = regenBal(balance()); if (b == null) return false;
    const cap = orbCap(), rate = refillPerHour() > 0 ? refillPerHour() : 1200;
    return b >= cap - 1 || b + rate * (rnd0CapMin() / 60) >= cap - 25;   // reaches the cap within ~8-12 min
  }
  function rnd0CapMin() { if (!S.mfCapMin || Date.now() > (S.mfCapUntil || 0)) { S.mfCapMin = rnd(8, 12); S.mfCapUntil = Date.now() + rnd(20, 40) * 60e3; } return S.mfCapMin; }
  function mfSpendable() { const b = balance(); if (b == null) return false; const pk = (packInfo(S.ptsChoice?.id) || {}).price || 75; return b >= pk + (Number(cfg.reserve) || 0); }
  function mfPassWindow() { if (!S.mfWin || Date.now() > (S.mfWinUntil || 0)) { S.mfWin = rnd(10, 20) * 60e3; S.mfWinUntil = Date.now() + 60 * 60e3; } return S.mfWin; }
  function mfPassNeeded(now = Date.now()) {
    if (!mfSpendable()) return false;
    if (mfOrdersStale(now)) return true;
    return !(S.mfPassAt > 0) || now - S.mfPassAt > mfPassWindow();
  }
  // v12.5 (David, Dec 17 10:39: v12.4 opened 0.40 pts/orb packs at 4,551 orbs with 0 held in orders): orbs are kept for rarity buy orders while
  // the balance is high and either the Orders list is unread / changed since the last read (after a placement or cancel) or the plan has an order it
  // would place. The pass no longer releases orbs to packs for 10-20 min when it bought nothing; it retries with a growing gap (3-5 → 15-25 min).
  // The cap guard still wins: nothing is held when the cap is imminent (the caller checks mfCapImminent first).
  function ordDayOff(now = Date.now()) { const d = ordDay(); return (d.fails || 0) >= 3 && now - (d.failAt || 0) < 60 * 60e3; }
  function mfHighBal() { const b = balance(); if (b == null) return false; const rate = refillPerHour() > 0 ? refillPerHour() : 1200; return b >= ordKeep() + 300 && (b >= 1500 || b + rate * 0.75 >= orbCap()); }
  function mfOrdersHold(now = Date.now()) {
    try {
      if (cfg.orders === false || !mfSpendable() || ordDayOff(now) || agreeGate() || !S.colKnown || !(mktBestPts() > 0)) return '';
      if (S.tgt && !ordBeatsTarget()) return '';   // saving for an Exchange listing worth more: its own hold applies
      { const top = ordBestSpec(now), b = balance();   // saving for the top order (>= 2x the pack rate): packs don't drain the orbs it needs
        if (top && b != null && b < top.cost && top.ppo >= 2 * mktBestPts()) return 'saving for the ' + top.sp.id + ' buy order (' + top.price.toLocaleString() + ' orbs, ' + top.ppo.toFixed(2) + ' pts/orb)'; }
      if (!mfHighBal()) return '';
      if (mfOrdersStale(now)) return 'Orders list unread or changed since the last read';
      const ok = ordPlan().filter((x) => x.ok);
      return ok.length ? 'an order at its fill line is ready (' + ok.map((x) => x.sp.id).join(', ') + ')' : '';
    } catch (_) { return ''; }
  }
  const MF_GAPS = [[3, 5], [5, 8], [8, 15], [15, 25]];
  async function mfPassBeforePacks() {
    const now = Date.now();
    if (cfg.market === false && cfg.orders === false) return 0;
    if (S.breakUntil > now || agreeGate() || restWithin(0, now) || !S.colKnown) return 0;
    const hold = mfOrdersHold(now);
    if (!mfPassNeeded(now) && !hold) return 0;
    const wait = () => rnd(20e3, 45e3);
    if (S.mfLastTry && now - S.mfLastTry < (S.mfGap || 3 * 60e3)) return hold ? wait() : 0;   // v12.5: between passes, a hold keeps the orbs (v12.4 opened packs here)
    if (aucLiveInit()) return hold ? wait() : 0;
    S.mfLastTry = now;
    const n0 = ordDay().n;
    log('market first: checking buy orders, auction snipes and the Exchange before opening packs' + (hold ? ' (' + hold + ')' : ''));
    try {
      if (cfg.orders !== false) { S.ordNextAt = Math.min(S.ordNextAt ?? Infinity, now); await maybeOrders(); }
      if (cfg.auctions !== false && (cfg.market || cfg.sell)) { if (!aucLiveInit()) S.aucNextAt = Math.min(S.aucNextAt ?? Infinity, Date.now()); await maybeAuction(); }
      if (cfg.market) { S.mktNextAt = Math.min(S.mktNextAt ?? Infinity, Date.now()); await maybeMarket(); }
    } catch (e) { warn('market-first pass', e); }
    const t = Date.now(), still = mfOrdersHold(t);
    if (ordDay().n > n0) S.mfHoldN = 0; else if (still) S.mfHoldN = Math.min(MF_GAPS.length - 1, (S.mfHoldN || 0) + 1);
    const g = MF_GAPS[Math.min(MF_GAPS.length - 1, S.mfHoldN || 0)]; S.mfGap = rnd(g[0], g[1]) * 60e3;
    if (still) {
      S.ordNextAt = Math.min(S.ordNextAt ?? Infinity, t + S.mfGap);
      ordNote('holding orbs for buy orders (' + still + ') — next check in ~' + Math.round(S.mfGap / 60e3) + ' min; packs open only if the cap gets close');
      return wait();
    }
    S.mfHoldN = 0; S.mfPassAt = t;
    return rnd(1500, 3500);   // this step went to the market; the next step decides again with fresh orders / prices
  }
  // v12.5 dry run (panel): spares that would pass the order-valued rule now, most orbs per lost point first, cut at the 1-2 order room
  function sellOrbValDry(now = Date.now()) {
    if (S.sovDry && now - S.sovDry.at < 120e3) return S.sovDry;
    const k = ordSink(now, true), best = S.ptsChoice?.bestPts, out = { at: now, k, n: 0, orbs: 0, lost: 0, all: 0, allOrbs: 0, allLost: 0, why: '' };
    S.sovDry = out;
    if (!S.colKnown || !Array.isArray(S.ownedCards)) { out.why = 'collection not read'; return out; }
    if (!k) { out.why = 'no fast-filling leg-icon order with room (needs the last 2 fills within 30 min)'; return out; }
    const groups = new Map();
    for (const c of S.ownedCards) { if (protectReason(c)) continue; const v = versionKey(c); (groups.get(v) || groups.set(v, []).get(v)).push(c); }
    const rows = [];
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      const n = S.verCount.get(versionKey(g[0])) || g.length, c = g[0], pr = sellPrice(c), lost = dupMarginal(copyScore(c), n);
      if (!(pr > 0)) continue;
      if (best > 0 && pr * best * 0.92 > lost + 0.05) continue;   // already sold by the normal rule
      if (pr * k.val >= ORB_VAL_EDGE * lost) rows.push({ pr, lost });
    }
    rows.sort((a, b) => b.pr / Math.max(0.01, b.lost) - a.pr / Math.max(0.01, a.lost));
    const bal = balance() || 0, room = Math.max(0, k.room - bal);
    for (const x of rows) { out.all++; out.allOrbs += x.pr; out.allLost += x.lost; if (out.orbs < room) { out.n++; out.orbs += x.pr; out.lost += x.lost; } }
    return out;
  }
  // v12.5 humanizing that never wastes orbs: any delay is cut to half the time left before the regen balance reaches the cap (minus a margin),
  // and to 0 when that is under 2 min (the cap guard then acts). Skips and visit limits are off near the cap and in the hour before the nightly rest.
  function capLeftMs(now = Date.now()) {
    try { const b = regenBal(balance()); if (b == null) return Infinity; const rate = refillPerHour() > 0 ? refillPerHour() : 1200; return Math.max(0, (orbCap() - 25 - b) / rate * 3600e3); } catch (_) { return Infinity; }
  }
  function hDelay(ms, now = Date.now()) { const t = capLeftMs(now); if (t < 2 * 60e3) return 0; return Math.max(0, Math.min(ms, t / 2)); }
  function humanSlack(now = Date.now()) { return capLeftMs(now) > 45 * 60e3 && !mfCapImminent() && !restWithin(60 * 60e3, now); }
  // market visits per rolling hour (orders + auctions + Exchange), a limit drawn per hour; bypassed when slack is gone
  function visitOk(now = Date.now()) {
    const V = S.mVisits || (S.mVisits = []); while (V.length && now - V[0] > 3600e3) V.shift();
    if (!S.mVisCap || now > (S.mVisCapUntil || 0)) { S.mVisCap = Math.round(rnd(6, 10)); S.mVisCapUntil = now + rnd(50, 70) * 60e3; }
    if (!humanSlack(now)) return V.length < 14;   // v14.5.0 (S5): hard ceiling of 14 market visits/h even when near cap
    return V.length < S.mVisCap;
  }
  function visitNote(now = Date.now()) { (S.mVisits || (S.mVisits = [])).push(now); }
  function visitWaitMs(now = Date.now()) { const V = S.mVisits || []; return V.length ? Math.max(60e3, 3600e3 - (now - V[0]) + rnd(1, 4) * 60e3) : 60e3; }
  function ordWakeOnFunds(now = Date.now()) {
    try {
      if (cfg.orders === false || ordDayOff(now)) return;
      const top = ordBestSpec(now), b = balance(); if (!top || b == null || b < top.cost) return;
      { const fb = ordFreeBal(); if (fb != null && fb < top.cost) return;   // v12.5.5: open orders still owe their orbs
        if (ordLegIconOpen() && ordNearCapFallback() && !ordPlan().some((x) => x.ok)) return; }   // v12.5.5: nothing fits the surplus: don't wake
      if (S.ordWokeAt && now - S.ordWokeAt < 3 * 60e3) return;
      // a person notices the orbs a random 1-6 min later, now and then much later or not this cycle - all cut short before the cap
      let d = rnd(1, 6) * 60e3; const u = Math.random();
      if (humanSlack(now)) { if (u < 0.06) d = rnd(15, 30) * 60e3; else if (u < 0.18) d = rnd(8, 15) * 60e3; }
      d = hDelay(d, now);
      if (S.ordNextAt && S.ordNextAt > now + d) { S.ordWokeAt = now; S.ordNextAt = now + d; }
    } catch (_) {}
  }
  function mfShortenBackoff(now = Date.now(), opt = {}) {
    try {
      const b = balance(); if (b == null || (!opt.force && !mfSpendable())) return;
      const rate = refillPerHour() > 0 ? refillPerHour() : 1200;
      const high = b >= 1500 || b + rate * 0.75 >= orbCap();
      if (!high && !opt.force) return;
      if (S.mfShortAt && now - S.mfShortAt < 60e3) return;
      S.mfShortAt = now;
      const soon = () => now + rnd(2, 5) * 60e3;
      if (S.ordNextAt && S.ordNextAt > now + 5 * 60e3) S.ordNextAt = Math.min(S.ordNextAt, soon());
      if (S.mktNextAt && S.mktNextAt > now + 5 * 60e3) S.mktNextAt = Math.min(S.mktNextAt, soon());
      if (S.aucNextAt && S.aucNextAt > now + 5 * 60e3 && !S.aucLive) S.aucNextAt = Math.min(S.aucNextAt, soon());
    } catch (_) {}
  }

  // ───── v12.6 (David, Dec 17 2026: "ensure orbs are never wasted on packs" / "there are always cards in the auction house better than .39 points per orb") ─────
  // Open buy orders stay in the wallet until they fill, so every spend is judged on balance - open orders. Paid packs are OFF by default (market-only;
  // free / daily packs still open). When regen is minutes from the cap, one throttled sweep of Auctions (Buy now) + Exchange takes any instant deal that
  // beats the pack floor, best pts/orb first, from the surplus above open orders; if that finds nothing and paid packs are OFF, the next sweep may spend
  // into the orbs open orders will need (keeping the reserve and ~30 min of regen for them) instead of losing regen at the cap.
  const CAP_SWEEP_LIFE = 12 * 60e3, CAP_SWEEP_MISS_MS = 20 * 60e3;
  function capSweepMode(now = Date.now()) { const c = S.capSweep; return c && now < c.until ? c.mode : null; }
  function capSweepNeed(best) { return Math.max(best * 1.02, best + 0.005); }   // beats the best pack rate (the pack floor)
  function capSweepMissed(now = Date.now()) { return S.capSweepMissAt > 0 && now - S.capSweepMissAt < CAP_SWEEP_MISS_MS; }
  // orbs a market buy may spend: balance - open buy orders (they have not left the wallet yet); the 'into' sweep keeps only what they need beyond ~30 min of regen
  function mktSpendBal(now = Date.now()) {
    const b = balance(); if (b == null) return null;
    const c = ordReserveStrict();   // v13.2.1: strict reserve - the cap sweep 'into' pass no longer dips into open-order orbs; unknown list = spend nothing
    if (c == null) return 0;
    return b - c;
  }
  // paid packs (only when turned back ON) spend balance - open orders; the cap guard wins once the cap sweep found nothing
  function packBal(bal, now = Date.now()) {
    if (bal == null) return bal;
    const c = ordReserveStrict();   // v13.2.1: strict reserve always; unknown list = no paid packs
    if (c == null) return 0;
    if (!(c > 0)) return bal;
    return bal - c;
  }
  async function capSweepRun() {
    const A = async () => { if (cfg.auctions !== false && cfg.market && !aucLiveInit()) { S.aucNextAt = Math.min(S.aucNextAt ?? Infinity, Date.now()); await maybeAuction(); } };
    const X = async () => { if (cfg.market) { S.mktNextAt = Math.min(S.mktNextAt ?? Infinity, Date.now()); await maybeMarket(); } };
    for (const f of Math.random() < 0.5 ? [A, X] : [X, A]) await f();
  }
  async function capSweep(now = Date.now(), run = (window.__GDAO_TEST__ && S.testSweepRun) || capSweepRun) {
    if (now < (S.capSweepNext || 0)) return null;
    if (!cfg.market || S.breakUntil > now || agreeGate() || restWithin(0, now) || !S.colKnown || !(mktBestPts() > 0) || aucLiveInit()) return null;
    const mode = paidPacksOff() && capSweepMissed(now) ? 'into' : 'surplus';
    const b0 = balance(), n0 = mktDay().n;
    S.capSweep = { mode, until: now + CAP_SWEEP_LIFE, at: now };
    log('cap sweep (' + mode + '): regen is minutes from the cap - checking auction Buy now + the Exchange for anything above ' + capSweepNeed(mktBestPts()).toFixed(2) + ' pts/orb');
    let err = '';
    try { await run(mode); } catch (e) { err = String(e && e.message || e); warn('cap sweep', e); } finally { S.capSweep = null; }
    const t = Date.now(), b1 = balance(), bought = mktDay().n > n0 || (b0 != null && b1 != null && b1 < b0 - 20);
    if (bought) { S.capSweepMissAt = 0; S.capSweepNext = t + rnd(2, 4) * 60e3; }
    else { if (mode === 'surplus') S.capSweepMissAt = t; S.capSweepNext = t + (mode === 'into' ? rnd(12, 20) : rnd(3, 6)) * 60e3; }
    S.capSweepLast = { at: t, mode, bought, err };
    return { bought, mode };
  }
  // paid packs OFF: the step after the market visits. Only the cap sweep can run here; nothing is ever opened for orbs.
  async function marketOnlyStep(now = Date.now()) {
    try { if (S.colKnown) refreshPick(); } catch (e) { warn('pack rate', e); }   // keeps the best pack pts/orb (the market's floor) current with no opens
    const bal = balance(); if (bal == null) return setStatus('Reading wallet…', 'idle'), 2000;
    if (mfCapImminent()) { const sw = await capSweep(now); if (sw && sw.bought) return rnd(1500, 3500); }
    const fb = ordFreeBal(), t = Date.now(), nx = [S.ordNextAt, S.mktNextAt, S.aucNextAt, S.capSweepNext].filter((x) => x > t);
    S.nextAt = nx.length ? Math.min(...nx) : 0;
    const where = mfCapImminent() ? ' · at the cap: auctions + Exchange are swept for anything above ' + capSweepNeed(mktBestPts() || 0.4).toFixed(2) + ' pts/orb'
      : ordNearCapFallback() ? ' · near the cap: Exchange + cheaper buy orders use the surplus above open orders' : '';
    setStatus('Paid packs OFF (market-only) · wallet ' + Math.round(bal).toLocaleString() + (fb != null && fb !== bal ? ' (' + Math.round(fb).toLocaleString() + ' free after open orders)' : '') + where, 'idle');
    if (aucSnipeImminent(t) || aucSnipeReturnPending(t)) return rnd(5000, 10000);   // v14.1.0: 5-10 s sleep while snipe return is imminent
    return rnd(20e3, 45e3);
  }
  // a sudden balance jump (a sale paid out, the daily claim) pulls the next market visits forward (2-5 min, at most once per 10 min)
  function windfallWake(now = Date.now()) {
    const b = balance(); if (b == null) return false;
    const p = S.wfWatch; S.wfWatch = { b, at: now };
    if (!p) return false;
    const rate = refillPerHour() > 0 ? refillPerHour() : 1200;
    if (!(b - p.b - rate * Math.max(0, now - p.at) / 3600e3 >= 300)) return false;
    if (S.wfWakeAt && now - S.wfWakeAt < 10 * 60e3) return false;
    S.wfWakeAt = now; S.mfPassAt = 0;
    mfShortenBackoff(now, { force: true });
    log('orbs jumped ' + Math.round(p.b).toLocaleString() + ' → ' + Math.round(b).toLocaleString() + ' (sale / claim) - next market visits moved up');
    return true;
  }
  // ───────────────────────── main loop (one action at a time) ─────────────────────────
  let wake = null;
  async function step() {
    try { nlSampleRegen(Date.now()); } catch (_) {}
    S.nextAt = 0; S.phase = null;
    if (OLD_HUDS.some((id) => document.getElementById(id))) return setStatus('An older GD auto script is running — disable it in Tampermonkey', 'bad'), 5000;
    if (inMaintenance()) return setStatus('Site maintenance — the page reloads itself when gachagd is back', 'idle'), 15000;
    // v9.5: Rules/TOS gate. Never ticked or clicked by the script; everything waits until you agree once on the site.
    if (agreeGate()) { S.agreeSeenAt = Date.now(); S.agreeHintAt = 0; return setStatus('Agree to Rules/TOS once: tick both boxes and press Continue in the site\'s Rules box. The opener never clicks it and is paused until then.', 'warn'), 3000; }
    if (S.agreeHintAt && Date.now() - S.agreeHintAt < 5 * 60e3) return setStatus('The site says you need to agree to its Rules/TOS — reload the page and accept once. The opener never clicks it.', 'warn'), 5000;
    if (!onHome()) {
      if (S.mktAway && cfg.running) { setStatus('Going back to Home after the Exchange…', 'work'); await goHome(); return 1500; }   // v10: we left Home ourselves, so we go back ourselves
      return setStatus('Go to the Home page to open packs', 'idle'), 3000;
    }
    if (S.signedOut || signedOutUi()) { if (S.signedOut) { cfg.running = false; save(); } return setStatus('Signed out — sign in, then press Start', 'bad'), 3000; }
    if (!cfg.running) return setStatus('Paused', 'idle'), 1000;
    const now = Date.now();
    if (now < S.downUntil) { S.nextAt = S.downUntil; return setStatus(`Site down (${S.downReason}) — retrying in ${fmtDur(S.downUntil - now)}`, 'bad'), 1000; }
    if (now < S.slowUntil) { S.nextAt = S.slowUntil; return setStatus(`Rate limited — retrying in ${fmtDur(S.slowUntil - now)}`, 'warn'), 1000; }
    if (!signedIn()) return setStatus('Waiting for sign-in…', 'idle'), 3000;
    if (S.inFlight) return setStatus('Waiting for the site…', 'work'), 1000;
    if (packDialog()) { await reveal(); return 1500; }
    { // v10.4: nightly rest. Inside the window nothing is opened, sold or bought and the cap guard does not apply; the clock alone ends it (also after a reload).
      const rg = restGate(Date.now());
      if (rg) {
        if (rg.claim) {
          const cp = await claimPhase(); if (cp) return cp;
          if (rg.preStart && S.rest) { S.rest.flushed = true; restSave(); return rnd(600, 1600); }
          if (S.rest) { S.rest.urgentAfter = Date.now() + 15 * 60e3; restSave(); }
        }
        if (tgtInit()) tgtRestMark();   // v10.5: the save carries over the rest; nothing is visited or bought during it
        if (S.rest && S.rest.state === 'resting') {
          const left = S.rest.endAt - Date.now(), bl = balance();
          setStatus('Resting — back around ' + fmtLocalTime(S.rest.endAt) + ' (' + fmtDur(left) + ') · resumes by itself · orbs ' + (bl == null ? '–' : bl.toLocaleString()), 'idle');
        }
        return rg.ms;
      }
    }
    { const bg = breakGate(Date.now()); if (bg) { if (onHome() && !otherDialog() && !S.inFlight) { const cp = await claimPhase(); if (cp) return cp; } return bg; } }   // v12.5.2: an away break no longer delays the daily Claim / Daily pack
    { const dr = dayRestActive(Date.now()); if (dr.active) { if (onHome() && !otherDialog() && !S.inFlight) { const cp = await claimPhase(); if (cp) return cp; } if (cfg.auctions !== false && cfg.sell && aucListDue(Date.now()) && !otherDialog() && !S.inFlight) { S.phase = { what: 'auction listing (daytime rest)', at: Date.now() }; const r = await maybeAuction(); if (r) return r; } setStatus('Daytime rest — ' + dr.why + ' (sitting still; auction seller allowed)', 'idle'); return rnd(15000, 30000); } }
    if (otherDialog()) return setStatus('Waiting — a site window is open', 'idle'), 1500;
    if (S.fails >= 3 && !S.downUntil) { siteDown(`${S.fails} failed opens in a row`); return 1000; }

    { const cp = await claimPhase(); if (cp) return cp; }

    S.phase = { what: 'the market/signed list', at: Date.now() };
    try { await maybeRefreshMarket(); } catch (e) { warn('market refresh', e); }
    S.phase = { what: 'your collection / wallet', at: Date.now() };
    try { await ensureFreshForOpen(); } catch (e) { warn('freshness check', e); }
    S.phase = { what: 'the collection sync', at: Date.now() };
    try { await maybeSyncCollection(); } catch (e) { warn('collection sync', e); }
    S.phase = { what: 'choosing a pack', at: Date.now() };

    tgtInit(); tgtOnChange();   // v11.6: an armed save is re-checked first on any balance / collection change
    tgtCheck();
    if (S.tgt && S.tgt.wake && cfg.market) { S.phase = { what: 'the Exchange (after the rest)', at: Date.now() }; const r = S.tgt.src === 'auction' ? await maybeAuction() : await maybeMarket(); if (r) return r; }
    if (cfg.sell) { const r = await maybeSell(); if (r) return r; }
    if (cfg.deepQuickSell !== false) { S.phase = { what: 'deep spare quick-sell', at: Date.now() }; const r = await maybeDeepQuickSell(); if (r) return r; }
    windfallWake();   // v12.6: a sale / claim jump moves the next market visits up
    mfShortenBackoff();   // v12.4: high spendable balance -> market visits come sooner
    ordWakeOnFunds();   // v12.5: the top order is funded -> visit within ~0.5-2 min
    if (cfg.auctions !== false && (cfg.market || cfg.sell) && (aucSnipeReturnPending(now) || aucSnipeImminent(now))) { S.phase = { what: 'scheduled auction snipe return', at: Date.now() }; const r = await maybeAuction(); if (r) return r; }   // v14.1.0: snipe return priority
    if (cfg.orders !== false) { S.phase = { what: 'rarity buy orders', at: Date.now() }; const r = await maybeOrders(); if (r) return r; }   // v12.4: buy orders first
    if (cfg.targetedOrders !== false && cfg.orders !== false) { S.phase = { what: 'targeted single-card buy orders', at: Date.now() }; const r = await maybeTargetedOrders(); if (r) return r; }
    { const A = async () => { if (cfg.auctions !== false && (cfg.market || cfg.sell)) { S.phase = { what: 'auctions', at: Date.now() }; return await maybeAuction(); } return 0; };
      const X = async () => { if (cfg.market) { S.phase = { what: 'the Exchange', at: Date.now() }; return await maybeMarket(); } return 0; };
      const mktSeq = sporadicOrder('mktTasks', ['A', 'X']);   // v13.0.0: never repeat the exact same secondary tab order twice in a row
      for (const k of mktSeq) { const r = await (k === 'A' ? A() : X()); if (r) return r; } }
    if (cfg.sellToBuyOrder !== false && cfg.sell !== false) { S.phase = { what: 'sell-to-buy-order arbitrage', at: Date.now() }; const r = await maybeSellToBuyOrder(); if (r) return r; }
    if (aucLiveInit() && S.aucLive.endsAt - aucNow() > -5 * 60e3) {   // v10.6: never open paid packs while an auction bid is live
      setStatus('Auction bid live on ' + S.aucLive.name + ' (' + S.aucLive.amount.toLocaleString() + ') — paid opens paused', 'work');
      return rnd(8000, 15000);
    }
    if (tgtBlocksOpen()) {   // v10.5: saving for an Exchange listing — no paid opens until it is bought or the save is stopped
      const t = S.tgt, b = balance(), need = tgtNeed(t), eta = b == null ? 0 : orbEta(need);
      S.nextAt = t.fundedAt ? (S.mktNextAt || 0) : (eta ? Date.now() + eta : 0);
      setStatus('Saving for ' + t.name + ' on the Exchange (' + t.price.toLocaleString() + ' orbs, ' + t.ppo.toFixed(2) + ' pts/orb) · ' + (b == null ? '–' : b.toLocaleString()) + '/' + need.toLocaleString() + (t.fundedAt ? ' · buying on the next Exchange visit' + (S.mktNextAt > Date.now() ? ' (in ~' + fmtDur(S.mktNextAt - Date.now()) + ')' : '') : ''), 'idle');
      return rnd(8000, 15000);
    }
    if (paidPacksOff()) return await marketOnlyStep();   // v12.6: paid packs OFF (default) - never open a pack for orbs, even at the cap

    if (!S.colKnown && !(nearCap() && Date.now() - (S.bootAt || Date.now()) > 5 * 60e3)) {   // v10.6.1: the pick would assume no copies owned
      return setStatus('Reading your collection before the first paid open…', 'work'), rnd(3000, 5000);
    }
    const pick = refreshPick();
    const bal = balance();
    if (bal == null) return setStatus('Reading wallet…', 'idle'), 2000;
    const decision = saveForDecision({
      mode: cfg.mode, saveForSigned: cfg.mode === 'points' ? false : cfg.saveForSigned !== false,
      saveMaxMs: (Number(cfg.saveMaxHours) || 6) * 3600e3, saveStartedAt: S.saveStartedAt,
      pick, bal, reserve: cfg.reserve, wallet: S.wallet, now: Date.now(),
    });
    S.decision = decision;
    let pk = packInfo(pick.id) || packInfo(DEFAULT_PACK);
    if (decision.action === 'save') {
      S.saveStartedAt = decision.startedAt;
      S.saveSkipNote = '';
      const eta = orbEta(decision.need);
      S.nextAt = eta ? Date.now() + eta : 0;
      setStatus(decision.chase
        ? `CHASE: ${decision.card.name} — saving for ${decision.packName} (${decision.have}/${decision.need})`
        : `Saving for ${decision.packName} (${decision.have}/${decision.need}) — ${decision.card.name} ready`, 'idle');
      return eta ? Math.max(2000, Math.min(eta / 3, 30e3)) + rnd(0, 1500) : rnd(4000, 8000);
    }
    if (decision.action === 'unreachable') {
      S.saveStartedAt = 0;
      pk = ptsFallbackPack();
      S.saveSkipNote = `Can't reach ${decision.packName} (${decision.need}) in ${fmtDur(decision.waitMs)} (have ${decision.have}, cap ${S.wallet?.cap ?? '—'}) — back to ${pk.name}`;
      log(S.saveSkipNote);
    } else if (decision.action === 'timeout' || decision.action === 'fallback') {
      S.saveStartedAt = 0;
      pk = ptsFallbackPack();
      S.saveSkipNote = decision.action === 'timeout'
        ? `Gave up saving for ${decision.packName} after ${fmtDur(decision.waitMs)} — back to ${pk.name}`
        : '';
      if (S.saveSkipNote) log(S.saveSkipNote);
    } else {
      S.saveStartedAt = 0;
      if (decision.reason === 'no-chase' || decision.reason === 'affordable') S.saveSkipNote = '';
    }
    // signed picks (chase list / ready signed EV) are never held back by the points floor
    const signedPick = pk.id === pick.id && !pick.pointsPick && !!(pick.chase || (pick.ev && pick.ev.eCount > 0));
    if (!signedPick && S.ptsChoice && S.ptsChoice.floorStop) {
      const b = S.ptsChoice.best;
      const note = `EV floor: best real ${(S.ptsChoice.bestPts ?? b.perOrb).toFixed(3)} pts/orb < ${EV_FLOOR} — paid opens paused (free packs still claimed)`;
      if (S.floorNote !== note) warn(note + ' | ' + fmtEvTable(S.evRows || []));
      S.floorNote = note;
      return setStatus(note, 'warn'), rnd(50e3, 70e3);
    }
    S.floorNote = '';
    // points mode (and any pointsPick): never open a worse-ratio pack just because it fits; wait if the leftover pack is too far below the best
    if ((cfg.mode === 'points' || pick.pointsPick) && !signedPick) {
      const spend = chooseAffordablePack(S.evRows, bal, Number(cfg.reserve) || 0, { etaOf: orbEta, atCap: nearCap() });
      if (spend && spend.action === 'wait') {
        S.nextAt = spend.need && orbEta(spend.need) ? Date.now() + orbEta(spend.need) : 0;
        const eta = S.nextAt ? S.nextAt - Date.now() : 0;
        setStatus(`Waiting for orbs · ${bal}/${spend.need} for ${spend.best.name} (${spend.best.ptsPerOrb.toFixed(3)} pts/orb); cheaper packs are more than ${Math.round(SWITCH_MARGIN * 100)}% worse`, 'idle');
        return eta ? Math.max(3000, Math.min(eta / 3, 60e3)) + rnd(0, 2000) : rnd(8000, 12000);
      }
      if (spend && spend.row) pk = packInfo(spend.row.id) || pk;
    }
    const need = pk.price + (Number(cfg.reserve) || 0);
    // v10: right after an update the pick can only rest on estimates. Give the cheapest pack lists up to 150 s to load first (unless the wallet is near the cap), then open anyway.
    if (S.crawling && !nearCap() && Date.now() - (S.crawlStartedAt || 0) < FIRST_ODDS_WAIT_MS) {
      const row = (S.evRows || []).find((r) => r.id === pk.id);
      if (row && row.src !== 'odds') {
        const left = FIRST_ODDS_WAIT_MS - (Date.now() - (S.crawlStartedAt || 0));
        return setStatus(`Reading pack odds before the first open — ${String(S.crawlNote || '').replace(/ — in the background.*$/, '')} · opening with estimates in ${fmtDur(left)} at the latest`, 'work'), rnd(4000, 6000);
      }
    }
    if (!packBtn(pk.name)) return setStatus(`${pk.name} isn't in the pack carousel`, 'warn'), 5000;
    if (bal >= need && mfCapImminent()) { const sw = await capSweep(); if (sw && sw.bought) return rnd(1500, 3500); }   // v12.6: one capped market sweep before any paid pack at the cap
    const pbal = packBal(balance() ?? bal);   // v12.6: open buy orders are still in the wallet - packs spend only the rest
    if (bal >= need && !(pbal >= need)) { setStatus('Open buy orders keep ' + Math.round((ordCommitted() || 0)).toLocaleString() + ' orbs for their fills - packs use only the rest · ' + Math.round(pbal).toLocaleString() + '/' + need, 'idle'); return rnd(20e3, 40e3); }
    batchEnd(pbal, need);
    if (pbal >= need && !signedPick && (cfg.mode === 'points' || pick.pointsPick)) { const dh = dealHold(pbal, need); if (dh) return dh; const bw = batchGate(dealExcess(pbal), need); if (bw) return bw; }   // v12: deal buffer first   // v11.4: paid opens in sessions
    if (pbal >= need && !mfCapImminent()) { const mfw = await mfPassBeforePacks(); if (mfw) return mfw; }   // v12.5: a hold for buy orders waits instead of opening packs   // v12.4: market first (orders -> auction snipes -> Exchange); packs get the leftovers
    if (pbal >= need) { logDecision(pk, pick, decision); const r = await open(pk); return r === 'ok' ? openPaceDelay(pk) : r === 'failed' ? 1000 : 3000; }
    const eta = orbEta(need);
    S.nextAt = eta ? Date.now() + eta : 0;
    setStatus(`Waiting for orbs · ${bal}/${need} for ${pk.name}`, 'idle');
    return eta ? Math.max(3000, Math.min(eta / 3, 60e3)) + rnd(0, 2000) : rnd(8000, 12000);
  }
  // v11.4: spend in sessions. The wallet refills 1,200 orbs/h and a pack costs 75, so opening the moment a pack is affordable meant one open every ~3.75 min, all day, on the dot.
  // Now the wallet is allowed to fill to a random 3-8 packs but never more than about 30 min of income (so a 600-orb pack cannot create a 2 h wait), and not right after an away break (never more than 50% of the cap, never above the cap-guard line), then those packs are opened back to back at the normal
  // 1.5-4 s pace until the wallet cannot pay the next one. No orbs are lost (the wallet stays far below the cap, and the cap guard / boosted odds / signed urgency skip this), and the
  // pack choice is unchanged. A larger resting balance also lets cheap Exchange listings be bought without saving for them.
  // pure: may the daily Claim be pressed? waited = ms since the button became usable, delay = its random wait
  // v11.6: it fits (lands at or under cap - 150 = 4,850) -> claim now. It does not fit: never before 20 min; after that keep holding WHILE the wallet is being spent down (at most hardMs,
  // so the day's claim is never lost); if nothing is being spent, claim anyway - the caller logs any claim that lands over 4,850.
  function claimMayProceed(waited, delay, bal, amt, cap, spending, hardMs = 3 * 3600e3) {
    if (waited < delay) return false;
    return true;   // v12.0.2: the claim (and card sales) can push the wallet past 5,000 - the cap only stops passive regen, so never hold the claim
    if (waited < 20 * 60e3) return false;
    return !(spending && waited < hardMs);
  }
  // v11.5 fix: the burst flag must end as soon as the wallet cannot pay the next pack (batchGate is only reached when it can), otherwise batching never re-arms
  function batchEnd(bal, need) { if (S.burst && !(bal >= need)) { S.burst = false; S.batchTarget = 0; } }
  function batchGate(bal, need) {
    if (cfg.humanPace === false || cfg.batchOpens === false) return 0;
    if (S.skipBatch) { S.skipBatch = false; S.burst = true; return 0; }   // v11.6: an away break just ended - open now, so break + batch wait never stack
    if (S.burst) { if (bal >= need) return 0; S.burst = false; S.batchTarget = 0; }
    if (nearCap() || oddsBoosted() || (!(cfg.mode === 'points' || (S.pick && S.pick.pointsPick)) && isSignedPickUrgent()) || S.tgt || S.crawling) { S.burst = true; return 0; }
    const rateH = refillPerHour() > 0 ? refillPerHour() : 1200;   // v11.6: the extra wait is capped by TIME - about 30 min of income at any pack price
    if (!(S.batchTarget > 0)) S.batchTarget = Math.round(Math.max(need, Math.min(need * rnd(3, 8), rateH * 0.5)));
    const lim = Math.floor(Math.min(capGuardLine(), orbCap() * 0.5));
    const target = Math.max(need, Math.min(S.batchTarget, lim));
    if (bal >= target) { S.burst = true; log('opening a batch (' + Math.floor(bal / need) + ' packs\' worth in the wallet)'); return 0; }
    const rate = refillPerHour(), eta = rate > 0 ? ((target - bal) / rate) * 3600e3 : 0;
    S.nextAt = eta ? Date.now() + eta : 0;
    setStatus('Letting orbs build up for the next batch · ' + bal.toLocaleString() + '/' + target.toLocaleString() + (eta ? ' · about ' + fmtDur(eta) : ''), 'idle');
    return eta ? Math.max(5000, Math.min(eta / 3, 60e3)) + rnd(0, 3000) : rnd(8000, 12000);
  }
  // v12: deal buffer. Packs spend only the orbs above a held buffer (random 1,500-2,500, re-drawn every 45-120 min), raised to fund the cheapest
  // gate-passing buy order the wallet can't place yet (buy orders were 1.35 pts/orb vs 0.39 for packs). Never above the cap-guard line - 300 or 4,550,
  // and skipped near the cap / boosted odds / signed urgency, so the cap guard, nightly rest and claim logic are unchanged (0 orbs lost in the 72 h sim).
  function ordPendingNeed() {
    let need = 0;
    try { if (cfg.orders !== false) for (const row of ordPlan()) { const v = row.v; if (!row.ok && v && v.ppo >= v.need && /reserve|balance/i.test(v.why || '')) { const n = row.price + ordKeep(); if (!need || n < need) need = n; } } } catch (_) {}
    return need;
  }
  // ───── v12.1 windfall: orbs above the regen-filled part (sale proceeds, the daily claim) are kept for Exchange / order / Buy-now deals; packs get
  // regen overflow only. They go to packs after 36 h with no deal using them. The 6,000 per-card limit grows by the windfall (≤ 60,000).
  const WINDFALL_IDLE_MS = 36 * 3600e3, MKT_WINDFALL_MAX = 60000, WF_LS = 'gdao:wf:v1';
  function windfall(bal = balance()) { if (bal == null) return 0; const rb = regenBal(bal); return Math.max(0, bal - (rb == null ? bal : rb)); }
  function windfallHeld(bal = balance(), now = Date.now()) {
    if (cfg.dealBuffer === false) return 0;
    const w = windfall(bal);
    if (S.wfSince == null) { try { S.wfSince = Number(localStorage.getItem(WF_LS)) || 0; } catch (_) { S.wfSince = 0; } }
    const set = (v) => { S.wfSince = v; try { localStorage.setItem(WF_LS, String(v)); } catch (_) {} };
    if (w < 300) { if (S.wfSince) set(0); return 0; }
    if (!S.wfSince) set(now);
    return now - S.wfSince > WINDFALL_IDLE_MS ? 0 : w;
  }
  function mktPerBuyMax(bal = balance()) { return Math.max(MKT_PER_BUY_MAX, Math.min(MKT_WINDFALL_MAX, MKT_PER_BUY_MAX + windfall(bal))); }
  function dealBuf(now = Date.now()) {
    // v12.1: the buffer sits just under the cap-guard line (was a random 1,500-2,500): packs open on regen overflow, everything below is kept for deals
    if (!S.dealBuf || now > S.dealBuf.until) S.dealBuf = { v: Math.round(cfg.dealBufLegacy ? rnd(1500, 2500) : capGuardLine(now) - rnd(250, 450)), until: now + rnd(45, 120) * 60e3 };
    let v = S.dealBuf.v;
    const on = ordPendingNeed(); if (on > v) v = on;
    return Math.max(0, Math.min(v, capGuardLine(now) - 300, orbCap() * 0.97 - 300));
  }
  // v12: the daily Claim is usable but would land over 4,850 -> no buffer, no batch wait, no break: spend down so it fits
  const claimPressure = () => false;   // v12.0.2: the claim is not limited by the cap, so no spend-down is needed before it
  const dealExcess = (bal) => (cfg.dealBuffer === false || bal == null || claimPressure(bal) || nearCap() ? (bal == null ? bal : bal - windfallHeld(bal)) : bal - dealBuf() - windfallHeld(bal));
  // v12.3 (David 12:31 AM): say what the hold is saving for - the open order waiting for a fill, the next planned order, a saved target, or the best deal at the bar
  function dealHoldTarget() {
    try {
      const best = mktBestPts(), need = best > 0 ? mktNeedPpo(best) : 0, bar = need > 0 ? '≥ ' + need.toFixed(2) + ' pts/orb' : 'a good pts/orb rate (bar not known yet)', parts = [];
      const m = S.mine;
      if (m && !m.bad && Array.isArray(m.open)) for (const o of m.open) {
        if (!o || o.side !== 'buy') continue;
        const s2 = ordSpecOf(o), sp = s2 && ORD_SPECS.find((y) => ordSpecMatch(s2, y)); if (!sp) continue;
        const q = Number(o.qty), f = Number(o.filled) || 0, p = Number(o.price); if (!(q > f) || !(p > 0)) continue;
        const sc = ordScore(sp);
        parts.push('open ' + RLAB[sp.rarity] + ' ' + (sp.combo || 'standard') + ' buy order at ≤ ' + p.toLocaleString() + ' (' + (q - f) + ' left, still in the wallet until it fills - packs never spend it): ~' + Math.round(sc).toLocaleString() + ' pts each, ' + (sc / p).toFixed(2) + ' pts/orb');
      }
      let nx = null;
      if (cfg.orders !== false) for (const row of ordPlan()) {
        const v = row.v; if (!v || !(v.ppo >= v.need) || ordOpenFor(row.sp)) continue;
        if (/already open|stale|unknown|cancelled/i.test(v.why || '')) continue;
        if (!nx || v.ppo > nx.v.ppo) nx = row;
      }
      if (nx) { const sc = ordScore(nx.sp), q = Math.max(1, nx.qty || 1); parts.push('next: ' + RLAB[nx.sp.rarity] + ' ' + (nx.sp.combo || 'standard') + ' buy order at the ' + nx.price.toLocaleString() + ' fill line × ' + q + ' = ' + (nx.price * q).toLocaleString() + ' orbs: ~' + Math.round(sc).toLocaleString() + ' pts each, ' + (sc / nx.price).toFixed(2) + ' pts/orb'); }
      if (S.tgt) parts.push('saved target: ' + S.tgt.name + ' at ' + Number(S.tgt.price).toLocaleString() + ' (~' + Math.round(S.tgt.marg || 0).toLocaleString() + ' pts, ' + Number(S.tgt.ppo || 0).toFixed(2) + ' pts/orb)');
      if (!parts.length) return 'best Exchange / auction deal at ' + bar + ' (no buy order planned right now)';
      return parts.join(' · ') + ' · or any Exchange / snipe at ' + bar;
    } catch (_) { return 'Exchange / buy-order / auction deals'; }
  }
  function dealHold(bal, need) {
    if (cfg.dealBuffer === false || bal == null) return 0;
    if (nearCap() || oddsBoosted() || (!(cfg.mode === 'points' || (S.pick && S.pick.pointsPick)) && isSignedPickUrgent())) return 0;   // regen at the guard: packs spend the regen part
    if (claimPressure(bal)) return 0;   // the daily Claim is waiting: spend the buffer down so the claim lands under 4,850
    const buf = dealBuf(), wf = windfallHeld(bal);
    if (bal - wf - need >= buf) return 0;
    const rate = refillPerHour(), eta = rate > 0 ? ((buf + need + wf - bal) / rate) * 3600e3 : 0;
    S.nextAt = eta ? Date.now() + eta : 0;
    setStatus('Holding ' + Math.round(buf).toLocaleString() + (wf > 0 ? ' + ' + Math.round(wf).toLocaleString() + ' sale/claim' : '') + ' orbs back from packs (a buffer under the cap-guard line, not the price of one card). Best use: ' + dealHoldTarget() + ' · packs use only the orbs above it · ' + bal.toLocaleString() + '/' + Math.round(buf + need).toLocaleString(), 'idle');
    return eta ? Math.max(5000, Math.min(eta / 3, 60e3)) + rnd(0, 3000) : rnd(8000, 12000);
  }
  // v9.5.1: Retry button — drops every wait/cooldown so the next check runs immediately (no clicks on the site, no extra requests beyond the normal checks)
  function retryNow() {
    log('retry pressed — clearing waits');
    if (S.crawling && Date.now() - (S.crawlStartedAt || 0) > 60e3) { S.crawlGen = (S.crawlGen || 0) + 1; S.crawling = false; }
    S.crawlRetryAt = 0; S.colRetryAt = 0; S.colFetching = false; S.marketRetryAt = 0; S.signedLoading = false;
    S.downUntil = 0; S.slowUntil = 0; S.fails = 0; S.agreeHintAt = 0; S.crawlNote = '';
    setStatus('Retrying…', 'work'); wake?.();
  }
  // ───────────────────────── v11.5 watchdog ─────────────────────────
  // The loop is one `for(;;){ await step(); sleep }`: a single await that never settles (a request that never answers, a dialog that never closes, a page the script
  // cannot leave) froze it silently, and S.inFlight / S.claiming / the interlock arms stayed set. This checks every 15 s, logs WHY, and recovers without any extra request:
  //   - a loop pass running > 12 min (45 min during an auction bid / Exchange visit) → reset the flags and start a fresh loop (the old pass exits when it returns)
  //   - an open request unanswered for 3 min → clear S.inFlight
  //   - a "stuck" status (Waiting for the site / a site window is open / not on Home / Reading … / error) for 10 min → close the stray dialog, go Home, or clear the waits;
  //     after two recoveries and 30 min → one page reload (at most 2 per 6 h, never at the Rules gate / signed out / paused)
  // It also logs when the browser throttles this tab's timers (a hidden tab's timers are slowed: Chrome runs them about once a minute after 5 min hidden, Firefox clamps them to >= 1 s and adds a CPU-budget throttle, so every short sleep stretches).
  const WD_STUCK_RE = /^(Waiting for the site|Waiting — a site window|Go to the Home page|Going back to Home|Reading your collection|Reading wallet|Reading pack odds|Hit an error|Waiting for sign-in)/;
  const WD_LONG_RE = /^(Bidding on|Outbid on|Auction bid live|Checking|Next duplicate)/;
  S.wd = { stepAt: 0, inStep: false, tick: Date.now(), stuckSince: 0, stuckRecoveries: 0, inFlightSince: 0, recoveries: 0, lastRecoveryAt: 0, lateTicks: 0, lastLateLog: 0, lateWakes: 0 };
  let loopGen = 0;
  // pure decision: w = watchdog state, s = {running, agree, signedOut, maintenance, inFlight, status, longOp}
  function wdDecide(w, now, s) {
    const none = { act: 'none' };
    if (!s.running || s.agree || s.signedOut || s.maintenance) { w.stuckSince = 0; w.stuckRecoveries = 0; w.inFlightSince = 0; return none; }
    if (s.inFlight > 0) { if (!w.inFlightSince) w.inFlightSince = now; } else w.inFlightSince = 0;
    const stepMin = (now - w.stepAt) / 60e3;
    if (w.inStep && stepMin > (s.longOp ? 45 : 12)) return { act: 'restart-loop', why: 'one loop pass has been running for ' + Math.round(stepMin) + ' min' };
    if (w.inFlightSince && now - w.inFlightSince > 3 * 60e3) return { act: 'clear-inflight', why: 'an open request has not answered for ' + Math.round((now - w.inFlightSince) / 60e3) + ' min' };
    if (WD_STUCK_RE.test(s.status || '')) { if (!w.stuckSince) { w.stuckSince = now; w.stuckRecoveries = 0; } } else { w.stuckSince = 0; w.stuckRecoveries = 0; return none; }
    const d = now - w.stuckSince;
    if (d < 10 * 60e3 || now - (w.lastRecoveryAt || 0) < 5 * 60e3) return none;
    const why = 'stuck on "' + String(s.status).slice(0, 60) + '" for ' + Math.round(d / 60e3) + ' min';
    if (w.stuckRecoveries >= 2 && d > 30 * 60e3) return { act: 'reload', why };
    if (/site window/.test(s.status)) return { act: 'close-dialog', why };
    if (/Home/.test(s.status)) return { act: 'go-home', why };
    return { act: 'retry', why };
  }
  function wdDiag() {
    try {
      return ['tab=' + (document.visibilityState || '?'), 'status="' + String(S.status).slice(0, 70) + '"', 'inFlight=' + S.inFlight, 'packDialog=' + !!packDialog(), 'otherDialog=' + !!otherDialog(), 'onHome=' + !!onHome(),
        'colKnown=' + !!S.colKnown, 'mktAway=' + !!S.mktAway, 'aucBusy=' + !!S.aucBusy, 'phase=' + ((S.phase && S.phase.what) || '-'), 'lastOpen=' + (S.lastOpenAt ? Math.round((Date.now() - S.lastOpenAt) / 60e3) + ' min ago' : 'never')].join(' ');
    } catch (e) { return 'diag failed'; }
  }
  function wdTick() {
    const now = Date.now(), w = S.wd, gap = now - w.tick; w.tick = now;
    if (gap > 75e3) { w.lateTicks++; if (now - w.lastLateLog > 10 * 60e3) { w.lastLateLog = now; warn('timers ran ' + Math.round(gap / 1000) + ' s late (tab ' + (document.visibilityState || '?') + '): the browser is throttling this tab, so opens slow down until it is visible again'); } }
    const s = { running: !!cfg.running, agree: agreeGate(), signedOut: !!S.signedOut, maintenance: inMaintenance(), inFlight: S.inFlight, status: S.status, longOp: !!S.aucBusy || WD_LONG_RE.test(S.status || '') };
    const d = wdDecide(w, now, s); if (d.act === 'none') return d;
    w.recoveries++; w.stuckRecoveries = (w.stuckRecoveries || 0) + 1; w.lastRecoveryAt = now;
    warn('watchdog: ' + d.why + ' → ' + d.act + ' · ' + wdDiag());
    S.wd.tok = S.wd.gen;   // v11.6: the watchdog's own actions run as the current generation
    if (d.act === 'clear-inflight') { S.inFlight = 0; w.inFlightSince = 0; retryNow(); }
    else if (d.act === 'close-dialog') { closeMktDialogs().then(() => closeViewer()).catch(() => {}); retryNow(); }
    else if (d.act === 'go-home') { goHome().catch(() => {}); retryNow(); }
    else if (d.act === 'retry') { retryNow(); }
    else if (d.act === 'restart-loop') {
      S.inFlight = 0; S.claiming = false; S.selling = false; S.sellArm = null; S.sellNowArm = null; S.ordArm = null; S.cancelArm = null; S.aucBidArm = null; S.aucBuyArm = null; S.aucListArm = null; S.aucBusy = false; S.colFetching = false;
      w.inStep = false; loopGen++; S.wd.gen = loopGen; S.wd.tok = loopGen;   // v11.6: retire the stuck pass first (its next sleep / click / request aborts)
      closeMktDialogs().catch(() => {}); retryNow(); const ng = loopGen; setTimeout(() => loop(ng), 500);
    } else if (d.act === 'reload') {
      const k = 'gdao:wdreload'; let a = [];
      try { a = JSON.parse(sessionStorage.getItem(k) || '[]').filter((t) => now - t < 6 * 3600e3); } catch (_) {}
      if (a.length >= 2) { warn('watchdog: reload limit reached (2 per 6 h) — not reloading'); return d; }
      a.push(now); try { sessionStorage.setItem(k, JSON.stringify(a)); } catch (_) {}
      location.reload();
    }
    return d;
  }
  async function loop(gen) {
    if (gen === undefined) gen = ++loopGen;   // a newer loop() call retires the older one
    if (gen !== loopGen) return;
    S.wd.gen = gen;
    for (;;) {
      if (gen !== loopGen) return;
      S.wd.tok = gen;   // v11.6: this pass runs under the current generation token
      let ms = 2000;
      S.loopStarted = true;
      S.wd.inStep = true; S.wd.stepAt = Date.now();
      try { ms = await step(); } catch (e) { if (e === PASS_ABORT) return; warn('step error', e); ms = 5000; setStatus('Hit an error — retrying: ' + String(e && e.message || e).slice(0, 80), 'warn'); }
      S.wd.inStep = false;
      if (gen !== loopGen) return;
      S.phase = null;
      paint();
      const t1 = Date.now();
      await new Promise((r) => { wake = r; setTimeout(r, ms); });
      if (gen === loopGen) S.wd.tok = gen;
      const woke = Date.now() - t1;
      if (woke > ms + 120e3) { S.wd.lateWakes++; warn('loop woke ' + Math.round((woke - ms) / 1000) + ' s later than asked (tab ' + (document.visibilityState || '?') + ') — timers are being throttled or the tab was asleep'); }
    }
  }

  // ───────────────────────── HUD ─────────────────────────
  let hud = null, lastLogged = '';
  function setStatus(msg, tone = 'idle') {
    S.status = msg; S.tone = tone;
    const key = msg.replace(/\d+m \d+s|\d+h \d+m|\d+s\b|\d+\/\d+/g, '#');
    if (key !== lastLogged) { lastLogged = key; log('status:', msg); }
    paint();
  }
  function fillHuntTargets() {
    const sel = hud?.querySelector('[data-c="huntTarget"]'); if (!sel) return;
    const now = Date.now();
    const seen = new Set();
    const opts = [['', 'Any in-stock signed card']];
    for (const e of S.signedList || []) {
      const key = e.card?.key; if (!key || seen.has(key)) continue;
      seen.add(key);
      const when = entryLive(e, now) ? `${e.left}/${e.of} left` : (e.from ? new Date(e.from).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric' }) : 'upcoming');
      opts.push([key, `${e.card.name} · ${when}`]);
    }
    if (cfg.huntTarget && !seen.has(cfg.huntTarget)) opts.push([cfg.huntTarget, cfg.huntTarget]);
    const html = opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
    if (sel.innerHTML !== html) sel.innerHTML = html;
    sel.value = cfg.huntTarget;
  }
  // ───────────────────────── v9 panel ─────────────────────────
  const DIFF_ORDER = ['Easy', 'Medium', 'Hard', 'Insane', 'Extreme', 'Unrated', 'Impossible'];
  const DIFF_COLOR = { Easy: '#3fb6ff', Medium: '#5ad19a', Hard: '#ff8a2b', Insane: '#ff5a8a', Extreme: '#b48cff', Unrated: '#7aa2ff', Impossible: '#f6c343' };
  const POS_LS = 'gdao:hudpos';
  const TAB_LS = 'gdao:tab:v13';
  function getActiveTab() {
    try { const t = localStorage.getItem(TAB_LS); return t === 'controls' || t === 'log' ? t : 'overview'; } catch (_) { return 'overview'; }
  }
  function setActiveTab(t) {
    try { localStorage.setItem(TAB_LS, t); } catch (_) {}
  }
  function aucSnipeDiagLine() {   // v13.3.5
    try {
      const d = aucDay(), b = balance(), held = ordReserveStrict();
      const reg = b == null ? null : regenBal(b), nonReg = b == null ? 0 : Math.max(0, b - (reg == null ? b : reg));
      const ceilMax = cfg.aucSnipeAll !== false ? Math.max(AUC_CEIL_MAX, Math.min(AUC_CEIL_NONREG_MAX, nonReg)) : AUC_CEIL_MAX;
      const nx = S.aucNextAt ? fmtLocalTime(S.aucNextAt) : '-';
      return `Auction Sniper: ${cfg.aucSnipeAll !== false ? 'ON' : 'OFF'} · floor ${dynNormalFloor().toFixed(2)} pts/orb · today ${d.wins || 0}/${AUC_SNIPE_DAY_WINS} wins, ${(d.orbs || 0).toLocaleString()}/${AUC_SNIPE_DAY_ORBS.toLocaleString()} orbs · close window 90-120 s · single-bid ceiling cap ${ceilMax.toLocaleString()} (non-regen ${Math.round(nonReg).toLocaleString()}) · strict order reserve ${held == null ? '?' : Math.round(held).toLocaleString()} (>=1.55 largest-order) · leg-icon keep ${Math.round(aucOrderKeep(AUC_SNIPE_MIN_PPO)).toLocaleString()} · next auction check ${nx}`;
    } catch (_) { return 'Auction Sniper: ?'; }
  }
  function coordDiagLine(now = Date.now()) {
    try {
      const p = orbPressure(now), fl = dynNormalFloor(now), liRes = legIconReserve(now);
      const gates = [];
      if (liRes > 0) gates.push('leg-icon reserve ' + Math.round(liRes).toLocaleString() + 'o');
      const tWhy = tboCorePendingWhy(now);
      if (tWhy) gates.push('sweeper: ' + tWhy);
      const exWhy = exLegIconSkip(now);
      if (exWhy) gates.push('ex-paused');
      const tiers = ['leg-icon', 'em-leg-fa', 'em-leg-holo'].map((id) => {
        const sp = ORD_SPECS.find((q) => q.id === id);
        return sp ? id + '@' + ordLine(sp) + 'o' : '';
      }).filter(Boolean).join(', ');
      return 'Coordinator: pressure ' + Math.round(p * 100) + '% | dynFloor ' + fl.toFixed(2) + '/O | gate ' + (gates.length ? gates.join('; ') : 'open') + ' | tboMax ' + tboMaxOpen(now) + ' | lines ' + tiers;
    } catch (_) { return 'Coordinator: -'; }
  }
  function consistencyDiagLine(now = Date.now()) {
    try {
      const v = ordSeen(), dk = new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
      const fills24 = (v.fills || []).filter((x) => now - x[0] < 24 * 3600e3).reduce((a, x) => a + (x[2] || 1), 0);
      const lats = Object.values(v.lat || {}).flat().filter((x) => now - x[0] < 24 * 3600e3).map((x) => x[1]).sort((a, b) => a - b);
      const medM = lats.length ? Math.round(lats[Math.floor(lats.length / 2)] / 60e3) + 'm' : '-';
      const dryM = v.lastFill > 0 ? Math.round((now - v.lastFill) / 60e3) + 'm' : '-';
      const canc = v.cancels[dk] || 0, ob = stats.ordOutbidRecovered || 0;
      return 'Consistency: 24h fills ' + fills24 + ' (med ' + medM + ') | dry ' + dryM + ' | cancels ' + canc + '/' + ORD_CANCEL_DAY_MAX + ' (outbid recovered ' + ob + ') | bookTTL ' + Math.round(ORD_BOOK_TTL / 60e3) + 'm';
    } catch (_) { return 'Consistency: -'; }
  }
  function dqsCopyFallback(txt) {
    try {
      const ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      ta.remove();
    } catch (_) {}
  }
  function copyDiagText() {
    try {
      const now = Date.now();
      const bal = balance(), reg = typeof regenBal === 'function' ? regenBal() : bal;
      const openOrd = S.mine && Array.isArray(S.mine.open) ? S.mine.open.filter((o) => o && o.side === 'buy' && (o.status === undefined || o.status === 'open')).length : '?';
      const aucOpenN = aucMyOpenCount(), aucOpen = aucOpenN == null ? '?' : aucOpenN;
      const lB = typeof ledBreakdown === 'function' ? ledBreakdown() : null, lO = lB && lB.d && lB.d.orbs ? lB.d.orbs : null;
      const d = lB ? { pts: lB.gain != null ? lB.gain : (lB.rows || []).reduce((a, r) => a + (r.pts || 0), 0), loss: 0, spent: lO ? (lO.packs || 0) + (lO.exchange || 0) + (lO.buynow || 0) + (lO.aucwin || 0) + (lO.orders || 0) + (lO.fees || 0) : 0 } : null;
      const lines = [
        `GachaGD Auto v${SCRIPT_VERSION} (${VIA_LOADER ? 'loader' : 'standalone'})`,
        `Wallet: ${bal != null ? bal.toLocaleString() : '?'} orbs (regen ~${reg != null ? reg.toLocaleString() : '?'}/5,000) | Reserve: ${cfg.reserve}`,
        coordDiagLine(),
        consistencyDiagLine(),
        `Status: ${S.status || '-'} | Running: ${!!cfg.running} | PaidPacks: ${cfg.noPaidPacks === false ? 'ON' : 'OFF'}`,
        `Buy Orders: ${openOrd} open | Primary: ${ordPrimarySpec()?.id || '-'} | Secondary: ${ordSecondarySpec()?.id || '-'}`,
        `Auctions: ${aucOpen}/4 open`,
        `Deep Quick-Sell: ${cfg.deepQuickSell !== false ? 'ON' : 'OFF'} | Today: ${dqsDay().copies}/${dqsDailyMaxCopies()} sold (${dqsDay().sessions}/${dqsMaxSessions()} sessions), +${dqsDay().orbs.toLocaleString()} orbs, +${Math.round(dqsDay().net).toLocaleString()} net pts | ${dqsStatusShort()}`,
        liqDiagLine(now),
        bookTelemetryDiagLine(now),
        `Set Cascade: ${cfg.setCascade !== false ? 'ON' : 'OFF'} | Targeted Orders: ${cfg.targetedOrders !== false ? 'ON' : 'OFF'} (${tboStatusShort()}) | Auction Sniper ≥${dynNormalFloor().toFixed(2)}: ${cfg.aucSnipeAll !== false ? 'ON' : 'OFF'} | Legendary Icon only: ${cfg.legIconOnly !== false ? 'ON' : 'OFF'} | Tier Learn: ${cfg.tierLearn !== false ? 'ON' : 'OFF'}`,
        ...tlDiagLines(),
        ...tboDiagLines(),
        aucSnipeDiagLine(),
        sboDiagLine(),
        trophyDiagLine(),
        `Night Rest: ${nightRestSummary()}`,
        `Day Rest: ${dayRestSummary()}`,
        ovfDiagLine(),
        ovfHoursDiagLine(),
        nlDiagLine(),
        ...(d ? [`Today: net ${Math.round((d.pts || 0) - (d.loss || 0)).toLocaleString()} pts, ${Math.round(d.spent || 0).toLocaleString()} orbs spent`] : []),
        `Generated: ${new Date().toLocaleString('en-US', { timeZone: 'America/New_York', hour12: false })} ET`,
        `Recent log:`,
        ...(S.uiLog || []).slice().sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 12).map((e) => `  [${new Date(e.t).toTimeString().slice(0, 8)}][${e.cat}] ${e.msg}`),
        ...qsDiagLines()
      ];
      const txt = lines.join('\n');
      // v14.3.3: if the async clipboard write is refused (document not focused), copy synchronously so the clipboard never keeps an older snapshot.
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => { dqsCopyFallback(txt); });
        else dqsCopyFallback(txt);
      } catch (_) { dqsCopyFallback(txt); }
      return txt;
    } catch (_) { return ''; }
  }
  function buildHud() {
    if (hud || !document.body) return hud;
    hud = document.createElement('div');
    hud.id = HUD_ID;
    const initTab = getActiveTab();
    hud.innerHTML = `
<style>
#${HUD_ID}{--bg:rgba(12,13,18,.96);--surf:rgba(255,255,255,.04);--surf2:rgba(255,255,255,.07);--line:rgba(255,255,255,.085);--mut:#8c93a6;--txt:#f1f3f9;--acc:#f6c343;--good:#4ade80;--warn:#fb923c;--bad:#f87171;--cyan:#38bdf8;--violet:#c084fc;
  position:fixed;right:14px;bottom:14px;z-index:2147483646;width:348px;max-width:calc(100vw - 24px);max-height:calc(100vh - 28px);display:flex;flex-direction:column;color:var(--txt);
  font:12px/1.42 Inter,Poppins,ui-sans-serif,system-ui,"Segoe UI",sans-serif;background:var(--bg);border:1px solid var(--line);border-radius:16px;
  box-shadow:0 22px 54px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.06);user-select:none;overflow:hidden}
#${HUD_ID} *{box-sizing:border-box}
#${HUD_ID} .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:grab;border-bottom:1px solid var(--line);flex:none;background:linear-gradient(180deg,rgba(255,255,255,.035),transparent)}
#${HUD_ID} .dot{width:8px;height:8px;border-radius:50%;background:#6b7280;flex:none}
#${HUD_ID} .dot.work{background:var(--good);box-shadow:0 0 10px rgba(74,222,128,.75);animation:gdp 1.8s infinite}
#${HUD_ID} .dot.warn{background:var(--warn);box-shadow:0 0 8px rgba(251,146,60,.65)}
#${HUD_ID} .dot.bad{background:var(--bad);box-shadow:0 0 8px rgba(248,113,113,.7)}
@keyframes gdp{50%{opacity:.4}}
#${HUD_ID} .ttl{font-weight:700;font-size:12.5px;letter-spacing:-.01em;flex:1;min-width:0;display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden}
#${HUD_ID} .ttl .ver{font-weight:600;font-size:10px;color:var(--acc);background:rgba(246,195,67,.12);border:1px solid rgba(246,195,67,.25);padding:1px 6px;border-radius:999px}
#${HUD_ID} .ttl .pill-st{font-weight:600;font-size:9.5px;padding:2px 6px;border-radius:999px;background:rgba(74,222,128,.12);color:var(--good);letter-spacing:.02em}
#${HUD_ID} .ttl .pill-st.paused{background:rgba(148,163,184,.14);color:#cbd5e1}
#${HUD_ID} .ttl .pill-st.warn{background:rgba(251,146,60,.16);color:var(--warn)}
#${HUD_ID} .ttl .badge{font-weight:700;font-size:8.5px;letter-spacing:.05em;padding:2px 5px;border-radius:4px}
#${HUD_ID} .ttl .badge.live{background:rgba(20,83,45,.8);color:#86efac}#${HUD_ID} .ttl .badge.alone{background:#27272a;color:#a1a1aa}
#${HUD_ID} .mini-sum{display:none;font-size:11px;color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap}
#${HUD_ID} .hd-acts{display:flex;align-items:center;gap:4px;flex:none}
#${HUD_ID} .ib{background:var(--surf);border:1px solid var(--line);color:#cbd5e1;cursor:pointer;font-size:11.5px;font-weight:600;line-height:1;padding:5px 8px;border-radius:8px;transition:background .1s,color .1s}
#${HUD_ID} .ib:hover{background:var(--surf2);color:#fff}
#${HUD_ID} .ib.play{background:rgba(246,195,67,.16);border-color:rgba(246,195,67,.35);color:var(--acc)}
#${HUD_ID} .ib.play.paused{background:rgba(74,222,128,.16);border-color:rgba(74,222,128,.35);color:var(--good)}
#${HUD_ID}.mini{width:auto;max-width:min(348px,calc(100vw - 24px));border-radius:999px}
#${HUD_ID}.mini .hd{padding:7px 10px 7px 12px;border-bottom:0;cursor:pointer;min-width:0;max-width:100%}
#${HUD_ID}.mini .ttl{flex:0 1 auto}#${HUD_ID}.mini .ttl .pill-st,#${HUD_ID}.mini .ttl .badge,#${HUD_ID}.mini .ib.play{display:none}
#${HUD_ID}.mini .mini-sum{display:inline;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
#${HUD_ID}.mini .kpi,#${HUD_ID}.mini .tabs,#${HUD_ID}.mini .bd,#${HUD_ID}.mini .ft{display:none}
#${HUD_ID} .kpi{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:10px 12px 8px;border-bottom:1px solid var(--line);flex:none}
#${HUD_ID} .kc{background:var(--surf);border:1px solid var(--line);border-radius:11px;padding:7px 9px;min-width:0}
#${HUD_ID} .kc .kl{display:flex;justify-content:space-between;align-items:center;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)}
#${HUD_ID} .kc .kv{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;color:#fff;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#${HUD_ID} .kc .ks{font-size:10px;color:var(--mut);margin-top:1px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#${HUD_ID} .kc .kbar{height:4px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:4px}
#${HUD_ID} .kc .kbar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc),#fde047);border-radius:99px;transition:width .2s}
#${HUD_ID} .kc .kbar i.hot{background:linear-gradient(90deg,#fb923c,#f87171)}
#${HUD_ID} .tabs{display:flex;gap:4px;padding:7px 12px 0;border-bottom:1px solid var(--line);flex:none}
#${HUD_ID} .tab{flex:1;background:none;border:0;border-bottom:2px solid transparent;color:var(--mut);font:600 11px/1 Inter,system-ui,sans-serif;padding:6px 4px 8px;cursor:pointer;transition:color .1s,border-color .1s}
#${HUD_ID} .tab:hover{color:#e2e8f0}
#${HUD_ID} .tab.on{color:var(--acc);border-bottom-color:var(--acc)}
#${HUD_ID} .bd{padding:10px 12px 12px;overflow:auto;scrollbar-width:thin;flex:1;min-height:0}
#${HUD_ID} .pane{display:none}#${HUD_ID} .pane.on{display:block}
#${HUD_ID} .card{background:var(--surf);border:1px solid var(--line);border-radius:12px;padding:9px 10px;margin-bottom:8px}
#${HUD_ID} .card.now{background:linear-gradient(135deg,rgba(246,195,67,.10),rgba(56,189,248,.04));border-color:rgba(246,195,67,.22)}
#${HUD_ID} .ch{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}
#${HUD_ID} .ch h4{margin:0;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--mut)}
#${HUD_ID} .ch .chip{font-size:9.5px;font-weight:600;padding:1px 6px;border-radius:999px;background:rgba(255,255,255,.07);color:#cbd5e1;font-variant-numeric:tabular-nums}
#${HUD_ID} .ch .chip.good{background:rgba(74,222,128,.14);color:var(--good)}
#${HUD_ID} .ch .chip.warn{background:rgba(251,146,60,.16);color:var(--warn)}
#${HUD_ID} .st{font-size:12px;font-weight:600;color:#fff;word-break:break-word}
#${HUD_ID} .why{margin-top:3px;font-size:10.5px;color:#cbd5e1;line-height:1.38}
#${HUD_ID} .upd{margin-top:5px;font-size:10.5px;color:var(--warn)}#${HUD_ID} .upd:empty{display:none}
#${HUD_ID} .rest,#${HUD_ID} .ptsd{margin-top:3px;font-size:10px;color:var(--mut);font-variant-numeric:tabular-nums}#${HUD_ID} .rest:empty,#${HUD_ID} .ptsd:empty{display:none}
#${HUD_ID} .spec-row{display:flex;align-items:center;gap:6px;padding:4px 0;border-top:1px solid rgba(255,255,255,.05);font-size:11px;font-variant-numeric:tabular-nums}
#${HUD_ID} .spec-row:first-of-type{border-top:0;padding-top:2px}
#${HUD_ID} .spec-id{font-weight:600;color:#fff;min-width:66px}
#${HUD_ID} .spec-ppo{color:var(--good);font-weight:600}
#${HUD_ID} .spec-meta{color:var(--mut);font-size:10px;margin-left:auto;text-align:right}
#${HUD_ID} .auc-line{font-size:11px;color:#d1d5db;line-height:1.45;font-variant-numeric:tabular-nums}
#${HUD_ID} .kc .kv,#${HUD_ID} .kc .ks{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#${HUD_ID} .snipe-line{margin-top:4px;padding-top:4px;border-top:1px solid rgba(255,255,255,.06);font-size:10.5px;color:#cbd5e1;font-variant-numeric:tabular-nums}
#${HUD_ID} .auc-line b{color:#fff}
#${HUD_ID} .tg-grp{margin-bottom:10px}
#${HUD_ID} .tg-grp h4{margin:0 0 6px;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--mut)}
#${HUD_ID} .tg-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;background:var(--surf);border:1px solid var(--line);border-radius:10px;margin-bottom:5px;font-size:11.5px;color:#e2e8f0;cursor:pointer}
#${HUD_ID} .tg-row input[type=checkbox]{appearance:none;-webkit-appearance:none;width:32px;height:18px;border-radius:999px;background:#272a36;border:1px solid rgba(255,255,255,.12);position:relative;cursor:pointer;flex:none;transition:background .1s}
#${HUD_ID} .tg-row input[type=checkbox]::after{content:'';position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#94a3b8;transition:transform .1s,background .1s}
#${HUD_ID} .tg-row input[type=checkbox]:checked{background:rgba(74,222,128,.28);border-color:rgba(74,222,128,.5)}
#${HUD_ID} .tg-row input[type=checkbox]:checked::after{transform:translateX(14px);background:var(--good)}
#${HUD_ID} .tg-row.inline{cursor:default}
#${HUD_ID} select,#${HUD_ID} input[type=number],#${HUD_ID} input[type=text]{background:#090a0e;color:#f1f3f9;border:1px solid rgba(255,255,255,.14);border-radius:7px;padding:3px 7px;font:11px Inter,system-ui,sans-serif}
#${HUD_ID} input[type=number]{width:68px}
#${HUD_ID} .log-bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
#${HUD_ID} .log-list{max-height:290px;overflow:auto;scrollbar-width:thin;display:flex;flex-direction:column;gap:4px}
#${HUD_ID} .le{display:flex;align-items:flex-start;gap:6px;padding:5px 7px;background:var(--surf);border:1px solid var(--line);border-radius:8px;font-size:10.5px;line-height:1.35}
#${HUD_ID} .le .lt{color:var(--mut);font-variant-numeric:tabular-nums;font-size:9.5px;flex:none;margin-top:1px}
#${HUD_ID} .le .lc{font-size:8.5px;font-weight:700;text-transform:uppercase;padding:1px 5px;border-radius:4px;flex:none;margin-top:1px}
#${HUD_ID} .le .lc.fill{background:rgba(74,222,128,.16);color:var(--good)}
#${HUD_ID} .le .lc.sale{background:rgba(246,195,67,.16);color:var(--acc)}
#${HUD_ID} .le .lc.list{background:rgba(56,189,248,.16);color:var(--cyan)}
#${HUD_ID} .le .lc.warn{background:rgba(251,146,60,.18);color:var(--warn)}
#${HUD_ID} .le .lc.info{background:rgba(148,163,184,.14);color:#cbd5e1}
#${HUD_ID} .le .lm{color:#e2e8f0;word-break:break-word;flex:1}
#${HUD_ID} details{margin-top:6px;border-top:1px solid var(--line);padding-top:6px}
#${HUD_ID} summary{cursor:pointer;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--mut);list-style:none}
#${HUD_ID} summary::before{content:'▸ ';}#${HUD_ID} details[open]>summary::before{content:'▾ ';}
#${HUD_ID} .row{display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap}
#${HUD_ID} .sub{display:flex;flex-wrap:wrap;gap:5px 10px;margin-top:6px}
#${HUD_ID} .fl{display:block;width:100%;font-size:10.5px;color:var(--mut)}
#${HUD_ID} .fl select,#${HUD_ID} .fl input[type=text]{display:block;width:100%;margin-top:2px}
#${HUD_ID} .huntbox.off{display:none}
#${HUD_ID} .trd div{font-size:10.5px;line-height:1.4;margin:2px 0;color:#b9bdc9}#${HUD_ID} .trd b{color:#e6e8ee}#${HUD_ID} .trd .pos{color:var(--good)}#${HUD_ID} .trd .neg{color:var(--bad)}
#${HUD_ID} .ev table{width:100%;border-collapse:collapse;font-size:10.5px;font-variant-numeric:tabular-nums}#${HUD_ID} .ev td{padding:1.5px 0}#${HUD_ID} .ev td.n{text-align:right;padding-left:6px;color:#c9cdd8}
#${HUD_ID} .col{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;font-size:10.5px;color:#c9cdd8}
#${HUD_ID} .sig{font-size:10.5px;color:#ddd6fe;max-height:90px;overflow:auto}
#${HUD_ID} .ft{display:flex;align-items:center;gap:6px;padding:8px 12px;border-top:1px solid var(--line);flex:none;background:rgba(0,0,0,.18)}
#${HUD_ID} .risk{flex:1;font-size:9px;color:#71778a;line-height:1.28}
#${HUD_ID} .btn-sm{background:var(--surf2);border:1px solid var(--line);color:#e2e8f0;border-radius:8px;padding:4px 9px;font-size:10.5px;font-weight:600;cursor:pointer}
#${HUD_ID} .btn-sm:hover{background:rgba(255,255,255,.12);color:#fff}
#${HUD_ID} .btn-sm[hidden]{display:none}
</style>
<div class="hd">
  <span class="dot" data-dot></span>
  <span class="ttl">GachaGD <span class="ver">v${SCRIPT_VERSION}</span><span class="pill-st" data-stpill>Running</span><span class="badge ${VIA_LOADER ? 'live' : 'alone'}" data-build>${VIA_LOADER ? 'LIVE' : 'LOCAL'}</span></span>
  <span class="mini-sum" data-mini></span>
  <div class="hd-acts">
    <button class="ib play" data-act="toggle" title="Pause or resume"></button>
    <button class="ib min" data-act="min" title="Minimise">–</button>
  </div>
</div>
<div class="kpi">
  <div class="kc">
    <div class="kl"><span>Orbs</span><span data-k="regcap">–/5k</span></div>
    <div class="kv" data-k="orbs">–</div>
    <div class="kbar"><i data-regbar style="width:0%"></i></div>
    <div class="ks" data-k="orbsub">regen · sale/claim</div>
  </div>
  <div class="kc">
    <div class="kl"><span>Net Today</span><span data-k="dayrate">–</span></div>
    <div class="kv" data-k="daynet">+0 pts</div>
    <div class="ks" data-k="dayspent">0 spent</div>
  </div>
  <div class="kc">
    <div class="kl"><span>Buy Orders</span><span data-k="ordcnt">0 open</span></div>
    <div class="kv" data-k="ordtop">leg-icon</div>
    <div class="ks" data-k="ordsub">scoring live…</div>
  </div>
  <div class="kc">
    <div class="kl"><span>Auctions</span><span data-k="aucladder">≤5k</span></div>
    <div class="kv" data-k="auccnt">0/4 open</div>
    <div class="ks" data-k="aucsub">0/4 today</div>
  </div>
</div>
<div class="tabs">
  <button class="tab ${initTab === 'overview' ? 'on' : ''}" data-tab="overview">Overview</button>
  <button class="tab ${initTab === 'controls' ? 'on' : ''}" data-tab="controls">Controls</button>
  <button class="tab ${initTab === 'log' ? 'on' : ''}" data-tab="log">Log</button>
</div>
<div class="bd">
  <div class="pane ${initTab === 'overview' ? 'on' : ''}" data-pane="overview">
    <div class="card now">
      <div class="ch"><h4>Now</h4><span class="chip" data-k="next">–</span></div>
      <div class="st" data-st></div>
      <div class="why" data-why></div>
      <div class="upd" data-upd></div>
      <div class="rest" data-rest></div>
      <div class="ptsd" data-ptsd></div>
    </div>
    <div class="card" data-trophycard style="display:none">
      <div class="ch"><h4>Collector Trophy Alert</h4><span class="chip good">Read-Only</span></div>
      <div class="auc-line" data-trophyintel></div>
    </div>
    <div class="card">
      <div class="ch"><h4>Dynamic Buy-Order Intelligence</h4><span class="chip good" data-ordbadge>Auto</span></div>
      <div data-ordintel></div>
    </div>
    <div class="card">
      <div class="ch"><h4>Auction Seller</h4><span class="chip" data-aucbadge>Proven first</span></div>
      <div class="auc-line" data-aucintel></div>
      <div class="snipe-line" data-aucsnipe></div>
      <div data-auclive></div>
    </div>
    <div class="card">
      <div class="ch"><h4>Deep Spare Quick-Sell</h4><span class="chip" data-dqsbadge>Idle</span></div>
      <div class="auc-line" data-dqsintel></div>
    </div>
    <div class="card">
      <div class="ch"><h4>Targeted Orders &amp; Day Rest</h4><span class="chip" data-tbobadge>Auto</span></div>
      <div class="auc-line" data-tbointel></div>
    </div>
    <details data-led open><summary>Today: Points &amp; Orbs Breakdown</summary><div data-ledgr style="margin-top:5px"></div></details>
    <details data-details-extra><summary>Packs, Collection &amp; Market Checks</summary>
      <div style="margin-top:6px">
        <div class="pick" data-pick></div>
        <div class="mix" data-mix></div>
        <div class="lg" data-lg></div>
        <div class="ev" data-ev></div>
        <div class="trd" data-trade style="margin-top:6px"></div>
        <div class="col" data-col style="margin-top:6px"></div>
        <div class="sig" data-signed style="margin-top:6px"></div>
        <div class="orphan" data-orphan></div>
        <div class="drop" data-drop></div>
      </div>
    </details>
  </div>
  <div class="pane ${initTab === 'controls' ? 'on' : ''}" data-pane="controls">
    <div class="tg-grp">
      <h4>Core Engines</h4>
      <label class="tg-row"><span>Rarity Buy Orders (1/spec)</span><input type="checkbox" data-c="orders"></label>
      <label class="tg-row"><span>Set-filtered cascade</span><input type="checkbox" data-c="setCascade"></label>
      <label class="tg-row"><span>Targeted single-card orders</span><input type="checkbox" data-c="targetedOrders"></label>
      <label class="tg-row" title="ON: every NEW buy order (generic and targeted single-card) is a Legendary Icon order. Your existing open buy orders (e.g. Easy &amp; Medium Legendary Holo / Gold, Mythic Holo) are left untouched and never auto-cancelled. OFF: full v13.2.0 cascade."><span>Legendary Icon only</span><input type="checkbox" data-c="legIconOnly"></label>
      <div class="tg-sub" style="font-size:11px;opacity:.7;margin:-2px 0 4px 2px">New buy orders only on Legendary Icon · existing open orders stay untouched</div>
      <label class="tg-row" title="ON: runs small qty=1 calibration probe orders on non-Legendary-Icon tiers alongside Legendary Icon only to learn each tier's consistent fill price without ever starving Legendary Icon."><span>Learn other tiers (calibration)</span><input type="checkbox" data-c="tierLearn"></label>
      <div class="tg-sub" style="font-size:11px;opacity:.7;margin:-2px 0 4px 2px">Probes other tiers (qty 1) from ~1.50 down to 1.20 pts/orb · scales 1→2→3 probes on surplus</div>
      <label class="tg-row"><span>Snipe all unowned auctions ≥1.40</span><input type="checkbox" data-c="aucSnipeAll"></label>
      <label class="tg-row"><span>Exchange &amp; Auction Buys</span><input type="checkbox" data-c="market"></label>
      <label class="tg-row"><span>Claim Free &amp; Daily Packs</span><input type="checkbox" data-c="freePacks"></label>
      <div class="tg-row"><span data-paidlab>Paid packs: OFF (locked)</span></div>
      <label class="tg-row"><span>Sell to Buy Orders (Sell-Now)</span><input type="checkbox" data-c="sellNow"></label>
      <label class="tg-row"><span>Instant Dupe Buy-Order Arb (Sell tab)</span><input type="checkbox" data-c="sellToBuyOrder"></label>
      <label class="tg-row"><span>Snipe Vintage Auctions</span><input type="checkbox" data-c="aucSnipeVintage"></label>
    </div>
    <div class="tg-grp">
      <h4>Schedule &amp; Safety</h4>
      <div class="tg-row inline"><span>Keep in reserve (orbs)</span><input type="number" min="0" step="50" data-c="reserve"></div>
      <div class="tg-row inline"><span>Nightly rest</span><select data-c="restPct"><option value="0">Off</option><option value="15">15% (~3.5h)</option><option value="25">25% (~6h)</option><option value="30">30% (~7h)</option></select></div>
      <label class="tg-row"><span>Away breaks</span><input type="checkbox" data-c="awayBreaks"></label>
      <label class="tg-row"><span>Daytime rest (zero-loss, order-backed, 2-3 × 20-40 min)</span><input type="checkbox" data-c="dayRest"></label>
      <label class="tg-row"><span>Human pacing</span><input type="checkbox" data-c="humanPace"></label>
      <label class="tg-row"><span>Auto-reload on update</span><input type="checkbox" data-c="autoReload"></label>
    </div>
    <div class="tg-grp">
      <h4>Quick-Sell Duplicates</h4>
      <label class="tg-row"><span>Auto quick-sell</span><input type="checkbox" data-c="sell"></label>
      <div class="tg-row inline"><span>Sell policy</span><select data-c="sellPolicy"><option value="ev">EV-positive only</option><option value="all">All spares</option></select></div>
      <label class="tg-row"><span>Keep Mythic &amp; Supreme</span><input type="checkbox" data-c="protectHigh"></label>
      <label class="tg-row"><span>Also sell older spares</span><input type="checkbox" data-c="sellOlder"></label>
      <label class="tg-row"><span>Sell spares for leg-icon orders</span><input type="checkbox" data-c="sellOrbVal"></label>
      <label class="tg-row"><span>Deep spare quick-sell</span><input type="checkbox" data-c="deepQuickSell"></label>
    </div>
    <details data-adv><summary>Advanced Pack &amp; Signed Overrides</summary>
      <div class="row"><label class="fl">Pack value<select data-c="goal"><option value="points">Leaderboard points / orb</option><option value="mix">Auto mix (points + new/rare)</option></select></label></div>
      <div class="row"><label class="fl">Signed policy<select data-c="mode"><option value="points">Points only</option><option value="auto">Auto (signed when ready)</option><option value="hunt">Hunt target</option></select></label></div>
      <div class="row huntbox off" data-huntbox><label class="fl">Hunt target<select data-c="huntTarget"></select></label><label class="fl">Hunt budget<input type="number" min="0" step="100" data-c="huntBudget"></label></div>
      <div class="row"><label class="fl">Signed value<select data-c="signedValue"><option value="off">Off</option><option value="cautious">Cautious</option></select></label></div>
      <div class="row"><label class="fl">Chase cards<input type="text" data-c="chaseCards" placeholder="i n j u r y"></label></div>
      <div class="sub">
        <label><input type="checkbox" data-c="saveForSigned"> Save for signed</label>
        <label>Max wait (h) <input type="number" min="1" max="48" step="1" data-c="saveMaxHours"></label>
        <label><input type="checkbox" data-c="stockLeft"> Count left not ready</label>
        <label><input type="checkbox" data-c="favSigned"> Favourite signed</label>
      </div>
    </details>
  </div>
  <div class="pane ${initTab === 'log' ? 'on' : ''}" data-pane="log">
    <div class="log-bar">
      <span style="font-size:10.5px;color:var(--mut)" data-logcnt>0 events</span>
      <div style="display:flex;gap:5px">
        <button class="btn-sm" data-act="copydiag">Copy Diag</button>
        <button class="btn-sm" data-act="clearlog">Clear</button>
      </div>
    </div>
    <div class="log-list" data-loglist></div>
  </div>
</div>
<div class="ft">
  <span class="risk">Automation is against gachagd's rules and carries ban risk.</span>
  <button class="btn-sm" data-act="copydiag" title="Copy diagnostics snapshot">Diag</button>
  <button class="btn-sm" data-act="retry" hidden>Retry</button>
  <button class="btn-sm" data-act="wake" hidden>Wake</button>
</div>`;
    document.body.appendChild(hud);
    try { const p = JSON.parse(localStorage.getItem(POS_LS) || 'null'); if (p && p.mini) { hud.classList.add('mini'); hud.querySelector('[data-act="min"]').textContent = '+'; } if (p && p.left != null) Object.assign(hud.style, { right: 'auto', bottom: 'auto', left: Math.min(p.left, innerWidth - 80) + 'px', top: Math.min(p.top, innerHeight - 40) + 'px' }); } catch (_) {}
    clampHud();
    const savePos = () => { try { localStorage.setItem(POS_LS, JSON.stringify({ mini: hud.classList.contains('mini'), left: hud.style.left ? hud.offsetLeft : null, top: hud.style.top ? hud.offsetTop : null })); } catch (_) {} };
    function clampHud() {
      try {
        if (!hud.style.left) return;
        const w = hud.offsetWidth || 0, hgt = hud.offsetHeight || 0;
        const l = Math.max(4, Math.min(parseFloat(hud.style.left) || 0, innerWidth - w - 4));
        const t = Math.max(4, Math.min(parseFloat(hud.style.top) || 0, innerHeight - Math.min(hgt, innerHeight - 8) - 4));
        hud.style.left = Math.round(l) + 'px'; hud.style.top = Math.round(t) + 'px';
      } catch (_) {}
    }
    addEventListener('resize', () => { clampHud(); });
    setTimeout(clampHud, 0);
    const q = (k) => hud.querySelector(`[data-c="${k}"]`);
    const res = q('reserve'), fp = q('freePacks');
    res.value = cfg.reserve; fp.checked = cfg.freePacks !== false; fillHuntTargets();
    res.addEventListener('change', () => { cfg.reserve = Math.max(0, Math.round(Number(res.value) || 0)); res.value = cfg.reserve; save(); wake?.(); });
    fp.addEventListener('change', () => { cfg.freePacks = fp.checked; save(); });
    { cfg.noPaidPacks = true; const ppl = hud.querySelector('[data-paidlab]'); if (ppl) ppl.textContent = 'Paid packs: OFF (locked)'; }   // v14.5.0 (C5)
    const md = q('mode'), gl = q('goal'), ht = q('huntTarget'), hb = q('huntBudget');
    const sl = q('stockLeft'), fs = q('favSigned'), ar = q('autoReload'), hp = q('humanPace'), ab = q('awayBreaks');
    const sv = q('saveForSigned'), shrs = q('saveMaxHours'), chs = q('chaseCards');
    md.value = cfg.mode; gl.value = cfg.goal || 'points'; hb.value = cfg.huntBudget; sl.checked = cfg.stockRule === 'left'; fs.checked = !!cfg.favSigned; ar.checked = cfg.autoReload !== false; hp.checked = cfg.humanPace !== false; ab.checked = cfg.awayBreaks !== false;
    sv.checked = cfg.saveForSigned !== false; shrs.value = cfg.saveMaxHours; chs.value = (cfg.chaseCards || []).join(', ');
    const rpc = q('restPct'); rpc.value = String(cfg.restPct);
    rpc.addEventListener('change', () => { cfg.restPct = Number(rpc.value) || 0; save(); log('nightly rest →', cfg.restPct ? cfg.restPct + '%' : 'OFF'); if (!cfg.restPct && S.rest && S.rest.state === 'resting') restGate(Date.now()); paint(); wake?.(); });
    const svl = q('signedValue'); svl.value = cfg.signedValue || 'off';
    svl.addEventListener('change', () => { cfg.signedValue = svl.value; save(); log('signed value →', cfg.signedValue); S.evAt = 0; S.evDirty = true; refreshPick(); paint(); wake?.(); });
    md.addEventListener('change', () => { cfg.mode = md.value; save(); log('signed policy →', cfg.mode); refreshPick(); paint(); wake?.(); });
    gl.addEventListener('change', () => { cfg.goal = gl.value; S.evDirty = true; S.ptsCurrent = null; save(); log('pack value →', cfg.goal); refreshPick(); paint(); wake?.(); });
    ht.addEventListener('change', () => { cfg.huntTarget = ht.value; save(); log('hunt target →', cfg.huntTarget || 'any'); refreshPick(); paint(); wake?.(); });
    hb.addEventListener('change', () => { cfg.huntBudget = Math.max(0, Math.round(Number(hb.value) || 0)); hb.value = cfg.huntBudget; save(); refreshPick(); paint(); wake?.(); });
    sl.addEventListener('change', () => { cfg.stockRule = sl.checked ? 'left' : 'ready'; save(); log('stock rule →', cfg.stockRule); refreshPick(); paint(); wake?.(); });
    fs.addEventListener('change', () => { cfg.favSigned = fs.checked; save(); });
    ar.addEventListener('change', () => { cfg.autoReload = ar.checked; save(); log('auto-reload on update →', cfg.autoReload ? 'ON' : 'OFF'); paint(); });
    ab.addEventListener('change', () => { cfg.awayBreaks = ab.checked; if (!cfg.awayBreaks) S.breakUntil = 0; save(); log('away breaks →', cfg.awayBreaks ? 'ON' : 'OFF'); wake?.(); });
    hp.addEventListener('change', () => { cfg.humanPace = hp.checked; save(); log('human pacing →', cfg.humanPace ? 'ON' : 'OFF'); if (cfg.humanPace) { S.opensUntilBreak = null; rollChanceEvery(); } });
    sv.addEventListener('change', () => { cfg.saveForSigned = sv.checked; if (!cfg.saveForSigned) S.saveStartedAt = 0; save(); log('save orbs for signed →', cfg.saveForSigned ? 'ON' : 'OFF'); paint(); wake?.(); });
    shrs.addEventListener('change', () => { cfg.saveMaxHours = Math.min(48, Math.max(1, Math.round(Number(shrs.value) || 6))); shrs.value = cfg.saveMaxHours; save(); paint(); wake?.(); });
    chs.addEventListener('change', () => { cfg.chaseCards = parseChaseCards(chs.value); chs.value = cfg.chaseCards.join(', '); save(); log('chase cards →', cfg.chaseCards.join(', ') || '(none)'); refreshPick(); paint(); wake?.(); });
    { const oc = q('orders'); if (oc) { oc.checked = cfg.orders !== false; oc.addEventListener('change', () => { cfg.orders = oc.checked; save(); log('rarity buy orders →', cfg.orders ? 'ON' : 'OFF'); paintSoon(); }); } }
    const mkc = q('market'); mkc.checked = cfg.market !== false; mkc.addEventListener('change', () => { cfg.market = mkc.checked; save(); log('exchange buys →', cfg.market ? 'ON' : 'OFF'); paintSoon(); });
    const sc = q('sell'), sp = q('sellPolicy'), sh = q('protectHigh'), so = q('sellOlder');
    sc.checked = !!cfg.sell; sp.value = cfg.sellPolicy === 'all' ? 'all' : 'ev'; sh.checked = cfg.protectHigh !== false; so.checked = !!cfg.sellOlder;
    sc.addEventListener('change', () => { cfg.sell = sc.checked; if (!cfg.sell) { S.queue = []; S.queued.clear(); S.olderQueued = false; } else { S.sellFails = 0; S.sellPausedUntil = 0; } save(); log('sell duplicates →', cfg.sell ? 'ON (' + cfg.sellPolicy + ')' : 'OFF'); paint(); wake?.(); });
    sp.addEventListener('change', () => { cfg.sellPolicy = sp.value; S.queue = []; S.queued.clear(); S.olderQueued = false; save(); log('sell policy →', cfg.sellPolicy); paint(); });
    sh.addEventListener('change', () => { cfg.protectHigh = sh.checked; save(); });
    so.addEventListener('change', () => { cfg.sellOlder = so.checked; S.olderQueued = false; save(); });
    { const sov = q('sellOrbVal'); if (sov) { sov.checked = !!cfg.sellOrbVal; sov.addEventListener('change', () => { cfg.sellOrbVal = sov.checked; S.queue = []; S.queued.clear(); S.olderQueued = false; save(); log('sell for leg-icon orders →', cfg.sellOrbVal ? 'ON' : 'OFF'); paint(); }); } }
    { const dqs = q('deepQuickSell'); if (dqs) { dqs.checked = cfg.deepQuickSell !== false; dqs.addEventListener('change', () => { cfg.deepQuickSell = dqs.checked; if (cfg.deepQuickSell) { S.dqsFails = 0; S.dqsPausedUntil = 0; S.dqsCooldownUntil = 0; } save(); log('deep spare quick-sell →', cfg.deepQuickSell ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    { const sc = q('setCascade'); if (sc) { sc.checked = cfg.setCascade !== false; sc.addEventListener('change', () => { cfg.setCascade = sc.checked; save(); log('set-filtered cascade →', cfg.setCascade ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    { const to = q('targetedOrders'); if (to) { to.checked = cfg.targetedOrders !== false; to.addEventListener('change', () => { cfg.targetedOrders = to.checked; if (cfg.targetedOrders) { S.tboFails = 0; S.tboPausedUntil = 0; S.tboNextAt = 0; } save(); log('targeted single-card orders →', cfg.targetedOrders ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    { const lo = q('legIconOnly'); if (lo) { lo.checked = cfg.legIconOnly !== false; lo.addEventListener('change', () => { cfg.legIconOnly = lo.checked; save(); log('legendary icon only buy orders →', cfg.legIconOnly ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    { const tl = q('tierLearn'); if (tl) { tl.checked = cfg.tierLearn !== false; tl.addEventListener('change', () => { cfg.tierLearn = tl.checked; save(); log('learn other tiers (calibration) →', cfg.tierLearn ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    { const as = q('aucSnipeAll'); if (as) { as.checked = cfg.aucSnipeAll !== false; as.addEventListener('change', () => { cfg.aucSnipeAll = as.checked; save(); log('snipe all unowned auctions ≥1.40 →', cfg.aucSnipeAll ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    { const dr = q('dayRest'); if (dr) { dr.checked = cfg.dayRest === true; dr.addEventListener('change', () => { cfg.dayRest = dr.checked; save(); log('daytime rest windows →', cfg.dayRest ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    { const snc = q('sellNow'); if (snc) { snc.checked = cfg.sellNow !== false; snc.addEventListener('change', () => { cfg.sellNow = snc.checked; if (snc.checked) { S.sellNowOffUntil = 0; S.sellNowFails = 0; } save(); log('sell to buy orders →', cfg.sellNow ? 'ON' : 'OFF'); }); } }
    { const sboc = q('sellToBuyOrder'); if (sboc) { sboc.checked = cfg.sellToBuyOrder !== false; sboc.addEventListener('change', () => { cfg.sellToBuyOrder = sboc.checked; if (sboc.checked) { S.sboFails = 0; S.sboPausedUntil = 0; S.sboNextAt = 0; } save(); log('instant dupe buy-order arb →', cfg.sellToBuyOrder ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    { const vtc = q('aucSnipeVintage'); if (vtc) { vtc.checked = cfg.aucSnipeVintage !== false; vtc.addEventListener('change', () => { cfg.aucSnipeVintage = vtc.checked; save(); log('vintage auction sniping →', cfg.aucSnipeVintage ? 'ON' : 'OFF'); paintSoon(); wake?.(); }); } }
    // v13.0.1: clicks change the panel instantly and never run the heavy data refresh inside the click handler;
    // the refresh runs right after the click has been painted (setTimeout 0), coalesced if several clicks arrive together.
    let paintSoonT = null;
    const paintSoon = () => { if (paintSoonT != null) return; paintSoonT = setTimeout(() => { paintSoonT = null; S.heavyPaintAt = 0; try { paint(); } catch (_) {} }, 0); };
    const syncRunBtn = () => {
      const tog = hud.querySelector('[data-act="toggle"]');
      if (tog) { tog.textContent = cfg.running ? 'Pause' : 'Start'; tog.classList.toggle('paused', !cfg.running); }
      const sp = hud.querySelector('[data-stpill]');
      if (sp && !cfg.running) { sp.textContent = 'Paused'; sp.className = 'pill-st paused'; }
    };
    hud.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        const t = tabBtn.dataset.tab;
        setActiveTab(t);
        hud.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
        hud.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('on', p.dataset.pane === t));
        paintSoon();
        return;
      }
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'toggle') {
        cfg.running = !cfg.running;
        if (cfg.running) { S.signedOut = false; S.fails = 0; S.downUntil = 0; S.slowUntil = 0; }
        save(); log(cfg.running ? 'started' : 'paused'); syncRunBtn(); paintSoon(); wake?.();
      } else if (a === 'retry') {
        retryNow();
      } else if (a === 'wake') {
        if (S.rest && S.rest.state === 'resting') { restFinish(Date.now(), 'woken from the panel'); paintSoon(); wake?.(); }
      } else if (a === 'copydiag') {
        copyDiagText();
        const b = e.target.closest('[data-act="copydiag"]'); if (b) { const old = b.textContent; b.textContent = 'Copied!'; setTimeout(() => { if (b.isConnected) b.textContent = old; }, 1200); }
      } else if (a === 'clearlog') {
        S.uiLog = []; const ll = hud.querySelector('[data-loglist]'); if (ll) ll.innerHTML = '<div style="color:var(--mut);font-size:11px;padding:8px 0">No events logged yet.</div>'; const lc = hud.querySelector('[data-logcnt]'); if (lc) lc.textContent = '0 events'; paintSoon();
      } else if (a === 'min') {
        hud.classList.toggle('mini'); e.target.textContent = hud.classList.contains('mini') ? '+' : '–'; clampHud(); savePos(); paintSoon();
      } else if (!a && hud.classList.contains('mini') && !pillMoved) {
        hud.classList.remove('mini'); const mb = hud.querySelector('[data-act="min"]'); if (mb) mb.textContent = '–'; clampHud(); savePos(); paintSoon();
      }
      pillMoved = false;
    });
    for (const ev of ['keydown', 'pointerdown', 'click']) hud.addEventListener(ev, (e) => e.stopPropagation());
    let drag = null, pillMoved = false;
    hud.querySelector('.hd').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; pillMoved = false; drag = { x: e.clientX, y: e.clientY, l: hud.offsetLeft, t: hud.offsetTop }; e.preventDefault(); });
    addEventListener('pointermove', (e) => { if (!drag) return; if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) pillMoved = true; Object.assign(hud.style, { right: 'auto', bottom: 'auto', left: Math.min(innerWidth - 60, Math.max(4, drag.l + e.clientX - drag.x)) + 'px', top: Math.min(innerHeight - 30, Math.max(4, drag.t + e.clientY - drag.y)) + 'px' }); });
    addEventListener('pointerup', () => { if (drag) { clampHud(); savePos(); } drag = null; });
    return hud;
  }
  // plain-words reason for the current pick
  function pickWhyText(pick) {
    if (!pick) return '';
    const d = S.decision;
    if (d && d.action === 'save') return d.chase ? `Saving orbs: chase card ${d.card?.name} is ready in ${d.packName}.` : `Saving orbs for ${d.packName}: ${d.card?.name} has copies ready.`;
    if (pick.chase) return `Chase card ${pick.chase.card?.name || ''} has copies ready, so it comes first.`;
    if (!pick.pointsPick && pick.ev && pick.ev.eCount > 0) {
      const names = pick.ev.cards.slice(0, 2).map((c) => `${c.name} (${c.ready} ready)`).join(', ');
      const vr = S.ptsChoice?.row && S.ptsChoice.row.id !== pick.id ? ` Without it, ${S.ptsChoice.row.name} would be the value pick.` : '';
      const skip = (pick.signedSkip || S.signedSkip || []).filter((e) => !pick.ev.cards.some((c) => c.key === e.card.key && c.of === e.of));
      const skipped = skip.length ? ` Skipping ${skip.map((e) => `${e.card.name} (owned ×${e.owned})`).join(', ')} — a second copy only wins if it beats the value pack.` : '';
      return `Signed first: ${names} can drop here, about one per ${Math.round(pick.ev.orbsPer).toLocaleString()} orbs.${vr}${skipped}`;
    }
    const r = S.ptsChoice?.row;
    if (!r) return pick.why || '';
    const readyNote = r.signedAdd > 0
      ? ` Base ${(r.basePts ?? r.ptsPerOrb - r.signedAdd).toFixed(3)} pts/orb plus a cautious ${r.signedAdd.toFixed(3)} for ready signed cards.`
      : ((S.signedList || []).some((e) => (e.ready || 0) > 0) ? ' Ready signed cards are shown but not counted: whether a pull comes out signed is decided by the site.' : '');
    if (cfg.goal === 'points' || !cfg.goal) {
      return `${r.name} has the best leaderboard points per orb for your collection (${(r.ptsPerOrb ?? r.perOrb).toFixed(3)} pts/orb).${readyNote}`;
    }
    const skipped = (pick.signedSkip || S.signedSkip || []);
    if (skipped.length && cfg.mode !== 'points') {
      const s = skipped.map((e) => `${e.card.name} (owned ×${e.owned})`).join(', ');
      if (r.signedAdd > 0) return `A second copy of ${s} raises ${r.name} by ${r.signedAdd.toFixed(3)} pts/orb, enough to beat the next-best pack.`;
      return `Skipping ${s} — a second copy only counts if it beats the value pack, and it does not. ${r.name} is still the best value per orb.`;
    }
    const p = r.parts;
    if (!p || !(p.score > 0)) return `Best value per orb (${r.src === 'odds' ? 'from pack odds' : 'estimated'}).`;
    const rareShare = (p.bonus) / p.score, side = rareShare > 0.6 ? 'mostly for new & rare cards' : rareShare < 0.3 ? 'mostly for points' : 'a mix of points and new & rare cards';
    return `${r.name} gives the best value per orb, ${side}; about ${p.newCardsPerOpen.toFixed(1)} cards you don't own per open.${readyNote}`;
  }
  // v13.0.1: the panel's top-candidate line. aucSellCands() scans every owned copy (~80 ms with 66k cards), so the panel
  // reads a cached list and refreshes it in a separate task at most every UI_AUC_TTL (sooner when the collection changed).
  const UI_AUC_TTL = 20e3;
  let uiAucMemo = { at: 0, sig: '', list: [], pending: false };
  // v13.0.2: readable label + finite points for the Auction Seller card
  function aucCandLabel(x) {
    try {
      const c = (x && x.c) || {};
      const name = c.name || (x && x.name) || '';
      const parts = String((x && x.item) || '').split('|');
      const kind = parts[0] || '';
      const mods = Array.isArray(c.modifiers) ? c.modifiers : [];
      const tags = [];
      if (kind === 'signed' || mods.includes('signed')) tags.push('Signed');
      if (kind === 'vintage' || c.vintage) tags.push('Vintage');
      const ver = mods.find((m) => ['icon', 'foil', 'full-art', 'gold'].includes(m)) || (['icon', 'foil', 'full-art', 'gold'].includes(parts[2]) ? parts[2] : '');
      if (ver) tags.push(ver === 'foil' ? 'Holo' : ver === 'full-art' ? 'Full art' : ver[0].toUpperCase() + ver.slice(1));
      if (name) return name + (tags.length ? ' (' + tags.join(', ') + ')' : '');
      return (kind ? kind + ' ' : '') + (parts[1] ? '#' + parts[1] : String((x && x.item) || '')) + (tags.length ? ' (' + tags.join(', ') + ')' : '');
    } catch (_) { return String((x && x.item) || ''); }
  }
  // v13.0.2: clear ladder status for the Auction Seller card
  function aucRungLine() {
    try {
      const L = aucLadder(), n = AUC_LADDER.length, i = Math.max(0, Math.min(n - 1, Number(L.rung) || 0));
      const top = AUC_LADDER[i][1], w = Math.max(0, Math.min(2, Number(L.wins) || 0));
      const hist = Array.isArray(L.hist) ? L.hist : [], soldN = hist.filter((h) => h && h.sold).length;
      const lo = AUC_LADDER[i][0];
      return 'Rung ' + (i + 1) + '/' + n + ' (' + lo.toLocaleString() + '–' + top.toLocaleString() + 'o · ' + (i >= n - 1 ? 'max rung' : w + '/2 wins to next') + ') · ' + soldN + ' sale' + (soldN === 1 ? '' : 's') + ' recorded';
    } catch (_) { return 'Rung ?/4'; }
  }
  function aucCandVal(x) {
    const v = [x && x.val, x && x.est, x && x.exp].map(Number).find((y) => Number.isFinite(y) && y > 0);
    return v ? 'est ~' + Math.round(v).toLocaleString() + ' orbs' : 'est ? orbs';
  }
  function aucCandPts(x) {
    const eg = Number(x && x.eg), gain = Number(x && x.gain);
    const pts = Number.isFinite(eg) ? eg : Number.isFinite(gain) ? gain : 0;
    const n = Math.round(pts);
    return (n >= 0 ? '+' : '\u2212') + Math.abs(n).toLocaleString() + (Number.isFinite(eg) ? ' net pts' : ' pts');
  }
  function uiAucTop(now = Date.now()) {
    try {
      const sig = ownedKeySig() + '|' + (S.colSuspect ? 1 : 0) + '|' + ((S.aucMine && S.aucMine.at) || 0);
      if (!uiAucMemo.pending && (uiAucMemo.sig !== sig || now - uiAucMemo.at >= UI_AUC_TTL)) {
        uiAucMemo.pending = true;
        setTimeout(() => {
          const t = Date.now();
          try {
            const sg = ownedKeySig() + '|' + (S.colSuspect ? 1 : 0) + '|' + ((S.aucMine && S.aucMine.at) || 0);
            const list = typeof aucSellCands === 'function' ? aucRankDemand(aucSellCands(t) || [], t) : [];
            uiAucMemo = { at: t, sig: sg, list, pending: false };
          } catch (_) { uiAucMemo.pending = false; uiAucMemo.at = t; }
        }, 0);
      }
      return uiAucMemo.list || [];
    } catch (_) { return []; }
  }
  function paint() {

    const h = buildHud(); if (!h) return;
    if (!h.isConnected) document.body.appendChild(h);
    const now = Date.now();
    const set = (k, v) => { const n = h.querySelector(`[data-k="${k}"]`); if (n && n.textContent !== v) n.textContent = v; };
    const html = (sel, v) => { const n = h.querySelector(sel); if (n && n.innerHTML !== v) n.innerHTML = v; return n; };
    const text = (sel, v) => { const n = h.querySelector(sel); if (n && n.textContent !== v) n.textContent = v; };
    const bal = balance(), reg = typeof regenBal === 'function' ? regenBal() : bal;
    const capSweep = typeof capSweepMode === 'function' && capSweepMode(now);
    const resting = !!(S.rest && S.rest.state === 'resting' && now < S.rest.end);
    const dot = h.querySelector('[data-dot]');
    if (dot) dot.className = 'dot ' + (!cfg.running ? '' : S.statusKind === 'bad' ? 'bad' : (S.statusKind === 'warn' || capSweep) ? 'warn' : 'work');
    const lB = typeof ledBreakdown === 'function' ? ledBreakdown(now) : null;
    const lO = lB && lB.d && lB.d.orbs ? lB.d.orbs : null;
    const dayNet = lB && lB.gain != null ? Math.round(lB.gain) : (lB ? Math.round((lB.rows || []).reduce((a, r) => a + (r.pts || 0), 0)) : 0);
    const daySpent = lO ? Math.round((lO.packs || 0) + (lO.exchange || 0) + (lO.buynow || 0) + (lO.aucwin || 0) + (lO.orders || 0) + (lO.fees || 0)) : 0;
    text('[data-mini]', `${reg != null ? '~' + Math.round(reg).toLocaleString() + '/5k' : '–'} · ${dayNet >= 0 ? '+' : ''}${dayNet.toLocaleString()} pts`);
    tryReloadNow();
    if (h.classList.contains('mini')) return;
    const sp = h.querySelector('[data-stpill]');
    if (sp) {
      const stTxt = !cfg.running ? 'Paused' : capSweep ? 'Cap Sweep' : resting ? 'Resting' : 'Running';
      sp.textContent = stTxt;
      sp.className = 'pill-st' + (!cfg.running ? ' paused' : (capSweep || resting) ? ' warn' : '');
    }
    const tog = h.querySelector('[data-act="toggle"]');
    if (tog) { tog.textContent = cfg.running ? 'Pause' : 'Start'; tog.classList.toggle('paused', !cfg.running); }
    const regN = reg != null ? Math.max(0, Math.round(reg)) : null;
    const saleN = (bal != null && regN != null) ? Math.max(0, Math.round(bal - regN)) : 0;
    set('orbs', bal != null ? Math.round(bal).toLocaleString() : '–');
    set('regcap', regN != null ? `~${regN.toLocaleString()}/5k` : '–/5k');
    set('orbsub', saleN > 0 ? `+${saleN.toLocaleString()} sale/claim` : 'regen wallet');
    const rb = h.querySelector('[data-regbar]');
    if (rb && regN != null) { rb.style.width = Math.min(100, Math.round((regN / 5000) * 100)) + '%'; rb.classList.toggle('hot', regN >= 4500); }
    set('daynet', `${dayNet >= 0 ? '+' : ''}${dayNet.toLocaleString()} pts`);
    set('dayrate', daySpent > 0 ? `${(dayNet / daySpent).toFixed(2)}/o` : '–');
    set('dayspent', `${daySpent.toLocaleString()} orbs spent`);
    const nextMs = Math.max(0, (S.nextAt || 0) - now);
    set('next', !cfg.running ? 'paused' : S.busy ? 'busy' : nextMs > 0 ? fmtDur(nextMs) : 'ready');
    text('[data-st]', S.status || (cfg.running ? 'Running' : 'Paused'));
    text('[data-why]', S.pick ? pickWhyText(S.pick) : '');
    const updEl = h.querySelector('[data-upd]');
    if (updEl) updEl.textContent = S.updateFound ? `Update v${S.updateFound} available` + (cfg.autoReload !== false ? ' (auto-reload armed)' : '') : '';
    text('[data-rest]', resting ? `Nightly rest until ${new Date(S.rest.end).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : '');
    const ptsdEl = h.querySelector('[data-ptsd]');
    const colPtsNow = S.colKnown ? ptsNow() : null;
    if (ptsdEl) ptsdEl.textContent = (colPtsNow != null && Number.isFinite(colPtsNow)) ? `Collection score: ${Math.round(colPtsNow).toLocaleString()} pts` : '';
    const rbtn = h.querySelector('[data-act="retry"]'); if (rbtn) rbtn.hidden = !(S.downUntil > now || S.slowUntil > now || S.fails > 0);
    const wbtn = h.querySelector('[data-act="wake"]'); if (wbtn) wbtn.hidden = !resting;
    if (S.heavyPaintAt && now - S.heavyPaintAt < 3000) return;
    S.heavyPaintAt = now;
    const ranked = ordRankSpecs(now);
    const prim = ordPrimarySpec(now);
    const stalled = prim ? ordSpecStalled(prim, now) : false;
    const sec = stalled ? ordSecondarySpec(now) : null;
    const openArr = (S.mine && !S.mine.bad && Array.isArray(S.mine.open)) ? S.mine.open.filter((o) => o && o.side === 'buy' && (o.status === undefined || o.status === 'open') && (Number(o.qty) || 0) > (Number(o.filled) || 0)) : [];
    set('ordcnt', `${openArr.length} open`);
    const topR = ranked.find((r) => !ORD_RETIRED_IDS.includes(r.sp.id));   // v14.0.2: never show retired em-leg-golden / epic-icon
    const openNames = ordOpenSpecNames();   // v13.3.4: show the actually open order specs, not the #1 ranked spec
    set('ordtop', openNames && openNames.length ? openNames.join(' + ') : (topR ? `${topR.sp.id} · ${topR.ppo.toFixed(2)}/o` : 'scanning'));
    set('ordsub', stalled && sec ? `stalled → +1 ${sec.id}` : (S.ordNote || 'waiting for fills'));
    const ob = h.querySelector('[data-ordbadge]');
    if (ob) { ob.textContent = stalled ? (sec ? `Stall → ${sec.id}` : 'Stalled') : (openArr.length ? `${openArr.length} active` : 'Auto'); ob.className = 'chip ' + (stalled ? 'warn' : 'good'); }
    const uiRanked = ranked.filter((r) => ordSpecOpenAnywhere(r.sp) || r.sp.id === 'leg-icon' || TL_WHITELIST.includes(r.sp.id) || (!legIconOnlyOn() && !ORD_RETIRED_IDS.includes(r.sp.id) && r.sp.id !== 'hi-leg-std'));   // v14.0.0: clean Overview (no retired / hi-leg-std noise)
    const openRanked = uiRanked.filter((r) => ordSpecOpenAnywhere(r.sp));
    const shownRows = [...openRanked, ...uiRanked.filter((r) => !openRanked.includes(r)).slice(0, Math.max(0, 4 - openRanked.length))];
    const ordRows = shownRows.map((r) => {
      const idx = ranked.indexOf(r);
      const isOpen = ordSpecOpenAnywhere(r.sp);
      const tag = isOpen ? 'OPEN' : idx === 0 ? '#1' : (sec && r.sp.id === sec.id ? 'STALL' : `#${idx + 1}`);
      const leftStr = r.left != null ? `${r.left} left` : 'pool ok';
      return `<div class="spec-row"><span class="spec-id">${esc(r.sp.id)}</span><span class="spec-ppo">${r.ppo.toFixed(2)} pts/o</span><span class="spec-meta">${r.fp.toLocaleString()}o · ${leftStr} · ${tag}</span></div>`;
    }).join('');
    html('[data-ordintel]', ordRows || '<div class="auc-line" style="color:var(--mut)">Waiting for pack &amp; order book data…</div>');
    const aucOpenN = aucMyOpenCount(), aucOpen = aucOpenN == null ? '?' : aucOpenN;
    const aucD = typeof aucDay === 'function' ? aucDay() : { lists: 0 };
    const rung = Math.max(0, Math.min(AUC_LADDER.length - 1, Number(aucLadder().rung) || 0));   // v13.0.2: was aucLadderBand(), which never existed, so this chip always said Rung 1
    const rungLab = rung === 0 ? '≤5k' : rung === 1 ? '5–10k' : rung === 2 ? '10–20k' : '20k+';
    set('aucladder', `Rung ${rung + 1}/4`);
    set('auccnt', `${aucOpen}/4 open`);
    const aucTodayN = aucListedToday(now);
    set('aucsub', `${aucTodayN}/${AUC_HARD_DAY_LISTS} listed today${aucTodayN >= AUC_HARD_DAY_LISTS ? ' · cap' : ''}`);
    { const tc = h.querySelector('[data-trophycard]'); if (tc) { const tr = trophyAlerts(); tc.style.display = tr.length ? '' : 'none'; if (tr.length) html('[data-trophyintel]', tr.map((x) => '<b>' + esc(x.name) + '</b> [' + esc(x.tag) + '] ~' + x.estNet.toLocaleString() + 'o net &rarr; <b>+' + Math.round(x.redeployPts - x.pts).toLocaleString() + ' net pts</b> (' + x.mult.toFixed(1) + 'x, manual review)').join('<br>')); } }
    const aucCands = uiAucTop(now);   // v13.0.1: cached; the 66k-card scan runs off the paint path
    const topA = aucCands[0];
    { const dqsD = dqsDay(now), dqsChk = dqsShouldRun(now), db = h.querySelector('[data-dqsbadge]');
      if (db) {
        const dqsE = dqsChk.ok ? dqsEligSummary(dqsChk, now) : null, dqsNone = !!(dqsE && !(dqsE.n > 0));
        const lab = cfg.deepQuickSell === false ? 'OFF' : dqsChk.ok ? (dqsNone ? 'No spares' : 'Top-up ready') : /open leg-icon/i.test(dqsChk.why) ? 'Order open' : /circuit/i.test(dqsChk.why) ? 'Paused' : 'Idle';
        db.textContent = lab;
        db.className = 'chip ' + (dqsChk.ok && !dqsNone ? 'good' : /circuit/i.test(dqsChk.why) ? 'warn' : '');
      }
      html('[data-dqsintel]', 'Today: <b>' + dqsD.copies.toLocaleString() + '/' + DQS_DAILY_MAX_COPIES.toLocaleString() + '</b> sold (' + dqsD.sessions + '/' + DQS_DAILY_MAX_SESSIONS + ') · <b>+' + dqsD.orbs.toLocaleString() + 'o</b> · <b>+' + Math.round(dqsD.net).toLocaleString() + ' net pts</b><br>' + esc(dqsStatusShort(now)));
    { const dr = dayRestActive(now), tb = h.querySelector('[data-tbobadge]'), mxO = tboMaxOpen(now), pf = tboProofStats(); if (tb) { tb.textContent = dr.active ? 'Day Rest' : cfg.targetedOrders === false ? 'OFF' : tboPilotOpenOrders().length + '/' + mxO + (tboCoreActive(now) ? ' pilot' : ' open'); tb.className = 'chip ' + (dr.active ? 'warn' : 'good'); } html('[data-tbointel]', 'Sweeper: ' + esc(tboStatusShort(now)) + '<br>Proof: <b>' + pf.fills + '/' + pf.placed + '</b> fills · <b>+' + pf.ptsGained.toLocaleString() + ' pts</b> (' + pf.orbsSpent.toLocaleString() + 'o' + (pf.realizedPpo != null ? ' · ' + pf.realizedPpo.toFixed(2) + '/O' : '') + ')<br>Day Rest: ' + esc(dayRestSummary(now)) + '<br>' + esc(nlDiagLine(now))); }
    }
    html('[data-aucintel]', topA
      ? `${esc(aucRungLine())}<br>Top: <b>${esc(aucCandLabel(topA))}</b> · ${aucInBand(topA) ? 'in band' : 'below band'} · ${aucCandVal(topA)} · ${aucCandPts(topA)} · T${topA.dem} (${topA.opp ? topA.opp.toFixed(1) : '?'} o/pt)`
      : `${esc(aucRungLine())}<br>No card worth a listing slot right now (needs ≥ 500o value and ≥ +150 net pts) · ${aucOpen}/4 open`);
    try {
      const ad = aucDay();
      const snipeOn = cfg.aucSnipeAll !== false;
      const nextAucMs = Math.max(0, (S.aucNextAt || 0) - now);
      const watchTxt = nextAucMs > 0 ? ` · next check ${fmtDur(nextAucMs)}` : '';
      html('[data-aucsnipe]', `Sniper: <b>${snipeOn ? 'ON' : 'OFF'}</b>${snipeOn ? ` (≥${dynNormalFloor(now).toFixed(2)}/o · ${ad.wins || 0}/${AUC_SNIPE_DAY_WINS} wins · ${(ad.orbs || 0).toLocaleString()}o${watchTxt})` : ''}`);
    } catch (_) {}
    try { html('[data-auclive]', aucLiveHtml()); } catch (_) {}
    const tab = getActiveTab();
    if (tab === 'overview') {
      html('[data-ledgr]', typeof ledHtml === 'function' ? ledHtml() : '');
      const extraOpen = h.querySelector('[data-details-extra]')?.open;
      if (extraOpen) {
        if (typeof tradeAdvice === 'function') html('[data-trade]', tradeAdvice() || '');
        if (S.pick) html('[data-pick]', `<b>${esc(S.pick.name || '')}</b>`);
      }
    } else if (tab === 'log') {
      const entries = S.uiLog || [];
      text('[data-logcnt]', `${entries.length} event${entries.length === 1 ? '' : 's'}`);
      html('[data-loglist]', entries.length
        ? entries.slice(0, 50).map((e) => `<div class="le"><span class="lt">${new Date(e.t).toTimeString().slice(0, 8)}</span><span class="lc ${esc(e.cat)}">${esc(e.cat)}</span><span class="lm">${esc(e.msg)}</span></div>`).join('')
        : '<div style="color:var(--mut);font-size:11px;padding:8px 0">No events logged yet.</div>');
    }
    const hb = h.querySelector('[data-huntbox]'); if (hb) hb.classList.toggle('off', cfg.mode !== 'hunt');
    fillHuntTargets();
  }


  function runV1440Migration() {
    try {
      if (cfg.migratedV1440 === true) return;
      const v = ordSeen(); v.line = v.line || {};
      if (!(v.line['em-leg-holo'] > 0) || v.line['em-leg-holo'] > 570) v.line['em-leg-holo'] = 570;
      if (!(v.line['em-leg-fa'] > 0) || v.line['em-leg-fa'] > 655) v.line['em-leg-fa'] = 655;
      ordSeenSave();
      const tm = tboLearnMem();
      const clamps = { 'extreme|legendary|icon': [2795, 2700], 'easy-medium|legendary|': [172, 163], 'easy-medium|legendary|foil': [609, 570], 'easy-medium|legendary|full-art': [703, 655] };
      for (const [bk, [maxB, resetB]] of Object.entries(clamps)) {
        const b = tm.buckets && tm.buckets[bk];
        if (b && b.bid > maxB) b.bid = resetB;
      }
      tboLearnSave();
      cfg.migratedV1440 = true; save0();
    } catch (_) {}
  }
  function runV1464Migration() {
    try {
      if (cfg.migratedV1464 === true) return;
      const bm = ordBookMem(); let bChg = false;
      for (const k of Object.keys(bm)) {
        if (bm[k] && bm[k].unreliable) { bm[k].unreliable = false; bChg = true; }
      }
      if (bChg) { try { localStorage.setItem(ORD_BOOK_LS, JSON.stringify(bm)); } catch (_) {} }
      const v = ordSeen(); v.line = v.line || {};
      const faAnc = ordTlAnchorCeil(ORD_SPECS.find((q) => q.id === 'em-leg-fa')) || 665;
      const hoAnc = ordTlAnchorCeil(ORD_SPECS.find((q) => q.id === 'em-leg-holo')) || 579;
      if (v.line['em-leg-fa'] > faAnc) v.line['em-leg-fa'] = faAnc;
      if (v.line['em-leg-holo'] > hoAnc) v.line['em-leg-holo'] = hoAnc;
      ordSeenSave();
      cfg.migratedV1464 = true; save0();
    } catch (_) {}
  }
  function boot() {
    runV1440Migration();
    runV1464Migration();
    S.booted = true;
    if (S.pendingLoaderUpdate) { const ev = S.pendingLoaderUpdate; S.pendingLoaderUpdate = null; onLoaderUpdated(ev); }
    maybeClearUpdateGuard();
    if (typeof window !== 'undefined' && window.__gdLoaderLastCheck) S.lastUpdateCheckAt = window.__gdLoaderLastCheck;
    try { S.contents = loadContents(); S.pullHist = loadHist(); } catch (e) { warn('cache load', e); }
    try { buildHud(); } catch (e) { warn('hud build', e); }
    setStatus('Starting…', 'work');
    setInterval(() => { try { paint(); } catch (_) {} try { updateTick(); } catch (_) {} }, 1000);   // v12.6.9: update checks driven by the 1 s paint timer too
    S.wd.tick = Date.now(); setInterval(() => { try { wdTick(); } catch (e) { warn('watchdog error', e); } try { nlSampleRegen(Date.now()); } catch (_) {} }, 15e3);   // v11.5
    log(`ready — daily orbs → Daily/free packs → ${cfg.mode} pack pick (one at a time)`);
    try { maybeRefreshMarket().catch((e) => warn('first market refresh', e)); } catch (e) { warn('first market refresh', e); }
    try { armSignedPoll(nextSignedDelay(), false); } catch (e) { warn('signed poll', e); }
    try { scheduleUpdateChecks(); } catch (e) { warn('update checks', e); }
    setTimeout(loop, rnd(2500, 4000));
    setTimeout(() => { if (!S.loopStarted) { warn('loop did not start — starting it now'); loop(); } }, 12e3);   // v9.5.1 safety net (loop() sets loopStarted on its first pass)
  }
  if (typeof window !== 'undefined' && window.__GDAO_TEST__) {
    window.__gdao = { ordFreeBal, ordNearCapFallback, ordLegIconOpen, ordFallbackBlocked, ordFallbackStatus, ordPlan, ordMultiCap, ordOpenIn, ordOpenN, aucOrderRate, aucSafeRate, aucDemand, aucDemTier, aucRankDemand, aucDemNoteAuc, aucDemNoteSales, aucDem, aucMinStart, aucGainOk, aucPickTile, aucTileKind, exLegIconSkip, claimPhase, claimOrbs, aucKeyCanon, aucKeySame, aucEffKey, aucSiteItems, aucNoteSiteItems, aucSkipToday, vinKeepForQuote, aucSellOne, aucSellPool, aucSellCandsQ, ordOpenN, ordOpenFor, sellOrbValDry, capLeftMs, hDelay, humanSlack, visitOk, visitNote, ordLegIconLeft, maybeSell, ordFillsFast, sellLossOk, ordFillTimed, ordFillStats, ordSink, sellDest, aucSafeRate, ordWakeOnFunds, mfOrdersHold, ordBestSpec, aucOverflowNeed, aucCeil, aucMineRef, aucOrderKeep, ordFillPrice, ordGatePrice, ordLine, ordLineAdj, ordSeen, ORD_FILL_DEFAULT, ordNeedPpo, mktDay, mfHighBal, ordDayOff, sellNowPick, sellNowOne, onSellNowResponse, isVintageCopy, vinTradeIn, vinKeepPts, vinFlags, vinLines, vinMult, aucSellPool, protectReason, readViewer, mfOrdersUnread, mfCapImminent, mfPassNeeded, mfPassBeforePacks, mfShortenBackoff, maybeOrders, maybeMarket, maybeAuction, ledObserve, ledArmSnap, PT_FORMULA, ledForget, ledEvent, ledHold, ledFee, ledSale, ledSold, ledUnsold, ledDay, ledTick, ledBreakdown, ledHtml, ledHeld, ledOrdersSeen, ledResetPts, pointsToday, onLoaderUpdated, confirmUnknownUpdate, maybeClearUpdateGuard, applyRemoteVersion, onMine, signedRunFactor, soleOk, readViewer, aucCeil, aucCandidates, aucBnEntry, aucPending, aucListFee, aucNet, aucGainOk, aucMinStart, aucSellProtect, aucSellCands, aucDay, aucSellMem, aucLiveInit, aucLines, onAucList, onAucDetail, onAucMine, maybeAuction, aucNow, AUC_DAY_BIDS, AUC_DAY_WINS, AUC_DAY_ORBS, AUC_CEIL_MAX, tgtAwakeMs, tgtRestMark, step, tgtCheck, tgtArmEval, tgtArm, tgtDisarm, tgtLoad, tgtSave, tgtSane, tgtInit, tgtNeed, tgtLine, tgtFunded, tgtMaxPrice, restWithin, mktKeep, mktBigAt, mktBigSave, ordReleasePlan, maybeRelease, isTradeInControl, MKT_DAY_BUYS, MKT_DAY_ORBS, MKT_BIG, TGT_LS, ORD_DAY_N, ORD_DAY_ORBS, pointsToday, ptsNow, ptDayStart, ptNyToUtc, ptNyParts, PT_LS, restGate, restSizing, restPlanNext, restFinish, restLoad, restSave, restSane, restPct, restActive, restLine, restUrgentClaim, claimPhase, REST_LS, REST_CENTER_H, REST_JITTER_H, maybeOrders, ordEval, ordPlan, ordPrice, ordQty, ordScore, ordCommitted, ordDay, onMine, onSpecQuote, ordReadForm, ordFormOk, ordQuoteOk, ORD_SPECS, ORD_HOLD_MAX, maybeMarket, mktEval, mktParseItem, mktTopTargets, mktTileMods, mktBestPts, mktNeedPpo, marketCandidates, mktCeiling, mktValue, mktDay, onMarketList, apiGet, startAwayBreak, breakGate, breakHeadroomMs, nearCap, capGuardLine, oddsBoosted, hpress, hmove, MOUSE, sellDay, wantsToSell, retryNow, openPaceDelay, balance, SCRIPT_VERSION, VIA_LOADER, cfg, S, stats, verCmp, parseMetaVersion, checkForUpdate, tryReloadNow, isIdle, loadUpd, saveUpd, maybeClearUpdateGuard, updateNotice, UPDATE_URL, UPD_LS, RELOAD_MAX, RELOAD_RETRY_MS, UPDATE_EVERY_MS, SIGNED_POLL_MS, CHANCE_MAX_AGE, inDailyDropWindow, nextSignedDelay, signedPollMinGap, trackReleases, releaseRate, releaseActive, chanceMaxAge, rollChanceEvery, logNormalBetween, openPaceDelay, isSignedPickUrgent, upcomingFromPolls, scheduleFromPolls, maybeRefreshSigned, utcMidnight, nextUtcMidnight, fmtCheckTime, lastCheckTitle, applyRemoteVersion, saveForDecision, orphanReadyText, orphanReadyEntries, maxOrbsInWindow, readyCardOfPick, SAVE_DEFAULT_MS, parseChaseCards, normName, nameMatchesChase, findActiveChase, pickBestPackForTarget, CHASE_ODDS_BAND, pickPaidPackFrom, versionTable, packPointsEV, buildOwnership, ownAdd, marginalGain, printTotalSorted, pointsTable, choosePointsPack, chooseBestPointsPack, chooseAffordablePack, historyEV, fmtEvTable, blendWeights, completionStats, blendWhy, bonusOf, onProgress, pickWhyText, signedOwnedCount, signedPullCard, signedMarginalForEntry, unsignedMarginalForEntry, splitReadySigned, readySignedPerOrb, ownedSignedPerOrb, applyReadySignedValue, applyOwnedSignedValue, DUPE_WEIGHT, NEW_CARD_BONUS, currentPoints, onCollection, isFullCollectionUrl, onPulledForEV, encodeTabs, decodeTabs, contentsStale, crawlContents, maybeSyncCollection, colUiSyncNeeded, colUiSyncAllowed, ensureFreshForOpen, PAID_COL_MAX_AGE, PAID_SIGNED_MAX_AGE, SWITCH_MARGIN, EV_FLOOR, copyScore, printKey, reveal, closeDialog, packDialog, selectPack, openBtn, agreeGate, AGREE_ERR_RE, orbCap, capGuardLine, nearCap, ORB_CAP_DEFAULT, inMaintenance, isTradePack, rescaleTabs, tradeInPlan, newShareOf, exchangeCeilings, tradeAdvice, markCollectionStale, onTradeInRead, freePacks, paidPacks, lastPullRows, PACK_PTS, CT_LS };
    Object.assign(window.__gdao, { claimPressure, dealHold, dealBuf, dealExcess, ordPendingNeed, sellDest, sellRate, mktReqMatches, onMarketOrder, tgtBlocksOpen, sleep, passGuard, passResume, PASS_ABORT, hpress, apiGet, tgtOnChange, tgtSaneWhy, tgtLoad, tgtSave, tgtArm, tgtDisarm, tgtCheck, tgtNeed, tgtFunded, tgtInit, markGone, goneFromRequest, batchEnd, sellGainOk, protectReason, batchGate, claimMayProceed, ordSizing, ordGatePrice, pullsMissingFrom, onOpenedCards, forgetCopy, wdDecide, wdTick, WD_STUCK_RE, MKT_MIN_PPO, MKT_EDGE, MKT_RESERVE, MKT_PER_BUY_MAX, versionKey, ordKeep, packInfo, dupMarginal, SELL_MIN_GAIN, SELL_MIN_EDGE, loop });
  }
  if (typeof window !== 'undefined' && window.__GDAO_TEST__) Object.assign(window.__gdao, { ledTick, ledHold, ledOrderPlaced, ledOrdersSeen, onMine, ordPendAdd, ledPendOrderFillMatch, dqsShouldRun, ordReserveStrict, dayRestActive, dayRestSummary, dayRestGate, dayRestBidBlock, dayRestOrdersGate, dayRestOpenBuys, dayRestSchedule, dayRestGenerate, ordOrderFreeBal, ordEmStdBlocked, ordBookSingleTop, ordTlAnchorCeil, ordCoreOpenCount, runV1464Migration, ordEmStdCap, mktParseVintage, aucPlain, sboEvalItem, sboCanRun, sboReadSellOpt, sboFindTile, sboItemFailActive, sboItemFailNote, sboItemFailClear, sboNetFromGross, trophyAlerts, trophyDiagLine, sboDiagLine, aucSnipeDiagLine, orbPressure, dynNormalFloor, ordAdaptiveStaleMs, aucSnipeImminent, aucSnipeReturnPending, coordDiagLine, consistencyDiagLine, ordSpecGraduated, dayRestActive, dayRestSummary, tboLearnMaxBid, ORD_BOOK_TTL, DAY_REST_CAP_WAKE, DAY_REST_CAP_SLEEP, DAY_REST_WIN_MIN, DAY_REST_WIN_MAX, MKT_VIEWS, DYN_FLOOR_LO, DYN_FLOOR_HI, ORD_CANCEL_DAY_MAX, AUC_NEVER_UID, OVF_NONREG_ALLOW, legIconReserve, tboMaxOpen, tboCorePendingWhy, exLegIconSkip, aucBuyLegIconSkip, ordTouch, ordStalePick, marketOnlyStep, TBO_LEARN_LS, tboLearnMem, tboLearnBucket, tboLearnOnStale, tboLearnOnFill, tboLearnDiagLine, TBO_STALE_MS, EX_NORMAL_FLOOR_PPO, OVF_FLOOR_PPO, OVF_WAKE, OVF_SLEEP, OVF_HARD_MIN_PPO, OVF_STAGES, overflowRelaxActive, overflowRelaxBudget, overflowRelaxOk, ovfDynamicFloor, ovfDiagLine, TBO_MIN_PPO, tboCandPpo, tboPilotOpenOrders, tboOtherPlainOpen, tboIsSweeperOrder, tlAdoptProbe, ORD_RETIRED_IDS, TBO_SIDE_MAX_OPEN, TBO_MAX_OPEN, TBO_PROOF_LS, TBO_TARGET_BIDS, tboPrintKey, tboOwnershipSets, tboPlanCandidates, tboMixPick, tboCoreActive, tboMaxOpen, tboCorePendingWhy, tboCoreReserve, tboSurplusBal, tboCanPlace, tboOpenOrders, tboOpenPrintSet, tboProofMem, tboProofOnPlaced, tboSyncMine, tboProofStats, tboDiagLines, tboStatusShort, maybeTargetedOrders, ordSpecOf, ordSpecNormSet, ordOrderSet, ordNormCombo, tlAskMem, tlAskNoteMarket, tlExchangeAsk, tlAnchorPrice, tlSpecBusy, TL_WHITELIST, ordOpenSpecNames, ordSpecOpenAnywhere, ordMineLists, TL_ASK_LS, AUC_HARD_DAY_LISTS, aucListedToday, aucDayListFull, aucNoteCreated, aucMyOpenCount, aucLiveRows, aucLiveHtml, aucDay, aucDaySave, aucSellMem, onAucMine, aucListDue, copyDiagText, tierLearnOn, TIER_LEARN_LS, TL_START_PPO, TL_FLOOR_PPO, TL_GRAD_MIN_FILLS, TL_GRAD_MAX_MED_MS, TL_GRAD_MIN_MED_PPO, TL_FAST_MS, TL_STEADY_MAX_MS, TL_STEP_UP, TL_STEP_DN, TL_DEAD_COOLDOWN_MS, TL_FLOOR_MISS_MAX, TL_PROBE_STALE_MIN_MS, TL_PROBE_STALE_MAX_MS, TL_DEFAULT_PRICE_CAP, tlMem, tlSave, tlTier, ordEvPts, tlRoundPrice, tlCeilPrice, tlStartPrice, tlProbePrice, tlMaxOpenProbes, tlOpenProbes, ordLiScaleBase, ordLiQmax, ordLiExtraQty, ordLiWantsMore, ordMoreWaiting, ordCancelLookalikes, ordStalePick, tlIsProbeOrder, tlFreeAfterLegIcon, tlEvalProbe, tlPickProbe, tlOnProbePlaced, tlRecordFill, tlOnProbeCancelled, tlSyncMine, tlDiagLines, tlPickProbe, tlEvalProbe, ORD_SPECS, overflowRelaxActive, overflowRelaxBudget, overflowRelaxOk, OVF_FLOOR_PPO, OVF_WAKE, OVF_SLEEP, OVF_HARD_MIN_PPO, OVF_STAGES, OVF_DEPTH_LS, ovfDepthMem, ovfDepthNote, ovfDepthScanExchange, ovfDepthScanAuction, ovfDepthNoteBuy, ovfLearnedLine, ovfStuckMs, ovfStage, ovfDynamicFloor, ovfDiagLine, ovfEtHour, ovfHourLine, ovfHourStats, ovfHoursDiagLine, ovfHourNoteSample, ovfHourNoteFill, OVF_HOUR_WIN, OVF_HOUR_MIN, onMarketList, onAucList, marketCandidates, aucBnScan, ordCancelOne, tboCancelOne, legIconOnlyOn, ordCommitOf, ordReserveStrict, fishStats, fishOrbCap, legIconReserve, fishBlockWhy, ordOpenIsLegIcon, FISH_MAX_OPEN, ordReserveOverflow, ovfSpendBal, ordSpendFree, tboOrderIsLegIcon, ORD_SET_LABELS, ORD_SET_DIFFS, ORD_HIGH_EV_PPO, ordSpecSet, ordSpecMatch, ordSetLabel, ordSetDiffs, ordSetSpecLeft, ordEmStdBlocked, ordMixProfile, ordMixPick, ordReadForm, ordFormOk, ordQuoteOk, TBO_MAX_OPEN, TBO_DAY_MAX, TBO_GAP_MS, TBO_STALE_MS, tboDay, tboPrintKey, tboItemKey, tboOpenOrders, tboOwnershipSets, tboPlanCandidates, tboMixPick, tboStalePick, tboReadForm, tboFormOk, tboCanPlace, tboPlaceOne, maybeTargetedOrders, tboStatusShort, AUC_SNIPE_MIN_PPO, AUC_SNIPE_HIGH_PPO, AUC_SNIPE_DAY_WINS, AUC_SNIPE_DAY_ORBS, aucSnipeEval, aucPlain, DAY_REST_CAP_WAKE, DAY_REST_CAP_SLEEP, dayRestEtParts, dayRestGenerate, dayRestSchedule, dayRestActive, dayRestSummary, DQS_DAILY_MAX_COPIES, DQS_SESSION_COOLDOWN_MS, sellOne, qsLogLoad, qsLogAdd, qsDiagLines, QS_LOG_MAX, dqsTargetOrbs, dqsRate, dqsQuickSellOrbs, dqsCardMarketVal, dqsProtectReason, dqsShouldRun, dqsPlanBatch, dqsMatchDomRow, dqsVintageSpare, dqsSpecFundable, dqsRowThumbId, dqsClearCollectionFilters, dqsExecuteBatch, maybeDeepQuickSell, ptsNow, dqsDay, dqsStatusShort, DQS_EV_MARGIN, DQS_AUC_VAL_FLOOR, DQS_DAILY_MAX_SESSIONS, DQS_SESSION_MAX_COPIES, onLoaderUpdated, tryReloadNow, copyDiagText, isIdle, aucInBand, aucBandNow, aucMineMatch, onAucMine, aucSellMem, aucRungLine, aucCandVal, aucCandLabel, aucCandPts, uiAucTop, buildHud, paint, sporadicPick, nonRepeatGap, sporadicOrder, aucEffScore, realRate, ordSpecLeft, ordRankSpecs, ordPrimarySpec, ordSecondarySpec, ordSpecStalled, aucListGapMs, updateTick, directUpdateCheck, applyRemoteVersion, tryReloadNow, ordLegIconStalled, ordLegIconOpenAge, ordPlan, BUY_FLOOR_PPO, buyWaitForCap, mktEval, aucCeil, mfCapImminent, ordNearCapFallback, ordCommitted, ordEval, ORD_SPECS, ordIdleSkip, aucBuyLegIconSkip, aucListDue, ordFillsStalled, ordFillsFast, exLegIconSkip, isPaidPack, paidPacksOff, capSweep, capSweepMode, capSweepNeed, capSweepMissed, mktSpendBal, packBal, marketOnlyStep, windfallWake, ordBookAt, ordBookProbe, open, maybeSell, aucPending, ordBeatsTarget, dealHoldTarget, aucOverflowNeed, aucHasOverflow, aucOrderKeep, aucSnipeKeep, ledEscrowReconcile, aucSnipeWatch, aucBnScan, aucReleasePick, aucBuyBackoff, aucScan, aucExpNet, aucPSell, AUC_PEER_K, aucDay, aucDaySave, mktOrderReserve, ordLastFill, attMarginal, attOptions, attOrderRate, attSupply, attSupplyNote, aucPx, aucPxFill, aucSellCandsQ, aucSellOne, aucWindowNext, AUC_NEVER_KEY, itemKeyOf, aucDecide, aucSellPool, aucSellCands, aucLadder, aucLadderOutcome, aucHoursFor, aucEndOk, aucQuoteMem, aucQuoteFrom, realRate, ordFillPrice, ordQuickFloor, ordStalePick, ordTouch, ordSeen, ordBookMem, ordBookCands, ordOverbid, ordAdaptCeil, ordLivePpo, ordBookTop, ordBookAt, ordNeedPpo, ordGatePrice, ordPlan, ordEval, ordSizing, windfall, windfallHeld, mktPerBuyMax, packCal, packCalAdd, packCalMem, ledWallet, ledRefund, ledCredit, mktBestPts, mktEval, regenBal, mktNeedPpo, nearCap });   // v12.1 tests
  if (typeof window !== 'undefined' && window.__GDAO_TEST__) Object.assign(window.__gdao, { onCollection, mktEval, mktFreshCollection, ordNoteUnfunded, ordUnfunded24, onHoldings, onVersions, decodeHoldingCard, expandHoldingRow, verCacheMerge, readGdgVersionsIdb, ordFillTimed, ledPendOrderFillMatch, colFreshEvent, dqsLossCutoff, dqsMaxSessions, dqsDailyMaxCopies, dqsBatchMaxCopies, liqDay, liqRecord, liqCapHit, liqDiagLine, sboBestNetBid, sboDayMax, sboBatchMax, ordTheta, ordThetaUpdate, bookTelemetryDiagLine, fishOrbCap, ordQty, ordOrderFreeBal, dqsPlanBatch, dqsShouldRun, sboEvalItem, aucSellPool, preCapMinPpo, logNormMs, aucChooseBidAmount, ordBookIngest, isTradeInControl, paidPacksOff, aucSafeRate, realRate, aucEndOk, mktFreshCollection, visitOk, maybeGoHome, apiGet, wantsToSell, aucListedToday, aucDayListFull, tboCanPlace, tboPlaceOne, ordMixPick, overflowRelaxBudget, ordFillPrice, ordAdaptCeil, runV1440Migration, dynNormalFloor, ordEmStdCap, fishStats, aucSnipeReserve, aucSnipeEval, restSeededRng, nightRestGenerate, nightRestEtInfo, nightRestSchedule, nightRestWindowsUtc, nightRestSummary, nightRestBidBlock, restGate, restFinish, dayRestGenerate, dayRestSchedule, ordAdaptiveStaleMs, ordStalePick, tboLearnBucket, tboLearnMaxBid, TBO_TARGET_BIDS, AUC_SNIPE_RELAX_RESERVE_PPO, DYN_FLOOR_HI, DYN_FLOOR_RELAX, nlExFloor, nlEt, nlIsNight, nlNightId, nlMem, nlNight, nlMode, nlProfile, nlAdjust, nlIsolate, nlSampleRegen, nlNoteProbeFill, nlNoteOrderFill, nlNoteStaleCancel, nlNoteSupply, nlDiagLine, nlOvfWake, nlOvfSleep, nlOvfFloor, nlOvfHardMin, tlProbePriceDay, copyDiagText, TBO_MIN_PPO, TBO_TIER_A_MIN_PPO, TBO_TIER_B_MIN_PPO, AUC_SNIPE_MIN_PPO, tboMixPick, aucCeil, aucCandidates, aucSnipeWatch, aucSnipeCloseMs, aucSnipeReturnPending, aucBuyBackoff, AUC_SNIPE_CLOSE_MIN, AUC_SNIPE_CLOSE_MAX, AUC_END_WIN, AUC_BID_MIN_LEFT, ovfTodWake, ovfTodSleep, ovfTodNight, OVF_DAY_WAKE, OVF_DAY_SLEEP, OVF_NIGHT_WAKE, OVF_NIGHT_SLEEP, capPinnedActive, capPinnedFloor, capPinnedBudget, capPinnedDiag, ordReserveOverflow, ovfSpendBal, restActive, balance, regenBal });
  document.addEventListener('gd-loader-updated', (e) => { if (S.booted) onLoaderUpdated(e); else S.pendingLoaderUpdate = e; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

