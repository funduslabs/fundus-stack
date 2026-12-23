/** The signing secret the platform and the service of the run share. */
export const SIGNING_SECRET = `whsec_${Buffer.from("fundus-smtp-mail-service-tests").toString("base64")}`;

/** The password Mailpit `auth` accepts for the user `mailer`. */
export const SMTP_PASSWORD = "right-password-4711";

/** The sender of every mail of the tests. */
export const SENDER = { address: "no-reply@fundus.example", name: "Fundus" } as const;

/** The code in every sign-in mail of the tests, which no log may contain. */
export const SIGN_IN_CODE = "482915";

/** The port inside Mailpit where nothing listens: a mail server that is down. */
export const DOWN_PORT = 2525;

/** The path of the operations below the service's port. */
export const API_PATH = "/api/smtp-mail/v1";
