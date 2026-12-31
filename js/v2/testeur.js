/* Testeur v3 — page /testeur (refonte 2026-12-08).
   Sept micro-défis à la carte (15 s chacun, zéro sondage bloquant) avec miroir
   temps réel contre l'AZERTY traditionnel de Windows, compteur vécu des
   habitudes conservées, clavier virtuel cliquable, essai intégré dans la
   recherche, démo tactile 4 gestes sur mobile et mode stand OSXP (`?stand=1`).

   Interface publique conservée (`window.Testeur`) :
   pret, moteur, vue, surVue, enregistrerVue, allumer, eteindre, poserNiveau,
   annoncer, montage, profilComplet, simulerTouche.

   CSP : `script-src 'self'`. Aucun `style=`, aucun `<style>`, zéro `innerHTML`. */

(async function () {
  'use strict';

  var racine = document.querySelector('#testeur');
  if (!racine) return;

  racine.dataset.js = 'true';

  var $ = function (selecteur) { return racine.querySelector(selecteur); };
  var $$ = function (selecteur) { return Array.from(racine.querySelectorAll(selecteur)); };

  var TITRE_PAGE = 'Essayez AZERTY Global.';
  var TITRE_BILAN = 'Pour écrire ainsi au quotidien, installez AZERTY Global.';
  var TITRE_BILAN_PASSE = 'Les 5 changements d’AZERTY Global';
  var VUES = ['parcours', 'libre', 'recherche'];
  var PAUSE_REUSSITE = 1100;

  var DEFIS = [
    {
      id: 'majuscules',
      nom: 'Verrouillage majuscule intelligent',
      titre: 'Les majuscules accentuées.',
      cible: 'É È À Ç — État et Ça',
      caracteres: 'ÉÈÀÇ—',
      geste: 'Verr. Maj., puis é, è, à ou ç : É È À Ç',
      strict: false,
      bravo: {
        titre: 'Bravo, É, È, À et Ç sont écrits.',
        texte: 'Même geste pour les quatre : Verr. Maj., puis la touche de la lettre.'
      }
    },
    {
      id: 'adresses',
      nom: 'Le point et l’arobase directs',
      titre: 'Le point sans Maj, @ en haut à gauche.',
      cible: 'contact@exemple.fr',
      caracteres: '@.',
      geste: 'Le point direct (sans Maj) et @ sur la touche ²',
      strict: false,
      bravo: {
        titre: 'Adresse écrite sans détour.',
        texte: 'Sur l’AZERTY traditionnel de Windows, les mêmes touches écrivent « contact²exemple;fr ».'
      }
    },
    {
      id: 'code',
      nom: 'Symboles du code sur la rangée centrale',
      titre: 'Accolades, crochets, \\ et | sous les doigts.',
      cible: 'if (a || b) { t[0] = "\\n"; }',
      caracteres: '{}[]\\|',
      geste: 'AltGr + D F { } · J K [ ] · G H \\ |',
      strict: false,
      bravo: {
        titre: 'Code tapé sans quitter la rangée de repos.',
        texte: 'Sur l’AZERTY traditionnel de Windows, ces symboles obligent à chercher la rangée des chiffres.'
      }
    },
    {
      id: 'documents',
      nom: 'Typographie française avec AltGr',
      titre: 'Guillemets, œ, apostrophe courbe et cadratin.',
      cible: '« Un chef-d’œuvre ! » — 2026',
      caracteres: '«»’œ —',
      geste: 'AltGr + W X 4 O pour « » ’ œ · AltGr + Espace',
      strict: true,
      bravo: {
        titre: 'Typographie française impeccable.',
        texte: 'Guillemets, espaces insécables, apostrophe courbe et œ sans aucun code Alt.'
      }
    },
    {
      id: 'langues',
      nom: 'Accents internationaux sur la touche ù',
      titre: 'Accent aigu, grave et tilde sur ù.',
      cible: 'São Paulo, María, Niccolò',
      caracteres: 'ãíò',
      gestes: { 'í': 'dk_acute', 'ò': 'dk_grave', 'ã': 'dk_tilde' },
      geste: 'ù, Maj + ù ou AltGr + ù, puis la lettre : í ò ã',
      strict: false,
      bravo: {
        titre: 'Trois langues écrites sur une seule touche.',
        texte: 'Une seule touche ù concentre aigu, grave et tilde pour l’espagnol, l’italien et le portugais.'
      }
    },
    {
      id: 'afrique',
      nom: 'Lettres des langues d’Afrique',
      titre: 'Bambara, peul, wolof, lingala…',
      cible: 'I ni sɔgɔma : ɛ ɔ ŋ ɲ ɓ ɗ',
      caracteres: 'ɛɔŋɲɓɗ',
      geste: 'AltGr + 6 puis E O N J · ù puis B · AltGr + 1 puis D',
      strict: false,
      bravo: {
        titre: 'Bonjour du matin en bambara écrit.',
        texte: 'Des lettres impossibles à saisir sur l’AZERTY traditionnel de Windows.'
      }
    },
    {
      id: 'habitudes',
      nom: 'Preuve des habitudes conservées',
      titre: 'Une phrase naturelle : mesurez ce qui ne bouge pas.',
      cible: 'L’équipe prépare l’atelier à Paris : « C’est prêt ! »',
      caracteres: '’«» ',
      geste: '99 % des frappes d’un texte courant restent identiques',
      strict: false,
      bravo: {
        titre: 'Vos habitudes restent intactes.',
        texte: 'Presque toutes vos touches n’ont pas bougé — seuls les caractères impossibles se débloquent.'
      }
    }
  ];

  var DEFI_PAR_ID = {};
  DEFIS.forEach(function (d, i) { DEFI_PAR_ID[d.id] = i; });

  var mac = /Mac/.test(navigator.platform);
  var tactile = Boolean(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  if (tactile) racine.dataset.tactile = 'true';

  var parametres = new URLSearchParams(location.search);
  var complet = parametres.get('profil') === 'complet';
  var programmation = parametres.get('lecon') === 'programmation' || parametres.get('profil') === 'dev';
  var stand = parametres.get('stand') === '1';
  if (stand) racine.dataset.stand = 'true';
  var versionAssets = racine.dataset.version || '';
  var suffixeVersion = versionAssets ? '?v=' + encodeURIComponent(versionAssets) : '';

  var supplementsVisibles = new Set(Array.from('«»œæ—–…’€@#{}\\|[]°'));
  var couche = TesteurMoteur.couche;
  var modificateurs = TesteurMoteur.modificateurs;
  var noms = TesteurMoteur.noms;
  var zone = $('#tc-frappe');

  var etat = {
    vue: 'parcours',
    ecran: 'parcours',   /* parcours | synthese */
    defi: mac ? DEFI_PAR_ID.adresses : 0,
    saisi: [],
    miroir: [],          /* [{ texte, identique, vide }] */
    erreurs: 0,
    valides: {},         /* { id: true } */
    dernier: null,
    fin: false,
    debut: false,
    morte: null,
    morteTrad: null,
    niveau: 0,
    comparer: false,
    modsVirtuels: { maj: false, verrmaj: false, altgr: false },
    totalFrappes: 0,
    frappesIdentiques: 0,
    gains: new Set()
  };

  var moteur = null;
  var parPosition = {};
  var positionParCode = {};
  var altRightActif = false;
  var minuteur;
  var minuteurSuite = null;
  var indiceTouche = null;
  var indiceCaractere = null;
  var indiceSequence = null;
  var niveauForce = null;

  var resoudrePret;
  var vues = {};
  var abonnes = [];

  var Testeur = {
    pret: new Promise(function (resoudre) { resoudrePret = resoudre; }),
    moteur: null,
    vue: function (nom) {
      if (nom === undefined) return etat.vue;
      return changerVue(nom);
    },
    surVue: function (rappel) {
      abonnes.push(rappel);
      return function () {
        var rang = abonnes.indexOf(rappel);
        if (rang !== -1) abonnes.splice(rang, 1);
      };
    },
    enregistrerVue: function (nom, definition) {
      if (nom !== 'libre' && nom !== 'recherche') return false;
      vues[nom] = definition || {};
      if (etat.vue === nom && moteur) entrerVue(nom, 'parcours');
      return true;
    },
    allumer: function (geste, temps) { return allumer(geste, temps); },
    eteindre: function () { eteindre(); },
    poserNiveau: function (niveau) { poserNiveau(niveau); },
    annoncer: function (texte) { annoncer(texte); },
    montage: function (nom) { return racine.querySelector('[data-montage="' + nom + '"]'); },
    profilComplet: function (actif) {
      if (actif === undefined) return complet;
      complet = Boolean(actif);
      if (moteur) {
        poserLegendes();
        afficherNiveau(niveauForce === null ? niveauEffectif() : niveauForce);
        accentuerExercice();
      }
      var btnStand = $('[data-action="stand-complet"]');
      if (btnStand) btnStand.setAttribute('aria-pressed', complet ? 'true' : 'false');
      return complet;
    },
    simulerTouche: function (position) { cliquerToucheVirtuelle(position); }
  };
  window.Testeur = Testeur;

  /* ── Démonstration tactile 4 gestes (mobile et tablette) ────────────────── */
  var GESTES_TACTILES = {
    'e-aigu': {
      consigne: 'Touchez Verr. Maj. puis é pour obtenir É.',
      touches: ['Verr. Maj.', 'é'],
      global: 'É',
      windows: '2',
      resume: 'Verr. Maj. + é donne É au lieu de 2 sur Windows.'
    },
    arobase: {
      consigne: 'Touchez la touche ² en haut à gauche du clavier.',
      touches: ['² (en haut à gauche)'],
      global: '@',
      windows: '²',
      resume: 'Arobase en accès direct sans AltGr.'
    },
    accolade: {
      consigne: 'Touchez AltGr puis D (sur la rangée de repos).',
      touches: ['AltGr', 'D'],
      global: '{',
      windows: 'rien',
      resume: 'Accolades { } sur D et F sans quitter la rangée centrale.'
    },
    guillemet: {
      consigne: 'Touchez AltGr puis W pour ouvrir des guillemets français.',
      touches: ['AltGr', 'W'],
      global: '«',
      windows: 'rien',
      resume: 'Guillemets français « » sur AltGr + W et X.'
    }
  };
  var tactileActif = 'e-aigu';
  var tactileEtape = 0;
  var tactileReussis = {};

  function dessinerDemoTactile() {
    var conteneur = $('[data-tactile-touches]');
    if (!conteneur) return;
    var g = GESTES_TACTILES[tactileActif];
    $('[data-tactile-consigne]').textContent = g.consigne;
    conteneur.replaceChildren();
    g.touches.forEach(function (libelle, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tc__tactile-touche';
      btn.dataset.tactileIndex = String(index);
      if (index < tactileEtape) btn.dataset.etat = 'fait';
      else if (index === tactileEtape) btn.dataset.etat = 'attendu';
      btn.textContent = (g.touches.length > 1 ? (index + 1) + '. ' : '') + libelle;
      conteneur.appendChild(btn);
    });
    var nb = Object.keys(tactileReussis).length;
    $('[data-tactile-compteur]').textContent = nb + ' sur 4';
    $$('[data-geste-id]').forEach(function (onglet) {
      var id = onglet.dataset.gesteId;
      onglet.setAttribute('aria-pressed', id === tactileActif ? 'true' : 'false');
      onglet.toggleAttribute('data-fait', Boolean(tactileReussis[id]));
    });
  }

  function monterDemoTactile() {
    var demo = $('[data-tactile-demo]');
    if (!demo) return;
    dessinerDemoTactile();
    demo.addEventListener('click', function (evenement) {
      var onglet = evenement.target.closest('[data-geste-id]');
      if (onglet) {
        tactileActif = onglet.dataset.gesteId;
        tactileEtape = 0;
        $('[data-tactile-global]').textContent = 'Touchez les touches ci-dessus';
        $('[data-tactile-windows]').textContent = '';
        $('[data-tactile-resultat]').removeAttribute('data-reussi');
        dessinerDemoTactile();
        return;
      }
      var touche = evenement.target.closest('[data-tactile-index]');
      if (!touche) return;
      var index = Number(touche.dataset.tactileIndex);
      var g = GESTES_TACTILES[tactileActif];
      if (index !== tactileEtape) return;
      tactileEtape += 1;
      if (tactileEtape >= g.touches.length) {
        tactileReussis[tactileActif] = true;
        $('[data-tactile-global]').textContent = 'AZERTY Global : ' + g.global;
        $('[data-tactile-windows]').textContent = 'AZERTY Windows : ' + g.windows;
        $('[data-tactile-resultat]').dataset.reussi = 'true';
        annoncer(g.resume);
        tactileEtape = 0;
      } else {
        $('[data-tactile-global]').textContent = g.touches[0] + ' actif — touchez ' + g.touches[1];
        $('[data-tactile-windows]').textContent = '';
      }
      dessinerDemoTactile();
    });
  }
  monterDemoTactile();

  /* ── Utilitaires ────────────────────────────────────────────────────────── */
  function defiCourant() { return DEFIS[etat.defi]; }
  function cibleCourante() { return defiCourant().cible; }
  function annoncer(texte) { $('[data-annonce]').textContent = texte; }

  function alerter(texte, neutre) {
    var alerte = $('[data-alerte]');
    alerte.textContent = texte;
    alerte.hidden = false;
    if (neutre) alerte.dataset.ton = 'neutre'; else alerte.removeAttribute('data-ton');
  }

  function eteindre() {
    $$('[data-attendue],[data-mod-attendu]').forEach(function (element) {
      element.removeAttribute('data-attendue');
      element.removeAttribute('data-mod-attendu');
    });
  }

  function relacherAppuyees() {
    $$('[data-appuyee]').forEach(function (touche) { touche.removeAttribute('data-appuyee'); });
  }

  function figerIndice() {
    clearTimeout(minuteur);
    indiceTouche = null;
    indiceCaractere = null;
    indiceSequence = null;
    var alerte = $('[data-alerte]');
    alerte.textContent = '';
    alerte.hidden = true;
  }

  function effacerIndice() {
    figerIndice();
    eteindre();
  }

  function niveauVirtuel() {
    return (etat.modsVirtuels.altgr ? 4 : 0)
      + (etat.modsVirtuels.verrmaj ? 2 : 0)
      + (etat.modsVirtuels.maj ? 1 : 0);
  }

  function niveauEffectif() {
    return etat.niveau | niveauVirtuel();
  }

  function poserLegendes() {
    var altgrLibelle = $('[data-mod="altgr"] .clavier__libelle');
    if (altgrLibelle) altgrLibelle.textContent = mac ? 'Option' : 'AltGr';

    $$('.clavier__touche[data-position]').forEach(function (touche) {
      var donnees = parPosition[touche.dataset.position];
      var vuesSet = new Set();
      var occupes = new Set();
      var champs = { base: 'base', maj: 'shift', verrmaj: 'caps', altgr: 'alt_gr', majaltgr: 'shift_alt_gr' };

      touche.querySelectorAll('[data-slot]').forEach(function (glyphe) {
        glyphe.removeAttribute('data-slot');
      });

      ['base', 'maj', 'altgr', 'majaltgr'].forEach(function (famille) {
        var glyphe = touche.querySelector('.clavier__glyphe--' + famille);
        if (!glyphe) return;
        var valeur = donnees[champs[famille]];
        if (!valeur) return;
        if (!complet && !programmation && touche.dataset.position === 'B09'
            && famille === 'altgr' && valeur === '#') return;
        if (famille === 'maj' && touche.dataset.lettre) return;
        if ((famille === 'altgr' || famille === 'majaltgr') && !complet
            && !supplementsVisibles.has(valeur)) return;
        if (glyphe.dataset.invisible && famille !== 'base' && !complet) return;

        var identite = valeur.toLocaleLowerCase('fr');
        if (vuesSet.has(identite)) return;
        if (occupes.has(famille)) return;

        glyphe.dataset.slot = famille;
        if (!glyphe.dataset.original) glyphe.dataset.original = glyphe.textContent;
        vuesSet.add(identite);
        occupes.add(famille);
      });
    });

    $('.clavier').setAttribute('aria-label',
      'Clavier AZERTY Global interactif. Lettres à leur place, légendes fixes. '
      + (complet ? 'Carte complète des légendes directes.' : 'Caractères utiles au français.'));

    $('[data-legende]').textContent = complet
      ? 'Carte complète des légendes directes. Les caractères avec ' + (mac ? 'Option' : 'AltGr') + ' se lisent à droite.'
      : 'Les lettres gardent leur place. Tapez au clavier ou cliquez les touches.';

    majComparaison(niveauForce === null ? niveauEffectif() : niveauForce);
  }

  function installerToggleComparaison() {
    var legende = $('.tc__legende');
    if (!legende || legende.querySelector('.tc__comparer')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tc__comparer';
    btn.dataset.action = 'comparer';
    btn.setAttribute('aria-pressed', etat.comparer ? 'true' : 'false');
    btn.textContent = 'Comparer Windows';
    var mode = legende.querySelector('[data-mode]');
    if (mode) legende.insertBefore(btn, mode);
    else legende.appendChild(btn);
  }

  function majComparaison(rang) {
    racine.dataset.comparer = etat.comparer ? 'true' : 'false';
    var btn = $('.tc__comparer');
    if (btn) btn.setAttribute('aria-pressed', etat.comparer ? 'true' : 'false');

    var legende = $('[data-legende]');
    if (legende) {
      legende.textContent = etat.comparer
        ? 'Pastilles rouges : ce que produit l’AZERTY traditionnel de Windows à la place d’AZERTY Global.'
        : (complet
          ? 'Carte complète des légendes directes. Les caractères avec ' + (mac ? 'Option' : 'AltGr') + ' se lisent à droite.'
          : 'Les lettres gardent leur place. Tapez au clavier ou cliquez les touches.');
    }

    var conteneurLegende = $('.tc__legende');
    var resumeSr = conteneurLegende && conteneurLegende.querySelector('[data-comparer-resume]');
    if (etat.comparer && conteneurLegende && !resumeSr) {
      resumeSr = document.createElement('span');
      resumeSr.className = 'visuellement-cache';
      resumeSr.dataset.comparerResume = '';
      conteneurLegende.appendChild(resumeSr);
    }

    var ecarts = [];

    $$('.clavier__touche[data-position]').forEach(function (touche) {
      var pastille = touche.querySelector('.clavier__trad');
      if (!etat.comparer || !moteur) {
        touche.removeAttribute('data-diff-touche');
        if (pastille) pastille.textContent = '';
        return;
      }

      var code = moteur.codeDePosition(touche.dataset.position);
      if (!code) {
        touche.removeAttribute('data-diff-touche');
        if (pastille) pastille.textContent = '';
        return;
      }

      var carGlobal = moteur.caractere(code, rang);
      var sortieTrad = moteur.traduireTraditionnel(code, rang);
      var globalMorte = Boolean(carGlobal) && moteur.estMorte(carGlobal);
      var differe = false;

      if (!carGlobal && sortieTrad.vide) {
        differe = false;
      } else if (globalMorte) {
        differe = !sortieTrad.morte || sortieTrad.brut !== carGlobal;
      } else if (sortieTrad.morte) {
        differe = true;
      } else if (sortieTrad.vide) {
        differe = Boolean(carGlobal);
      } else {
        differe = sortieTrad.affiche !== carGlobal;
      }

      if (differe) {
        if (!pastille) {
          pastille = document.createElement('span');
          pastille.className = 'clavier__trad';
          pastille.setAttribute('aria-hidden', 'true');
          touche.appendChild(pastille);
        }
        touche.dataset.diffTouche = 'true';
        var texteTrad = sortieTrad.affiche === ' ' ? 'Espace' : (sortieTrad.affiche || '∅');
        pastille.textContent = texteTrad;
        var texteGlobal = carGlobal === ' ' ? 'Espace' : (carGlobal || '∅');
        ecarts.push((sortieTrad.vide ? 'rien' : texteTrad) + ' → ' + texteGlobal);
      } else {
        touche.removeAttribute('data-diff-touche');
        if (pastille) pastille.textContent = '';
      }
    });

    if (resumeSr) {
      resumeSr.textContent = etat.comparer && ecarts.length
        ? 'Écarts Windows vers AZERTY Global sur la couche active : ' + ecarts.join(', ') + '.'
        : '';
    }
  }

  function niveauActif(rang) {
    etat.niveau = rang;
    afficherNiveau(niveauForce === null ? niveauEffectif() : niveauForce);
  }

  function poserNiveau(niveau) {
    if (typeof niveau === 'number' && niveau >= 0 && niveau <= 7) {
      niveauForce = Math.floor(niveau);
      afficherNiveau(niveauForce);
    } else {
      niveauForce = null;
      afficherNiveau(niveauEffectif());
    }
  }

  function afficherNiveau(rang) {
    $$('[data-actif],[data-mod-actif]').forEach(function (element) {
      element.removeAttribute('data-actif');
      element.removeAttribute('data-mod-actif');
    });

    racine.toggleAttribute('data-majuscules-actives', Boolean(rang & 2) && !(rang & 1));

    $$('.clavier__touche[data-position]').forEach(function (touche) {
      var donnees = parPosition[touche.dataset.position];
      var base = touche.querySelector('[data-slot="base"]');
      if (base && donnees.base && donnees.caps && donnees.base !== donnees.caps
          && donnees.base.toLocaleUpperCase('fr') === donnees.caps && !touche.dataset.lettre) {
        base.textContent = (rang & 2) && !(rang & 1) ? donnees.caps : base.dataset.original;
      }
    });

    $$('.clavier__touche[data-position]').forEach(function (touche) {
      var glyphe = touche.querySelector('.clavier__glyphe--' + couche[rang] + '[data-slot]');
      if (!glyphe && rang < 4) glyphe = touche.querySelector('[data-slot="base"]');
      if (glyphe) glyphe.dataset.actif = '';
    });

    accentuerExercice();

    var reel = niveauForce === null ? rang : niveauEffectif();
    Object.keys(noms).forEach(function (identifiant) {
      if (modificateurs[reel].indexOf(noms[identifiant]) === -1) return;
      $$('[data-mod="' + identifiant + '"], [data-mod^="' + identifiant + '-"]').forEach(function (touche) {
        touche.dataset.modActif = '';
      });
    });

    $('[data-mode]').textContent = modificateurs[rang].length
      ? modificateurs[rang].join(' + ') + ' actif' + (modificateurs[rang].length > 1 ? 's' : '')
      : 'Sans modificateur';

    majComparaison(rang);

    if (indiceTouche) consigne();
  }

  function marquerModificateurs(liste) {
    $$('[data-mod-attendu]').forEach(function (mod) { mod.removeAttribute('data-mod-attendu'); });
    Object.keys(noms).forEach(function (identifiant) {
      if (liste.indexOf(noms[identifiant]) === -1) return;
      $$('[data-mod="' + identifiant + '"], [data-mod^="' + identifiant + '-"]').forEach(function (mod) {
        mod.dataset.modAttendu = '';
      });
    });
  }

  function allumer(geste, temps) {
    var temps_ = [];
    if (Array.isArray(geste)) temps_ = [geste];
    else if (geste && geste.direct) temps_ = [[geste.direct]];
    else if (geste && geste.sequence) temps_ = [[geste.sequence.morte], [geste.sequence.base]];
    else if (geste && geste.position) temps_ = [[geste]];
    if (!temps_.length) return 0;

    eteindre();
    var voulu = Math.min(Math.max(Math.floor(temps || 1), 1), temps_.length);
    var presses = [];
    temps_[voulu - 1].forEach(function (touche) {
      var element = $('[data-position="' + touche.position + '"]');
      if (element) element.dataset.attendue = '';
      if (modificateurs[touche.rang]) presses = presses.concat(modificateurs[touche.rang]);
    });
    marquerModificateurs(presses);
    return temps_.length;
  }

  function avecPoint(texte) {
    return /\.$/.test(texte) ? texte : texte + '.';
  }

  function minusculeAttendue() {
    var cible = Array.from(cibleCourante());
    for (var i = etat.saisi.length; i < cible.length; i += 1) {
      var minuscule = cible[i].toLocaleLowerCase('fr');
      if (minuscule === cible[i].toLocaleUpperCase('fr')) continue;
      return cible[i] === minuscule;
    }
    return false;
  }

  function consigne() {
    if (!indiceTouche) return;
    var touche = indiceTouche;
    var caractere = indiceCaractere;
    var nom = moteur.nomTouche(touche.position, touche.rang);
    var aPresser = modificateurs[touche.rang];
    var texte = aPresser.concat([nom]).join(' + ');
    var niv = niveauEffectif();

    if (indiceSequence) {
      var suite = indiceSequence.suite;
      $('[data-indice]').textContent = suite
        ? 'Appuyez sur ' + texte + ', puis sur '
          + avecPoint(modificateurs[suite.rang].concat([moteur.nomTouche(suite.position, suite.rang)]).join(' + '))
        : 'Maintenant, appuyez sur ' + avecPoint(texte);
      marquerModificateurs(aPresser);
      return;
    }

    if (touche.rang & 2) {
      if (niv & 2) aPresser = aPresser.filter(function (mod) { return mod !== 'Verr. Maj.'; });
      $('[data-indice]').textContent = niv & 2
        ? 'Verr. Maj. est actif : appuyez sur ' + avecPoint(nom)
        : (etat.defi === 0 && etat.saisi.length === 0
          ? 'Tapez un É : Verr. Maj., puis la touche é.'
          : 'Activez Verr. Maj., puis appuyez sur ' + avecPoint(nom));
    } else if ((niv & 2) && touche.rang < 2) {
      var pour = caractere === ' ' || caractere === nom ? '' : ' pour ' + caractere;
      if (minusculeAttendue()) {
        aPresser = ['Verr. Maj.'].concat(aPresser);
        $('[data-indice]').textContent = 'Désactivez Verr. Maj., puis appuyez sur ' + avecPoint(texte);
      } else if (moteur.caractere(touche.code, 2) === caractere) {
        aPresser = [];
        $('[data-indice]').textContent = 'Verr. Maj. est actif : appuyez sur ' + avecPoint(nom + pour);
      } else if (moteur.caractere(touche.code, 3) === caractere) {
        aPresser = ['Maj'];
        $('[data-indice]').textContent = 'Verr. Maj. est actif : appuyez sur Maj + ' + avecPoint(nom + pour);
      } else {
        aPresser = ['Verr. Maj.'].concat(aPresser);
        $('[data-indice]').textContent = 'Désactivez Verr. Maj., puis appuyez sur ' + avecPoint(texte);
      }
    } else {
      $('[data-indice]').textContent = 'Appuyez sur ' + avecPoint(texte);
    }
    marquerModificateurs(aPresser);
  }

  function accentuerExercice() {
    $$('[data-exercice]').forEach(function (glyphe) { glyphe.removeAttribute('data-exercice'); });
    if (etat.vue !== 'parcours' || etat.ecran !== 'parcours') return;
    var attendus = defiCourant().caracteres.toLocaleLowerCase('fr');
    $$('.clavier__glyphe[data-slot]').forEach(function (glyphe) {
      if (glyphe.textContent.length === 1
          && attendus.indexOf(glyphe.textContent.toLocaleLowerCase('fr')) !== -1) {
        glyphe.dataset.exercice = '';
      }
    });
  }

  function indice(forcer) {
    effacerIndice();
    if (!moteur || etat.vue !== 'parcours' || etat.ecran !== 'parcours') return;

    var caractere = Array.from(cibleCourante())[etat.saisi.length];
    if (!caractere) return;
    var geste = moteur.trouverGeste(caractere, defiCourant().gestes);
    if (!geste) return;

    var deuxieme = Boolean(geste.sequence) && etat.morte === geste.sequence.dk;
    var touche = geste.direct || (deuxieme ? geste.sequence.base : geste.sequence.morte);
    var capsAEteindre = Boolean(geste.direct) && (niveauEffectif() & 2) !== 0
      && touche.rang < 2 && minusculeAttendue();
    var immediat = forcer || capsAEteindre
      || caractere === ' '
      || defiCourant().caracteres.indexOf(caractere) !== -1
      || etat.saisi.length === 0;

    var montrer = function () {
      var element = $('[data-position="' + touche.position + '"]');
      if (element) element.dataset.attendue = '';
      indiceTouche = touche;
      indiceCaractere = caractere;
      indiceSequence = geste.sequence
        ? { suite: deuxieme ? null : geste.sequence.base }
        : null;
      consigne();
      if (!immediat) {
        minuteur = setTimeout(function () {
          effacerIndice();
          $('[data-indice]').textContent = '';
        }, 3500);
      }
    };

    if (immediat) {
      montrer();
    } else {
      $('[data-indice]').textContent = '';
      minuteur = setTimeout(montrer, 2500);
    }
  }

  function dessinerMiroir() {
    var cibleMiroir = $('[data-miroir]');
    var habitudes = $('[data-habitudes]');
    if (!cibleMiroir) return;

    cibleMiroir.replaceChildren();
    if (!etat.miroir.length) {
      cibleMiroir.textContent = 'Tapez ou cliquez une touche pour voir la différence en direct.';
    } else {
      etat.miroir.forEach(function (item) {
        var span = document.createElement('span');
        span.dataset.diff = item.identique ? 'meme' : (item.vide ? 'vide' : 'ecart');
        span.textContent = item.texte;
        cibleMiroir.appendChild(span);
      });
    }

    if (habitudes) {
      if (etat.totalFrappes >= 3) {
        var pct = Math.round((etat.frappesIdentiques / etat.totalFrappes) * 100);
        habitudes.textContent = etat.frappesIdentiques + '/' + etat.totalFrappes
          + ' touches identiques (' + pct + ' %)'
          + (etat.gains.size ? ' · ' + etat.gains.size + ' gain' + (etat.gains.size > 1 ? 's' : '') : '');
        habitudes.hidden = false;
      } else {
        habitudes.hidden = true;
      }
    }
  }

  function dessinerLigne() {
    var ligne = $('[data-ligne]');
    ligne.replaceChildren();
    Array.from(cibleCourante()).forEach(function (caractere, index) {
      var span = document.createElement('span');
      var saisi = etat.saisi[index];
      span.dataset.etat = saisi
        ? (saisi === caractere ? 'juste' : 'erreur')
        : (index === etat.saisi.length ? 'attendu' : 'a-taper');
      span.textContent = saisi || caractere;
      ligne.append(span);
    });
    zone.setAttribute('aria-label',
      'À écrire : ' + cibleCourante() + '. Saisi : ' + (etat.saisi.join('') || 'rien'));
    dessinerMiroir();
    return etat.saisi.join('') === cibleCourante();
  }

  function majRubanDefis() {
    var nbFaits = Object.keys(etat.valides).length;
    $$('[data-defi]').forEach(function (bouton) {
      var id = bouton.dataset.defi;
      var actif = etat.vue === 'parcours' && etat.ecran === 'parcours' && defiCourant().id === id;
      if (actif) bouton.setAttribute('aria-current', 'step');
      else bouton.removeAttribute('aria-current');
      bouton.toggleAttribute('data-fait', Boolean(etat.valides[id]));
    });
    var btnBilan = $('[data-action="voir-bilan"].tc__lien--bilan');
    if (btnBilan) {
      btnBilan.hidden = !(etat.vue === 'parcours' && etat.ecran === 'parcours' && nbFaits >= 1);
    }
    var passer = $('[data-action="passer"]');
    if (passer) passer.hidden = !(etat.vue === 'parcours' && etat.ecran === 'parcours');
  }

  function montrerBravo(bravo) {
    $('[data-bravo-titre]').textContent = bravo.titre;
    $('[data-bravo-texte]').textContent = bravo.texte;
    $('[data-bravo]').hidden = false;
  }

  function cacherBravo() { $('[data-bravo]').hidden = true; }
  function cacherNote() { $('[data-note]').hidden = true; }

  function commencerMesure() {
    if (etat.debut) return;
    etat.debut = true;
    mesurer('testeur_debut');
  }

  function mesurer(nom, details) {
    if (window.AGMesure) window.AGMesure.evenement(nom, details);
  }

  function choisirDefi(index, focus) {
    clearTimeout(minuteurSuite);
    minuteurSuite = null;
    etat.defi = Math.max(0, Math.min(DEFIS.length - 1, index));
    etat.saisi = [];
    etat.miroir = [];
    etat.erreurs = 0;
    etat.morte = null;
    etat.morteTrad = null;
    cacherBravo();
    afficher('parcours', focus);
  }

  function reussir() {
    figerIndice();
    var defi = defiCourant();
    etat.valides[defi.id] = true;
    mesurer('testeur_etape', { etape: defi.id });
    montrerBravo(defi.bravo);
    etat.dernier = defi.bravo;
    zone.dataset.reussie = '';
    majRubanDefis();

    var suivantIndex = (etat.defi + 1) < DEFIS.length ? etat.defi + 1 : -1;
    var tousFaits = Object.keys(etat.valides).length === DEFIS.length;
    annoncer(defi.bravo.titre + ' ' + defi.bravo.texte);

    clearTimeout(minuteurSuite);
    minuteurSuite = setTimeout(function () {
      minuteurSuite = null;
      if (tousFaits || suivantIndex === -1) {
        ouvrirBilan();
      } else {
        choisirDefi(suivantIndex, true);
      }
    }, PAUSE_REUSSITE);
  }

  function ouvrirBilan() {
    clearTimeout(minuteurSuite);
    minuteurSuite = null;
    if (etat.vue !== 'parcours') changerVue('parcours');
    afficher('synthese', true);
    if (Object.keys(etat.valides).length > 0 && !etat.fin) {
      etat.fin = true;
      mesurer('testeur_fin');
    }
  }

  function majVisibilite() {
    $$('[data-zone],[data-ecrans],[data-vues]').forEach(function (element) {
      var visible = true;
      if (element.dataset.zone) visible = visible && element.dataset.zone === etat.vue;
      if (element.dataset.ecrans) {
        visible = visible && etat.vue === 'parcours'
          && element.dataset.ecrans.split(' ').indexOf(etat.ecran) !== -1;
      }
      if (element.dataset.vues) visible = visible && element.dataset.vues.split(' ').indexOf(etat.vue) !== -1;
      element.hidden = !visible;
    });
    $$('.tc__outils [data-vue-cible]').forEach(function (bouton) {
      if (etat.vue !== 'parcours' && bouton.dataset.vueCible === etat.vue) {
        bouton.setAttribute('aria-current', 'page');
      } else {
        bouton.removeAttribute('aria-current');
      }
    });
    majRubanDefis();
  }

  function majTitre() {
    var nbFaits = Object.keys(etat.valides).length;
    $('[data-titre]').textContent = etat.vue === 'parcours' && etat.ecran === 'synthese'
      ? (nbFaits > 0 ? TITRE_BILAN : TITRE_BILAN_PASSE)
      : TITRE_PAGE;
  }

  function element(balise, classe, texte) {
    var noeud = document.createElement(balise);
    if (classe) noeud.className = classe;
    if (texte !== undefined) noeud.textContent = texte;
    return noeud;
  }

  function dessinerBilan() {
    var faits = $('[data-bilan-faits]');
    var reste = $('[data-bilan-reste]');
    faits.replaceChildren();
    reste.replaceChildren();

    DEFIS.forEach(function (d, index) {
      var li = element('li');
      if (etat.valides[d.id]) {
        li.dataset.bilanFait = d.id;
        li.append(element('strong', '', d.nom), element('span', '', d.geste));
        faits.append(li);
      } else {
        li.dataset.bilanReste = d.id;
        var btn = element('button', 'tc__bilan-essayer', d.nom);
        btn.type = 'button';
        btn.dataset.bilanDefi = String(index);
        li.append(btn, element('span', '', d.geste));
        reste.append(li);
      }
    });

    $('[data-bilan-faits-titre]').hidden = !faits.children.length;
    faits.hidden = !faits.children.length;
    $('[data-bilan-reste-titre]').hidden = !reste.children.length;
    reste.hidden = !reste.children.length;

    var bilanHab = $('[data-bilan-habitudes]');
    if (bilanHab) {
      if (etat.totalFrappes >= 5) {
        var pct = Math.round((etat.frappesIdentiques / etat.totalFrappes) * 100);
        bilanHab.textContent = 'Mesuré sur votre essai : ' + etat.frappesIdentiques
          + ' touches sur ' + etat.totalFrappes + ' identiques à vos habitudes (' + pct + ' %)'
          + (etat.gains.size ? ', et ' + etat.gains.size + ' nouveaux caractères débloqués (' + Array.from(etat.gains).slice(0, 6).join(' ') + ').' : '.');
        bilanHab.hidden = false;
      } else {
        bilanHab.hidden = true;
      }
    }

    var qr = $('[data-stand-qr]');
    if (qr) qr.hidden = !stand;
  }

  function afficher(ecran, focus) {
    etat.ecran = ecran;
    racine.dataset.ecran = ecran;
    racine.dataset.etape = String(etat.defi + 1);
    effacerIndice();
    relacherAppuyees();
    majVisibilite();
    majTitre();

    if (ecran === 'parcours') {
      var defi = defiCourant();
      $('[data-etape-numero]').textContent = 'Défi ' + (etat.defi + 1) + ' sur ' + DEFIS.length;
      $('[data-etape-titre]').textContent = defi.titre;
      zone.removeAttribute('data-reussie');
      dessinerLigne();
      indice(false);
      if (focus) zone.focus({ preventScroll: true });
    } else if (ecran === 'synthese') {
      var dernier = $('[data-dernier]');
      if (etat.dernier) {
        $('[data-dernier-titre]').textContent = etat.dernier.titre;
        $('[data-dernier-texte]').textContent = etat.dernier.texte;
        dernier.hidden = false;
      } else {
        dernier.hidden = true;
      }
      dessinerBilan();
      if (focus) {
        $('[data-titre]').tabIndex = -1;
        $('[data-titre]').focus({ preventScroll: true });
      }
    }

    accentuerExercice();
    if (ecran !== 'parcours') niveauActif(0);
  }

  function entrerVue(nom, precedent) {
    var definition = vues[nom];
    if (!definition || typeof definition.entrer !== 'function') return;
    definition.entrer({ montage: Testeur.montage(nom), moteur: moteur, vue: nom, precedent: precedent });
  }

  function changerVue(nom) {
    if (VUES.indexOf(nom) === -1) return false;
    if (nom === etat.vue) return nom;
    var precedent = etat.vue;

    if (precedent === 'parcours') {
      if (minuteurSuite !== null) {
        clearTimeout(minuteurSuite);
        minuteurSuite = null;
      }
      effacerIndice();
    } else if (vues[precedent] && typeof vues[precedent].sortir === 'function') {
      vues[precedent].sortir();
    }
    eteindre();
    relacherAppuyees();
    niveauForce = null;
    etat.modsVirtuels = { maj: false, verrmaj: false, altgr: false };

    etat.vue = nom;
    racine.dataset.vue = nom;
    majVisibilite();
    majTitre();

    if (nom === 'parcours') {
      afficher(etat.ecran, true);
    } else {
      accentuerExercice();
      afficherNiveau(niveauEffectif());
      if (moteur) entrerVue(nom, precedent);
    }
    abonnes.slice().forEach(function (rappel) { rappel(nom, precedent); });
    return nom;
  }

  function recommencer() {
    clearTimeout(minuteurSuite);
    minuteurSuite = null;
    etat.valides = {};
    etat.dernier = null;
    etat.fin = false;
    etat.debut = false;
    etat.totalFrappes = 0;
    etat.frappesIdentiques = 0;
    etat.gains = new Set();
    etat.modsVirtuels = { maj: false, verrmaj: false, altgr: false };
    $('[data-note]').hidden = false;
    var rep = $('[data-methode-reponse]');
    if (rep) { rep.textContent = ''; rep.hidden = true; }
    if (etat.vue !== 'parcours') changerVue('parcours');
    choisirDefi(mac ? DEFI_PAR_ID.adresses : 0, true);
    annoncer('Testeur remis à zéro pour le visiteur suivant.');
  }

  /* ── Traitement d'une frappe (clavier physique OU clic sur clavier virtuel) ─ */
  function traiterFrappeParcours(code, niveau) {
    if (minuteurSuite !== null) {
      clearTimeout(minuteurSuite);
      minuteurSuite = null;
      var suivantIndex = (etat.defi + 1) < DEFIS.length ? etat.defi + 1 : -1;
      if (suivantIndex === -1) { ouvrirBilan(); return; }
      choisirDefi(suivantIndex, true);
    }

    var touche = $('[data-position="' + positionParCode[code] + '"]');
    if (touche) touche.dataset.appuyee = '';
    commencerMesure();
    cacherNote();
    cacherBravo();

    var valeur = moteur.caractere(code, niveau);
    if (!valeur) {
      alerter(moteur.texteAbsent(code, niveau), true);
      annoncer($('[data-alerte]').textContent);
      return;
    }

    if (moteur.estMorte(valeur)) {
      etat.morte = valeur;
      etat.morteTrad = moteur.traduireTraditionnel(code, niveau);
      indice(true);
      if (indiceSequence && indiceSequence.suite === null) {
        annoncer($('[data-indice]').textContent);
        return;
      }
      alerter('Touche morte : tapez le caractère à combiner, ou Échap pour annuler.', true);
      annoncer($('[data-alerte]').textContent);
      return;
    }

    var morteAvantTrad = null;
    if (etat.morte) {
      valeur = moteur.composer(etat.morte, valeur);
      morteAvantTrad = etat.morteTrad;
      etat.morte = null;
      etat.morteTrad = null;
      if (moteur.estMorte(valeur)) {
        etat.morte = valeur;
        indice(true);
        return;
      }
    }

    var cibles = Array.from(cibleCourante());
    if (etat.saisi.length >= cibles.length) return;
    var attendu = cibles[etat.saisi.length];
    if (!moteur.equivalent(attendu, valeur, Boolean(defiCourant().strict))) {
      etat.erreurs += 1;
      dessinerLigne();
      var texteFaute = moteur.nommerCaractere(valeur) + ' au lieu de ' + moteur.nommerCaractere(attendu) + '.';
      indice(true);
      alerter(texteFaute);
      annoncer(texteFaute + ' ' + $('[data-indice]').textContent);
      return;
    }

    var comparaison = moteur.comparerTraditionnel(code, niveau, attendu, morteAvantTrad);
    etat.saisi.push(attendu);
    etat.miroir.push(comparaison);
    etat.erreurs = 0;
    etat.totalFrappes += 1;
    if (comparaison.identique) {
      etat.frappesIdentiques += 1;
    } else if (attendu.trim()) {
      etat.gains.add(attendu);
    }

    annoncer(moteur.lireCaractere(attendu) + ' écrit.');
    if (dessinerLigne()) reussir(); else indice(false);
  }

  /* ── Clavier virtuel cliquable (ordinateur) ─────────────────────────────── */
  function cliquerToucheVirtuelle(position) {
    if (!moteur) return;
    var code = moteur.codeDePosition(position);
    if (!code) return;
    var niveau = niveauEffectif();

    if (etat.vue === 'parcours' && etat.ecran === 'parcours') {
      traiterFrappeParcours(code, niveau);
    } else if (vues[etat.vue] && typeof vues[etat.vue].frappe === 'function') {
      var caractere = moteur.caractere(code, niveau) || null;
      vues[etat.vue].frappe({
        type: 'keydown',
        evenement: { key: caractere || code, code: code, preventDefault: function () {}, repeat: false, ctrlKey: false, altKey: Boolean(niveau & 4), metaKey: false, isComposing: false },
        code: code,
        position: position,
        niveau: niveau,
        caractere: caractere,
        morte: Boolean(caractere) && moteur.estMorte(caractere),
        virtuel: true
      });
    }

    /* Flash visuel bref et relâchement des modificateurs ponctuels (Maj/AltGr). */
    var elTouche = $('[data-position="' + position + '"]');
    if (elTouche) {
      elTouche.dataset.appuyee = '';
      setTimeout(function () { elTouche.removeAttribute('data-appuyee'); }, 140);
    }
    if (etat.modsVirtuels.maj || etat.modsVirtuels.altgr) {
      etat.modsVirtuels.maj = false;
      etat.modsVirtuels.altgr = false;
      afficherNiveau(niveauForce === null ? niveauEffectif() : niveauForce);
    }
  }

  function basculerModVirtuel(mod) {
    if (mod.indexOf('maj') === 0) etat.modsVirtuels.maj = !etat.modsVirtuels.maj;
    else if (mod === 'verrmaj') etat.modsVirtuels.verrmaj = !etat.modsVirtuels.verrmaj;
    else if (mod.indexOf('altgr') === 0) etat.modsVirtuels.altgr = !etat.modsVirtuels.altgr;
    afficherNiveau(niveauForce === null ? niveauEffectif() : niveauForce);
  }

  /* ── Événements clic & partage ──────────────────────────────────────────── */
  var ANCIENNES_METHODES = {
    copier: 'Fini le copier-coller : avec AZERTY Global, c’est Verr. Maj. puis é.',
    alt: 'Plus besoin d’Alt 0201 : c’est Verr. Maj. puis é.',
    correcteur: 'Plus besoin d’attendre le correcteur : c’est Verr. Maj. puis é.',
    verrmaj: 'Votre geste habituel : AZERTY Global le garde.',
    sans: 'Plus besoin d’y renoncer : en français, les majuscules gardent leurs accents.'
  };

  racine.addEventListener('click', async function (evenement) {
    var defiBtn = evenement.target.closest('[data-defi]');
    if (defiBtn && moteur) {
      var idx = DEFI_PAR_ID[defiBtn.dataset.defi];
      if (idx !== undefined) choisirDefi(idx, true);
      return;
    }

    var bilanDefi = evenement.target.closest('[data-bilan-defi]');
    if (bilanDefi && moteur) {
      choisirDefi(Number(bilanDefi.dataset.bilanDefi), true);
      return;
    }

    var reponse = evenement.target.closest('[data-reponse]');
    if (reponse) {
      var phrase = $('[data-methode-reponse]');
      if (phrase) {
        phrase.textContent = ANCIENNES_METHODES[reponse.dataset.reponse] || '';
        phrase.hidden = false;
      }
      return;
    }

    var actionEl = evenement.target.closest('[data-action]');
    var action = actionEl && actionEl.dataset.action;
    if (!action) return;

    if (action === 'vue') changerVue(actionEl.dataset.vueCible);
    if (action === 'passer') {
      commencerMesure();
      cacherNote();
      if (etat.defi + 1 < DEFIS.length) choisirDefi(etat.defi + 1, true);
      else ouvrirBilan();
    }
    if (action === 'voir-bilan') ouvrirBilan();
    if (action === 'refaire' || action === 'visiteur-suivant') recommencer();
    if (action === 'partager' || action === 'partager-mobile') await partager(actionEl);
    if (action === 'stand-complet') Testeur.profilComplet(!complet);
    if (action === 'comparer') {
      etat.comparer = !etat.comparer;
      majComparaison(niveauForce === null ? niveauEffectif() : niveauForce);
      annoncer(etat.comparer
        ? 'Comparaison avec l’AZERTY traditionnel de Windows activée.'
        : 'Comparaison avec l’AZERTY traditionnel de Windows désactivée.');
    }
  });

  async function partager(bouton) {
    var url = 'https://azerty.global/testeur';
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'AZERTY Global',
          text: 'J’ai essayé AZERTY Global, un AZERTY amélioré, gratuit et libre : É, È, À, Ç en majuscules et @ en accès direct. Enfin.',
          url: url
        });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        annoncer('Lien copié.');
        if (bouton) {
          var libelle = bouton.dataset.libelleInitial || bouton.textContent;
          bouton.dataset.libelleInitial = libelle;
          bouton.textContent = 'Lien copié';
          clearTimeout(bouton._minuterieCopie);
          bouton._minuterieCopie = setTimeout(function () { bouton.textContent = libelle; }, 3000);
        }
      } else {
        throw new Error('clipboard indisponible');
      }
    } catch (erreur) {
      if (erreur.name !== 'AbortError') {
        annoncer('Partage indisponible. Le lien est azerty.global/testeur.');
      }
    }
  }

  /* ── Événements clavier physique & clics sur le clavier virtuel ─────────── */
  function niveauDe(evenement) {
    var altRight = !mac && (
      (evenement.type === 'keydown' && evenement.code === 'AltRight')
      || (altRightActif && evenement.altKey)
    );
    return TesteurMoteur.niveau({
      altgr: evenement.getModifierState('AltGraph'),
      altRight: altRight,
      verrmaj: evenement.getModifierState('CapsLock'),
      maj: evenement.shiftKey,
      alt: evenement.altKey,
      ctrl: evenement.ctrlKey
    }, mac);
  }

  function recoder(code) { return TesteurMoteur.recoder(code, mac); }

  function frapperVue(evenement) {
    var niveau = niveauDe(evenement);
    niveauActif(niveau);
    var definition = vues[etat.vue];
    var code = recoder(evenement.code || '');
    var connu = Boolean(evenement.code) && moteur.codeConnu(code);
    var position = connu ? positionParCode[code] : null;
    if (position && evenement.type === 'keydown' && !(definition && definition.appuyees === false)) {
      var touche = $('[data-position="' + position + '"]');
      if (touche) touche.dataset.appuyee = '';
    }
    if (!definition || typeof definition.frappe !== 'function') return;
    var caractere = connu ? moteur.caractere(code, niveau) || null : null;
    definition.frappe({
      type: evenement.type,
      evenement: evenement,
      code: code,
      position: position,
      niveau: niveau,
      caractere: caractere,
      morte: Boolean(caractere) && moteur.estMorte(caractere)
    });
  }

  function frapper(evenement) {
    if (evenement.key === 'Tab' || evenement.metaKey || !moteur) return;
    if (etat.vue !== 'parcours' || etat.ecran !== 'parcours') return;

    if (minuteurSuite !== null) {
      var passe = evenement.key === 'Enter' || evenement.code === 'Space';
      if (evenement.repeat || evenement.key === 'Backspace' || passe) evenement.preventDefault();
      if (evenement.repeat || evenement.key === 'Backspace') return;
      clearTimeout(minuteurSuite);
      minuteurSuite = null;
      if (etat.defi + 1 < DEFIS.length) choisirDefi(etat.defi + 1, true);
      else ouvrirBilan();
      if (passe) return;
    }

    if (evenement.code === 'AltRight') altRightActif = true;
    var niveau = niveauDe(evenement);
    niveauActif(niveau);

    if (evenement.key === 'Escape' && etat.morte) {
      evenement.preventDefault();
      etat.morte = null;
      etat.morteTrad = null;
      indice(false);
      annoncer('Touche morte annulée.');
      return;
    }

    if (evenement.key === 'Backspace') {
      evenement.preventDefault();
      var efface = etat.saisi.pop();
      etat.miroir.pop();
      etat.morte = null;
      etat.morteTrad = null;
      dessinerLigne();
      var attendu = Array.from(cibleCourante())[etat.saisi.length];
      indice(false);
      annoncer(efface
        ? moteur.nommerCaractere(efface) + ' effacé. À écrire : ' + moteur.nommerCaractere(attendu) + '.'
        : 'Rien à effacer.');
      return;
    }
    if (evenement.ctrlKey && !evenement.altKey) return;

    if (evenement.isComposing || evenement.key === 'Process'
        || evenement.key === 'Unidentified' || !evenement.code) {
      if (evenement.repeat) return;
      alerter('Le testeur ne lit pas cette frappe. Tapez sur votre clavier physique ou cliquez les touches.', true);
      annoncer($('[data-alerte]').textContent);
      return;
    }

    var code = recoder(evenement.code);
    if (!moteur.codeConnu(code)) {
      if (evenement.repeat || moteur.toucheSilencieuse(evenement.key)) return;
      alerter('Le testeur ne traite pas cette touche.', true);
      annoncer($('[data-alerte]').textContent);
      return;
    }

    evenement.preventDefault();
    if (evenement.repeat) return;
    traiterFrappeParcours(code, niveauEffectif());
  }

  zone.addEventListener('keydown', frapper);

  document.addEventListener('keydown', function (evenement) {
    if (evenement.code === 'AltRight') altRightActif = true;
    if (!moteur) return;
    var cible = evenement.target;
    if (cible !== document.body && !racine.contains(cible)) return;
    if (cible.closest && cible.closest('a, button, select, summary')) return;
    if (evenement.key === 'Tab' || evenement.metaKey) return;

    if (etat.vue !== 'parcours') {
      frapperVue(evenement);
      return;
    }
    if (evenement.defaultPrevented || etat.ecran === 'synthese') return;
    if (cible === zone || zone.contains(cible)) return;
    if (cible.closest && cible.closest('input, textarea, [contenteditable="true"]')) return;
    if (evenement.ctrlKey && !evenement.altKey) return;
    var cadre = zone.getBoundingClientRect();
    if (cadre.bottom <= 0 || cadre.top >= window.innerHeight) return;
    zone.focus({ preventScroll: true });
    frapper(evenement);
  });

  /* Clic sur le clavier virtuel : tape le caractère ou bascule le modificateur. */
  racine.addEventListener('mousedown', function (evenement) {
    if (evenement.button !== 0) return;
    var touche = evenement.target.closest('.tc__instrument .clavier__touche');
    if (touche && moteur) {
      evenement.preventDefault();
      if (touche.dataset.mod) {
        basculerModVirtuel(touche.dataset.mod);
      } else if (touche.dataset.position) {
        cliquerToucheVirtuelle(touche.dataset.position);
      }
      if (etat.vue === 'parcours' && etat.ecran === 'parcours') zone.focus({ preventScroll: true });
      return;
    }
    if (etat.vue === 'parcours' && etat.ecran === 'parcours'
        && !evenement.target.closest('a, button, input, select, textarea, summary, .tc__retours')
        && evenement.target.closest('.tc__instrument, .tc__exercice')) {
      evenement.preventDefault();
      zone.focus({ preventScroll: true });
    }
  });

  var cadreClavier = $('.clavier-defilement');
  if (cadreClavier) {
    ['tabindex', 'role', 'aria-label'].forEach(function (nom) { cadreClavier.removeAttribute(nom); });
  }
  $$('.tc__instrument .clavier__touche').forEach(function (touche) {
    touche.setAttribute('role', 'button');
    if (!touche.hasAttribute('tabindex')) touche.setAttribute('tabindex', '-1');
    if (touche.dataset.aria) {
      touche.setAttribute('aria-label', touche.dataset.aria);
    } else if (touche.dataset.mod) {
      var libelleMod = touche.querySelector('.clavier__libelle');
      if (libelleMod && libelleMod.textContent.trim()) {
        touche.setAttribute('aria-label', libelleMod.textContent.trim());
      }
    }
  });

  document.addEventListener('keyup', function (evenement) {
    if (evenement.code === 'AltRight') altRightActif = false;
    if (!moteur) return;
    var cible = evenement.target;
    if (cible !== document.body && !racine.contains(cible)) return;
    var touche = $('[data-position="' + positionParCode[recoder(evenement.code)] + '"]');
    if (touche) touche.removeAttribute('data-appuyee');
    if (etat.vue !== 'parcours') frapperVue(evenement);
    else niveauActif(niveauDe(evenement));
  });

  zone.addEventListener('blur', function () {
    altRightActif = false;
    relacherAppuyees();
    niveauActif(etat.niveau & 2);
    $('[data-mode]').textContent = 'Frappe inactive';
  });
  window.addEventListener('blur', function () {
    altRightActif = false;
    relacherAppuyees();
  });

  /* Arrivée depuis une page caractère `?de=<slug>` ou paramètre `?defi=` / `?usage=`. */
  var SLUG_VERS_DEFI = {
    'e-aigu-majuscule': 'majuscules',
    'e-grave-majuscule': 'majuscules',
    'c-cedille-majuscule': 'majuscules',
    'a-grave-majuscule': 'majuscules',
    arobase: 'adresses',
    guillemets: 'documents',
    'e-dans-l-o': 'documents',
    'e-dans-l-a': 'documents',
    'tiret-cadratin': 'documents',
    crochets: 'code',
    accolades: 'code'
  };

  try {
    var reponses = await Promise.all(
      ['/tester/azerty-global.json', '/data/AZERTY Global.json', '/data/AZERTY Traditionnel.json']
        .map(async function (url) {
          var reponse = await fetch(url + suffixeVersion);
          if (!reponse.ok) throw new Error(url);
          return reponse.json();
        })
    );

    moteur = TesteurMoteur.creer({
      table: reponses[0],
      canonique: reponses[1],
      traditionnel: reponses[2],
      mac: mac
    });
    modificateurs = moteur.modificateurs;
    noms = moteur.noms;
    parPosition = moteur.parPosition;
    positionParCode = moteur.positionParCode;
    Testeur.moteur = moteur;

    installerToggleComparaison();
    poserLegendes();
    niveauActif(0);

    var barreStand = $('[data-stand-barre]');
    if (barreStand) {
      barreStand.hidden = !stand;
      if (stand) racine.dataset.stand = 'true';
      var btnStandComplet = $('[data-action="stand-complet"]');
      if (btnStandComplet) btnStandComplet.setAttribute('aria-pressed', complet ? 'true' : 'false');
    }

    var defiDemande = parametres.get('defi') || parametres.get('usage')
      || (parametres.get('profil') === 'dev' ? 'code' : null)
      || SLUG_VERS_DEFI[parametres.get('de') || ''] || null;
    var ecranDemande = parametres.get('ecran');
    var etapeNum = Number(parametres.get('etape') || 0);
    var etroit = Boolean(window.matchMedia && window.matchMedia('(max-width: 767px)').matches);

    if (defiDemande && DEFI_PAR_ID[defiDemande] !== undefined) {
      etat.defi = DEFI_PAR_ID[defiDemande];
    } else if (etapeNum >= 1 && etapeNum <= DEFIS.length) {
      etat.defi = etapeNum - 1;
    }

    if (tactile || (etroit && !ecranDemande && !defiDemande)) {
      changerVue('recherche');
    } else if (ecranDemande === 'synthese') {
      etat.valides = { majuscules: true, adresses: true, documents: true };
      afficher('synthese', false);
    } else {
      afficher('parcours', Boolean(parametres.get('de')));
      if (parametres.get('de')) commencerMesure();
    }

    var vueDemandee = parametres.get('vue');
    if (!tactile && (vueDemandee === 'libre' || vueDemandee === 'recherche')) changerVue(vueDemandee);

    if (!tactile && window.matchMedia) {
      var mqEtroit = window.matchMedia('(max-width: 767px)');
      var surEtroit = function (e) {
        if (e.matches && etat.vue !== 'recherche') changerVue('recherche');
      };
      if (mqEtroit.addEventListener) mqEtroit.addEventListener('change', surEtroit);
    }

    racine.dataset.ready = 'true';
    resoudrePret(moteur);
  } catch (erreur) {
    var message = $('[data-sous-titre]');
    message.textContent = 'Le clavier n’a pas pu être chargé. Rechargez la page pour réessayer.';
    message.hidden = false;
    annoncer('Chargement du clavier impossible.');
    console.error(erreur);
  }
})();
