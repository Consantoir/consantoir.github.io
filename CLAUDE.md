# Arktos Cooks — maintenance guide

A personal recipe site built with [Retype](https://retype.com) (Markdown → static site) and served by GitHub Pages at https://arktoscooks.com/.

## How publishing works

- Edit Markdown on `main` and push. `.github/workflows/retype-action.yml` builds the site and force-updates the `retype` branch (`branch: retype`, `update-branch: true` — both required, or the action creates throwaway branches).
- GitHub Pages serves the `retype` branch from `/`. A second run, "pages build and deployment", follows automatically.
- Never edit the `retype` branch by hand. `.retype/` and `retype.manifest` are build output and are gitignored.
- Check a deploy: `gh run list --repo Consantoir/consantoir.github.io --limit 2`

## How the owner requests recipes

The usual request looks like: *"New recipe in `recipe-inbox/` — add it to Mains. Changes: double the garlic."*

- New source files (PDF scans, Word docs, screenshots) go in **`recipe-inbox/`** at the repo root. Look there first. Don't browse `Downloads/`: it holds unrelated personal documents. If a file was attached or pathed directly in chat, use that.
- After a recipe from the inbox is published, move its source file to `recipe-inbox/done/`.
- `recipe-inbox/` is gitignored and excluded from the site. Never commit its contents.
- If the request doesn't name a section, suggest one and confirm before writing.

## Workflow the owner expects

1. Add or change recipes locally.
2. Run `python scripts/inventory.py`. It regenerates `project-context/03-recipe-inventory.md`, the Recipe Index table and `assets/recipe-data.js`, and fails if any recipe is missing a `source:`, a badge line, or a link from its section's `index.md`, if its `tags:` don't match its badges, or if a cross-link is broken. Fix anything it reports (`--fix-tags` rewrites every `tags:` line from the badges).
3. Run the local preview (`retype start --port 5007`, then http://localhost:5007/) and give the owner the link.
4. **Do not push until the owner says "publish"** (or similar). Batch related changes into one commit.
5. Before publishing, run a clean build and confirm 0 errors / 0 warnings:
   `retype build --output <scratch dir>` (live-reload errors about `*.md.tmp.*` files are harmless races).
6. After pushing, confirm both Actions runs succeed, then update the "Current state" section of `project-context/05-history-and-current-state.md` and add a line to its history.

## Where this runs

- Set up on the owner's Windows PC: Retype CLI (`retype`), GitHub CLI (`gh`, logged in as the repo owner), Python 3.12 with `pypdfium2` in the user site-packages. Commands here assume Git Bash.
- A cloud session or another machine won't have these. Install Retype (`npm install -g retypeapp` or `dotnet tool install retypeapp --global`) and `pip install pypdfium2`, and push through the session's GitHub access instead of `gh`. The Windows paths in the PDF section won't apply. `recipe-inbox/` is local only, so ask the owner to attach source files directly.

## Project context files

`project-context/` holds the files the Claude Project uses: `01-project-instructions.md` (standing rules), `03-recipe-inventory.md` (generated, never edit by hand), `04-recipe-template.md`, and `05-history-and-current-state.md` (keep current). This file (`CLAUDE.md`) is the single source of truth for how the site works; don't copy it into `project-context/`.

## Site structure

Each folder is a nav section; its `index.md` is the landing page. Higher `order:` = higher in the sidebar.

| Order | Folder | Section |
|---|---|---|
| 1000 | `welcome.md` | Welcome (home page + badge legend) |
| 950 | `holiday-meals/` | Holiday Meals (one subsection per menu) |
| 950 *(within Holiday Meals)* | `holiday-meals/christmas/` | Christmas Dinner (subsection, one page per dish) |
| 940 *(within Holiday Meals)* | `holiday-meals/christmas-dinner-for-two/` | Christmas Dinner for Two (subsection, one page per dish) |
| 900 *(within Holiday Meals)* | `holiday-meals/thanksgiving/` | Thanksgiving (subsection, one page per dish) |
| 900 | `appetizers/` | Appetizers |
| 850 | `mains/` | Mains |
| 800 | `quick-dinners/` | Quick Dinners |
| 550 | `soups/` | Soups |
| 525 | `sides/` | Sides |
| 500 | `drinks/` | Drinks |
| 450 | `desserts/` | Desserts |
| 400 | `recipe-index.md` | Recipe Index, last in the sidebar (every recipe, searchable by name and tag; table is generated) |

Pitfalls already hit:
- `layout: page` in front matter hides a page from the sidebar. Don't use it.
- A root `README.md` silently replaces `welcome.md` as the home page. Don't add one. The repo README lives at `.github/README.md` (GitHub shows it on the repo page; Retype ignores dot-folders).
- `CLAUDE.md`, `project-context/`, `scripts/` and `recipe-inbox/` are listed under `exclude:` in `retype.yml` so they aren't published. Only `recipe-inbox/` is gitignored; the rest are committed.

## Adding a recipe

1. Create `<section>/<kebab-name>.md` with front matter `label:` (short sidebar name), `order:` (position within the section), `tags:` (fill in by running `python scripts/inventory.py --fix-tags` after writing the badge line), and `source:` (where it came from: site/author and the source filename, plus "owner's changes" if any). `source:` is never published; it feeds the inventory.
2. Add a `[!ref Full Title](file.md)` line to that section's `index.md`.
3. When moving a recipe, use `git mv`, update both landing pages, and fix any relative links (e.g. the coconut rice ↔ mahi bowls cross-links). Moving changes the page URL; tell the owner.
4. New section: new folder + `index.md` with `label`, `order`, `icon`, a badge line, a one-line blurb, and a "Recipes in This Section" list. Add it to the table above. A subsection is the same thing one level down (e.g. `holiday-meals/christmas-dinner-for-two/`): link its `index.md` from the parent's `index.md`. `inventory.py` handles one level of nesting.
5. Run `python scripts/inventory.py`.

### Page template

```markdown
---
label: Short Name
order: 900
tags: ["Main Course", "Gluten-Free"]
source: "Site or author (filename.pdf)"
---
# Full Recipe Title

[course badge] [dietary badges] [Serves N] [other at-a-glance badges] [~time]

One- or two-sentence description. *Source credit if there is one.*

---

## Ingredients

+++ Group Name
- item
+++ Another Group
- item
+++

---

## Instructions

1. **Short verb phrase** — what to do, with **key temps and times** bolded.

---

!!!tip Title
Advice from the source's notes.
!!!
```

- Use tabs (`+++`) for ingredient groups. Holiday menus are subsections with one page per dish, so every dish has its own tags and Recipe Index entry. The one multi-dish page (sous vide tri-tip) uses collapsibles (`==- Title` … `===`) with Ingredients/Instructions tabs inside.
- Turn every note in the source into a callout: `!!!warning` (things that go wrong / plan-ahead), `!!!tip` (technique), `!!!info` (swaps, background), `!!!success` (storage, finishing touches).
- Plain, direct wording. Keep the source's quantities; if the source is inconsistent, ask the owner rather than guessing.

## Tags and search

**Owner rule: every recipe must appear in the Recipe Index, and every tag must be searchable.**
- New recipe: give it a badge line, run `python scripts/inventory.py --fix-tags`, and check it shows up in the `recipe-index.md` table and in `assets/recipe-data.js`. Commit both generated files with the recipe.
- New tag: a badge only becomes a searchable tag if it's in `TAG_BADGES` in `scripts/inventory.py`. When adding a new course, dietary or at-a-glance badge, add it there (and to the badge table below and the `welcome.md` legend), then run `--fix-tags` so it reaches every recipe's `tags:`, the Recipe Index chips, and the sidebar/header tag pickers.
- Keep the Recipe Index at the bottom of the sidebar: its `order:` must stay lower than every section's (currently 400; Desserts is 450).

- Each recipe's `tags:` front matter mirrors the tag-worthy badges on its first badge line: every course and dietary badge, plus `Make Ahead`, `Make Ahead & Freeze`, `Air Fryer`, `Sous Vide` and `Party Starter` (list in `TAG_BADGES` in `scripts/inventory.py`). Servings and times are not tags. Badges are the source of truth; `inventory.py --fix-tags` syncs them, and plain `inventory.py` fails on a mismatch. Retype builds `/tags/<tag>/` pages from them.
- Tag search is custom JS loaded on every page by `_includes/head.html`: `assets/recipe-search.js` + `.css` (hand-written) and `assets/recipe-data.js` (generated). It adds a tag picker to the sidebar Filter box (picking a tag swaps the sidebar to matching recipes until cleared), to the header Search popup (picking a tag opens the Recipe Index filtered to it), and the search box + tag chips on `recipe-index.md`.
- `recipe-index.md`: the table between `<!-- index:start -->` and `<!-- index:end -->` is generated; edit the text above it freely. Index URLs take `?tags=gluten-free,vegan&q=text`.
- Retype re-renders page content after load and drops event listeners, so the index page JS listens at the document level. Keep it that way.

## Colors and Retype Pro

- **Forest and fur** is the owner's chosen palette, in a medieval tavern style built around Arktos, the owner's D&D bear: plank walls, parchment recipe sheets, a timber header with gold trim. Keep the menus and header darker than the wall behind the parchment. Every color needs a light and a dark value, and text should have at least 4.5:1 contrast.
- Main colors (accent, background, links, headings) are in `retype.yml` under `theme:`. Everything else (grays, badge colors, wood, parchment, lettering, phone margins) is in `assets/tavern.css`, because Retype ignores some grays and badge colors when they're set in `retype.yml`. `assets/recipe-search.css` uses the same variables, so don't put fixed colors there.
- Titles use Germania One (`assets/germania-one.woff2`). Ingredients and steps stay in the plain font so they're easy to read while cooking.
- Images: `assets/tavern-wide.webp` (home page on a computer), `assets/arktos-cooks-logo.webp` (home page on a phone), `assets/arktos-icon.png` (header) and `favicon.png` (browser tab).
- Badge colors: `success` green, `primary` purple, `danger` red-brown, `warning` amber, `info` green outline, `contrast` dark brown.
- `assets/tavern.css` targets Retype's own element names, so the workflow pins Retype 4.6.0. Before moving to a newer version, check a recipe, the home page and the Recipe Index at phone and computer widths, in light and dark.
- Breadcrumbs, the "On this page" menu, "See also" links and `theme:` are Retype Pro features. The live build unlocks them with the Retype Pro key registered to arktoscooks.com, stored as the `RETYPE_KEY` repo secret and passed in `.github/workflows/retype-action.yml`. Never commit the key.
- Local `retype start` uses the Pro preview (`start: pro: true`), so it needs no key. A local `retype build` without the key leaves the Pro features out.

## Badges

Every recipe's first badge line goes: **course → dietary → servings/yield → other → time.** Use these exact strings (the legend on `welcome.md` must list every course and dietary badge in use — update it when adding one):

| Kind | Badge |
|---|---|
| Course | `Appetizer` primary · `Main Course` contrast · `Complete Meal` success · `Side` ghost · `Soup` primary · `Sauce` ghost · `Drink` primary · `Dessert` danger |
| Dietary | `Vegan` success · `Vegetarian` success · `Dairy-Free` success · `Gluten-Free` info · `Soy-Free` secondary |
| At a glance | `Serves N` / `Makes N` info · `~N min` warning · `Make Ahead` warning · `Make Ahead & Freeze` success · `Air Fryer` warning · `Sous Vide` warning · `Party Starter` success |

Syntax: `[!badge text="Gluten-Free" variant="info"]`. Use full labels, never "GF"/"DF".

Dietary tagging rules:
- Tag only when **every** ingredient qualifies. Processed items (soy sauce, Worcestershire, mayo, panko, store-bought crust, candied nuts) usually block Gluten-Free and/or Soy-Free.
- Recipes tagged Gluten-Free that use broth/stock get a `!!!warning Keeping it gluten-free` callout to buy a broth labeled gluten-free.
- "Dairy-free butter" often contains soy — the Thanksgiving pages have a soy-free callout for this.
- Owner decision: no note about animal rennet in cheese on Vegetarian recipes.

## Owner preferences captured so far

- Sous vide tri-tip: 20–24 hours at 131°F (not the 4 hours in the source).
- Esquites: 3 cans fire-roasted corn, 2 pinches salt/pepper, ½ tsp ancho, 2 small shallots, 4 oz cotija.
- Pickled deviled eggs: doubled pickling brine; candied bacon broken into shards on top.
- Jason Asano's Lemonade credits *He Who Fights with Monsters* by Shirtaloon (Book 4).
- Thanksgiving page has no cooking timeline (removed on request).
- Footer year is dynamic via `{{ year }}` in `retype.yml`.

## Extracting recipes from PDFs (Windows machine)

Source files come from `recipe-inbox/` (see above). Many PDFs are scans with no text layer. Render pages to a scratch/temp folder, not into the repo.

- `pypdfium2` lives in the user site-packages: `sys.path.insert(0, 'C:/Users/coach/AppData/Roaming/Python/Python312/site-packages')`.
- Try `page.get_textpage().get_text_range()` first; if empty, render with `page.render(scale=2).to_pil().save(...)` and read the PNG visually. Include handwritten notes — they're the owner's edits.
- Set `PYTHONIOENCODING=utf-8` when printing (fractions and emoji crash the cp1252 console). Note `python -I` ignores that variable, so avoid printing non-ASCII under `-I`.
- A harmless `failed to delete '.git/worktrees/retype-clean': Permission denied` warning appears on commits; ignore it.
