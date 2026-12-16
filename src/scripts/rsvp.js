/* RSVP and guestbook.
   Reply submission, the wishes feed and an optional public wish are separate:
   each can fail without breaking the others. In this private preview there is
   no delivery path, so a reply is saved in this browser only and never
   described as sent. With PUBLIC_DATA_SOURCE=supabase the page is built with a
   delivery config, replies are sent to Supabase and only then called sent. */
import { getBrowserDelivery } from "@/lib/data/client";

(() => {
  const PER_PAGE = 4;
  const KEYS = {
    replies: "rd_preview_replies_v1", // private: name, status, events, party size, message
    wishes: "rd_preview_wishes_v1",   // public in preview: name + message, only with consent
    legacy: "claire_wishes",          // read-only, review only, never migrated
  };
  const DELIVERY = getBrowserDelivery(); // { mode: "static" } unless built for Supabase
  const SENDS = DELIVERY.mode === "supabase";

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

  const cleanWish = (w) => (w && typeof w.name === "string" && typeof w.message === "string" && w.message.trim()
    ? { name: w.name.slice(0, 100), message: w.message.slice(0, 500), local: Boolean(w.local) }
    : null);

  /* Guestbook ----------------------------------------------------------- */
  const Feed = (() => {
    let items = [];
    let page = 1;
    let loaded = false;
    let failedLoad = false;
    const list = () => document.getElementById("wishes-list");
    const state = () => document.getElementById("wishes-state");
    const pager = () => document.getElementById("wishes-pager");

    function pages() { return Math.max(1, Math.ceil(items.length / PER_PAGE)); }

    function render({ focus = false } = {}) {
      const ul = list();
      if (!ul) return;
      ul.textContent = "";
      const slice = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);
      slice.forEach((w) => {
        const li = document.createElement("li");
        li.className = "wish";
        const name = document.createElement("p");
        name.className = "wish__name";
        name.textContent = w.name;
        if (w.local) {
          const tag = document.createElement("span");
          tag.className = "wish__tag";
          tag.textContent = "saved on this device";
          name.append(" ", tag);
        }
        const msg = document.createElement("p");
        msg.className = "wish__msg";
        msg.textContent = w.message;
        li.append(name, msg);
        ul.appendChild(li);
      });
      if (loaded && !failedLoad && !items.length) state().textContent = "No wishes yet.";
      const nav = pager();
      if (nav) {
        nav.hidden = pages() <= 1;
        nav.querySelector('[data-page="prev"]').disabled = page <= 1;
        nav.querySelector('[data-page="next"]').disabled = page >= pages();
        document.getElementById("wishes-page-status").textContent = `Page ${page} of ${pages()}`;
      }
      if (focus) document.getElementById("wishes-feed")?.focus({ preventScroll: true });
    }

    function setItems(next) {
      items = next;
      page = Math.min(page, pages());
      render();
    }

    async function load() {
      const st = state();
      st.textContent = "Loading wishes…";
      if (SENDS) return loadRemote(st);
      const own = store.read(KEYS.wishes).map(cleanWish).filter(Boolean).map((w) => ({ ...w, local: true }));
      const legacy = store.read(KEYS.legacy).map(cleanWish).filter(Boolean)
        .filter((w) => w.message !== "—").map((w) => ({ ...w, local: true }));
      let sample = [];
      let failed = false;
      try {
        const res = await fetch("/assets/js/wishes-data.json", { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error("shape");
        sample = data.map(cleanWish).filter(Boolean).map((w) => ({ ...w, local: false }));
      } catch {
        failed = true;
      }
      loaded = true;
      failedLoad = failed;
      showLoadState(st, failed);
      setItems([...own, ...legacy, ...sample]);
    }

    // Supabase: approved, shared wishes only. Nothing from this browser is mixed in.
    async function loadRemote(st) {
      let wishes = [];
      let failed = false;
      try {
        wishes = (await DELIVERY.listWishes()).map(cleanWish).filter(Boolean)
          .map((w) => ({ ...w, local: false }));
      } catch {
        failed = true;
      }
      loaded = true;
      failedLoad = failed;
      showLoadState(st, failed);
      setItems(wishes);
    }

    function showLoadState(st, failed) {
      if (failed) {
        st.textContent = "";
        const p = document.createTextNode("Wishes couldn’t be loaded. ");
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "text-link";
        retry.textContent = "Try again";
        retry.addEventListener("click", load);
        st.append(p, retry);
      } else {
        st.textContent = "";
      }
    }

    function add(wish) {
      items = [{ ...wish, local: true }, ...items];
      page = 1;
      if (!failedLoad) state().textContent = "";
      render();
    }

    function bind() {
      pager()?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-page]");
        if (!btn || btn.disabled) return;
        page = Math.min(pages(), Math.max(1, page + (btn.dataset.page === "next" ? 1 : -1)));
        render();
        // Keep focus on the control the guest used; fall back to the feed when it disables.
        if (btn.disabled) document.getElementById("wishes-feed")?.focus({ preventScroll: true });
      });
    }
    return { load, add, bind };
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
      if (!n) { showError("guest_name", "Please write your full name.", name); problems.push(name); }
      else clearError("guest_name", name);
      if (!status.value) { showError("attendance_status", "Please choose whether you will attend.", status); problems.push(status); }
      else clearError("attendance_status", status);
      let events = [];
      let party = 0;
      if (status.value === "attending") {
        events = [...eventsWrap.querySelectorAll("input:checked")].map((i) => i.value);
        if (!events.length) {
          showError("events", "Please choose at least one event.");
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
        result.textContent = "Please check the highlighted fields.";
        return;
      }

      // A repeat of the reply that was just accepted is not stored twice.
      const signature = JSON.stringify([reply.name, reply.status, reply.events, reply.party]);
      if (signature === lastAccepted && !reply.message) {
        result.className = "form__result is-success";
        result.textContent = SENDS
          ? "This reply has already been sent. Change an answer to send it again."
          : "This reply is already saved on this device. Change an answer to save it again.";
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
          result.textContent = "This browser didn’t allow saving, so your reply was not kept. Your answers are still in the form.";
          return;
        }
        let wishNote = "";
        if (share.checked && reply.message) {
          const wish = { name: reply.name, message: reply.message };
          const ok = store.write(KEYS.wishes, [wish, ...store.read(KEYS.wishes)].slice(0, 50));
          if (ok) { Feed.add(wish); wishNote = " Your wish now shows in the Wishes list on this device."; }
          else wishNote = " Your wish couldn’t be added to the list, but your reply was saved.";
        }
        const what = reply.status === "attending"
          ? `attending, ${reply.party} ${reply.party === 1 ? "guest" : "guests"}`
          : "not attending";
        lastAccepted = signature;
        result.className = "form__result is-success";
        result.textContent = `Saved on this device only (${what}). This is a preview, so Rendy & Dinar have not received it.${wishNote}`;
        if (message) { message.value = ""; message.dispatchEvent(new Event("input")); }
        share.checked = false;
      } finally {
        pending = false;
        submit.removeAttribute("aria-busy");
        submit.disabled = false;
      }
    });
  }

  /* Supabase delivery: called sent only after the server accepted it. */
  async function sendRemote(reply) {
    const form = document.getElementById("rsvp-form");
    const share = form.querySelector("#share_wish");
    const message = form.querySelector("#message");
    const result = document.getElementById("rsvp-form-message");
    const shared = share.checked && Boolean(reply.message);
    const res = await DELIVERY.sendReply({ ...reply, shareWish: shared });
    if (!res.ok) {
      result.className = "form__result is-error";
      result.textContent = res.reason === "network"
        ? "Your reply couldn’t be sent. Please check your connection and try again. Your answers are still in the form."
        : "Your reply couldn’t be sent. Please try again in a moment. Your answers are still in the form.";
      return false;
    }
    const what = reply.status === "attending"
      ? `attending, ${reply.party} ${reply.party === 1 ? "guest" : "guests"}`
      : "not attending";
    const couple = document.getElementById("couple-title")?.textContent?.replace(/\s+/g, " ").trim() || "the couple";
    const wishNote = shared ? " Your wish will show in the Wishes list once it has been read." : "";
    result.className = "form__result is-success";
    result.textContent = `Thank you. Your reply (${what}) was sent to ${couple}.${wishNote}`;
    if (message) { message.value = ""; message.dispatchEvent(new Event("input")); }
    share.checked = false;
    return true;
  }

  function init() {
    Feed.bind();
    initForm();
    Feed.load();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
