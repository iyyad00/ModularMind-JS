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
        s = s.split('&').join('&amp;');
        s = s.split('<').join('&lt;');
        s = s.split('>').join('&gt;');
        s = s.split(String.fromCharCode(34)).join('&quot;');
        return s;
    },

    extraireParametres: function (phrase) {
        const brut = String(phrase || '');
        const min = brut.toLowerCase();

        // Détection de couleur demandée dans la phrase
        let couleur = '#7aa2f7';
        if (min.indexOf('rouge') !== -1) couleur = '#f7768e';
        else if (min.indexOf('vert') !== -1) couleur = '#4ade80';
        else if (min.indexOf('violet') !== -1 || min.indexOf('mauve') !== -1) couleur = '#bb9af7';
        else if (min.indexOf('orange') !== -1) couleur = '#ff9e64';
        else if (min.indexOf('jaune') !== -1) couleur = '#e0af68';
        else if (min.indexOf('rose') !== -1) couleur = '#f472b6';

        // Détection d'un texte personnalisé entre guillemets
        let libelle = 'Action';
        const debutG = brut.indexOf('"');
        const finG = debutG !== -1 ? brut.indexOf('"', debutG + 1) : -1;
        if (debutG !== -1 && finG > debutG + 1) {
            libelle = brut.slice(debutG + 1, finG);
        }

        // Détection d'un nombre (ex: "formulaire 4 champs" ou "grille 3")
        const matchNb = min.match(/\b([2-8])\b/);
        const nombre = matchNb ? parseInt(matchNb[1], 10) : 3;

        return {
            texteMin: min,
            couleur: couleur,
            libelle: libelle,
            nombre: nombre
        };
    },

    genererCode: function (phrase) {
        const params = this.extraireParametres(phrase);
        const min = params.texteMin;
        const idBloc = 'code-lea-' + Date.now() + '-' + Math.floor(Math.random() * 1000);

        let titre = '';
        let apercu = '';
        let code = '';

        // 0. Jeu de devinette (nombre secret) interactif
        if (min.indexOf('devinette') !== -1 || min.indexOf('juste prix') !== -1 || min.indexOf('nombre secret') !== -1 || min.indexOf('deviner') !== -1) {
            const idDev = 'dev-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
            titre = 'Jeu de devinette (1 à 100) — HTML + CSS + JS';
            apercu = [
                '<div id="' + idDev + '" style="max-width:300px;display:flex;flex-direction:column;gap:8px;">',
                '<div style="font-size:0.88rem;color:#c9d2e3;">Devine le nombre entre <strong>1</strong> et <strong>100</strong> :</div>',
                '<div style="display:flex;gap:6px;">',
                '<input type="number" min="1" max="100" placeholder="Ex: 42" style="width:110px;padding:7px 10px;border-radius:8px;border:1px solid #2b3245;background:#111520;color:#eef1f6;">',
                '<button type="button" class="dev-valider" style="padding:7px 12px;border-radius:8px;border:none;background:' + params.couleur + ';color:#0b0e14;font-weight:700;cursor:pointer;">Tester</button>',
                '<button type="button" class="dev-reset" style="padding:7px 10px;border-radius:8px;border:1px solid #384461;background:#161b26;color:#eef1f6;font-size:0.8rem;cursor:pointer;">Nouveau</button>',
                '</div>',
                '<div class="dev-msg" style="font-size:0.88rem;color:#9ab8ff;min-height:20px;"></div>',
                '</div>'
            ].join('');

            setTimeout(function () {
                const root = document.getElementById(idDev);
                if (!root) return;
                const input = root.querySelector('input');
                const btnTest = root.querySelector('.dev-valider');
                const btnReset = root.querySelector('.dev-reset');
                const msg = root.querySelector('.dev-msg');

                let secret = Math.floor(Math.random() * 100) + 1;
                let essais = 0;

                function reinitialiser() {
                    secret = Math.floor(Math.random() * 100) + 1;
                    essais = 0;
                    input.value = '';
                    msg.textContent = 'Nouveau nombre secret choisi !';
                }

                btnTest.addEventListener('click', function () {
                    const val = parseInt(input.value, 10);
                    if (isNaN(val) || val < 1 || val > 100) {
                        msg.textContent = 'Entre un nombre entre 1 et 100.';
                        return;
                    }
                    essais++;
                    if (val < secret) {
                        msg.textContent = 'C\'est PLUS grand que ' + val + ' (essai ' + essais + ').';
                    } else if (val > secret) {
                        msg.textContent = 'C\'est PLUS petit que ' + val + ' (essai ' + essais + ').';
                    } else {
                        msg.innerHTML = 'Bravo ! C\'était bien <strong>' + secret + '</strong> en ' + essais + ' essai(s).';
                    }
                });

                btnReset.addEventListener('click', reinitialiser);
            }, 30);

            code = [
                '<div id="jeu-devinette">',
                '  <p>Devine entre 1 et 100 :</p>',
                '  <input type="number" id="essai" min="1" max="100">',
                '  <button id="verifier">Verifier</button>',
                '  <p id="indice"></p>',
                '</div>',
                '',
                '<script>',
                'const secret = Math.floor(Math.random() * 100) + 1;',
                'let coups = 0;',
                'document.getElementById("verifier").addEventListener("click", () => {',
                '  const n = Number(document.getElementById("essai").value);',
                '  coups++;',
                '  const indice = document.getElementById("indice");',
                '  if (n < secret) indice.textContent = "Plus grand !";',
                '  else if (n > secret) indice.textContent = "Plus petit !";',
                '  else indice.textContent = "Trouve en " + coups + " coups !";',
                '});',
                '</script>'
            ].join('\n');
        }
        // 1. Jeu de Morpion (Tic-Tac-Toe) complet et jouable
        else if (min.indexOf('morpion') !== -1 || min.indexOf('tic') !== -1 || min.indexOf('tac') !== -1) {
            const idGrille = 'ttt-' + Date.now();
            titre = 'Jeu de Morpion complet (HTML + CSS + JS)';
            apercu = [
                '<div id="' + idGrille + '" style="display:inline-block;">',
                '<div class="ttt-info" style="margin-bottom:8px;font-size:0.9rem;color:#c9d2e3;">Tour : <strong>X</strong></div>',
                '<div style="display:grid;grid-template-columns:repeat(3,54px);gap:6px;">',
                '<button type="button" class="ttt-cell" style="width:54px;height:54px;border-radius:8px;border:1px solid #384461;background:#1a202e;color:#eef1f6;font-size:1.25rem;font-weight:700;cursor:pointer;"></button>'.repeat(9),
                '</div>',
                '<button type="button" class="ttt-reset" style="margin-top:8px;padding:5px 10px;border-radius:6px;border:1px solid #384461;background:#161b26;color:#eef1f6;font-size:0.8rem;cursor:pointer;">Rejouer</button>',
                '</div>'
            ].join('');

            // Activation interactive immédiate après insertion dans le DOM
            setTimeout(function () {
                const root = document.getElementById(idGrille);
                if (!root) return;
                const cells = root.querySelectorAll('.ttt-cell');
                const info = root.querySelector('.ttt-info');
                const reset = root.querySelector('.ttt-reset');
                let tour = 'X';
                let fini = false;
                const combos = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

                function verifier() {
                    for (let i = 0; i < combos.length; i++) {
                        const a = cells[combos[i][0]].textContent;
                        const b = cells[combos[i][1]].textContent;
                        const c = cells[combos[i][2]].textContent;
                        if (a && a === b && b === c) return a;
                    }
                    let plein = true;
                    cells.forEach(function (el) { if (!el.textContent) plein = false; });
                    return plein ? 'NUL' : null;
                }

                cells.forEach(function (cell) {
                    cell.addEventListener('click', function () {
                        if (fini || cell.textContent) return;
                        cell.textContent = tour;
                        cell.style.color = tour === 'X' ? params.couleur : '#4ade80';
                        const res = verifier();
                        if (res === 'NUL') {
                            info.innerHTML = 'Match nul !';
                            fini = true;
                        } else if (res) {
                            info.innerHTML = 'Gagnant : <strong>' + res + '</strong>';
                            fini = true;
                        } else {
                            tour = tour === 'X' ? 'O' : 'X';
                            info.innerHTML = 'Tour : <strong>' + tour + '</strong>';
                        }
                    });
                });

                reset.addEventListener('click', function () {
                    cells.forEach(function (c) { c.textContent = ''; });
                    tour = 'X';
                    fini = false;
                    info.innerHTML = 'Tour : <strong>X</strong>';
                });
            }, 30);

            code = [
                '<div id="jeu">',
                '  <p id="statut">Tour : X</p>',
                '  <div class="grille">',
                '    <button class="case"></button><button class="case"></button><button class="case"></button>',
                '    <button class="case"></button><button class="case"></button><button class="case"></button>',
                '    <button class="case"></button><button class="case"></button><button class="case"></button>',
                '  </div>',
                '</div>',
                '',
                '<style>',
                '.grille { display: grid; grid-template-columns: repeat(3, 60px); gap: 6px; }',
                '.case { width: 60px; height: 60px; font-size: 1.4rem; font-weight: bold; cursor: pointer; }',
                '</style>',
                '',
                '<script>',
                'let joueur = "X";',
                'const cases = document.querySelectorAll(".case");',
                'const statut = document.getElementById("statut");',
                'const lignes = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];',
                'cases.forEach(c => c.addEventListener("click", () => {',
                '  if (c.textContent) return;',
                '  c.textContent = joueur;',
                '  const gagne = lignes.some(([a,b,d]) => cases[a].textContent && cases[a].textContent === cases[b].textContent && cases[a].textContent === cases[d].textContent);',
                '  if (gagne) { statut.textContent = "Gagnant : " + joueur; return; }',
                '  joueur = joueur === "X" ? "O" : "X";',
                '  statut.textContent = "Tour : " + joueur;',
                '}));',
                '</script>'
            ].join('\n');
        }
        // 2. Liste de tâches (Todo-list) dynamique
        else if (min.indexOf('todo') !== -1 || min.indexOf('tache') !== -1 || min.indexOf('tâche') !== -1 || min.indexOf('liste') !== -1) {
            const idTodo = 'todo-' + Date.now();
            titre = 'Todo-list dynamique (HTML + CSS + JS)';
            apercu = [
                '<div id="' + idTodo + '" style="max-width:300px;">',
                '<div style="display:flex;gap:6px;">',
                '<input type="text" placeholder="Nouvelle tâche..." style="flex:1;padding:7px 10px;border-radius:8px;border:1px solid #2b3245;background:#111520;color:#eef1f6;">',
                '<button type="button" style="padding:7px 12px;border-radius:8px;border:none;background:' + params.couleur + ';color:#0b0e14;font-weight:700;cursor:pointer;">+</button>',
                '</div>',
                '<ul style="list-style:none;margin-top:8px;display:flex;flex-direction:column;gap:4px;"></ul>',
                '</div>'
            ].join('');

            setTimeout(function () {
                const root = document.getElementById(idTodo);
                if (!root) return;
                const inp = root.querySelector('input');
                const btn = root.querySelector('button');
                const ul = root.querySelector('ul');
                btn.addEventListener('click', function () {
                    const v = inp.value.trim();
                    if (!v) return;
                    const li = document.createElement('li');
                    li.textContent = '• ' + v;
                    li.style.cssText = 'padding:6px 8px;border-radius:6px;background:#1a202e;font-size:0.86rem;cursor:pointer;';
                    li.addEventListener('click', function () { li.remove(); });
                    ul.appendChild(li);
                    inp.value = '';
                });
            }, 30);

            code = [
                '<input id="tache" placeholder="Nouvelle tâche...">',
                '<button id="ajouter">Ajouter</button>',
                '<ul id="liste"></ul>',
                '',
                '<script>',
                'document.getElementById("ajouter").addEventListener("click", () => {',
                '  const input = document.getElementById("tache");',
                '  if (!input.value.trim()) return;',
                '  const li = document.createElement("li");',
                '  li.textContent = input.value;',
                '  li.onclick = () => li.remove();',
                '  document.getElementById("liste").appendChild(li);',
                '  input.value = "";',
                '});',
                '</script>'
            ].join('\n');
        }
        // 3. Formulaire paramétrable (nombre de champs selon la phrase)
        else if (min.indexOf('formulaire') !== -1 || min.indexOf('form') !== -1 || min.indexOf('inscription') !== -1 || min.indexOf('contact') !== -1) {
            const nbChamps = params.nombre;
            titre = 'Formulaire sur mesure (' + nbChamps + ' champs)';
            const nomsChamps = ['Nom', 'Email', 'Sujet', 'Téléphone', 'Ville', 'Message', 'Site web', 'Code'];
            const champsHTML = [];
            const champsCode = [];
            for (let i = 0; i < nbChamps; i++) {
                const label = nomsChamps[i] || ('Champ ' + (i + 1));
                champsHTML.push('<input type="text" placeholder="' + label + '" required style="padding:8px 10px;border-radius:8px;border:1px solid #2b3245;background:#111520;color:#eef1f6;">');
                champsCode.push('  <input type="text" name="champ_' + (i + 1) + '" placeholder="' + label + '" required>');
            }

            apercu = [
                '<form onsubmit="event.preventDefault();this.querySelector(\'span\').textContent=\'Formulaire validé !\';" style="display:flex;flex-direction:column;gap:8px;max-width:280px;">',
                champsHTML.join(''),
                '<button type="submit" style="padding:9px 14px;border-radius:8px;border:none;background:' + params.couleur + ';color:#0b0e14;font-weight:700;cursor:pointer;">' + this.echapper(params.libelle) + '</button>',
                '<span style="font-size:0.84rem;color:' + params.couleur + ';"></span>',
                '</form>'
            ].join('');

            code = [
                '<form id="custom-form">',
                champsCode.join('\n'),
                '  <button type="submit">' + params.libelle + '</button>',
                '</form>',
                '',
                '<script>',
                'document.getElementById("custom-form").addEventListener("submit", (e) => {',
                '  e.preventDefault();',
                '  alert("Formulaire envoyé !");',
                '});',
                '</script>'
            ].join('\n');
        }
        // 4. Carte profil paramétrée
        else if (min.indexOf('carte') !== -1 || min.indexOf('card') !== -1 || min.indexOf('profil') !== -1) {
            titre = 'Carte profil personnalisée';
            apercu = [
                '<div style="max-width:280px;padding:16px;border-radius:14px;background:#181c28;border:1px solid ' + params.couleur + ';color:#eef1f6;">',
                '<div style="font-weight:700;font-size:1rem;color:' + params.couleur + ';">' + this.echapper(params.libelle === 'Action' ? 'Léa AI' : params.libelle) + '</div>',
                '<div style="color:#9aa3b2;font-size:0.85rem;margin-top:4px;">Composant assemblé selon ta demande.</div>',
                '</div>'
            ].join('');

            code = [
                '<article class="profil-card">',
                '  <h3>' + (params.libelle === 'Action' ? 'Léa AI' : params.libelle) + '</h3>',
                '  <p>Composant assemblé selon ta demande.</p>',
                '</article>',
                '',
                '<style>',
                '.profil-card {',
                '  max-width: 280px;',
                '  padding: 16px;',
                '  border-radius: 14px;',
                '  background: #181c28;',
                '  border: 1px solid ' + params.couleur + ';',
                '  color: #eef1f6;',
                '}',
                '</style>'
            ].join('\n');
        }
        // 5. Bouton interactif paramétré (couleur et libellé extraits de la phrase)
        else {
            const texteBtn = params.libelle === 'Action' ? 'Cliquer ici' : params.libelle;
            titre = 'Bouton interactif personnalisé';
            apercu = [
                '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">',
                '<button type="button" onclick="var c=this.nextElementSibling.querySelector(\'strong\');c.textContent=Number(c.textContent)+1;" style="padding:10px 18px;border-radius:10px;border:none;background:' + params.couleur + ';color:#0b0e14;font-weight:700;cursor:pointer;">' + this.echapper(texteBtn) + '</button>',
                '<span style="font-size:0.9rem;color:#9aa3b2;">Clics : <strong>0</strong></span>',
                '</div>'
            ].join('');

            code = [
                '<button id="btn-action" class="btn-lea">' + texteBtn + '</button>',
                '<p id="etat-action">Clics : 0</p>',
                '',
                '<style>',
                '.btn-lea {',
                '  padding: 10px 18px;',
                '  border-radius: 10px;',
                '  border: none;',
                '  background: ' + params.couleur + ';',
                '  color: #0b0e14;',
                '  font-weight: 700;',
                '  cursor: pointer;',
                '}',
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
