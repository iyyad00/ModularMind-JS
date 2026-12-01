# Léa AI — ModularMind JS 🧠

**Léa AI** est une interface d'assistant IA légère et modulaire, exécutée à **100 % dans le navigateur** (HTML, CSS, JavaScript vanilla), sans serveur ni API externe payante. Elle combine analyse d'intention, mémoire locale persistante (`localStorage`), modules exécutables et panneau de télémétrie en direct.

🔗 **Démo en ligne (GitHub Pages) :** [iyyad00.github.io/ModularMind-JS](https://iyyad00.github.io/ModularMind-JS/)

---

## ✨ Points forts

* **100 % local et gratuit :** Aucun backend ni clé API requise.
* **Mémoire persistante (`localStorage`) :** Mémorisation des informations utilisateur, des faits et de l'apprentissage des intentions.
* **Respect de la vie privée :** Toutes les données et analyses restent sur l'appareil de l'utilisateur.
* **Transparence en direct :** Panneau **Logs / Cerveau** affichant les scores, l'état de l'orchestrateur et l'historique des actions.

---

## 🧩 Architecture du projet

* `index.html` — Structure de l'interface, zone de chat, panneau **Logs / Cerveau** et raccourcis rapides.
* `style.css` — Thème sombre moderne, cartes de modules, boutons d'action et mise en page responsive.
* `analyseur.js` (`OrchestrateurIA`) — Analyse des demandes, calcul des scores, apprentissage et gestion de la mémoire.
* `modules.js` (`ModulesLea`) — Modules exécutables côté client :
  * **Développement :** Génération de composants HTML/CSS/JS avec aperçu en direct.
  * **Design :** Génération de palettes chromatiques harmonieuses.
  * **Vision :** Analyse d'images locales via `<canvas>` (résolution, orientation, luminosité et dominante couleur).
* `commandes.js` (`CommandesLea`) — Commandes directes (heure, date, calculatrice locale), mémoire de faits et détection d'exclusions.
* `main.js` — Liaison DOM, affichage des messages, confirmation d'actions, réinitialisation et télémétrie.

---

## 🚀 Utilisation et tests

1. Ouvre `index.html` dans un navigateur ou accède à la page GitHub Pages.
2. Clique sur **Logs / Cerveau** en haut à droite pour observer l'analyse en temps réel.
3. Teste une commande directe (`je m'appelle ...`, `retiens que ...`, `qu'est-ce que tu sais ?`, `heure`, `calcule 24*9`) ou utilise les boutons rapides (**Calcul**, **Code**, **Design**, **Vision**).
4. Clique sur **Reset mémoire** pour effacer la mémoire locale et repartir à zéro.

---

## 📄 Licence

Ce projet est protégé par une licence privée (`licence`). Toute copie, modification ou redistribution sans l'autorisation de l'auteur est interdite.
