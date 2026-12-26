"use strict";

// Keep the English text in the HTML so a new visit always starts in English.
function t(en, zh) {
  return document.documentElement.lang === "zh-CN" ? zh : en;
}

(() => {
  const labels = [...document.querySelectorAll("[data-zh]")].map(el => ({
    el, en: el.textContent, zh: el.dataset.zh
  }));
  const attributes = ["alt", "aria-label", "title", "content"].flatMap(name =>
    [...document.querySelectorAll("[data-zh-" + name + "]")].map(el => ({
      el, name, en: el.getAttribute(name), zh: el.getAttribute("data-zh-" + name)
    }))
  );
  const buttons = document.querySelectorAll(".languages button");

  function translate(language) {
    if (language === t("en", "zh")) return;
    // Keep the same card in view even if earlier text wraps onto more lines.
    const anchor = window.scrollY > 100 && document.elementFromPoint(
      window.innerWidth / 2, Math.min(200, window.innerHeight / 3)
    )?.closest(".card, .intro, .stage, .detailrow, .copy, .film, details, #inspect, section");
    const top = anchor && anchor.getBoundingClientRect().top;
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    for (const {el, en, zh} of labels) el.textContent = t(en, zh);
    for (const {el, name, en, zh} of attributes) el.setAttribute(name, t(en, zh));
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === language)));

    const video = document.querySelector("#movie video");
    const src = t("detection-en.mp4", "detection.mp4");
    const poster = t("poster-en.jpg", "poster.jpg");
    video.poster = poster;
    video.src = src;
    document.querySelector(".poster img").src = poster;
    document.querySelector(".film a[download]").href = src;

    window.dispatchEvent(new Event("ua-language"));
    if (anchor) window.scrollBy({top: anchor.getBoundingClientRect().top - top, behavior: "instant"});
  }

  const selectedLanguage = () => new URL(location.href).searchParams.get("lang") === "zh" ? "zh" : "en";
  buttons.forEach(b => b.addEventListener("click", () => {
    const url = new URL(location.href);
    if (b.dataset.lang === "zh") url.searchParams.set("lang", "zh");
    else url.searchParams.delete("lang");
    translate(b.dataset.lang);
    // Some local file viewers disallow URL changes. Translation still works.
    try { history.replaceState(history.state, "", url); } catch {}
  }));
  window.addEventListener("popstate", () => translate(selectedLanguage()));
  translate(selectedLanguage());
})();

