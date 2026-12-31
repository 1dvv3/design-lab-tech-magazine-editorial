/* ==========================================================================
   Slow Circuit v4 — editorial interactions (hard-stuff builder)
   Replaces the v3 mechanics (plate physics, overlay, folio, filters).
   Five small behaviours, all progressive enhancement:
     1. page turn      — contents title travels to the article headline
     2. specimen scrub — spring-lagged variable-weight scrub + slider
     3. annotation     — margin sidenotes, anchor/note light together
     4. index numerals — count up on entry, settle
     5. stamps         — Letters postmark / Mentions verdict ink in once
   Contents first-line reveal is pure CSS (:hover/:focus-visible).
   No-JS and reduced-motion leave a complete, still page.
   ========================================================================== */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var api = (window.__slowCircuit = { version: 4 });
  function raf(fn) { return window.requestAnimationFrame(fn); }

  /* ---------------------------------------------------------- 1. page turn
     Cross-document view transitions are opted into in editorial.css.
     Only one element per page may carry the shared name, so stamp it on
     the clicked contents title (its .contents-title child if present)
     and clear it everywhere else. Article <h1 data-turn-title> already
     carries the name via CSS. Modified clicks / new-tab pass through. */
  document.addEventListener("click", function (ev) {
    var link = ev.target.closest && ev.target.closest("[data-turn-link]");
    if (!link || ev.defaultPrevented) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    if (link.target && link.target !== "_self") return;
    if (reduceMQ.matches || !document.startViewTransition) return;
    document.querySelectorAll("[data-turn-title]").forEach(function (el) {
      el.style.viewTransitionName = "none";
    });
    var title = link.querySelector(".contents-title") || link;
    title.style.viewTransitionName = "sc-title";
    api.lastTurn = link.getAttribute("href");
  });

  /* ------------------------------------------------------ 2. specimen scrub
     Pointer x across the glyph (or the range input) sets a target weight;
     a spring integrates toward it so the letterform lags and settles
     instead of tracking 1:1. Keyboard: the range is a real input.       */
  var NAMES = [[100, "Thin"], [200, "ExtraLight"], [300, "Light"],
               [400, "Regular"], [500, "Medium"], [600, "SemiBold"],
               [700, "Bold"], [800, "ExtraBold"], [900, "Black"]];
  function weightName(w) {
    var best = NAMES[0];
    NAMES.forEach(function (n) {
      if (Math.abs(n[0] - w) < Math.abs(best[0] - w)) best = n;
    });
    return best[1];
  }
  document.querySelectorAll("[data-specimen]").forEach(function (root) {
    var glyph = root.querySelector("[data-specimen-glyph]");
    var range = root.querySelector("[data-specimen-range]");
    var readout = root.querySelector("[data-specimen-readout]");
    if (!glyph) return;
    var target = range ? +range.value : 400;
    var current = target, velocity = 0, running = false;
    function apply(w) {
      root.style.setProperty("--spec-wght", w.toFixed(0));
      if (readout) readout.textContent = Math.round(w) + " · " + weightName(w);
      if (range && document.activeElement !== range) range.value = Math.round(w);
      api.specimenWeight = Math.round(w);
    }
    function tick() {
      // critically-damped-ish spring: soft arrival, a whisper of overshoot
      var stiffness = 0.085, damping = 0.78;
      velocity = (velocity + (target - current) * stiffness) * damping;
      current += velocity;
      if (Math.abs(target - current) < 0.4 && Math.abs(velocity) < 0.4) {
        current = target; running = false; apply(current); return;
      }
      apply(current);
      raf(tick);
    }
    function setTarget(w) {
      target = Math.max(100, Math.min(900, w));
      if (reduceMQ.matches) { current = target; apply(current); return; }
      if (!running) { running = true; raf(tick); }
    }
    apply(current);
    var scrubbing = false;
    function fromPointer(ev) {
      var r = glyph.getBoundingClientRect();
      var t = (ev.clientX - r.left) / r.width;
      setTarget(100 + Math.max(0, Math.min(1, t)) * 800);
    }
    glyph.addEventListener("pointerdown", function (ev) {
      scrubbing = true;
      glyph.setPointerCapture(ev.pointerId);
      fromPointer(ev);
    });
    glyph.addEventListener("pointermove", function (ev) {
      if (scrubbing || ev.pointerType === "mouse") fromPointer(ev);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (type) {
      glyph.addEventListener(type, function () { scrubbing = false; });
    });
    if (range) range.addEventListener("input", function () { setTarget(+range.value); });
    api.specimen = { setTarget: setTarget };
  });

  /* ---------------------------------------------------------- 3. annotation
     Each .anno pairs an .anno-anchor phrase with an .anno-note.
     JS inserts a numbered ref button after the anchor. Desktop: notes are
     absolutely placed in the margin, aligned to their anchor, collisions
     stacked downward. Mobile: the note node moves after its paragraph and
     the ref toggles it. Hover/focus on either side lights both.         */
  var annos = Array.prototype.slice.call(document.querySelectorAll(".anno"));
  if (annos.length) {
    var desktopMQ = window.matchMedia("(min-width: 900px)");
    var pairs = annos.map(function (anno, i) {
      var anchor = anno.querySelector(".anno-anchor");
      var note = anno.querySelector(".anno-note");
      if (!anchor || !note) return null;
      if (!note.id) note.id = "anno-note-" + (i + 1);
      var ref = document.createElement("button");
      ref.type = "button";
      ref.className = "anno-ref";
      ref.textContent = String(i + 1);
      ref.setAttribute("aria-controls", note.id);
      ref.setAttribute("aria-expanded", "false");
      ref.setAttribute("aria-label", "Annotation " + (i + 1));
      anno.insertBefore(ref, note);
      var pair = { anno: anno, anchor: anchor, note: note, ref: ref,
                   home: note.parentNode, next: note.nextSibling };
      function light(on) {
        anno.classList.toggle("is-lit", on);
        note.classList.toggle("is-lit", on);
      }
      [anchor, ref, note].forEach(function (el) {
        el.addEventListener("mouseenter", function () { light(true); });
        el.addEventListener("mouseleave", function () { light(false); });
      });
      ref.addEventListener("focus", function () { light(true); });
      ref.addEventListener("blur", function () { light(false); });
      ref.addEventListener("click", function () {
        if (desktopMQ.matches) {
          note.scrollIntoView({ block: "nearest",
            behavior: reduceMQ.matches ? "auto" : "smooth" });
          light(true);
        } else {
          var open = note.classList.toggle("is-open");
          ref.setAttribute("aria-expanded", String(open));
        }
      });
      return pair;
    }).filter(Boolean);
    api.annotations = pairs.length;

    function layoutNotes() {
      var body = document.querySelector(".annotation-body");
      pairs.forEach(function (p) {
        // restore note to its home before deciding where it belongs
        if (p.note.parentNode !== p.home) p.home.insertBefore(p.note, p.next);
        p.note.classList.remove("is-open");
        p.ref.setAttribute("aria-expanded", "false");
      });
      if (desktopMQ.matches && body) {
        var bodyTop = body.getBoundingClientRect().top + window.scrollY;
        var floor = 0;
        pairs.forEach(function (p) {
          var top = p.anchor.getBoundingClientRect().top + window.scrollY - bodyTop;
          top = Math.max(top, floor);
          p.note.style.top = top + "px";
          floor = top + p.note.offsetHeight + 18;
        });
        api.annotationsPlaced = pairs.length;
      } else {
        pairs.forEach(function (p) {
          p.note.style.top = "";
          var para = p.anno.closest("p, li, blockquote") || p.anno.parentNode;
          para.parentNode.insertBefore(p.note, para.nextSibling);
        });
        api.annotationsPlaced = 0;
      }
    }
    layoutNotes();
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layoutNotes, 120);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutNotes);
    api.layoutNotes = layoutNotes;
  }

  /* ------------------------------------------------------- 4. index numerals
     Final value lives in the HTML. On first entry, count from 0 with an
     ease-out and a small settle. Formatting (commas/decimals) is read
     from the authored text so the end state matches it exactly.         */
  var nums = Array.prototype.slice.call(document.querySelectorAll("[data-index-num]"));
  if (nums.length) {
    api.indexNums = nums.length;
    if (reduceMQ.matches || !("IntersectionObserver" in window)) {
      /* leave authored values untouched */
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          countUp(entry.target);
        });
      }, { threshold: 0.6 });
      nums.forEach(function (el) { io.observe(el); });
    }
  }
  function countUp(el) {
    var raw = el.textContent.trim();
    var value = parseFloat(raw.replace(/[^0-9.\-]/g, ""));
    if (!isFinite(value)) return;
    var decimals = (raw.split(".")[1] || "").replace(/[^0-9]/g, "").length;
    var grouped = raw.indexOf(",") > -1;
    var start = null, duration = 1100;
    function frame(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      var v = value * eased;
      el.textContent = grouped
        ? v.toLocaleString("en-AU", { minimumFractionDigits: decimals,
                                       maximumFractionDigits: decimals })
        : v.toFixed(decimals);
      if (t < 1) raf(frame);
      else {
        el.textContent = raw;
        el.classList.add("is-settling");
        el.addEventListener("animationend", function () {
          el.classList.remove("is-settling");
        }, { once: true });
      }
    }
    raf(frame);
  }

  /* --------------------------------------------------------------- 5. stamps
     Arm only stamps below the fold (so above-fold stamps never flash
     hidden), then ink each in once as it enters.                        */
  var stamps = Array.prototype.slice.call(document.querySelectorAll("[data-stamp]"));
  if (stamps.length && !reduceMQ.matches && "IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        sio.unobserve(entry.target);
        entry.target.classList.remove("is-armed");
        entry.target.classList.add("is-stamped");
      });
    }, { threshold: 0.7 });
    stamps.forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
        el.classList.add("is-armed");
        sio.observe(el);
      } else {
        el.classList.add("is-stamped");
      }
    });
    api.stamps = stamps.length;
  }
})();
