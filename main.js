const ia = new OrchestrateurIA();

const cleSession = 'lea_ai_session_v1';
const welcomeScreen = document.getElementById('welcome-screen');
const appContainer = document.getElementById('app-container');
const userBadge = document.getElementById('user-badge');
const loginGoogleBtn = document.getElementById('login-google-btn');
const loginGuestBtn = document.getElementById('login-guest-btn');
const emailLoginForm = document.getElementById('email-login-form');
const loginEmailInput = document.getElementById('login-email');
const switchAccountBtn = document.getElementById('switch-account-btn');
const installHintBtn = document.getElementById('install-hint-btn');
const installFeedback = document.getElementById('install-feedback');

const chatWindow = document.getElementById('chat-window');
const inputField = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const resetBtn = document.getElementById('reset-btn');
const toggleLogsBtn = document.getElementById('toggle-logs-btn');
const clearLogsBtn = document.getElementById('clear-logs-btn');
const brainPanel = document.getElementById('brain-panel');
const brainTelemetry = document.getElementById('brain-telemetry');
const brainLogs = document.getElementById('brain-logs');

let appInitialisee = false;

function chargerSession() {
    try {
        const brut = localStorage.getItem(cleSession);
        return brut ? JSON.parse(brut) : null;
    } catch (e) {
        return null;
    }
}

function sauvegarderSession(session) {
    try {
        localStorage.setItem(cleSession, JSON.stringify(session));
    } catch (e) {
        // Ignorer si indisponible
    }
}

function ouvrirApplication(session) {
    sauvegarderSession(session);
    if (userBadge) {
        userBadge.textContent = session.label || 'Invité';
    }
    if (welcomeScreen) welcomeScreen.classList.add('hidden');
    if (appContainer) appContainer.classList.remove('hidden');

    if (!appInitialisee) {
        appInitialisee = true;
        mettreAJourTelemetrie(null, 'Démarrage');
        ajouterLog('Initialisation de Léa AI terminée');
        const salutation = session.mode === 'invité'
            ? 'Bonjour, je suis **Léa**. Que veux-tu créer ou analyser ?'
            : 'Bonjour **' + echapperHTML(session.label) + '**, je suis **Léa**. Que veux-tu créer ou analyser ?';
        afficherMessage(salutation, 'ia');
    }
}

function afficherAccueil() {
    if (appContainer) appContainer.classList.add('hidden');
    if (welcomeScreen) welcomeScreen.classList.remove('hidden');
}

function demarrerAnimationApercu() {
    const canvas = document.getElementById('bg-anim-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let t = 0;

    function dessiner() {
        t += 0.02;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Grille discrète
        ctx.strokeStyle = 'rgba(122, 162, 247, 0.08)';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 32) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 32) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        // Onde modulaire
        ctx.strokeStyle = '#7aa2f7';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x <= canvas.width; x += 6) {
            const y = canvas.height / 2 + Math.sin(x * 0.02 + t) * 38 + Math.cos(x * 0.01 - t * 0.7) * 18;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Nœuds actifs
        for (let i = 0; i < 6; i++) {
            const px = 55 + i * 70;
            const py = canvas.height / 2 + Math.sin(t + i * 0.9) * 42;
            ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#bb9af7';
            ctx.beginPath();
            ctx.arc(px, py, 5, 0, Math.PI * 2);
            ctx.fill();
        }

        requestAnimationFrame(dessiner);
    }

    dessiner();
}

function ajouterLog(texte) {
    if (!brainLogs) return;
    const heure = new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    const ligne = document.createElement('div');
    ligne.className = 'log-line';
    ligne.textContent = '[' + heure + '] ' + texte;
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
    let s = String(str);
    s = remplacerTout(s, '&', '&');
    s = remplacerTout(s, '<', '<');
    s = remplacerTout(s, '>', '>');
    return s;
}

function formaterTexteIA(texte) {
    let propre = echapperHTML(texte);
    propre = remplacerTout(propre, '\r\n', '<br>');
    propre = remplacerTout(propre, '\n', '<br>');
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
    const div = document.createElement('div');
    div.className = 'message ' + (type === 'user' ? 'user-msg' : 'ia-msg');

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

function traiterDemande() {
    const texte = inputField.value.trim();
    if (!texte) return;

    afficherMessage(texte, 'user');
    inputField.value = '';
    ajouterLog('Entrée utilisateur : ' + texte);

    if (typeof CommandesLea !== 'undefined') {
        const commande = CommandesLea.traiter(texte);
        if (commande.gere) {
            ajouterLog('Traité par CommandesLea');
            mettreAJourTelemetrie(null, 'CommandesLea');
            afficherMessage(commande.message, 'ia');
            return;
        }
    }

    const resultat = ia.analyser(texte);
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

if (loginGoogleBtn) {
    loginGoogleBtn.addEventListener('click', function () {
        ouvrirApplication({ mode: 'google', label: 'Compte Google (local)' });
    });
}

if (loginGuestBtn) {
    loginGuestBtn.addEventListener('click', function () {
        ouvrirApplication({ mode: 'invité', label: 'Invité' });
    });
}

if (emailLoginForm && loginEmailInput) {
    emailLoginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const email = loginEmailInput.value.trim();
        if (!email) return;
        const prefix = email.split('@')[0] || email;
        ouvrirApplication({ mode: 'email', label: prefix });
    });
}

if (switchAccountBtn) {
    switchAccountBtn.addEventListener('click', afficherAccueil);
}

if (installHintBtn && installFeedback) {
    installHintBtn.addEventListener('click', function () {
        installFeedback.textContent = 'Dans Chrome : menu (⋮) -> « Enregistrer et partager » -> « Installer la page en tant qu\'application ».';
        installFeedback.classList.remove('hidden');
    });
}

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
        chatWindow.innerHTML = '';
        if (brainLogs) brainLogs.innerHTML = '';
        mettreAJourTelemetrie(null, 'Reset');
        afficherMessage('Mémoire réinitialisée. Système **Léa** prêt.', 'ia');
    });
}

document.querySelectorAll('.quick-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
        const exemple = btn.getAttribute('data-prompt');
        if (exemple) {
            inputField.value = exemple;
            traiterDemande();
        }
    });
});

if (sendBtn) {
    sendBtn.addEventListener('click', traiterDemande);
}

if (inputField) {
    inputField.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            traiterDemande();
        }
    });
}

window.addEventListener('DOMContentLoaded', function () {
    demarrerAnimationApercu();
    const session = chargerSession();
    if (session) {
        ouvrirApplication(session);
    } else {
        afficherAccueil();
    }
});
