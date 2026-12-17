const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const settle = "cubic-bezier(.35,.04,.2,1)";
const sweep = "cubic-bezier(.63,0,.24,1)";

function animateIn(element, frames, duration, delay = 0, easing = settle) {
  if (motionPreference.matches || !element?.animate) return;
  return element.animate(frames, { duration, delay, easing, fill: "backwards" });
}

function initMarquee(seconds) {
  const marquee = document.querySelector(".marquee");
  const track = marquee.querySelector(".marquee__track");
  const unit = track.querySelector(".marquee__unit");
  const toggle = document.getElementById("pause-motion");
  let paused = false;
  let visible = true;
  let count = 0;

  function update() {
    track.style.animationPlayState = paused || !visible ? "paused" : "running";
    toggle.hidden = motionPreference.matches;
    toggle.dataset.paused = String(paused);
    toggle.setAttribute("aria-label", paused ? "Lanjutkan teks berjalan" : "Jeda teks berjalan");
  }
  function fill() {
    if (motionPreference.matches) return;
    const width = unit.getBoundingClientRect().width;
    if (!width) return;
    const period = Math.max(5, Number(seconds) || 19);
    const viewport = marquee.clientWidth;
    const copies = Math.max(1, Math.ceil(viewport / width));
    // Centre a complete pair of names as the cover clears, even on narrow phones.
    const title = unit.firstElementChild.getBoundingClientRect().width;
    const offset = ((viewport - title) / 2 / width * period + 2.7) % period;
    track.style.animationDelay = (offset - period) + "s";
    track.style.setProperty("--period", period * copies + "s");
    if (copies === count) return;
    count = copies;
    const group = track.firstElementChild;
    group.replaceChildren(unit);
    for (let i = 1; i < copies; i++) group.append(unit.cloneNode(true));
    // Both halves have identical subpixel widths, even while webfonts load.
    track.replaceChildren(group, group.cloneNode(true));
  }
  toggle.addEventListener("click", () => { paused = !paused; update(); });
  motionPreference.addEventListener("change", () => { update(); fill(); });
  if (window.ResizeObserver) {
    const resize = new ResizeObserver(fill);
    resize.observe(marquee);
    resize.observe(unit);
  } else {
    window.addEventListener("resize", fill);
    document.fonts?.ready.then(fill);
  }
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(marquee);
  }
  fill();
  update();
}

// Scrub the opening by distance so the same composition returns on scrolling up.
function initPrologue() {
  if (!window.CSS?.supports("height", "100svh")) return;
  const scene = document.querySelector(".prologue");
  const hero = scene.querySelector(".hero");
  const actions = hero.querySelector(".hero__bottom");
  const vow = scene.querySelector(".vow");
  if (vow.hidden) return;
  const words = vow.querySelector(".vow__text");
  const strip = vow.querySelector(".vow__photos");
  const photos = [...strip.children];
  const fades = [[.47, .72], [.25, .36], [.25, .4]];
  const between = (start, end, value) => Math.max(0, Math.min(1, (value - start) / (end - start)));
  let scheduled = false;
  let past = false;

  function paint() {
    scheduled = false;
    if (motionPreference.matches) return;
    const bounds = vow.getBoundingClientRect();
    if (past && bounds.bottom < 0) return;
    past = bounds.bottom < 0;
    const height = strip.getBoundingClientRect().height;
    if (!height) return;
    const scroll = -bounds.top / height;
    const opacity = photos.map((photo, i) => {
      const box = photo.getBoundingClientRect();
      return between(...fades[i], (height - box.top) / (height + box.height));
    });
    const covered = -bounds.top >= actions.offsetHeight;
    if (actions.inert !== covered) actions.inert = covered;
    hero.style.opacity = 1 - between(0, .5, scroll);
    words.style.opacity = between(.206, 1.03, scroll) * (1 - between(2.12, 2.48, scroll));
    photos.forEach((photo, i) => { photo.style.opacity = opacity[i]; });
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(paint);
  }
  function measure() {
    if (motionPreference.matches) return;
    // On a short screen the invitation must scroll to its last line before pinning.
    hero.style.setProperty("--hero-height", hero.offsetHeight + "px");
    paint();
  }
  function configure() {
    scene.classList.toggle("is-pinned", !motionPreference.matches);
    if (motionPreference.matches) {
      window.removeEventListener("scroll", schedule);
      actions.inert = false;
      for (const el of [hero, words, ...photos]) el.style.removeProperty("opacity");
    } else {
      past = false;
      measure();
      window.addEventListener("scroll", schedule, { passive: true });
    }
  }
  motionPreference.addEventListener("change", configure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(hero);
  window.addEventListener("resize", measure);
  configure();
}

function initScrollMotion() {
  if (motionPreference.matches || !window.IntersectionObserver || !Element.prototype.animate) return;
  const pending = new Set(document.querySelectorAll([
    ".person__photo", ".person__bio", ".spread__amp", ".chapter-title", ".story__note", ".story__place", ".year",
    ".details__when", ".event", ".reply__intro", ".reply__wishes-col", ".gifts__grid",
    ".film__frame", ".print__frame", ".closing__title", ".closing__guest", ".closing__text", ".closing__signature",
  ].join(",")));
  let observer;
  function show(el) {
    observer.unobserve(el);
    pending.delete(el);
    el.classList.remove("awaiting");
    if (motionPreference.matches || el.contains(document.activeElement)) return;
    if (el.matches(".person__photo, .story__place, .film__frame, .print__frame")) {
      animateIn(el, [
        { clipPath: "inset(16% 5%)", opacity: 0 },
        { clipPath: "inset(0% 0%)", opacity: 1 },
      ], 1900);
    } else {
      const title = el.matches(".chapter-title, .closing__title");
      animateIn(el, [
        { transform: title ? "translateY(55%)" : "translateY(2.75rem)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ], title ? 1750 : 1550);
    }
  }
  function observe() {
    observer?.disconnect();
    if (!pending.size) return;
    // A percentage rootMargin is relative to width, even on the bottom edge.
    const inset = Math.round(window.innerHeight * .18);
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && pending.has(entry.target)) show(entry.target);
      }
    }, { rootMargin: `0px 0px -${inset}px 0px` });
    pending.forEach(el => observer.observe(el));
  }
  observe();
  pending.forEach(el => el.classList.add("awaiting"));
  window.addEventListener("resize", observe);
  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) pending.forEach(show);
  });
}

export async function revealHero(cover, period) {
  initMarquee(period);
  initPrologue();
  const lift = 1350;
  const curtain = animateIn(cover, [
    { clipPath: "inset(0 0 0% 0)" }, { clipPath: "inset(0 0 100% 0)" },
  ], lift, 0, sweep);
  animateIn(cover.querySelector(".letter"), [
    { opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-4vh)" },
  ], lift);
  animateIn(document.querySelector(".hero__scene"), [
    { transform: "scale(1.13) translateY(3%)" }, { transform: "none" },
  ], 3300, 450);
  for (const [selector, delay] of [[".hero__meta", 0], [".marquee", 140], [".hero__invitation", 320], [".hero__bottom", 490]]) {
    animateIn(document.querySelector(selector), [
      { opacity: 0, transform: selector === ".marquee" ? "translateY(42%)" : "translateY(2rem)" },
      { opacity: 1, transform: "none" },
    ], 1650, lift + delay);
  }
  await curtain?.finished.catch(() => {});
  initScrollMotion();
}
