# History, decisions, and current state

## Current state (2026-12-19)

**Live:** everything through commit `608ce70` ("Add Appetizers section and maintenance setup", deployed 2026-12-19, both Actions runs green). Nothing else is pending.

What that commit added:
- New **Appetizers** section (`appetizers/index.md`, order 900, icon `star`). Bacon-wrapped dates, endive cups (from `holiday-meals/`) and pickled deviled eggs (from `sides/`) moved there with `git mv` and retagged `Appetizer`. Their URLs changed.
- `Appetizer` added to the Course legend on `welcome.md`.
- `CLAUDE.md`, `project-context/`, `scripts/inventory.py`, `.claude/settings.json` (permission allowlist) committed; `CLAUDE.md`, `project-context/`, `scripts/` and `recipe-inbox/` excluded from the site in `retype.yml`.
- `source:` front matter on every recipe (not published).
- `recipe-inbox/` drop folder (local only, gitignored).
- Workflow bumped to `actions/checkout@v4`.

## How the site got here

1. **Deployment fixed.** The workflow file was in the repo root instead of `.github/workflows/`. Pages was then pointed at the `retype` branch. Removing `update-branch: true` made the action create throwaway branches, so `branch: retype` + `update-branch: true` are both required.
2. **Pages missing from the sidebar.** Caused by `layout: page` in front matter, and by a root `README.md` silently replacing `welcome.md`. Both removed.
3. **First recipes** (Christmas, Thanksgiving, Air Fryer Pork Chops) built from Word docs. Thanksgiving timeline removed on request. Footer year made dynamic with `{{ year }}`.
4. **Badge legend** added to the Welcome page.
5. **Sections:** Holiday Meals, Quick Dinners, then Sides (from a scanned PDF with handwritten notes).
6. **Mains, Soups, Drinks** added from four PDFs; ranch chicken went to Quick Dinners. Nav reordered so Mains is above Quick Dinners and Sides is below Soups.
7. **Jason Asano's Lemonade** added to Drinks.
8. **Desserts** section added (4 recipes).
9. **Full badge pass:** every recipe got a course badge plus dietary badges; `Soup` and `Drink` added to the legend; Christmas "GF"/"DF" changed to full labels; Thanksgiving got per-dish course badges; time badges standardized to amber.
10. **Notes added:** soy-free note on Thanksgiving (dairy-free butter often has soy); gluten-free broth warnings on Christmas, Thanksgiving, Mustard Cream Pork Chops, and Butternut Squash Soup.
11. **More recipes:** coconut jasmine rice (Sides), two mahi recipes (Mains), two Christmas Eve appetizers.
12. **Appetizers section** created.
13. **Maintenance setup:** CLAUDE.md, project-context files (02 dropped as a duplicate of CLAUDE.md), `source:` front matter, `scripts/inventory.py`, `recipe-inbox/`, project permission allowlist, checkout@v4. Published together with item 12.
14. **Repo README** added at `.github/README.md` (not the root, which would hijack the home page).

## Decisions Conor made

- Preview first, publish only on his say-so, batch into one commit.
- Sous vide tri-tip: 20–24 hours (not the source's 4).
- Esquites: 3 cans fire-roasted corn (drained), 2 pinches salt and pepper, ½ tsp ancho chili powder, 2 small shallots minced, 4 oz cotija.
- Pickled deviled eggs: double the pickling liquid; break candied bacon into shards and press into the eggs just before serving.
- Mahi rice bowls: the source lists 1 tbsp rice vinegar but only used 2 tsp; the extra 1 tsp goes in the glaze.
- Holiday Meals landing page now says the Christmas and Thanksgiving *dinners* are DF/GF (the appetizers weren't).
- Lemonade page credits *He Who Fights with Monsters* by Shirtaloon (Book 4).
- No animal-rennet notes on Vegetarian recipes.
- Section is spelled "Appetizers".

## Known soft spots

- `soups/butternut-squash-soup.md`: the source scan was mostly unreadable, so the recipe was reconstructed from the visible parts and the standard Food Network version. Verify against the original if Conor has it.
- `desserts/blueberry-shortbread-bars.md`: source says "½ teaspoon ice water, or more if needed". Kept as written.
- The "Makes ~6 cups" yield on the lemonade is an estimate (source said "1 recipe").
- The workflow's `retypeapp/action-build` and `action-github-pages` steps are pinned to `@latest`; if a deploy breaks after a Retype release, check there first.
