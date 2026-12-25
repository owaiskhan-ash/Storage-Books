# Book Marketing Images — Master Prompt (saved)

Use this file for **every** book-cover upload batch. **Only the date changes** — everything else stays exactly as written below.

- `{{DATE}}` = the batch folder name, e.g. `26th december`, so the output folder is `26th december Day/` and the file is `26th december Day/-<short-slug>-marketing.jpg`.
- Past batch for reference: `original-repo/25th december Day/` (with `skip-list.txt` for filtered books).
- Do not edit the prompt text between batches. Change `{{DATE}}` only.

---

## The prompt (copy verbatim, replace `{{DATE}}` only)

```
MASTER PROMPT — Book Marketing Images

For each cover file I upload, call generate_image DIRECTLY as your very first action.
Do NOT analyse the cover first, do not explain your plan, do not ask questions, do not
offer options or variants — one generate_image call per cover, then move to the next.
Only report which files succeeded/failed.

IMAGE SPEC (identical every time):
- Physical board book standing COMPLETELY UPRIGHT, perfectly vertical, front cover
  facing the camera straight on, 100% of cover visible, sharp edges. NEVER tilt,
  rotate, angle, skew, or bend the book.
- ORIENTATION IS THE HIGHEST PRIORITY: every word on the cover reads HORIZONTALLY
  left-to-right in straight horizontal lines, exactly as printed on the real book.
  If I provide a source photo, it may be lying rotated — ignore its rotation, stand
  the book upright, and reproduce the UPRIGHT layout. No vertical, diagonal, or
  sideways text anywhere on the cover. No artwork rotated 90°.
- Cover artwork reproduced unchanged (characters, title, layout exactly as printed),
  only slightly brighter, vivid saturated colors.
- Book is the large dominant hero filling the frame.
- Surface/table matching the book's world; dramatic studio lighting from upper left
  with a deep side shadow; a few glowing 3D floating elements from that cover's
  story (minimal, supportive, never covering the cover); palette from the cover's
  dominant colors; heavily blurred low-detail background with bokeh orbs and dust
  particles; ultra-detailed 2K, HD illustration style; NO text overlays, NO watermarks.

FAILURE RULES:
- Content filter decline → retry once using the real cover as the reference image
  (images param), stripping any IP names from the prompt. If that also declines,
  skip permanently and add the title to a skip list. Never retry past that.
- Any other failure → retry once, then skip and log it.
- Never generate the same book twice.

BATCH FLOW: 10 covers per batch → generate all 10 → commit → push → open PR with
--body → merge immediately with gh pr merge <n> --merge. Fast, no commentary.
```

```
OUTPUT: one JPG per cover, path "{{DATE}} Day/-<short-slug>-marketing.jpg", 4:5.
```

---

## Batch mechanics (fixed, same every batch)

1. **One `generate_image` call per cover, as the very first action.** No analysis, no plan, no options/preview questions.
2. **Output:** `{{DATE}} Day/-<short-slug>-marketing.jpg`, 4:5 aspect.
3. **Batch of 10:** generate all 10, then commit → push → `gh pr create --body ...` → `gh pr merge <n> --merge`.
4. **Report only:** which files succeeded and which failed.
5. **Skip list:** failed/filtered titles go to `{{DATE}} Day/skip-list.txt` and are uploaded as-is when the user asks; a book is never generated twice.
