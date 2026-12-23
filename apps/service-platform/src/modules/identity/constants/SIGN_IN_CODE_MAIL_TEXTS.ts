/** The texts of the mail with a sign-in code, by language; `{minutes}` is how long the code works, more than one minute. */
export const SIGN_IN_CODE_MAIL_TEXTS = {
  en: {
    subject: "Your sign-in code",
    preview: "Enter it to sign in to Fundus.",
    heading: "Your sign-in code",
    intro: "Enter this code to sign in to Fundus. Your sign-in code is:",
    validity: "It is valid for {minutes} minutes and works only once.",
    validityOneMinute: "It is valid for 1 minute and works only once.",
    unexpected: "If you did not try to sign in, ignore this mail. Nobody can sign in without the code.",
  },
  de: {
    subject: "Ihr Anmeldecode",
    preview: "Geben Sie ihn ein, um sich bei Fundus anzumelden.",
    heading: "Ihr Anmeldecode",
    intro: "Geben Sie diesen Code ein, um sich bei Fundus anzumelden. Ihr Anmeldecode lautet:",
    validity: "Er ist {minutes} Minuten gültig und funktioniert nur einmal.",
    validityOneMinute: "Er ist 1 Minute gültig und funktioniert nur einmal.",
    unexpected:
      "Falls Sie sich nicht anmelden wollten, ignorieren Sie diese E-Mail. Ohne den Code kann sich niemand anmelden.",
  },
} as const;
