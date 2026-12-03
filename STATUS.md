# PitWatch 3D: status

Updated 2026-11-30. See `README.md` for features and `AGENTS.md` for the working rules and the full update log.

## Current state

- The fork is synced to the parent at `0201f6c`, which delivered the bug-fix wave (`#53`–`#62`) and the design issues (`#65`–`#107`). Four tickets stayed open on the tracker (`#38`–`#41`) describing work that was already on `main`; they were verified against the tree and closed on 2026-12-03. No open ticket remains.
- The app is a landing page (`#/`) and a dashboard (`#/overview`, `#/monitor`, `#/findings`, `#/rules`, `#/uncertainty`, `#/about`), plus Terms, License and Contact pages.
- The simulated mine has two pits, two waste dumps, a settling pond, a road network and permit zones that follow the workings. The five planted findings are R1-1 (critical), R2-1 (high), R1-2 (medium), R3-1 (medium) and R1-3 (low).
- The two surveys (641 × 641 cells at 4 m over 2,560 m) build in parallel in two Web Workers. The startup time recorded here was measured on the earlier 2,048 m grid and has not been re-measured since; the baseline worker also paints the decorative ground around the block.
- The landing page drives one 3D model with a Baseline–Current slider and two overlay switches; the 3D map keeps its camera presets, a closed "Map key" on the stage, and layer switches folded into dropdowns.
- Findings can be copied as a link, downloaded as CSV (every row marked simulated) or as a PDF with a plan of the lease and the real symbols (every page marked simulated), and printed as a report. A long finding continues across pages. A link such as `#/monitor?finding=R2-1` opens the map on that finding.
- Point readings model both survey uncertainties: vertical for elevations and change, horizontal for position, the lease side and the safety-buffer edge, each read as unconfirmed where the 2σ error band crosses it. Measurements quote the propagated uncertainty of each figure, grade included.

## Checks

`npm run verify` passes (287 unit tests in 34 files; typecheck, lint and format check clean) on 2026-12-03, and the full `npm run test:e2e` was re-run on that tree for the first time since the site grew to 2,560 m: 181 of 184 checks with two workers. All three failures were readiness timeouts under parallel browsers (`apron` at 390 px, `terrain-resolution`, `map-width`); the same files run 11 of 11 at one worker, which is what CI uses. The `AGENTS.md` entry of 2026-12-03 records the 60 s budgets that had made CI red since 2026-11-27 and the levels they were raised to. The 2026-10-29 four-width sweep predates the larger site and the page rebuilds and should not be quoted as current.

## Next

No open tickets in this fork or the parent. Candidate follow-ups are the known limits below rather than filed work.

## Known limits

- Frame rate on a real GPU has not been measured; the A/B in `AGENTS.md` used software rendering.
- No licence has been chosen, so the License page says all rights are reserved. The Terms text is a draft without legal review.
- Data is entirely synthetic. A real GeoTIFF provider needs sample data to design against.
- Horizontal survey error is modelled as a symmetric band in plan (1σ quoted, 2σ used for the side verdicts). It is not used to shift the derived cell grid or the engine's findings, which classify whole 4 m cells by their centre; the Inspector says so.
- The report draws Latin, Greek sigma/delta and punctuation; a name in another script prints `?`.
