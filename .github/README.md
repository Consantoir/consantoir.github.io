# Conor's Favorite Recipes

Source for **https://consantoir.github.io/**, a personal recipe site built with [Retype](https://retype.com) and hosted on GitHub Pages.

## How it works

- Each recipe is a Markdown file. Each folder (`mains/`, `sides/`, `desserts/`, ...) is a section in the site's sidebar, with an `index.md` as its landing page.
- Pushing to `main` runs `.github/workflows/retype-action.yml`, which builds the site into the `retype` branch. GitHub Pages serves that branch. Don't edit `retype` by hand.

## Working on it locally

```bash
retype start --port 5007        # live preview at http://localhost:5007/
python scripts/inventory.py     # rebuild the recipe inventory and check every recipe
retype build --output <tmp dir> # clean build; should report 0 errors, 0 warnings
```

## What's in the repo

| Path | Purpose |
|---|---|
| `welcome.md` | Home page and badge legend |
| `<section>/` | Recipe sections and their pages |
| `retype.yml` | Site config, including which files are kept off the site |
| `CLAUDE.md` | Full maintenance guide: templates, badge rules, publishing steps |
| `project-context/` | Standing instructions, recipe inventory, templates and history for the Claude Project |
| `scripts/inventory.py` | Generates `project-context/03-recipe-inventory.md` and checks for missing sources, badges and links |
| `recipe-inbox/` | Local drop folder for new recipe files (gitignored, never committed) |

This README is in `.github/` on purpose: a `README.md` in the repo root would replace `welcome.md` as the site's home page.
