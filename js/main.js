"use strict";
(function () {
  var root = document.documentElement;

  /* Theme switcher: persisted, applied pre-paint by the inline head script. */
  var pick = document.querySelector("[data-theme-pick]");
  if (pick) {
    pick.value = root.getAttribute("data-theme") || "modern";
    pick.addEventListener("change", function () {
      root.setAttribute("data-theme", pick.value);
      try { localStorage.setItem("slow-circuit-theme", pick.value); } catch (e) { /* private mode */ }
    });
  }

  /* Chapter index overlay */
  var overlay = document.querySelector(".index-overlay");
  var openBtn = document.querySelector("[data-index-open]");
  var closeBtn = document.querySelector("[data-index-close]");
  var lastFocus = null;
  function openIndex() {
    if (!overlay) return;
    lastFocus = document.activeElement;
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    if (closeBtn) closeBtn.focus();
  }
  function closeIndex() {
    if (!overlay) return;
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (openBtn) openBtn.addEventListener("click", openIndex);
  if (closeBtn) closeBtn.addEventListener("click", closeIndex);
  if (overlay) {
    overlay.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) closeIndex();
    });
  }
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && overlay && overlay.classList.contains("open")) closeIndex();
  });

  /* Reading progress (article pages) */
  var bar = document.querySelector(".progress");
  var article = document.querySelector("[data-article-body]");
  if (bar && article) {
    var ticking = false;
    function update() {
      ticking = false;
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      var ratio = total > 0 ? done / total : 1;
      bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      bar.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* Article filters: topic / author / length */
  var filterRoot = document.querySelector("[data-filters]");
  if (filterRoot) {
    var topicSel = filterRoot.querySelector("[data-filter-topic]");
    var authorSel = filterRoot.querySelector("[data-filter-author]");
    var lengthSel = filterRoot.querySelector("[data-filter-length]");
    var resetBtn = filterRoot.querySelector("[data-filter-reset]");
    var count = document.querySelector("[data-filter-count]");
    var empty = document.querySelector("[data-filter-empty]");
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-article-item]"));

    function lengthBucket(mins) {
      if (mins <= 6) return "short";
      if (mins <= 9) return "medium";
      return "long";
    }
    function apply() {
      var topic = topicSel ? topicSel.value : "all";
      var author = authorSel ? authorSel.value : "all";
      var length = lengthSel ? lengthSel.value : "all";
      var shown = 0;
      items.forEach(function (item) {
        var ok = (topic === "all" || item.getAttribute("data-topic") === topic) &&
                 (author === "all" || item.getAttribute("data-author") === author) &&
                 (length === "all" || lengthBucket(parseInt(item.getAttribute("data-minutes"), 10)) === length);
        item.hidden = !ok;
        if (ok) shown += 1;
      });
      if (count) count.textContent = shown + (shown === 1 ? " article" : " articles");
      if (empty) empty.hidden = shown !== 0;
      return shown;
    }
    [topicSel, authorSel, lengthSel].forEach(function (sel) {
      if (sel) sel.addEventListener("change", apply);
    });
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (topicSel) topicSel.value = "all";
        if (authorSel) authorSel.value = "all";
        if (lengthSel) lengthSel.value = "all";
        apply();
      });
    }
    apply();
  }

  /* Newsletter forms: validation + success state, no backend (demo). */
  document.querySelectorAll("[data-newsletter]").forEach(function (form) {
    var input = form.querySelector("input[type='email']");
    var msg = form.parentElement.querySelector("[data-form-msg]");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var value = (input.value || "").trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      if (!valid) {
        msg.textContent = "That email address does not look complete. Check it and try again.";
        msg.className = "form-msg error";
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      msg.textContent = "You are on the list. The next issue lands in your inbox on the first Friday of the month. (Demo form: nothing was sent or stored.)";
      msg.className = "form-msg ok";
      form.reset();
    });
    input.addEventListener("input", function () {
      if (msg.classList.contains("error")) {
        msg.textContent = "";
        msg.className = "form-msg";
        input.removeAttribute("aria-invalid");
      }
    });
  });

  /* Reveal on scroll, only when motion is welcome. Content is visible without JS. */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    root.classList.add("motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
    /* Failsafe: never leave content hidden. */
    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.in)").forEach(function (el) { el.classList.add("in"); });
    }, 3500);
  }
})();
