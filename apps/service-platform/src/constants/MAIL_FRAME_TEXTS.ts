/** The texts around every system mail, by language: the line before a written-out link and the footer. */
export const MAIL_FRAME_TEXTS = {
  en: {
    linkFallback: "If the button does not work, copy this link into your browser:",
    footer: "This mail was sent automatically by Fundus.",
  },
  de: {
    linkFallback: "Falls die Schaltfläche nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:",
    footer: "Diese E-Mail wurde automatisch von Fundus gesendet.",
  },
} as const;
