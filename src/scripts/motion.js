/* Motion · optional visual effects only (O1–O3, S1, C1).
   Receives semantic state from main.js; any failure leaves the still layout.
   Timings: MOTION_BLUEPRINT.md. */
(() => {
  const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phoneMQ = window.matchMedia("(max-width: 699px)");
  const deskMQ = window.matchMedia("(min-width: 1024px)");
  const EASE = {
    clear: "cubic-bezier(.4,0,1,1)",
    open: "cubic-bezier(.65,0,.2,1)",
    settle: "cubic-bezier(.22,1,.36,1)",
  };
  let railBottom = () => 0;
  let lastJump = -Infinity;

  const canAnimate = () => typeof Element.prototype.animate === "function";
  const allowed = () => !reduceMQ.matches && canAnimate();

  /* ------------------------------------------------------------------------
     O · The same instant, wider
     ------------------------------------------------------------------------ */
  let opening = null; // { anims, cleanup }

  function canOpen(frame) {
    if (!allowed() || !frame) return false;
    try {
      return CSS.supports("clip-path", "inset(1% 1% 1% 1%)");
    } catch { return false; }
  }

  function settleOpening() {
    if (!opening) return;
    const o = opening;
    opening = null;
    o.anims.forEach((a) => { try { a.finish(); } catch { /* noop */ } try { a.cancel(); } catch { /* noop */ } });
    o.cleanup();
  }

  function openOpening({ section, frame, parts, caption, fromClip }) {
    settleOpening();
    if (!canOpen(frame) || !fromClip || fromClip === "none") return;
    const m = phoneMQ.matches;
    const T = m
      ? { o1: [0, 120], o2: [120, 680], o3: [560, 340], y: 8 }
      : { o1: [0, 160], o2: [160, 920], o3: [760, 440], y: 12 };
    const anims = [];
    try {
      // O1 · make space on the paper. Visible only while the fade runs.
      parts.forEach((p) => {
        anims.push(p.animate(
          [{ opacity: 1, visibility: "visible" }, { opacity: 0, visibility: "visible" }],
          { delay: T.o1[0], duration: T.o1[1], easing: EASE.clear, fill: "backwards" },
        ));
      });
      // O2 · only the rectangular inset changes; image size and position fixed.
      anims.push(frame.animate(
        [{ clipPath: fromClip }, { clipPath: "inset(0% 0% 0% 0%)" }],
        { delay: T.o2[0], duration: T.o2[1], easing: EASE.open, fill: "backwards" },
      ));
      // O3 · sign the scene.
      anims.push(caption.animate(
        [{ opacity: 0, transform: `translateY(${T.y}px)` }, { opacity: 1, transform: "none" }],
        { delay: T.o3[0], duration: T.o3[1], easing: EASE.settle, fill: "backwards" },
      ));
    } catch {
      anims.forEach((a) => a.cancel());
      return;
    }

    const startY = window.scrollY;
    const onScroll = () => { if (Math.abs(window.scrollY - startY) > window.innerHeight * 0.35) settleOpening(); };
    const onHide = () => { if (document.hidden) settleOpening(); };
    const onResize = () => settleOpening();
    const onFocusOut = (e) => { if (e.relatedTarget && !section.contains(e.relatedTarget)) settleOpening(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("resize", onResize);
    section.addEventListener("focusout", onFocusOut);
    const cleanup = () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("resize", onResize);
      section.removeEventListener("focusout", onFocusOut);
    };
    opening = { anims, cleanup };
    Promise.all(anims.map((a) => a.finished)).then(() => {
      if (opening && opening.anims === anims) { opening = null; cleanup(); }
    }, () => { /* cancelled */ });
  }

  /* ------------------------------------------------------------------------
     S1 · both portraits come to rest beside one reading (D only)
     ------------------------------------------------------------------------ */
  const S1 = (() => {
    let spread, rowRef, b, c, io = null, near = false, raf = 0, on = false;

    function eligible() {
      if (!spread || !b || !c || !allowed() || !deskMQ.matches) return false;
      const H = window.innerHeight - railBottom();
      if (H < 600) return false;
      const bi = b.querySelector("img"), ci = c.querySelector("img");
      if (!bi || !ci || (bi.complete && !bi.naturalWidth) || (ci.complete && !ci.naturalWidth)) return false;
      // Zoom collision: photos must sit beside the reading, not over it.
      const reading = spread.querySelector(".reading")?.getBoundingClientRect();
      const br = b.getBoundingClientRect(), cr = c.getBoundingClientRect();
      if (reading && (br.right + 24 > reading.left || cr.left - 24 < reading.right)) return false;
      return true;
    }

    function write() {
      raf = 0;
      if (!on) return;
      const rb = railBottom();
      const H = window.innerHeight - rb;
      const y = rowRef.getBoundingClientRect().top - rb;
      const p = Math.min(1, Math.max(0, (0.9 * H - y) / (0.65 * H)));
      const d = 16 * (1 - p);
      b.style.transform = `translate3d(0, ${d.toFixed(2)}px, 0)`;
      c.style.transform = `translate3d(0, ${(-d).toFixed(2)}px, 0)`;
    }
    const request = () => { if (near && on && !raf) raf = requestAnimationFrame(write); };

    function disable() {
      on = false;
      spread?.classList.remove("s1-on");
      if (b) b.style.transform = "";
      if (c) c.style.transform = "";
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    function evaluate() {
      if (eligible()) {
        if (!on) { on = true; spread.classList.add("s1-on"); }
        request();
        if (!near) write();
      } else disable();
    }

    function init() {
      spread = document.getElementById("spread");
      b = spread?.querySelector('[data-s1="b"]');
      c = spread?.querySelector('[data-s1="c"]');
      rowRef = spread?.querySelector(".person--b");
      if (!spread || !b || !c || !rowRef) return;
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(([entry]) => {
          near = entry.isIntersecting;
          if (near) request();
        }, { rootMargin: "100% 0px 100% 0px" });
        io.observe(spread);
      } else return; // static composition
      window.addEventListener("scroll", request, { passive: true });
      let rz = 0;
      window.addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(evaluate); }, { passive: true });
      window.addEventListener("pageshow", evaluate);
      spread.querySelectorAll("img").forEach((img) => img.addEventListener("error", evaluate));
      evaluate();
    }
    return { init, evaluate, disable };
  })();

  /* ------------------------------------------------------------------------
     C1 · the last frame settles (once, scrolling forward only)
     ------------------------------------------------------------------------ */
  const C1 = (() => {
    let print, io = null, done = false, lastY = window.scrollY, dir = 0;
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
    }, { passive: true });

    function observe() {
      io?.disconnect();
      if (done || !print || !allowed() || !("IntersectionObserver" in window)) return;
      const top = Math.round(railBottom());
      const usable = window.innerHeight - top;
      const bottom = Math.round(usable * 0.15);
      let first = true;
      io = new IntersectionObserver(([entry]) => {
        if (first) { first = false; if (entry.isIntersecting) { finish(); return; } }
        if (!entry.isIntersecting || done) return;
        finish();
        const img = print.querySelector("img");
        const jumped = performance.now() - lastJump < 1200;
        if (dir <= 0 || jumped || !img || !img.complete || !img.naturalWidth || !allowed()) return;
        const m = phoneMQ.matches;
        print.animate(
          [{ transform: `translateY(${m ? 4 : 8}px)` }, { transform: "none" }],
          { duration: m ? 300 : 420, easing: EASE.settle },
        );
      }, { rootMargin: `-${top}px 0px -${bottom}px 0px`, threshold: 0 });
      io.observe(print);
    }
    function finish() { done = true; io?.disconnect(); io = null; }
    function init() {
      print = document.getElementById("print-g");
      observe();
      let rz = 0;
      window.addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(observe); }, { passive: true });
    }
    return { init, observe, stop: () => io?.disconnect() };
  })();

  function onPreferenceChange() {
    if (reduceMQ.matches) {
      settleOpening();
      S1.disable();
      C1.stop();
    } else {
      S1.evaluate();
      C1.observe();
    }
  }

  window.RDMotion = {
    init(opts = {}) {
      if (typeof opts.railBottom === "function") railBottom = opts.railBottom;
      try { S1.init(); } catch { S1.disable(); }
      try { C1.init(); } catch { /* still print */ }
      reduceMQ.addEventListener?.("change", onPreferenceChange);
    },
    canOpen,
    openOpening,
    settleOpening,
    noteJump() { lastJump = performance.now(); },
    get openingActive() { return Boolean(opening); },
  };
})();
