/* Guest link · reads `to` and `max` once and exposes window.ClaireGuest.
   URLSearchParams already decodes (`+` → space, %2B → "+", %25 → "%"), so the
   value is never decoded a second time. Text is inserted as text only. */
(() => {
  const NAME_MAX = 100;
  const PREVIEW_COUNT_CEILING = 10;
  const DEFAULT_COUNT = 2;

  let params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch {
    params = new URLSearchParams();
  }

  function readName(raw) {
    if (raw == null) return { name: "", valid: false, reason: "missing" };
    const name = raw.replace(/\s+/g, " ").trim();
    if (!name) return { name: "", valid: false, reason: "empty" };
    if (name.length > NAME_MAX) return { name: "", valid: false, reason: "too-long" };
    // U+FFFD appears when the link held a malformed escape; control characters never belong in a name.
    // eslint-disable-next-line no-control-regex
    if (/[�\u0000-\u001F\u007F]/.test(name)) return { name: "", valid: false, reason: "malformed" };
    if (!/[\p{L}\p{N}]/u.test(name)) return { name: "", valid: false, reason: "no-letters" };
    return { name, valid: true, reason: "" };
  }

  function readCount(raw) {
    if (raw == null || !/^\s*\d+\s*$/.test(raw)) return { max: DEFAULT_COUNT, valid: false };
    const n = Number(raw);
    if (!Number.isSafeInteger(n) || n < 1) return { max: DEFAULT_COUNT, valid: false };
    if (n > PREVIEW_COUNT_CEILING) return { max: PREVIEW_COUNT_CEILING, valid: false, capped: true };
    return { max: n, valid: true };
  }

  const nameInfo = readName(params.get("to"));
  const countInfo = readCount(params.get("max"));

  const guest = {
    guestName: nameInfo.valid ? nameInfo.name : "Guest",
    hasPersonalName: nameInfo.valid,
    nameIssue: nameInfo.reason,
    maxGuests: countInfo.max,
    maxFromLink: countInfo.valid,
    maxCapped: Boolean(countInfo.capped),
  };

  function applyName() {
    document.querySelectorAll(".bp-dynamic-guest-name").forEach((el) => {
      if (el.hasAttribute("data-guest-only")) {
        el.textContent = guest.hasPersonalName ? guest.guestName : "";
        const wrap = el.closest(".closing__guest");
        if (wrap) wrap.hidden = !guest.hasPersonalName;
        return;
      }
      el.textContent = guest.hasPersonalName ? guest.guestName : el.dataset.fallback || "Guest";
    });

    const input = document.getElementById("guest_name");
    if (!input) return;
    const hint = document.getElementById("guest_name-hint");
    if (guest.hasPersonalName) {
      input.value = guest.guestName;
      input.readOnly = true;
      if (hint) hint.hidden = false;
    } else {
      // Preview: allow manual entry instead of silently replying as "Guest".
      input.value = "";
      input.readOnly = false;
      if (hint) hint.hidden = true;
    }
    input.dispatchEvent(new Event("input"));
  }

  function applyCount() {
    const select = document.getElementById("guest_count");
    if (!select) return;
    select.textContent = "";
    for (let i = 1; i <= guest.maxGuests; i += 1) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = String(i);
      select.appendChild(opt);
    }
    select.value = "1";
  }

  window.ClaireGuest = guest;

  function init() {
    applyName();
    applyCount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
