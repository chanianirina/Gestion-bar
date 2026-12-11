
// ============================================
// APPLICATION GESTION BAR
// MAIN.JS - VERSION CORRIGEE
// ============================================

// 1. SAUVEGARDE ET CHARGEMENT
function charger(cle, defaut) {
  try {
    const data = localStorage.getItem(cle);
    return data ? JSON.parse(data) : defaut;
  } catch (erreur) {
    console.error("Erreur de chargement :", cle, erreur);
    return defaut;
  }
}

function sauvegarder() {
  try {
    localStorage.setItem("produits", JSON.stringify(produits));
    localStorage.setItem("ventes", JSON.stringify(ventes));
    localStorage.setItem("depenses", JSON.stringify(depenses));
    localStorage.setItem("bilans", JSON.stringify(bilans));
    localStorage.setItem("historique", JSON.stringify(historique));
  } catch (erreur) {
    alert("Erreur pendant la sauvegarde des données.");
    console.error(erreur);
  }
}

// 2. DONNEES PRINCIPALES
let produits = charger("produits", [
  { id: 1, nom: "Coca-Cola", achat: 1500, vente: 2000, stock: 20 },
  { id: 2, nom: "Fanta", achat: 1500, vente: 2000, stock: 20 },
  { id: 3, nom: "Eau", achat: 500, vente: 1000, stock: 30 }
]);

let ventes = charger("ventes", []);
let depenses = charger("depenses", []);
let bilans = charger("bilans", []);
let historique = charger("historique", []);

if (!Array.isArray(produits)) produits = [];
if (!Array.isArray(ventes)) ventes = [];
if (!Array.isArray(depenses)) depenses = [];
if (!Array.isArray(bilans)) bilans = [];
if (!Array.isArray(historique)) historique = [];

// 3. OUTILS
const monnaie = n =>
  Number(n || 0).toLocaleString("fr-FR") + " Ar";

function securiser(texte) {
  return String(texte ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function dateActuelle() {
  return new Date().toLocaleString("fr-FR");
}

// JOUR COMPTABLE : 4H A 3H59
function jourComptable(date = new Date()) {
  const d = new Date(date);

  if (d.getHours() < 4) {
    d.setDate(d.getDate() - 1);
  }

  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
}

// 4. HISTORIQUE
function enregistrerHistorique(type, description, montant = 0) {
  historique.unshift({
    id: Date.now(),
    type,
    description,
    montant,
    date: dateActuelle()
  });

  sauvegarder();
}

// 5. BILAN AUTOMATIQUE
function verifierBilan() {
  const jour = jourComptable();
  const dernier = localStorage.getItem("dernierBilan");

  if (dernier === jour) return;

  if (dernier) {
    const anciennesVentes =
      ventes.filter(v => v.jour === dernier);

    const anciennesDepenses =
      depenses.filter(d => d.jour === dernier);

    const chiffre = anciennesVentes.reduce(
      (s, v) => s + Number(v.total || 0), 0
    );

    const cout = anciennesVentes.reduce(
      (s, v) => s + Number(v.achatTotal || 0), 0
    );

    const depense = anciennesDepenses.reduce(
      (s, d) => s + Number(d.montant || 0), 0
    );

    if (!bilans.some(b => b.jour === dernier)) {
      bilans.unshift({
        jour: dernier,
        chiffreAffaires: chiffre,
        depenses: depense,
        benefice: chiffre - cout - depense,
        nombreVentes: anciennesVentes.length
      });
    }
  }

  localStorage.setItem("dernierBilan", jour);
  sauvegarder();
}

// 6. CALCULS FINANCIERS
function totalVentes() {
  return ventes.reduce(
    (s, v) => s + Number(v.total || 0), 0
  );
}

function totalDepenses() {
  return depenses.reduce(
    (s, d) => s + Number(d.montant || 0), 0
  );
}

function beneficeTotal() {
  const cout = ventes.reduce(
    (s, v) => s + Number(v.achatTotal || 0), 0
  );

  return totalVentes() - cout - totalDepenses();
}

function ventesDuJour() {
  return ventes.filter(v => v.jour === jourComptable());
}

function depensesDuJour() {
  return depenses.filter(d => d.jour === jourComptable());
}

// 7. AFFICHAGE DES RUBRIQUES
let sectionActive = "accueil";

function afficher(section, contenu) {
  const zone = document.getElementById("contenu-" + section);

  if (!zone) {
    console.error("Zone introuvable :", section);
    return;
  }

  zone.innerHTML = contenu;
}

// 8. NAVIGATION UNIQUE
const pages = {
  accueil: afficherAccueil,
  vente: afficherVentes,
  produits: afficherProduits,
  stock: afficherStock,
  depenses: afficherDepenses,
  finance: afficherFinance,
  historique: afficherHistorique,
  bilans: afficherBilans
};

function changerSection(section) {
  if (!pages[section]) {
    console.error("Page inconnue :", section);
    return;
  }

  sectionActive = section;

  pages[section]();

  document.querySelectorAll(".section").forEach(zone => {
    zone.style.display = "none";
  });

  const zone = document.getElementById("contenu-" + section);

  if (zone) {
    zone.style.display = "block";
  }

  document.querySelectorAll("[data-page]").forEach(bouton => {
    bouton.classList.toggle(
      "active",
      bouton.dataset.page === section
    );
  });
}

// 9. TABLEAU DE BORD
function afficherAccueil() {
  verifierBilan();

  const ventesJour = ventesDuJour();
  const depensesJour = depensesDuJour();

  const chiffreJour = ventesJour.reduce(
    (s, v) => s + Number(v.total || 0), 0
  );

  const depenseJour = depensesJour.reduce(
    (s, d) => s + Number(d.montant || 0), 0
  );

  afficher("accueil", `
    <h2>🏠 Tableau de bord</h2>

    <div class="dashboard">

      <div class="card">
        <h3>📦 Produits</h3>
        <p>${produits.length}</p>
      </div>

      <div class="card">
        <h3>💰 Chiffre d'affaires</h3>
        <p>${monnaie(totalVentes())}</p>
      </div>

      <div class="card">
        <h3>💸 Dépenses</h3>
        <p>${monnaie(totalDepenses())}</p>
      </div>

      <div class="card">
        <h3>📈 Bénéfice</h3>
        <p>${monnaie(beneficeTotal())}</p>
      </div>

    </div>

    <div class="card">
      <h3>📅 Bilan du jour</h3>
      <p>Chiffre d'affaires : ${monnaie(chiffreJour)}</p>
      <p>Dépenses : ${monnaie(depenseJour)}</p>
      <p>Nombre de ventes : ${ventesJour.length}</p>
      <p>Bénéfice : ${monnaie(
        ventesJour.reduce((s, v) =>
          s + Number(v.total || 0) - Number(v.achatTotal || 0), 0
        ) - depenseJour
      )}</p>
    </div>
  `);
}

// 10. GESTION DES PRODUITS
function afficherProduits() {
  const lignes = produits.map(p => `
    <tr>
      <td>${securiser(p.nom)}</td>
      <td>${monnaie(p.achat)}</td>
      <td>${monnaie(p.vente)}</td>
      <td>${p.stock}</td>
      <td>
        <button onclick="modifierProduit(${p.id})">
          Modifier
        </button>
        <button onclick="supprimerProduit(${p.id})">
          Supprimer
        </button>
      </td>
    </tr>
  `).join("");

  afficher("produits", `
    <h2>📦 Gestion des produits</h2>

    <div class="card">
      <h3>Ajouter un produit</h3>

      <input id="nomProduit" placeholder="Nom du produit">
      <input id="prixAchat" type="number" min="0" placeholder="Prix d'achat">
      <input id="prixVente" type="number" min="0" placeholder="Prix de vente">
      <input id="stockProduit" type="number" min="0" placeholder="Stock initial">

      <button onclick="ajouterProduit()">Ajouter produit</button>
    </div>

    <div class="card">
      <h3>Liste des produits</h3>

      <div style="overflow-x:auto">
        <table>
          <thead>
            <tr>
              <th>Produit</th>
              <th>Achat</th>
              <th>Vente</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${lignes || '<tr><td colspan="5">Aucun produit</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `);
}

function ajouterProduit() {
  const nom = document.getElementById("nomProduit").value.trim();
  const achat = Number(document.getElementById("prixAchat").value);
  const vente = Number(document.getElementById("prixVente").value);
  const stock = Number(document.getElementById("stockProduit").value);

  if (
    !nom ||
    document.getElementById("prixAchat").value === "" ||
    document.getElementById("prixVente").value === "" ||
    document.getElementById("stockProduit").value === "" ||
    !Number.isFinite(achat) ||
    !Number.isFinite(vente) ||
    !Number.isInteger(stock) ||
    achat < 0 || vente < 0 || stock < 0
  ) {
    alert("Veuillez remplir correctement tous les champs.");
    return;
  }

  produits.push({
    id: Date.now(),
    nom,
    achat,
    vente,
    stock
  });

  sauvegarder();
  enregistrerHistorique("Produit", "Ajout : " + nom);
  afficherProduits();
}

function modifierProduit(id) {
  const p = produits.find(x => x.id === id);
  if (!p) return;

  const nom = prompt("Nom du produit :", p.nom);
  if (nom === null) return;

  const achat = prompt("Prix d'achat :", p.achat);
  if (achat === null) return;

  const vente = prompt("Prix de vente :", p.vente);
  if (vente === null) return;

  if (
    !nom.trim() ||
    achat.trim() === "" ||
    vente.trim() === "" ||
    !Number.isFinite(Number(achat)) ||
    !Number.isFinite(Number(vente)) ||
    Number(achat) < 0 ||
    Number(vente) < 0
  ) {
    alert("Informations invalides.");
    return;
  }

  p.nom = nom.trim();
  p.achat = Number(achat);
  p.vente = Number(vente);

  sauvegarder();
  enregistrerHistorique("Produit", "Modification : " + p.nom);
  afficherProduits();
}

function supprimerProduit(id) {
  const p = produits.find(x => x.id === id);
  if (!p) return;

  if (!confirm("Supprimer " + p.nom + " ?")) return;

  produits = produits.filter(x => x.id !== id);

  sauvegarder();
  enregistrerHistorique("Produit", "Suppression : " + p.nom);
  afficherProduits();
}

// 11. GESTION DU STOCK
function afficherStock() {
  const lignes = produits.map(p => `
    <tr>
      <td>${securiser(p.nom)}</td>
      <td>${p.stock}</td>
      <td>
        ${p.stock <= 5 ? "⚠️ Stock faible" : "Disponible"}
      </td>
      <td>
        <button onclick="ajouterStock(${p.id})">
          Ajouter stock
        </button>
      </td>
    </tr>
  `).join("");

  afficher("stock", `
    <h2>📊 Gestion du stock</h2>

    <div class="card">
      <div style="overflow-x:auto">
        <table>
          <thead>
            <tr>
              <th>Produit</th>
              <th>Quantité</th>
              <th>État</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${lignes || '<tr><td colspan="4">Aucun produit</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `);
}

function ajouterStock(id) {
  const p = produits.find(x => x.id === id);
  if (!p) return;

  const saisie = prompt("Quantité à ajouter :");
  if (saisie === null) return;

  const quantite = Number(saisie);

  if (!Number.isInteger(quantite) || quantite <= 0) {
    alert("Quantité invalide.");
    return;
  }

  p.stock += quantite;

  sauvegarder();
  enregistrerHistorique(
    "Stock",
    "Ajout de " + quantite + " " + p.nom
  );

  afficherStock();
}

// 12. GESTION DES VENTES
function afficherVentes() {
  const options = produits.map(p => `
    <option value="${p.id}">
      ${securiser(p.nom)} - ${monnaie(p.vente)} (Stock : ${p.stock})
    </option>
  `).join("");

  const dernieresVentes = ventes.slice(0, 10).map(v => `
    <p>
      ${securiser(v.produit)} —
      ${v.quantite} unité(s) —
      ${monnaie(v.total)}
    </p>
  `).join("");

  afficher("vente", `
    <h2>🛒 Gestion des ventes</h2>

    <div class="card">
      <h3>Nouvelle vente</h3>

      <label>Produit</label>

      <select id="produitVente">
        ${options}
      </select>

      <label>Quantité</label>

      <input id="quantiteVente"
        type="number"
        min="1"
        step="1"
        value="1">

      <button
        onclick="enregistrerVente()"
        ${produits.length === 0 ? "disabled" : ""}>
        Valider la vente
      </button>
    </div>

    <div class="card">
      <h3>Dernières ventes</h3>
      ${dernieresVentes || "Aucune vente enregistrée"}
    </div>
  `);
}

function enregistrerVente() {
  const select = document.getElementById("produitVente");
  const champQuantite = document.getElementById("quantiteVente");

  if (!select || !champQuantite) return;

  const id = Number(select.value);
  const quantite = Number(champQuantite.value);

  const p = produits.find(x => x.id === id);

  if (!p || !Number.isInteger(quantite) || quantite <= 0) {
    alert("Vente invalide.");
    return;
  }

  if (p.stock < quantite) {
    alert("Stock insuffisant !");
    return;
  }

  const total = p.vente * quantite;
  const achatTotal = p.achat * quantite;

  p.stock -= quantite;

  ventes.unshift({
    id: Date.now(),
    produit: p.nom,
    produitId: p.id,
    quantite,
    prix: p.vente,
    total,
    achatTotal,
    date: dateActuelle(),
    jour: jourComptable()
  });

  sauvegarder();

  enregistrerHistorique(
    "Vente",
    quantite + " x " + p.nom,
    total
  );

  alert("Vente enregistrée : " + monnaie(total));

  afficherVentes();
}

// 13. GESTION DES DEPENSES
function afficherDepenses() {
  const lignes = depenses.map(d => `
    <p>
      <strong>${securiser(d.description)}</strong> :
      ${monnaie(d.montant)}
      <br>
      <small>${securiser(d.date || "")}</small>
    </p>
    <hr>
  `).join("");

  afficher("depenses", `
    <h2>💸 Gestion des dépenses</h2>

    <div class="card">
      <h3>Nouvelle dépense</h3>

      <input id="nomDepense" placeholder="Description de la dépense">

      <input id="montantDepense"
        type="number"
        min="1"
        placeholder="Montant">

      <button onclick="ajouterDepense()">
        Enregistrer dépense
      </button>
    </div>

    <div class="card">
      <h3>Liste des dépenses</h3>
      ${lignes || "Aucune dépense enregistrée"}
    </div>
  `);
}

function ajouterDepense() {
  const description = document.getElementById("nomDepense").value.trim();
  const champ = document.getElementById("montantDepense");
  const montant = Number(champ.value);

  if (
    !description ||
    champ.value === "" ||
    !Number.isFinite(montant) ||
    montant <= 0
  ) {
    alert("Informations invalides.");
    return;
  }

  depenses.unshift({
    id: Date.now(),
    description,
    montant,
    date: dateActuelle(),
    jour: jourComptable()
  });

  sauvegarder();

  enregistrerHistorique(
    "Dépense",
    description,
    montant
  );

  afficherDepenses();
}

// 14. FINANCES
function afficherFinance() {
  afficher("finance", `
    <h2>💰 Gestion des finances</h2>

    <div class="dashboard">

      <div class="card">
        <h3>Chiffre d'affaires</h3>
        <p>${monnaie(totalVentes())}</p>
      </div>

      <div class="card">
        <h3>Coût des marchandises vendues</h3>
        <p>${monnaie(
          ventes.reduce((s, v) =>
            s + Number(v.achatTotal || 0), 0
          )
        )}</p>
      </div>

      <div class="card">
        <h3>Dépenses</h3>
        <p>${monnaie(totalDepenses())}</p>
      </div>

      <div class="card">
        <h3>Bénéfice net</h3>
        <p>${monnaie(beneficeTotal())}</p>
      </div>

    </div>

    <div class="card">
      <h3>Résumé financier</h3>
      <p>Total des ventes : ${monnaie(totalVentes())}</p>
      <p>Total des dépenses : ${monnaie(totalDepenses())}</p>
      <p>Bénéfice : ${monnaie(beneficeTotal())}</p>
    </div>
  `);
}

// 15. HISTORIQUE
function afficherHistorique() {
  const lignes = historique.map(h => `
    <div>
      <p>
        <strong>${securiser(h.type)}</strong> :
        ${securiser(h.description)}
      </p>
      <p>${monnaie(h.montant)}</p>
      <small>${securiser(h.date)}</small>
      <hr>
    </div>
  `).join("");

  afficher("historique", `
    <h2>📋 Historique des opérations</h2>

    <div class="card">
      ${lignes || "Aucune opération enregistrée"}
    </div>
  `);
}

// 16. BILANS JOURNALIERS
function afficherBilans() {
  verifierBilan();

  const lignes = bilans.map(b => `
    <div class="card">
      <h3>📅 ${securiser(b.jour)}</h3>
      <p>Chiffre d'affaires : ${monnaie(b.chiffreAffaires)}</p>
      <p>Dépenses : ${monnaie(b.depenses)}</p>
      <p>Bénéfice : ${monnaie(b.benefice)}</p>
      <p>Nombre de ventes : ${b.nombreVentes}</p>
    </div>
  `).join("");

  afficher("bilans", `
    <h2>📈 Bilans journaliers</h2>
    ${lignes || '<div class="card">Aucun ancien bilan</div>'}
  `);
}

// 17. DEMARRAGE DE L'APPLICATION
document.addEventListener("DOMContentLoaded", () => {

  verifierBilan();
  sauvegarder();

  document.querySelectorAll("[data-page]").forEach(bouton => {
    bouton.addEventListener("click", () => {
      changerSection(bouton.dataset.page);
    });
  });

  changerSection("accueil");

  console.log("GESTION BAR : application démarrée !");
});

