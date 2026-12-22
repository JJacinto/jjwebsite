# Anchorage case: Shared Policies

Status: the English text is in, the case is hidden and not built.

The GitHub repo is public, and so is its history. Keep raw answers and open questions in the project thread, not in this file, and commit only text João has cleared.

## Rules for the text

- Business numbers are rounded, never exact.
- No client names, people or details that identify a client.

## Before it goes live

- João clears the points still open in the project thread.
- Add a hero image at `/assets/images/case-anchorage.avif` (or change the path in `src/data/cases.ts`), and replace the `[TODO: hero image]` in `src/components/cases/PoliciesPermissionsBody.astro`. `tests/case-guards.spec.ts` fails on a visible case that still has a `[TODO`.
- Add `data-pt` and the `…Pt` fields once the English is final, then the other languages through the usual translate script.
- Flip `hidden: true` to false, and point the "Writing it up" card on `/case-studies` and the home Work wall tile to the case.
- Update the "40-step admin flow" wording on the home, About and work pages. The number counts separate operations, one per vault.
