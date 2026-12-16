/* Main · coordinates the opening, rail, schedule, gifts and media.
   Every control works before (and without) any visual effect. Motion lives in
   motion.js and only receives semantic state from here. */
(() => {
  const html = document.documentElement;
  const Dialogs = window.RDDialogs;
  const params = new URLSearchParams(window.location.search);
  if (params.get("notes") === "off") html.classList.add("hide-notes");

  /* ------------------------------------------------------------------------
     Rail · measured height drives anchor offsets; falls into flow when it
     would take more than a quarter of the visible height (zoom, landscape).
     ------------------------------------------------------------------------ */
  const rail = document.getElementById("rail");
  function measureRail() {
    if (!rail) return;
    rail.classList.remove("is-in-flow");
    const h = rail.getBoundingClientRect().height;
    const inFlow = h > window.innerHeight * 0.25;
    rail.classList.toggle("is-in-flow", inFlow);
    html.style.setProperty("--rail-h", `${inFlow ? 0 : Math.round(h)}px`);
  }
  function railBottom() {
    if (!rail || rail.classList.contains("is-in-flow")) return 0;
    return Math.max(0, rail.getBoundingClientRect().bottom);
  }

  /* ------------------------------------------------------------------------
     Schedule · one source (#weddingevent rows) for cover date, date block,
     RSVP choices, countdown and calendar. Unconfirmed rows stay as text.
     ------------------------------------------------------------------------ */
  const Schedule = (() => {
    const TZ = "Asia/Jakarta";
    let timer = null;
    let target = null;

    function rows() {
      return [...document.querySelectorAll("#events .event")].map((el) => {
        const start = el.dataset.start ? new Date(el.dataset.start) : null;
        const end = el.dataset.end ? new Date(el.dataset.end) : null;
        const ok = el.dataset.confirmed === "true" && start && end &&
          !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start;
        return { el, key: el.dataset.event, name: el.dataset.name, location: el.dataset.location || "", start, end, confirmed: ok };
      });
    }

    const fmt = (opts) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...opts });

    function icsStamp(d) {
      return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    }
    function icsEscape(s) {
      return String(s).replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
    }
    function calendarHref(r) {
      const lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rendy and Dinar//Invitation//EN", "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:${r.key}@rendy-dinar.invitation`,
        `DTSTAMP:${icsStamp(new Date())}`,
        `DTSTART:${icsStamp(r.start)}`,
        `DTEND:${icsStamp(r.end)}`,
        `SUMMARY:${icsEscape(`${r.name} · Rendy & Dinar`)}`,
        `LOCATION:${icsEscape(r.location)}`,
        "END:VEVENT", "END:VCALENDAR",
      ];
      return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
    }

    function syncChoices(list) {
      const box = document.getElementById("event-choices");
      if (!box || !list.length) return;
      const checked = new Set([...box.querySelectorAll("input:checked")].map((i) => i.value));
      box.textContent = "";
      list.forEach((r) => {
        const label = document.createElement("label");
        label.className = "choice";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.name = "events[]";
        input.value = r.key;
        input.checked = checked.has(r.key);
        const span = document.createElement("span");
        span.textContent = r.name;
        label.append(input, " ", span);
        box.appendChild(label);
      });
    }

    function tick() {
      const root = document.getElementById("countdown");
      if (!root || !target) return;
      let diff = Math.max(0, target.getTime() - Date.now());
      const days = Math.floor(diff / 86400000); diff -= days * 86400000;
      const hours = Math.floor(diff / 3600000); diff -= hours * 3600000;
      const mins = Math.floor(diff / 60000); diff -= mins * 60000;
      const secs = Math.floor(diff / 1000);
      const map = { days, hours, mins, secs };
      root.querySelectorAll("[data-cd]").forEach((el) => {
        const v = String(map[el.dataset.cd] ?? 0).padStart(2, "0");
        if (el.textContent !== v) el.textContent = v;
      });
      if (target.getTime() <= Date.now()) stop();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (!target || document.hidden) return;
      tick();
      if (target.getTime() > Date.now()) timer = setInterval(tick, 1000);
    }

    function render() {
      const list = rows();
      syncChoices(list);
      list.forEach((r) => {
        const cal = r.el.querySelector("[data-calendar]");
        const time = r.el.querySelector("[data-event-time]");
        if (r.confirmed) {
          const t = fmt({ hour: "numeric", minute: "2-digit", hour12: true });
          if (time) time.textContent = `${fmt({ weekday: "long", day: "numeric", month: "long" }).format(r.start)} · ${t.format(r.start)} – ${t.format(r.end)} WIB`;
          if (cal) {
            cal.href = calendarHref(r);
            cal.setAttribute("download", `${r.key}.ics`);
            cal.hidden = false;
          }
        } else if (cal) {
          cal.hidden = true;
        }
      });

      const first = list.find((r) => r.confirmed);
      const allConfirmed = list.length > 0 && list.every((r) => r.confirmed);
      if (first && allConfirmed) {
        const d = first.start;
        const weekday = fmt({ weekday: "long" }).format(d);
        const dayMonth = fmt({ day: "numeric", month: "long" }).format(d);
        const year = fmt({ year: "numeric" }).format(d);
        const set = (sel, v) => document.querySelectorAll(sel).forEach((el) => { el.textContent = v; });
        set("[data-wedding-date]", `${weekday}, ${dayMonth} ${year}`);
        set("[data-date-weekday]", weekday);
        set("[data-date-daymonth]", dayMonth);
        set("[data-date-year]", `${year} · Jakarta time (WIB, UTC+7)`);
        target = d;
        const cd = document.getElementById("countdown");
        if (cd) cd.hidden = false;
        start();
      } else {
        target = null;
        stop();
        const cd = document.getElementById("countdown");
        if (cd) cd.hidden = true;
      }
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop(); else start();
    });
    return { render, rows, stop };
  })();

  /* ------------------------------------------------------------------------
     Opening · closed letter → open frame. One activation, one committed state.
     ------------------------------------------------------------------------ */
  const Opening = (() => {
    const section = document.getElementById("home");
    const stage = document.getElementById("section-cover");
    const frame = document.getElementById("frame-a");
    const img = document.getElementById("photo-a");
    const letter = document.getElementById("letter");
    const caption = document.getElementById("open-caption");
    let imgReady = false;
    let imgFailed = false;

    if (!section || !stage) return { commit() {}, isOpen: () => true, fit() {} };

    function setMode(cls, on) { section.classList.toggle(cls, on); }

    // Image readiness (decoded, stable dimensions) gates the animated reveal only.
    if (img) {
      const markReady = () => {
        if (typeof img.decode === "function") {
          img.decode().then(() => { imgReady = true; }, () => { imgReady = img.naturalWidth > 0; });
        } else imgReady = true;
      };
      if (img.complete && img.naturalWidth > 0) markReady();
      else if (img.complete && img.currentSrc) { imgFailed = true; }
      img.addEventListener("load", markReady);
      img.addEventListener("error", () => {
        imgFailed = true;
        imgReady = false;
        window.RDMotion?.settleOpening();
        setMode("opening--text", true);
        setMode("opening--linear", false);
      });
    } else {
      setMode("opening--text", true);
    }

    function isOpen() { return section.dataset.state === "open"; }

    function commit({ animate = false, focus = true } = {}) {
      if (isOpen()) return;
      const canAnimate = animate && imgReady && !imgFailed &&
        !section.classList.contains("opening--linear") &&
        !section.classList.contains("opening--text") &&
        window.RDMotion?.canOpen(frame);
      // Read the closed geometry from CSS before the state changes.
      const fromClip = canAnimate ? getComputedStyle(frame).clipPath : null;
      section.dataset.state = "open";
      if (letter) letter.inert = true;
      document.querySelectorAll(".letter-part").forEach((p) => p.setAttribute("aria-hidden", "true"));
      if (focus) caption?.focus({ preventScroll: true });
      if (canAnimate) {
        window.RDMotion.openOpening({ section, frame, parts: [...document.querySelectorAll(".letter-part")], caption, fromClip });
      }
    }

    // Fit check · switch to the linear version before text touches the print.
    function fit() {
      if (section.classList.contains("opening--text")) return;
      window.RDMotion?.settleOpening();
      section.classList.remove("opening--linear");
      const phone = window.matchMedia("(max-width: 699px)").matches;
      let broken = false;
      const top = section.querySelector(".letter__top");
      const title = section.querySelector(".cover-title");
      if (phone) {
        if (top && top.firstElementChild &&
          top.firstElementChild.getBoundingClientRect().top < top.getBoundingClientRect().top - 0.5) broken = true;
        if (title && title.scrollWidth > stage.clientWidth + 1) broken = true;
        // The print must keep 12px clear of the heading above it.
        const f = frame?.getBoundingClientRect();
        if (f && title && title.getBoundingClientRect().bottom + 12 > f.top + f.height * 0.25 + 0.5) broken = true;
      } else if (letter && frame) {
        const l = letter.getBoundingClientRect();
        const f = frame.getBoundingClientRect();
        const cs = getComputedStyle(frame);
        const insetL = parseFloat(cs.getPropertyValue("--i-l")) / 100 || 0;
        const printLeft = f.left + f.width * insetL;
        if (l.right + 12 > printLeft) broken = true;
        if (l.height > f.height) broken = true;
        if (title) {
          title.querySelectorAll("span").forEach((s) => {
            if (s.getBoundingClientRect().right + 12 > printLeft) broken = true;
          });
        }
      }
      section.classList.toggle("opening--linear", broken);
    }

    // Enhanced control: native button behaviour, one activation listener.
    const link = document.getElementById("btn-lets-open");
    if (link) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = link.id;
      btn.className = link.className;
      btn.textContent = link.textContent;
      link.replaceWith(btn);
      btn.addEventListener("click", () => commit({ animate: true }));
    }

    return { commit, isOpen, fit, section };
  })();

  /* Fragment routing ------------------------------------------------------- */
  function routeInitialFragment() {
    const hash = window.location.hash;
    if (hash === "#section-intro") {
      history.replaceState(null, "", window.location.pathname + window.location.search + "#home");
      window.scrollTo(0, 0);
      return;
    }
    if (!hash || hash === "#home" || hash === "#section-cover" || hash === "#top") return;
    let target;
    try { target = document.querySelector(hash); } catch { target = null; }
    if (target && !Opening.section?.contains(target)) Opening.commit({ animate: false, focus: false });
  }

  function focusSection(hash) {
    let target;
    try { target = document.querySelector(hash); } catch { return; }
    if (!target) return;
    const heading = target.matches("h1, h2, h3") ? target : target.querySelector("h2, h1, h3");
    const el = heading || target;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }

  // Any in-page destination settles a running opening first.
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    window.RDMotion?.settleOpening();
    window.RDMotion?.noteJump();
  }, true);
  window.addEventListener("hashchange", () => {
    window.RDMotion?.settleOpening();
    window.RDMotion?.noteJump();
  });

  /* ------------------------------------------------------------------------
     Menu
     ------------------------------------------------------------------------ */
  function initMenu() {
    const btn = document.getElementById("btn-menu");
    const nav = document.getElementById("popup-nav");
    if (!btn || !nav || !Dialogs?.supported) return;
    Dialogs.bind(nav);
    btn.setAttribute("role", "button");
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      Dialogs.open(nav, { opener: btn });
    });
    btn.addEventListener("keydown", (e) => {
      if (e.key === " ") { e.preventDefault(); Dialogs.open(nav, { opener: btn }); }
    });
    nav.querySelectorAll("[data-nav]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const hash = a.getAttribute("href");
        Dialogs.close({ restore: false });
        window.RDMotion?.settleOpening();
        window.RDMotion?.noteJump();
        if (hash !== "#home") Opening.commit({ animate: false, focus: false });
        if (window.location.hash === hash) {
          document.querySelector(hash)?.scrollIntoView();
        } else {
          window.location.hash = hash;
        }
        focusSection(hash);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Gifts · rows, copy controls and recipient choices from one list.
     ------------------------------------------------------------------------ */
  function initGifts() {
    const btn = document.getElementById("btn-open-gift");
    const layer = document.getElementById("popup-bank");
    const list = document.getElementById("accounts");
    const select = document.getElementById("gift-bank");
    let data = { approved: false, accounts: [] };
    try {
      data = JSON.parse(document.getElementById("gift-data")?.textContent || "{}");
    } catch { /* keep empty */ }
    const accounts = Array.isArray(data.accounts) ? data.accounts : [];

    if (list) {
      list.textContent = "";
      accounts.forEach((acc) => {
        const li = document.createElement("li");
        li.className = "account";
        const holder = document.createElement("p");
        holder.className = "account__holder";
        holder.textContent = acc.holder;
        const bank = document.createElement("p");
        bank.className = "account__bank";
        bank.textContent = acc.bank;
        const number = document.createElement("p");
        const status = document.createElement("p");
        status.className = "account__status";
        status.setAttribute("role", "status");
        const hasNumber = data.approved === true && typeof acc.number === "string" && acc.number.trim() !== "";
        number.className = `account__number${hasNumber ? "" : " account__number--pending"}`;
        number.textContent = hasNumber ? acc.number : "Account number to be confirmed";
        li.append(holder, bank, number);
        if (hasNumber) {
          const copy = document.createElement("button");
          copy.type = "button";
          copy.className = "text-link account__copy";
          copy.textContent = "Copy number";
          copy.setAttribute("aria-label", `Copy ${acc.holder}’s ${acc.bank} number`);
          copy.addEventListener("click", async () => {
            const value = acc.number; // text, keeps leading zeroes
            try {
              if (!navigator.clipboard?.writeText) throw new Error("unavailable");
              await navigator.clipboard.writeText(value);
              status.textContent = "Copied.";
            } catch (err) {
              const range = document.createRange();
              range.selectNodeContents(number);
              const sel = window.getSelection();
              sel?.removeAllRanges();
              sel?.addRange(range);
              status.textContent = err?.message === "unavailable"
                ? "Copying isn’t available here. The number is selected so you can copy it."
                : "Couldn’t copy. The number is selected so you can copy it.";
            }
          });
          li.append(copy);
        } else {
          status.textContent = "";
        }
        li.append(status);
        list.appendChild(li);
      });
    }
    if (select) {
      accounts.forEach((acc) => {
        const opt = document.createElement("option");
        opt.value = acc.id;
        opt.textContent = `${acc.holder} · ${acc.bank}`;
        select.appendChild(opt);
      });
    }

    const form = document.getElementById("gift-confirm-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = form.querySelector(".form__result");
      const name = form.querySelector("#gift-name");
      const recipient = form.querySelector("#gift-bank");
      const missing = [name, recipient].filter((f) => !f.value.trim());
      [name, recipient].forEach((f) => f.setAttribute("aria-invalid", String(!f.value.trim())));
      if (missing.length) {
        msg.className = "form__result is-error";
        msg.textContent = "Please add your name and choose a recipient.";
        missing[0].focus();
        return;
      }
      msg.className = "form__result";
      msg.textContent = "Preview only: nothing was sent. Your details are still in the form.";
    });

    if (!btn || !layer || !Dialogs?.supported) return;
    Dialogs.bind(layer);
    btn.setAttribute("role", "button");
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      Dialogs.open(layer, { opener: btn, onClose: () => {
        layer.querySelectorAll(".account__status").forEach((s) => { s.textContent = ""; });
      } });
    });
  }

  /* ------------------------------------------------------------------------
     Media · one controller for music and film (I5). Nothing plays unasked.
     ------------------------------------------------------------------------ */
  function initMedia() {
    const audio = document.getElementById("song");
    const toggle = document.getElementById("audio-toggle");
    const label = toggle?.querySelector("[data-sound-label]");
    const video = document.getElementById("film-video");
    const playBtn = document.getElementById("btn-play-video");
    let musicWanted = false;
    let pausedForFocus = false;
    let musicReq = 0;
    let filmActive = false;

    function setToggle(state) {
      if (!toggle) return;
      toggle.dataset.state = state;
      toggle.setAttribute("aria-pressed", String(state === "on"));
      if (label) {
        label.textContent = state === "on" ? "Pause music"
          : state === "blocked" ? "Music could not start. Try again" : "Play music";
      }
      toggle.title = label?.textContent || "";
    }

    function playMusic() {
      if (!audio) return;
      if (video && !video.paused) video.pause();
      const id = ++musicReq;
      if (audio.preload === "none") audio.preload = "auto";
      const p = audio.play();
      if (p && typeof p.then === "function") {
        p.catch(() => {
          if (id !== musicReq) return;
          musicWanted = false;
          setToggle("blocked");
        });
      }
    }
    function pauseMusic() {
      musicReq++;
      audio?.pause();
    }

    if (audio && toggle && html.dataset.edition === "preview") {
      toggle.hidden = false; // Shown only while a track is available (preview track, licence unconfirmed).
      setToggle("off");
      toggle.addEventListener("click", () => {
        pausedForFocus = false;
        if (!audio.paused) { musicWanted = false; pauseMusic(); }
        else { musicWanted = true; playMusic(); }
      });
      audio.addEventListener("playing", () => setToggle("on"));
      audio.addEventListener("pause", () => setToggle(toggle.dataset.state === "blocked" ? "blocked" : "off"));
      audio.addEventListener("ended", () => setToggle("off"));
      audio.addEventListener("error", () => { musicWanted = false; setToggle("blocked"); });

      const loseFocus = () => {
        if (!audio.paused) { pausedForFocus = true; pauseMusic(); }
      };
      const regainFocus = () => {
        if (pausedForFocus && musicWanted && !filmActive && !document.hidden && document.hasFocus()) {
          pausedForFocus = false;
          playMusic();
        }
      };
      document.addEventListener("visibilitychange", () => (document.hidden ? loseFocus() : regainFocus()));
      window.addEventListener("blur", loseFocus);
      window.addEventListener("focus", regainFocus);
    }

    if (video) {
      video.addEventListener("play", () => {
        filmActive = true;
        if (audio && !audio.paused) { musicWanted = false; pausedForFocus = false; pauseMusic(); }
        if (playBtn) playBtn.hidden = true;
      });
      const filmStopped = (text) => {
        filmActive = false;
        if (playBtn) { playBtn.hidden = false; playBtn.textContent = text; }
      };
      video.addEventListener("pause", () => { if (!video.ended) filmStopped("Resume our film"); });
      video.addEventListener("ended", () => filmStopped("Watch again"));
      video.addEventListener("error", () => filmStopped("The film could not play. Try again"), true);

      if (playBtn) {
        video.controls = false;
        playBtn.hidden = false;
        playBtn.addEventListener("click", () => {
          video.controls = true;
          const p = video.play();
          if (p && typeof p.catch === "function") {
            p.catch(() => filmStopped("The film could not start. Try again"));
          }
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     Init · bind behaviour synchronously, enhance afterwards.
     ------------------------------------------------------------------------ */
  function init() {
    measureRail();
    Schedule.render();
    routeInitialFragment();
    initMenu();
    initGifts();
    initMedia();
    Opening.fit();

    let raf = 0;
    let lastW = window.innerWidth;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        measureRail();
        if (window.innerWidth !== lastW) { lastW = window.innerWidth; Opening.fit(); }
      });
    });
    document.fonts?.ready.then(() => { measureRail(); Opening.fit(); });
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) { measureRail(); Opening.fit(); Schedule.render(); }
    });

    window.RDMotion?.init({ railBottom });
  }

  window.RDMain = { Schedule, Opening, measureRail, railBottom };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
