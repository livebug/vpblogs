/* UniSqlAST Design Series — deck controller
 * No dependencies. Works from file:// and from the VitePress public folder.
 */
(function () {
  "use strict";

  if (/[?&]static(=1)?(?:&|$)/.test(window.location.search)) {
    document.body.classList.add("static");
  }

  const slides = Array.from(document.querySelectorAll(".slide"));
  if (!slides.length) return;

  const deck = document.querySelector(".deck");
  if (deck) deck.dataset.dir = "next";
  const progress = document.querySelector(".progress > span");
  const counter = document.querySelector("[data-slide-counter]");
  const overview = document.getElementById("overview");
  const overviewGrid = document.getElementById("overviewGrid");
  const overviewOpenBtn = document.getElementById("overviewOpen");
  const overviewCloseBtn = document.getElementById("overviewClose");
  const prevBtn = document.getElementById("prevSlide");
  const nextBtn = document.getElementById("nextSlide");
  const fullscreenBtn = document.getElementById("toggleFullscreen");
  const printBtn = document.getElementById("printDeck");
  const deckLabel = document.body.dataset.deck || "UniSqlAST";
  const total = slides.length;

  let current = 0;
  let overviewOpen = false;
  let touchStartX = null;
  let pointerRaf = 0;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function slideTitle(index) {
    return slides[index].dataset.title || "未命名页面";
  }

  function slideKicker(index) {
    return slides[index].dataset.kicker || "";
  }

  function injectChrome() {
    slides.forEach((slide, index) => {
      if (slide.dataset.chrome === "off") return;

      const head = document.createElement("div");
      head.className = "slide-head";
      const kicker = document.createElement("span");
      kicker.className = "kicker";
      kicker.textContent = slideKicker(index);
      const brand = document.createElement("a");
      brand.className = "brand";
      brand.href = "./index.html";
      brand.innerHTML = '<span class="brand-dot"></span>UniSqlAST';
      head.append(kicker, brand);

      const foot = document.createElement("div");
      foot.className = "slide-foot";
      const left = document.createElement("span");
      left.textContent = deckLabel;
      const right = document.createElement("span");
      right.textContent = `${pad(index + 1)} / ${pad(total)}`;
      foot.append(left, right);

      slide.prepend(head);
      slide.append(foot);
    });
  }

  function buildOverview() {
    if (!overviewGrid) return;
    overviewGrid.innerHTML = "";
    slides.forEach((slide, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ov-item";
      button.dataset.index = String(index);
      button.style.setProperty("--ov-i", String(index));
      const num = document.createElement("span");
      num.className = "ov-num";
      num.textContent = `${pad(index + 1)} · ${slideKicker(index) || "SLIDE"}`;
      const title = document.createElement("span");
      title.className = "ov-title";
      title.textContent = slideTitle(index);
      button.append(num, title);
      button.addEventListener("click", () => {
        go(index, true);
        closeOverview();
      });
      overviewGrid.appendChild(button);
    });
  }

  function fit() {
    if (!deck) return;
    const marginX = 28;
    const marginY = 92;
    const scale = Math.min(
      (window.innerWidth - marginX) / 1280,
      (window.innerHeight - marginY) / 720
    );
    deck.style.setProperty("--scale", String(Math.max(0.15, scale)));
  }

  function onPointerMove(event) {
    if (!deck) return;
    const rect = deck.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    if (pointerRaf) return;
    pointerRaf = requestAnimationFrame(() => {
      pointerRaf = 0;
      deck.style.setProperty("--mx", `${x.toFixed(1)}%`);
      deck.style.setProperty("--my", `${y.toFixed(1)}%`);
    });
  }

  function animateNumbers() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      if (el.dataset.countDone) return;
      el.dataset.countDone = "1";
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      const duration = 900;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function updateOverviewState() {
    if (!overviewGrid) return;
    overviewGrid.querySelectorAll(".ov-item").forEach((button) => {
      button.classList.toggle("active", Number(button.dataset.index) === current);
    });
  }

  function prepareReveal() {
    document
      .querySelectorAll(".slide-body, .cover-copy, .closing-copy, .closing-series")
      .forEach((container) => {
        Array.from(container.children).forEach((child, index) => {
          child.style.setProperty("--reveal-i", String(index));
        });
      });
  }

  function go(index, updateHash) {
    const previous = current;
    const next = ((index % total) + total) % total;
    current = next;

    if (deck && next !== previous) {
      const forward = next === previous + 1 || (previous === total - 1 && next === 0);
      deck.dataset.dir = forward ? "next" : "prev";
    }

    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });

    if (next !== previous) {
      requestAnimationFrame(() => animateNumbers());
    }

    if (progress) progress.style.width = `${((current + 1) / total) * 100}%`;
    if (counter) {
      counter.textContent = `${pad(current + 1)} / ${pad(total)}`;
      counter.classList.remove("bump");
      void counter.offsetWidth;
      counter.classList.add("bump");
    }
    updateOverviewState();

    if (updateHash !== false) {
      try {
        history.replaceState(null, "", `#slide-${current + 1}`);
      } catch (_) {
        /* file:// can refuse history updates; navigation still works */
      }
    }
  }

  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  function openOverview() {
    if (!overview) return;
    overview.hidden = false;
    overviewOpen = true;
    updateOverviewState();
    if (overviewCloseBtn) overviewCloseBtn.focus();
  }

  function closeOverview() {
    if (!overview) return;
    overview.hidden = true;
    overviewOpen = false;
    if (overviewOpenBtn) overviewOpenBtn.focus();
  }

  function toggleOverview() {
    if (overviewOpen) closeOverview();
    else openOverview();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      const target = document.documentElement;
      if (target.requestFullscreen) target.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function initialIndexFromHash() {
    const hash = window.location.hash || "";
    const match = hash.match(/(?:slide-)?(\d+)/i);
    if (!match) return 0;
    return Math.min(Math.max(Number(match[1]) - 1, 0), total - 1);
  }

  function onKeyDown(event) {
    const target = event.target;
    const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
    if (isTyping) return;

    if (overviewOpen) {
      if (event.key === "Escape" || event.key === "o" || event.key === "O") {
        event.preventDefault();
        closeOverview();
      }
      return;
    }

    switch (event.key) {
      case "ArrowRight":
      case "PageDown":
      case " ":
        if (event.key === " " && target && target.closest && target.closest("button, a")) return;
        event.preventDefault();
        next();
        break;
      case "ArrowLeft":
      case "PageUp":
        event.preventDefault();
        prev();
        break;
      case "Home":
        event.preventDefault();
        go(0);
        break;
      case "End":
        event.preventDefault();
        go(total - 1);
        break;
      case "o":
      case "O":
        event.preventDefault();
        openOverview();
        break;
      case "f":
      case "F":
        event.preventDefault();
        toggleFullscreen();
        break;
      case "p":
      case "P":
        event.preventDefault();
        window.print();
        break;
      default:
        break;
    }
  }

  function onTouchStart(event) {
    if (!event.touches || event.touches.length !== 1) return;
    touchStartX = event.touches[0].clientX;
  }

  function onTouchEnd(event) {
    if (touchStartX === null || !event.changedTouches || !event.changedTouches.length) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) < 55) return;
    if (delta < 0) next();
    else prev();
  }

  injectChrome();
  buildOverview();
  prepareReveal();
  fit();
  go(initialIndexFromHash(), false);

  if (prevBtn) prevBtn.addEventListener("click", prev);
  if (nextBtn) nextBtn.addEventListener("click", next);
  if (overviewOpenBtn) overviewOpenBtn.addEventListener("click", openOverview);
  if (overviewCloseBtn) overviewCloseBtn.addEventListener("click", closeOverview);
  if (fullscreenBtn) fullscreenBtn.addEventListener("click", toggleFullscreen);
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  window.addEventListener("resize", fit);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("hashchange", () => go(initialIndexFromHash(), false));
  document.addEventListener("fullscreenchange", fit);
  document.addEventListener("touchstart", onTouchStart, { passive: true });
  document.addEventListener("touchend", onTouchEnd, { passive: true });
})();
