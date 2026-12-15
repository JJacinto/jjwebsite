# Anchorage case: Policies and permissions (40 → 1)

Draft outline and questions for João. Status: skeleton only, hidden, not built.

The GitHub repo is public, and so is its history. Answer the questions in the project thread, not in this file, and commit only text Anchorage is happy to see in public.

## What the site already says (the only facts used)

| Fact | Where |
|---|---|
| Anchorage Digital, crypto infrastructure for institutions | `src/components/about/Journey.astro:30` |
| Role: Senior Product Designer (IC), Core Experience, 2024 to now | `src/components/about/Journey.astro:31` |
| A 40-step admin flow for policies and permissions became one configuration step | `src/components/home/WorkWall.astro:24`, `src/pages/case-studies/index.astro:68` |
| The project was called Shared Policies; João shaped how the development team approached it | Carlos Santos kudos, `src/pages/index.astro` (testimonials) |
| The About story (tangle, parts, orbits, cut, one step) is this redesign | `src/pages/about.astro:152` |
| 2026 Impact Award at Anchorage (recognition only, no figures) | `src/pages/about.astro:154` |

Everything else in the draft is `[TODO: João to confirm]`.

## Outline (3 to 4 minute read, same shape as the other cases)

1. **Hero.** Title, one-line subtitle, facts (role, responsibilities, team, duration), one image that can be public.
2. **30-second summary** (from `cases.ts`): problem, what we cut, what shipped, result.
3. **Context.** What a policy is at Anchorage, in one plain sentence for a non-crypto reader. Who set them up, what the 40 steps cost, why now.
4. **Decision 1: find the model.** Map the 40 steps, find the few concepts they repeat. Before map behind an expander.
5. **Decision 2: cut to one step.** What was cut or merged, the trade-off, who had to agree (compliance, security).
6. **Decision 3: build it with engineering.** What João gave the team; rollout.
7. **Result.** 40 → 1 plus one more real number, what changed for clients and the team, the Impact Award if it was for this.
8. **Public abstract** (for AI readers and the gate): 2 to 3 sentences, no confidential detail.

## Questions for João

Answer in any order; short answers are fine. Each one maps to a TODO.

**Problem and context**
1. Who set up policies before: client admins, Anchorage ops, or both? Roughly how many clients or admins?
2. What did the 40 steps cost? Mistakes, support tickets, onboarding days, lost or delayed deals. Any number you can say in public?
3. How were the 40 steps counted? (Clicks, screens, separate tasks?) The number needs to survive a sceptical reader.
4. What started the project, and who asked for it?

**Decisions and trade-offs**
5. What was the model you found under the 40 steps? (E.g. roles, quorums, scopes, templates.)
6. What did you cut or merge to get to one step, and what did it cost? Who pushed back?
7. Did compliance, security or regulators shape the design? How?
8. What did you hand engineering (spec, state model, prototype, code)? Did you write or review code?
9. Anything you'd do differently?

**Impact**
10. A second number besides 40 → 1: setup time, adoption, tickets, errors, revenue unblocked?
11. Was the 2026 Impact Award for this project?
12. Is there a quote we can use, and from whom (with permission)?

**What can be public**
13. Can the case name "Shared Policies"? Can it show real UI, or only redrawn screens?
14. Do you need Anchorage's sign-off before publishing? Who gives it?
15. Should this case stay behind the gate, or be the one open flagship case?

**Metadata**
16. Year and duration of the project.
17. Team size and your responsibilities.

## To ship it later

- Replace every `[TODO: João to confirm]` in `src/data/cases.ts` and `src/components/cases/PoliciesPermissionsBody.astro`.
- Add a hero image at `/assets/images/case-anchorage.avif` (or change the path).
- Add `data-pt` Portuguese once the English is final; other languages through the usual translate script.
- Flip `hidden: true` to false, and point the "Writing it up" card on `/case-studies` and the home Work wall tile to the case.
