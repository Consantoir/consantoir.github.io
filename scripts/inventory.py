"""Regenerate project-context/03-recipe-inventory.md from the recipe pages.

Run from anywhere:  python scripts/inventory.py
Run it after adding, moving, renaming, or removing a recipe, or after changing badges.
Exits with code 1 (and lists the problems) if a recipe is missing a source,
a badge line, or a link from its section's index.md, or if its `tags:` don't
match its badges.

It also regenerates the searchable Recipe Index:
  - the table in recipe-index.md (between the index:start / index:end markers)
  - assets/recipe-data.js (tag list + recipes, used by the sidebar tag filter)

Run with --fix-tags to rewrite every recipe's `tags:` line from its badges.
"""
import json
import datetime
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "project-context" / "03-recipe-inventory.md"
SKIP_DIRS = {"project-context", "scripts", "recipe-inbox", "node_modules", "assets", "_includes"}
INDEX_PAGE = ROOT / "recipe-index.md"
DATA_JS = ROOT / "assets" / "recipe-data.js"

# Badges that become searchable tags, in the order they appear in the tag picker.
TAG_BADGES = [
    "Appetizer", "Main Course", "Complete Meal", "Side", "Soup", "Sauce", "Drink", "Dessert",
    "Vegan", "Vegetarian", "Dairy-Free", "Gluten-Free", "Soy-Free",
    "Make Ahead", "Make Ahead & Freeze", "Air Fryer", "Sous Vide", "Party Starter",
]


def front_matter(text):
    if not text.startswith("---"):
        return {}
    block = text.split("\n---", 1)[0]
    fm = {}
    for line in block.splitlines()[1:]:
        m = re.match(r"^(\w+):\s*(.*)$", line)
        if m:
            fm[m.group(1)] = m.group(2).strip().strip('"')
    return fm


def badges(text):
    line = next((l for l in text.splitlines() if l.startswith("[!badge")), "")
    return re.findall(r'text="([^"]+)"', line)


def badge_pairs(text):
    line = next((l for l in text.splitlines() if l.startswith("[!badge")), "")
    return re.findall(r'text="([^"]+)" variant="([^"]+)"', line)


def tags_from_badges(text):
    return [b for b in badges(text) if b in TAG_BADGES]


def parse_tags(value):
    value = value.strip()
    if not (value.startswith("[") and value.endswith("]")):
        return []
    return [t.strip().strip('"').strip("'") for t in value[1:-1].split(",") if t.strip()]


def tags_line(tags):
    return "tags: [" + ", ".join(f'"{t}"' for t in tags) + "]"


def slug(tag):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", tag.lower())).strip("-")


def sync_tags(path, text):
    """Rewrite (or add) the tags: line in front matter so it matches the badges."""
    want = tags_line(tags_from_badges(text))
    head, sep, body = text[3:].partition("\n---")
    lines = head.split("\n")
    lines = [l for l in lines if not l.startswith("tags:")]
    # put tags right after order: (or label:) for readability
    at = next((i + 1 for i, l in enumerate(lines) if l.startswith("order:")),
              next((i + 1 for i, l in enumerate(lines) if l.startswith("label:")), 1))
    lines.insert(at, want)
    new = "---" + "\n".join(lines) + sep + body
    if new != text:
        path.write_text(new, encoding="utf-8")
    return new


def time_badge(text):
    for t, v in badge_pairs(text):
        if v == "warning" and re.match(r"^~?\d", t):
            return t
    return ""


def order_of(fm):
    try:
        return int(fm.get("order", 0))
    except ValueError:
        return 0


def section_dirs():
    """Every folder with an index.md, plus subsections one level down
    (e.g. holiday-meals/christmas-dinner-for-two), parents first."""
    def is_section(p):
        return (p.is_dir() and not p.name.startswith(".") and p.name not in SKIP_DIRS
                and (p / "index.md").exists())

    for d in sorted(p for p in ROOT.iterdir() if is_section(p)):
        yield d
        yield from sorted(p for p in d.iterdir() if is_section(p))


def main():
    fix_tags = "--fix-tags" in sys.argv
    problems = []
    sections = []
    index_rows = []
    for d in section_dirs():
        folder = d.relative_to(ROOT).as_posix()
        index_text = (d / "index.md").read_text(encoding="utf-8")
        ifm = front_matter(index_text)
        # Sidebar position: a subsection sorts directly under its parent section.
        sort_key = (-order_of(ifm),)
        if d.parent != ROOT:
            parent_index = (d.parent / "index.md").read_text(encoding="utf-8")
            sort_key = (-order_of(front_matter(parent_index)), -order_of(ifm))
            if f"({d.name}/index.md)" not in parent_index:
                problems.append(f"{folder}/: not linked from {d.parent.name}/index.md")
        recipes = []
        for f in d.glob("*.md"):
            if f.name == "index.md":
                continue
            t = f.read_text(encoding="utf-8")
            if fix_tags:
                t = sync_tags(f, t)
            fm = front_matter(t)
            title = re.search(r"^# (.+)$", t, re.M)
            dishes = re.findall(r"^==- (.+)$", t, re.M)
            rel = f"{folder}/{f.name}"
            if not fm.get("source"):
                problems.append(f"{rel}: no `source:` in front matter")
            if not badges(t):
                problems.append(f"{rel}: no badge line")
            if f"({f.name})" not in index_text:
                problems.append(f"{rel}: not linked from {folder}/index.md")
            tags = parse_tags(fm.get("tags", ""))
            if tags != tags_from_badges(t):
                problems.append(f"{rel}: tags {tags} don't match badges {tags_from_badges(t)} "
                                "(run with --fix-tags)")
            index_rows.append({
                "title": title.group(1) if title else fm.get("label", ""),
                "url": f"/{folder}/{f.stem}/",
                "file": rel,
                "section": ifm.get("label", d.name),
                "sectionOrder": order_of(ifm),
                "order": order_of(fm),
                "time": time_badge(t),
                "tags": tags,
            })
            recipes.append((order_of(fm), f.name, title.group(1) if title else fm.get("label", ""),
                            ", ".join(badges(t)), fm.get("source", ""), dishes))
        recipes.sort(key=lambda r: (-r[0], r[1]))
        sections.append((sort_key, order_of(ifm), folder, ifm.get("label", d.name), ifm.get("icon", ""), recipes))
    sections.sort(key=lambda s: s[0])

    out = [
        "# Recipe inventory",
        "",
        f"Generated by `scripts/inventory.py` on {datetime.date.today().isoformat()}. Do not edit by hand; rerun the script.",
        "Sections are in sidebar order (higher `order` = higher). Sources come from each page's `source:` front matter.",
        "",
        "## Welcome — `welcome.md` (order 1000)",
        "",
        "Home page with the badge legend. Must list every course and dietary badge used below.",
        "",
    ]
    total = 0
    for _, order, folder, label, icon, recipes in sections:
        out += [f"## {label} — `{folder}/` (order {order}, icon `{icon}`)", ""]
        if not recipes:
            out += ["_No recipes yet._", ""]
            continue
        out += ["| File | Order | Title | Badges | Source |", "|---|---|---|---|---|"]
        for o, name, title, b, src, _ in recipes:
            out.append(f"| `{name}` | {o} | {title} | {b} | {src} |")
        out.append("")
        for o, name, title, b, src, dishes in recipes:
            if dishes:
                out.append(f"`{name}` dishes: " + "; ".join(re.sub(r"^\W+", "", x).strip() for x in dishes))
                out.append("")
        total += len(recipes)

    links = []
    for f in (f for d in section_dirs() for f in d.glob("*.md")):
        rel = f.relative_to(ROOT).as_posix()
        text = f.read_text(encoding="utf-8")
        # Links between recipes; section pages' [!ref] lists aren't cross-links.
        for target in re.findall(r"(?<!!)\[(?!!ref)[^\]]*\]\(([^):]+\.md)\)", text):
            links.append(f"- `{rel}` → `{target}`")
            if not (f.parent / target).resolve().exists():
                problems.append(f"{rel}: broken link {target}")
    out += ["## Cross-links between recipes", ""] + (sorted(set(links)) or ["_None._"]) + [""]

    OUT.write_text("\n".join(out), encoding="utf-8")
    print(f"Wrote {OUT.relative_to(ROOT)}: {len(sections)} sections, {total} recipes.")
    write_recipe_index(index_rows, problems)
    # Owner rule: the Recipe Index stays at the bottom of the sidebar.
    if INDEX_PAGE.exists():
        idx_order = order_of(front_matter(INDEX_PAGE.read_text(encoding="utf-8")))
        lowest = min((-s[0][0] for s in sections), default=idx_order + 1)
        if idx_order >= lowest:
            problems.append(f"recipe-index.md: order {idx_order} must be lower than every section "
                            f"(lowest is {lowest}) so it stays last in the sidebar")
    if problems:
        print("Problems:")
        for p in problems:
            print("  - " + p)
        sys.exit(1)


def write_recipe_index(rows, problems):
    rows.sort(key=lambda r: r["title"].lower())
    counts = {}
    for r in rows:
        for t in r["tags"]:
            counts[t] = counts.get(t, 0) + 1
    tags = [{"name": t, "slug": slug(t), "count": counts[t]} for t in TAG_BADGES if t in counts]

    data = {"tags": tags, "recipes": [
        {k: r[k] for k in ("title", "url", "section", "time", "tags")} for r in rows]}
    DATA_JS.parent.mkdir(exist_ok=True)
    DATA_JS.write_text(
        "// Generated by scripts/inventory.py. Do not edit by hand; rerun the script.\n"
        "window.RECIPE_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8")

    table = ["| Recipe | Section | Time | Tags |", "|---|---|---|---|"]
    for r in rows:
        link = r["file"]
        table.append(f"| [{r['title']}]({link}) | {r['section']} | {r['time']} | {' · '.join(r['tags'])} |")
    if not INDEX_PAGE.exists():
        problems.append("recipe-index.md is missing")
        return
    page = INDEX_PAGE.read_text(encoding="utf-8")
    start, end = "<!-- index:start -->", "<!-- index:end -->"
    if start not in page or end not in page:
        problems.append("recipe-index.md: missing index:start / index:end markers")
        return
    before, rest = page.split(start, 1)
    _, after = rest.split(end, 1)
    INDEX_PAGE.write_text(before + start + "\n\n" + "\n".join(table) + "\n\n" + end + after, encoding="utf-8")
    print(f"Wrote {INDEX_PAGE.relative_to(ROOT)} and {DATA_JS.relative_to(ROOT)}: "
          f"{len(rows)} recipes, {len(tags)} tags.")


if __name__ == "__main__":
    main()
