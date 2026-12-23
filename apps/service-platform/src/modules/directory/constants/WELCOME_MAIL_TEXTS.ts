/** The texts of the welcome mail, by language; `{organization}` is the name of the organization. */
export const WELCOME_MAIL_TEXTS = {
  en: {
    subject: "Welcome to {organization}",
    preview: "An account was created for you in {organization} on Fundus.",
    heading: "Welcome to {organization}",
    intro: "An account was created for you in {organization} on Fundus.",
    signIn: "There is no password: sign in with this address, and you get a code by mail.",
    action: "Sign in",
  },
  de: {
    subject: "Willkommen bei {organization}",
    preview: "Für Sie wurde ein Konto in {organization} auf Fundus angelegt.",
    heading: "Willkommen bei {organization}",
    intro: "Für Sie wurde ein Konto in {organization} auf Fundus angelegt.",
    signIn:
      "Es gibt kein Passwort: Melden Sie sich mit dieser Adresse an, und Sie erhalten einen Code per E-Mail.",
    action: "Anmelden",
  },
} as const;
