# Artist page backup

Created 2026-11-23T11:57:30.363534+05:30 before redesign.

- Original branch `drum`
- Original commit `ecc9b42e20cf01e4b3722cabcc3f051de95669ff`
- Git backup branch `backup/artist-page-before-redesign-2026-11-23` points to the original committed baseline
- This directory stores the pre-redesign working copies, including work that was uncommitted or untracked
- `WORKTREE.txt` records pre-redesign modified and untracked paths. `SHA256SUMS` records every copied path and its integrity hash.

## Restore the artist section

From the repository root, compare the saved files under `apps/web/components/artists/` in this directory against the current files. Copy the saved component directory contents back to `apps/web/components/artists/` to restore the previous components. Remove redesign-only components only after checking that they contain no later work you want to keep.

Compare the saved `apps/web/app/page.tsx` with the current home page and restore the original artist stack wrapper as needed. Merge only artist-related differences from any shared files you restore so that separate work stays intact. The saved `apps/web/public/assets/artists/` directory contains the original art and supplied video. Restore only the asset files you need.

To verify the backup files, run `shasum -a 256 -c SHA256SUMS` from this directory. For the committed baseline, inspect the backup branch with `git show`.
