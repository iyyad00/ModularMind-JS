/**
 * ModularMind / Leia AI - Analyseur d'Intention (v2)
 * Combine normalisation, bigrams, pondération et apprentissage local.
 */
class OrchestrateurIA {
    constructor() {
        const memoire = localStorage.getItem('mm_brain_v2');
        const catalogueDefaut = {
            "Développement": {
                tokens: ["code", "script", "js", "html", "css", "site", "web", "app", "fonction", "api", "bug", "serveur", "algo"],
                bigrams: ["page web", "site web", "code source", "base donnees", "intelligence artificielle"]
            },
            "Design": {
                tokens: ["image", "logo", "photo", "dessin", "graphisme", "icone", "couleur", "maquette", "ui", "ux", "visuel", "style"],
                bigrams: ["charte graphique", "identite visuelle", "interface utilisateur", "palette couleur"]
            },
            "Vision": {
                tokens: ["vision", "classifier", "classification", "objet", "detecter", "detection", "camera", "cnn", "reconnaissance"],
                bigrams: ["vision ordinateur", "reseau neurone", "analyse image", "reconnaissance objet"]
            }
        };

        this.catalogue = memoire ? JSON.parse(memoire) : catalogueDefaut;
        this.verbesAction = ["faire", "creer", "fabriquer", "generer", "concevoir", "analyser", "detecter", "construire"];
        this.stopWords = ["le", "la", "les", "un", "une", "des", "de", "du", "et", "ou", "pour", "avec", "sur", "dans", "mon", "ma", "mes", "je", "tu"];
        this.enAttente = null;
        this.dernierePhrase = "";
    }

    /**
     * Nettoie, retire les accents et normalise légèrement les mots
     */
    normaliser(texte) {
        return texte
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9\s]/g, " ")
            .trim();
    }

    /**
     * Réduit les pluriels simples pour rapprocher les variantes
     */
    racineSimple(mot) {
        if (mot.length > 4 && mot.endsWith("aux")) return mot.slice(0, -3) + "al";
        if (mot.length > 3 && mot.endsWith("s")) return mot.slice(0, -1);
        return mot;
    }

    /**
     * Extrait les mots utiles et les paires de mots consécutifs (bigrams)
     */
    extraireTraits(texteNormalise) {
        const motsBruts = texteNormalise.split(/\s+/).filter(Boolean);
        const tokens = motsBruts
            .filter(m => !this.stopWords.includes(m))
            .map(m => this.racineSimple(m));

        const bigrams = [];
        for (let i = 0; i < tokens.length - 1; i++) {
            bigrams.push(`${tokens[i]} ${tokens[i + 1]}`);
        }

        return { tokens, bigrams };
    }

    /**
     * Calcule l'importance d'un terme selon le nombre de catégories qui le possèdent
     */
    poidsSpecifique(terme, categorieCible) {
        let nbCategories = 0;
        for (const [cat, data] of Object.entries(this.catalogue)) {
            const normTokens = data.tokens.map(t => this.racineSimple(this.normaliser(t)));
            const normBigrams = data.bigrams.map(b => this.normaliser(b));
            if (normTokens.includes(terme) || normBigrams.includes(terme)) {
                nbCategories++;
            }
        }
        return nbCategories <= 1 ? 3.0 : 1.5;
    }

    /**
     * Analyse l'intention et retourne un score détaillé
     */
    analyser(phrase) {
        this.dernierePhrase = phrase;
        const propre = this.normaliser(phrase);
        const { tokens, bigrams } = this.extraireTraits(propre);

        const scores = {};
        const totalCategories = Object.keys(this.catalogue).length;
        const aVerbeAction = tokens.some(t => this.verbesAction.includes(this.racineSimple(t)));

        for (const [cat, data] of Object.entries(this.catalogue)) {
            const catTokens = new Set(data.tokens.map(t => this.racineSimple(this.normaliser(t))));
            const catBigrams = new Set(data.bigrams.map(b => this.normaliser(b)));

            let score = 0;

            for (const token of tokens) {
                if (catTokens.has(token)) {
                    score += this.poidsSpecifique(token, cat);
                }
            }

            for (const bigram of bigrams) {
                if (catBigrams.has(bigram)) {
                    score += 4.5;
                }
            }

            if (score > 0 && aVerbeAction) {
                score += 0.75;
            }

            scores[cat] = Number(score.toFixed(2));
        }

        const tries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        const [meilleurCat, meilleurScore] = tries[0];
        const [, deuxiemeScore] = tries[1] || ["", 0];

        if (meilleurScore === 0 || (totalCategories > 1 && meilleurScore - deuxiemeScore < 0.75)) {
            return {
                statut: "FLOU",
                scores,
                message: "Je n'ai pas assez d'éléments pour trancher. Tu veux du **Développement**, du **Design** ou de la **Vision** ?"
            };
        }

        this.enAttente = meilleurCat;
        return {
            statut: "OK",
            intention: meilleurCat,
            scores,
            message: `Intention détectée : **${meilleurCat}** (score ${meilleurScore}). Activer ce module ?`
        };
    }

    /**
     * Mémorise les nouveaux mots utiles associés à l'intention validée
     */
    apprendre() {
        if (!this.enAttente || !this.dernierePhrase) return;

        const propre = this.normaliser(this.dernierePhrase);
        const { tokens, bigrams } = this.extraireTraits(propre);
        const cible = this.catalogue[this.enAttente];

        const tokensExistants = new Set(cible.tokens.map(t => this.racineSimple(this.normaliser(t))));
        const bigramsExistants = new Set(cible.bigrams.map(b => this.normaliser(b)));

        for (const token of tokens) {
            if (token.length >= 3 && !this.verbesAction.includes(token) && !tokensExistants.has(token)) {
                cible.tokens.push(token);
                tokensExistants.add(token);
            }
        }

        for (const bigram of bigrams) {
            if (!bigramsExistants.has(bigram)) {
                cible.bigrams.push(bigram);
                bigramsExistants.add(bigram);
            }
        }

        localStorage.setItem('mm_brain_v2', JSON.stringify(this.catalogue));
    }

    /**
     * Réinitialise la mémoire locale si besoin
     */
    reinitialiserMemoire() {
        localStorage.removeItem('mm_brain_v2');
    }
}
