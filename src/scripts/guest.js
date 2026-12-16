/* Guest link · reads `to` and `max` once and exposes window.ClaireGuest.
   URLSearchParams already decodes (`+` → space, %2B → "+", %25 → "%"), so the
   value is never decoded a second time. Text is inserted as text only. */
export function initGuest(settings) {
  const NAME_MAX = 100;
  const COUNT_CEILING = Math.max(1, Math.min(100, Math.floor(settings.jumlahMaksimal) || 10));
  const DEFAULT_COUNT = Math.min(COUNT_CEILING, Math.max(1, Math.floor(settings.jumlahDefault) || 2));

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
    if (n > COUNT_CEILING) return { max: COUNT_CEILING, valid: false, capped: true };
    return { max: n, valid: true };
  }

  const nameInfo = readName(params.get("to"));
  const countInfo = readCount(params.get("max"));
  const fallback = params.has("to") ? "" : settings.namaContoh;
  const displayName = nameInfo.valid ? nameInfo.name : fallback;

  const guest = {
    guestName: displayName || settings.namaUmum,
    hasPersonalName: nameInfo.valid,
    nameIssue: nameInfo.reason,
    maxGuests: countInfo.max,
    maxFromLink: countInfo.valid,
    maxCapped: Boolean(countInfo.capped),
  };

  function applyName() {
    document.querySelectorAll(".bp-dynamic-guest-name").forEach((el) => {
      if (el.hasAttribute("data-guest-only")) {
        el.textContent = displayName || "";
        const wrap = el.closest(".closing__guest");
        if (wrap) wrap.hidden = !displayName;
        return;
      }
      el.textContent = guest.guestName;
    });

    const input = document.getElementById("guest_name");
    if (!input) return;
    const hint = document.getElementById("guest_name-hint");
    input.value = displayName || "";
    input.readOnly = guest.hasPersonalName;
    if (hint) hint.hidden = !guest.hasPersonalName;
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

  applyName();
  applyCount();
}
