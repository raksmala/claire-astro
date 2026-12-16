export function initGallery(items) {
  const prints = document.getElementById("gallery-masonry");
  if (!items.length) {
    document.getElementById("gallery").hidden = true;
    return;
  }
  const featured = items.filter(item => item.urutan > 0).sort((a, b) => a.urutan - b.urutan);
  const selection = featured.length && window.RDDialogs?.supported ? featured : items;
  selection.forEach((item, i) => {
    const link = document.createElement("a");
    link.href = item.src;
    link.dataset.index = items.indexOf(item);
    link.className = "print";
    const img = new Image();
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = item.alt || "Foto " + (i + 1);
    img.src = item.pratinjau || item.src;
    const frame = document.createElement("span");
    frame.className = "print__frame";
    frame.append(img);
    const number = document.createElement("span");
    number.className = "print__no";
    number.textContent = String(i + 1).padStart(2, "0") + " /";
    link.append(frame, number);
    prints.append(link);
  });

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phone = window.matchMedia("(max-width: 699px)");

  function init() {
    const Dialogs = window.RDDialogs;
    const viewer = document.getElementById("lightbox");
    document.querySelectorAll("[data-album-count]").forEach((el) => { el.textContent = String(items.length); });
    if (!viewer || !items.length || !Dialogs?.supported) return; // plain links keep working

    const stage = document.getElementById("viewer-stage");
    const count = document.getElementById("viewer-count");
    const errorBox = document.getElementById("viewer-error");
    const prev = document.getElementById("lightbox-prev");
    const next = document.getElementById("lightbox-next");
    const retry = document.getElementById("viewer-retry");
    let index = 0;
    let token = 0;
    let fade = null;

    function current() { return stage.querySelector(".viewer__img.is-current"); }

    function clearFade() {
      if (fade) { try { fade.finish(); } catch { /* noop */ } fade = null; }
      stage.querySelectorAll(".viewer__img:not(.is-current)").forEach((n) => n.remove());
    }

    function show(i) {
      index = (i + items.length) % items.length;
      const my = ++token;
      const item = items[index];
      errorBox.hidden = true;
      clearFade();
      const img = new Image();
      img.className = "viewer__img";
      img.alt = item.alt || "Foto " + (index + 1);
      img.decoding = "async";
      img.src = item.src;
      const ready = typeof img.decode === "function" ? img.decode() : new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      ready.then(() => {
        if (my !== token || !viewer.open) return; // a newer request or a dismissal wins
        const old = current();
        img.classList.add("is-current");
        stage.appendChild(img);
        old?.classList.remove("is-current");
        if (old && !reduce.matches && typeof img.animate === "function") {
          fade = img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: phone.matches ? 120 : 160, easing: "linear" });
          fade.finished.then(() => { if (old.isConnected) old.remove(); fade = null; }, () => { if (old.isConnected) old.remove(); });
        } else {
          old?.remove();
        }
        count.textContent = `${index + 1} dari ${items.length}`;
      }, () => {
        if (my !== token || !viewer.open) return;
        current()?.remove();
        errorBox.hidden = false;
        count.textContent = `${index + 1} dari ${items.length} · gagal dimuat`;
      });
    }

    function open(i, opener) {
      stage.querySelectorAll(".viewer__img").forEach((n) => n.remove());
      count.textContent = `${((i % items.length) + items.length) % items.length + 1} dari ${items.length}`;
      Dialogs.open(viewer, {
        opener,
        onClose: () => { token++; clearFade(); stage.querySelectorAll(".viewer__img").forEach((n) => n.remove()); },
      });
      show(i);
    }

    Dialogs.bind(viewer);
    prev.addEventListener("click", () => show(index - 1));
    next.addEventListener("click", () => show(index + 1));
    retry.addEventListener("click", () => show(index));
    viewer.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    });

    document.querySelectorAll(".print[data-index], #btn-album-all").forEach((a) => {
      a.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // let new-tab gestures through
        e.preventDefault();
        const i = Number(a.dataset.index || 0);
        open(Number.isInteger(i) && i >= 0 ? i : 0, a);
      });
    });

    const all = document.getElementById("btn-album-all");
    if (all) all.hidden = false;

    window.ClaireGallery = { open, get index() { return index; }, items };
  }

  init();
}
