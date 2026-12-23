/*
 * Extraction d'un profil depuis une page web (LinkedIn ou autre), sans dépendance.
 * Trois étapes : signaux de la page (DOM ou HTML) -> extractProfile (fonction pure) -> champs du formulaire.
 * Chargé tel quel par le script injecté, et par les tests (CommonJS).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PulsarExtract = api;
})(typeof self !== "undefined" ? self : this, function () {
  const NOTE_MAX = 2000;
  const SITE_SUFFIX = /\s*[|·•]\s*(LinkedIn|Viadeo|Xing|Malt|Welcome to the Jungle)\s*$/i;
  const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
  const PHONE = /(?:\+|00)?\d[\d .()-]{7,16}\d/;

  const clean = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  const decode = (s) =>
    String(s).replace(/&(amp|quot|lt|gt|#39|apos|nbsp);/g, (_, e) => ({ amp: "&", quot: '"', lt: "<", gt: ">", "#39": "'", apos: "'", nbsp: " " })[e]);

  /** « Jean DUPONT », « DUPONT Jean », « Dr Jean-Pierre Martin, PMP » : le nom en capitales est le nom de famille, sinon le dernier mot. */
  function splitName(full) {
    const name = clean(full).replace(/,.*$/, "").replace(/^(dr|pr|m|mr|mme|mrs|ms)\.?\s+/i, "");
    const parts = name.split(" ").filter(Boolean);
    if (parts.length === 0) return { firstName: "", lastName: "" };
    if (parts.length === 1) return { firstName: "", lastName: parts[0] };
    const upper = (w) => w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase();
    const caps = parts.filter(upper);
    if (caps.length && caps.length < parts.length) return { firstName: parts.filter((w) => !upper(w)).join(" "), lastName: caps.join(" ") };
    return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
  }

  const first = (...values) => values.map(clean).find(Boolean) || "";

  function personOf(jsonLd) {
    const flat = (jsonLd || []).flatMap((n) => (n && n["@graph"] ? n["@graph"] : [n]));
    return flat.find((n) => n && [].concat(n["@type"] || []).includes("Person")) || null;
  }

  /** Découpe « Jean Dupont - DSI - Acme | LinkedIn » ; la description LinkedIn apporte société et lieu (« Expérience : Acme · Lieu : Lyon »). */
  function fromTitle(title) {
    const parts = clean(title).replace(SITE_SUFFIX, "").split(/\s+[-–—]\s+/);
    // Un titre de page sans séparateur (« Mentions légales ») n'est pas un nom.
    if (parts.length < 2) return { name: "", jobTitle: "", company: "" };
    return { name: parts[0], jobTitle: parts[1], company: parts[2] || "" };
  }
  function fromDescription(desc) {
    const grab = (labels) => {
      const m = new RegExp("(?:" + labels + ")\\s*:\\s*([^·|]+)", "i").exec(desc || "");
      return m ? clean(m[1]) : "";
    };
    return { company: grab("Exp[ée]rience|Experience"), city: grab("Lieu|Location|Localisation") };
  }

  /** Signaux -> champs. Ne lève jamais : un champ introuvable reste vide. */
  function extractProfile(signals) {
    const s = signals || {};
    const metas = s.metas || {};
    const person = personOf(s.jsonLd);
    const t = fromTitle(first(metas["og:title"], s.title));
    const d = fromDescription(metas["og:description"] || metas.description);
    const selection = String(s.selection || "").trim();

    const fullName = first(person && person.name, s.h1, t.name);
    const split = splitName(fullName);
    const firstName = first(metas["profile:first_name"], person && person.givenName, split.firstName);
    const lastName = first(metas["profile:last_name"], person && person.familyName, split.lastName);

    const address = person && (person.address || person.homeLocation || person.workLocation);
    const worksFor = person && [].concat(person.worksFor || [])[0];
    const mailto = (s.mailto || [])[0] || "";
    const tel = (s.tel || [])[0] || "";
    const email = first(person && person.email, mailto, (EMAIL.exec(selection) || [""])[0]).replace(/^mailto:/i, "").toLowerCase();
    const phone = first(person && person.telephone, tel, (PHONE.exec(selection) || [""])[0]).replace(/^tel:/i, "");

    return {
      firstName,
      lastName,
      jobTitle: first(person && person.jobTitle, t.jobTitle),
      company: first(worksFor && (worksFor.name || worksFor), t.company, d.company),
      city: first(address && (address.addressLocality || address), d.city),
      email,
      phone,
      profileUrl: profileUrlOf(s.canonical || s.url),
      note: selection.slice(0, NOTE_MAX),
      source: clean(metas["og:site_name"]) || hostOf(s.url),
    };
  }

  function hostOf(url) {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
  }
  /** URL sans paramètres de suivi ni ancre ; vide si ce n'est pas du web. */
  function profileUrlOf(url) {
    try {
      const u = new URL(url);
      if (!/^https?:$/.test(u.protocol)) return "";
      u.search = "";
      u.hash = "";
      return u.toString();
    } catch { return ""; }
  }

  /** Signaux depuis un document réel (script injecté dans la page). */
  function signalsFromDocument(doc) {
    const metas = {};
    doc.querySelectorAll("meta[property], meta[name]").forEach((m) => {
      const key = m.getAttribute("property") || m.getAttribute("name");
      if (key && !(key in metas)) metas[key] = m.getAttribute("content") || "";
    });
    const jsonLd = [];
    doc.querySelectorAll('script[type="application/ld+json"]').forEach((n) => {
      try { jsonLd.push(JSON.parse(n.textContent || "")); } catch { /* JSON-LD invalide : ignoré */ }
    });
    const canonical = doc.querySelector('link[rel="canonical"]');
    const h1 = doc.querySelector("h1");
    const attr = (sel, a) => Array.from(doc.querySelectorAll(sel)).map((n) => n.getAttribute(a) || "");
    const view = doc.defaultView;
    return {
      url: String(doc.location && doc.location.href || ""),
      title: doc.title || "",
      metas, jsonLd,
      canonical: canonical ? canonical.getAttribute("href") || "" : "",
      h1: h1 ? h1.textContent || "" : "",
      mailto: attr('a[href^="mailto:"]', "href"),
      tel: attr('a[href^="tel:"]', "href"),
      selection: view && view.getSelection ? String(view.getSelection()) : "",
    };
  }

  const attrsOf = (tag) => {
    const out = {};
    tag.replace(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (_, k, a, b) => { out[k.toLowerCase()] = decode(a != null ? a : b); return ""; });
    return out;
  };

  /** Mêmes signaux depuis une chaîne HTML (tests sur fixtures, sans DOM). */
  function signalsFromHtml(html, url, selection) {
    const metas = {};
    for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
      const a = attrsOf(tag);
      const key = a.property || a.name;
      if (key && !(key in metas)) metas[key] = a.content || "";
    }
    const jsonLd = [];
    for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try { jsonLd.push(JSON.parse(m[1])); } catch { /* ignoré */ }
    }
    const link = (html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i) || [""])[0];
    const text = (re) => decode(clean(((html.match(re) || [])[1] || "").replace(/<[^>]+>/g, "")));
    const hrefs = (scheme) => [...html.matchAll(new RegExp('href=["\']' + scheme + ':([^"\']+)["\']', "gi"))].map((m) => decode(m[1]));
    return {
      url, metas, jsonLd, selection: selection || "",
      title: text(/<title[^>]*>([\s\S]*?)<\/title>/i),
      canonical: attrsOf(link).href || "",
      h1: text(/<h1[^>]*>([\s\S]*?)<\/h1>/i),
      mailto: hrefs("mailto"), tel: hrefs("tel"),
    };
  }

  const extractFromDocument = (doc) => extractProfile(signalsFromDocument(doc));
  const extractFromHtml = (html, url, selection) => extractProfile(signalsFromHtml(html, url, selection));

  return { extractProfile, extractFromDocument, extractFromHtml, signalsFromDocument, signalsFromHtml, splitName, profileUrlOf };
});
