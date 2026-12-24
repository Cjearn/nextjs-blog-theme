/**
 * Épisode 1 de « Designed to Trick You » : textes, couleurs, durées et clics.
 *
 * Après un changement de `durations` ou de `cues`, relancer
 * `npm run cancel:soundtrack` pour recaler la musique et les bruits de clic.
 */

/** Durées en secondes (multiples de 0,5 : la musique est à 120 BPM). */
export const durations = {
  hook: 4,
  join: 4,
  leave: 10,
  name: 6,
  trick: 7,
  redesign: 9,
  cta: 5,
};

export const colors = {
  hot: "#FF4419", // ce qui crie : les boutons pièges
  blush: "#FFD3DE", // le monde du piège
  plum: "#2A0B33",
  mint: "#B9F5CF", // le monde du design honnête
  white: "#FFFFFF",
  mute: "#8F7B95", // ce qu'on cherche à cacher
};

export const texts = {
  hook: {
    title: ["This cancel", "button cost", "Amazon"],
    button: "Cancel",
    amount: 2_500_000_000,
    money: ["$2.5", "billion"],
    note: "Amazon settled FTC claims over Prime sign-up and cancellation in 2025, without admitting wrongdoing.",
  },
  join: {
    title: ["Joining", "Prime?"],
    button: "Join now",
    answer: ["One or", "two clicks."],
  },
  leave: {
    title: ["Leaving?"],
    // Copie parodique et originale : ce ne sont pas les écrans d'Amazon.
    // Total : 4 pages, 6 clics, 15 options, les chiffres de la plainte FTC.
    pages: [
      {
        title: ["Wait!", "Don’t go."],
        options: [
          "Keep my perks",
          "Remind me later",
          "See my perks",
          "Continue",
        ],
      },
      {
        title: ["Sure", "about that?"],
        options: ["Switch and save", "Pause instead", "Talk to us", "Continue"],
      },
      {
        title: ["But… your", "perks!"],
        options: ["Keep it all", "Stay a month", "Compare plans", "Continue"],
      },
      {
        title: ["One last", "chance!"],
        options: ["I’ll stay", "Decide tomorrow", "End it"],
      },
    ],
    summary: "The FTC counted",
    counters: ["pages", "clicks", "options"],
    note: "Illustrated screens. Figures: FTC complaint, 2023. Amazon has since simplified cancelling.",
  },
  name: {
    question: ["Its internal", "nickname?"],
    name: ["“Iliad”"],
    punchline: ["Like the epic about", "a very long war."],
  },
  trick: {
    title: ["Here’s", "the trick."],
    loud: ["Make “stay”", "loud."],
    quiet: ["Make “leave”", "quiet."],
    stay: "STAY",
    leave: "leave",
  },
  redesign: {
    title: ["Here’s how", "I’d design it."],
    steps: [["One screen."], ["Two equal", "buttons."], ["Done."]],
    cardTitle: ["Cancel", "your plan?"],
    keep: "Keep plan",
    cancel: "Cancel plan",
    success: ["Cancelled.", "Take care!"],
  },
  cta: {
    title: ["Which app", "should I", "fix next?"],
    button: "Tell me in the comments",
    // Exemples de réponses, pour donner envie de commenter
    replies: ["My gym app", "Food delivery", "Airlines"],
    series: "Designed to Trick You",
    // PLACEHOLDER : à remplacer par ton compte ("" pour masquer)
    handle: "@youraccount",
  },
};

/** Moments clés, en images (30 par seconde) depuis le début de leur scène. */
export const cues = {
  hook: { clicks: [20, 32, 42, 50, 56, 61, 65], money: 78 },
  join: { click: 45 },
  leave: {
    pages: [38, 92, 134, 172],
    clicks: [66, 82, 120, 150, 162, 194],
    summary: 204,
  },
  name: { name: 60, punchline: 98 },
  trick: { loud: 45, beats: [60, 75, 90], quiet: 112 },
  redesign: {
    edit: 45,
    deletes: [60, 70, 80],
    equalize: 98,
    steps: [120, 150, 218],
    click: 210,
  },
  cta: { click: 75 },
};

export const audioFile: string | null = "audio/cancel-button.wav";
