const ia = new OrchestrateurIA();

const chatWindow = document.getElementById('chat-window');
const inputField = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const resetBtn = document.getElementById('reset-btn');
const toggleLogsBtn = document.getElementById('toggle-logs-btn');
const clearLogsBtn = document.getElementById('clear-logs-btn');
const brainPanel = document.getElementById('brain-panel');
const brainTelemetry = document.getElementById('brain-telemetry');
const brainLogs = document.getElementById('brain-logs');

function ajouterLog(texte) {
    if (!brainLogs) return;
    const heure = new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    const ligne = document.createElement('div');
    ligne.className = 'log-line';
    ligne.textContent = '[' + heure + '] ' + String(texte);
    brainLogs.prepend(ligne);
}

function mettreAJourTelemetrie(resultat, source) {
    if (!brainTelemetry) return;
    const modeSource = source || 'Orchestrateur';
    const faits = typeof CommandesLea !== 'undefined' ? CommandesLea.chargerFaits() : { profil: {}, notes: [] };
    const nbFaits = Object.keys(faits.profil || {}).length + (faits.notes || []).length;

    const scoresTexte = resultat && resultat.scores
        ? Object.entries(resultat.scores).map(function (entry) { return entry[0] + ': ' + entry[1]; }).join(' | ')
        : 'N/A';

    const moduleTexte = resultat && resultat.module ? resultat.module : 'Aucun';
    const statutTexte = resultat && resultat.statut ? resultat.statut : modeSource;

    brainTelemetry.innerHTML =
        '<strong>Source :</strong> ' + echapperHTML(modeSource) + ' • ' +
        '<strong>Statut :</strong> ' + echapperHTML(statutTexte) + ' • ' +
        '<strong>Module :</strong> ' + echapperHTML(moduleTexte) + '<br>' +
        '<strong>Scores :</strong> ' + echapperHTML(scoresTexte) + ' • ' +
        '<strong>Faits en mémoire :</strong> ' + nbFaits;
}

function remplacerTout(chaine, cible, remplacement) {
    return String(chaine).split(cible).join(remplacement);
}

function echapperHTML(str) {
    let s = String(str ?? '');
    s = remplacerTout(s, '&', '&');
    s = remplacerTout(s, '<', '<');
    s = remplacerTout(s, '>', '>');
    s = remplacerTout(s, String.fromCharCode(34), '"');
    s = remplacerTout(s, String.fromCharCode(39), ''');
    return s;
}

function formaterTexteIA(texte) {
    let propre = echapperHTML(texte);
    propre = remplacerTout(propre, String.fromCharCode(13, 10), '<br>');
    propre = remplacerTout(propre, String.fromCharCode(10), '<br>');
    const parties = propre.split('**');
    let sortie = '';
    for (let i = 0; i < parties.length; i++) {
        if (i % 2 === 1) {
            sortie += '<strong>' + parties[i] + '</strong>';
        } else {
            sortie += parties[i];
        }
    }
    return sortie;
}

function afficherMessage(texte, type, estHTMLBrut) {
    if (!chatWindow) return;
    const div = document.createElement('div');
    div.className = 'message ' + (type === 'user' ? 'user-msg' : 'ia-msg');

    if (type === 'user') {
        div.textContent = String(texte ?? '');
    } else if (estHTMLBrut) {
        div.innerHTML = String(texte ?? '');
    } else {
        div.innerHTML = formaterTexteIA(texte);
    }

    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function traiterDemande() {
    if (!inputField) return;
    const texte = inputField.value.trim();
    if (!texte) return;

    afficherMessage(texte, 'user');
    inputField.value = '';
    ajouterLog('Entrée utilisateur : ' + texte);

    if (typeof CommandesLea !== 'undefined') {
        const commande = CommandesLea.traiter(texte);
        if (commande && commande.gere) {
            ajouterLog('Traité par CommandesLea');
            mettreAJourTelemetrie(null, 'CommandesLea');
            afficherMessage(commande.message, 'ia');
            return;
        }
    }

    const resultat = ia.analyser(texte) || {};
    const contenuMessage = resultat.message || resultat.msg || 'Je ne comprends pas.';

    if (Array.isArray(resultat.raisonnement)) {
        for (let i = 0; i < resultat.raisonnement.length; i++) {
            ajouterLog(resultat.raisonnement[i]);
        }
    }

    ajouterLog('Analyse -> statut=' + (resultat.statut || 'INCONNU') + ', module=' + (resultat.module || 'aucun'));
    mettreAJourTelemetrie(resultat, 'OrchestrateurIA');

    if (typeof CommandesLea !== 'undefined' && resultat.statut === 'OK') {
        const exclu = CommandesLea.detecterExclusion(texte);
        if (exclu && resultat.module === exclu) {
            ia.enAttente = null;
            ajouterLog('Exclusion détectée pour ' + exclu);
            afficherMessage('Module **' + exclu + '** exclu. Précise ce que tu veux à la place.', 'ia');
            return;
        }
    }

    if (resultat.statut === 'OK') {
        const htmlConfirmation =
            formaterTexteIA(contenuMessage) +
            '<div class="btn-group">' +
            '<button type="button" onclick="confirmerAction(true)">Oui</button>' +
            '<button type="button" onclick="confirmerAction(false)">Non</button>' +
            '</div>';
        afficherMessage(htmlConfirmation, 'ia', true);
    } else {
        afficherMessage(contenuMessage, 'ia');
    }
}

window.confirmerAction = function (choix) {
    const moduleCible = ia.enAttente;

    if (choix && moduleCible) {
        ia.apprendre();
        ajouterLog('Confirmation OUI -> exécution ' + moduleCible);
        const renduModule = typeof ModulesLea !== 'undefined'
            ? ModulesLea.executer(moduleCible, ia.dernierePhrase)
            : '';
        afficherMessage('<strong>Module ' + echapperHTML(moduleCible) + ' activé :</strong>' + renduModule, 'ia', true);
    } else if (choix && !moduleCible) {
        ajouterLog('Confirmation OUI sans module en attente');
        afficherMessage('Aucun module en attente de confirmation.', 'ia');
    } else {
        ajouterLog('Confirmation NON -> action annulée');
        afficherMessage('Action annulée. Précise ta demande.', 'ia');
    }

    ia.enAttente = null;
};

if (toggleLogsBtn && brainPanel) {
    toggleLogsBtn.addEventListener('click', function () {
        brainPanel.classList.toggle('hidden');
        ajouterLog(brainPanel.classList.contains('hidden') ? 'Panneau cerveau masqué' : 'Panneau cerveau affiché');
    });
}

if (clearLogsBtn && brainLogs) {
    clearLogsBtn.addEventListener('click', function () {
        brainLogs.innerHTML = '';
    });
}

if (resetBtn) {
    resetBtn.addEventListener('click', function () {
        ia.reinitialiserMemoire();
        if (typeof CommandesLea !== 'undefined') {
            CommandesLea.reinitialiserFaits();
        }
        if (chatWindow) chatWindow.innerHTML = '';
        if (brainLogs) brainLogs.innerHTML = '';
        mettreAJourTelemetrie(null, 'Reset');
        afficherMessage('Mémoire réinitialisée. Système **Léa** prêt.', 'ia');
    });
}

document.querySelectorAll('.quick-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
        const exemple = btn.getAttribute('data-prompt');
        if (exemple && inputField) {
            inputField.value = exemple;
            traiterDemande();
        }
    });
});

if (sendBtn) {
    sendBtn.addEventListener('click', traiterDemande);
}

if (inputField) {
    inputField.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            traiterDemande();
        }
    });
}

function initialiserInterface() {
    mettreAJourTelemetrie(null, 'Démarrage');
    ajouterLog('Initialisation de Léa AI terminée');
    afficherMessage('Bonjour, je suis **Léa**. Que veux-tu créer ou analyser ?', 'ia');
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initialiserInterface);
} else {
    initialiserInterface();
}
