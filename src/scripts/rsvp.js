/* Without a backend the invitation stores replies on the current device. With
   PUBLIC_DATA_SOURCE=supabase replies are sent to Supabase and the guestbook shows
   the wishes approved there. Only wishes the guest opts to share are shown.
   Keep the existing storage keys. */
import { getBrowserDelivery } from "@/lib/data/client";

export function initRsvp({ ucapanPerHalaman, ucapan }) {
  const DELIVERY = getBrowserDelivery(); // { mode: "static" } unless built for Supabase
  const SENDS = DELIVERY.mode === "supabase";
  const PER_PAGE = Math.max(1, Math.floor(ucapanPerHalaman) || 4);
  const KEYS = {
    replies: "rd_preview_replies_v1",
    wishes: "rd_preview_wishes_v1",
  };

  /* Storage that never throws ------------------------------------------- */
  const store = {
    read(key) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return [];
        const v = JSON.parse(raw);
        return Array.isArray(v) ? v : [];
      } catch { return []; }
    },
    write(key, list) {
      try {
        window.localStorage.setItem(key, JSON.stringify(list));
        return true;
      } catch { return false; }
    },
  };

  const Feed = (() => {
    const list = document.getElementById("wishes-list");
    const pager = document.getElementById("wishes-pager");
    let page = 1;

    function render() {
      const items = [...list.children];
      const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
      page = Math.min(pages, Math.max(1, page));
      items.forEach((item, i) => { item.hidden = Math.floor(i / PER_PAGE) !== page - 1; });
      document.getElementById("wishes-state").textContent = items.length ? "" : "Belum ada ucapan.";
      pager.hidden = pages <= 1;
      pager.querySelector('[data-page="prev"]').disabled = page <= 1;
      pager.querySelector('[data-page="next"]').disabled = page >= pages;
      document.getElementById("wishes-page-status").textContent = `${page} dari ${pages}`;
    }

    function entry(wish) {
      const item = document.createElement("li");
      item.className = "wish";
      const name = document.createElement("p");
      name.className = "wish__name";
      name.textContent = wish.name.slice(0, 100);
      const message = document.createElement("p");
      message.className = "wish__msg";
      message.textContent = wish.message.slice(0, 500);
      item.append(name, message);
      return item;
    }

    function add(wish) {
      if (!list || !pager) return;
      list.prepend(entry(wish));
      page = 1;
      render();
    }

    async function loadRemote() {
      const state = document.getElementById("wishes-state");
      state.textContent = "Memuat ucapan…";
      try {
        const wishes = await DELIVERY.listWishes();
        list.replaceChildren(...wishes.filter(w => w.message.trim()).map(entry));
        render();
      } catch {
        state.textContent = "";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "text-link";
        retry.textContent = "Coba lagi";
        retry.addEventListener("click", loadRemote, { once: true });
        state.append("Ucapan belum bisa dimuat. ", retry);
      }
    }

    function init() {
      if (!list || !pager) return;
      if (SENDS) {
        loadRemote();
      } else {
        const saved = store.read(KEYS.wishes).filter(w =>
          typeof w?.name === "string" && typeof w.message === "string" && w.message.trim());
        list.append(...saved.map(entry), ...ucapan.map(entry));
        render();
      }
      pager.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-page]");
        if (!btn || btn.disabled) return;
        page += btn.dataset.page === "next" ? 1 : -1;
        render();
        if (btn.disabled) document.getElementById("wishes-feed")?.focus({ preventScroll: true });
      });
    }
    return { init, add };
  })();

  /* Reply form ---------------------------------------------------------- */
  function initForm() {
    const form = document.getElementById("rsvp-form");
    if (!form) return;
    const name = form.querySelector("#guest_name");
    const status = form.querySelector("#attendance_status");
    const eventsWrap = form.querySelector("#rsvp-event-selection-wrapper");
    const countWrap = form.querySelector("#rsvp-guest-count-wrapper");
    const count = form.querySelector("#guest_count");
    const message = form.querySelector("#message");
    const share = form.querySelector("#share_wish");
    const result = document.getElementById("rsvp-form-message");
    const submit = document.getElementById("rsvp-submit");
    let pending = false;
    let lastAccepted = "";

    const counter = (input, sel, max) => {
      const el = form.querySelector(sel);
      const update = () => { if (el) el.textContent = `${input.value.length}/${max}`; };
      input.addEventListener("input", update);
      update();
    };
    if (name) counter(name, ".rsvpkit-name-count", 100);
    if (message) counter(message, ".rsvpkit-msg-count", 500);

    function setBranch() {
      const attending = status.value === "attending";
      eventsWrap.hidden = !attending;
      countWrap.hidden = !attending;
      eventsWrap.querySelectorAll("input").forEach((i) => { i.disabled = !attending; });
      count.disabled = !attending;
      if (!attending) clearError("events");
    }
    status.addEventListener("change", () => { setBranch(); if (status.value) clearError("attendance_status"); });
    setBranch();

    function errorEl(id) { return document.getElementById(`${id}-error`); }
    function showError(id, text, field) {
      const el = errorEl(id);
      if (el) { el.textContent = text; el.hidden = false; }
      field?.setAttribute("aria-invalid", "true");
    }
    function clearError(id, field) {
      const el = errorEl(id);
      if (el) { el.textContent = ""; el.hidden = true; }
      (field || document.getElementById(id))?.removeAttribute("aria-invalid");
    }
    name.addEventListener("input", () => { if (name.value.trim()) clearError("guest_name", name); });
    eventsWrap.addEventListener("change", () => clearError("events"));

    function validate() {
      const problems = [];
      const n = name.value.replace(/\s+/g, " ").trim();
      if (!n) { showError("guest_name", "Tuliskan nama lengkap Anda.", name); problems.push(name); }
      else clearError("guest_name", name);
      if (!status.value) { showError("attendance_status", "Pilih apakah Anda akan hadir.", status); problems.push(status); }
      else clearError("attendance_status", status);
      let events = [];
      let party = 0;
      if (status.value === "attending") {
        events = [...eventsWrap.querySelectorAll("input:checked")].map((i) => i.value);
        if (!events.length) {
          showError("events", "Pilih setidaknya satu acara.");
          problems.push(eventsWrap.querySelector("input"));
        }
        party = Number(count.value);
        const max = window.ClaireGuest?.maxGuests || count.options.length;
        if (!Number.isInteger(party) || party < 1 || party > max) {
          problems.push(count);
        }
      }
      return { problems, reply: { name: n, status: status.value, events, party, message: message.value.trim() } };
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (pending) return;
      result.className = "form__result";
      result.textContent = "";
      const { problems, reply } = validate();
      if (problems.length) {
        problems[0]?.focus();
        result.className = "form__result is-error";
        result.textContent = "Periksa kembali isian yang ditandai.";
        return;
      }

      // A repeat of the reply that was just accepted is not stored twice.
      const signature = JSON.stringify([reply.name, reply.status, reply.events, reply.party]);
      if (signature === lastAccepted && !reply.message) {
        result.className = "form__result is-success";
        result.textContent = SENDS
          ? "Jawaban yang sama sudah terkirim."
          : "Jawaban yang sama sudah tersimpan di perangkat ini.";
        return;
      }

      pending = true;
      submit.setAttribute("aria-busy", "true");
      submit.disabled = true;
      try {
        if (SENDS) {
          if (await sendRemote(reply)) lastAccepted = signature;
          return;
        }
        // Private reply · stays in this browser.
        const record = { ...reply, savedAt: new Date().toISOString() };
        const replies = store.read(KEYS.replies);
        const savedReply = store.write(KEYS.replies, [record, ...replies].slice(0, 50));
        if (!savedReply) {
          result.className = "form__result is-error";
          result.textContent = "Peramban tidak mengizinkan penyimpanan. Jawaban Anda masih ada di formulir.";
          return;
        }
        let wishNote = "";
        if (share.checked && reply.message) {
          const wish = { name: reply.name, message: reply.message };
          const ok = store.write(KEYS.wishes, [wish, ...store.read(KEYS.wishes)].slice(0, 50));
          if (ok) { Feed.add(wish); wishNote = " Ucapan Anda sudah masuk ke buku tamu."; }
          else wishNote = " Ucapan belum bisa ditambahkan ke buku tamu.";
        }
        const what = reply.status === "attending"
          ? `hadir, ${reply.party} orang`
          : "berhalangan hadir";
        lastAccepted = signature;
        result.className = "form__result is-success";
        result.textContent = `Jawaban Anda (${what}) tersimpan hanya di perangkat ini.${wishNote}`;
        if (message) { message.value = ""; message.dispatchEvent(new Event("input")); }
        share.checked = false;
      } finally {
        pending = false;
        submit.removeAttribute("aria-busy");
        submit.disabled = false;
      }
    });
  }

  /* Supabase: called sent only after the server accepted it. */
  async function sendRemote(reply) {
    const share = document.getElementById("share_wish");
    const message = document.getElementById("message");
    const result = document.getElementById("rsvp-form-message");
    const shared = share.checked && Boolean(reply.message);
    const res = await DELIVERY.sendReply({ ...reply, shareWish: shared });
    if (!res.ok) {
      result.className = "form__result is-error";
      result.textContent = res.reason === "network"
        ? "Jawaban belum terkirim. Periksa koneksi internet lalu coba lagi. Jawaban Anda masih ada di formulir."
        : "Jawaban belum terkirim. Silakan coba lagi sebentar lagi. Jawaban Anda masih ada di formulir.";
      return false;
    }
    const what = reply.status === "attending" ? `hadir, ${reply.party} orang` : "berhalangan hadir";
    const wishNote = shared ? " Ucapan Anda akan tampil di buku tamu setelah dibaca mempelai." : "";
    result.className = "form__result is-success";
    result.textContent = `Terima kasih. Jawaban Anda (${what}) sudah terkirim.${wishNote}`;
    if (message) { message.value = ""; message.dispatchEvent(new Event("input")); }
    share.checked = false;
    return true;
  }

  initForm();
  Feed.init();
}
