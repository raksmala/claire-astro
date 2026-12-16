import "./dialogs.js"; // sets window.RDDialogs
import { invitationData, renderInvitation } from "./data.js";
import { initGuest } from "./guest.js";
import { initOpening } from "./intro.js";
import { initRsvp } from "./rsvp.js";
import { initGallery } from "./gallery.js";

function calendarHref(event, couple) {
  const stamp = date => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const escape = value => value.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Undangan Pernikahan//ID", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.id}-${stamp(event.start)}@undangan`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(event.start)}`,
    `DTEND:${stamp(event.end)}`,
    "SUMMARY:" + escape(event.nama + " · " + couple),
    "LOCATION:" + escape([event.tempat, event.alamat].filter(Boolean).join(", ")),
    "END:VEVENT", "END:VCALENDAR", "",
  ];
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"));
}

function initCountdown(target) {
  const root = document.getElementById("countdown");
  const units = root.querySelectorAll("[data-cd]");
  let timer;

  function tick() {
    const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const remaining = {
      days: Math.floor(seconds / 86400),
      hours: Math.floor(seconds / 3600) % 24,
      mins: Math.floor(seconds / 60) % 60,
      secs: seconds % 60,
    };
    for (const unit of units) {
      const value = String(remaining[unit.dataset.cd]).padStart(2, "0");
      if (unit.textContent !== value) unit.textContent = value;
    }
    if (!seconds) clearInterval(timer);
  }

  function resume() {
    clearInterval(timer);
    if (document.hidden) return;
    tick();
    if (target > Date.now()) timer = setInterval(tick, 1000);
  }
  root.hidden = false;
  document.addEventListener("visibilitychange", resume);
  resume();
}

function renderSchedule(data, couple) {
  const format = options => new Intl.DateTimeFormat("id-ID", { timeZone: data.zonaWaktu, ...options });
  const date = format({ dateStyle: "long" });
  const clock = format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const zone = format({ timeZoneName: "short" }).formatToParts(new Date(data.acara[0].mulai))
    .find(part => part.type === "timeZoneName").value;
  const list = document.getElementById("events");
  const choices = document.getElementById("event-choices");
  const template = document.getElementById("event-template");
  const first = new Date(data.acara[0].mulai);

  document.querySelectorAll("[data-wedding-date]").forEach(el => {
    el.textContent = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(first);
  });
  document.querySelector("[data-date-weekday]").textContent = format({ weekday: "long" }).format(first);
  document.querySelector("[data-date-daymonth]").textContent = format({ day: "numeric", month: "long" }).format(first);
  document.querySelector("[data-date-year]").textContent = format({ year: "numeric" }).format(first);
  initCountdown(first);

  const deadline = document.getElementById("deadline");
  if (data.rsvp.batas) {
    deadline.dateTime = data.rsvp.batas;
    deadline.textContent = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" })
      .format(new Date(data.rsvp.batas));
  } else deadline.parentElement.hidden = true;

  for (const event of data.acara) {
    const start = new Date(event.mulai);
    const end = new Date(event.selesai);
    const { alamat, peta } = data.lokasi[event.lokasi];
    const row = template.content.firstElementChild.cloneNode(true);
    row.dataset.event = event.id;
    row.querySelector(".event__name").textContent = event.nama;
    const day = date.format(first) === date.format(start) ? "" : date.format(start) + " · ";
    const endDay = date.format(end) === date.format(start) ? "" : date.format(end) + " · ";
    row.querySelector(".event__time").textContent = day + clock.format(start) + " – " + endDay + clock.format(end) + " " + zone;
    row.querySelector(".event__venue").textContent = event.tempat;
    row.querySelector(".event__address").textContent = alamat;
    const map = row.querySelector("[data-map]");
    if (/^https?:\/\//i.test(peta)) {
      map.href = peta;
      map.setAttribute("aria-label", "Buka peta " + event.nama);
    } else map.hidden = true;
    const calendar = row.querySelector("[data-calendar]");
    if (end > start) {
      calendar.href = calendarHref({ ...event, start, end, alamat }, couple);
      calendar.download = event.id + ".ics";
      calendar.setAttribute("aria-label", "Tambah " + event.nama + " ke kalender");
    } else calendar.hidden = true;
    list.append(row);

    const label = document.createElement("label");
    label.className = "choice";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "events[]";
    input.value = event.id;
    label.append(input, event.nama);
    choices.append(label);
  }
}

function initGifts({ hadiah, mempelai }, couple) {
  const button = document.getElementById("btn-open-gift");
  const layer = document.getElementById("popup-bank");
  const list = document.getElementById("accounts");
  const select = document.getElementById("gift-bank");
  if (!hadiah?.rekening?.length || !window.RDDialogs?.supported) {
    document.getElementById("weddinggift").hidden = true;
    return;
  }

  for (const account of hadiah.rekening) {
    const holder = account.pemilik === "bersama" ? couple : mempelai[account.pemilik]?.nama || account.pemilik;
    const item = document.createElement("li");
    item.className = "account";
    function line(name, text) {
      const p = document.createElement("p");
      p.className = "account__" + name;
      p.textContent = text;
      item.append(p);
      return p;
    }
    line("holder", holder);
    line("bank", account.bank);
    const digits = typeof account.nomor === "string" ? account.nomor : "";
    const verified = hadiah.terverifikasi === true && /^\d+$/.test(digits);
    const number = line("number", verified ? digits : "•••• •••• " + (digits.slice(-2) || "••"));
    if (verified) {
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "text-link account__copy";
      copy.textContent = "Salin nomor";
      copy.setAttribute("aria-label", "Salin nomor " + account.bank + " milik " + holder);
      item.append(copy);
      const status = line("status", "");
      status.setAttribute("role", "status");
      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(digits);
          status.textContent = "Nomor rekening tersalin.";
        } catch {
          const range = document.createRange();
          range.selectNodeContents(number);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          status.textContent = "Silakan salin nomor yang sudah dipilih.";
        }
      });
    } else number.classList.add("account__number--pending");
    list.append(item);
    select.add(new Option(holder + " · " + account.bank, account.id));
  }

  const form = document.getElementById("gift-confirm-form");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const msg = form.querySelector(".form__result");
    const name = document.getElementById("gift-name");
    const fields = [name, select];
    const missing = fields.filter(input => !input.value.trim());
    fields.forEach(input => input.setAttribute("aria-invalid", String(!input.value.trim())));
    msg.classList.toggle("is-error", missing.length > 0);
    if (missing.length) {
      msg.textContent = "Lengkapi nama dan pilih penerima hadiah.";
      missing[0].focus();
      return;
    }
    const amount = document.getElementById("gift-amount").value.replace(/\D/g, "");
    const note = document.getElementById("gift-note").value.trim();
    const value = amount ? " sebesar Rp" + BigInt(amount).toLocaleString("id-ID") : "";
    msg.textContent = `Hadiah${value} dari ${name.value.trim()} untuk ${select.selectedOptions[0].text}.${note ? " “" + note + "”" : ""}`;
  });
  window.RDDialogs.bind(layer);
  button.addEventListener("click", () => window.RDDialogs.open(layer, {
    opener: button,
    onClose() { layer.querySelectorAll(".account__status").forEach(el => { el.textContent = ""; }); },
  }));
}

function initMedia() {
  const audio = document.getElementById("song");
  const toggle = document.getElementById("audio-toggle");
  const label = toggle.querySelector("[data-sound-label]");
  const video = document.getElementById("film-video");
  const playBtn = document.getElementById("btn-play-video");
  let resumeMusic = false;
  let request = 0;

  function setToggle(state) {
    toggle.dataset.state = state;
    toggle.setAttribute("aria-pressed", String(state === "on"));
    label.textContent = state === "on" ? "Jeda musik"
      : state === "blocked" ? "Musik gagal diputar. Coba lagi" : "Putar musik";
    toggle.title = label.textContent;
  }
  function playMusic() {
    if (!video.paused) video.pause();
    const id = ++request;
    audio.play().catch(() => {
      if (id === request) setToggle("blocked");
    });
  }
  function pauseMusic() {
    request++;
    audio.pause();
  }
  if (audio.getAttribute("src")) {
    toggle.hidden = false;
    setToggle("off");
    // Start within the guest's click, before waiting for the cover animation.
    document.getElementById("btn-lets-open").addEventListener("click", playMusic, { once: true });
    toggle.addEventListener("click", () => {
      resumeMusic = false;
      if (audio.paused) playMusic();
      else pauseMusic();
    });
    audio.addEventListener("playing", () => setToggle("on"));
    audio.addEventListener("pause", () => setToggle("off"));
    audio.addEventListener("error", () => setToggle("blocked"));
    function loseFocus() {
      if (!audio.paused) { resumeMusic = true; pauseMusic(); }
    }
    function regainFocus() {
      if (resumeMusic && video.paused && !document.hidden && document.hasFocus()) {
        resumeMusic = false;
        playMusic();
      }
    }
    document.addEventListener("visibilitychange", () => document.hidden ? loseFocus() : regainFocus());
    window.addEventListener("blur", loseFocus);
    window.addEventListener("focus", regainFocus);
  }

  if (!video.getAttribute("src")) return;
  const stopped = text => { playBtn.hidden = false; playBtn.textContent = text; };
  video.addEventListener("play", () => {
    resumeMusic = false;
    pauseMusic();
    playBtn.hidden = true;
  });
  video.addEventListener("pause", () => { if (!video.ended) stopped("Lanjutkan film"); });
  video.addEventListener("ended", () => stopped("Tonton lagi"));
  video.addEventListener("error", () => stopped("Film gagal diputar. Coba lagi"));
  video.controls = false;
  playBtn.hidden = false;
  playBtn.addEventListener("click", () => {
    video.controls = true;
    video.play().catch(() => stopped("Film gagal diputar. Coba lagi"));
  });
}

async function init() {
  const data = await invitationData;
  const names = renderInvitation(data);
  initGuest(data.tamu);
  renderSchedule(data, names);
  initGifts(data, names);
  initMedia();
  initRsvp(data.rsvp);
  initGallery(data.galeri);
  initOpening(data.pembuka);
}

init().catch(error => {
  console.error(error);
  document.getElementById("section-cover").hidden = true;
  document.getElementById("load-error").hidden = false;
});
