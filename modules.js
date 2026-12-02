const ModulesLea = {
    lancer: function (nomModule, phrase) {
        return this.executer(nomModule, phrase);
    },

    executer: function (nomModule, phrase) {
        if (nomModule === 'Developpement') {
            return this.genererCode(phrase);
        }
        if (nomModule === 'Design') {
            return this.genererPalette(phrase);
        }
        if (nomModule === 'Vision') {
            return this.ouvrirVision();
        }
        return (
            '<div class="module-card">' +
            '<span class="module-badge">Module Info</span>' +
            '<p>Module "' + this.echapper(nomModule) + '" non trouvé.</p>' +
            '</div>'
        );
    },

    echapper: function (texte) {
        let s = String(texte || '');
        s = s.split('&').join('&');
        s = s.split('<').join('<');
        s = s.split('>').join('>');
        s = s.split(String.fromCharCode(34)).join('"');
        return s;
    },

    genererCode: function (phrase) {
        const texte = String(phrase || '').toLowerCase();
        const idBloc = 'code-lea-' + Date.now() + '-' + Math.floor(Math.random() * 1000);

        let titre = 'Bouton interactif (HTML + CSS + JS)';
        let apercu = [
            '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">',
            '<button type="button" onclick="var c=this.nextElementSibling.querySelector(\'strong\');c.textContent=Number(c.textContent)+1;" style="padding:10px 18px;border-radius:10px;border:none;background:#7aa2f7;color:#0b0e14;font-weight:600;cursor:pointer;">Tester le clic</button>',
            '<span style="font-size:0.9rem;color:#9aa3b2;">Clics : <strong>0</strong></span>',
            '</div>'
        ].join('');

        let code = [
            '<button id="btn-action" class="btn-lea">Cliquer ici</button>',
            '<p id="etat-action">Clics : 0</p>',
            '',
            '<style>',
            '.btn-lea {',
            '  padding: 10px 18px;',
            '  border-radius: 10px;',
            '  border: none;',
            '  background: #7aa2f7;',
            '  color: #0b0e14;',
            '  font-weight: 600;',
            '  cursor: pointer;',
            '}',
            '.btn-lea:hover { opacity: 0.9; }',
            '</style>',
            '',
            '<script>',
            'let compteur = 0;',
            'document.getElementById("btn-action").addEventListener("click", () => {',
            '  compteur += 1;',
            '  document.getElementById("etat-action").textContent = "Clics : " + compteur;',
            '});',
            '</script>'
        ].join('\n');

        if (texte.indexOf('carte') !== -1 || texte.indexOf('card') !== -1 || texte.indexOf('profil') !== -1) {
            titre = 'Carte profil responsive (HTML + CSS)';
            apercu = [
                '<div style="max-width:280px;padding:16px;border-radius:14px;background:#181c28;border:1px solid rgba(122,162,247,0.35);color:#eef1f6;">',
                '<div style="font-weight:700;font-size:1rem;">Léa AI</div>',
                '<div style="color:#9aa3b2;font-size:0.85rem;margin-top:4px;">Assistant local modulaire</div>',
                '</div>'
            ].join('');
            code = [
                '<article class="profil-card">',
                '  <h3>Léa AI</h3>',
                '  <p>Assistant local modulaire</p>',
                '</article>',
                '',
                '<style>',
                '.profil-card {',
                '  max-width: 280px;',
                '  padding: 16px;',
                '  border-radius: 14px;',
                '  background: #181c28;',
                '  color: #eef1f6;',
                '}',
                '.profil-card p { color: #9aa3b2; margin-top: 4px; }',
                '</style>'
            ].join('\n');
        } else if (texte.indexOf('formulaire') !== -1 || texte.indexOf('form') !== -1 || texte.indexOf('contact') !== -1) {
            titre = 'Formulaire de contact (HTML + CSS + JS)';
            apercu = [
                '<form onsubmit="event.preventDefault();this.querySelector(\'span\').textContent=\'Message envoyé !\';" style="display:flex;flex-direction:column;gap:8px;max-width:280px;">',
                '<input type="text" placeholder="Ton nom" required style="padding:8px 10px;border-radius:8px;border:1px solid #2b3245;background:#111520;color:#eef1f6;">',
                '<button type="submit" style="padding:8px 14px;border-radius:8px;border:none;background:#7aa2f7;color:#0b0e14;font-weight:600;cursor:pointer;">Envoyer</button>',
                '<span style="font-size:0.85rem;color:#7aa2f7;"></span>',
                '</form>'
            ].join('');
            code = [
                '<form id="form-contact">',
                '  <input type="text" id="nom" placeholder="Ton nom" required>',
                '  <button type="submit">Envoyer</button>',
                '  <p id="retour"></p>',
                '</form>',
                '',
                '<script>',
                'document.getElementById("form-contact").addEventListener("submit", (e) => {',
                '  e.preventDefault();',
                '  const nom = document.getElementById("nom").value.trim();',
                '  document.getElementById("retour").textContent = "Merci " + nom + " !";',
                '});',
                '</script>'
            ].join('\n');
        } else if (texte.indexOf('compteur') !== -1 || texte.indexOf('counter') !== -1) {
            titre = 'Compteur + / - (HTML + CSS + JS)';
            apercu = [
                '<div style="display:flex;align-items:center;gap:10px;">',
                '<button type="button" onclick="var s=this.nextElementSibling;s.textContent=Number(s.textContent)-1;" style="padding:6px 12px;border-radius:8px;border:1px solid #2b3245;background:#181c28;color:#eef1f6;cursor:pointer;">-</button>',
                '<span style="font-weight:700;min-width:24px;text-align:center;">0</span>',
                '<button type="button" onclick="var s=this.previousElementSibling;s.textContent=Number(s.textContent)+1;" style="padding:6px 12px;border-radius:8px;border:1px solid #2b3245;background:#7aa2f7;color:#0b0e14;font-weight:700;cursor:pointer;">+</button>',
                '</div>'
            ].join('');
            code = [
                '<div class="compteur">',
                '  <button id="moins">-</button>',
                '  <span id="valeur">0</span>',
                '  <button id="plus">+</button>',
                '</div>',
                '',
                '<script>',
                'let val = 0;',
                'const spanVal = document.getElementById("valeur");',
                'document.getElementById("plus").addEventListener("click", () => { val++; spanVal.textContent = val; });',
                'document.getElementById("moins").addEventListener("click", () => { val--; spanVal.textContent = val; });',
                '</script>'
            ].join('\n');
        }

        return (
            '<div class="module-card">' +
            '<span class="module-badge">Module Développement — ' + this.echapper(titre) + '</span>' +
            '<div style="margin-top:10px;">' + apercu + '</div>' +
            '<div style="margin-top:10px;">' +
            '<button type="button" class="mini-btn" onclick="var el=document.getElementById(\'' + idBloc + '\');if(el&&navigator.clipboard){navigator.clipboard.writeText(el.textContent);}">Copier le code</button>' +
            '</div>' +
            '<pre id="' + idBloc + '" style="margin-top:10px;padding:10px;border-radius:8px;background:rgba(0,0,0,0.35);overflow-x:auto;font-size:0.8rem;"><code>' + this.echapper(code) + '</code></pre>' +
            '</div>'
        );
    },

    genererPalette: function () {
        const teinte = Math.floor(Math.random() * 360);
        const c1 = 'hsl(' + teinte + ', 75%, 60%)';
        const c2 = 'hsl(' + ((teinte + 35) % 360) + ', 70%, 55%)';
        const c3 = 'hsl(' + ((teinte + 180) % 360) + ', 65%, 58%)';
        const c4 = 'hsl(' + teinte + ', 22%, 16%)';

        const swatches = [c1, c2, c3, c4].map(function (col) {
            return (
                '<div style="flex:1;min-width:90px;padding:12px;border-radius:8px;background:' + col + ';color:#fff;text-shadow:0 1px 2px rgba(0,0,0,0.8);font-size:0.78rem;font-weight:600;">' +
                col +
                '</div>'
            );
        }).join('');

        return (
            '<div class="module-card">' +
            '<span class="module-badge">Module Design — Palette HSL</span>' +
            '<p style="margin-top:8px;">Harmonie chromatique générée localement :</p>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">' + swatches + '</div>' +
            '</div>'
        );
    },

    ouvrirVision: function () {
        const idInput = 'vision-input-' + Date.now();
        const idResultat = 'vision-res-' + Date.now();

        return (
            '<div class="module-card">' +
            '<span class="module-badge">Module Vision — Analyse Canvas</span>' +
            '<p style="margin-top:8px;">Choisis une image locale pour analyser sa résolution et sa luminosité :</p>' +
            '<input id="' + idInput + '" type="file" accept="image/*" style="margin-top:8px;" onchange="ModulesLea.analyserFichierVision(this, \'' + idResultat + '\')">' +
            '<div id="' + idResultat + '" style="margin-top:10px;font-size:0.88rem;"></div>' +
            '</div>'
        );
    },

    analyserFichierVision: function (input, idSortie) {
        const cible = document.getElementById(idSortie);
        if (!cible || !input.files || !input.files[0]) return;

        const fichier = input.files[0];
        const lecteur = new FileReader();
        lecteur.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement('canvas');
                canvas.width = Math.min(img.width, 120);
                canvas.height = Math.min(img.height, 120);
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

                let sommeLum = 0;
                let pixels = 0;
                for (let i = 0; i < data.length; i += 4) {
                    sommeLum += (data[i] + data[i + 1] + data[i + 2]) / 3;
                    pixels++;
                }
                const lumPct = Math.round(((sommeLum / (pixels || 1)) / 255) * 100);
                cible.innerHTML =
                    '<strong>Résolution :</strong> ' + img.width + ' × ' + img.height + ' px<br>' +
                    '<strong>Luminosité moyenne :</strong> ' + lumPct + '%';
            };
            img.src = e.target.result;
        };
        lecteur.readAsDataURL(fichier);
    }
};
