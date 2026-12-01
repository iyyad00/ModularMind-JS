// Initialisation du cerveau (Analyseur)
const ia = new OrchestrateurIA();

// Récupération des éléments du DOM
const chatWindow = document.getElementById('chat-window');
const inputField = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const resetBtn = document.getElementById('reset-btn');
const toggleLogsBtn = document.getElementById('toggle-logs-btn');
const clearLogsBtn = document.getElementById('clear-logs-btn');
const brainPanel = document.getElementById('brain-panel');
const brainTelemetry = document.getElementById('brain-telemetry');
const brainLogs = document.getElementById('brain-logs');

/**
 * Ajoute une ligne de journal dans le panneau Cerveau
 */
function ajouterLog(texte) {
    if (!brainLogs) return;
    const heure = new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    const ligne = document.createElement('div');
    ligne.className = 'log-line';
    ligne.textContent = `[${heure}] ${texte}`;
    brainLogs.prepend(ligne);
}

/**
 * Met à jour la télémétrie (scores, état, mémoire)
 */
function mettreAJourTelemetrie(resultat, source = 'Orchestrateur') {
    if (!brainTelemetry) return;

    const nbFaits = typeof CommandesLea !== 'undefined'
        ? Object.keys(CommandesLea.chargerFaits().profil || {}).length + (CommandesLea.chargerFaits().notes || []).length
        : 0;

    const scoresTexte = resultat && resultat.scores
        ? Object.entries(resultat.scores).map(([k, v]) => `${k}: ${v}`).join(' | ')
        : 'N/A';

    const moduleTexte = resultat && resultat.module ? resultat.module : 'Aucun';
    const statutTexte = resultat && resultat.statut ? resultat.statut : source;

    brainTelemetry.innerHTML =
        `<strong>Source :</strong> ${echapperHTML(source)} • ` +
        `<strong>Statut :</strong> ${echapperHTML(statutTexte)} • ` +
        `<strong>Module :</strong> ${echapperHTML(moduleTexte)}<br>` +
        `<strong>Scores :</strong> ${echapperHTML(scoresTexte)} • ` +
        `<strong>Faits en mémoire :</strong> ${nbFaits}`;
}

/**
 * Échappe les caractères HTML dangereux pour éviter les injections XSS
 */
function echapperHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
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
    ajouterLog(`Entrée utilisateur : "${texte}"`);

    // 1. Vérifier les commandes locales et la mémoire active
    if (typeof CommandesLea !== 'undefined') {
        const commande = CommandesLea.traiter(texte);
        if (commande.gere) {
            ajouterLog('Traité par CommandesLea (commande directe / mémoire)');
            mettreAJourTelemetrie(null, 'CommandesLea');
            afficherMessage(commande.message, 'ia');
            return;
        }
    }

    // 2. Sinon, passer par l'orchestrateur de modules
    const resultat = ia.analyser(texte);
    const contenuMessage = resultat.message || resultat.msg || "Je n'ai pas compris.";

    ajouterLog(`Analyse -> statut=${resultat.statut || 'INCONNU'}, module=${resultat.module || 'aucun'}`);
    mettreAJourTelemetrie(resultat, 'OrchestrateurIA');

    if (typeof CommandesLea !== 'undefined' && resultat.statut === 'OK') {
        const exclu = CommandesLea.detecterExclusion(texte);
        if (exclu && resultat.module === exclu) {
            ajouterLog(`Exclusion détectée pour le module ${exclu}`);
            afficherMessage(`Noté, je n'activerai pas le module **${exclu}**. Précise ce que tu veux à la place.`, 'ia');
            return;
        }
    }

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
        ajouterLog(`Confirmation OUI -> apprentissage & exécution du module ${moduleCible}`);
        const renduModule = typeof ModulesLea !== 'undefined'
            ? ModulesLea.executer(moduleCible, ia.dernierePhrase)
            : '';
        afficherMessage(`<strong>Module ${echapperHTML(moduleCible)} activé :</strong>${renduModule}`, 'ia', true);
    } else if (choix && !moduleCible) {
        ajouterLog('Confirmation OUI sans module en attente');
        afficherMessage("Aucun module en attente de confirmation.", 'ia');
    } else {
        ajouterLog('Confirmation NON -> action annulée');
        afficherMessage("D'accord, précise un peu plus ta demande.", 'ia');
    }

    ia.enAttente = null;
};

// Afficher / masquer le panneau cerveau
if (toggleLogsBtn && brainPanel) {
    toggleLogsBtn.addEventListener('click', () => {
        brainPanel.classList.toggle('hidden');
        ajouterLog(brainPanel.classList.contains('hidden') ? 'Panneau cerveau masqué' : 'Panneau cerveau affiché');
    });
}

// Effacer les lignes de logs
if (clearLogsBtn && brainLogs) {
    clearLogsBtn.addEventListener('click', () => {
        brainLogs.innerHTML = '';
    });
}

// Réinitialisation de la mémoire locale
if (resetBtn) {
    resetBtn.addEventListener('click', () => {
        ia.reinitialiserMemoire();
        if (typeof CommandesLea !== 'undefined') {
            CommandesLea.reinitialiserFaits();
        }
        chatWindow.innerHTML = '';
        if (brainLogs) brainLogs.innerHTML = '';
        mettreAJourTelemetrie(null, 'Reset');
        afficherMessage("Mémoire réinitialisée. Système **Léa** prêt.", 'ia');
    });
}

// Boutons de test rapide pour la démo
document.querySelectorAll('.quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const exemple = btn.getAttribute('data-prompt');
        if (exemple) {
            inputField.value = exemple;
            traiterDemande();
        }
    });
});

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
    mettreAJourTelemetrie(null, 'Démarrage');
    ajouterLog('Initialisation de Léa AI terminée');
    afficherMessage("Bonjour, je suis **Léa**. Que veux-tu créer ou analyser aujourd'hui ?", 'ia');
});
