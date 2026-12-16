/* Dialogs · one owner for menu, gift details and the photo viewer.
   Native <dialog>.showModal() gives focus containment and background
   isolation; this module adds exclusivity, scroll lock, focus return and the
   I2 entrance (decorative, never required for function). */
(() => {
  const supportsModal = typeof HTMLDialogElement === "function" &&
    typeof HTMLDialogElement.prototype.showModal === "function";
  let active = null; // { el, opener, onClose, anims }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isPhone = window.matchMedia("(max-width: 699px)");

  function cancelAnims(state) {
    (state?.anims || []).forEach((a) => { try { a.cancel(); } catch { /* noop */ } });
    if (state) state.anims = [];
  }

  function enter(el, state) {
    if (reduce.matches || typeof el.animate !== "function") return;
    const anims = [];
    try {
      anims.push(el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 160, easing: "linear", pseudoElement: "::backdrop",
      }));
    } catch { /* ::backdrop animation unsupported */ }
    const panel = el.querySelector(".layer__panel");
    if (panel) {
      const y = isPhone.matches ? 4 : 8;
      anims.push(panel.animate(
        [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: "none" }],
        { duration: isPhone.matches ? 160 : 200, easing: "cubic-bezier(.22,1,.36,1)" },
      ));
    }
    state.anims = anims;
  }

  function open(el, { opener = document.activeElement, onClose, focus } = {}) {
    if (!el) return false;
    if (!supportsModal) return false;
    if (active && active.el === el) return true;
    if (active) close({ restore: false });
    const state = { el, opener, onClose, anims: [], scrollY: window.scrollY };
    active = state;
    document.documentElement.classList.add("has-layer");
    el.showModal();
    const target = focus || el.querySelector("[data-close]");
    target?.focus({ preventScroll: true });
    enter(el, state);
    window.dispatchEvent(new CustomEvent("rd:layer", { detail: { open: true, id: el.id } }));
    return true;
  }

  function close({ restore = true } = {}) {
    if (!active) return;
    const state = active;
    active = null;
    cancelAnims(state);
    if (state.el.open) state.el.close();
    document.documentElement.classList.remove("has-layer");
    if (window.scrollY !== state.scrollY) window.scrollTo(0, state.scrollY);
    try { state.onClose?.(); } catch { /* keep closing */ }
    if (restore) {
      const opener = state.opener && document.contains(state.opener) && !state.opener.closest("[hidden]")
        ? state.opener
        : document.querySelector("#main h2, #main h1");
      opener?.focus?.({ preventScroll: true });
    }
    window.dispatchEvent(new CustomEvent("rd:layer", { detail: { open: false, id: state.el.id } }));
  }

  function bind(el) {
    if (!el || el.dataset.bound) return;
    el.dataset.bound = "1";
    // Escape: native cancel → route through close() so focus and lock are restored.
    el.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    el.addEventListener("close", () => { if (active?.el === el) close(); });
    // True backdrop clicks land on the <dialog> element itself (outside the panel).
    el.addEventListener("click", (e) => {
      if (e.target === el) close();
    });
    el.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", (e) => { e.preventDefault(); close(); });
    });
  }

  window.RDDialogs = {
    supported: supportsModal,
    open,
    close,
    bind,
    get active() { return active ? active.el : null; },
    isOpen: () => Boolean(active),
  };
})();
