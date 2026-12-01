class OrchestrateurIA {
    constructor() {
        this.cleMemoire = 'lea_ai_memoire_v2';
        this.baseConnaissances = {
            Developpement: ['code', 'coder', 'developpement', 'html', 'css', 'js', 'javascript', 'bouton', 'jeu', 'morpion', 'composant', 'fonction', 'bug', 'site'],
            Design: ['design', 'couleur', 'couleurs', 'palette', 'theme', 'style', 'interface', 'ui', 'ux', 'harmonieux', 'typo'],
            Vision: ['vision', 'image', 'photo', 'analyser', 'luminosite', 'resolution', 'couleur dominante', 'canvas', 'importer']
        };
        this.memoireApprise = this.chargerMemoire();
        this.enAttente = null;
        this.dernierePhrase = '';
        this.dernierRaisonnement = [];
    }

    chargerMemoire() {
        try {
            const brut = localStorage.getItem(this.cleMemoire);
            return brut ? JSON.parse(brut) : { Developpement: [], Design: [], Vision: [] };
        } catch (e) {
            return { Developpement: [], Design: [], Vision: [] };
        }
    }

    sauvegarderMemoire() {
        try {
            localStorage.setItem(this.cleMemoire, JSON.stringify(this.memoireApprise));
        } catch (e) {
            // Ignorer si le stockage est indisponible
        }
    }

    reinitialiserMemoire() {
        this.memoireApprise = { Developpement: [], Design: [], Vision: [] };
        this.enAttente = null;
        this.dernierePhrase = '';
        this.dernierRaisonnement = [];
        this.sauvegarderMemoire();
    }

    normaliser(texte) {
        return String(texte || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    extraireMotsUtiles(texteNormalise) {
        const stopwords = ['le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'et', 'ou', 'pour', 'avec', 'dans', 'sur', 'je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'moi', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'ce', 'cette', 'ces', 'qui', 'que', 'quoi', 'est', 'suis', 'faire', 'fais'];
        const bruts = texteNormalise.split(/[^a-z0-9]+/);
        const utiles = [];
        for (let i = 0; i < bruts.length; i++) {
            const mot = bruts[i].trim();
            if (mot.length >= 2 && stopwords.indexOf(mot) === -1 && utiles.indexOf(mot) === -1) {
                utiles.push(mot);
            }
        }
        return utiles;
    }

    analyser(phrase) {
        this.dernierePhrase = phrase;
        const etapes = [];
        const texteNorm = this.normaliser(phrase);
        const motsUtiles = this.extraireMotsUtiles(texteNorm);

        etapes.push('1. Tokens utiles : ' + (motsUtiles.length ? motsUtiles.join(', ') : 'aucun'));

        const aNegation = texteNorm.indexOf(' pas ') !== -1 || texteNorm.indexOf(' sans ') !== -1 || texteNorm.indexOf("n'") !== -1 || texteNorm.indexOf('ne ') === 0;
        const estQuestion = phrase.indexOf('?') !== -1 || texteNorm.indexOf('comment') !== -1 || texteNorm.indexOf('pourquoi') !== -1;
        etapes.push('2. Contexte : ' + (aNegation ? 'négation détectée' : 'forme affirmative') + ', ' + (estQuestion ? 'question' : 'demande directe'));

        const scores = { Developpement: 0, Design: 0, Vision: 0 };
        const modules = Object.keys(scores);

        for (let m = 0; m < modules.length; m++) {
            const nomModule = modules[m];
            const base = this.baseConnaissances[nomModule] || [];
            const appris = this.memoireApprise[nomModule] || [];

            for (let i = 0; i < base.length; i++) {
                if (texteNorm.indexOf(base[i]) !== -1) {
                    scores[nomModule] += 2.5;
                }
            }
            for (let j = 0; j < appris.length; j++) {
                if (texteNorm.indexOf(appris[j]) !== -1) {
                    scores[nomModule] += 1.5;
                }
            }
        }

        etapes.push('3. Scores : Dev=' + scores.Developpement + ', Design=' + scores.Design + ', Vision=' + scores.Vision);

        const tries = modules.slice().sort(function (a, b) { return scores[b] - scores[a]; });
        const meilleur = tries[0];
        const second = tries[1];

        if (scores[meilleur] === 0) {
            etapes.push('4. Décision : aucun signal fort -> demande de précision');
            this.enAttente = null;
            this.dernierRaisonnement = etapes;
            return {
                statut: 'INCONNU',
                module: null,
                scores: scores,
                raisonnement: etapes,
                message: "Je n'ai pas assez d'éléments pour trancher. Tu veux du **Développement**, du **Design** ou de la **Vision** ?"
            };
        }

        if (scores[second] > 0 && Math.abs(scores[meilleur] - scores[second]) < 1.5) {
            etapes.push('4. Décision : ambiguïté entre ' + meilleur + ' et ' + second);
            this.enAttente = meilleur;
            this.dernierRaisonnement = etapes;
            return {
                statut: 'AMBIGU',
                module: meilleur,
                scores: scores,
                raisonnement: etapes,
                message: "J'hésite entre **" + meilleur + "** et **" + second + "**. Tu penches plutôt pour **" + meilleur + "** ?"
            };
        }

        etapes.push('4. Décision : module retenu -> ' + meilleur);
        this.enAttente = meilleur;
        this.dernierRaisonnement = etapes;

        return {
            statut: 'OK',
            module: meilleur,
            scores: scores,
            raisonnement: etapes,
            message: 'Intention détectée : **' + meilleur + '** (score ' + scores[meilleur] + '). Activer ce module ?'
        };
    }

    apprendre() {
        if (!this.enAttente || !this.dernierePhrase) return;
        const texteNorm = this.normaliser(this.dernierePhrase);
        const mots = this.extraireMotsUtiles(texteNorm);
        const cible = this.memoireApprise[this.enAttente] || [];

        for (let i = 0; i < mots.length; i++) {
            if (mots[i].length >= 4 && cible.indexOf(mots[i]) === -1) {
                cible.push(mots[i]);
            }
        }

        this.memoireApprise[this.enAttente] = cible.slice(-25);
        this.sauvegarderMemoire();
    }
}
