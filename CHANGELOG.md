# Changelog

## v4.10.1 — 2026-12-29

Maxed/Non-maxed filter, a tab-switch deadlock fix, ducat corrections, and mastery-exclude settings now actually taking effect without a restart.

✨ New — Maxed / Non-maxed filter
Foundry's old ★ Mastered / ☆ Unmastered chips only covered mastery-tracked items. Replaced with a general Maxed / Non-maxed filter (available in both the Inventory toolbar and Foundry) that also covers Mods and Arcanes by fusion rank, alongside the existing mastery-credit items.

🔧 Bug Fixes — Stability
Switching tabs could make the app stop responding entirely. Two catalogue commands held a lock on the item list while calling into another function that re-locked the same mutex, deadlocking the backend. Fixed by releasing the lock first.

🔧 Bug Fixes — Inventory
The new Maxed/Non-maxed filter was reading maxed status from the sparse per-session inventory map, which only has entries for items with some observed signal — so Non-maxed only ever showed items you already owned, hiding everything never scanned. It now reads maxed status directly from the catalogue instead, independent of what's been observed this session.

🔧 Bug Fixes — Settings
The "Exclude Founders items" / "Exclude retired event items" / "Exclude removed nodes" settings only ever hid matching items from Mastery → Collection; Foundry, Market Helper, Relics, and Weapons kept showing them regardless. All catalogue-producing commands now apply the same filter. Separately, toggling a setting correctly saved, but Foundry, Market Helper, and the Inventory tab kept showing the catalogue from before the toggle — only the Mastery tab refreshed. All catalogue consumers now refetch when settings change, so toggles take effect immediately.

🔧 Bug Fixes — Ducats
Corrected ducat values for Bronco Prime Barrel (45 → 25), Caliban Prime Neuroptics, and Vadarya Prime Blueprint.

🔧 Bug Fixes — Vendor Routes
Added 7 vendor-route corrections for Hex-syndicate items, ported from Lyrex's fork.

---

## v4.10.0 — 2026-12-17

Promotes the v4.9.1 and v4.9.2 beta-channel fixes to the stable channel: updater reliability, Companion API session scan, settings-load reliability, and trade listing fixes.

🔧 Bug Fixes — Updater
`download_and_install` had no timeout and no real progress or error reporting, so a stalled connection left the "Installing…" badge frozen forever, with the install promise neither resolving nor rejecting. Added a 30-second timeout on the update check and a 10-minute timeout on the full download+install, wired through a new `update-progress` event into the header badge (now shows a live download percentage or MB total), and added a visible error state with a retry button so a failed or timed-out update is obvious instead of silent.

🔧 Bug Fixes — Companion API
Credential scanning only found the login session's `Nonce` field when it sat after the account `id` in memory; DE's login response now sometimes places it hundreds of bytes ahead instead, which the scanner could never find. It now searches both directions, and rejects a nonce whose digit run was cut off by the end of a scanned chunk instead of silently accepting a truncated value. Separately, any single memory region over 128 MiB was skipped outright, which could skip the login session entirely on heap layouts where it lives inside a larger mapping — oversized regions are now read in overlapping chunks instead of being skipped.

🔧 Bug Fixes — Settings
A failed settings load on startup silently and permanently blocked all further settings saves for the rest of the session, with no indication anything was wrong — saves just stopped working. The load is now retried once before giving up, and a failure is logged instead of disappearing silently.

🔧 Bug Fixes — Trading
Matching a completed trade back to its market listing used a loose substring match on the item name, which could update the wrong listing when multiple listings shared overlapping names. Matching is now exact on name and mod rank. Undoing a trade now adds the sold copies back onto the listing's current live state instead of restoring an old snapshot, which could otherwise undo other changes made since. A second, redundant Revert control on the trade whisper card was also removed — Undo on the listing itself is the one path now.

🔧 Bug Fixes — Catalogue
DE's Public Export names all four refinements of a relic (Intact/Exceptional/Flawless/Radiant) identically, so relic names collapsed onto one shared label. Each refinement is now disambiguated using its own path suffix instead.

---

## v4.9.2 — 2026-12-13

Companion API session scan, settings-load reliability, and trade listing fixes.

🔧 Bug Fixes — Companion API
Credential scanning only found the login session's `Nonce` field when it sat after the account `id` in memory; DE's login response now sometimes places it hundreds of bytes ahead instead, which the scanner could never find. It now searches both directions, and rejects a nonce whose digit run was cut off by the end of a scanned chunk instead of silently accepting a truncated value. Separately, any single memory region over 128 MiB was skipped outright, which could skip the login session entirely on heap layouts where it lives inside a larger mapping — oversized regions are now read in overlapping chunks instead of being skipped.

🔧 Bug Fixes — Settings
A failed settings load on startup silently and permanently blocked all further settings saves for the rest of the session, with no indication anything was wrong — saves just stopped working. The load is now retried once before giving up, and a failure is logged instead of disappearing silently.

🔧 Bug Fixes — Trading
Matching a completed trade back to its market listing used a loose substring match on the item name, which could update the wrong listing when multiple listings shared overlapping names. Matching is now exact on name and mod rank. Undoing a trade now adds the sold copies back onto the listing's current live state instead of restoring an old snapshot, which could otherwise undo other changes made since. A second, redundant Revert control on the trade whisper card was also removed — Undo on the listing itself is the one path now.

🔧 Bug Fixes — Catalogue
DE's Public Export names all four refinements of a relic (Intact/Exceptional/Flawless/Radiant) identically, so relic names collapsed onto one shared label. Each refinement is now disambiguated using its own path suffix instead.

---

## v4.9.1 — 2026-12-11

Updater no longer hangs silently on a stalled download.

🔧 Bug Fixes — Updater
`download_and_install` had no timeout and no real progress or error reporting, so a stalled connection left the "Installing…" badge frozen forever, with the install promise neither resolving nor rejecting. Added a 30-second timeout on the update check and a 10-minute timeout on the full download+install, wired through a new `update-progress` event into the header badge (now shows a live download percentage or MB total), and added a visible error state with a retry button so a failed or timed-out update is obvious instead of silent.

---

## v4.9.0 — 2026-12-11

Infested companion persistence fix (#108).

🔧 Bug Fixes — Companions
Infested companions (Vulpaphyla/Predasite) were being filtered out of the `KubrowPets` blob scan before `resolve_companion()` ever saw them, so they never persisted in inventory. Species classification now happens entirely inside `resolve_companion()` instead of being duplicated as an item-type-prefix filter in the scanner. Vulpaphyla and Predasite also get their own species buckets, an unresolvable color/trait path now shows literally "Unknown" with a copyable raw path instead of a guessed name, and head/tail trait resolution is no longer gated to Kavat-only (Predasite carries the same keys).

📌 Note
Codified an immediate dev→main version sync right after every release merge. Because `main` only ever receives squash commits, `dev` and `main` share no commit history past the branch point, so every `dev`→`main` PR was hitting a spurious version-file merge conflict (this had already happened for v4.7.4, v4.7.5, v4.8.0, and now this release). The cause was timing, not content — the sync was being deferred until just before the next PR instead of happening right after the previous merge.

---

## v4.8.0 — 2026-12-03

Per-window document titles (#107).

✨ New — Per-window document titles
Every Tauri window previously loaded the same `index.html` with an identical `<title>` tag, so each window's WebView2 renderer process reported the same page title to Windows Task Manager, making overlay windows indistinguishable from the main window and from each other. Each window now gets its own title.

📌 Note
Dropped the version badge from the README header — it had gone stale (stuck at v4.7.0 for several releases), matching the existing no-version-numbers-on-the-website rule. The `package.json`/`Cargo.toml`/`tauri.conf.json` sync convention is unaffected.

---

## v4.7.5 — 2026-11-30

Warframe API setting now actually gates the scan/POST loop (#106).

🔧 Bug Fixes — Companion API
The Warframe API toggle (Settings → General) only controlled whether the UI used the fetched data, not whether FrameForge actually scanned memory for credentials or called DE's inventory endpoint — with the toggle off (the default), the scan/POST loop still ran every 30 seconds. It's now gated on both sides: the frontend's auto-refresh effect stops immediately when toggled off, and a new backend flag makes credential scanning and the inventory fetch refuse to run server-side too, so a frontend-only gate can't be bypassed. Also updated the README's EULA Transparency section, which still described the Companion API as "temporarily suspended" from before it was re-enabled. Reported in #105.

---

## v4.7.4 — 2026-11-30

Mastery pricing/tradability fixes, status-pill unification (#104).

🔧 Bug Fixes — Mastery
Price-cache entries are now tagged by provenance (Live vs Bulk) so the hourly bulk price mirror no longer blocks the live per-item warframe.market pricing queue. Fixed the WFM slug builder dropping "&" instead of converting it to "and", which made Cobra & Crane Prime and Silva & Aegis Prime unresolvable on the market. Added overrides for two confirmed WFCD data bugs — Orokin Ducats (a currency) and Ignis Wraith (a bound reward weapon, untradeable even as a blueprint) were both marked tradable. Companion-API rank gap-filling now always promotes equipment provenance to Confirmed once the API reports anything, instead of occasionally staying stuck at Unknown, and the frontend's XP-to-rank formula now mirrors the backend's real formula instead of a linear approximation that zeroed out items under 30,000 XP. Mastery's status pills and ingredient-ring colours were also unified with Foundry's existing tokens (gold = part in hand, light blue = blueprint in hand) in place of an inverted scheme that read as "blocked is good".

---

## v4.7.3 — 2026-11-28

Relic tab inventory flicker fix (#103).

🔧 Bug Fixes — Inventory
The memory scanner fully cleared and rebuilt the confirmed-unique-items list from every accepted blob. Because that list is large and the blob is stitched across memory regions, a single scan could transiently omit an item the player still owns, making it vanish from the frontend for one cycle and flip ownership/completion checks — most visibly, the Relic tab's filtered count oscillating while filtering by Uncompleted. Item presence is now tracked with an actual miss counter: an item is only evicted after being absent for 2 consecutive accepted blobs instead of the very next one that omits it. Archon Shard and Forma counts carry the same grace period instead of being cleared every cycle.

---

## v4.7.2 — 2026-11-26

Companions tab, Mastery tracker, and fixes (#102).

✨ New — Mastery tab
Replaces the old Weapons tab with **Mastery**, which tracks earned mastery for every source the game credits — equipment, star chart nodes, Intrinsics, and syndicate standing — built from the account blob's XP, skills, mission, and affiliation data. It suggests what to level, craft, farm, or buy next, and plans a route to a target Mastery Rank, with per-class exclusions in Settings for sources a player can't obtain. Mastery was later promoted to a top-level nav tab in place of a dropped Syndicates sub-view.

✨ New — Companions tab
Adds a dedicated Companions tab alongside Mastery.

🔧 Bug Fixes
Mastery's save/load commands now return `Result<T, String>` instead of swallowing disk-write failures, per the project's backend error-handling convention. Fixed a settings save/reload feedback loop where a freshly-allocated-but-unchanged settings array kept re-triggering the save effect, and debounced Mastery's cold-boot fetch to survive inventory churn on startup. Fixed Companion-API mastery ranks being read only once, on first load — ongoing API rank updates were landing in the inventory cache but never read back into the Mastery tab's own progress data after that; a gap-fill pass now applies them on every update using the same "higher rank always wins" rule, and promotes equipment provenance the first time the API has anything to contribute.

---

## v4.7.0 — 2026-11-20

Arbitrations and beta update channel (#100).

✨ New — Beta update channel
Beta builds (non-zero patch version) can now opt into a beta channel via Settings, which points the in-app updater at `latest-beta` floating release pointers on GitHub/Codeberg/GitLab instead of the stable ones. The release scripts auto-detect the channel from the version number and mirror accordingly.

✨ New — Arbitrations tracker
Tracks Arbitration schedules and run history recovered from EE.log without replaying historical notifications, with favorites, tier filters, run history, alerts, and an optional run summary. The Arbitrations nav tab also got its real icon (the Arbiters of Hexis sigil) in place of a placeholder "?".

✨ New — Overlay positioning and configuration
Every always-on-top overlay (OCR reward strip, relic pick window, riven window) gained a per-axis pixel offset in Settings → Overlays (issue #73). The riven window is now created in logical rather than physical pixels, fixing it being placed too far right/tall on 150%/200% displays. The riven overlay gained its own enable toggle, and overlay test previews became persistent show/hide outlines at the overlay's real position instead of a six-second auto-hide, so repositioning no longer requires guessing.

✨ New — Inventory UI improvements
Inventory cards gained platinum/ducat/ducats-per-platinum sorting, a favorite star for mods and arcanes, density controls, and tradeable filters. The frontend was also migrated from hand-written CSS to Tailwind CSS v4 utility classes — a pure styling migration with no behavior change, verified with a manual visual pass across every tab and overlay.

✨ New — Notifications settings tab
Fissure Watch's on/off toggle and the Test Notification button, previously split across the Timers and Debugging tabs, now have their own home.

🔧 Bug Fixes
Renamed the app identifier from the personal `com.jochem.frameforge` to `com.wyrmstudios.frameforge` across every installer; legacy log migration is hardcoded to the old identifier so existing users' prior logs are still found after the rename. Relic reward rarity (and therefore ducat value) is now derived from the structural grouping of each relic's reward chances instead of WFCD's rarity string, which never emits "Common" and silently collapsed it into "Uncommon" — this had been under-pricing Common-tier prime parts like Lex Prime Barrel/Receiver/Blueprint. A cache-schema bump forces a one-time recompute so existing users actually receive the corrected ducat values. OCR: wrapped titles no longer split across fallback columns, and partial catalog matches are capped so an extra unmatched word can't out-score an exact name; the reward overlay now closes immediately when the relic-pick screen opens instead of waiting out its 5-second minimum display, and EE.log is polled every 50 ms (down from 500 ms) while a reward screen is active.

---

## v4.6.0 — 2026-11-20

Multi-platform release mirroring (#99).

✨ New — Multi-platform release mirroring
Releases now mirror to Codeberg and GitLab alongside GitHub, and the in-app updater falls back to those platforms if GitHub is unreachable.

🔧 Bug Fixes
This release bundles a run of fixes that had only been version-bumped on `dev`, not individually released. Reward-screen EE.log tailer dropouts and NULL-reward overcounting were fixed — a relic line split across two file-watcher wake-ups was being silently dropped, narrowing the OCR catalog and causing real reward cards to go unmatched despite a perfect OCR read. Ducats now backfill from warframe-drop-data when WFCD's own `Relics.json` ships empty rewards, fixing 564 prime parts that were missing ducat values and being silently dropped from the Prime Sets tab. OCR card-count detection gained a direct rarity-bar probe, tighter title clustering, and filtering for bright-HUD-text false positives. The Warframe Companion API was re-enabled behind a Settings toggle (with a slower 60s/300s refresh) in place of the hardcoded suspended banner. Search inputs across Foundry, RelicHelper, Weapons, and the inventory toolbar are now debounced, fixing dropped characters when typing quickly. Companion and Kuva mastery rank calculation was fixed — MOA and Zanuka Hound companions were using the wrong XP curve, and Kuva/Tenet/Paracesis mastery caps now scale per Forma installed. Companion API field parity (riven fingerprints, currency, cosmetics) was added, with API-reported quantities now authoritative over the scanner. Relic rewards now merge `Relics.json` and warframe-drop-data instead of treating either as a total fallback for the other. Worldstate fixes landed for the Archon Hunt boss, Darvo/Alert/Invasion reward names, and Zariman/Hex bounty job-count display; worldstate timers now read "now" from DE's own server clock instead of the local OS clock, so an unsynced system clock no longer hides fissures and alerts. WFM whisper direction detection and even platinum splitting across multi-item trades were also fixed.

---

## v2.7.0 – v4.5.0 — catch-up summary

Condensed summary covering roughly 30 releases between July and November 2026 that were never written up individually here. Headline additions in this span: a dedicated **Weapons** tab (later replaced by Mastery in v4.7.2), a **Relic Pick** overlay for the void-relic choice screen, a **Void Fissure Watch** notification system built on DE's public worldstate API, a dedicated warframe.market client module, and a round of OCR/memory-scanning reliability work (fallback capture paths, region-stitching hardening, structured logging). Also in this window: migration to XDG-style data directories with stale-while-revalidate caching, and a long run of smaller fixes to the memory scanner, OCR matching, relic reward data, and warframe.market pricing not individually detailed here — see the git log between `v2.7.0` and `v4.5.0` for the full commit history.

---

## v2.6.0 — 2026-07-24

Bulk price feed, trade log, mod rank filtering, recipe-aware duplication, and a batch of OCR and scanner reliability fixes.

✨ New — relics.run bulk price feed
FrameForge now fetches a single daily bulk file from relics.run on startup instead of queuing hundreds of per-item warframe.market calls. The bulk file covers mods, arcanes, syndicate weapons, and prime parts with authoritative WFM slugs. The old FrameForgePricing GitHub cache is no longer used. Prices load instantly on the first tab open and stay fresh for the rest of the day without any extra network traffic.

✨ New — Trade Log
The Reports tab has a new **Log** view alongside the existing Analytics view. Every completed in-game trade shows as a card: the type badge (Sale / Purchase / Trade), the trading partner's name, the date and time, and a side-by-side breakdown of what you gave and what you received. Switch between Log and Analytics with the toggle above the date range picker.

✨ New — Full multi-item and item-for-item trade detection
The trade parser previously captured only the first item from one side of a trade and missed item-for-item barters entirely. It now reads every item from both sides of the trade dialog. Sales (items → plat) and purchases (plat → items) correctly list all components. Item-for-item trades where no platinum is involved are now detected and stored with direction "trade". All items from a single session share a `session_id` so the Log can reconstruct the full exchange.

✨ New — Mod rank filter in orders popup
The item market popup now shows a rank selector for mods and arcanes. Changing the rank re-fetches orders filtered to that specific rank — no more scrolling past rank-0 listings when you want to price a maxed mod. The rank selector also stays in sync with the listing form.

✨ New — Recipe-aware duplication detection
Multi-count recipes (Aksomati Prime needs 2× Barrel and 2× Receiver, not 1) are now reflected correctly. The "Has dupes" filter and the ducat tally in Market Helper both account for the required count per component, so a single copy of a 2× ingredient no longer shows as a sellable duplicate.

🔧 Bug Fixes — OCR
Fixed reward cards being cut off on tall layouts. The capture height was raised from 75% to 80% of the Warframe window. The OCR vertical cutoff is now a fixed 0.95 instead of a dynamic bar-position calculation — the bar-based cutoff was unreliable and frequently deleted valid item text above the rarity bar.

🔧 Bug Fixes — Relic rewards
Relic reward data is now fetched from WFCD's dedicated `Relics.json` (one entry per refinement level, exact EE.log paths) instead of inverting the `rewards[]` field in `All.json`. This fixes rewards appearing under the wrong relic paths and ensures the overlay candidate filter covers all active relics correctly.

🔧 Bug Fixes — Item categorization
Sentinel and MOA companion parts (Nautilus Prime Carapace, Nautilus Prime Cerebrum, Nautilus Prime Systems) were incorrectly stored as "Blueprints" because WFCD assigns that category to all `/Recipes/` paths. The categorisation rule now distinguishes `/WarframeRecipes/` (actual blueprints) from `/Weapons/WeaponParts/` (physical parts like weapon components). Items in the second group are stored as "Parts".

🔧 Bug Fixes — Memory scanner
Fixed the scanner stalling after a game restart. The fast-path blob region cache now resets when Warframe's process ID changes, preventing the next scan from probing a stale address from the previous session. The blob capture flag is also cleared via an RAII guard so a thread panic can no longer leave the scanner permanently suspended.

🔧 Bug Fixes — Relic overlay event loop
Removed the `emitTo("relic-overlay", "relic-rewards")` relay in App.tsx. Rust already sends a global emit that Overlay.tsx receives directly; the relay was creating an infinite feedback loop in Tauri 2 that caused duplicate reward events. The overlay window open path is simplified: no pending-items buffer, no forwarding.

🔧 Bug Fixes — Overlay catalog self-heal
The overlay now re-fetches the item catalog if it finds itself with an empty catalog on the first inventory update. This fixes a startup race where the overlay window loaded before `load_wfcd_data` had finished.

🔧 Bug Fixes — Diagnostic screenshot
The one-click diagnostic screenshot now captures via GDI BitBlt instead of DXGI, so the FrameForge overlay appears in the image. DXGI captures GPU output before DWM composites transparent overlay windows, making the overlay invisible in diagnostics.

📌 Warframe Companion API suspended
The `api.warframe.com/api/inventory.php` feature has been temporarily disabled. DE confirmed third-party tools run at your own risk but could not clarify whether this specific undocumented endpoint is permitted. The enable/disable toggle has been replaced with an informational notice. The feature will return once clearer guidance is available.

---

## v2.4.0 — 2026-07-15

Inventory scanner compatibility fix, a few Completionist bugs squashed, and WFM rate limiting corrections.

🔧 Bug Fixes
Fixed the inventory scanner failing entirely for some accounts. The FULL_ACCOUNT blob in memory has a different field order per account — on affected accounts the scanner's start-marker search landed inside a nested JSON object, producing an invalid fragment that was silently discarded. The scanner now buffers preceding memory regions and correctly locates the true blob opening regardless of field order.

Fixed the Helminth subsumed badge (green "H") not appearing in the Completionist Research Labs tab. Subsumed warframes with qty=0 were excluded from the inventory map so the badge condition always evaluated against undefined.

Fixed combined-weapon components being incorrectly marked as unowned. Weapons that are ingredients for another weapon (e.g. Kohmak → Twin Kohmak) were being redirected to their combined parent, causing the base weapon to show "—" even when owned. The redirect now only applies to warframe/archwing component parts.

✨ New — Auction Rate Limiter
Warframe.market enforces a separate limit of 10 requests per minute on contract endpoints (rivens, liches, sisters). FrameForge now applies this limit correctly in addition to the existing 3 req/sec general limiter, preventing 429 errors when browsing or managing riven auctions.

📌 Note
The "Sisters" tab in Market Helper has been renamed to "Variants" to better reflect the full scope it will cover (Sisters of Parvos, Liches, Tenet and Kuva weapons).

---

## v2.3.0

Previous release.
