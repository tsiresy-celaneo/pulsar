// Service worker : seul endroit qui parle à Pulsar. Il lit l'adresse et le jeton enregistrés,
// n'envoie jamais de cookies, et ne renvoie au popup que l'accusé de Pulsar.
importScripts("lib/config.js");

const ROUTES = {
  ping: { method: "GET", path: "/api/extension/ping" },
  search: { method: "GET", path: "/api/extension/societes" },
  lead: { method: "POST", path: "/api/extension/lead" },
  candidat: { method: "POST", path: "/api/extension/candidat" },
  contact: { method: "POST", path: "/api/extension/contact" },
};

async function call(kind, payload) {
  const route = ROUTES[kind];
  if (!route) return { ok: false, error: "Action inconnue." };
  const { baseUrl, token } = await chrome.storage.local.get(["baseUrl", "token"]);
  if (!baseUrl || !token) return { ok: false, status: 0, code: "config", error: "Renseignez l’adresse de Pulsar et un jeton." };
  const url = new URL(route.path, baseUrl);
  if (route.method === "GET" && payload) for (const [k, v] of Object.entries(payload)) url.searchParams.set(k, v);
  try {
    const res = await fetch(url, {
      method: route.method,
      credentials: "omit",
      headers: { authorization: `Bearer ${token}`, ...(route.method === "POST" ? { "content-type": "application/json" } : {}) },
      body: route.method === "POST" ? JSON.stringify(payload) : undefined,
    });
    const body = await res.json().catch(() => ({}));
    return res.ok ? { ok: true, status: res.status, body } : { ok: false, status: res.status, code: body.code, error: body.error || "Erreur Pulsar." };
  } catch {
    return { ok: false, status: 0, code: "network", error: "Pulsar est injoignable (adresse, réseau ou autorisation de l’extension)." };
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Seul le popup de cette extension peut demander un envoi.
  if (sender.id !== chrome.runtime.id || !message || message.target !== "pulsar") return false;
  call(message.kind, message.payload).then(sendResponse);
  return true;
});
