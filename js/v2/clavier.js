/* Refonte — composant clavier v2.
   Contrat : operations/refonte-site/2026-08-29-decisions-composant-clavier-et-guide.md §1.

   Trois rôles, aucun autre :
     - basculer la couche affichée (le CSS fait le reste, ce script ne touche
       qu'un attribut) ;
     - piloter le parcours « Ce qui change » étape par étape ;
     - ouvrir le plein écran et lancer l'impression.

   Le composant est une visualisation, pas un exercice : aucun événement
   clavier n'est écouté sur le dessin (décision 9). Les états CSS existent pour
   que le testeur v2 s'y branche plus tard sans refonte.

   Sans ce script la page reste complète : le clavier rend la vue synthèse, les
   six étapes se lisent à la suite, et les deux boutons qui en dépendent
   restent cachés. */

(function () {
  "use strict";

  /* ——— Langue ———
     /en/guide porte le même composant en anglais (QCM d'Antoine du
     2026-10-10) : la langue se lit sur <html lang>, comme la visionneuse
     (js/v2/visionneuse.js). Les noms gravés (data-nom, data-frappe,
     data-aria) arrivent déjà traduits du build (src/_data/clavierEn.js) ;
     ce script ne traduit que ce qu'il écrit lui-même. */
  var EN = (document.documentElement.lang || "fr").slice(0, 2) === "en";
  var T = EN ? {
    vueInteractive: function (couche) { return "AZERTY Global keyboard, “" + couche + "” view. Arrow keys move from one key to the next."; },
    vueImage: function (couche) {
      return "AZERTY Global keyboard, full ISO block, “" + couche + "” view. " +
        "The details are in the legend, the explanations and the memo that come with this image.";
    },
    clavierInteractif: "AZERTY Global keyboard. Arrow keys move from one key to the next; each key says what it types, layer by layer.",
    etape: function (rang, total, titre) { return "Step " + rang + " of " + total + ": " + titre; },
    compteur: function (rang, total, titre) { return "Step " + rang + " of " + total + ": " + titre; },
    accesDirect: "Direct access",
    puisLaLettre: " then the letter",
    puisUneTouche: " then a key",
    chiffre: "Digit",
    majuscule: function (texte) { return "Capital " + texte + ": "; },
    touche: function (nom) { return "Key " + nom; },
    toucheDetail: function (nom, detail) { return "Key " + nom + ": " + detail; },
    puis: "then ",
    voirCombinaisons: function (n) { return "See the " + n + " combinations"; },
    voirCombinaisonsLu: function (n, nom) { return "See the " + n + " combinations of the " + nomEnPhrase(nom) + " dead key"; },
    combinaisonsDe: function (nom) { return "Combinations of the " + nomEnPhrase(nom) + " dead key"; },
    fermer: "Close",
    toucheMorte: "Dead key",
    toucheMorteMinuscule: "dead key",
    puisToucheIndiquee: ", then the key shown:",
    puisLaTouche: ", then the key",
    espace: "Space",
    tableIndisponible: "The table could not load.",
    laToucheMorte: "the dead key",
    aucuneCombinaison: "no combination",
    revenir: "Back to the keyboard",
    lus: { base: "", maj: " with Shift", altgr: " with AltGr", majaltgr: " with AltGr and Shift" },
    separateurLu: "; ",
    guillemets: function (texte) { return "“" + texte + "”"; },
    essaiIndisponible: "The trial could not load. The tester is still available.",
    aucunCaractere: "This combination types no character.",
    ecrit: function (texte) { return "AZERTY Global types " + texte + "."; },
    ecritEtActuel: function (produit, natif) { return "AZERTY Global types " + produit + "; your current keyboard would type " + natif + "."; },
    mortesSansCombinaison: "These two dead keys do not combine: their accents are typed on their own.",
    tapezUneLettre: function (nom) { return nom + ": now type a letter."; },
    invisible: "invisible character",
    caractereCode: function (code) { return "Character " + code; },
    aucunResultat: "No character matches. Try another name, or paste the character.",
    premiers: function (total, n) { return total + " characters match; here are the first " + n + ". Type more of the name to narrow the list."; },
    trouves: function (n) { return n + (n > 1 ? " characters found." : " character found."); },
    mortesTrouvees: function (n) { return n + (n > 1 ? " dead keys found." : " dead key found."); },
    puisVirgule: ", then ",
    rechercheIndisponible: "Search could not load.",
    traditionnel: "The same keyboard engraved in traditional AZERTY. The circled keys change with AZERTY Global.",
    global: "AZERTY Global keyboard. The circled keys differ from traditional AZERTY.",
    verrMaj: "Caps Lock",
    maj: "Shift"
  } : {
    vueInteractive: function (couche) { return "Clavier AZERTY Global, vue « " + couche + " ». Les flèches passent d’une touche à l’autre."; },
    vueImage: function (couche) {
      return "Clavier AZERTY Global, bloc ISO complet, vue « " + couche + " ». " +
        "Le détail se lit dans la légende, les explications et le mémo qui accompagnent cette image.";
    },
    clavierInteractif: "Clavier AZERTY Global. Les flèches passent d’une touche à l’autre ; chaque touche dit ce qu’elle produit, couche par couche.",
    etape: function (rang, total, titre) { return "Étape " + rang + " sur " + total + " : " + titre; },
    compteur: function (rang, total, titre) { return "Étape " + rang + " sur " + total + " — " + titre; },
    accesDirect: "Accès direct",
    puisLaLettre: " puis la lettre",
    puisUneTouche: " puis une touche",
    chiffre: "Chiffre",
    majuscule: function (texte) { return "Majuscule " + texte + " : "; },
    touche: function (nom) { return "Touche " + nom; },
    toucheDetail: function (nom, detail) { return "Touche " + nom + " : " + detail; },
    puis: "puis ",
    voirCombinaisons: function (n) { return "Voir les " + n + " combinaisons"; },
    voirCombinaisonsLu: function (n, nom) { return "Voir les " + n + " combinaisons de la touche morte " + (nom || "").toLowerCase(); },
    combinaisonsDe: function (nom) { return "Combinaisons de la touche morte " + (nom || "").toLowerCase(); },
    fermer: "Fermer",
    toucheMorte: "Touche morte",
    toucheMorteMinuscule: "touche morte",
    puisToucheIndiquee: ", puis la touche indiquée :",
    puisLaTouche: ", puis la touche",
    espace: "Espace",
    tableIndisponible: "La table ne peut pas se charger.",
    laToucheMorte: "la touche morte",
    aucuneCombinaison: "aucune combinaison",
    revenir: "Revenir au clavier",
    lus: { base: "", maj: " avec Maj", altgr: " avec AltGr", majaltgr: " avec AltGr et Maj" },
    separateurLu: " ; ",
    guillemets: function (texte) { return "« " + texte + " »"; },
    essaiIndisponible: "L’essai ne peut pas se charger. Le testeur reste disponible.",
    aucunCaractere: "Cette combinaison ne donne aucun caractère.",
    ecrit: function (texte) { return "AZERTY Global écrit " + texte + "."; },
    ecritEtActuel: function (produit, natif) { return "AZERTY Global écrit " + produit + " ; votre clavier actuel écrirait " + natif + "."; },
    mortesSansCombinaison: "Ces deux touches mortes ne se combinent pas : leurs accents s’écrivent seuls.",
    tapezUneLettre: function (nom) { return nom + " : tapez maintenant une lettre."; },
    invisible: "caractère invisible",
    caractereCode: function (code) { return "Caractère " + code; },
    aucunResultat: "Aucun caractère ne correspond. Essayez un autre nom, ou collez le caractère.",
    premiers: function (total, n) { return total + " caractères correspondent, voici les " + n + " premiers. Précisez le nom pour affiner."; },
    trouves: function (n) { return n + (n > 1 ? " caractères trouvés." : " caractère trouvé."); },
    puisVirgule: ", puis ",
    rechercheIndisponible: "La recherche ne peut pas se charger.",
    traditionnel: "Le même clavier gravé en AZERTY traditionnel. Les touches cerclées changent avec AZERTY Global.",
    global: "Clavier AZERTY Global. Les touches cerclées changent par rapport à l’AZERTY traditionnel.",
    verrMaj: "Verr. Maj.",
    maj: "Maj"
  };

  /* Un nom de touche morte au fil d'une phrase anglaise : « the acute accent
     dead key », mais « the Greek alphabet dead key ». */
  function nomEnPhrase(nom) {
    nom = nom || "";
    if (/^(Greek|Cyrillic|Latin)\b/.test(nom)) return nom;
    return nom.charAt(0).toLowerCase() + nom.slice(1);
  }

  /* Une frappe qui commence par le verrouillage majuscule (« Verr. Maj.|é »,
     « Caps Lock|é »). */
  function parVerrMaj(frappe) {
    return (frappe || "").indexOf(T.verrMaj) === 0;
  }

  /* ——— Vue d'un clavier ——— */

  function appliquerCouche(clavier, couche, libelle) {
    if (!clavier) return;
    /* Tout changement de couche rend le dessin gravé d'une table. */
    quitterTable(clavier, false);
    clavier.setAttribute("data-couche", couche);
    /* Un clavier rendu interactif se parcourt touche par touche : son nom le
       dit, au lieu de renvoyer au texte comme une image. */
    clavier.setAttribute(
      "aria-label",
      clavier.hasAttribute("data-interactif") ? T.vueInteractive(libelle) : T.vueImage(libelle)
    );
    if (typeof fermer === "function") fermer();
    suivreReglage(clavier, couche);
    synchroniserOnglets(clavier, couche);
  }

  /* Les onglets de couche disent toujours la couche dessinée : une recherche
     ou l'essai qui la changent déplacent aussi l'onglet sélectionné. L'onglet
     « AltGr » restait sélectionné sur un dessin en Maj (critique du
     2026-10-02). Le focus ne bouge pas. */
  function synchroniserOnglets(clavier, couche) {
    var listes = [];
    var enPage = clavier.id && document.querySelector('[data-clavier-onglets="' + clavier.id + '"]');
    if (enPage) listes.push(enPage);
    var dialogue = clavier.closest("dialog");
    if (dialogue) listes.push(dialogue);
    listes.forEach(function (liste) {
      var onglets = Array.prototype.slice.call(liste.querySelectorAll("[data-couche-cible]"));
      var cible = onglets.filter(function (onglet) { return onglet.getAttribute("data-couche-cible") === couche; })[0];
      if (!cible) return;
      onglets.forEach(function (onglet) {
        onglet.setAttribute("aria-selected", onglet === cible ? "true" : "false");
        onglet.tabIndex = onglet === cible ? 0 : -1;
      });
      var panneau = liste.querySelector("[role='tabpanel']");
      if (panneau && cible.id) panneau.setAttribute("aria-labelledby", cible.id);
    });
  }

  /* Un clavier réglé pour une page (bulle ouverte, touches mises en avant)
     ne vaut que dans sa couche : sur un autre onglet, ou pendant l'essai
     quand Maj ou AltGr sont tenus, la bulle se masque et le surlignage
     s'éteint ; ils reviennent avec la couche du réglage. Sans cela, la
     touche É restait surlignée sous « ◌̋ » et la bulle disait encore « É »
     (critique du 2026-10-01). */
  function suivreReglage(clavier, couche) {
    var reglee = clavier.getAttribute("data-couche-reglage");
    if (!reglee) return;
    if (couche !== reglee) {
      if (clavier.hasAttribute("data-hors-reglage")) return;
      clavier.setAttribute("data-hors-reglage", "");
      var zone = [];
      var marques = {};
      Array.prototype.forEach.call(clavier.querySelectorAll('.clavier__touche[data-etat="surlignee"]'), function (t) {
        var position = t.getAttribute("data-position");
        zone.push(position);
        if (t.getAttribute("data-marque-etape")) marques[position] = t.getAttribute("data-marque-etape");
      });
      clavier.zoneReglage = { positions: zone, marques: marques };
      surligner(clavier, null);
    } else if (clavier.hasAttribute("data-hors-reglage")) {
      clavier.removeAttribute("data-hors-reglage");
      var gardee = clavier.zoneReglage;
      if (gardee && gardee.positions.length) surligner(clavier, gardee.positions, gardee.marques);
    }
  }

  /* Les modificateurs ne s'atténuent jamais : leur état enfoncé fait partie de
     l'explication (« Verr. maj puis é »). Seules les touches à caractères
     portent l'atténuation. */
  /* `marques` est une table position → marque valable pour cette étape seule.
     Elle existe parce que la marque d'une touche vaut pour la touche entière :
     à l'étape des symboles de programmation, le circonflexe et le dièse sont
     des ajouts posés sur des touches dont la gravure a changé pour une autre
     raison. Sans surcharge, l'étape peindrait « emplacement modifié ». */
  function surligner(clavier, positions, marques) {
    var touches = clavier.querySelectorAll(".clavier__touche--car");
    Array.prototype.forEach.call(touches, function (touche) {
      touche.removeAttribute("data-marque-etape");
      if (!positions) {
        touche.removeAttribute("data-etat");
        return;
      }
      var position = touche.getAttribute("data-position");
      var dedans = position && positions.indexOf(position) !== -1;
      touche.setAttribute("data-etat", dedans ? "surlignee" : "attenuee");
      if (dedans && marques && marques[position]) {
        touche.setAttribute("data-marque-etape", marques[position]);
      }
    });
  }

  /* « B09:ajoutee B07:ajoutee » → { B09: "ajoutee", B07: "ajoutee" } */
  function lireMarques(etape) {
    var table = {};
    (etape.getAttribute("data-marques") || "").split(" ").forEach(function (paire) {
      var morceaux = paire.split(":");
      if (morceaux.length === 2) table[morceaux[0]] = morceaux[1];
    });
    return table;
  }

  /* En mobile, le clavier défile dans son cadre (A002) : sans aide, les
     touches d'une étape pouvaient rester hors champ (Ç et À à l'étape 1, [ ]
     à l'étape 4, ù à l'étape 5 — GU-04). On centre l'étendue des touches
     surlignées, seulement si elle sort du cadre ; plus large que le cadre, on
     cale sur la première touche changée. ⛔ Pas de scrollIntoView : il ferait
     aussi défiler la page. Seul le conteneur bouge. */
  var mouvementReduit = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  /* `doux` : seulement pour un geste du visiteur (étape suivante, choix d'un
     résultat). Au chargement le cadre se cale d'un coup : un défilement
     animé est un mouvement au chargement (critique du 2026-10-01).
     `premiere` : la touche à presser en premier, qui reste dans le cadre
     quand toutes ne tiennent pas. */
  function montrerTouchesChangees(clavier, doux, premiere) {
    var cadre = clavier.closest(".clavier-defilement");
    if (!cadre || cadre.scrollWidth <= cadre.clientWidth) return;
    var touches = clavier.querySelectorAll('.clavier__touche[data-etat="surlignee"]');
    var bulle = clavier.querySelector(".clavier-bulle--epinglee");
    if (bulle && (bulle.hidden || getComputedStyle(bulle).visibility === "hidden")) bulle = null;
    if (!touches.length && !bulle) return;

    var repere = cadre.getBoundingClientRect().left + cadre.clientLeft - cadre.scrollLeft;
    var debut = Infinity;
    var fin = -Infinity;
    Array.prototype.forEach.call(touches, function (touche) {
      var rect = touche.getBoundingClientRect();
      debut = Math.min(debut, rect.left - repere);
      fin = Math.max(fin, rect.right - repere);
    });

    /* La bulle ouverte au chargement est la réponse de la page : le cadre se
       cale sur les touches et sur elle ensemble. Sur /dev à 390 px, le
       centrage des seules touches coupait « { » de 49 px à gauche. Une bulle
       masquée (une autre bulle est ouverte, ou la couche n'est plus celle du
       réglage) ne compte pas. */
    var largeur = cadre.clientWidth;
    var bulleDebut = Infinity;
    var bulleFin = -Infinity;
    if (bulle) {
      var rectBulle = bulle.getBoundingClientRect();
      bulleDebut = rectBulle.left - repere;
      bulleFin = rectBulle.right - repere;

      /* Centrée sur sa touche, elle peut dépasser l'étendue des touches au
         point de rendre l'ensemble plus large que le cadre. Calée sur un bord
         de sa touche, comme près des côtés du clavier, elle y rentre. */
      var ancre = clavier.querySelector('.clavier__touche[data-position="' + bulle.getAttribute("data-ancre") + '"]');
      var etendueCentree = Math.max(fin, bulleFin) - Math.min(debut, bulleDebut);
      if (ancre && bulle.getAttribute("data-cote") === "centre" && etendueCentree > largeur) {
        var rectAncre = ancre.getBoundingClientRect();
        var largeurBulle = bulleFin - bulleDebut;
        var bordGauche = rectAncre.left - repere;
        var bordDroit = rectAncre.right - repere;
        var etendueGauche = Math.max(fin, bordGauche + largeurBulle) - Math.min(debut, bordGauche);
        var etendueDroite = Math.max(fin, bordDroit) - Math.min(debut, bordDroit - largeurBulle);
        if (Math.min(etendueGauche, etendueDroite) < etendueCentree) {
          bulle.setAttribute("data-cote", etendueGauche <= etendueDroite ? "gauche" : "droite");
          rectBulle = bulle.getBoundingClientRect();
          bulleDebut = rectBulle.left - repere;
          bulleFin = rectBulle.right - repere;
        }
      }
    }
    var etendueDebut = Math.min(debut, bulleDebut);
    var etendueFin = Math.max(fin, bulleFin);

    var visibleDebut = cadre.scrollLeft;
    if (etendueDebut >= visibleDebut && etendueFin <= visibleDebut + largeur) return;

    /* « Première » au sens du défilement : la plus à gauche, là où l'étendue
       commence — pas la première du DOM, qui suit l'ordre des rangées. */
    var cible;
    if (etendueFin - etendueDebut <= largeur) {
      cible = (etendueDebut + etendueFin) / 2 - largeur / 2;
    } else {
      cible = fin - debut > largeur ? debut : (debut + fin) / 2 - largeur / 2;
      if (bulle) cible = Math.max(bulleFin + 8 - largeur, Math.min(bulleDebut - 8, cible));
      else if (premiere) {
        var rectPremiere = premiere.getBoundingClientRect();
        cible = Math.max(rectPremiere.right - repere + 8 - largeur, Math.min(rectPremiere.left - repere - 8, cible));
      }
    }
    var maximum = cadre.scrollWidth - largeur;
    cadre.scrollTo({
      left: Math.max(0, Math.min(maximum, Math.round(cible))),
      behavior: doux && !(mouvementReduit && mouvementReduit.matches) ? "smooth" : "auto"
    });
  }

  /* ——— Parcours « Ce qui change » ——— */

  function monterParcours(figure) {
    var clavier = figure.querySelector(".clavier");
    var etapes = Array.prototype.slice.call(figure.querySelectorAll(".clavier-parcours__etape"));
    var navigation = figure.querySelector("[data-parcours-navigation]");
    var jalons = figure.querySelector("[data-parcours-jalons]");
    var compteur = figure.querySelector("[data-parcours-compteur]");
    var precedent = figure.querySelector("[data-parcours-precedent]");
    var suivant = figure.querySelector("[data-parcours-suivant]");

    if (!clavier || etapes.length < 2 || !navigation || !jalons) return;

    var courante = 0;
    var boutonsJalons = [];

    /* Les jalons sont déjà posés par le gabarit (clavier.njk) : une liste
       vide au premier rendu grandirait quand ce script les peuplerait, un
       cran plus tard, ce qui pousse Précédent/Suivant vers le bas (retour
       d'Antoine, 2026-09-24). On ne les recrée que si le marquage manque. */
    var existants = Array.prototype.slice.call(jalons.querySelectorAll(".clavier-parcours__jalon"));
    if (existants.length !== etapes.length) {
      jalons.textContent = "";
      existants = etapes.map(function () {
        var element = document.createElement("li");
        var bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "clavier-parcours__jalon";
        element.appendChild(bouton);
        jalons.appendChild(element);
        return bouton;
      });
    }
    existants.forEach(function (bouton, index) {
      bouton.textContent = String(index + 1);
      bouton.setAttribute("aria-label", T.etape(index + 1, etapes.length, titreDe(etapes[index])));
      bouton.addEventListener("click", function () {
        aller(index, true);
      });
      boutonsJalons.push(bouton);
    });

    function titreDe(etape) {
      var titre = etape.querySelector(".clavier-parcours__titre");
      return titre ? titre.textContent.replace(/^\d+\.\s*/, "") : "";
    }

    function aller(index, focusEtape) {
      /* Le fondu ne vaut que le temps d'un changement d'étape voulu par le
         visiteur. Posé en permanence, il animait aussi le passage du système
         en sombre, qui arrive sans prévenir : une image à 2,19:1 sur les
         libellés (critique du 2026-10-02). */
      if (focusEtape) {
        figure.setAttribute("data-en-transition", "");
        clearTimeout(figure.finTransition);
        figure.finTransition = setTimeout(function () { figure.removeAttribute("data-en-transition"); }, 400);
      }
      courante = (index + etapes.length) % etapes.length;
      etapes.forEach(function (etape, rang) {
        var actif = rang === courante;
        etape.hidden = !actif;
        if (actif) etape.setAttribute("aria-current", "step");
        else etape.removeAttribute("aria-current");
      });
      boutonsJalons.forEach(function (bouton, rang) {
        bouton.setAttribute("aria-current", rang === courante ? "step" : "false");
      });

      var etape = etapes[courante];
      var couche = etape.getAttribute("data-couche") || "base";
      appliquerCouche(clavier, couche, libelleCouche(couche));
      /* Les touches mortes ne se distinguent qu'à l'étape qui en parle : sinon
         une touche surlignée pour tout autre chose s'annoncerait « morte »
         pour un caractère dont l'étape ne dit rien. */
      if (etape.hasAttribute("data-mortes-distinguees")) {
        clavier.setAttribute("data-mortes", "distinguees");
      } else {
        clavier.removeAttribute("data-mortes");
      }
      surligner(
        clavier,
        (etape.getAttribute("data-positions") || "").split(" ").filter(Boolean),
        lireMarques(etape)
      );
      montrerTouchesChangees(clavier, focusEtape);

      if (compteur) {
        compteur.textContent = T.compteur(courante + 1, etapes.length, titreDe(etape));
      }
      if (focusEtape) {
        var titre = etape.querySelector(".clavier-parcours__titre");
        if (titre) {
          titre.setAttribute("tabindex", "-1");
          titre.focus();
        }
      }
    }

    if (precedent) precedent.addEventListener("click", function () { aller(courante - 1, true); });
    if (suivant) suivant.addEventListener("click", function () { aller(courante + 1, true); });

    figure.setAttribute("data-pilote", "");
    navigation.hidden = false;
    if (compteur) compteur.hidden = false;
    aller(0, false);
  }

  /* Le libellé lisible d'une couche vient des onglets du plein écran, seul
     endroit où il est écrit. Repli sur l'identifiant si la page n'a pas de
     plein écran. */
  var LIBELLES = {};
  Array.prototype.forEach.call(document.querySelectorAll("[data-couche-cible]"), function (onglet) {
    LIBELLES[onglet.getAttribute("data-couche-cible")] = onglet.textContent.trim();
  });

  function libelleCouche(couche) {
    return LIBELLES[couche] || couche;
  }

  /* ——— Plein écran : onglets de couches ——— */

  function monterPleinEcran(dialogue) {
    var onglets = Array.prototype.slice.call(dialogue.querySelectorAll("[data-couche-cible]"));
    var clavier = dialogue.querySelector(".clavier");
    var panneau = dialogue.querySelector("[role='tabpanel']");
    if (!onglets.length || !clavier) return;

    /* Une table gravée : le premier Échap la retire, le second ferme. */
    dialogue.addEventListener("cancel", function (evenement) {
      if (!clavier.hasAttribute("data-table-morte")) return;
      evenement.preventDefault();
      quitterTable(clavier, true);
    });
    dialogue.addEventListener("close", function () { quitterTable(clavier, false); });

    function activer(couche, prendreLeFocus) {
      onglets.forEach(function (onglet) {
        var actif = onglet.getAttribute("data-couche-cible") === couche;
        onglet.setAttribute("aria-selected", actif ? "true" : "false");
        onglet.tabIndex = actif ? 0 : -1;
        if (actif) {
          if (panneau) panneau.setAttribute("aria-labelledby", onglet.id);
          if (prendreLeFocus) onglet.focus();
        }
      });
      clavier.coucheChoisie = couche;
      appliquerCouche(clavier, couche, libelleCouche(couche));
      surligner(clavier, null);
    }

    onglets.forEach(function (onglet, index) {
      onglet.addEventListener("click", function () {
        activer(onglet.getAttribute("data-couche-cible"), false);
      });
      onglet.addEventListener("keydown", function (evenement) {
        var pas = evenement.key === "ArrowRight" ? 1 : evenement.key === "ArrowLeft" ? -1 : 0;
        if (!pas) return;
        evenement.preventDefault();
        var cible = onglets[(index + pas + onglets.length) % onglets.length];
        activer(cible.getAttribute("data-couche-cible"), true);
      });
    });
  }

  /* ——— Ouverture, impression ——— */

  /* Un lien d'ouverture ou d'impression (bouton du héros de l'accueil, rangée
     de l'aide-mémoire) mène sans script à /guide ou au PDF. Avec le script, il
     devient un bouton de même allure à la même place : rien ne se décale au
     chargement, alors qu'un bouton caché puis révélé abaissait la page de 60 px
     à 390 (critique du 2026-10-02), et de 44 à 100 px à l'arrivée par une
     ancre (critique du 2026-10-03). L'ouverture demande les dialogs. */
  function enBouton(lien, attribut) {
    var bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = lien.className;
    bouton.setAttribute(attribut, lien.getAttribute(attribut));
    /* La mesure (data-mesure, data-mesure-*) suit le lien sur son bouton. */
    Array.prototype.forEach.call(lien.attributes, function (attr) {
      if (attr.name.indexOf("data-mesure") === 0) bouton.setAttribute(attr.name, attr.value);
    });
    while (lien.firstChild) bouton.appendChild(lien.firstChild);
    lien.parentNode.replaceChild(bouton, lien);
  }
  if (typeof HTMLDialogElement !== "undefined") {
    Array.prototype.forEach.call(document.querySelectorAll("a[data-clavier-ouvrir]"), function (lien) {
      enBouton(lien, "data-clavier-ouvrir");
    });
  }
  /* L'impression demande la feuille A4 dans la page (/guide). Ailleurs (/),
     le lien garde le PDF, qui porte la même chose. */
  if (document.querySelector(".feuille-impression")) {
    Array.prototype.forEach.call(document.querySelectorAll("a[data-clavier-imprimer]"), function (lien) {
      enBouton(lien, "data-clavier-imprimer");
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-clavier-ouvrir]"), function (bouton) {
    bouton.addEventListener("click", function () {
      var dialogue = document.getElementById(bouton.getAttribute("data-clavier-ouvrir"));
      if (dialogue && dialogue.showModal) dialogue.showModal();
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("button[data-clavier-imprimer]"), function (bouton) {
    bouton.addEventListener("click", function () {
      window.print();
    });
  });

  /* ——— Clavier interactif : infobulle, survol, toucher, clavier ———

     Remplace la bulle de nom du 2026-08-30, qui ne disait qu'un nom et ne
     répondait qu'à la souris. Comme la carte du site v1, jugée meilleure par
     Antoine (2026-10-01) : le caractère, son nom, la frappe en touches
     dessinées et les exemples d'une touche morte ; au survol, au toucher et
     au clavier.

     Une seule bulle par page, en popover : ni le cadre qui défile en mobile,
     ni le dialog plein écran ne la coupent. Elle se rattache au dialog quand
     le clavier y vit, sans quoi le dialog modal la rendrait inerte.

     ⚠️ Le marquage de la bulle est aussi écrit au build pour une bulle ouverte
     au chargement (contenuBulle dans src/_includes/v2/clavier.njk) : toute
     retouche se fait des deux côtés. */

  var COUCHES_GLYPHES = ["base", "maj", "verrmaj", "altgr", "majaltgr"];

  function element(nom, classe, contenu) {
    var e = document.createElement(nom);
    if (classe) e.className = classe;
    if (contenu != null) e.textContent = contenu;
    return e;
  }

  function texte(parent, chaine) {
    parent.appendChild(document.createTextNode(chaine));
  }

  /* « AltGr|1 » → AltGr + 1 en touches dessinées ; vide : accès direct. */
  function frappeDans(parent, morceaux) {
    if (!morceaux) {
      texte(parent, T.accesDirect);
      return;
    }
    morceaux.split("|").forEach(function (morceau, rang) {
      if (rang) texte(parent, " + ");
      parent.appendChild(element("kbd", null, morceau));
    });
  }

  function exemplesDe(glyphe) {
    return (glyphe.getAttribute("data-exemples") || "").split("|").filter(Boolean).map(function (paire) {
      var espace = paire.indexOf(" ");
      return { lettre: paire.slice(0, espace), resultat: paire.slice(espace + 1) };
    });
  }

  function coucheDuGlyphe(glyphe) {
    var trouve = /clavier__glyphe--(base|maj|verrmaj|altgr|majaltgr)(\s|$)/.exec(glyphe.className);
    return trouve ? trouve[1] : null;
  }

  /* Les glyphes de la disposition affichée : la bascule avant / après garde
     dans chaque touche les deux gravures, une seule se montre. */
  function glyphesDe(touche, clavier) {
    var avant = clavier.getAttribute("data-disposition") === "traditionnel";
    return Array.prototype.filter.call(touche.querySelectorAll(".clavier__glyphe"), function (g) {
      return g.classList.contains("clavier__glyphe--avant") === avant;
    });
  }

  function glypheDeCouche(touche, clavier, couche) {
    var liste = glyphesDe(touche, clavier);
    for (var i = 0; i < liste.length; i++) {
      if (coucheDuGlyphe(liste[i]) === couche) return liste[i];
    }
    return null;
  }

  function visible(noeud) {
    return noeud.getClientRects().length > 0;
  }

  /* Un glyphe a quelque chose à dire s'il a un nom ou s'il est mort : une
     lettre ou un chiffre se lisent sur la touche. */
  function parlant(glyphe) {
    return glyphe && (glyphe.hasAttribute("data-nom") || glyphe.getAttribute("data-morte") === "1" ||
      chiffreEnMaj(glyphe));
  }

  /* Un chiffre de la rangée du haut est un caractère de la couche Maj : sa
     bulle apprend la frappe (« Maj + 3 »). Il n'a pas de data-nom, écrit au
     build : un nom là passerait dans la feuille imprimable de /guide et
     désynchroniserait son PDF (retour d'Antoine, 2026-10-11). */
  function chiffreEnMaj(glyphe) {
    return coucheDuGlyphe(glyphe) === "maj" && /^[0-9]$/.test(glyphe.textContent.trim());
  }

  function nomDuGlyphe(glyphe) {
    return glyphe.getAttribute("data-nom") || (chiffreEnMaj(glyphe) ? T.chiffre : "");
  }

  /* Les touches mortes dont la table donne surtout des symboles : la frappe
     suivante n'est pas « la lettre » d'un alphabet (retour d'Antoine,
     2026-10-11). ⚠️ Même liste dans src/_includes/v2/clavier.njk. */
  var MORTES_SYMBOLES = {
    dk_misc_symbols: true,
    dk_scientific: true,
    dk_currencies: true,
    dk_punctuation: true
  };

  function suiteMorte(glyphe) {
    return MORTES_SYMBOLES[glyphe.getAttribute("data-cle")] ? T.puisUneTouche : T.puisLaLettre;
  }

  /* Le glyphe que vise le pointeur : le plus proche parmi ceux que la vue
     montre. Les coins de la vue « Tout » font quelques pixels ; le pointeur
     n'a pas à tomber dessus, la touche entière se partage entre eux. */
  function glypheVise(touche, clavier, x, y) {
    var meilleur = null;
    var distance = Infinity;
    glyphesDe(touche, clavier).forEach(function (g) {
      if (!parlant(g) || !visible(g)) return;
      var r = g.getBoundingClientRect();
      var d = Math.pow(r.left + r.width / 2 - x, 2) + Math.pow(r.top + r.height / 2 - y, 2);
      if (d < distance) {
        distance = d;
        meilleur = g;
      }
    });
    return meilleur;
  }

  /* Sans pointeur (focus clavier) : le glyphe de la couche affichée, ou en
     vue « Tout » le plus rare d'abord — AltGr, puis la base. */
  function glypheParDefaut(touche, clavier) {
    var couche = clavier.getAttribute("data-couche");
    if (couche !== "synthese") {
      var seul = glypheDeCouche(touche, clavier, couche);
      return parlant(seul) ? seul : null;
    }
    var ordre = ["altgr", "base", "majaltgr", "maj"];
    for (var i = 0; i < ordre.length; i++) {
      var g = glypheDeCouche(touche, clavier, ordre[i]);
      if (parlant(g) && visible(g)) return g;
    }
    return null;
  }

  /* Un caractère sans dessin (les espaces de la barre d'espace) : la case
     pointillée de la recherche et de l'explorateur, muette, puisque son nom
     suit. ␣ tombait sur une police du système (critique du 2026-10-02). */
  function caseVide(classe) {
    var vide = element("span", (classe ? classe + " " : "") + "clavier-glyphe-vide");
    vide.setAttribute("aria-hidden", "true");
    return vide;
  }

  /* La cellule du glyphe dans la bulle et la fiche : le texte gravé, ou la
     case d'un invisible. */
  function celluleGlyphe(g, contenu) {
    var cellule = element("span", "clavier-bulle__glyphe");
    if (contenu == null && g.hasAttribute("data-invisible")) cellule.appendChild(caseVide(""));
    else cellule.textContent = contenu == null ? g.textContent : contenu;
    return cellule;
  }

  function remplirCaractere(bulle, touche, g, clavier) {
    var exemples = exemplesDe(g);
    var tete = element("p", "clavier-bulle__tete");
    tete.appendChild(celluleGlyphe(g, exemples.length
      ? exemples.map(function (e) { return e.resultat; }).join(" ")
      : null));
    if (nomDuGlyphe(g)) {
      texte(tete, " ");
      tete.appendChild(element("span", "clavier-bulle__nom", nomDuGlyphe(g)));
    }
    bulle.appendChild(tete);

    var morte = g.getAttribute("data-morte") === "1";
    var ligne = element("p", "clavier-bulle__frappe");
    frappeDans(ligne, g.getAttribute("data-frappe"));
    if (morte) texte(ligne, suiteMorte(g));
    bulle.appendChild(ligne);

    if (morte && g.getAttribute("data-alphabet") === "1") {
      var paires = element("p", "clavier-bulle__paires");
      exemples.forEach(function (e) {
        var paire = element("span", "clavier-bulle__paire");
        paire.appendChild(element("kbd", null, e.lettre));
        texte(paire, " " + e.resultat);
        paires.appendChild(paire);
      });
      bulle.appendChild(paires);
    }

    /* La capitale qui ne se grave pas : É par Verr. Maj. sous é, Æ sous æ. */
    var couche = coucheDuGlyphe(g);
    var autre = null;
    if (couche === "base") {
      var capitale = glypheDeCouche(touche, clavier, "verrmaj");
      var maj = glypheDeCouche(touche, clavier, "maj");
      if (capitale && parVerrMaj(capitale.getAttribute("data-frappe")) &&
          !(maj && maj.textContent === capitale.textContent)) {
        autre = capitale;
      }
    } else if (couche === "altgr" && touche.getAttribute("data-majaltgr-redondante") === "1") {
      autre = glypheDeCouche(touche, clavier, "majaltgr");
    }
    if (autre) {
      var ajout = element("p", "clavier-bulle__autre");
      texte(ajout, T.majuscule(autre.textContent));
      frappeDans(ajout, autre.getAttribute("data-frappe"));
      bulle.appendChild(ajout);
    }
  }

  /* Le héros de l'accueil limite ses bulles (data-bulle-lignes, posé par la
     macro quand le dessin porte survolTouche ; QCM d'Antoine du 2026-10-11) :
     la fiche à cinq lignes de la touche é couvrait trois rangées, avec É, la
     réponse de la page, en troisième. Les lignes gardées, par ordre
     d'importance : la capitale du Verr. Maj. intelligent, l'accès direct, Maj
     (le point-virgule du point, le ? de la virgule), AltGr, AltGr + Maj, le
     chiffre de Maj, puis les touches mortes. Elles s'affichent dans l'ordre
     des couches, la capitale en tête.
     Sans bruit (critique du 2026-10-11, QCM d'Antoine) : avant ce classement,
     la bulle écarte les touches mortes (elles se lisent en entier dans le plein
     écran) et les lignes dont le glyphe est celui de l'AZERTY traditionnel à la
     même position et au même niveau (« é : accès direct », « Maj + 2 »), que le
     build marque par data-identique : le script ne connaît ni position ni
     table. La capitale du Verr. Maj. intelligent n'est jamais écartée. Si le
     filtre ne laisse rien, la bulle garde la première ligne du classement
     d'origine, jamais une bulle vide. Le classement ci-dessous garde ses rangs
     de touches mortes pour ce seul repli. */
  function rangDeLigne(ligne) {
    if (ligne.g.getAttribute("data-morte") === "1") return 10 + COUCHES_GLYPHES.indexOf(ligne.couche) / 10;
    if (ligne.couche === "maj" && chiffreEnMaj(ligne.g)) return 5;
    return { verrmaj: 0, base: 1, maj: 2, altgr: 3, majaltgr: 4 }[ligne.couche];
  }

  function classer(lignes) {
    return lignes
      .map(function (ligne, ordre) { return { ligne: ligne, ordre: ordre }; })
      .sort(function (a, b) { return rangDeLigne(a.ligne) - rangDeLigne(b.ligne) || a.ordre - b.ordre; })
      .map(function (e) { return e.ligne; });
  }

  function limiterLignes(lignes, limite) {
    var utiles = lignes.filter(function (ligne) {
      if (ligne.couche === "verrmaj") return true;
      return ligne.g.getAttribute("data-morte") !== "1" && ligne.g.getAttribute("data-identique") !== "1";
    });
    var gardees = utiles.length ? classer(utiles).slice(0, limite) : classer(lignes).slice(0, 1);
    var retenues = lignes.filter(function (ligne) { return gardees.indexOf(ligne) !== -1; });
    var capitale = retenues.filter(function (ligne) { return ligne.couche === "verrmaj"; });
    return capitale.concat(retenues.filter(function (ligne) { return ligne.couche !== "verrmaj"; }));
  }

  function remplirFiche(bulle, touche, actif, clavier, survol) {
    bulle.appendChild(element("p", "clavier-bulle__titre", T.touche(touche.getAttribute("data-nom-touche"))));
    var liste = element("ul", "clavier-bulle__lignes");
    var maj = glypheDeCouche(touche, clavier, "maj");
    var limite = parseInt(clavier.getAttribute("data-bulle-lignes"), 10) || 0;
    var lignes = [];
    COUCHES_GLYPHES.forEach(function (couche) {
      var g = glypheDeCouche(touche, clavier, couche);
      if (!g) return;
      if (couche === "verrmaj" &&
          (!parVerrMaj(g.getAttribute("data-frappe")) || (maj && maj.textContent === g.textContent))) return;
      if (couche === "maj" && touche.getAttribute("data-maj-redondante") === "1") return;
      /* Sur une touche de lettre, « d : accès direct » et « D : Maj + D »
         n'apprennent rien : la fiche ne garde que ce qu'AltGr ajoute. */
      if ((couche === "base" || couche === "maj") && touche.getAttribute("data-lettre") === "1") return;
      lignes.push({ couche: couche, g: g });
    });
    var totalAvant = lignes.length;
    var avaitMortes = lignes.some(function (l) { return l.g.getAttribute("data-morte") === "1"; });
    if (limite) lignes = limiterLignes(lignes, limite);

    lignes.forEach(function (entree) {
      var g = entree.g;
      var ligne = element("li", "clavier-bulle__ligne");
      if (g === actif) ligne.setAttribute("data-actif", "");
      /* Dans une bulle limitée, une touche morte se montre par un caractère
         qu'elle compose (ő), pas par sa marque (◌̋) : la marque ne se lit
         pas, le résultat si. */
      var composes = limite && g.getAttribute("data-morte") === "1" ? exemplesDe(g) : [];
      ligne.appendChild(celluleGlyphe(g, composes.length ? composes[0].resultat : null));
      var corps = element("span", "clavier-bulle__corps");
      if (nomDuGlyphe(g)) corps.appendChild(element("span", "clavier-bulle__nom", nomDuGlyphe(g)));
      var exemples = exemplesDe(g);
      if (exemples.length) {
        var suite = element("span", "clavier-bulle__suite");
        texte(suite, T.puis);
        exemples.forEach(function (e, rang) {
          if (rang) texte(suite, " ");
          if (g.getAttribute("data-alphabet") === "1") {
            suite.appendChild(element("kbd", null, e.lettre));
            texte(suite, " " + e.resultat);
          } else {
            texte(suite, e.resultat);
          }
        });
        corps.appendChild(suite);
      }
      /* Une touche morte ouvre sa table entière (explorateur, QCM du
         2026-10-01). */
      if (!survol && g.getAttribute("data-morte") === "1" && g.getAttribute("data-cle")) {
        var explorer = element("button", "clavier-bulle__explorer",
          T.voirCombinaisons(g.getAttribute("data-combinaisons")));
        explorer.type = "button";
        explorer.setAttribute("aria-label",
          T.voirCombinaisonsLu(g.getAttribute("data-combinaisons"), g.getAttribute("data-nom")));
        explorer.setAttribute("data-explorer", g.getAttribute("data-cle"));
        explorer.setAttribute("data-nom", g.getAttribute("data-nom") || "");
        explorer.setAttribute("data-frappe", g.getAttribute("data-frappe") || "");
        corps.appendChild(explorer);
        prechargerPoliceEtendue();
        /* Sur un clavier à onglets, la table se gravera : ses données
           arrivent avant le clic. */
        if (rangeeOnglets(clavier)) chargerDonneesEssai().catch(function () { /* l'explorateur le dira */ });
      }
      ligne.appendChild(corps);
      var frappe = element("span", "clavier-bulle__frappe");
      frappeDans(frappe, g.getAttribute("data-frappe"));
      /* Le caractère composé remplace la marque : sans ce suffixe, « á :
         accès direct » serait faux, la touche étant morte. */
      if (composes.length) texte(frappe, suiteMorte(g));
      ligne.appendChild(frappe);
      liste.appendChild(ligne);
    });
    bulle.appendChild(liste);
    if (limite && !survol && lignes.length < totalAvant && avaitMortes) {
      var pied = element("p", "clavier-bulle__guide");
      var lien = element("a", null, EN ? "See dead keys in the guide →" : "Voir aussi les touches mortes dans le guide →");
      lien.href = EN ? "/en/guide#touches-mortes" : "/guide#touches-mortes";
      pied.appendChild(lien);
      bulle.appendChild(pied);
    }
  }

  var bulle = null;
  var ouverte = null; /* { touche, glyphe, epinglee } */

  function obtenirBulle(clavier) {
    var hote = clavier.closest("dialog") || document.body;
    if (!bulle) {
      bulle = document.createElement("div");
      bulle.setAttribute("aria-hidden", "true");
      if (typeof bulle.showPopover === "function") bulle.setAttribute("popover", "manual");
      else bulle.hidden = true;
      /* Dans la fiche, Échap rend le focus à la touche ; sortir de la fiche
         ailleurs que vers son clavier la ferme. */
      bulle.addEventListener("keydown", function (evenement) {
        if (evenement.key !== "Escape" || !ouverte) return;
        evenement.preventDefault();
        evenement.stopPropagation();
        var retour = ouverte.touche;
        fermer();
        retour.focus();
      });
      bulle.addEventListener("focusout", function (evenement) {
        if (!ouverte) return;
        var vers = evenement.relatedTarget;
        if (vers && (bulle.contains(vers) || ouverte.touche.closest(".clavier").contains(vers))) return;
        fermer();
      });
    }
    if (bulle.parentNode !== hote) hote.appendChild(bulle);
    return bulle;
  }

  function placer(touche) {
    var r = touche.getBoundingClientRect();
    var m = bulle.getBoundingClientRect();
    var marge = 8;
    var gauche = r.left + r.width / 2 - m.width / 2;
    gauche = Math.max(marge, Math.min(gauche, window.innerWidth - m.width - marge));
    /* Au-dessus de la touche ; dessous quand la place manque en haut ; ni
       l'un ni l'autre (fiche haute sur un téléphone, mesurée à 428 px pour la
       touche * µ я ө) : calée dans l'écran, quitte à couvrir la touche. La
       fiche défile alors elle-même (max-height en CSS). */
    var dessus = r.top - m.height - 8;
    var dessous = r.bottom + 8;
    var haut;
    if (dessus >= marge) haut = dessus;
    else if (dessous + m.height <= window.innerHeight - marge) haut = dessous;
    else haut = Math.max(marge, Math.min(dessous, window.innerHeight - m.height - marge));
    bulle.style.left = Math.round(gauche) + "px";
    bulle.style.top = Math.round(haut) + "px";
  }

  /* Survol : la bulle du caractère visé. Clic, toucher, flèches : la fiche de
     toute la touche, qui reste ouverte (choix d'Antoine sur planche, QCM du
     2026-10-01). */
  function ouvrir(clavier, touche, glyphe, epinglee, toutesCouches) {
    /* Gravé d'une table, le dessin ne dit plus ce que portent ses glyphes
       d'origine : pas de bulle ; chaque touche dit son résultat par son nom. */
    if (clavier.hasAttribute("data-table-morte")) {
      fermer();
      return;
    }
    /* Le héros de l'accueil ne grave que la base : son survol montre toutes
       les couches de la touche, sans les boutons de la fiche, qui ne se
       gagneraient pas depuis une bulle qui s'efface (choix d'Antoine,
       2026-10-11). */
    var survolFiche = !epinglee && !!toutesCouches;
    var fiche = !!epinglee || survolFiche;
    if (!fiche && !glyphe) {
      fermer();
      return;
    }
    if (fiche && !Array.prototype.some.call(touche.querySelectorAll(".clavier__glyphe"), parlant)) {
      fermer();
      return;
    }
    obtenirBulle(clavier);
    bulle.className = "clavier-bulle" + (fiche ? " clavier-bulle--fiche" : "");
    /* La fiche porte des boutons : elle ne se cache pas aux lecteurs d'écran.
       La bulle de survol redit le nom de la touche, elle reste muette. */
    if (fiche && !survolFiche) {
      bulle.removeAttribute("aria-hidden");
      bulle.setAttribute("role", "group");
      bulle.setAttribute("aria-label", T.touche(touche.getAttribute("data-nom-touche") || ""));
    } else {
      bulle.setAttribute("aria-hidden", "true");
      bulle.removeAttribute("role");
      bulle.removeAttribute("aria-label");
    }
    bulle.textContent = "";
    if (fiche) remplirFiche(bulle, touche, glyphe, clavier, survolFiche);
    else remplirCaractere(bulle, touche, glyphe, clavier);

    if (typeof bulle.showPopover === "function") {
      if (!bulle.matches(":popover-open")) bulle.showPopover();
    } else {
      bulle.hidden = false;
      bulle.style.position = "fixed";
    }
    placer(touche);

    if (ouverte && ouverte.touche !== touche) {
      ouverte.touche.removeAttribute("data-ouverte");
      ouverte.touche.closest(".clavier").removeAttribute("data-bulle-active");
    }
    touche.setAttribute("data-ouverte", "");
    /* Une bulle ouverte au chargement s'efface tant qu'une autre bulle est
       ouverte : la seconde la recouvrait (critique du 2026-10-01). */
    clavier.setAttribute("data-bulle-active", "");
    ouverte = { touche: touche, glyphe: glyphe, epinglee: !!epinglee };
  }

  function fermer() {
    if (bulle) {
      if (typeof bulle.hidePopover === "function") {
        if (bulle.matches(":popover-open")) bulle.hidePopover();
      } else {
        bulle.hidden = true;
      }
    }
    if (ouverte) {
      ouverte.touche.removeAttribute("data-ouverte");
      ouverte.touche.closest(".clavier").removeAttribute("data-bulle-active");
    }
    ouverte = null;
  }

  /* La touche voisine dans la direction d'une flèche, par géométrie : le cadre
     ISO décale les rangées, une colonne de grille ne vaut pas une colonne de
     touches. */
  function voisine(touches, depart, direction) {
    var r = depart.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var meilleure = null;
    var score = Infinity;
    touches.forEach(function (t) {
      if (t === depart) return;
      var s = t.getBoundingClientRect();
      var dx = s.left + s.width / 2 - cx;
      var dy = s.top + s.height / 2 - cy;
      var memeRangee = Math.abs(dy) < r.height / 2;
      var valable =
        direction === "ArrowRight" ? dx > 1 && memeRangee :
        direction === "ArrowLeft" ? dx < -1 && memeRangee :
        direction === "ArrowDown" ? dy > r.height / 2 :
        direction === "ArrowUp" ? dy < -r.height / 2 : false;
      if (!valable) return;
      var d = memeRangee ? Math.abs(dx) : Math.abs(dy) * 1000 + Math.abs(dx);
      if (d < score) {
        score = d;
        meilleure = t;
      }
    });
    return meilleure;
  }

  /* ——— Puces du héros de l'accueil : chip → touche ———

     Décision d'Antoine du 2026-10-11, 23 h 15 : le clavier du héros est nu au
     repos ; au survol d'une des six puces (ul.heros-accueil__chips), les touches
     de son argument s'allument sur le dessin. Le style (cercle bleu) est dans
     css/v2/home.css, sur l'attribut data-allumee.

     Les positions viennent du build : chaque puce porte data-touches="B01 B02",
     calculé depuis ses caractères (CHIPS_HEROS dans src/_data/clavier.js). Ce
     code ne connaît aucune position. data-mods (facultatif, écrit à la main
     dans index.njk) nomme les touches de modificateur à allumer aussi, par leur
     data-mod (« verrmaj »).

     ⛔ Les puces restent du texte, pas des contrôles (décision A229 : un argument
     n'est pas un contrôle) : ni tabindex ni rôle, ni écoute du clavier ou du
     clic. Souris et stylet : survol (pointerenter / pointerleave). Toucher : la
     puce touchée allume ses touches, le toucher suivant ailleurs les éteint.
     Sans ce script, rien ne se passe et rien ne casse. */
  function monterChipsHeros() {
    var clavier = document.querySelector('.heros-accueil__clavier .clavier[data-survol="touche"]');
    var puces = Array.prototype.slice.call(document.querySelectorAll(".heros-accueil__chips [data-touches]"));
    if (!clavier || !puces.length) return;

    var allumee = null;

    function eteindre() {
      Array.prototype.forEach.call(clavier.querySelectorAll("[data-allumee]"), function (touche) {
        touche.removeAttribute("data-allumee");
      });
      allumee = null;
    }

    function allumer(puce) {
      if (allumee === puce) return;
      eteindre();
      (puce.getAttribute("data-touches") || "").split(/\s+/).filter(Boolean).forEach(function (position) {
        var touche = clavier.querySelector('.clavier__touche--car[data-position="' + position + '"]');
        if (touche) touche.setAttribute("data-allumee", "");
      });
      /* data-mods : les modificateurs qu'il faut tenir, allumés avec les
         touches (la puce « Verr. Maj. intelligent » allume É et la touche
         Verr. Maj., 2026-10-11). Comparés par attribut, sans les glisser dans
         un sélecteur. */
      var modsVoulus = (puce.getAttribute("data-mods") || "").split(/\s+/).filter(Boolean);
      if (modsVoulus.length) {
        Array.prototype.forEach.call(clavier.querySelectorAll(".clavier__touche--mod[data-mod]"), function (mod) {
          if (modsVoulus.indexOf(mod.getAttribute("data-mod")) !== -1) mod.setAttribute("data-allumee", "");
        });
      }
      allumee = puce;
    }

    puces.forEach(function (puce) {
      puce.addEventListener("pointerenter", function (evenement) {
        if (evenement.pointerType === "touch") return;
        allumer(puce);
      });
      puce.addEventListener("pointerleave", function (evenement) {
        if (evenement.pointerType === "touch") return;
        if (allumee === puce) eteindre();
      });
    });

    /* Toucher : pointerenter et pointerleave suivent le doigt, pas l'intention.
       La puce touchée allume, et reste allumée jusqu'au toucher suivant ailleurs
       (une autre puce prend alors la place). */
    document.addEventListener("pointerdown", function (evenement) {
      if (evenement.pointerType !== "touch") return;
      var puce = evenement.target && evenement.target.closest ? evenement.target.closest("[data-touches]") : null;
      if (puce && puces.indexOf(puce) !== -1) allumer(puce);
      else eteindre();
    });
  }

  /* ——— Héros de l'accueil : base au repos, « Tout » au survol ———

     QCM d'Antoine du 2026-10-20 : « on affiche tous les symboles sur le
     clavier seulement au survol de la souris ». Le dessin (data-survol-tout,
     option survolTout de v2/clavier.njk) grave la base ; tant que la souris
     ou le stylet le survole, ou que le focus y est, il passe en vue
     « synthese », les quatre coins de la carte v1. Le changement ne touche que
     data-couche : les touches gardent leur place, rien ne bouge. Le doigt ne
     survole pas : au toucher, la base reste et la fiche de la touche s'ouvre
     (rendreInteractif). Sans ce script, la base reste, rien ne casse. */
  function monterSurvolTout() {
    Array.prototype.forEach.call(document.querySelectorAll(".clavier[data-survol-tout]"), function (clavier) {
      var repos = clavier.getAttribute("data-couche") || "base";
      var survol = false;
      var focus = false;

      function appliquer() {
        clavier.setAttribute("data-couche", survol || focus ? "synthese" : repos);
      }

      clavier.addEventListener("pointerenter", function (evenement) {
        if (evenement.pointerType === "touch") return;
        survol = true;
        appliquer();
      });
      clavier.addEventListener("pointerleave", function (evenement) {
        if (evenement.pointerType === "touch") return;
        survol = false;
        appliquer();
      });
      clavier.addEventListener("focusin", function () {
        focus = true;
        appliquer();
      });
      clavier.addEventListener("focusout", function (evenement) {
        if (clavier.contains(evenement.relatedTarget)) return;
        focus = false;
        appliquer();
      });
    });
  }

  function rendreInteractif(clavier) {
    var niveau = clavier.getAttribute("data-interaction") || "bulles";
    if (niveau === "image" || clavier.closest(".feuille-impression")) return;

    var touches = Array.prototype.slice.call(clavier.querySelectorAll(".clavier__touche--car")).filter(function (t) {
      return !t.closest("[inert]") && !t.closest(".clavier-rideau__avant");
    });
    if (!touches.length) return;

    clavier.setAttribute("data-interactif", "");
    clavier.setAttribute("role", "group");
    clavier.setAttribute("aria-label", T.clavierInteractif);
    touches.forEach(function (t, rang) {
      t.setAttribute("role", "button");
      t.setAttribute("tabindex", rang === 0 ? "0" : "-1");
      t.setAttribute("aria-label", t.getAttribute("data-aria") || "");
      Array.prototype.forEach.call(t.children, function (enfant) {
        enfant.setAttribute("aria-hidden", "true");
      });
    });

    function toucheDe(cible) {
      var t = cible && cible.closest ? cible.closest(".clavier__touche--car") : null;
      if (!t || !clavier.contains(t) || t.closest("[inert]") || t.closest(".clavier-rideau__avant")) return null;
      return t;
    }

    clavier.addEventListener("pointermove", function (evenement) {
      if (evenement.pointerType === "touch") return;
      var t = toucheDe(evenement.target);
      if (!t) {
        if (ouverte && !ouverte.epinglee) fermer();
        return;
      }
      /* Une fiche ouverte au clic ne cède pas au survol : en montant vers ses
         boutons, le pointeur traverse la touche du dessus, et la fiche
         disparaissait en route (critique du 2026-10-01). Un clic ailleurs ou
         Échap la ferment. */
      if (ouverte && ouverte.epinglee) return;
      /* En vue « Tout » au survol (héros de l'accueil), chaque touche montre
         déjà ses caractères : une bulle cacherait les voisines. La fiche
         s'ouvre au clic, au toucher et aux flèches. */
      if (clavier.hasAttribute("data-survol-tout")) return;
      if (clavier.getAttribute("data-survol") === "touche") {
        if (ouverte && ouverte.touche === t) return;
        ouvrir(clavier, t, null, false, true);
        return;
      }
      var g = glypheVise(t, clavier, evenement.clientX, evenement.clientY);
      if (ouverte && ouverte.touche === t && ouverte.glyphe === g) return;
      ouvrir(clavier, t, g, false);
    });

    clavier.addEventListener("pointerleave", function () {
      if (ouverte && !ouverte.epinglee) fermer();
    });

    /* Un clic ou un toucher garde la bulle ouverte ; le même geste sur la même
       touche la referme. */
    clavier.addEventListener("click", function (evenement) {
      var t = toucheDe(evenement.target);
      if (!t) return;
      var g = evenement.detail
        ? glypheVise(t, clavier, evenement.clientX, evenement.clientY)
        : glypheParDefaut(t, clavier);
      if (ouverte && ouverte.epinglee && ouverte.touche === t && ouverte.glyphe === g) {
        fermer();
        return;
      }
      ouvrir(clavier, t, g || glypheParDefaut(t, clavier), true);
    });

    clavier.addEventListener("focusin", function (evenement) {
      var t = toucheDe(evenement.target);
      if (!t) return;
      touches.forEach(function (autre) {
        autre.setAttribute("tabindex", autre === t ? "0" : "-1");
      });
      var auClavier = true;
      try { auClavier = t.matches(":focus-visible"); } catch (e) { /* ancien moteur */ }
      if (auClavier) ouvrir(clavier, t, glypheParDefaut(t, clavier), true);
    });

    clavier.addEventListener("focusout", function (evenement) {
      var vers = evenement.relatedTarget;
      if (clavier.contains(vers) || (bulle && vers && bulle.contains(vers))) return;
      fermer();
    });

    clavier.addEventListener("keydown", function (evenement) {
      var t = toucheDe(evenement.target);
      if (!t) return;
      if (evenement.key === "Escape" && ouverte) {
        /* Échap ferme d'abord la bulle ; un second Échap fermera le dialog. */
        evenement.preventDefault();
        evenement.stopPropagation();
        fermer();
        return;
      }
      if (evenement.key === "Enter" || evenement.key === " ") {
        evenement.preventDefault();
        /* Entrée ouvre la fiche et y porte le focus quand elle a des boutons
           (les tables de chaque touche morte) : la fiche vit au bout de la
           page, hors de l'ordre de tabulation. Échap y rend le focus à la
           touche. */
        var visee = glypheParDefaut(t, clavier);
        var dejaOuverte = !!(ouverte && ouverte.touche === t && ouverte.epinglee);
        if (!dejaOuverte) ouvrir(clavier, t, visee, true);
        var premier = ouverte && ouverte.touche === t && bulle ? bulle.querySelector("button") : null;
        if (premier) premier.focus();
        else if (dejaOuverte) fermer();
        return;
      }
      var suivante = voisine(touches, t, evenement.key);
      if (suivante) {
        evenement.preventDefault();
        suivante.focus();
      }
    });
  }

  /* Un toucher hors de tout clavier referme la bulle ; un défilement la
     replace, ou la ferme si sa touche est sortie de l'écran. */
  document.addEventListener("click", function (evenement) {
    var cible = evenement.target;
    var bouton = cible.closest ? cible.closest("[data-explorer]") : null;
    if (bouton && ouverte) {
      var clavierOuvert = ouverte.touche.closest(".clavier");
      var cle = bouton.getAttribute("data-explorer");
      var nom = bouton.getAttribute("data-nom");
      var morceaux = bouton.getAttribute("data-frappe");
      /* La table se grave sur un clavier à onglets ; ailleurs, l'explorateur. */
      if (graverSurPlace(clavierOuvert, cle, nom, morceaux, ouverte.touche)) return;
      ouvrirExplorateur(clavierOuvert, cle, nom, morceaux, ouverte.touche);
      return;
    }
    if (bulle && bulle.contains(cible)) return;
    if (ouverte && !ouverte.touche.contains(cible)) {
      var clavier = cible.closest ? cible.closest(".clavier") : null;
      if (!clavier) fermer();
    }
  });

  /* ——— Explorateur de touches mortes (QCM d'Antoine du 2026-10-01) ———
     Toute la table d'une touche morte, dans un dialog : la page ne bouge pas
     (rien ne s'insère dans le flux au clic). Données du testeur, chargées à
     la première ouverture. */
  var explorateur = null;

  /* Le second fichier d'AG Clavier (cyrillique, grec, symboles) se demande
     dès qu'une fiche propose une table : il arrive avant l'ouverture, au lieu
     de changer le dessin des cases sous les yeux (font-display: swap). */
  var policeEtendueDemandee = false;
  function prechargerPoliceEtendue() {
    if (policeEtendueDemandee || !document.fonts || !document.fonts.load) return;
    policeEtendueDemandee = true;
    document.fonts.load('1em "AG Clavier"', "Ж").catch(function () { /* police du système */ });
  }

  function ouvrirExplorateur(clavier, cle, nom, morceaux, toucheDeRetour) {
    fermer();
    if (!explorateur) {
      explorateur = document.createElement("dialog");
      explorateur.className = "clavier-explorateur";
      explorateur.setAttribute("aria-labelledby", "clavier-explorateur-titre");
      var barre = element("div", "clavier-explorateur__barre");
      barre.appendChild(element("h2", "clavier-explorateur__titre"));
      barre.lastChild.id = "clavier-explorateur-titre";
      var forme = element("form", "clavier-plein__fermer-forme");
      forme.method = "dialog";
      var fermerBouton = element("button", "visionneuse__fermer", T.fermer);
      fermerBouton.value = "fermer";
      forme.appendChild(fermerBouton);
      barre.appendChild(forme);
      explorateur.appendChild(barre);
      explorateur.appendChild(element("p", "clavier-explorateur__frappe"));
      explorateur.appendChild(element("ul", "clavier-explorateur__grille"));
      explorateur.addEventListener("close", function () {
        if (explorateur.retour && document.contains(explorateur.retour)) explorateur.retour.focus();
      });
    }
    var hote = (clavier && clavier.closest("dialog")) || document.body;
    if (explorateur.parentNode !== hote) hote.appendChild(explorateur);
    explorateur.retour = toucheDeRetour || null;

    explorateur.querySelector(".clavier-explorateur__titre").textContent = nom || T.toucheMorte;
    var ligne = explorateur.querySelector(".clavier-explorateur__frappe");
    ligne.textContent = "";
    /* Une touche morte en accès direct se nomme par sa touche : « Accès
       direct, puis la touche indiquée » ne disait pas laquelle (critique du
       2026-10-02). */
    if (!morceaux && toucheDeRetour) morceaux = toucheDeRetour.getAttribute("data-nom-touche") || "";
    frappeDans(ligne, morceaux);
    texte(ligne, T.puisToucheIndiquee);
    var grille = explorateur.querySelector(".clavier-explorateur__grille");
    grille.textContent = "";
    grille.setAttribute("aria-busy", "true");
    if (typeof explorateur.showModal === "function" && !explorateur.open) explorateur.showModal();

    chargerDonneesEssai().then(function (donnees) {
      var table = donnees.deadkeys[cle] || {};
      grille.textContent = "";
      Object.keys(table).forEach(function (lettre) {
        var item = element("li", "clavier-explorateur__item");
        item.appendChild(element("kbd", null, lettre === " " ? T.espace : lettre));
        item.appendChild(glyphe("clavier-explorateur__resultat", table[lettre], true));
        grille.appendChild(item);
      });
      grille.removeAttribute("aria-busy");
    }).catch(function () {
      grille.removeAttribute("aria-busy");
      grille.appendChild(element("li", "clavier-explorateur__vide", T.tableIndisponible));
    });
  }

  /* ——— Table d'une touche morte, gravée sur le clavier (piste A, QCM
     d'Antoine du 2026-10-03) ———
     Sur un clavier qui porte ses onglets de couche (/guide, plein écran),
     « Voir les combinaisons » grave la table sur le dessin : chaque touche
     montre ce qu'elle donne après la touche morte (minuscule en bas,
     capitale en haut, AltGr à droite), la touche morte reste cerclée avec sa
     gravure, les touches sans combinaison s'atténuent. Un bandeau prend la
     place des onglets, à leur hauteur : rien ne bouge. Échap, « Revenir au
     clavier » ou un changement de couche rendent le dessin. Chaque touche
     gravée porte son nom accessible, et la liste complète suit en texte pour
     les lecteurs d'écran. Sans onglets (héros, parcours), l'explorateur
     s'ouvre comme avant. Maquettes et critique : planches G-2026-10-03 de
     operations/refonte-site/2026-10-01-clavier-adaptatif/. */

  var RANGS_TABLE = { base: 0, maj: 1, altgr: 4, majaltgr: 5 };
  var COUCHES_LUES = T.lus;
  var DRAPEAUX_TABLE = ["data-lettre", "data-maj-redondante", "data-majaltgr-redondante", "data-marque-etape"];
  var CERCLE = String.fromCharCode(0x25CC);

  function rangeeOnglets(clavier) {
    if (!clavier) return null;
    var enPage = clavier.id && document.querySelector('[data-clavier-onglets="' + clavier.id + '"]');
    if (enPage) return enPage;
    var dialogue = clavier.closest("dialog.clavier-plein");
    return dialogue ? dialogue.querySelector('.clavier-plein__barre [role="tablist"]') : null;
  }

  /* Un attribut mis de côté le temps de la table : « =valeur » s'il était
     posé, vide s'il ne l'était pas. */
  function garder(noeud, attribut) {
    var copie = "data-table-" + attribut.replace(/^data-/, "");
    if (noeud.hasAttribute(copie)) return;
    noeud.setAttribute(copie, noeud.hasAttribute(attribut) ? "=" + noeud.getAttribute(attribut) : "");
  }

  function rendre(noeud, attribut) {
    var copie = "data-table-" + attribut.replace(/^data-/, "");
    if (!noeud.hasAttribute(copie)) return;
    var valeur = noeud.getAttribute(copie);
    if (valeur.charAt(0) === "=") noeud.setAttribute(attribut, valeur.slice(1));
    else noeud.removeAttribute(attribut);
    noeud.removeAttribute(copie);
  }

  /* Grave la table et rend, touche par touche, ce qu'un lecteur d'écran en
     dit : « Touche A : α ; Α avec Maj ». */
  function graverTable(clavier, cle, donnees) {
    var table = donnees.deadkeys[cle] || {};
    var codes = {};
    Object.keys(CODE_POSITION).forEach(function (code) { codes[CODE_POSITION[code]] = code; });
    ["data-couche", "data-mortes"].forEach(function (attribut) { garder(clavier, attribut); });
    clavier.setAttribute("data-table-morte", cle);
    clavier.setAttribute("data-couche", "synthese");
    clavier.setAttribute("data-mortes", "distinguees");

    var lignes = [];
    Array.prototype.forEach.call(clavier.querySelectorAll(".clavier__touche--car"), function (touche) {
      var niveaux = donnees.keymap[codes[touche.getAttribute("data-position")]] || [];
      var nom = touche.getAttribute("data-nom-touche") || "";
      ["data-etat", "aria-label"].concat(DRAPEAUX_TABLE).forEach(function (attribut) { garder(touche, attribut); });
      touche.removeAttribute("data-marque-etape");

      /* La touche morte garde sa gravure, cerclée : on la reconnaît. */
      if (niveaux.indexOf(cle) !== -1) {
        touche.setAttribute("data-etat", "surlignee");
        touche.setAttribute("data-marque-etape", "ajoutee");
        if (touche.hasAttribute("role")) touche.setAttribute("aria-label", T.toucheDetail(nom, T.laToucheMorte));
        return;
      }

      /* Les quatre coins, même sur une touche de lettre : une capitale seule
         ressemble trop souvent au latin (Α, Β, Ε). */
      ["data-lettre", "data-maj-redondante", "data-majaltgr-redondante"].forEach(function (drapeau) {
        touche.removeAttribute(drapeau);
      });
      var vus = {};
      var lus = [];
      Object.keys(RANGS_TABLE).forEach(function (couche) {
        var g = touche.querySelector(".clavier__glyphe--" + couche + ":not(.clavier__glyphe--avant)");
        if (!g) return;
        var valeur = niveaux[RANGS_TABLE[couche]];
        /* Une autre touche morte ne s'enchaîne pas ici : son accent seul
           faisait sortir des résultats parasites (µ, ύ en double). */
        var r = valeur && valeur.indexOf("dk_") !== 0 ? table[valeur] || null : null;
        if (r && vus[r]) r = null;
        if (r) vus[r] = true;
        if (!g.hasAttribute("data-table-texte")) g.setAttribute("data-table-texte", g.textContent);
        garder(g, "data-morte");
        g.removeAttribute("data-morte");
        g.textContent = r ? (marqueSeule(r) ? CERCLE + r : r) : "";
        if (r) lus.push(r + COUCHES_LUES[couche]);
      });
      if (lus.length) {
        touche.removeAttribute("data-etat");
        lignes.push(T.toucheDetail(nom, lus.join(T.separateurLu)));
      } else {
        touche.setAttribute("data-etat", "attenuee");
      }
      if (touche.hasAttribute("role")) {
        touche.setAttribute("aria-label", T.toucheDetail(nom, lus.length ? lus.join(T.separateurLu) : T.aucuneCombinaison));
      }
    });

    /* Au téléphone, le cadre montre d'abord les lettres, à gauche ; la
       touche morte se dit dans le bandeau. */
    var cadre = clavier.closest(".clavier-defilement");
    if (cadre) cadre.scrollLeft = 0;
    return lignes;
  }

  function rendreGravure(clavier) {
    Array.prototype.forEach.call(clavier.querySelectorAll("[data-table-texte]"), function (g) {
      g.textContent = g.getAttribute("data-table-texte");
      g.removeAttribute("data-table-texte");
      rendre(g, "data-morte");
    });
    Array.prototype.forEach.call(clavier.querySelectorAll(".clavier__touche--car"), function (touche) {
      ["data-etat", "aria-label"].concat(DRAPEAUX_TABLE).forEach(function (attribut) { rendre(touche, attribut); });
    });
    clavier.removeAttribute("data-table-morte");
    ["data-couche", "data-mortes"].forEach(function (attribut) { rendre(clavier, attribut); });
  }

  function quitterTable(clavier, rendreLeFocus) {
    if (!clavier || !clavier.hasAttribute("data-table-morte")) return;
    rendreGravure(clavier);
    if (clavier.bandeauTable) clavier.bandeauTable.hidden = true;
    if (clavier.ongletsTable) {
      clavier.ongletsTable.hidden = false;
      var actif = clavier.ongletsTable.querySelector('[aria-selected="true"]');
      if (rendreLeFocus && actif) actif.focus();
    }
  }

  function bandeauTable(clavier) {
    if (clavier.bandeauTable) return clavier.bandeauTable;
    var onglets = rangeeOnglets(clavier);
    if (!onglets) return null;
    var bandeau = element("div", "clavier-table");
    bandeau.hidden = true;
    var annonce = element("p", "clavier-table__texte");
    annonce.setAttribute("role", "status");
    var retour = element("button", "bouton bouton--secondaire clavier-table__retour", T.revenir);
    retour.type = "button";
    retour.addEventListener("click", function () { quitterTable(clavier, true); });
    var liste = element("ul", "visuellement-cache clavier-table__liste");
    bandeau.appendChild(annonce);
    bandeau.appendChild(retour);
    bandeau.appendChild(liste);
    onglets.parentNode.insertBefore(bandeau, onglets.nextSibling);
    bandeau.clavierTable = clavier;
    clavier.bandeauTable = bandeau;
    clavier.ongletsTable = onglets;
    return bandeau;
  }

  /* Rend faux quand le clavier n'a pas d'onglets : l'explorateur prend le
     relais. */
  function graverSurPlace(clavier, cle, nom, morceaux, toucheDeRetour) {
    var bandeau = bandeauTable(clavier);
    if (!bandeau) return false;
    fermer();
    chargerDonneesEssai().then(function (donnees) {
      quitterTable(clavier, false);
      var lignes = graverTable(clavier, cle, donnees);
      var onglets = clavier.ongletsTable;
      bandeau.style.minHeight = onglets.offsetHeight + "px";
      onglets.hidden = true;
      bandeau.hidden = false;

      var garde = clavier.querySelector('.clavier__glyphe[data-cle="' + cle + '"]');
      var annonce = bandeau.querySelector(".clavier-table__texte");
      annonce.textContent = "";
      var titre = element("span", "clavier-table__titre");
      if (garde) titre.appendChild(element("span", "clavier-table__gravure", garde.textContent));
      texte(titre, (garde ? " " : "") + (nom || T.toucheMorte));
      annonce.appendChild(titre);
      /* Une espace entre les deux : sans elle, la synthèse vocale lisait
         « grecMaj ». Dans la rangée flexible, elle ne prend aucune place. */
      texte(annonce, " ");
      var frappe = element("span", "clavier-table__frappe");
      if (!morceaux && toucheDeRetour) morceaux = toucheDeRetour.getAttribute("data-nom-touche") || "";
      frappeDans(frappe, morceaux);
      texte(frappe, T.puisLaTouche);
      annonce.appendChild(frappe);

      var liste = bandeau.querySelector(".clavier-table__liste");
      liste.textContent = "";
      liste.setAttribute("aria-label", T.combinaisonsDe(nom));
      lignes.forEach(function (ligne) { liste.appendChild(element("li", null, ligne)); });
      bandeau.querySelector(".clavier-table__retour").focus();
    }).catch(function () {
      /* Données indisponibles : l'explorateur le dit, comme avant. */
      ouvrirExplorateur(clavier, cle, nom, morceaux, toucheDeRetour);
    });
    return true;
  }

  /* Échap rend le dessin, depuis une touche ou le bandeau. Dans le plein
     écran, l'événement cancel du dialog s'en charge (monterPleinEcran) : le
     premier Échap quitte la table, le second ferme le dialog. */
  document.addEventListener("keydown", function (evenement) {
    if (evenement.key !== "Escape" || ouverte) return;
    var actif = document.activeElement;
    if (!actif || !actif.closest || actif.closest("dialog.clavier-plein")) return;
    var bandeau = actif.closest(".clavier-table");
    var clavier = bandeau ? bandeau.clavierTable : actif.closest(".clavier[data-table-morte]");
    if (!clavier || !clavier.hasAttribute("data-table-morte")) return;
    evenement.preventDefault();
    quitterTable(clavier, true);
  });

  window.addEventListener("scroll", function () {
    if (!ouverte) return;
    var r = ouverte.touche.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) fermer();
    else placer(ouverte.touche);
  }, { passive: true, capture: true });

  window.addEventListener("resize", function () {
    if (ouverte) placer(ouverte.touche);
  });

  /* ——— Onglets de couches dans la page (niveaux « onglets » et « essai ») ——— */

  function monterOngletsEnPage(liste) {
    var clavier = document.getElementById(liste.getAttribute("data-clavier-onglets"));
    var onglets = Array.prototype.slice.call(liste.querySelectorAll("[data-couche-cible]"));
    if (!clavier || !onglets.length) return;

    function activer(couche, prendreLeFocus) {
      onglets.forEach(function (onglet) {
        var actif = onglet.getAttribute("data-couche-cible") === couche;
        onglet.setAttribute("aria-selected", actif ? "true" : "false");
        onglet.tabIndex = actif ? 0 : -1;
        if (actif && prendreLeFocus) onglet.focus();
      });
      fermer();
      clavier.coucheChoisie = couche;
      appliquerCouche(clavier, couche, libelleCouche(couche));
      if (clavier.hasAttribute("data-interactif")) {
        clavier.setAttribute("aria-label", T.vueInteractive(libelleCouche(couche)));
      }
    }

    onglets.forEach(function (onglet, rang) {
      onglet.addEventListener("click", function () {
        activer(onglet.getAttribute("data-couche-cible"), false);
      });
      onglet.addEventListener("keydown", function (evenement) {
        var pas = evenement.key === "ArrowRight" ? 1 : evenement.key === "ArrowLeft" ? -1 : 0;
        if (!pas) return;
        evenement.preventDefault();
        var cible = onglets[(rang + pas + onglets.length) % onglets.length];
        activer(cible.getAttribute("data-couche-cible"), true);
      });
    });
    liste.hidden = false;
  }

  /* ——— Essai en direct (niveau « essai », QCM d'Antoine du 2026-10-01) ———

     Le visiteur tape sur son propre clavier dans le champ : la touche
     pressée s'allume sur le dessin, Maj et AltGr maintenus changent la couche
     affichée, et le champ reçoit ce qu'AZERTY Global écrirait, touches mortes
     comprises. Les données sont celles du testeur (tester/azerty-global.json,
     généré depuis la définition par scripts/generate-tester-data.js) : une
     seule source pour le testeur et ce mini-essai. Chargées au premier focus,
     pas avant. Clavier physique seulement : un clavier d'écran ne donne pas
     de code de touche, le bloc reste caché sur un appareil tactile. */

  /* Code physique (KeyboardEvent.code, nommé d'après le QWERTY) → position
     ISO. C'est de la géométrie de clavier, pas une disposition. */
  var CODE_POSITION = {
    Backquote: "E00", Digit1: "E01", Digit2: "E02", Digit3: "E03", Digit4: "E04", Digit5: "E05",
    Digit6: "E06", Digit7: "E07", Digit8: "E08", Digit9: "E09", Digit0: "E10", Minus: "E11", Equal: "E12",
    KeyQ: "D01", KeyW: "D02", KeyE: "D03", KeyR: "D04", KeyT: "D05", KeyY: "D06", KeyU: "D07",
    KeyI: "D08", KeyO: "D09", KeyP: "D10", BracketLeft: "D11", BracketRight: "D12",
    KeyA: "C01", KeyS: "C02", KeyD: "C03", KeyF: "C04", KeyG: "C05", KeyH: "C06", KeyJ: "C07",
    KeyK: "C08", KeyL: "C09", Semicolon: "C10", Quote: "C11", Backslash: "C12",
    IntlBackslash: "B00", KeyZ: "B01", KeyX: "B02", KeyC: "B03", KeyV: "B04", KeyB: "B05",
    KeyN: "B06", KeyM: "B07", Comma: "B08", Period: "B09", Slash: "B10",
    Space: "A03"
  };

  var plateforme = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  var MAC = /mac|iphone|ipad|ipod/i.test(plateforme);
  var donneesEssai = null;

  function chargerDonneesEssai() {
    if (!donneesEssai) {
      donneesEssai = fetch("/tester/azerty-global.json").then(function (reponse) {
        if (!reponse.ok) throw new Error("données de l’essai indisponibles");
        return reponse.json();
      });
    }
    return donneesEssai;
  }

  /* Sur Mac, les deux touches de la rangée du haut et du bas à gauche sont
     échangées par le navigateur, et Option tient lieu d'AltGr (même règle que
     js/tester-keyboard-input.js). */
  function codePhysique(evenement) {
    var code = evenement.code;
    if (MAC && code === "Backquote") return "IntlBackslash";
    if (MAC && code === "IntlBackslash") return "Backquote";
    return code;
  }

  function modificateurs(evenement) {
    var etat = function (nom) {
      return typeof evenement.getModifierState === "function" && evenement.getModifierState(nom);
    };
    return {
      maj: evenement.shiftKey,
      verr: !!etat("CapsLock"),
      altgr: !!(etat("AltGraph") || (MAC ? evenement.altKey : evenement.ctrlKey && evenement.altKey))
    };
  }

  /* Rang dans keymap : base, Maj, Verr., Verr.+Maj, AltGr, AltGr+Maj,
     Verr.+AltGr, Verr.+AltGr+Maj (scripts/generate-tester-data.js). */
  function rang(m) {
    return (m.altgr ? 4 : 0) + (m.verr ? 2 : 0) + (m.maj ? 1 : 0);
  }

  function coucheTenue(m) {
    if (m.altgr) return m.maj ? "majaltgr" : "altgr";
    if (m.maj) return "maj";
    return m.verr ? "verrmaj" : null;
  }

  function entreGuillemets(texte) {
    return T.guillemets(texte);
  }

  /* Le dessin suit la frappe d'un champ : la touche pressée s'allume, Maj et
     AltGr maintenus changent la couche affichée, et la couche de départ
     revient quand le champ perd le focus. Partagé par l'essai libre et par le
     mini-essai des pages caractère (js/v2/mini-essai.js, QCM du 2026-10-03). */
  function relierFrappe(clavier, champ) {
    var coucheDeDepart = clavier.getAttribute("data-couche");
    var allumees = {};

    function allumer(position, oui) {
      var touche = clavier.querySelector('.clavier__touche--car[data-position="' + position + '"]');
      if (!touche) return;
      if (oui) touche.setAttribute("data-appuyee", "");
      else touche.removeAttribute("data-appuyee");
    }

    function suivreCouche(m) {
      var couche = coucheTenue(m) || coucheDeDepart;
      if (clavier.getAttribute("data-couche") !== couche) appliquerCouche(clavier, couche, libelleCouche(couche));
    }

    champ.addEventListener("focus", function () {
      /* La couche choisie dans les onglets au moment de l'essai, pas celle du
         chargement : sinon une frappe ramenait le dessin à la couche de
         départ, onglet laissé sur une autre (critique du 2026-10-01). */
      coucheDeDepart = clavier.getAttribute("data-couche");
    });

    champ.addEventListener("keydown", function (evenement) {
      if (evenement.isComposing) return;
      var m = modificateurs(evenement);
      suivreCouche(m);
      var code = codePhysique(evenement);
      var position = CODE_POSITION[code];
      if (!position || ((evenement.ctrlKey || evenement.metaKey) && !m.altgr)) return;
      allumer(position, true);
      allumees[code] = position;
    });

    champ.addEventListener("keyup", function (evenement) {
      var code = codePhysique(evenement);
      if (allumees[code]) {
        allumer(allumees[code], false);
        delete allumees[code];
      }
      suivreCouche(modificateurs(evenement));
    });

    champ.addEventListener("blur", function () {
      Object.keys(allumees).forEach(function (code) { allumer(allumees[code], false); });
      allumees = {};
      appliquerCouche(clavier, coucheDeDepart, libelleCouche(coucheDeDepart));
    });
  }

  /* Ce qu'une frappe donne avec AZERTY Global, sans rien écrire : la valeur
     de la table (caractère ou « dk_* »), null si la combinaison ne donne rien,
     undefined si la touche n'est pas une touche de caractère. */
  function valeurFrappe(donnees, evenement) {
    var code = codePhysique(evenement);
    if (!CODE_POSITION[code]) return undefined;
    var niveaux = donnees.keymap[code];
    if (!niveaux) return undefined;
    var m = modificateurs(evenement);
    var valeur = niveaux[rang(m)];
    if (valeur == null) valeur = niveaux[rang({ maj: m.maj, verr: false, altgr: m.altgr })];
    return valeur == null ? null : valeur;
  }

  function monterEssai(bloc) {
    var clavier = document.getElementById(bloc.getAttribute("data-clavier-essai"));
    var champ = bloc.querySelector(".clavier-essai__champ");
    var sortie = bloc.querySelector(".clavier-essai__sortie");
    if (!clavier || !champ || !sortie) return;
    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    bloc.hidden = false;

    var morteEnAttente = null;
    relierFrappe(clavier, champ);

    function nomDeMorte(cle) {
      var glyphe = clavier.querySelector('.clavier__glyphe[data-cle="' + cle + '"]');
      return glyphe ? glyphe.getAttribute("data-nom") : T.toucheMorteMinuscule;
    }

    function inserer(texteAjoute) {
      champ.setRangeText(texteAjoute, champ.selectionStart, champ.selectionEnd, "end");
    }

    champ.addEventListener("focus", function () {
      chargerDonneesEssai().catch(function () {
        sortie.textContent = T.essaiIndisponible;
      });
    });

    champ.addEventListener("keydown", function (evenement) {
      if (evenement.isComposing) return;
      var m = modificateurs(evenement);
      var code = codePhysique(evenement);
      var position = CODE_POSITION[code];
      /* Effacement, flèches, Tab et raccourcis restent au navigateur. */
      if (!position || ((evenement.ctrlKey || evenement.metaKey) && !m.altgr)) return;
      evenement.preventDefault();
      var natif = evenement.key && evenement.key.length === 1 ? evenement.key : null;

      chargerDonneesEssai().then(function (donnees) {
        var valeur = valeurFrappe(donnees, evenement);
        if (valeur === undefined) return;
        if (valeur === null) {
          sortie.textContent = T.aucunCaractere;
          return;
        }

        if (/^dk_/.test(valeur)) {
          if (morteEnAttente) {
            /* Deux touches mortes : la seconde vaut son accent d'espacement
               dans la table de la première (deux fois la même donne
               l'accent combinant). Sinon, les deux accents s'écrivent. */
            var tablePrecedente = donnees.deadkeys[morteEnAttente] || {};
            var accent = (donnees.deadkeys[valeur] || {})[" "];
            var combine = accent && tablePrecedente[accent];
            morteEnAttente = null;
            if (combine) {
              inserer(combine);
              sortie.textContent = T.ecrit(entreGuillemets(combine));
              return;
            }
            inserer((tablePrecedente[" "] || "") + (accent || ""));
            sortie.textContent = T.mortesSansCombinaison;
            return;
          }
          morteEnAttente = valeur;
          sortie.textContent = T.tapezUneLettre(nomDeMorte(valeur));
          return;
        }

        var produit = valeur;
        if (morteEnAttente) {
          var table = donnees.deadkeys[morteEnAttente] || {};
          produit = table[valeur] || (table[" "] || "") + valeur;
          morteEnAttente = null;
        }
        inserer(produit);
        if (natif && natif !== produit) {
          sortie.textContent = T.ecritEtActuel(entreGuillemets(produit), entreGuillemets(natif));
        } else {
          sortie.textContent = T.ecrit(entreGuillemets(produit));
        }
      }).catch(function () {
        sortie.textContent = T.essaiIndisponible;
      });
    });

    champ.addEventListener("blur", function () {
      morteEnAttente = null;
    });
  }

  /* ——— Recherche d'un caractère (QCM d'Antoine du 2026-10-01) ———
     Un caractère collé ou un nom tapé : la liste donne la frappe recommandée,
     un choix allume la touche (ou la touche morte puis la lettre) sur le
     dessin. L'index est celui du testeur (tester/character-index.json, 1 130
     caractères), chargé au premier focus. */

  var indexCaracteres = null;

  function chargerIndex() {
    if (!indexCaracteres) {
      indexCaracteres = fetch("/tester/character-index.json").then(function (reponse) {
        if (!reponse.ok) throw new Error("index indisponible");
        return reponse.json();
      }).then(function (donnees) {
        return donnees.characters || {};
      });
    }
    return indexCaracteres;
  }

  function normaliser(chaine) {
    return chaine.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[’'\-_]/g, " ").replace(/\s+/g, " ").trim();
  }

  function enPhrase(nom) {
    return nom ? nom.charAt(0) + nom.slice(1).toLowerCase() : "";
  }

  /* Le glyphe d'un caractère dans la recherche et l'explorateur, comme la
     gravure (INVISIBLE, src/_data/clavier.js) : une marque combinante seule se
     pose sur ◌, comme sur les touches mortes, au lieu de se poser sur rien ;
     un caractère sans dessin (espaces, trait d'union conditionnel) va dans une
     case pointillée, et non sous ␣, qui est lui-même un caractère des tables
     (critique du 2026-10-02). Les codes sont écrits en nombres : aucun
     caractère invisible dans la source. */
  var PLAGES_MARQUES = [[0x0300, 0x036F], [0x1AB0, 0x1AFF], [0x1DC0, 0x1DFF], [0x20D0, 0x20FF], [0xFE20, 0xFE2F]];

  function sansDessin(caractere) {
    if (!caractere || caractere.length !== 1) return false;
    var code = caractere.charCodeAt(0);
    return caractere.trim() === "" || code === 0xAD || (code >= 0x200B && code <= 0x200F) ||
      (code >= 0x2060 && code <= 0x2064) || code === 0xFEFF;
  }

  function marqueSeule(caractere) {
    if (!caractere) return false;
    for (var i = 0; i < caractere.length; i++) {
      var code = caractere.charCodeAt(i);
      if (!PLAGES_MARQUES.some(function (plage) { return code >= plage[0] && code <= plage[1]; })) return false;
    }
    return true;
  }

  /* Noms français normalisés (ISO/IEC 10646) : dans l'explorateur, rien
     d'autre ne nomme ces caractères, et une case vide ne disait rien. */
  var NOMS_SANS_DESSIN = EN ? {
    0x20: "space", 0xA0: "non-breaking space", 0xAD: "soft hyphen",
    0x2002: "en space", 0x2003: "em space", 0x2007: "figure space",
    0x2009: "thin space", 0x200A: "hair space", 0x200B: "zero-width space",
    0x202F: "narrow non-breaking space"
  } : {
    0x20: "espace", 0xA0: "espace insécable", 0xAD: "trait d’union conditionnel",
    0x2002: "espace demi-cadratin", 0x2003: "espace cadratin", 0x2007: "espace tabulaire",
    0x2009: "espace fine", 0x200A: "espace ultrafine", 0x200B: "espace sans chasse",
    0x202F: "espace fine insécable"
  };

  /* `nomme` : la case porte le nom (explorateur). Dans la recherche le nom
     suit déjà, et la case reste muette. */
  function glyphe(classe, caractere, nomme) {
    if (sansDessin(caractere)) {
      if (!nomme) return caseVide(classe);
      return element("span", classe + " clavier-glyphe-vide",
        NOMS_SANS_DESSIN[caractere.charCodeAt(0)] || T.invisible);
    }
    return element("span", classe, marqueSeule(caractere) ? "◌" + caractere : caractere);
  }

  var MODIFICATEURS_COUCHE = {
    "Base": [], "Shift": [T.maj], "Caps": [T.verrMaj], "Caps+Shift": [T.verrMaj, T.maj],
    "AltGr": ["AltGr"], "Shift+AltGr": ["AltGr", T.maj], "Caps+AltGr": [T.verrMaj, "AltGr"],
    "Caps+Shift+AltGr": [T.verrMaj, "AltGr", T.maj]
  };

  /* Le nom d'un caractère dans l'index du testeur et ses alias, dans la
     langue de la page : unicodeName et englishAliases en anglais. */
  function nomIndex(entree) {
    return (EN ? entree.unicodeName : entree.unicodeNameFr) || "";
  }

  function aliasIndex(entree) {
    return (EN ? entree.englishAliases : entree.frenchAliases) || [];
  }

  var COUCHE_DE_LA_COUCHE = {
    "Base": "base", "Shift": "maj", "Caps": "verrmaj", "Caps+Shift": "base",
    "AltGr": "altgr", "Shift+AltGr": "majaltgr", "Caps+AltGr": "altgr", "Caps+Shift+AltGr": "majaltgr"
  };

  function toucheDuCode(clavier, code) {
    var position = CODE_POSITION[code];
    return position ? clavier.querySelector('.clavier__touche--car[data-position="' + position + '"]') : null;
  }

  /* Le nom d'une touche dans une frappe : celui du clavier physique, sauf le
     Verr. Maj. de la rangée des chiffres, qui garde la lettre (« Verr. Maj. + é »). */
  function morceauxDe(clavier, methode) {
    var touche = toucheDuCode(clavier, methode.key);
    if (!touche) return null;
    var nom = touche.getAttribute("data-nom-touche");
    if (/Caps/.test(methode.layer) && /^E(0[1-9]|10)$/.test(touche.getAttribute("data-position"))) {
      var base = touche.querySelector(".clavier__glyphe--base:not(.clavier__glyphe--avant)");
      if (base) nom = base.textContent;
    }
    return { touche: touche, morceaux: (MODIFICATEURS_COUCHE[methode.layer] || []).concat([nom]) };
  }

  function recommandee(entree) {
    var methodes = (entree && entree.methods) || [];
    for (var i = 0; i < methodes.length; i++) if (methodes[i].recommended) return methodes[i];
    return methodes[0] || null;
  }

  /* Une touche morte vaut une frappe de plus que n'importe quel modificateur ;
     une marque combinante seule, rarement cherchée pour elle-même, passe
     après tout le reste. */
  function effort(caractere, entree) {
    var methode = recommandee(entree);
    if (!methode) return 99;
    return (methode.type === "deadkey" ? 10 : 0) + (MODIFICATEURS_COUCHE[methode.layer] || []).length +
      (marqueSeule(caractere) ? 20 : 0);
  }

  /* À effort égal, l'alphabet de l'Europe de l'Ouest d'abord : á í ó ú
     (latin-1) avant ć ǵ (latin étendu). */
  function rangUnicode(caractere) {
    var code = caractere.charCodeAt(0);
    return code < 0x80 ? 0 : code < 0x100 ? 1 : code < 0x180 ? 2 : 3;
  }

  function codeDe(caractere) {
    var hexa = caractere.codePointAt(0).toString(16).toUpperCase();
    return "U+" + ("0000" + hexa).slice(-Math.max(4, hexa.length));
  }

  /* `nomGrave` : le nom affiché sur le dessin compte comme un nom. « - » ne
     s'appelle que « trait d'union-signe moins » dans l'index, et le « ‐ »
     typographique, seul à s'appeler « trait d'union », passait devant lui.
     Rend les 8 premiers et le nombre total de correspondances. */
  function chercherNoms(index, requete, nomGrave) {
    var trouves = [];
    /* « ◌́ » collé tel que la liste l'affiche : ◌ n'est pas cherché. Une
       espace insécable collée seule se cherche aussi, avant que trim()
       ne l'efface. */
    var sansCercle = requete.split("◌").join("");
    var seul = Array.from(sansCercle);
    if (seul.length === 1 && index[seul[0]] && !sansCercle.trim()) return { liste: [seul[0]], total: 1 };
    var brute = sansCercle.trim().normalize("NFC");
    if (!brute) return { liste: trouves, total: 0 };
    var lettres = Array.from(brute);
    if (lettres.length === 1 && index[lettres[0]]) trouves.push(lettres[0]);
    var direct = trouves.length;
    var cherche = normaliser(brute);
    if (cherche.length < 2) return { liste: trouves, total: direct };
    var notes = [];
    Object.keys(index).forEach(function (caractere) {
      if (caractere.indexOf("dk:") === 0 || trouves.indexOf(caractere) !== -1) return;
      var entree = index[caractere];
      var meilleure = 0;
      var noms = [nomIndex(entree)].concat(aliasIndex(entree));
      var grave = nomGrave && nomGrave(caractere);
      if (grave) noms.push(grave);
      /* Six espaces n'ont pas de nom français dans l'index : « espace fine »
         ou « cadratin » ne les trouvaient pas. */
      var invisible = sansDessin(caractere) && NOMS_SANS_DESSIN[caractere.charCodeAt(0)];
      if (invisible) noms.push(invisible);
      /* 3 : le nom exact ; 2 : un mot entier du nom, ou son pluriel ; 1 : un
         début de mot (« s pointu » faisait sortir ß pour « point »). */
      noms.forEach(function (nom) {
        var n = normaliser(nom);
        var mots = " " + n + " ";
        if (n === cherche) meilleure = 3;
        else if (mots.indexOf(" " + cherche + " ") !== -1 || mots.indexOf(" " + cherche + "s ") !== -1) {
          meilleure = Math.max(meilleure, 2);
        } else if (mots.indexOf(" " + cherche) !== -1) meilleure = Math.max(meilleure, 1);
      });
      if (meilleure) notes.push([meilleure, caractere, effort(caractere, entree), rangUnicode(caractere)]);
    });
    /* La note d'abord, puis le plus simple à taper. Pour « point », le point
       souscrit combinant et le point d'interrogation grec passaient devant
       « ! », « ? » et « : » (critiques des 2026-10-01 et 2026-10-02). */
    notes.sort(function (a, b) {
      return b[0] - a[0] || a[2] - b[2] || a[3] - b[3] || a[1].localeCompare(b[1]);
    });
    notes.slice(0, 8 - trouves.length).forEach(function (note) { trouves.push(note[1]); });
    return { liste: trouves, total: direct + notes.length };
  }

  /* Les caractères d'une famille du mémo dont le titre contient ce mot
     (« math » pour « Math and currency »), lus dans la page. */
  function famillesDuMemo(mot) {
    var trouves = [];
    if (mot.length < 3 || mot === "and") return trouves;
    Array.prototype.forEach.call(document.querySelectorAll("[data-memo-famille]"), function (famille) {
      var titre = famille.querySelector("summary");
      if ((" " + normaliser(titre ? titre.textContent : "") + " ").indexOf(" " + mot + " ") === -1) return;
      Array.prototype.forEach.call(famille.querySelectorAll("th.memo-table__glyphe"), function (cellule) {
        trouves.push(cellule.textContent.trim());
      });
    });
    return trouves;
  }

  /* En anglais seulement, et seulement quand la recherche par noms ne donne
     rien : les résultats déjà trouvés et la recherche française ne changent
     pas (critique du 2026-10-10).
       - « braces » : réessayé sans le -s ou le -es final ;
       - « dead key » : les touches mortes de l'index (entrées « dk: ») ;
       - « caps lock » : les capitales que Caps Lock donne d'un geste (É È À Ç) ;
       - un mot du titre d'une famille du mémo (« math », « currency ») : les
         caractères de cette famille. */
  function chercher(index, requete, nomGrave) {
    var resultat = chercherNoms(index, requete, nomGrave);
    if (!EN || resultat.total) return resultat;
    var mot = normaliser(requete.split("◌").join(""));
    var formes = [mot];
    if (/s$/.test(mot)) formes.push(mot.slice(0, -1));
    if (/es$/.test(mot)) formes.push(mot.slice(0, -2));
    for (var i = 1; i < formes.length; i++) {
      var singulier = chercherNoms(index, formes[i], nomGrave);
      if (singulier.total) return singulier;
    }
    for (var j = 0; j < formes.length; j++) {
      var forme = formes[j];
      var liste = [];
      var mortes = false;
      if (forme === "dead key") {
        mortes = true;
        liste = Object.keys(index).filter(function (c) { return c.indexOf("dk:") === 0; });
      } else if (forme === "caps lock") {
        liste = Object.keys(index).filter(function (c) {
          var methode = c.indexOf("dk:") !== 0 && recommandee(index[c]);
          return methode && methode.layer === "Caps";
        });
      } else {
        liste = famillesDuMemo(forme).filter(function (c) { return index[c]; });
      }
      if (liste.length) return { liste: liste, total: liste.length, mortes: mortes };
    }
    return resultat;
  }

  function monterRecherche(bloc) {
    var clavier = document.getElementById(bloc.getAttribute("data-clavier-recherche"));
    var champ = bloc.querySelector(".clavier-recherche__champ");
    var etat = bloc.querySelector(".clavier-recherche__etat");
    var liste = bloc.querySelector(".clavier-recherche__resultats");
    if (!clavier || !champ || !liste) return;
    bloc.hidden = false;

    /* La couche à rendre quand la liste change ou se vide : celle que le
       visiteur a choisie par un onglet, sinon celle du montage. Lue une fois
       au montage, elle effaçait le choix de l'onglet (critique du
       2026-10-02). */
    var coucheInitiale = clavier.getAttribute("data-couche");
    function coucheDeDepart() {
      return clavier.coucheChoisie || coucheInitiale;
    }

    /* Le nom gravé sur le dessin (celui de l'infobulle), relevé une fois. */
    var nomsGraves = null;
    function nomGrave(caractere) {
      if (!nomsGraves) {
        nomsGraves = {};
        Array.prototype.forEach.call(clavier.querySelectorAll(".clavier__glyphe[data-nom]"), function (g) {
          if (!(g.textContent in nomsGraves)) nomsGraves[g.textContent] = g.getAttribute("data-nom");
        });
      }
      return nomsGraves[caractere] || null;
    }

    /* Les noms de l'index portent l'apostrophe droite (« Trait d'union ») :
       le site écrit l'apostrophe typographique. */
    function nomAffiche(caractere, entree) {
      var grave = nomGrave(caractere);
      if (grave) return grave;
      var invisible = sansDessin(caractere) && NOMS_SANS_DESSIN[caractere.charCodeAt(0)];
      if (invisible) return invisible.charAt(0).toUpperCase() + invisible.slice(1);
      var nom = nomIndex(entree);
      /* Sans nom français dans l'index, le nom est le code : il garde ses
         capitales (« U+1dc6 » s'affichait). */
      if (nom.indexOf("U+") === 0) return T.caractereCode(nom);
      return enPhrase(nom).split("'").join("’");
    }

    /* La frappe en touches dessinées, et les touches à allumer. */
    function frappeDe(index, entree) {
      var methode = recommandee(entree);
      if (!methode) return null;
      var fin = morceauxDe(clavier, methode);
      if (!fin) return null;
      if (methode.type !== "deadkey") {
        /* Un accès direct se dit « Accès direct », comme dans l'infobulle,
           et non par le nom de sa touche (« é : 2 » se lisait comme une
           frappe de 2). */
        if (methode.layer === "Base") fin = { touche: fin.touche, morceaux: [] };
        return { etapes: [fin], couche: COUCHE_DE_LA_COUCHE[methode.layer] || "base" };
      }
      var morte = recommandee(index["dk:" + methode.deadkey.replace(/^dk_/, "")]);
      var debut = morte && morceauxDe(clavier, morte);
      if (!debut) return null;
      return { etapes: [debut, fin], couche: "synthese" };
    }

    function montrer(index, caractere, bouton) {
      var frappe = frappeDe(index, index[caractere]);
      if (!frappe) return;
      Array.prototype.forEach.call(liste.querySelectorAll("[aria-pressed]"), function (b) {
        b.setAttribute("aria-pressed", b === bouton ? "true" : "false");
      });
      appliquerCouche(clavier, frappe.couche, libelleCouche(frappe.couche));
      surligner(clavier, frappe.etapes.map(function (e) { return e.touche.getAttribute("data-position"); }), null);
      /* La touche à presser en premier reste dans le cadre : pour σ, la touche
         morte « * » sortait à droite, S restait seul visible. */
      montrerTouchesChangees(clavier, true, frappe.etapes[0].touche);
      /* Dans le plein écran, la liste peut pousser le dessin hors champ : le
         clavier revient à l'écran, sans faire défiler la page hors du dialog. */
      var cadre = clavier.closest(".clavier-defilement");
      if (cadre && clavier.closest("dialog") && cadre.getBoundingClientRect().top < 0) {
        cadre.scrollIntoView({ block: "start" });
      }
    }

    function afficher(index) {
      var requete = champ.value;
      liste.textContent = "";
      /* Une nouvelle liste éteint la touche du choix précédent. */
      surligner(clavier, null);
      appliquerCouche(clavier, coucheDeDepart(), libelleCouche(coucheDeDepart()));
      var seul = Array.from(requete);
      if (!requete.trim() && !(seul.length === 1 && index[seul[0]])) {
        etat.textContent = "";
        return;
      }
      var resultat = chercher(index, requete, nomGrave);
      var trouves = resultat.liste.filter(function (caractere) { return frappeDe(index, index[caractere]); });
      /* Deux résultats du même nom (« - » et « ‐ », tous deux « Trait
         d’union ») : celui qui n'est pas gravé sur le dessin porte son code. */
      var noms = trouves.map(function (caractere) { return nomAffiche(caractere, index[caractere]); });
      var nombres = {};
      noms.forEach(function (nom) { nombres[nom] = (nombres[nom] || 0) + 1; });
      /* Le compte dit vrai : « 8 caractères trouvés » s'affichait pour
         99 correspondances (critique du 2026-10-02). */
      var total = Math.max(resultat.total, trouves.length);
      etat.textContent = !trouves.length
        ? T.aucunResultat
        : resultat.mortes
          ? T.mortesTrouvees(trouves.length)
          : total > trouves.length
            ? T.premiers(total, trouves.length)
            : T.trouves(trouves.length);
      trouves.forEach(function (caractere, rang) {
        var entree = index[caractere];
        var frappe = frappeDe(index, entree);
        var nom = noms[rang] + (nombres[noms[rang]] > 1 && !nomGrave(caractere) ? " (" + codeDe(caractere) + ")" : "");
        var item = element("li", "clavier-recherche__resultat");
        var bouton = element("button", "clavier-recherche__choix");
        bouton.type = "button";
        bouton.setAttribute("aria-pressed", "false");
        /* Une touche morte de l'index (« dk:acute ») se dessine par son symbole. */
        bouton.appendChild(glyphe("clavier-recherche__glyphe", caractere.indexOf("dk:") === 0 ? (entree.displayChar || "◌") : caractere, false));
        var corps = element("span", "clavier-recherche__corps");
        corps.appendChild(element("span", "clavier-recherche__nom", nom));
        var ligne = element("span", "clavier-recherche__frappe");
        frappe.etapes.forEach(function (etape, rang) {
          if (rang) texte(ligne, T.puisVirgule);
          frappeDans(ligne, etape.morceaux.join("|"));
        });
        corps.appendChild(ligne);
        bouton.appendChild(corps);
        bouton.addEventListener("click", function () { montrer(index, caractere, bouton); });
        item.appendChild(bouton);
        liste.appendChild(item);
      });
      var premier = liste.querySelector(".clavier-recherche__choix");
      if (premier && trouves.length === 1) premier.click();
    }

    champ.addEventListener("focus", function () {
      chargerIndex().catch(function () {
        etat.textContent = T.rechercheIndisponible;
      });
    });
    champ.addEventListener("input", function () {
      chargerIndex().then(afficher).catch(function () {
        etat.textContent = T.rechercheIndisponible;
      });
    });
  }

  /* ——— Avant / après : la même touche sous l'AZERTY traditionnel ——— */

  /* Deux onglets, « AZERTY Global » et « AZERTY traditionnel », au lieu d'un
     bouton dont seul aria-pressed changeait : l'état se lit, et les touches
     qui changent restent cerclées dans les deux vues (critique du
     2026-10-01). */
  Array.prototype.forEach.call(document.querySelectorAll("[data-clavier-disposition]"), function (liste) {
    var clavier = document.getElementById(liste.getAttribute("data-clavier-disposition"));
    var onglets = Array.prototype.slice.call(liste.querySelectorAll("[data-disposition-cible]"));
    if (!clavier || !onglets.length) return;

    function activer(disposition, prendreLeFocus) {
      onglets.forEach(function (onglet) {
        var actif = onglet.getAttribute("data-disposition-cible") === disposition;
        onglet.setAttribute("aria-selected", actif ? "true" : "false");
        onglet.tabIndex = actif ? 0 : -1;
        if (actif && prendreLeFocus) onglet.focus();
      });
      fermer();
      clavier.setAttribute("data-disposition", disposition);
      clavier.setAttribute(
        "aria-label",
        disposition === "traditionnel"
          ? T.traditionnel
          : T.global
      );
    }

    onglets.forEach(function (onglet, rang) {
      onglet.addEventListener("click", function () {
        activer(onglet.getAttribute("data-disposition-cible"), false);
      });
      onglet.addEventListener("keydown", function (evenement) {
        var pas = evenement.key === "ArrowRight" ? 1 : evenement.key === "ArrowLeft" ? -1 : 0;
        if (!pas) return;
        evenement.preventDefault();
        var cible = onglets[(rang + pas + onglets.length) % onglets.length];
        activer(cible.getAttribute("data-disposition-cible"), true);
      });
    });
  });

  /* ——— Rideau 50/50 : comparer AZERTY traditionnel (gauche) et AZERTY Global (droite) ——— */
  function monterRideau(conteneur) {
    var pile = conteneur.querySelector(".clavier-rideau__pile");
    var apres = conteneur.querySelector(".clavier-rideau__apres");
    var avant = conteneur.querySelector(".clavier-rideau__avant");
    var range = conteneur.querySelector(".clavier-rideau__range");
    var statut = conteneur.querySelector("[data-rideau-statut]");
    var poignee = conteneur.querySelector(".clavier-rideau__poignee");
    var boutons = Array.prototype.slice.call(conteneur.querySelectorAll("[data-rideau-cible]"));
    var mobileMq = window.matchMedia ? window.matchMedia("(max-width: 639px)") : null;
    var pctCourant = 50;
    if (!pile || !range) return;

    function texteValeur(pct) {
      return EN
        ? pct + "% Windows, " + (100 - pct) + "% AZERTY Global"
        : pct + " % Windows, " + (100 - pct) + " % AZERTY Global";
    }

    function majBoutons(mode) {
      boutons.forEach(function (btn) {
        var actif = btn.getAttribute("data-rideau-cible") === mode;
        btn.setAttribute("aria-pressed", actif ? "true" : "false");
      });
    }

    function appliquer(valeur) {
      var pct = Math.max(0, Math.min(100, Math.round(Number(valeur))));
      if (isNaN(pct)) pct = 50;
      pctCourant = pct;
      conteneur.style.setProperty("--rideau", pct + "%");
      range.value = String(pct);
      var libelle = texteValeur(pct);
      range.setAttribute("aria-valuetext", libelle);
      if (statut) statut.textContent = libelle;
      if (boutons.length) majBoutons(pct >= 50 ? "traditionnel" : "global");
    }

    function appliquerModeMobile(mode) {
      if (mode === "traditionnel") {
        if (avant) { avant.removeAttribute("aria-hidden"); avant.removeAttribute("inert"); }
        if (apres) { apres.setAttribute("aria-hidden", "true"); apres.setAttribute("inert", ""); }
        appliquer(100);
      } else {
        if (avant) { avant.setAttribute("aria-hidden", "true"); avant.setAttribute("inert", ""); }
        if (apres) { apres.removeAttribute("aria-hidden"); apres.removeAttribute("inert"); }
        appliquer(0);
      }
      majBoutons(mode);
    }

    function syncViewport() {
      if (mobileMq && mobileMq.matches) {
        appliquerModeMobile("global");
      } else {
        if (avant) { avant.setAttribute("aria-hidden", "true"); avant.setAttribute("inert", ""); }
        if (apres) { apres.removeAttribute("aria-hidden"); apres.removeAttribute("inert"); }
        appliquer(50);
      }
    }

    syncViewport();
    if (mobileMq && mobileMq.addEventListener) {
      mobileMq.addEventListener("change", syncViewport);
    }

    boutons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        fermer();
        appliquerModeMobile(btn.getAttribute("data-rideau-cible"));
      });
    });

    if (apres) {
      apres.addEventListener("focusin", function (evenement) {
        if (mobileMq && mobileMq.matches) return;
        var touche = evenement.target.closest ? evenement.target.closest(".clavier__touche") : null;
        if (!touche) return;
        var rectPile = pile.getBoundingClientRect();
        if (!rectPile.width) return;
        var rectTouche = touche.getBoundingClientRect();
        var debutPct = ((rectTouche.left - rectPile.left) / rectPile.width) * 100;
        if (debutPct < pctCourant) {
          appliquer(Math.floor(debutPct));
        }
      });
    }

    range.addEventListener("input", function () {
      fermer();
      appliquer(range.value);
    });
    range.addEventListener("change", function () {
      appliquer(range.value);
    });

    var glisse = false;
    function depuisPointeur(evenement) {
      var rect = pile.getBoundingClientRect();
      if (!rect.width) return;
      var pct = ((evenement.clientX - rect.left) / rect.width) * 100;
      appliquer(pct);
    }

    var cibleDepart = poignee || pile;
    cibleDepart.addEventListener("pointerdown", function (evenement) {
      glisse = true;
      fermer();
      evenement.preventDefault();
      if (cibleDepart.setPointerCapture) {
        try { cibleDepart.setPointerCapture(evenement.pointerId); } catch (e) { /* noop */ }
      }
      depuisPointeur(evenement);
    });

    conteneur.addEventListener("pointermove", function (evenement) {
      if (!glisse) return;
      fermer();
      depuisPointeur(evenement);
    });

    function arreter() {
      glisse = false;
    }

    conteneur.addEventListener("pointerup", arreter);
    conteneur.addEventListener("pointercancel", arreter);
  }

  Array.prototype.forEach.call(document.querySelectorAll(".clavier-plein"), monterPleinEcran);
  Array.prototype.forEach.call(document.querySelectorAll("[data-parcours]"), monterParcours);
  Array.prototype.forEach.call(document.querySelectorAll("[data-clavier-onglets]"), monterOngletsEnPage);
  Array.prototype.forEach.call(document.querySelectorAll(".clavier"), rendreInteractif);
  Array.prototype.forEach.call(document.querySelectorAll("[data-rideau-conteneur]"), monterRideau);
  /* Chargé à la demande (pages caractère, js/v2/essai-a-la-demande.js), ce
     script passe après le premier réglage de shell.js : un cadre qui défilait
     alors, clavier inerte, est devenu une région focalisable. Le clavier
     interactif se parcourt par ses touches : la région n'a plus lieu d'être
     (shell.js l'ôte de lui-même au prochain redimensionnement ; ici, tout de
     suite). */
  Array.prototype.forEach.call(document.querySelectorAll(".clavier-defilement"), function (cadre) {
    if (!cadre.querySelector(".clavier[data-interactif]")) return;
    cadre.removeAttribute("tabindex");
    cadre.removeAttribute("role");
    cadre.removeAttribute("aria-label");
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-clavier-essai]"), monterEssai);
  monterChipsHeros();
  monterSurvolTout();
  Array.prototype.forEach.call(document.querySelectorAll("[data-clavier-recherche]"), monterRecherche);

  /* Pour le mini-essai des pages caractère (js/v2/mini-essai.js, chargé après
     ce script) : la même table, le même dessin allumé, la même lecture des
     touches que l'essai libre, sans en recopier le code. */
  window.AGClavier = {
    donnees: chargerDonneesEssai,
    relierFrappe: relierFrappe,
    valeurFrappe: valeurFrappe
  };

  /* Un clavier dessiné hors parcours dans l'état d'une étape (héros de /dev,
     QCM 2026-09-29) se cale lui aussi sur ses touches surlignées en mobile. */
  Array.prototype.forEach.call(document.querySelectorAll(".clavier"), function (clavier) {
    if (!clavier.closest("[data-parcours]")) montrerTouchesChangees(clavier);
  });
})();
