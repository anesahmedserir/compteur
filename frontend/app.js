// URL relative : le navigateur appelle le Nginx qui l'a servi, et Nginx transmet /api/ au back-end.
const API = "/api/compteur";

const el = (id) => document.getElementById(id);

function afficher(donnees) {
  el("valeur").textContent = donnees.valeur;
  el("backend").textContent = donnees.instance;
  el("message").textContent = "";
  el("message").className = "message";
}

function signalerErreur(texte) {
  el("message").textContent = texte;
  el("message").className = "message erreur";
}

async function appeler(methode, url = API) {
  try {
    const rep = await fetch(url, { method: methode, cache: "no-store" });
    if (!rep.ok) throw new Error("HTTP " + rep.status);
    afficher(await rep.json());
  } catch (e) {
    signalerErreur("Back-end injoignable (" + e.message + ")");
  }
}

// Nom du conteneur Nginx qui a servi la page (route /qui de nginx)
async function identifierFrontend() {
  try {
    const rep = await fetch("/qui", { cache: "no-store" });
    el("frontend").textContent = rep.ok ? (await rep.text()).trim() : "inconnu";
  } catch {
    el("frontend").textContent = "inconnu";
  }
}

el("plus").addEventListener("click", () => appeler("POST"));
el("raz").addEventListener("click", () => appeler("POST", API + "/raz"));

identifierFrontend();
appeler("GET");
setInterval(() => appeler("GET"), 2000);
