"use strict";
/* Slow Circuit v2 — mechanics (hard-stuff builder).
   One committed style: no theme switcher, no reveal kit. This file owns:
   sticky plate cover-settle, sidenotes (margin / inline toggle), running
   head + advancing folio + progress, contents overlay, archive filters,
   subscription-card form, cover→article view-transition stamping.
   Everything degrades: no JS = plates flow, notes read in place, overlay
   links still exist in the page, filters show all rows.
   Contract: v2-plans/tech-magazine-editorial-hard-contract.md */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wideMQ = window.matchMedia("(min-width: 900px)"); /* layout sticky breakpoint */
  var marginMQ = window.matchMedia("(min-width: 761px)"); /* layout para-row breakpoint */
  var absNoteMQ = window.matchMedia("(min-width: 1100px)");
  var api = { version: "v2-hard-1" };
  window.SlowCircuit = api;

  /* ================= Sticky plate stack =================
     Native position:sticky (mechanics.css) does the stacking; JS only
     settles the plate being covered: --cover 0→1 as the next plate (or
     back matter) slides over it. Desktop + motion only; plates unstick
     under reduced motion in CSS, so there is nothing to settle there. */
  var plates = Array.prototype.slice.call(document.querySelectorAll("[data-plate]"));
  api.plates = plates.length;
  if (plates.length) {
    plates.forEach(function (p, i) { p.style.zIndex = String(i + 1); });
    function setCover(plate, cover) {
      plate.style.setProperty("--cover", cover.toFixed(3));
      var inner = plate.querySelector("[data-plate-inner]") ||
                  plate.querySelector(":scope > .wrap") || plate.firstElementChild;
      if (!inner) return;
      if (cover <= 0) { inner.style.transform = ""; inner.style.opacity = ""; return; }
      inner.style.transform = "translateY(" + (-10 * cover).toFixed(1) + "px) scale(" +
                              (1 - 0.012 * cover).toFixed(4) + ")";
      inner.style.transformOrigin = "50% 0";
      inner.style.opacity = (1 - 0.28 * cover).toFixed(3);
    }
    api.setCover = setCover;
    /* Varied plate scales, applied by JS so they hold whether or not
       mechanics.css is linked: lead/dark full viewport, plain barely
       three-quarters — never six identical chapters. */
    var SCALE_HEIGHTS = { lead: "100svh", dark: "100svh", offset: "92svh",
                          standard: "92svh", specimen: "88svh",
                          centred: "84svh", plain: "72svh" };
    function applyScales() {
      plates.forEach(function (p) {
        var scale = p.getAttribute("data-plate-scale") || p.getAttribute("data-scale");
        p.style.minHeight = (wideMQ.matches && !reduceMQ.matches && SCALE_HEIGHTS[scale])
          ? SCALE_HEIGHTS[scale] : "";
      });
    }
    applyScales();
    window.addEventListener("resize", applyScales);
    if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", applyScales);
    api.applyScales = applyScales;
    var backMatter = document.querySelector("[data-back-matter]");
    var plateTicking = false;
    function settlePlates() {
      plateTicking = false;
      if (!wideMQ.matches || reduceMQ.matches) {
        plates.forEach(function (p) { setCover(p, 0); });
        return;
      }
      var vh = window.innerHeight;
      plates.forEach(function (plate, i) {
        var next = plates[i + 1] || backMatter;
        if (!next) { setCover(plate, 0); return; }
        var nextTop = next.getBoundingClientRect().top;
        /* Cover begins when the next plate enters the viewport bottom and
           completes when it reaches the top. */
        var cover = Math.min(1, Math.max(0, (vh - nextTop) / vh));
        /* Only settle a plate that is actually stuck at the top. */
        if (plate.getBoundingClientRect().top > 1) cover = 0;
        setCover(plate, cover);
      });
    }
    function queuePlates() {
      if (!plateTicking) { plateTicking = true; requestAnimationFrame(settlePlates); }
    }
    window.addEventListener("scroll", queuePlates, { passive: true });
    window.addEventListener("resize", queuePlates);
    if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", queuePlates);
    settlePlates();
    api.settlePlates = settlePlates;
  }

  /* ================= View-transition stamping =================
     Clicking a cover line / contents row / plate continue-link stamps the
     shared name on that headline so it morphs into the article <h1
     data-vt-headline>. Links opt in with data-vt-link; the headline is the
     link itself or the [data-plate-headline] inside its plate. */
  if (!reduceMQ.matches) {
    document.querySelectorAll("[data-vt-link]").forEach(function (link) {
      link.addEventListener("click", function () {
        /* Clear any plate settle so the headline morphs from rest. */
        plates.forEach(function (p) { if (api.setCover) api.setCover(p, 0); });
        var slug = (link.getAttribute("href") || "").split("/").pop().replace(/\.html$/, "");
        var head = document.querySelector('[data-vt-headline="' + slug + '"]');
        if (head && head.style.viewTransitionName) return; /* layout already named it */
        var plate = link.closest("[data-plate]");
        head = head || (plate && plate.querySelector("[data-plate-headline]")) || link;
        head.style.viewTransitionName = "headline-" + slug;
        head.setAttribute("data-vt-stamped", "");
      });
    });
  }

  /* ================= Contents overlay =================
     Contents overlay hooks. */
  var overlay = document.querySelector("[data-contents-overlay]");
  var openBtn = document.querySelector("[data-contents-open]");
  var closeBtn = overlay && overlay.querySelector("[data-contents-close]");
  var lastFocus = null;
  function overlayFocusables() {
    return Array.prototype.slice.call(
      overlay.querySelectorAll("a[href], button:not([disabled])")
    ).filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
  }
  function openContents() {
    if (!overlay) return;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    overlay.removeAttribute("aria-hidden");
    void overlay.offsetWidth; /* reflow: fade runs, and focus can land now */
    overlay.classList.add("open");
    root.classList.add("overlay-open");
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
    var first = closeBtn || overlayFocusables()[0];
    if (first) first.focus();
  }
  function closeContents() {
    if (!overlay) return;
    overlay.classList.remove("open");
    root.classList.remove("overlay-open");
    if (openBtn) openBtn.setAttribute("aria-expanded", "false");
    var hide = function () { overlay.hidden = true; };
    if (reduceMQ.matches) hide(); else setTimeout(hide, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  api.openContents = openContents;
  api.closeContents = closeContents;
  if (overlay && openBtn) {
    if (!overlay.hasAttribute("hidden") && !overlay.classList.contains("open")) {
      overlay.hidden = true; /* JS present: overlay starts closed */
    }
    openBtn.addEventListener("click", openContents);
    if (closeBtn) closeBtn.addEventListener("click", closeContents);
    overlay.addEventListener("click", function (ev) {
      if (ev.target === overlay || ev.target.closest("a")) closeContents();
    });
    document.addEventListener("keydown", function (ev) {
      if (!overlay.classList.contains("open")) return;
      if (ev.key === "Escape") { closeContents(); return; }
      if (ev.key !== "Tab") return;
      var items = overlayFocusables();
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    });
  }

  /* ================= Running head, folio, progress =================
     Progress is pagination: the folio advances p. start → p. end across the
     article (data-page-start / data-page-end), hairline fills beneath. */
  var article = document.querySelector("[data-article-body]");
  var runningHead = document.querySelector("[data-running-head]");
  var folioEl = document.querySelector("[data-folio]");
  var progressEl = document.querySelector("[data-progress]");
  var progressFill = document.querySelector("[data-progress-fill]") ||
                     document.querySelector(".progress");
  var pageStart = article ? parseInt(article.getAttribute("data-page-start"), 10) : NaN;
  var pageEnd = article ? parseInt(article.getAttribute("data-page-end"), 10) : NaN;
  if (article && (runningHead || progressFill || folioEl)) {
    var readTicking = false, lastFolio = null;
    function updateReading() {
      readTicking = false;
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      var ratio = total > 0 ? done / total : 1;
      if (progressFill) progressFill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      if (progressEl) progressEl.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      if (folioEl && !isNaN(pageStart) && !isNaN(pageEnd)) {
        var page = Math.round(pageStart + ratio * (pageEnd - pageStart));
        if (page !== lastFolio) { lastFolio = page; folioEl.textContent = "p. " + page; }
      }
      if (runningHead) {
        var opener = document.querySelector("[data-opener]");
        var past = opener
          ? opener.getBoundingClientRect().bottom < 0
          : window.scrollY > 480;
        runningHead.classList.toggle("is-visible", past);
      }
      api.reading = { ratio: ratio, folio: lastFolio };
    }
    function queueReading() {
      if (!readTicking) { readTicking = true; requestAnimationFrame(updateReading); }
    }
    window.addEventListener("scroll", queueReading, { passive: true });
    window.addEventListener("resize", queueReading);
    updateReading();
    api.updateReading = updateReading;
  }

  /* ================= Sidenotes =================
     Wide: margin notes aligned to their anchor, collision-stacked.
     Narrow: number toggles the note inline after its paragraph.
     No JS: notes simply read in flow (mechanics.css). */
  var notes = Array.prototype.slice.call(document.querySelectorAll("[data-sidenote]"));
  api.sidenotes = notes.length;
  if (notes.length && article) {
    function refFor(note) {
      return document.querySelector('a[href="#' + note.id + '"]');
    }
    function inMargin(note) {
      return note.classList.contains("sn-placed") ||
             (!!note.closest(".para-row") && marginMQ.matches);
    }
    function placeNotes() {
      var placed = 0;
      var gridNotes = notes.filter(function (n) { return n.closest(".para-row"); });
      if (gridNotes.length) {
        /* Layout's para-row grid already sets these in the margin; JS only
           reports placement and leaves geometry to CSS. */
        api.sidenotesPlaced = marginMQ.matches ? gridNotes.length : 0;
        gridNotes.forEach(function (n) {
          if (marginMQ.matches) { n.classList.remove("open"); n.style.display = ""; }
          else if (!n.classList.contains("open")) n.style.display = "none";
        });
        if (gridNotes.length === notes.length) return;
      }
      if (!absNoteMQ.matches) {
        notes.forEach(function (n) {
          n.classList.remove("sn-placed");
          n.style.top = ""; n.style.left = "";
        });
        api.sidenotesPlaced = 0;
        return;
      }
      var artRect = article.getBoundingClientRect();
      var artTop = artRect.top + window.scrollY;
      /* The measure: widest text column inside the article. Fall back to the
         article box itself; notes sit 2rem right of it if room allows. */
      var measure = article.querySelector("[data-measure]") || article;
      var mRect = measure.getBoundingClientRect();
      var noteLeft = (mRect.right - artRect.left) + 32;
      var room = artRect.width - noteLeft;
      if (room < 208) { /* not enough margin: stay inline, honestly */
        notes.forEach(function (n) { n.classList.remove("sn-placed"); n.style.top = ""; n.style.left = ""; });
        api.sidenotesPlaced = 0;
        return;
      }
      var cursor = 0;
      notes.forEach(function (note) {
        var ref = refFor(note);
        if (!ref) return;
        note.classList.remove("open");
        note.classList.add("sn-placed");
        note.style.left = noteLeft + "px";
        var anchorTop = ref.getBoundingClientRect().top + window.scrollY - artTop;
        var top = Math.max(anchorTop - 4, cursor);
        note.style.top = top + "px";
        cursor = top + note.offsetHeight + 14;
        placed += 1;
      });
      api.sidenotesPlaced = placed;
    }
    notes.forEach(function (note) {
      var ref = refFor(note);
      if (!ref) return;
      ref.setAttribute("aria-expanded", "false");
      ["mouseenter", "focus"].forEach(function (evt) {
        ref.addEventListener(evt, function () { note.classList.add("sn-lit"); });
      });
      ["mouseleave", "blur"].forEach(function (evt) {
        ref.addEventListener(evt, function () { note.classList.remove("sn-lit"); });
      });
      ref.addEventListener("click", function (ev) {
        if (inMargin(note)) {
          ev.preventDefault();
          note.classList.add("sn-lit");
          setTimeout(function () { note.classList.remove("sn-lit"); }, 1600);
          return;
        }
        ev.preventDefault();
        var open = note.classList.toggle("open");
        note.style.display = open ? "block" : "";
        ref.setAttribute("aria-expanded", String(open));
      });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      notes.forEach(function (note) {
        if (note.classList.contains("open")) {
          note.classList.remove("open");
          var ref = refFor(note);
          if (ref) { ref.setAttribute("aria-expanded", "false"); ref.focus(); }
        }
      });
    });
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(placeNotes, 120);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeNotes);
    placeNotes();
    api.placeNotes = placeNotes;
  }

  /* ================= Archive filters (archive page only) ================= */
  var filterRoot = document.querySelector("[data-filters]");
  if (filterRoot) {
    var topicSel = filterRoot.querySelector("[data-filter-topic]");
    var authorSel = filterRoot.querySelector("[data-filter-author]");
    var lengthSel = filterRoot.querySelector("[data-filter-length]");
    var searchInput = filterRoot.querySelector("[data-filter-search]");
    var resetBtn = filterRoot.querySelector("[data-filter-reset]");
    var count = document.querySelector("[data-filter-count]");
    var empty = document.querySelector("[data-filter-empty]");
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-article-item]"));
    function lengthBucket(mins) {
      if (mins <= 6) return "short";
      if (mins <= 9) return "medium";
      return "long";
    }
    function applyFilters() {
      var topic = topicSel ? topicSel.value : "all";
      var author = authorSel ? authorSel.value : "all";
      var length = lengthSel ? lengthSel.value : "all";
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var shown = 0;
      items.forEach(function (item) {
        var ok = (topic === "all" || item.getAttribute("data-topic") === topic) &&
                 (author === "all" || item.getAttribute("data-author") === author) &&
                 (length === "all" || lengthBucket(parseInt(item.getAttribute("data-minutes"), 10)) === length) &&
                 (!query || item.textContent.toLowerCase().indexOf(query) !== -1);
        item.hidden = !ok;
        if (ok) shown += 1;
      });
      if (count) count.textContent = shown + (shown === 1 ? " article" : " articles");
      if (empty) empty.hidden = shown !== 0;
      api.filterShown = shown;
      return shown;
    }
    [topicSel, authorSel, lengthSel].forEach(function (sel) {
      if (sel) sel.addEventListener("change", applyFilters);
    });
    if (searchInput) searchInput.addEventListener("input", applyFilters);
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (topicSel) topicSel.value = "all";
        if (authorSel) authorSel.value = "all";
        if (lengthSel) lengthSel.value = "all";
        if (searchInput) searchInput.value = "";
        applyFilters();
      });
    }
    applyFilters();
    api.applyFilters = applyFilters;
  }

  /* ================= Subscription card form =================
     Demo form, stores nothing — said plainly in the success line. */
  document.querySelectorAll("[data-newsletter]").forEach(function (form) {
    var input = form.querySelector("input[type='email']");
    var msg = form.querySelector("[data-form-msg]") ||
              (form.parentElement && form.parentElement.querySelector("[data-form-msg]"));
    if (!input || !msg) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var value = (input.value || "").trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      if (!valid) {
        msg.textContent = "That email address does not look complete. Check it and try again.";
        msg.className = "form-msg is-error";
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      msg.textContent = "You are on the list. The next issue will land in your inbox when it is published. (Demo form: nothing was sent or stored.)";
      msg.className = "form-msg is-ok";
      form.reset();
    });
    input.addEventListener("input", function () {
      if (msg.classList.contains("is-error")) {
        msg.textContent = "";
        msg.className = "form-msg";
        input.removeAttribute("aria-invalid");
      }
    });
  });
})();
