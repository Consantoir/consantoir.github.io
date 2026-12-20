// Tag search for the recipe site.
//
//  - Sidebar "Filter" box: focus it to pick from a list of tags. Picking a tag
//    swaps the sidebar to the recipes with that tag until you clear it.
//  - Header "Search" box: the same tag list; picking a tag opens the Recipe
//    Index filtered to that tag.
//  - Recipe Index page (recipe-index.md): search box + tag chips that filter
//    the recipe table.
//
// Tag data comes from assets/recipe-data.js, which scripts/inventory.py
// regenerates from each recipe's `tags:` front matter. Hand-written; edit freely.
(function () {
  "use strict";

  var DATA = window.RECIPE_DATA || { tags: [], recipes: [] };
  var STORE_KEY = "recipeTagFilter";
  var bySlug = {};
  DATA.tags.forEach(function (t) { bySlug[t.slug] = t; });

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === "class") e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (text != null) e.textContent = text;
    return e;
  }

  function recipesWith(tagNames) {
    return DATA.recipes.filter(function (r) {
      return tagNames.every(function (t) { return r.tags.indexOf(t) !== -1; });
    });
  }

  function indexUrl(slugs) {
    return "/recipe-index/" + (slugs.length ? "?tags=" + slugs.join(",") : "");
  }

  // ---------------------------------------------------------------- tag menu
  // A dropdown of tag chips shown under the sidebar filter or header search.

  var menu = el("div", { id: "rx-tag-menu", class: "rx-menu", role: "listbox", hidden: "" });
  var menuInput = null;   // the input the menu is attached to
  var menuItems = [];     // currently visible chip buttons
  var active = -1;        // keyboard-highlighted chip

  function isFilter(input) { return input && input.id === "retype-filter-input"; }
  function isSearch(input) { return input && input.id === "retype-search-input"; }

  // In the header search popup, show the tags inside the search card itself so
  // they push Retype's results down instead of covering them.
  function inlineHost(input) {
    if (!isSearch(input) || !input.closest(".fixed.inset-0")) return null;
    var wrap = input.closest("#retype-search");
    return wrap && wrap.parentElement;
  }

  function placeMenu() {
    if (!menuInput) return;
    var host = inlineHost(menuInput);
    menu.classList.toggle("rx-menu-inline", !!host);
    if (host) {
      if (menu.parentElement !== host) host.appendChild(menu);
      menu.style.top = menu.style.left = menu.style.width = "";
      return;
    }
    if (menu.parentElement !== document.body) document.body.appendChild(menu);
    var r = menuInput.getBoundingClientRect();
    if (!r.width) { hideMenu(); return; }
    menu.style.top = r.bottom + 6 + "px";
    menu.style.left = r.left + "px";
    menu.style.width = Math.max(r.width, 260) + "px";
  }

  function renderMenu() {
    var q = (menuInput.value || "").trim().toLowerCase();
    var tags = DATA.tags.filter(function (t) { return !q || t.name.toLowerCase().indexOf(q) !== -1; });
    menu.innerHTML = "";
    menuItems = [];
    active = -1;
    if (!tags.length) { menu.hidden = true; return; }
    menu.appendChild(el("div", { class: "rx-menu-title" }, q ? "Matching tags" : "Search by tag"));
    var wrap = el("div", { class: "rx-chips" });
    tags.forEach(function (t) {
      var b = el("button", { type: "button", class: "rx-chip", role: "option", "data-slug": t.slug });
      b.appendChild(document.createTextNode(t.name + " "));
      b.appendChild(el("span", { class: "rx-chip-count" }, String(t.count)));
      wrap.appendChild(b);
      menuItems.push(b);
    });
    menu.appendChild(wrap);
    menu.hidden = false;
    placeMenu();
  }

  function hideMenu() {
    menu.hidden = true;
    menuInput = null;
    active = -1;
  }

  function highlight(i) {
    if (!menuItems.length) return;
    active = (i + menuItems.length) % menuItems.length;
    menuItems.forEach(function (b, n) { b.classList.toggle("rx-chip-active", n === active); });
    menuItems[active].scrollIntoView({ block: "nearest" });
  }

  function pick(slug) {
    var input = menuInput;
    hideMenu();
    if (isSearch(input)) {
      window.location.href = indexUrl([slug]);
      return;
    }
    // Sidebar filter: clear Retype's own filter text, then show the tag panel.
    if (input) {
      if (input.value) {
        var clearBtn = input.parentElement && input.parentElement.querySelector("button");
        if (clearBtn) clearBtn.click();
        else {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
      input.blur();
    }
    setSidebarTag(slug);
  }

  menu.addEventListener("mousedown", function (e) { e.preventDefault(); }); // keep input focus
  menu.addEventListener("click", function (e) {
    var b = e.target.closest(".rx-chip");
    if (b) pick(b.getAttribute("data-slug"));
  });

  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (isFilter(t) || isSearch(t)) {
      menuInput = t;
      renderMenu();
    } else if (!menu.contains(t)) {
      hideMenu();
    }
  });
  document.addEventListener("focusout", function (e) {
    if (e.target === menuInput) setTimeout(function () {
      if (document.activeElement !== menuInput) hideMenu();
    }, 150);
  });
  document.addEventListener("input", function (e) {
    if (e.target === menuInput) renderMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.target !== menuInput || menu.hidden) return;
    if (e.key === "ArrowDown" && isFilter(menuInput)) { e.preventDefault(); highlight(active + 1); }
    else if (e.key === "ArrowUp" && isFilter(menuInput)) { e.preventDefault(); highlight(active - 1); }
    else if (e.key === "Tab" && menuItems.length && !e.shiftKey && isSearch(menuInput) && active === -1) {
      e.preventDefault(); highlight(0);
    } else if (e.key === "Enter" && active !== -1) {
      e.preventDefault(); e.stopPropagation();
      pick(menuItems[active].getAttribute("data-slug"));
    } else if (e.key === "Escape") { hideMenu(); }
  }, true);
  window.addEventListener("resize", placeMenu);
  window.addEventListener("scroll", placeMenu, true);

  // ------------------------------------------------------- sidebar tag panel

  function setSidebarTag(slug) {
    try {
      if (slug) sessionStorage.setItem(STORE_KEY, slug);
      else sessionStorage.removeItem(STORE_KEY);
    } catch (err) { /* private mode */ }
    renderSidebarPanel();
  }

  function currentSidebarTag() {
    try { return bySlug[sessionStorage.getItem(STORE_KEY)] || null; } catch (err) { return null; }
  }

  function renderSidebarPanel() {
    var aside = document.getElementById("retype-sidebar-left");
    if (!aside) return;
    var tag = currentSidebarTag();
    var panel = document.getElementById("rx-tag-panel");
    aside.classList.toggle("rx-tag-mode", !!tag);
    if (!tag) { if (panel) panel.remove(); return; }
    if (!panel) {
      panel = el("div", { id: "rx-tag-panel", class: "rx-panel" });
      var nav = aside.querySelector(":scope > ul");
      aside.insertBefore(panel, nav || null);
    }
    var list = recipesWith([tag.name]);
    panel.innerHTML = "";
    var head = el("div", { class: "rx-panel-head" });
    var label = el("span", { class: "rx-chip rx-chip-on" }, tag.name + " ");
    label.appendChild(el("span", { class: "rx-chip-count" }, String(list.length)));
    var clear = el("button", { type: "button", class: "rx-clear", "aria-label": "Clear tag filter" }, "✕ Clear");
    clear.addEventListener("click", function () { setSidebarTag(null); });
    head.appendChild(label);
    head.appendChild(clear);
    panel.appendChild(head);
    var ul = el("ul", { class: "rx-panel-list" });
    var here = window.location.pathname.replace(/index\.html$/, "");
    list.forEach(function (r) {
      var li = el("li");
      var a = el("a", { href: r.url, class: here === r.url ? "rx-current" : "" }, r.title);
      li.appendChild(a);
      li.appendChild(el("span", { class: "rx-panel-section" }, r.section));
      ul.appendChild(li);
    });
    panel.appendChild(ul);
    var more = el("a", { href: indexUrl([tag.slug]), class: "rx-panel-more" }, "Open in Recipe Index →");
    panel.appendChild(more);
  }

  // ------------------------------------------------------ Recipe Index page
  // Retype can re-render the page content after load (copying the DOM but not
  // its event listeners), so everything here reads the DOM fresh and listens
  // at the document level.

  var params = new URLSearchParams(window.location.search);
  var selected = (params.get("tags") || params.get("tag") || "").split(",").filter(function (s) { return bySlug[s]; });
  var initialQuery = params.get("q") || "";

  function indexTable(box) {
    var all = document.querySelectorAll("table");
    for (var i = 0; i < all.length; i++) {
      if (box.compareDocumentPosition(all[i]) & Node.DOCUMENT_POSITION_FOLLOWING) return all[i];
    }
    return null;
  }

  function initIndexPage() {
    var box = document.getElementById("recipe-index-filter");
    if (!box) return;
    var table = indexTable(box);
    if (!table) return;
    if (!box.getAttribute("data-ready")) {
      box.setAttribute("data-ready", "1");
      box.hidden = false;
      var chipsWrap = document.getElementById("recipe-index-tags");
      chipsWrap.innerHTML = "";
      DATA.tags.forEach(function (t) {
        var b = el("button", { type: "button", class: "rx-chip", "data-index-tag": t.slug, "aria-pressed": "false" });
        b.appendChild(document.createTextNode(t.name + " "));
        b.appendChild(el("span", { class: "rx-chip-count" }, String(t.count)));
        chipsWrap.appendChild(b);
      });
      chipsWrap.appendChild(el("button", { type: "button", class: "rx-clear", id: "recipe-index-reset" }, "✕ Clear all"));
      if (initialQuery) document.getElementById("recipe-index-search").value = initialQuery;
    }
    // Show each row's tags as little pills (keeps "Gluten-Free" on one line).
    Array.prototype.forEach.call(table.tBodies[0].rows, function (tr) {
      var cell = tr.cells[3];
      if (!cell || tr.getAttribute("data-tags") != null) return;
      var tags = cell.textContent.split("·").map(function (x) { return x.trim(); }).filter(Boolean);
      tr.setAttribute("data-tags", tags.join("|"));
      cell.innerHTML = "";
      tags.forEach(function (t) { cell.appendChild(el("span", { class: "rx-tag" }, t)); });
    });
    applyIndex(true);
  }

  function applyIndex(quiet) {
    var box = document.getElementById("recipe-index-filter");
    var table = box && indexTable(box);
    if (!table) return;
    var input = document.getElementById("recipe-index-search");
    var q = input.value.trim().toLowerCase();
    var names = selected.map(function (x) { return bySlug[x].name; });
    var rows = table.tBodies[0].rows, shown = 0;
    Array.prototype.forEach.call(rows, function (tr) {
      var tags = (tr.getAttribute("data-tags") || "").split("|");
      var text = tr.textContent.toLowerCase() + " " + tags.join(" ").toLowerCase();
      var ok = names.every(function (n) { return tags.indexOf(n) !== -1; }) &&
               (!q || q.split(/\s+/).every(function (w) { return text.indexOf(w) !== -1; }));
      tr.hidden = !ok;
      if (ok) shown++;
    });
    document.querySelectorAll("[data-index-tag]").forEach(function (b) {
      var on = selected.indexOf(b.getAttribute("data-index-tag")) !== -1;
      b.classList.toggle("rx-chip-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var reset = document.getElementById("recipe-index-reset");
    if (reset) reset.hidden = !selected.length && !q;
    var count = document.getElementById("recipe-index-count");
    var text = shown === rows.length
      ? "Showing all " + rows.length + " recipes"
      : "Showing " + shown + " of " + rows.length + " recipes" + (shown ? "" : " — try removing a tag");
    if (count.textContent !== text) count.textContent = text;
    if (quiet) return;
    var p = new URLSearchParams();
    if (selected.length) p.set("tags", selected.join(","));
    if (q) p.set("q", input.value.trim());
    var qs = p.toString().replace(/%2C/g, ",");
    history.replaceState(history.state, "", window.location.pathname + (qs ? "?" + qs : "") + window.location.hash);
  }

  document.addEventListener("input", function (e) {
    if (e.target.id === "recipe-index-search") applyIndex();
  });
  document.addEventListener("click", function (e) {
    var chip = e.target.closest("[data-index-tag]");
    if (chip) {
      var slug = chip.getAttribute("data-index-tag");
      var at = selected.indexOf(slug);
      if (at === -1) selected.push(slug); else selected.splice(at, 1);
      applyIndex();
    } else if (e.target.closest("#recipe-index-reset")) {
      selected = [];
      var input = document.getElementById("recipe-index-search");
      input.value = "";
      applyIndex();
      input.focus();
    }
  });

  // ------------------------------------------------------------------ setup

  function refresh() {
    if (!menu.parentElement) document.body.appendChild(menu);
    initIndexPage();
    var aside = document.getElementById("retype-sidebar-left");
    if (aside && currentSidebarTag() && !document.getElementById("rx-tag-panel")) renderSidebarPanel();
  }

  function start() {
    refresh();
    // Retype renders the page with Vue after load and may swap content when
    // navigating, so keep re-checking for the sidebar and the index page.
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; refresh(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
