# T3 Code personal fork — setup handover

## What was done (13 Oct 2026)

- Forked `pingdotgg/t3code` (MIT) to `HarjjotSinghh/t3code`.
- Cloned to `/Users/harjjotsinghh/Documents/Projects/t3code`.
- Remotes: `origin` = personal fork, `upstream` = `pingdotgg/t3code`.
- Branches: `main` tracks upstream nightly, `mine` is the working branch for local patches.
- Installed the Vite+ toolchain (`vp` v1.1.0) via `curl -fsSL https://vite.plus | bash`.
  Added `. "$HOME/.config/vite-plus/env"` to `~/.zshrc`.
  Non-interactive shells: source fails on zsh completion, so export
  `PATH="$HOME/.local/share/vite-plus/bin:$PATH"` instead.
- `vp i` completed (4 min). Some `Failed to create bin ... vite/vitest` warnings are expected:
  `vp` supplies those binaries itself.
- Dev server verified running from source: `vp run dev --home-dir "$HOME/.t3/dev/userdata"`.
  Server on `http://127.0.0.1:13773`, web on `http://localhost:5733`, pairing URL printed in the log.
- Added `/Users/harjjotsinghh/.local/bin/t3fork-sync` to fetch upstream, fast-forward `main`,
  rebase `mine`, and re-run `vp i`.

## Daily workflow

1. Fix a bug on `mine`.
2. Dev loop: `vp run dev --home-dir "$HOME/.t3/dev/userdata"` (never point dev at `~/.t3/userdata`).
3. Checks: `vp test run <files>`, `vp lint <files>`, `vp run --filter <package> typecheck`.
4. Daily driver build: `vp run dist:desktop:dmg` writes an unsigned DMG to `release/`.
   Quit the installed T3 Code first; installing over it while a session runs kills that session.
5. Sync with upstream nightly: `t3fork-sync`.

## Gotchas

- Installed release channel is v0.0.45; upstream nightly ships as `v0.0.46-preview.*` tags off `main`.
- Dev state lives in a separate home dir, so threads and projects from the installed app are absent.
  See `AGENTS.md#test-data` for copying a database snapshot.
- `T3CODE_DEV_AUTH_TOKEN` in a gitignored `.env` gives one reusable dev credential across worktrees.
  It is an admin secret; keep it out of commits.
- CONTRIBUTING.md states the maintainers are not seeking outside contributions, and features need
  prior approval. Maintaining private patches on `mine` avoids that process entirely.
- Local DMG builds are unsigned, so macOS Gatekeeper needs a manual allow on first launch.

## Next steps

1. List the nightly bugs worth fixing, each with a repro.
2. Fix one on `mine`, run the three checks, then build the DMG and install it.
3. Decide which fixes to send upstream as focused bug-fix PRs.
