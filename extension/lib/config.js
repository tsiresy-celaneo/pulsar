/* Adresse de Pulsar saisie dans le popup : https obligatoire (http seulement en local), jamais de chemin ni d'identifiants. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PulsarConfig = api;
})(typeof self !== "undefined" ? self : this, function () {
  /** Origine normalisée (« https://pulsar.exemple.fr »), ou "" si l'adresse est refusée. */
  function normalizeBaseUrl(raw) {
    let u;
    try { u = new URL(String(raw || "").trim()); } catch { return ""; }
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    if (u.protocol !== "https:" && !(u.protocol === "http:" && local)) return "";
    if (u.username || u.password) return "";
    return u.origin;
  }
  const looksLikeToken = (t) => /^pxt_[A-Za-z0-9_-]{43}$/.test(String(t || "").trim());
  return { normalizeBaseUrl, looksLikeToken };
});
