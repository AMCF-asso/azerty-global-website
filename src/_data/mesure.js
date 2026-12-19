/* Ce que le site mesure, et rien d'autre.
 *
 * ⛔ Source unique. /confidentialite lit ce fichier au build ; aucune page
 * n'écrit un nom d'outil à la main. Motif : la v1 décrivait sa mesure dans un
 * texte figé, et le jour où un outil a changé, la page a continué de décrire
 * l'ancien sans que rien ne le signale.
 *
 * ⛔ Contrat pour la session T3, qui posera les balises sur le site v2
 * (décision D40 du 2026-09-14, GTM + GA4 + Umami) : ce fichier et les balises
 * réellement servies se modifient dans le même commit. Un outil ici que le
 * site ne charge pas est une déclaration fausse ; un outil chargé qui n'est
 * pas ici l'est tout autant.
 *
 * ✅ T3 installée le 2026-09-18, remplacée le 2026-10-05 par js/v2/mesure.js
 * (plan de marquage operations/2026-10-05-mesure-audience) : src/_includes/v2/
 * base.njk et les coquilles v1 encore servies (base.njk, base-en.njk : pages EN,
 * /bienvenue, /clavier-americain) ne chargent que ce script, qui pose Umami
 * sur azerty.global seulement, hors opposition. Les événements envoyés sont
 * ceux de sa liste blanche ; le rôle ci-dessous les résume.
 *
 * ✅ Google Tag Manager puis GA4 retirés de la v2 le 2026-10-05 (QCM
 * d'Antoine) : sans bannière, le consentement reste refusé et la propriété
 * G-TC56EMYBKY n'enregistrait rien (0 événement depuis avril 2024). GA4 ne
 * reviendrait qu'avec une bannière, pour les conversions Ad Grants. Le
 * conteneur GTM-PWWRV6JT ne sert plus que la v1 jusqu'à la bascule.
 *
 * ✅ Le beacon Cloudflare Web Analytics — servi par la coquille v1, absent de
 * D40 — est abandonné sur la v2 (arbitrage d'Antoine du 2026-09-18) : Umami
 * suffit à la mesure d'audience, un outil de moins à divulguer.
 * Retiré aussi des coquilles v1 (base.njk, base-en.njk) le 2026-09-23 : les
 * pages anglaises le chargeaient encore sans qu'il soit déclaré (audit A017).
 */

module.exports = {
  /* Outils de mesure d'audience servis par le site. */
  outils: [
    {
      nom: "Umami",
      role: "Compter les pages consultées, le pays d’origine et le type d’appareil, ainsi que les actions sur le site, comme les téléchargements, le parcours du testeur, les essais du clavier, les copies de caractères et les formulaires envoyés.",
      operateur: "Umami Software, Inc.",
      cookie: false,
      detail:
        "Aucun cookie ni identifiant déposé sur votre appareil. Votre adresse IP sert à déduire le pays et à regrouper les pages d’une même visite. Les statistiques sont conservées 6 mois.",
      /* Relevé du 2026-12-19 (umami.is/pricing, FAQ) : « servers are located in the US and EU », sans garantie
         de région par client ; forfait Hobby : 6 mois de conservation (confirmé par Antoine, compte en Hobby).
         Accord de sous-traitance avec clauses contractuelles types : umami.is/dpa. */
      hebergement: "États-Unis et Union européenne",
      conservation: "6 mois",
      baseLegale: "Intérêt légitime de l’éditeur à évaluer l’audience de son site"
    }
  ],

  /* Ce que le site garde dans le navigateur du visiteur, et qui n'en sort
     jamais. Une entrée par usage réel, jamais une catégorie. */
  stockageLocal: [
    {
      quoi: "Votre choix de thème clair ou sombre",
      cle: "ag-theme",
      duree: "Jusqu’à ce que vous effaciez les données de ce site dans votre navigateur"
    },
    {
      quoi: "Votre refus de la mesure d’audience, si vous l’avez exprimé",
      cle: "ag-mesure-refusee et umami.disabled",
      duree: "Jusqu’à ce que vous réautorisiez la mesure ou effaciez les données de ce site"
    },
    {
      quoi: "Votre fermeture de l’annonce affichée sous l’en-tête, quand il y en a une",
      cle: "ag-bandeau-osxp-2026",
      duree: "Jusqu’à ce que vous effaciez les données de ce site dans votre navigateur"
    },
    {
      quoi: "Le brouillon du questionnaire détaillé, pour ne pas perdre vos réponses : vos choix seulement, sans vos textes ni votre e-mail",
      cle: "brouillon du formulaire",
      duree: "Effacé à l’envoi du formulaire, par vos soins, ou à votre retour sur le questionnaire après 24 heures"
    }
  ],

  /* Acheminement des formulaires. Le transfert hors UE est une limite réelle :
     elle se lit à côté du formulaire concerné, jamais en bas de page. */
  formulaires: {
    prestataire: "Web3Forms",
    operateur: "Web3Creative, Inde",
    serveurs: "États-Unis",
    conservation:
      "Selon sa documentation, le prestataire ne conserve pas les soumissions et purge périodiquement ses journaux techniques.",
    replis: "Écrire directement à contact@azerty.global"
  },

  /* Vérification anti-spam des formulaires (js/v2/captcha.js, S-02 du
     2026-10-05) : seule option de l'offre gratuite de Web3Forms, chargée à la
     première interaction avec un formulaire. Certification DPF active, à
     renouveler le 2027-08-12 (dataprivacyframework.gov, participant 6388, lu
     le 2026-10-05 ; politique hCaptcha du 2025-10-07). */
  antispam: {
    prestataire: "hCaptcha",
    operateur: "Intuition Machines, Inc., États-Unis, certifiée Data Privacy Framework",
    role: "Vérification anti-spam des formulaires, chargée seulement quand vous commencez à en remplir un."
  },

  /* Copie des réponses du questionnaire détaillé, arrêtée le 2026-09-05 (6695ff2) :
     la feuille garde les réponses reçues avant, conservées 1 an (décision
     d'Antoine du 2026-09-23). */
  questionnaireSheets: {
    prestataire: "Google Sheets",
    operateur: "Google LLC, États-Unis, certifiée Data Privacy Framework",
    conservation: "1 an"
  },

  /* Dons et adhésions, sur /soutien et depuis l'application. */
  helloasso: {
    nom: "HelloAsso",
    operateur: "HelloAsso, France",
    role: "Encaissement des dons et des adhésions à l’AMCF. HelloAsso transmet à l’AMCF votre identité, votre e-mail, le montant et, si son formulaire la demande, votre adresse. L’AMCF ne délivre pas de reçu fiscal pour l’instant."
  },

  /* Hébergement du site lui-même. */
  hebergeur: {
    nom: "Cloudflare Pages",
    operateur: "Cloudflare, Inc.",
    role: "Servir les pages du site et ses fichiers, et masquer aux robots les adresses e-mail affichées : un petit script de Cloudflare les rétablit dans votre navigateur."
  },

  /* Durées de conservation par l'AMCF (choix d'Antoine du 2026-12-19 : durées usuelles
     proposées). Les statistiques d'audience et le questionnaire ont leur durée plus haut. */
  conservation: [
    { quoi: "Messages, demandes et bilans de pilote", duree: "3 ans après le dernier échange" },
    { quoi: "Données des adhérents", duree: "la durée de l’adhésion, puis 3 ans" },
    { quoi: "Justificatifs de dons et pièces comptables", duree: "10 ans, obligation légale" }
  ],

  /* Adresse dédiée aux demandes RGPD. */
  contactDonnees: "privacy@azerty.global",

  /* AZERTY Coach, serveur MCP en lecture seule (https://mcp.azerty.global/mcp).
     Éditeur : Antoine Olivier à titre personnel, contact : contact@ (choix
     d'Antoine, QCM relayé par la session mère, 2026-11-05). privacy@ n'est
     pas utilisé ici : l'alias n'est pas prouvé. Les pages /coach, /conditions-azerty-coach et la section
     « AZERTY Coach » de /confidentialite lisent ce seul bloc.
     Faits : coach-mcp, wrangler.jsonc (journaux d'invocation coupés) et
     src/worker/entry.ts (le journal garde la méthode, le nom de l'outil et le
     statut, jamais les arguments ni le texte), audit du 2026-11-05. */
  coach: {
    url: "https://mcp.azerty.global/mcp",
    editeur: "Antoine Olivier, à titre personnel",
    editeurCourt: "Antoine Olivier",
    editeurEn: "Antoine Olivier, in a personal capacity",
    contactSupport: "contact@azerty.global",
    hebergeur: "Cloudflare Workers",
    operateur: "Cloudflare, Inc."
  },

  /* Date de dernière relecture du contenu de cette déclaration. Elle se met à
     jour à la main, à chaque changement réel : c'est une information utile au
     lecteur, contrairement à un horodatage de build. */
  relu: "2026-12-19"
};
