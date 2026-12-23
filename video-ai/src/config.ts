/**
 * LE SEUL FICHIER À MODIFIER pour adapter la vidéo :
 * textes, couleurs, durées, zone de sécurité, logo et son.
 *
 * Après un changement de `durations`, relancer `npm run soundtrack`
 * pour recaler la musique sur les nouvelles coupes.
 */

export type MotifName = "rings" | "bars" | "moon";

export const format = {
  width: 1080,
  height: 1920,
  fps: 30,
};

/**
 * Chaque texte est une liste de lignes : une chaîne = une ligne à l'écran.
 * La taille s'ajuste seule à la largeur disponible. Pour rester bien grand,
 * viser 12 caractères maximum par ligne et 3 lignes maximum.
 */
export const texts = {
  // Scène 1 : [ACCROCHE]
  hook: ["Ton temps", "t’échappe."],

  // Scène 2 : [PROBLÈME], affiché en deux temps
  problem: {
    first: ["Tout est", "urgent."],
    second: ["Rien", "n’avance."],
    // Étiquettes qui s'accumulent à l'écran (8 au maximum)
    notifications: [
      "Réunion 14 h",
      "12 e-mails",
      "URGENT",
      "Appel manqué",
      "T’as 2 min ?",
      "Re: Re: Re:",
      "Relance client",
      "Pour hier",
    ],
  },

  // Scène 3 : [SOLUTION]
  solution: ["Une seule", "priorité", "par jour."],

  // Scène 4 : [BÉNÉFICE 1] [BÉNÉFICE 2] [BÉNÉFICE 3]
  benefits: [
    { lines: ["Esprit", "clair"], motif: "rings" },
    { lines: ["Vrais", "progrès"], motif: "bars" },
    { lines: ["Soirées", "libres"], motif: "moon" },
  ] as { lines: string[]; motif: MotifName }[],

  // Scène 5 : [APPEL À L'ACTION]
  cta: {
    lines: ["Quelle est", "la tienne\u00A0?"],
    button: "Réponds en commentaire",
    // PLACEHOLDER : à remplacer par ton compte ("" pour masquer)
    handle: "@toncompte",
  },
};

export const colors = {
  ink: "#070A2B",
  cobalt: "#1F35FF",
  ice: "#EEF1FF",
  sun: "#FFD21F",
};

/** Durées en secondes. Total actuel : 15 s. */
export const durations = {
  hook: 2,
  problem: 3,
  solution: 4,
  benefits: 4,
  cta: 2,
};

/** Marges (px) recouvertes par l'interface d'Instagram et de TikTok. */
export const safeZone = {
  top: 220,
  bottom: 420,
  left: 80,
  right: 110,
};

export const brand = {
  // Exemple : "images/logo.png" (dans public/). null = pas de logo.
  logo: null as string | null,
};

export const media = {
  // Plan vidéo facultatif derrière l'accroche, par exemple généré par IA
  // (voir public/README.md). Exemple : "videos/hook.mp4".
  // null = fond animé en code, aucune vidéo nécessaire.
  hookVideo: null as string | null,
};

export const audio = {
  // Fichier dans public/. null = vidéo muette.
  file: "audio/soundtrack.wav" as string | null,
  volume: 1,
};
