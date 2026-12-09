/* Comportement de la page /stand (carte de poche mobile-first, QCM 2026-12-09).
   Zéro dépendance externe, CSP 'self', 100 % fonctionnel hors-ligne après chargement :
   1. Relais téléphone -> ordinateur : Web Share API en 1 tap, repli copie presse-papiers.
   2. Rappel agenda .ics généré localement (ce soir 19 h, ou demain 9 h 30 après 18 h 30).
   3. Onglets profils ARIA (Particulier / DSI / Contact) avec support d'ancre (#dsi, #contact). */

(function () {
  "use strict";

  document.documentElement.classList.add("stand-js");

  var URL_TELECHARGEMENT = "https://azerty.global/download";
  var TEXTE_PARTAGE =
    "AZERTY Global (clavier AZERTY amélioré, gratuit et libre) — à installer sur ordinateur (Windows, macOS, Linux) :";

  var statut = document.querySelector("[data-stand-statut]");
  var btnPartage = document.querySelector("[data-stand-partage]");
  var btnCopie = document.querySelector("[data-stand-copie]");
  var btnIcs = document.querySelector("[data-stand-ics]");

  function mesurer(nom, donnees) {
    try {
      if (window.AGMesure) window.AGMesure.evenement(nom, donnees || {});
    } catch (e) { /* la mesure ne bloque jamais l'interaction */ }
  }

  function annoncer(message) {
    if (!statut) return;
    statut.textContent = message;
    statut.hidden = false;
  }

  function copierLien() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(URL_TELECHARGEMENT).then(function () {
        annoncer("Lien copié : " + URL_TELECHARGEMENT + " — collez-le dans vos messages ou notes.");
        mesurer("stand_copie");
        return true;
      }).catch(function () {
        return copieFallback();
      });
    }
    return Promise.resolve(copieFallback());
  }

  function copieFallback() {
    var champ = document.createElement("textarea");
    champ.value = URL_TELECHARGEMENT;
    champ.setAttribute("readonly", "");
    champ.style.position = "fixed";
    champ.style.opacity = "0";
    document.body.appendChild(champ);
    champ.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(champ);
    if (ok) {
      annoncer("Lien copié : " + URL_TELECHARGEMENT + " — collez-le dans vos messages ou notes.");
      mesurer("stand_copie");
    } else {
      annoncer("Adresse à ouvrir sur ordinateur : " + URL_TELECHARGEMENT);
    }
    return ok;
  }

  if (btnPartage) {
    btnPartage.addEventListener("click", function () {
      if (navigator.share) {
        navigator.share({
          title: "Installer AZERTY Global sur mon ordinateur",
          text: TEXTE_PARTAGE,
          url: URL_TELECHARGEMENT
        }).then(function () {
          annoncer("Lien partagé. Ouvrez-le sur votre ordinateur pour installer AZERTY Global.");
          mesurer("stand_partage");
        }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copierLien();
        });
      } else {
        copierLien();
      }
    });
  }

  if (btnCopie) {
    btnCopie.addEventListener("click", function () {
      copierLien();
    });
  }

  /* ——— Génération locale d'un rappel agenda .ics (RFC 5545) ——— */

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatDateLocaleIcs(date) {
    return (
      date.getFullYear() +
      pad2(date.getMonth() + 1) +
      pad2(date.getDate()) +
      "T" +
      pad2(date.getHours()) +
      pad2(date.getMinutes()) +
      "00"
    );
  }

  function formatDateUtcIcs(date) {
    return (
      date.getUTCFullYear() +
      pad2(date.getUTCMonth() + 1) +
      pad2(date.getUTCDate()) +
      "T" +
      pad2(date.getUTCHours()) +
      pad2(date.getUTCMinutes()) +
      pad2(date.getUTCSeconds()) +
      "Z"
    );
  }

  function construireIcs() {
    var maintenant = new Date();
    var debut = new Date(maintenant.getTime());
    /* Avant 18 h 30 : rappel ce soir à 19 h 00. Après : demain matin 9 h 30 au bureau. */
    if (maintenant.getHours() < 18 || (maintenant.getHours() === 18 && maintenant.getMinutes() < 30)) {
      debut.setHours(19, 0, 0, 0);
    } else {
      debut.setDate(debut.getDate() + 1);
      debut.setHours(9, 30, 0, 0);
    }
    var fin = new Date(debut.getTime() + 15 * 60 * 1000);
    var libelle = debut.getHours() === 19 ? "ce soir à 19 h" : "demain à 9 h 30";

    var lignes = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//AMCF//AZERTY Global Stand//FR",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:azerty-global-stand-" + maintenant.getTime() + "@azerty.global",
      "DTSTAMP:" + formatDateUtcIcs(maintenant),
      "DTSTART:" + formatDateLocaleIcs(debut),
      "DTEND:" + formatDateLocaleIcs(fin),
      "SUMMARY:Installer AZERTY Global sur mon ordinateur",
      "URL:https://azerty.global/download",
      "DESCRIPTION:Télécharger AZERTY Global (Windows\\, macOS\\, Linux) : https://azerty.global/download\\nEssayer en ligne : https://azerty.global/testeur\\nAide-mémoire PDF : https://azerty.global/assets/aide-memoire-azerty-global.pdf",
      "BEGIN:VALARM",
      "TRIGGER:-PT5M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Installer AZERTY Global (azerty.global/download)",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    return { contenu: lignes.join("\r\n") + "\r\n", libelle: libelle };
  }

  if (btnIcs) {
    btnIcs.addEventListener("click", function () {
      var ics = construireIcs();
      var blob = new Blob([ics.contenu], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var lien = document.createElement("a");
      lien.href = url;
      lien.download = "installer-azerty-global.ics";
      document.body.appendChild(lien);
      lien.click();
      document.body.removeChild(lien);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      annoncer("Rappel agenda prêt (" + ics.libelle + ") — ouvrez le fichier téléchargé pour l’ajouter.");
      mesurer("stand_ics");
    });
  }

  /* ——— Onglets profils (Particulier / DSI / Contact) ——— */

  var onglets = Array.prototype.slice.call(document.querySelectorAll("[data-stand-onglet]"));
  var panneaux = Array.prototype.slice.call(document.querySelectorAll("[data-stand-panneau]"));

  function activerOnglet(cle, poserFocus) {
    onglets.forEach(function (onglet) {
      var actif = onglet.getAttribute("data-stand-onglet") === cle;
      onglet.setAttribute("aria-selected", actif ? "true" : "false");
      onglet.tabIndex = actif ? 0 : -1;
      if (actif && poserFocus) onglet.focus();
    });
    panneaux.forEach(function (panneau) {
      panneau.hidden = panneau.getAttribute("data-stand-panneau") !== cle;
    });
  }

  if (onglets.length && panneaux.length) {
    var ancre = (window.location.hash || "").replace(/^#/, "").toLowerCase();
    var initial = (ancre === "dsi" || ancre === "contact" || ancre === "perso") ? ancre : "perso";
    activerOnglet(initial, false);

    onglets.forEach(function (onglet, index) {
      onglet.addEventListener("click", function () {
        var cle = onglet.getAttribute("data-stand-onglet");
        activerOnglet(cle, false);
        mesurer("stand_profil", { profil: cle });
      });

      onglet.addEventListener("keydown", function (event) {
        var cible = -1;
        if (event.key === "ArrowRight") cible = (index + 1) % onglets.length;
        else if (event.key === "ArrowLeft") cible = (index - 1 + onglets.length) % onglets.length;
        else if (event.key === "Home") cible = 0;
        else if (event.key === "End") cible = onglets.length - 1;
        if (cible !== -1) {
          event.preventDefault();
          var cle = onglets[cible].getAttribute("data-stand-onglet");
          activerOnglet(cle, true);
          mesurer("stand_profil", { profil: cle });
        }
      });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-stand-vcard]"), function (lien) {
    lien.addEventListener("click", function () {
      mesurer("stand_vcard");
    });
  });
})();
