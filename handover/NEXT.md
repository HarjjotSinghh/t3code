# Personal fork handover

## What this fork is

`origin` = https://github.com/HarjjotSinghh/t3code.git (personal fork), `upstream` =
https://github.com/pingdotgg/t3code.git. `main` tracks upstream; all local work lands on `mine`.
Sync with `/Users/harjjotsinghh/.local/bin/t3fork-sync` (fetch upstream, fast-forward `main`,
rebase `mine`, re-run `vp i`).

Toolchain: Vite+ (`vp`). Put `$HOME/.local/share/vite-plus/bin` on `PATH`; do not source
`~/.config/vite-plus/env` non-interactively, its zsh completion eval fails.

## Done: sidebar lane avatars (commit 93d468abd7)

Lane threads titled `<TAG> · <Character> · <role>` show the character's face left of the title.

- `apps/server/src/laneAvatars.ts` — `GET /api/lane-avatars/<slug>.png`, reads
  `~/.agents/cos/avatars` (override with `T3CODE_LANE_AVATARS_DIR`), slug-validated, 404 on miss.
- `apps/server/src/server.ts` — one import plus one layer entry.
- `apps/web/src/components/LaneAvatar.tsx` — slugifies the second `·` segment, renders a
  `size-4 rounded-full` image, renders nothing when the title has no second segment or the PNG
  404s.
- `apps/web/src/components/Sidebar.tsx` — one import, two JSX insertions.
  Deliberately no field in `packages/contracts/src/settings.ts`: shared contracts widen the rebase
  surface, and the feature already self-disables per thread.

Images live at `/Users/harjjotsinghh/.agents/cos/avatars/` (10 PNGs, 256x256). Copyrighted art:
never commit them here and never push them anywhere.

Verified 14 Oct 2026 against a dev server on an isolated home dir
(`/Users/harjjotsinghh/.t3/dev-avatars`, seeded by `vp run migrate-dev-db --base-dir ...`):
route returns the real bytes, path traversal and unknown names 404, and a Playwright pass found
6 lane rows with decoded 256x256 faces and ~30 ordinary rows unchanged.

## Next

- To run the fork as the daily driver: `vp run dist:desktop:dmg`, then install the DMG over
  `/Applications/T3 Code (Nightly).app`. Quitting the installed app kills every running lane, so
  do it between sessions.
- Rebase `mine` onto upstream `main` before building; the avatar change touches 2 upstream files
  by 3 lines each, so conflicts should stay trivial.
