// Initialisation du cerveau (Analyseur)
const ia = new OrchestrateurIA();

// Récupération des éléments du DOM
const chatWindow = document.getElementById('chat-window');
const inputField = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const resetBtn = document.getElementById('reset-btn');

/**
 * Échappe les caractères HTML dangereux pour éviter les injections XSS
 */
function echapperHTML(str) {
    return String(str)
        .replace(/&/g, '&')
        .replace(/</g, '<')
        .replace(/>/g, '>')
        .replace(/"/g, '"')
        .replace(/'/g, ''');
}

/**
 * Formate un texte simple avec **gras** et retours à la ligne
 */
function formaterTexteIA(texte) {
    return echapperHTML(texte)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
}

/**
 * Affiche un message dans l'interface
 */
function afficherMessage(texte, type, estHTMLBrut = false) {
    const div = document.createElement('div');
    div.className = `message ${type === 'user' ? 'user-msg' : 'ia-msg'}`;

    if (type === 'user') {
        div.textContent = texte;
    } else if (estHTMLBrut) {
        div.innerHTML = texte;
    } else {
        div.innerHTML = formaterTexteIA(texte);
    }

    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

/**
 * Gère l'envoi de la demande
 */
function traiterDemande() {
    const texte = inputField.value.trim();
    if (!texte) return;

    afficherMessage(texte, 'user');
    inputField.value = '';

    const resultat = ia.analyser(texte);
    const contenuMessage = resultat.message || resultat.msg || "Je n'ai pas compris.";

    if (resultat.statut === 'OK') {
        const htmlConfirmation = `
            ${formaterTexteIA(contenuMessage)}
            <div class="btn-group">
                <button type="button" onclick="confirmerAction(true)">Oui</button>
                <button type="button" onclick="confirmerAction(false)">Non</button>
            </div>
        `;
        afficherMessage(htmlConfirmation, 'ia', true);
    } else {
        afficherMessage(contenuMessage, 'ia');
    }
}

/**
 * Gère la réponse aux boutons de confirmation et lance le module choisi
 */
window.confirmerAction = function (choix) {
    const moduleCible = ia.enAttente;

    if (choix && moduleCible) {
        ia.apprendre();
        const renduModule = typeof ModulesLea !== 'undefined'
            ? ModulesLea.executer(moduleCible, ia.dernierePhrase)
            : '';
        afficherMessage(`<strong>Module ${echapperHTML(moduleCible)} activé :</strong>${renduModule}`, 'ia', true);
    } else if (choix && !moduleCible) {
        afficherMessage("Aucun module en attente de confirmation.", 'ia');
    } else {
        afficherMessage("D'accord, précise un peu plus ta demande.", 'ia');
    }

    ia.enAttente = null;
};

// Réinitialisation de la mémoire locale
if (resetBtn) {
    resetBtn.addEventListener('click', () => {
        ia.reinitialiserMemoire();
        chatWindow.innerHTML = '';
        afficherMessage("Mémoire réinitialisée. Système **Léa** prêt.", 'ia');
    });
}

// Écouteurs d'événements
sendBtn.addEventListener('click', traiterDemande);
inputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        traiterDemande();
    }
});

// Message d'accueil au chargement
window.addEventListener('DOMContentLoaded', () => {
    afficherMessage("Bonjour, je suis **Léa**. Que veux-tu créer ou analyser aujourd'hui ?", 'ia');
});
