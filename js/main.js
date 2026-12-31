"use strict";
/* Slow Circuit v3 — mechanics (hard-stuff builder B).
   One committed style: an unbound literary quarterly made physical.
   This file owns: plate spring settle + flush catch + edge shadow,
   running-head inversion/shrink, issue/article folio + progress
   springs, specimen + masthead variable-type play, sidenote anchor
   alignment + mobile spring, archive filter FLIP, subscription-card
   motion, blur-up art, view-transition stamping.
   Scroll transport decision: native scroll everywhere, NO Lenis —
   the spring lives on the settle, not the scroll, so sticky catch,
   anchors, find-in-page and article reading stay exact; zero deps.
   Everything degrades: no JS = plates flow, notes read in place,
   overlay links exist in the page, filters show all rows.
   Contracts: v3-plans/tech-magazine-editorial.md §d + style.css head. */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wideMQ = window.matchMedia("(min-width: 900px)");
  var marginMQ = window.matchMedia("(min-width: 761px)");
  var fineMQ = window.matchMedia("(hover: hover) and (pointer: fine)");
  var api = { version: "v3-hard-1", lenis: false };
  window.SlowCircuit = api;
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ================= Running head: measured height =================
     --head-h is the sticky catch offset; measure the real header so
     plates catch flush under its hairline at any zoom/font state. */
  var head = document.querySelector(".site-head") ||
             document.querySelector("[data-running-head]");
  var headH = 62;
  function measureHead() {
    /* Header height is built from --head-h itself (.bar is head-h-3px
       + 2px progress + 1px hairline), so measuring it feeds back and
       drifts the catch 3px low. The token is the truth: 62px. */
    headH = 62;
    root.style.setProperty("--head-h", headH + "px");
    api.headH = headH;
  }
  measureHead();
  window.addEventListener("resize", measureHead);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureHead);

  /* ================= Blur-up art =================
     LQIP backgrounds (24px risograph thumbs, inlined) sit on the frame
     until the real plate/portrait/cover lands, then fade+unblur.
     Cover + lead art are eager/fetchpriority in markup; the rest lazy. */
  var LQIP = {"assets/plates/cover-issue-14.webp": "data:image/webp;base64,UklGRt4AAABXRUJQVlA4INIAAACQBQCdASoTABgAPu1mqU2ppaOiMAgBMB2JYgCxHxglxBgW1d1xZuq6yAyzlT6hzTmj7vN7OAD+7UOQObfrrfp22/KJsnTkQ+VeER0FU2OvPbutj0WIc7Gxt/OpNirmTu6GhWTHbTILOEiT4ewbcxR0ZObsYfAu2PHXFs62a2iikaYq6uh2RwTME/VLtUZw6LS3LRSbenLAmFGd+cEBPRtW5Ih8q/zQLmCT/Wz57bh7/CGifNU8xiXvE6rnB+cNfWCsTETgGJwtyThLpL755rJGgAA=", "assets/plates/machines-we-refuse-to-replace.webp": "data:image/webp;base64,UklGRuYAAABXRUJQVlA4INoAAABwBQCdASoYABIAPu1ur1KppiQiqAgBMB2JYgC7AYzuZGtQiMd+b/bYVMlgGophWgdVJogAAP7tX8Clykb0fmxgHFQOX79VK/UkSAmVTCxJEiXr/WA2n1yN2n7SJdgf/M48FlMCrETd8k+IoPJ857qurx61lr83Go678qWvdSqrha1e0FtAIFAsCDd19VBBQkgj8foyeyZrlbOgM0coY5E4riTc153hoWba4741G2lgdg9hgVu78pHz1KLenoOcHoUaXio13qNdq1cFkB/LuQ69DvLYefipc7aAAA==", "assets/plates/night-shift-data-centre.webp": "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADQAwCdASoYAAsAPu1iqU2ppaQiMAgBMB2JYwCdACKe9QflSdIVeAAA/umc/pXMTZc1sJXROrJxKdQ7OBw0dPaIFxRUMjLFDWWCruKdAKD2a6Q/oAA=", "assets/plates/typefaces-are-interfaces.webp": "data:image/webp;base64,UklGRvIAAABXRUJQVlA4IOYAAACQBQCdASoYABIAPu1sq1EppaOiqAqpMB2JYwC06Yv0UwizKFVXgyF3TEmvYaeggrl/5vucsAD+78zd5vr6C9nV55wGE8Y/l1fEuipqoLQjyAbTZDwOvtY+UWjtmOHRICNYeomNd2SG4KXN64RWAfyHNwvRr0S3OXAsNCAMruLU1kioQLaAUO43FLyF1Xv/fLPLq+iPcDvxJmAxZZtJjjU+c1dUy/5MqPJGjh7O8kX/3H0An01RZ3VUMHGtIUsPbnkm96q7UfXsykSof+bfQAey0AxU0PRXzqwg3XY8Wa0W9vZA5NgAAA==", "assets/plates/field-guide-to-boring-software.webp": "data:image/webp;base64,UklGRqAAAABXRUJQVlA4IJQAAACwBACdASoYABIAPu1urlKppiQiqAgBMB2JYwC/OBEc2lD6ZWk9iwLmC7h7fTQAAP7vtIQGQp50VAimGhXC1O61iUrdX5xPmyYMJD55seLHieJgoofWd81ejDZAkWB1j1IDbinlZnlVKhPaMC9AYdPUUza/ovip/fL058RH6yPLgvOkN29SCAVmpxTdfMsY+HEC1kAA", "assets/plates/group-chats-ate-the-forum.webp": "data:image/webp;base64,UklGRuAAAABXRUJQVlA4INQAAACQBQCdASoYABIAPu1ur1IppiQiqAgBMB2JQBOmYwdQGliaCCcpEyO3dllXpsLm1q/91IFqAAD9sMdZO5FwbuFnF8pO5qVNcPaGEOie/at1UsncG6Hy4ss9QOuF5AKnKi58hj1a7IeWqXmDrJr1qSpSPpXlm/kqxBsnuUEaXyyjzCnwJeYscZgaIjSASQ4JDlU8yqNHAglaZLJZZRpk1WGAtUdJ9sE4wKpUbOM8wK9E/sSa9jQZO1GSsae3p7XIuUDw40D7JqHOUClFWcYqNLaW7OOQAA==", "assets/plates/what-the-model-cannot-taste.webp": "data:image/webp;base64,UklGRu4AAABXRUJQVlA4IOIAAAAQBQCdASoYABIAPu1ur1IppiQiqAgBMB2JQBg5sX/N1MHBMEN/+4AaUmlJzpOMBpKAAP7v0iwermz4tTnzaDwvQAMr22iOfh4MxdOUeSP4Grm5/AAoNF3Ius2WFRSAg6GJSHR17dTaDaq3wdMf8ycrVndhOqhkMWJ1c79E58yTHH9WvzyWALqxrWRhEZM7ct2JEqMJ/x5ft5V7HZPhAOyCSc4ADQvoLh5SaZ73Jpqd5/wlEIaxULu3hB/BVvldJXcs3SanPWEcey1wxCEEOduqw8o6W3aLhXafHPV0gL3QAAAA", "assets/plates/cover-issue-14-wide.webp": "data:image/webp;base64,UklGRqQAAABXRUJQVlA4IJgAAACwBACdASoYAA8APu1iqU2ppaOiMAgBMB2JaACdMoAlvxfhF1G0msSTPHWyrdsAAP7vv19WoJ+e9bF9WETbYg/W5IZ7Q7XDOhJvfudVPVsq1Fnb77wN7vRLcG4N+fo7v6k3k8K7Vp7hKiOlneWyg3wk4wNoDJeGgZwrwCyewicr9Qnd7H8Nl8jtQ9GasGHfoLh0Rs7mQ8AAAA==", "assets/portraits/june-okafor.webp": "data:image/webp;base64,UklGRtQAAABXRUJQVlA4IMgAAAAQBQCdASoSABgAPu1srVCppaQiqAqpMB2JYgCdMsxOAA+9vlV/jTR/w5M5XyfnnlBwAPefW3094hhGeVBhkN9RPzrCuUlQyFzfxFlMe4pYvfUuh3JC+y48OKzViZHz/0VjKMzytD7/dAK7JVCzwkorQCgMJ1cFz3Rl1C7QDZrI/o0hX2ssKSiSZwRJSuc7aq65IjcZmP2uqBd1sBOBjN+MedZxwT9WM7PKVijbjtMgDG+NHP9EJ1lpTejtHv+C+XoCH2MmpIAAAA==", "assets/portraits/tomas-lindqvist.webp": "data:image/webp;base64,UklGRuoAAABXRUJQVlA4IN4AAAAQBgCdASoSABgAPu1ur1IppiQiqAgBMB2JZAC7MyS6ORnbbYBjeJf1awwURWk05+CqXNsdEBMDnIAA/sofXxlakM5U5O7Mo/Aw1lZidu5tuYaInjJKyAdjb1f3bGUzIrhhA3Weu43xFLgjenKrOjyup6VwXqj1J+ximTkfPwdfDo/Zh1+Yq205yy8TWDKou36F6wm/8gMYb1OY1O5nOkXA7l1SJAgIAAe//51q/zW5yh+hCaVGRWuCj41QCjUHm2wA6t/x1CI1eID+vOAkbRZABmiNfB56DF0RsNlAAAA=", "assets/portraits/ruth-calder.webp": "data:image/webp;base64,UklGRswAAABXRUJQVlA4IMAAAABwBQCdASoSABgAPu1oq0+ppaOiMBgIATAdiUATplwx/wCCV06CIvUeASAO4lrgv9owFrEAAP7v15MGvgwldHBQX/7/+D+HilgxFQ/LR0U1CNQYxCn9bl+CY3bUGTuUTni8Rv64us/3AX8GN8+bPokgazkgw/Lsjqisu9SnDtBcW7Bz46gCE3hP2Kocu/aULT5/HFezHSEBjPq2kd2+hN+lJM9CweHg1DxPQOB+W+x1X3mm/TgQmBvwoocj2CBAAAA=", "assets/portraits/ellis-vane.webp": "data:image/webp;base64,UklGRv4AAABXRUJQVlA4IPIAAACwBQCdASoSABgAPu1ur1IppiQiqAgBMB2JaACnTYyKkTO9ogqjm6SZEFtgg3cdvy5bCP3viwAA/udx7p7fVMD2urMBefKl7GiNBTQboA6Xdk4reKu2GY4rOrclBicOpdo/ucomTHxmAtqJLSr1bH2ynFhf2s3AEMAJ7E8VGTTYXLUlyVO+tB8XYLUagWaJTchHCt4zvdJJRZPXpxNMi8AxSIEWSA1jnqLoflpZiabOmqYmz2Jyd4mcF62hT3bn0KWYwR/m6Go0b+B1qzaLOoPlAEOTRlDLzMv11kA+V3xXbFRFTy1vtzU/EnYK9THhwAAAAA==", "assets/covers/issue-13.webp": "data:image/webp;base64,UklGRqAAAABXRUJQVlA4IJQAAACwBACdASoMABgAPu1mqk2ppaQiMAgBMB2JZgCdMoMYA0dNatcLfG6BJVBCVVeAAP79Koi6suyS32pe3ylxjvazzA3+N40yP/gZRTTeKPn1b7Nfs63Vz5UaJsH1y+vTm7Z0Uo9iwlrKZEih9nkSAVsLP1yo4UwnVVU5HfliP+S+Gdbxg3+OoegEmYASmrWktVjVYQAA", "assets/covers/issue-12.webp": "data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAADwAwCdASoMABgAPu1iqU2ppaOiMAgBMB2JZAC7AB8v0SRhV/wwcBsQAP7v1jkJkuQo0N09efkAfFLeomHk1KHD8VLVI5qe1zLJnQc+0n6JmT93s6VhoWNE9BPN+AAA", "assets/covers/issue-11.webp": "data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAACQBACdASoMABgAPu1kqk4ppaQiMAgBMB2JZgCdMoR4GIJHvW25rhF9TAQvYgAA/v0qb3bd6RiPuHKGuLcfNPtl7J1VQLN65w8qSSnQtWjH1jG7DJz+6qqA3I7CtWtDvAUegUEV4wAAAA==", "assets/covers/issue-10.webp": "data:image/webp;base64,UklGRmwAAABXRUJQVlA4IGAAAAAQBACdASoMABgAPu1iqU2ppaOiMAgBMB2JZgCdAB6SY0TXwJFzxzjGFAD+5DNUxw1gpkHLsRNUJsgxAXUgl31jCaPuKzSFiDLjKPOcZp3cRNxa83dx2zpPf5UmHVfAAAA=", "assets/covers/issue-9.webp": "data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAABwBACdASoMABgAPu1iqk4ppaQiMAgBMB2JaACdMoRwAIJH0NVqdnL9B39hAAD+/ECAo35s8A3W4fzvykaSOoRav5g7TDBj1pH7/xTZq/Vk+CH0FfkuD+GosEBhG18IItnAtG8wqoSDzImLYzBK++KAcNmFZvJHJRAAAA=="};
  function lqipFor(src) {
    var m = (src || "").match(/assets\/(?:plates|portraits|covers)\/[\w-]+\.webp/);
    return m ? LQIP[m[0]] : null;
  }
  document.querySelectorAll("img:not(.spine-cover)").forEach(function (img) {
    var frame = img.closest(".plate-frame, .portrait-slot");
    var lq = lqipFor(img.getAttribute("src"));
    if (frame && lq && !img.complete) frame.style.backgroundImage = "url(" + lq + ")";
    if (img.complete && img.naturalWidth > 0) return;
    img.setAttribute("data-blur", "");
    var done = function () {
      img.classList.add("is-loaded");
      if (frame) setTimeout(function () { frame.style.backgroundImage = ""; }, 500);
    };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    /* race guard: a load that beat the listener still reveals */
    setTimeout(function () {
      if (img.complete && img.naturalWidth > 0) done();
    }, 900);
  });

  /* ================= Sticky plate stack: spring settle =================
     Native sticky (mechanics.css, top:var(--head-h)) does the stacking.
     JS springs each covered plate's recede (scale/translate/opacity/
     brightness), deepens the incoming plate's edge shadow, settles
     headline weight as a plate catches, and gives the catch a small
     breathing overshoot. Spring: velocity integration, soft stop,
     overshoot capped — pages being laid down, never bouncing cards. */
  var plates = Array.prototype.slice.call(document.querySelectorAll("[data-plate]"));
  api.plates = plates.length;
  var plateState = plates.map(function (plate, i) {
    plate.style.zIndex = String(i + 1);
    return {
      el: plate,
      inner: plate.querySelector("[data-plate-inner]") ||
             plate.querySelector(":scope > .wrap") || plate.firstElementChild,
      cover: 0, vel: 0, target: 0, wasCaught: false
    };
  });
  function applyCover(st) {
    var c = clamp(st.cover, -0.02, 1.02);
    st.el.style.setProperty("--cover", c.toFixed(3));
    if (!st.inner) return;
    if (Math.abs(c) < 0.001) {
      st.inner.style.transform = ""; st.inner.style.opacity = "";
      st.inner.style.filter = ""; st.el.classList.remove("is-settling");
      return;
    }
    st.el.classList.add("is-settling");
    st.inner.style.transform = "translateY(" + (-14 * c).toFixed(1) + "px) scale(" +
                               (1 - 0.015 * c).toFixed(4) + ")";
    st.inner.style.transformOrigin = "50% 0";
    st.inner.style.opacity = (1 - 0.28 * clamp(c, 0, 1)).toFixed(3);
    st.inner.style.filter = "brightness(" + (1 - 0.035 * clamp(c, 0, 1)).toFixed(3) + ")";
  }
  api.setCover = function (plate, cover) {
    var st = plateState[plates.indexOf(plate)];
    if (st) { st.cover = cover; st.vel = 0; st.target = cover; applyCover(st); }
  };
  var backMatter = document.querySelector("[data-back-matter]");
  var plateRaf = null;
  function plateTargets() {
    var vh = window.innerHeight;
    plateState.forEach(function (st, i) {
      var next = plates[i + 1] || backMatter;
      var top = st.el.getBoundingClientRect().top;
      /* headline weight settles 500 → 560 as the plate catches */
      var arrive = clamp(1 - (top - headH) / (vh * 0.85), 0, 1);
      st.el.style.setProperty("--hw", String(Math.round(500 + 60 * arrive)));
      if (!next) { st.target = 0; }
      else {
        var nextTop = next.getBoundingClientRect().top;
        var cover = clamp((vh - nextTop) / Math.max(vh - headH, 1), 0, 1);
        if (top > headH + 8) cover = 0; /* only settle a caught plate */
        st.target = cover;
        /* incoming plate casts the page-thickness edge shadow */
        if (plates[i + 1]) plates[i + 1].style.setProperty("--edge", cover.toFixed(3));
      }
      /* catch overshoot: the page lands, breathes 3px, rests */
      var caught = top <= headH + 8 && top > headH - 4;
      if (caught && !st.wasCaught && !reduceMQ.matches && wideMQ.matches &&
          window.scrollY > 40 && st.el.animate) {
        st.el.animate(
          [{ transform: "translateY(3px)" }, { transform: "translateY(0)" }],
          { duration: 280, easing: "cubic-bezier(.2,1.45,.3,1)" });
      }
      st.wasCaught = caught;
    });
  }
  function plateLoop() {
    plateRaf = null;
    if (!wideMQ.matches || reduceMQ.matches) {
      plateState.forEach(function (st) {
        st.cover = 0; st.vel = 0; st.target = 0; applyCover(st);
        st.el.style.setProperty("--edge", ".55");
      });
      return;
    }
    plateTargets();
    var moving = false;
    plateState.forEach(function (st) {
      st.vel += (st.target - st.cover) * 0.045; /* spring toward cover */
      st.vel *= 0.82;                            /* damping: soft stop */
      st.cover += st.vel;
      if (Math.abs(st.target - st.cover) > 0.0006 || Math.abs(st.vel) > 0.0006) {
        moving = true;
      } else { st.cover = st.target; st.vel = 0; }
      applyCover(st);
    });
    if (moving) plateRaf = requestAnimationFrame(plateLoop);
  }
  function queuePlates() {
    if (plateRaf === null && plates.length) plateRaf = requestAnimationFrame(plateLoop);
  }
  if (plates.length) {
    window.addEventListener("scroll", queuePlates, { passive: true });
    window.addEventListener("resize", queuePlates);
    if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", queuePlates);
    queuePlates();
    api.settlePlates = queuePlates;
  }

  /* ================= View-transition stamping =================
     Headline + art names are inline in markup (both sides). JS stamps
     the byline portrait on the clicked plate/next-row so the face
     travels too, clears plate settle so morphs start from rest, and
     names the article's byline portrait on arrival. */
  if (!reduceMQ.matches) {
    var bylinePortrait = document.querySelector(
      ".byline-rule [data-portrait], .author-head [data-portrait]");
    if (bylinePortrait) {
      bylinePortrait.style.viewTransitionName =
        "portrait-" + bylinePortrait.getAttribute("data-portrait");
    }
    document.querySelectorAll("[data-vt-link]").forEach(function (link) {
      link.addEventListener("click", function () {
        plateState.forEach(function (st) {
          st.cover = 0; st.vel = 0; st.target = 0; applyCover(st);
        });
        var slug = (link.getAttribute("href") || "").split("/").pop().replace(/\.html$/, "");
        var head2 = document.querySelector('[data-vt-headline="' + slug + '"]');
        if (head2 && !head2.style.viewTransitionName) {
          head2.style.viewTransitionName = "headline-" + slug;
        }
        var scope = link.closest("[data-plate]") || link;
        var art = scope.querySelector && scope.querySelector("[data-art]");
        if (art && !art.style.viewTransitionName) {
          art.style.viewTransitionName = "art-" + slug;
        }
        var portrait = scope.querySelector && scope.querySelector("[data-portrait]");
        if (portrait) {
          portrait.style.viewTransitionName =
            "portrait-" + portrait.getAttribute("data-portrait");
        }
      });
    });
  }

  /* ================= Contents overlay ================= */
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
    void overlay.offsetWidth;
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
      overlay.hidden = true;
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

  /* ================= Running head states + folio/progress springs ====
     Header inverts over dark surfaces (cover, dark plate), shrinks
     after 240px. Folio + progress are pagination, spring-smoothed:
     articles advance p. start → p. end; home advances through the
     issue Cover → p. 2 → plates → p. 54; other pages hold their
     folio while the hairline fills across the document. */
  var article = document.querySelector("[data-article-body]");
  var folioEl = document.querySelector("[data-folio-now]") ||
                document.querySelector("[data-folio]");
  var progressEl = document.querySelector("[data-progress]");
  var progressFill = document.querySelector("[data-progress-fill]") ||
                     document.querySelector("[data-progress-bar]") ||
                     document.querySelector(".progress");
  var pageStart = article ? parseInt(article.getAttribute("data-page-start"), 10) : NaN;
  var pageEnd = article ? parseInt(article.getAttribute("data-page-end"), 10) : NaN;
  var surfaces = Array.prototype.slice.call(document.querySelectorAll(
    ".cover, .contents-spread, [data-plate], [data-back-matter]"));
  var issueStops = [];
  if (plates.length) {
    var coverEl = document.querySelector(".cover");
    var contentsEl = document.querySelector(".contents-spread, #contents");
    if (coverEl) issueStops.push({ el: coverEl, label: "Cover" });
    if (contentsEl) issueStops.push({ el: contentsEl, label: "p. 2" });
    plates.forEach(function (p) {
      var f = p.querySelector(".plate-folio");
      var m = f && f.textContent.match(/p\.\s*\d+/);
      if (m) issueStops.push({ el: p, label: m[0].replace(/\s+/, " ") });
    });
    if (backMatter) issueStops.push({ el: backMatter, label: "p. 54" });
  } else if (!article && folioEl) {
    var path = location.pathname;
    folioEl.textContent =
      /archive/.test(path) ? "No. 9–14" :
      /authors/.test(path) ? "p. 54" :
      /404/.test(path) ? "—" : folioEl.textContent;
  }
  var progCur = 0, progVel = 0, progTarget = 0, progRaf = null, lastFolio = null;
  function setFolio(label) {
    if (!folioEl || label === lastFolio) return;
    lastFolio = label;
    folioEl.textContent = label;
    if (!reduceMQ.matches) {
      folioEl.classList.remove("folio-tick");
      void folioEl.offsetWidth;
      folioEl.classList.add("folio-tick");
    }
  }
  function readingTarget() {
    var vh = window.innerHeight;
    if (article) {
      var rect = article.getBoundingClientRect();
      var total = Math.max(rect.height - vh, 1);
      return clamp(-rect.top / total, 0, 1);
    }
    var doc = document.documentElement;
    var max = Math.max(doc.scrollHeight - vh, 1);
    return clamp(window.scrollY / max, 0, 1);
  }
  function updateChrome() {
    if (head) {
      head.classList.toggle("is-shrunk", window.scrollY > 240);
      /* topmost surface just under the header decides: a dark plate
         stuck beneath a paper plate must not invert the head */
      var probe = document.elementFromPoint(
        Math.min(120, window.innerWidth / 2), headH + 6);
      var onDark = !!(probe && probe.closest &&
                      probe.closest(".cover, .plate--dark"));
      if (!probe) {
        onDark = surfaces.some(function (el) {
          if (!el.classList.contains('cover') &&
              !el.classList.contains('plate--dark')) return false;
          var r = el.getBoundingClientRect();
          return r.top <= headH && r.bottom > headH;
        });
      }
      head.classList.toggle("on-dark", onDark);
      api.onDark = onDark;
    }
    progTarget = readingTarget();
    if (article && !isNaN(pageStart) && !isNaN(pageEnd)) {
      setFolio("p. " + Math.round(pageStart + progTarget * (pageEnd - pageStart)));
    } else if (issueStops.length) {
      var line = headH + window.innerHeight * 0.35, label = issueStops[0].label;
      issueStops.forEach(function (s) {
        if (s.el.getBoundingClientRect().top <= line) label = s.label;
      });
      setFolio(label);
    }
    if (progressEl) {
      progressEl.setAttribute("aria-valuenow", String(Math.round(progTarget * 100)));
    }
    api.reading = { ratio: progTarget, folio: lastFolio };
    if (progRaf === null) progRaf = requestAnimationFrame(progressLoop);
  }
  function progressLoop() {
    progRaf = null;
    if (reduceMQ.matches) { progCur = progTarget; progVel = 0; }
    else {
      progVel += (progTarget - progCur) * 0.055;
      progVel *= 0.8;
      progCur += progVel;
      if (Math.abs(progTarget - progCur) < 0.0004 && Math.abs(progVel) < 0.0004) {
        progCur = progTarget; progVel = 0;
      }
    }
    if (progressFill) {
      progressFill.style.transform = "scaleX(" + clamp(progCur, 0, 1).toFixed(4) + ")";
    }
    if (progCur !== progTarget) progRaf = requestAnimationFrame(progressLoop);
  }
  var chromeTicking = false;
  function queueChrome() {
    if (!chromeTicking) {
      chromeTicking = true;
      requestAnimationFrame(function () { chromeTicking = false; updateChrome(); });
    }
  }
  window.addEventListener("scroll", queueChrome, { passive: true });
  window.addEventListener("resize", queueChrome);
  updateChrome();
  api.updateReading = updateChrome;

  /* ================= Specimen: pointer scrubs the type ==============
     Pointer X across the glyph line scrubs Fraunces wght 300→800 and
     SOFT 0→100, lagged through a lerp; mono readout reports the axes.
     Touch devices get the same scrub from scroll (mechanics.css). */
  var specimen = document.querySelector("[data-specimen]");
  if (specimen && fineMQ.matches && !reduceMQ.matches) {
    var readout = specimen.querySelector("[data-specimen-readout]");
    var spec = { wght: 540, soft: 30, tWght: 540, tSoft: 30, raf: null };
    function specLoop() {
      spec.raf = null;
      spec.wght += (spec.tWght - spec.wght) * 0.09;
      spec.soft += (spec.tSoft - spec.soft) * 0.09;
      specimen.style.setProperty("--spec-wght", spec.wght.toFixed(0));
      specimen.style.setProperty("--spec-soft", spec.soft.toFixed(0));
      if (readout) {
        readout.textContent = "wght " + Math.round(spec.wght) +
                              " · SOFT " + Math.round(spec.soft);
      }
      api.specimen = { wght: Math.round(spec.wght), soft: Math.round(spec.soft) };
      if (Math.abs(spec.tWght - spec.wght) > 0.6 ||
          Math.abs(spec.tSoft - spec.soft) > 0.6) {
        spec.raf = requestAnimationFrame(specLoop);
      }
    }
    function specQueue() {
      if (spec.raf === null) spec.raf = requestAnimationFrame(specLoop);
    }
    specimen.addEventListener("pointermove", function (ev) {
      var r = specimen.getBoundingClientRect();
      var x = clamp((ev.clientX - r.left) / Math.max(r.width, 1), 0, 1);
      spec.tWght = 300 + 500 * x;
      spec.tSoft = 100 * x;
      specQueue();
    });
    specimen.addEventListener("pointerleave", function () {
      spec.tWght = 540; spec.tSoft = 30; specQueue();
    });
  }

  /* ================= Masthead: ink softens under the hand ============ */
  var masthead = document.querySelector(".masthead");
  var coverSection = document.querySelector(".cover");
  if (masthead && coverSection && fineMQ.matches && !reduceMQ.matches) {
    var mast = { soft: 30, target: 30, raf: null };
    function mastLoop() {
      mast.raf = null;
      mast.soft += (mast.target - mast.soft) * 0.06;
      masthead.style.setProperty("--mast-soft", mast.soft.toFixed(1));
      if (Math.abs(mast.target - mast.soft) > 0.15) {
        mast.raf = requestAnimationFrame(mastLoop);
      }
    }
    coverSection.addEventListener("pointermove", function (ev) {
      var r = masthead.getBoundingClientRect();
      var dx = (ev.clientX - (r.left + r.width / 2)) / Math.max(r.width / 2, 1);
      var dy = (ev.clientY - (r.top + r.height / 2)) / Math.max(r.height, 1);
      var d = clamp(Math.sqrt(dx * dx + dy * dy), 0, 1.4);
      mast.target = 50 - 28 * (d / 1.4); /* 50 near centre → 22 at edges */
      if (mast.raf === null) mast.raf = requestAnimationFrame(mastLoop);
    });
    coverSection.addEventListener("pointerleave", function () {
      mast.target = 30;
      if (mast.raf === null) mast.raf = requestAnimationFrame(mastLoop);
    });
  }

  /* ================= Sidenotes ======================================
     Wide: margin notes aligned to their anchor line (JS margin-top
     within the para-row grid), collision-stacked, tick lights on
     ref hover/focus. Narrow: tap opens with a height spring; the
     ref is a padded 44px-class target (style.css); Escape closes. */
  var notes = Array.prototype.slice.call(document.querySelectorAll("[data-sidenote]"));
  api.sidenotes = notes.length;
  if (notes.length && article) {
    function refFor(note) {
      return document.querySelector('a[href="#' + note.id + '"]');
    }
    function inMargin(note) {
      return !!note.closest(".para-row") && marginMQ.matches;
    }
    function placeNotes() {
      var placed = 0, prevBottom = -Infinity;
      notes.forEach(function (note) {
        var ref = refFor(note);
        var row = note.closest(".para-row");
        if (!ref || !row) return;
        if (!marginMQ.matches) {
          note.style.marginTop = "";
          if (!note.classList.contains("open")) note.style.display = "none";
          return;
        }
        note.classList.remove("open");
        note.style.display = "";
        note.style.marginTop = "0px";
        var rowTop = row.getBoundingClientRect().top + window.scrollY;
        var refTop = ref.getBoundingClientRect().top + window.scrollY;
        var top = Math.max(refTop - rowTop - 2, prevBottom - rowTop + 14, 0);
        note.style.marginTop = top.toFixed(1) + "px";
        prevBottom = rowTop + top + note.offsetHeight;
        placed += 1;
      });
      api.sidenotesPlaced = placed;
    }
    function springOpen(note, open) {
      if (reduceMQ.matches || !note.animate) {
        note.style.display = open ? "block" : "";
        return;
      }
      if (open) {
        note.style.display = "block";
        var h = note.scrollHeight;
        note.animate(
          [{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }],
          { duration: 340, easing: "cubic-bezier(.25,.9,.25,1.04)" });
      } else {
        var h2 = note.scrollHeight;
        var anim = note.animate(
          [{ height: h2 + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
          { duration: 260, easing: "cubic-bezier(.4,0,.2,1)" });
        anim.onfinish = function () {
          if (!note.classList.contains("open")) note.style.display = "";
        };
      }
    }
    notes.forEach(function (note) {
      var ref = refFor(note);
      if (!ref) return;
      ref.setAttribute("aria-expanded", "false");
      ["mouseenter", "focus"].forEach(function (evt) {
        ref.addEventListener(evt, function () {
          note.classList.add("sn-lit"); ref.classList.add("sn-lit");
        });
      });
      ["mouseleave", "blur"].forEach(function (evt) {
        ref.addEventListener(evt, function () {
          note.classList.remove("sn-lit"); ref.classList.remove("sn-lit");
        });
      });
      ref.addEventListener("click", function (ev) {
        ev.preventDefault();
        if (inMargin(note)) {
          note.classList.add("sn-lit"); ref.classList.add("sn-lit");
          setTimeout(function () {
            note.classList.remove("sn-lit"); ref.classList.remove("sn-lit");
          }, 1600);
          return;
        }
        var open = note.classList.toggle("open");
        ref.setAttribute("aria-expanded", String(open));
        springOpen(note, open);
      });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      notes.forEach(function (note) {
        if (note.classList.contains("open")) {
          note.classList.remove("open");
          springOpen(note, false);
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

  /* ================= Archive filters: FLIP ==========================
     Rows that stay glide to their new place; rows that arrive fade
     up; count reads as a folio line. Logic/data attributes unchanged. */
  var filterRoot = document.querySelector("[data-filters]");
  if (filterRoot) {
    var topicSel = filterRoot.querySelector("[data-filter-topic]");
    var authorSel = filterRoot.querySelector("[data-filter-author]");
    var lengthSel = filterRoot.querySelector("[data-filter-length]");
    var searchInput = filterRoot.querySelector("[data-filter-search]");
    var resetBtns = Array.prototype.slice.call(
      document.querySelectorAll("[data-filter-reset]"));
    var count = document.querySelector("[data-filter-count]");
    var empty = document.querySelector("[data-filter-empty]");
    var items = Array.prototype.slice.call(
      document.querySelectorAll("[data-article-item]"));
    function lengthBucket(mins) {
      if (mins <= 6) return "short";
      if (mins <= 9) return "medium";
      return "long";
    }
    function matches(item, topic, author, length, query) {
      return (topic === "all" || item.getAttribute("data-topic") === topic) &&
             (author === "all" || item.getAttribute("data-author") === author) &&
             (length === "all" ||
              lengthBucket(parseInt(item.getAttribute("data-minutes"), 10)) === length) &&
             (!query || item.textContent.toLowerCase().indexOf(query) !== -1);
    }
    function applyFilters(animate) {
      var topic = topicSel ? topicSel.value : "all";
      var author = authorSel ? authorSel.value : "all";
      var length = lengthSel ? lengthSel.value : "all";
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var first = new Map();
      if (animate && !reduceMQ.matches) {
        items.forEach(function (item) {
          if (!item.hidden) first.set(item, item.getBoundingClientRect().top);
        });
      }
      var shown = 0;
      items.forEach(function (item) {
        var ok = matches(item, topic, author, length, query);
        var wasHidden = item.hidden;
        item.hidden = !ok;
        if (ok) {
          shown += 1;
          if (animate && wasHidden && !reduceMQ.matches) {
            item.classList.remove("is-entering");
            void item.offsetWidth;
            item.classList.add("is-entering");
          }
        }
      });
      if (animate && !reduceMQ.matches) {
        items.forEach(function (item) {
          if (item.hidden || !first.has(item)) return;
          var dy = first.get(item) - item.getBoundingClientRect().top;
          if (Math.abs(dy) < 2) return;
          item.style.transform = "translateY(" + dy.toFixed(1) + "px)";
          item.classList.add("flip-playing");
          requestAnimationFrame(function () {
            item.style.transform = "";
            setTimeout(function () { item.classList.remove("flip-playing"); }, 360);
          });
        });
      }
      if (count) {
        count.textContent = shown + (shown === 1 ? " article" : " articles") +
                            " · No. 14";
      }
      if (empty) empty.hidden = shown !== 0;
      api.filterShown = shown;
      return shown;
    }
    [topicSel, authorSel, lengthSel].forEach(function (sel) {
      if (sel) sel.addEventListener("change", function () { applyFilters(true); });
    });
    if (searchInput) {
      searchInput.addEventListener("input", function () { applyFilters(true); });
    }
    resetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (topicSel) topicSel.value = "all";
        if (authorSel) authorSel.value = "all";
        if (lengthSel) lengthSel.value = "all";
        if (searchInput) searchInput.value = "";
        applyFilters(true);
      });
    });
    applyFilters(false);
    api.applyFilters = function () { return applyFilters(true); };
  }

  /* ================= Subscription card ==============================
     Demo form, stores nothing — said plainly in the success line.
     Error shakes the card; success tears it out and lands the stamp. */
  document.querySelectorAll("[data-newsletter]").forEach(function (form) {
    var input = form.querySelector("input[type='email']");
    var card = form.closest(".subscription-card") || form.parentElement;
    var msg = (card && card.querySelector("[data-form-msg]")) ||
              form.querySelector("[data-form-msg]");
    var stamp = card && card.querySelector("[data-card-stamp]");
    if (!input || !msg) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var value = (input.value || "").trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      if (!valid) {
        msg.textContent = "That email address does not look complete. Check it and try again.";
        msg.className = "form-msg is-error";
        input.setAttribute("aria-invalid", "true");
        if (card && !reduceMQ.matches) {
          card.classList.remove("is-shaking");
          void card.offsetWidth;
          card.classList.add("is-shaking");
          setTimeout(function () { card.classList.remove("is-shaking"); }, 380);
        }
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      msg.textContent = "You are on the list. The next issue will land in your inbox when it is published. (Demo form: nothing was sent or stored.)";
      msg.className = "form-msg is-ok";
      if (card) card.classList.add("is-torn");
      if (stamp) {
        stamp.hidden = false;
        stamp.classList.remove("is-landed");
        void stamp.offsetWidth;
        stamp.classList.add("is-landed");
      }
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
