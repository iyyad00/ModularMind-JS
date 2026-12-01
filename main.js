// Initialisation du cerveau (Analyseur)
const ia = new OrchestrateurIA();

// Récupération des éléments du DOM
const chatWindow = document.getElementById('chat-window');
const inputField = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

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

    if (resultat.statut === 'OK') {
        const htmlConfirmation = `
            ${formaterTexteIA(resultat.msg)}
            <div class="btn-group">
                <button type="button" onclick="confirmerAction(true)">Oui</button>
                <button type="button" onclick="confirmerAction(false)">Non</button>
            </div>
        `;
        afficherMessage(htmlConfirmation, 'ia', true);
    } else {
        afficherMessage(resultat.msg, 'ia');
    }
}

/**
 * Gère la réponse aux boutons de confirmation
 */
window.confirmerAction = function (choix) {
    const moduleCible = ia.enAttente;

    if (choix && moduleCible) {
        ia.apprendre();
        afficherMessage(`Module **${moduleCible}** activé.`, 'ia');
    } else if (choix && !moduleCible) {
        afficherMessage("Aucun module en attente de confirmation.", 'ia');
    } else {
        afficherMessage("D'accord, n'hésite pas à être plus précis.", 'ia');
    }

    ia.enAttente = null;
};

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
    afficherMessage("Système prêt. Que veux-tu fabriquer ?", 'ia');
});
