/**
 * Léa AI — Mémoire active, conversation de base et commandes locales (100% navigateur)
 */
const CommandesLea = {
    cleMemoire: "lea_ai_faits_v1",

    chargerFaits() {
        try {
            const brut = localStorage.getItem(this.cleMemoire);
            return brut ? JSON.parse(brut) : { profil: {}, notes: [] };
        } catch (e) {
            return { profil: {}, notes: [] };
        }
    },

    sauvegarderFaits(faits) {
        try {
            localStorage.setItem(this.cleMemoire, JSON.stringify(faits));
        } catch (e) {
            // Ignore si le stockage est indisponible
        }
    },

    reinitialiserFaits() {
        localStorage.removeItem(this.cleMemoire);
    },

    evaluerCalcul(expression) {
        const propre = expression.replace(/,/g, ".").trim();
        if (!/^[0-9+\-*/().\s]+$/.test(propre)) return null;
        if (!/[0-9]/.test(propre)) return null;
        try {
            const resultat = Function(`"use strict"; return (${propre});`)();
            return typeof resultat === "number" && Number.isFinite(resultat) ? resultat : null;
        } catch (e) {
            return null;
        }
    },

    detecterExclusion(phrase) {
        const p = phrase.toLowerCase();
        if (/(pas de|sans|evite|évite)\s+(design|palette|couleur|charte)/i.test(p)) return "Design";
        if (/(pas de|sans|evite|évite)\s+(code|dev|developpement|développement|script)/i.test(p)) return "Développement";
        if (/(pas de|sans|evite|évite)\s+(vision|image|photo)/i.test(p)) return "Vision";
        return null;
    },

    traiter(phrase) {
        const texte = phrase.trim();
        const lower = texte.toLowerCase();
        const faits = this.chargerFaits();

        // 0. Salutations et échanges courants
        if (/^(bonjour|bonsoir|salut|coucou|hey|yo|hello|hi)\b/i.test(lower)) {
            const prenom = faits.profil && faits.profil.prenom ? ` **${faits.profil.prenom}**` : "";
            return {
                gere: true,
                message: `Bonjour${prenom} ! Comment puis-je t'aider aujourd'hui ? Tu peux me demander du **code**, du **design**, de la **vision**, un **calcul** ou de retenir une info.`
            };
        }

        if (/^(ca va|ça va|comment ca va|comment ça va|tu vas bien)/i.test(lower)) {
            return {
                gere: true,
                message: "Tout tourne nickel en local ! Et toi, qu'est-ce qu'on crée ou teste aujourd'hui ?"
            };
        }

        if (/^(merci|merci beaucoup|thanks|super|nickel|parfait)/i.test(lower)) {
            return {
                gere: true,
                message: "Avec plaisir ! Dis-moi si tu veux lancer un module ou tester autre chose."
            };
        }

        if (/^(aide|help|que sais-tu faire|tu fais quoi)/i.test(lower)) {
            return {
                gere: true,
                message: "Je peux répondre aux salutations, faire des calculs, mémoriser des notes, donner l'heure/date et activer **Développement**, **Design** ou **Vision**."
            };
        }

        // 1. Mémoriser son prénom / nom
        const matchNom = texte.match(/^(?:je m'appelle|mon nom est)\s+([a-zà-ÿ0-9_-]+)/i);
        if (matchNom) {
            faits.profil.prenom = matchNom[1];
            this.sauvegarderFaits(faits);
            return {
                gere: true,
                message: `C'est noté, **${faits.profil.prenom}**. Je m'en souviendrai.`
            };
        }

        // 2. Mémoriser une information
        const matchRetiens = texte.match(/^(?:retiens(?: que)?|memorise|mémorise|note(?: que)?)\s+(.+)/i);
        if (matchRetiens) {
            const info = matchRetiens[1].trim();
            if (info && !faits.notes.includes(info)) {
                faits.notes.push(info);
                this.sauvegarderFaits(faits);
            }
            return {
                gere: true,
                message: `Mémoire mise à jour : **${info}**.`
            };
        }

        // 3. Rappeler ce que Léa sait
        if (/^(qui suis-je|mon prenom|mon prénom|qu'est-ce que tu sais|ce que tu sais|ma memoire|ma mémoire)/i.test(lower)) {
            const lignes = [];
            if (faits.profil.prenom) {
                lignes.push(`• Prénom : **${faits.profil.prenom}**`);
            }
            if (faits.notes.length > 0) {
                faits.notes.forEach(n => lignes.push(`• ${n}`));
            }
            if (lignes.length === 0) {
                return {
                    gere: true,
                    message: "Je n'ai encore aucune information enregistrée. Dis par exemple : *« Retiens que le projet est pour jeudi »*."
                };
            }
            return {
                gere: true,
                message: `Voici ce que j'ai en mémoire :\n${lignes.join("\n")}`
            };
        }

        // 4. Heure et date locales
        if (/^(quelle heure|heure|il est quelle heure)/i.test(lower)) {
            const maintenant = new Date();
            const heure = maintenant.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
            return { gere: true, message: `Il est **${heure}**.` };
        }

        if (/^(quelle date|date|quel jour|on est quel jour)/i.test(lower)) {
            const maintenant = new Date();
            const date = maintenant.toLocaleDateString("fr-FR", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });
            return { gere: true, message: `Nous sommes le **${date}**.` };
        }

        // 5. Calculatrice locale
        const matchCalcul = texte.match(/^(?:calcule|calcul|combien font)\s+(.+)/i);
        if (matchCalcul) {
            const res = this.evaluerCalcul(matchCalcul[1]);
            if (res !== null) {
                return { gere: true, message: `Résultat : **${res}**.` };
            }
        }

        const calculDirect = this.evaluerCalcul(texte);
        if (calculDirect !== null && /[+\-*/]/.test(texte)) {
            return { gere: true, message: `Résultat : **${calculDirect}**.` };
        }

        return { gere: false };
    }
};
