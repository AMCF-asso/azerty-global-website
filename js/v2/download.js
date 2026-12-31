/* Refonte — page /download : sélecteur de système, recommandation par détection,
   relais mobile. Règles du plan §5 : la détection recommande, ne redirige jamais,
   ne déclenche jamais de téléchargement ; le contenu complet reste dans le HTML. */

(function () {
  "use strict";

  /* ——— Sélecteur de système (onglets accessibles) ——— */

  var onglets = Array.prototype.slice.call(document.querySelectorAll(".selecteur-os__onglet"));
  if (!onglets.length) return;

  function activerOnglet(os, focus) {
    onglets.forEach(function (onglet) {
      var actif = onglet.dataset.os === os;
      onglet.setAttribute("aria-selected", actif ? "true" : "false");
      onglet.tabIndex = actif ? 0 : -1;
      var panneau = document.getElementById("os-" + onglet.dataset.os);
      if (panneau) panneau.hidden = !actif;
      if (actif && focus) onglet.focus();
    });
  }

  onglets.forEach(function (onglet, index) {
    onglet.addEventListener("click", function () {
      activerOnglet(onglet.dataset.os, false);
    });
    onglet.addEventListener("keydown", function (evenement) {
      var delta = evenement.key === "ArrowRight" ? 1 : evenement.key === "ArrowLeft" ? -1 : 0;
      if (!delta) return;
      evenement.preventDefault();
      var suivant = onglets[(index + delta + onglets.length) % onglets.length];
      activerOnglet(suivant.dataset.os, true);
    });
  });

  /* Liens internes « data-os-target » : choisir l'onglet avant de descendre */
  document.querySelectorAll("[data-os-target]").forEach(function (lien) {
    lien.addEventListener("click", function () {
      activerOnglet(lien.dataset.osTarget, false);
    });
  });

  /* Anciennes ancres conservées (plan §13) : #os-macos, #os-linux, #smartscreen-details…
     Le choix explicite par ancre gagne toujours sur la détection automatique d'OS. */
  var ancreExplicite = false;
  function appliquerFragment() {
    var fragment = window.location.hash.replace("#", "");
    if (!fragment) return false;
    var correspondance = fragment.match(/^os-(windows|macos|linux)$/);
    if (correspondance) {
      activerOnglet(correspondance[1], false);
      ancreExplicite = true;
      return true;
    }
    if (fragment === "smartscreen-details" || fragment === "exe-classique") {
      activerOnglet("windows", false);
      var details = document.getElementById(fragment);
      if (details) details.open = true;
      ancreExplicite = true;
      return true;
    }
    return false;
  }
  window.addEventListener("hashchange", appliquerFragment);
  appliquerFragment();

  /* ——— Détection : une recommandation, jamais une redirection (plan §5) ——— */

  var ligneReco = document.querySelector("[data-os-reco]");
  var ctaPrincipal = document.querySelector("[data-cta-principal]");

  function systemeDetecte() {
    var donnees = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    var agent = navigator.userAgent || "";
    var texte = (donnees + " " + agent).toLowerCase();
    if (texte.indexOf("android") !== -1 || /iphone|ipad|ipod/.test(texte)) return "mobile";
    if (texte.indexOf("win") !== -1) return "windows";
    if (texte.indexOf("mac") !== -1) return "macos";
    if (texte.indexOf("linux") !== -1 || texte.indexOf("x11") !== -1) return "linux";
    return "inconnu";
  }

  var systeme = systemeDetecte();

  var estMobile = systeme === "mobile" || window.matchMedia("(pointer: coarse) and (max-width: 767px)").matches;

  /* Page anglaise (/en/download) : même motif que visionneuse.js. */
  var EN = (document.documentElement.lang || "fr").slice(0, 2) === "en";

  if (ligneReco) {
    if (estMobile) {
      ligneReco.textContent = EN
        ? "AZERTY Global installs from a computer — send yourself the link above."
        : "AZERTY Global s’installe depuis un ordinateur — envoyez-vous le lien ci-dessus.";
    } else if (systeme === "windows") {
      ligneReco.textContent = EN
        ? "Windows detected — Microsoft Store app recommended."
        : "Windows détecté — application Microsoft Store recommandée.";
    } else if (systeme === "macos") {
      ligneReco.textContent = EN
        ? "macOS detected — .keylayout file ready below."
        : "macOS détecté — fichier .keylayout prêt ci-dessous.";
    } else if (systeme === "linux") {
      ligneReco.textContent = EN
        ? "Linux detected — XKB install script ready below."
        : "Linux détecté — script d’installation XKB prêt ci-dessous.";
    }
  }

  if (!ancreExplicite && !estMobile && (systeme === "macos" || systeme === "linux")) {
    activerOnglet(systeme, false);
    if (ctaPrincipal) {
      if (EN) {
        ctaPrincipal.textContent = systeme === "macos" ? "See macOS installation" : "See Linux installation";
      } else {
        ctaPrincipal.textContent = systeme === "macos" ? "Voir l’installation macOS" : "Voir l’installation Linux";
      }
      ctaPrincipal.href = "#installation";
      ctaPrincipal.removeAttribute("target");
      ctaPrincipal.removeAttribute("rel");
    }
  }

  /* ——— Relais mobile : partager ou copier le lien de la page ——— */

  var relais = document.querySelector("[data-relais-mobile]");
  if (relais && estMobile) {
    relais.hidden = false;
    var confirmation = relais.querySelector("[data-relais-confirmation]");
    var boutonCopie = relais.querySelector("[data-relais-copie]");
    var boutonPartage = relais.querySelector("[data-relais-partage]");
    var url = EN ? "https://azerty.global/en/download" : "https://azerty.global/download";

    function copierLien(boutonRetour) {
      var confirmer = function () {
        if (confirmation) confirmation.textContent = EN ? "Link copied." : "Lien copié.";
        if (boutonRetour) {
          var libelle = boutonRetour.dataset.libelleInitial || boutonRetour.textContent;
          boutonRetour.dataset.libelleInitial = libelle;
          boutonRetour.textContent = EN ? "Link copied" : "Lien copié";
          clearTimeout(boutonRetour._minuterieCopie);
          boutonRetour._minuterieCopie = setTimeout(function () { boutonRetour.textContent = libelle; }, 3000);
        }
        if (window.AGMesure) window.AGMesure.evenement("relais_mobile", { moyen: "copie" });
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(confirmer, function () {
          if (confirmation) confirmation.textContent = url;
        });
      } else if (confirmation) {
        confirmation.textContent = url;
      }
    }

    if (ctaPrincipal) {
      ctaPrincipal.textContent = EN ? "Send the link to my computer" : "Envoyer le lien à mon ordinateur";
      ctaPrincipal.href = "#relais-mobile";
      ctaPrincipal.removeAttribute("target");
      ctaPrincipal.removeAttribute("rel");
      ctaPrincipal.addEventListener("click", function (evenement) {
        if (navigator.share) {
          evenement.preventDefault();
          navigator.share({ title: EN ? "Download AZERTY Global" : "Télécharger AZERTY Global", url: url }).then(function () {
            if (window.AGMesure) window.AGMesure.evenement("relais_mobile", { moyen: "partage" });
          }, function () {
            /* partage annulé : rien à faire */
          });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          evenement.preventDefault();
          copierLien(ctaPrincipal);
        }
      });
    }

    if (boutonCopie) {
      boutonCopie.addEventListener("click", function () { copierLien(boutonCopie); });
    }

    if (boutonPartage && navigator.share) {
      boutonPartage.hidden = false;
      boutonPartage.addEventListener("click", function () {
        navigator.share({ title: EN ? "Download AZERTY Global" : "Télécharger AZERTY Global", url: url }).then(function () {
          if (window.AGMesure) window.AGMesure.evenement("relais_mobile", { moyen: "partage" });
        }, function () {
          /* partage annulé : rien à faire, rien à mesurer */
        });
      });
    }
  }
})();
