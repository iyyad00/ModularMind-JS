/**
 * Léa AI — Modules Experts Exécutables (100% navigateur)
 */
const ModulesLea = {
    /**
     * Routeur principal selon le module activé
     */
    executer(nomModule, contextePhrase = "") {
        switch (nomModule) {
            case "Développement":
                return this.moduleDeveloppement(contextePhrase);
            case "Design":
                return this.moduleDesign(contextePhrase);
            case "Vision":
                return this.moduleVision();
            default:
                return `<p>Module <strong>${nomModule}</strong> exécuté.</p>`;
        }
    },

    /**
     * 1. MODULE DÉVELOPPEMENT : Générateur de composant + aperçu live
     */
    moduleDeveloppement(phrase) {
        const estBouton = /bouton|button|cta/i.test(phrase);
        const estFormulaire = /form|contact|login|connexion/i.test(phrase);

        let titre = "Composant Carte Interactive";
        let codeHTML = `<div style="padding:16px;border-radius:12px;background:#1e2230;color:#fff;border:1px solid #7aa2f7;">
  <h3 style="margin:0 0 8px;">Projet Léa AI</h3>
  <p style="margin:0;opacity:0.85;">Composant généré localement.</p>
</div>`;

        if (estBouton) {
            titre = "Bouton Néon Moderne";
            codeHTML = `<button style="padding:10px 20px;border-radius:999px;border:none;background:#7aa2f7;color:#0f1117;font-weight:bold;cursor:pointer;">
  Lancer l'IA
</button>`;
        } else if (estFormulaire) {
            titre = "Mini Formulaire Rapide";
            codeHTML = `<form onsubmit="event.preventDefault();alert('Envoyé !');" style="display:flex;gap:8px;">
  <input type="email" placeholder="Ton email..." required style="padding:8px 12px;border-radius:8px;border:1px solid #555;background:#111;color:#fff;">
  <button type="submit" style="padding:8px 14px;border-radius:8px;background:#7aa2f7;border:none;font-weight:bold;">OK</button>
</form>`;
        }

        const codeEchappe = codeHTML
            .replace(/&/g, "&")
            .replace(/</g, "<")
            .replace(/>/g, ">");

        return `
            <div class="module-card">
                <div class="module-badge">Module Développement — ${titre}</div>
                <p style="margin:8px 0 6px;font-size:0.85rem;opacity:0.8;">Aperçu en direct :</p>
                <div style="padding:12px;border-radius:12px;background:rgba(0,0,0,0.25);margin-bottom:10px;">
                    ${codeHTML}
                </div>
                <p style="margin:6px 0;font-size:0.85rem;opacity:0.8;">Code généré :</p>
                <pre style="margin:0;padding:10px;border-radius:10px;background:#0b0d12;overflow-x:auto;font-size:0.8rem;"><code>${codeEchappe}</code></pre>
            </div>
        `;
    },

    /**
     * 2. MODULE DESIGN : Générateur de palette harmonieuse
     */
    moduleDesign(phrase) {
        const teinteBase = Math.floor(Math.random() * 360);
        const couleurs = [
            `hsl(${teinteBase}, 75%, 62%)`,
            `hsl(${(teinteBase + 35) % 360}, 70%, 58%)`,
            `hsl(${(teinteBase + 180) % 360}, 65%, 60%)`,
            `hsl(${teinteBase}, 22%, 16%)`
        ];

        const pastilles = couleurs.map(c => `
            <div style="flex:1;min-width:95px;padding:10px;border-radius:10px;background:${c};color:#fff;text-shadow:0 1px 3px rgba(0,0,0,0.7);font-size:0.78rem;font-weight:600;text-align:center;">
                ${c}
            </div>
        `).join("");

        return `
            <div class="module-card">
                <div class="module-badge">Module Design — Palette Générée</div>
                <p style="margin:8px 0;">Harmonie chromatique générée instantanément pour ton interface :</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    ${pastilles}
                </div>
            </div>
        `;
    },

    /**
     * 3. MODULE VISION (Visionnaire IA) : Analyse réelle d'image via Canvas
     */
    moduleVision() {
        const uid = "vision_" + Date.now();
        return `
            <div class="module-card">
                <div class="module-badge">Module Visionnaire IA — Analyse d'Image</div>
                <p style="margin:8px 0;">Importe une image pour analyser sa structure, sa luminosité et sa dominante couleur :</p>
                <input type="file" id="${uid}_input" accept="image/*" onchange="ModulesLea.analyserImage(event, '${uid}')" style="margin-bottom:10px;font-size:0.85rem;">
                <div id="${uid}_resultat" style="font-size:0.88rem;line-height:1.5;"></div>
            </div>
        `;
    },

    /**
     * Traitement pixel par pixel dans le navigateur
     */
    analyserImage(event, uid) {
        const fichier = event.target.files[0];
        const zoneRes = document.getElementById(`${uid}_resultat`);
        if (!fichier || !zoneRes) return;

        const lecteur = new FileReader();
        lecteur.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                canvas.width = 64;
                canvas.height = 64;
                ctx.drawImage(img, 0, 0, 64, 64);

                const data = ctx.getImageData(0, 0, 64, 64).data;
                let r = 0, g = 0, b = 0;
                const totalPixels = 64 * 64;

                for (let i = 0; i < data.length; i += 4) {
                    r += data[i];
                    g += data[i + 1];
                    b += data[i + 2];
                }

                r = Math.round(r / totalPixels);
                g = Math.round(g / totalPixels);
                b = Math.round(b / totalPixels);

                const luminosite = Math.round((0.299 * r + 0.587 * g + 0.114 * b) / 255 * 100);
                let ambiance = luminosite > 60 ? "Claire / Lumineuse" : luminosite < 35 ? "Sombre / Nocturne" : "Équilibrée";
                let dominante = "Neutre";
                if (r > g + 25 && r > b + 25) dominante = "Tons chauds / Rouge-Orangé";
                else if (g > r + 20 && g > b + 20) dominante = "Nature / Vert dominant";
                else if (b > r + 20 && b > g + 20) dominante = "Ciel / Eau / Bleu dominant";

                const orientation = img.width > img.height ? "Paysage" : img.height > img.width ? "Portrait" : "Carré";

                zoneRes.innerHTML = `
                    <img src="${e.target.result}" alt="Aperçu" style="max-width:180px;max-height:130px;border-radius:10px;display:block;margin:8px 0;border:1px solid rgba(255,255,255,0.15);">
                    <strong>Résultat Visionnaire IA :</strong><br>
                    • Résolution : ${img.width} × ${img.height} px (${orientation})<br>
                    • Luminosité : ${luminosite}% (${ambiance})<br>
                    • Dominante spectrale : ${dominante} (RGB ${r}, ${g}, ${b})
                `;
            };
            img.src = e.target.result;
        };
        lecteur.readAsDataURL(fichier);
    }
};
