const $ = (id) => document.getElementById(id);
const send = (kind, payload) => chrome.runtime.sendMessage({ target: "pulsar", kind, payload });
const setText = (el, text, tone) => { el.textContent = text; el.className = tone || ""; };

let can = {};
let attachTo = null;

const DUPLICATE = { email: "cet email", telephone: "ce téléphone", profil: "ce profil" };
const FAILURE = {
  invalide: "Jeton invalide : générez-en un dans Pulsar (Mon compte, Extension Chrome).",
  revoque: "Ce jeton a été révoqué : générez-en un nouveau.",
  expire: "Ce jeton a expiré : générez-en un nouveau.",
  compte: "Votre compte Pulsar est inactif.",
};

function failure(res) {
  if (res.status === 403 && res.error === "origine refusée") return "Pulsar n’autorise pas cette extension (EXTENSION_ORIGINS).";
  if (res.status === 429) return "Trop de requêtes : patientez une minute.";
  return FAILURE[res.code] || res.error;
}

async function refreshStatus() {
  const { baseUrl, token } = await chrome.storage.local.get(["baseUrl", "token"]);
  $("config").baseUrl.value = baseUrl || "";
  $("settings").open = !baseUrl || !token;
  $("capture").hidden = true;
  if (!baseUrl || !token) return setText($("status"), "Non connecté.", "warn");
  const res = await send("ping");
  if (!res.ok) return setText($("status"), failure(res), "err");
  can = res.body.can;
  setText($("status"), `Connecté : ${res.body.name} (jeton valable jusqu’au ${new Date(res.body.expiresAt).toLocaleDateString("fr-FR")}).`, "ok");
  $("lead").disabled = !can.lead;
  $("candidat").disabled = !can.candidat;
  $("attach-open").disabled = !can.societe;
  $("capture").hidden = false;
  await capture();
}

/** Lit la page de l'onglet actif (permission activeTab, accordée par le clic sur l'extension). */
async function capture() {
  const form = $("profile");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["lib/extract.js", "content.js"] });
    for (const [k, v] of Object.entries(result || {})) if (form.elements[k]) form.elements[k].value = v;
    if (result && result.company) form.elements.company.value = result.company;
  } catch {
    setText($("result"), "Cette page ne peut pas être lue (page du navigateur ou du store) : saisissez les champs à la main.", "warn");
  }
}

const field = (name) => $("profile").elements[name].value.trim();
const profile = () => ({
  firstName: field("firstName"), lastName: field("lastName"), email: field("email"), phone: field("phone"),
  profileUrl: field("profileUrl"), note: field("note"),
});

function report(res, what) {
  if (!res.ok) return setText($("result"), failure(res), "err");
  if (res.body.created) return setText($("result"), `${what} créé dans Pulsar.`, "ok");
  setText($("result"), `Déjà connu dans Pulsar (${DUPLICATE[res.body.duplicate] || "cette fiche"}) : rien n’a été créé.`, "warn");
}

async function submit(button, kind, payload, what) {
  button.disabled = true;
  setText($("result"), "Envoi…");
  report(await send(kind, payload), what);
  button.disabled = false;
}

$("lead").addEventListener("click", (e) =>
  submit(e.target, "lead", { ...profile(), companyName: field("company"), jobTitle: field("jobTitle"), city: field("city") }, "Lead"));
$("candidat").addEventListener("click", (e) =>
  submit(e.target, "candidat", { ...profile(), title: field("jobTitle"), city: field("city") }, "Candidat"));

$("attach-open").addEventListener("click", () => { $("attach").hidden = false; $("company-q").focus(); });
let timer;
$("company-q").addEventListener("input", (e) => {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const list = $("companies");
    list.replaceChildren();
    if (e.target.value.trim().length < 2) return;
    const res = await send("search", { q: e.target.value.trim() });
    if (!res.ok) return setText($("result"), failure(res), "err");
    for (const c of res.body) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = c.city ? `${c.name} (${c.city})` : c.name;
      b.addEventListener("click", () => submit(b, "contact", { ...profile(), companyId: c.id, jobTitle: field("jobTitle") }, `Contact chez ${c.name}`));
      li.append(b);
      list.append(li);
    }
    if (!res.body.length) setText($("result"), "Aucune société trouvée.", "warn");
  }, 250);
});

$("config").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("config-error");
  const baseUrl = PulsarConfig.normalizeBaseUrl(e.target.baseUrl.value);
  const token = e.target.token.value.trim();
  if (!baseUrl) return setText(err, "Adresse refusée : https obligatoire (http seulement pour localhost).", "err");
  if (token && !PulsarConfig.looksLikeToken(token)) return setText(err, "Ce jeton n’a pas le bon format (pxt_…).", "err");
  // Autorisation d'appeler cette adresse seulement, demandée au clic.
  const granted = await chrome.permissions.request({ origins: [`${baseUrl}/*`] });
  if (!granted) return setText(err, "Autorisation refusée : l’extension ne peut pas joindre cette adresse.", "err");
  await chrome.storage.local.set(token ? { baseUrl, token } : { baseUrl });
  e.target.token.value = "";
  setText(err, "");
  await refreshStatus();
});

$("logout").addEventListener("click", async () => {
  await chrome.storage.local.remove("token");
  await refreshStatus();
});

refreshStatus();
