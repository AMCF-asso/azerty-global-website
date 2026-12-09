/* Comportement de la page /stand (mobile-first, tablette et ordinateur, QCM 2026-12-09).
   Zéro dépendance externe, CSP 'self', 100 % fonctionnel hors-ligne après chargement :
   1. Preuve multi-exemples (Majuscules / Français « » œ / Code { }).
   2. Relais téléphone -> ordinateur : Web Share API en 1 tap, repli copie presse-papiers.
   3. Rappel agenda .ics généré localement (ce soir 19 h, ou demain 9 h 30 après 18 h 30).
   4. Partage collègue sur tablette/ordinateur (copie d'un message prêt à envoyer).
   5. Onglets profils ARIA (Particulier / DSI / Contact) avec support d'ancre (#dsi, #contact). */

(function () {
  "use strict";

  document.documentElement.classList.add("stand-js");

  var URL_TELECHARGEMENT = "https://azerty.global/download";
  var TEXTE_PARTAGE =
    "AZERTY Global (clavier AZERTY amélioré, gratuit et libre) — à installer sur ordinateur (Windows, macOS, Linux) :";
  var MESSAGE_COLLEGUE =
    "Je te partage AZERTY Global : un clavier AZERTY amélioré, gratuit et libre (majuscules accentuées É È Ç À, guillemets « », œ et symboles de code sans changer nos habitudes). À essayer sur Windows, macOS ou Linux : https://azerty.global/download";

  var statut = document.querySelector("[data-stand-statut]");
  var btnPartage = document.querySelector("[data-stand-partage]");
  var btnsCopie = Array.prototype.slice.call(document.querySelectorAll("[data-stand-copie]"));
  var btnsIcs = Array.prototype.slice.call(document.querySelectorAll("[data-stand-ics]"));
  var btnCollegue = document.querySelector("[data-stand-collegue]");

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

  function copierTexte(texte, messageOk, evenement) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texte).then(function () {
        annoncer(messageOk);
        if (evenement) mesurer(evenement);
        return true;
      }).catch(function () {
        return copieFallback(texte, messageOk, evenement);
      });
    }
    return Promise.resolve(copieFallback(texte, messageOk, evenement));
  }

  function copieFallback(texte, messageOk, evenement) {
    var champ = document.createElement("textarea");
    champ.value = texte;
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
      annoncer(messageOk);
      if (evenement) mesurer(evenement);
    } else {
      annoncer("Adresse à ouvrir sur ordinateur : " + URL_TELECHARGEMENT);
    }
    return ok;
  }

  function copierLien() {
    return copierTexte(
      URL_TELECHARGEMENT,
      "Lien copié : " + URL_TELECHARGEMENT + " — collez-le dans vos messages ou notes.",
      "stand_copie"
    );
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

  btnsCopie.forEach(function (btn) {
    btn.addEventListener("click", function () {
      copierLien();
    });
  });

  if (btnCollegue) {
    btnCollegue.addEventListener("click", function () {
      copierTexte(
        MESSAGE_COLLEGUE,
        "Message prêt à envoyer copié — collez-le dans Teams, Slack ou un e-mail.",
        "stand_collegue"
      );
    });
  }

  /* ——— Preuve multi-exemples (DOM sûr sans innerHTML) ——— */

  var EXEMPLES = {
    maj: {
      apres: [
        { t: "Ç", a: true }, { t: "A G" }, { t: "È", a: true },
        { t: "LE D" }, { t: "É", a: true }, { t: "J" }, { t: "À", a: true }
      ],
      avant: [
        { t: "9", a: true }, { t: "A G" }, { t: "7", a: true },
        { t: "LE D" }, { t: "2", a: true }, { t: "J" }, { t: "0", a: true }
      ],
      legende: [{ t: "Les mêmes touches, avec " }, { k: "Verr.\u00A0Maj." }, { t: " activé." }]
    },
    fr: {
      apres: [
        { t: "«", a: true }, { t: "\u00A0C" }, { t: "’", a: true },
        { t: "est un v" }, { t: "œ", a: true }, { t: "u\u00A0" }, { t: "»", a: true }
      ],
      avant: [
        { t: "\"", a: true }, { t: "C" }, { t: "'", a: true },
        { t: "est un v" }, { t: "oe", a: true }, { t: "u" }, { t: "\"", a: true }
      ],
      legende: [{ t: "Guillemets et e dans l’o (œ) directs, sans code Alt." }]
    },
    code: {
      apres: [
        { t: "{ }", a: true }, { t: "  " }, { t: "[ ]", a: true }, { t: "  " }, { t: "\\ |", a: true }
      ],
      avant: [
        { t: "AltGr + 4, 5, 8, 6…" }
      ],
      legende: [{ t: "Sous les doigts avec " }, { k: "AltGr" }, { t: " sur la rangée de repos (D F G H J K)." }]
    }
  };

  var elApres = document.querySelector("[data-preuve-apres]");
  var elAvant = document.querySelector("[data-preuve-avant]");
  var elLegende = document.querySelector("[data-preuve-legende]");
  var pucesPreuve = Array.prototype.slice.call(document.querySelectorAll("[data-preuve-mode]"));

  function remplirSegments(cible, segments) {
    if (!cible) return;
    while (cible.firstChild) cible.removeChild(cible.firstChild);
    segments.forEach(function (seg) {
      if (seg.k) {
        var kbd = document.createElement("kbd");
        kbd.textContent = seg.k;
        cible.appendChild(kbd);
      } else if (seg.a) {
        var span = document.createElement("span");
        span.className = "accent";
        span.textContent = seg.t;
        cible.appendChild(span);
      } else {
        cible.appendChild(document.createTextNode(seg.t));
      }
    });
  }

  pucesPreuve.forEach(function (puce) {
    puce.addEventListener("click", function () {
      var mode = puce.getAttribute("data-preuve-mode");
      var ex = EXEMPLES[mode];
      if (!ex) return;
      pucesPreuve.forEach(function (p) {
        p.setAttribute("aria-pressed", p === puce ? "true" : "false");
      });
      remplirSegments(elApres, ex.apres);
      remplirSegments(elAvant, ex.avant);
      remplirSegments(elLegende, ex.legende);
      mesurer("stand_exemple", { mode: mode });
    });
  });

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

  btnsIcs.forEach(function (btn) {
    btn.addEventListener("click", function () {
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
  });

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

    var lienVersContact = document.querySelector("[data-stand-vers-contact]");
    if (lienVersContact) {
      lienVersContact.addEventListener("click", function (event) {
        event.preventDefault();
        activerOnglet("contact", false);
        var section = document.getElementById("profils");
        if (section && section.scrollIntoView) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-stand-vcard]"), function (lien) {
    lien.addEventListener("click", function () {
      mesurer("stand_vcard");
    });
  });
})();
