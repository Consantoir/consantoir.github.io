# Templates

## Single recipe page — `<section>/<kebab-name>.md`

```markdown
---
label: Short Sidebar Name
order: 900
tags: ["Main Course", "Gluten-Free", "Make Ahead"]
source: "Site or author (filename.pdf); owner's changes if any"
---
# Full Recipe Title

[!badge text="Main Course" variant="contrast"] [!badge text="Gluten-Free" variant="info"] [!badge text="Serves 4" variant="info"] [!badge text="Make Ahead" variant="warning"] [!badge text="~30 min" variant="warning"]

One or two sentences on what makes this dish worth making.

*From Source Name.*

---

## Equipment

- Only include this section if special equipment is needed (Instant Pot, sous vide, air fryer)

---

## Ingredients

+++ Group One
- 1 cup ingredient, prep note *(optional or swap note)*
+++ Group Two
- 2 tbsp ingredient
+++

---

## Instructions

1. **Short verb phrase** — what to do, with **key temperatures** and **times** bolded.
2. **Next step** — ...

---

!!!warning Title
Things that go wrong, or plan-ahead timing. (A plan-ahead warning can also sit right under the description.)
!!!

!!!tip Title
Technique advice.
!!!

!!!info Title
Swaps, variations, background.
!!!

!!!success Title
Storage, make-ahead, finishing touches.
!!!
```

Rules:
- `order` controls position within the section (higher = earlier). Leave gaps (900, 800, 700…) so new recipes can slot in.
- Ingredient groups use tabs (`+++ Name` … closing `+++`). A recipe with one simple list can skip tabs.
- Every note from the source becomes a callout. Don't drop notes.
- Credit the source in italics under the description when there is one.

## Multi-dish page (complete meals)

Holiday menus don't use this. Each one is a subsection of `holiday-meals/` with one page per dish.

```markdown
==- 🥩 Dish Name — timing hint

[!badge text="Main Course" variant="contrast"]

+++ Ingredients
- ...
+++ Instructions
1. ...
+++

!!!tip Optional callout for this dish
...
!!!

===
```

Repeat one collapsible per dish, separated by `---`. A timeline table at the end is fine unless the owner asked to remove it (Thanksgiving: removed).

## Section landing page — `<section>/index.md`

```markdown
---
label: Section Name
order: 600
icon: flame
---
# Section Name

[!badge text="Descriptor" variant="info"] [!badge text="Another" variant="success"]

One-line description of the section.

---

## Recipes in This Section

[!ref Full Recipe Title](recipe-file.md)
[!ref Another Recipe](another-file.md)
```

Icons in use: `gift` (Holiday Meals), `star` (Appetizers), `flame` (Mains), `zap` (Quick Dinners), `beaker` (Soups), `stack` (Sides), `diamond` (Drinks), `heart` (Desserts). Retype uses Octicons names.
