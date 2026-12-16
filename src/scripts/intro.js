import { revealHero } from "./motion.js";

export function initOpening(settings) {
  const root = document.documentElement;
  const cover = document.getElementById("section-cover");
  const intro = document.getElementById("intro");
  const frame = intro.querySelector(".intro__frame");
  const progress = document.getElementById("intro-progress");
  const letter = document.getElementById("letter");
  const button = document.getElementById("btn-lets-open");
  const main = document.getElementById("main");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = Math.max(2000, Number(settings.durasiMs) || 4600);
  cover.style.setProperty("--reveal-time", duration * 0.3 + "ms");
  const shots = settings.fotoIntro.map(src => {
    const photo = new Image();
    photo.alt = "";
    photo.src = src;
    photo.decode?.().catch(() => {});
    return photo;
  });

  // Only time spent with the page visible counts towards the title sequence.
  let previous;
  let elapsed = 0;
  let percent = -1;
  let current = null;
  function onVisibility() { previous = undefined; }
  document.addEventListener("visibilitychange", onVisibility);
  function tick(now) {
    if (!document.hidden && previous !== undefined) elapsed += now - previous;
    previous = now;
    const position = Math.min(elapsed / duration, 1);
    const progressRatio = Math.min(1, position / 0.66);
    const next = Math.floor(progressRatio * 100);
    if (next !== percent) {
      percent = next;
      progress.textContent = percent + "%";
      intro.style.setProperty("--progress", progressRatio);
    }
    if (position < (reduce.matches ? 1 : 0.7)) {
      // Longer holds at both ends, shorter cuts in the middle.
      const t = progressRatio;
      const fraction = reduce.matches ? 0 : t * t * (3 - 2 * t);
      const shot = shots[Math.min(shots.length - 1, Math.floor(fraction * shots.length))];
      if (shot && shot !== current && shot.complete && shot.naturalWidth) {
        frame.replaceChildren(shot);
        current = shot;
      }
    } else if (cover.dataset.stage === "loading") {
      cover.dataset.stage = "reveal";
    }
    if (position < 1) {
      requestAnimationFrame(tick);
      return;
    }
    document.removeEventListener("visibilitychange", onVisibility);
    intro.remove();
    cover.dataset.stage = "ready";
    letter.inert = false;
    button.disabled = false;
    button.addEventListener("click", open, { once: true });
  }

  async function open() {
    button.disabled = true;
    cover.inert = true;
    main.hidden = false;
    try {
      await revealHero(cover, settings.durasiTeksDetik);
    } finally {
      cover.remove();
      main.inert = false;
      root.classList.remove("locked");
      document.getElementById("couple-title").focus({ preventScroll: true });
      // A personal link may point to an event, but only after explicit entry.
      const target = document.getElementById(location.hash.slice(1));
      if (target && main.contains(target) && target.matches("section, article, footer")) {
        target.scrollIntoView({ behavior: "instant" });
      } else window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  requestAnimationFrame(tick);
}
