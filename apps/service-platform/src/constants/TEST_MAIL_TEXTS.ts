/** The texts of the test mail of the server command `send-test-mail`, by language. */
export const TEST_MAIL_TEXTS = {
  en: {
    subject: "Test mail from Fundus",
    preview: "The mail service of your installation works.",
    heading: "Test mail",
    intro: "An operator sent this mail with the server command send-test-mail to check the mail service.",
    note: "You need to do nothing. If you did not expect this mail, tell the operator of your installation.",
  },
  de: {
    subject: "Test-E-Mail von Fundus",
    preview: "Der Mail-Service Ihrer Installation funktioniert.",
    heading: "Test-E-Mail",
    intro:
      "Ein Operator hat diese E-Mail mit dem Server-Befehl send-test-mail gesendet, um den Mail-Service zu prüfen.",
    note: "Sie müssen nichts tun. Falls Sie diese E-Mail nicht erwartet haben, informieren Sie den Operator Ihrer Installation.",
  },
} as const;
