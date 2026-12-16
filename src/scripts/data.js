// Isi undangan dibaca dari src/content/undangan.json saat build (dan diperiksa skemanya),
// jadi tidak perlu fetch atau offline.js lagi.
import undangan from "@/content/undangan.json";

// Cegah pemulihan posisi gulir sebelum sampul selesai dibuka.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

export const invitationData = Promise.resolve(undangan);

export function renderInvitation(data) {
  const { pria, wanita } = data.mempelai;
  const names = [pria.panggilan, wanita.panggilan].join(" & ");
  document.title = data.pembuka.judul + " · " + names;
  document.querySelector('meta[name="description"]').content = names + " mengundang Anda ke pernikahan mereka.";

  const field = key => key.split(".").reduce((item, part) => item?.[part], data);
  document.querySelectorAll("[data-text]").forEach(el => {
    el.textContent = field(el.dataset.text) ?? "";
    if (!el.textContent) el.hidden = true;
  });
  document.querySelectorAll("[data-couple]").forEach(el => { el.textContent = names; });
  document.querySelectorAll("[data-instagram]").forEach(link => {
    const username = data.mempelai[link.dataset.instagram].instagram?.replace(/^@/, "");
    if (!username) { link.hidden = true; return; }
    link.textContent = "@" + username;
    link.href = "https://www.instagram.com/" + encodeURIComponent(username) + "/";
  });

  function picture(img, src, portrait, alt = "") {
    const source = img.parentElement.querySelector("source");
    if (source && portrait) source.srcset = portrait;
    img.alt = alt;
    img.src = src;
  }
  const { sampul, sampulPotret, fotoUtama, fotoUtamaPotret, alt } = data.pembuka;
  picture(document.getElementById("photo-a"), sampul, sampulPotret);
  picture(document.querySelector(".hero__scene img"), fotoUtama, fotoUtamaPotret, alt);
  document.querySelectorAll("[data-photo]").forEach(img => {
    const item = field(img.dataset.photo);
    if (!item?.foto) { img.hidden = true; return; }
    picture(img, item.foto, item.fotoPotret, item.alt);
  });
  if (!data.ayat?.arti) {
    document.getElementById("janji").hidden = true;
    document.querySelector(".hero__scroll").href = "#couple";
  }

  const years = document.querySelector(".years");
  data.cerita.bagian.forEach(({ tahun, judul, isi }) => {
    const item = document.createElement("li");
    item.className = "year";
    for (const [tag, name, value] of [["p", "date", tahun], ["h3", "title", judul], ["p", "text", isi]]) {
      const element = document.createElement(tag);
      element.className = "year__" + name;
      element.textContent = value;
      item.append(element);
    }
    years.append(item);
  });
  document.getElementById("lovestory").hidden = !years.childElementCount;
  if (data.musik) document.getElementById("song").src = data.musik;
  const video = document.getElementById("film-video");
  if (data.film?.video) {
    video.poster = data.film.poster || "";
    video.src = data.film.video;
  } else {
    document.getElementById("film").hidden = true;
  }
  return names;
}
