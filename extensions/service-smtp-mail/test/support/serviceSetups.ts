import { DOWN_PORT, SMTP_PASSWORD } from "./constants.ts";
import type { IServiceSetup } from "./interfaces/IServiceSetup.ts";

/**
 * The configurations of the service the features use, by name. Each runs as a container of its own, started
 * when a scenario first asks for it.
 */
export const serviceSetups: Readonly<Record<string, IServiceSetup>> = {
  // Mailpit offers no STARTTLS: only a service that does not require TLS sends to it.
  plain: { mailServer: "plain", smtp: { isTlsRequired: false } },
  "replica-1": { mailServer: "plain", smtp: { isTlsRequired: false } },
  "replica-2": { mailServer: "plain", smtp: { isTlsRequired: false } },
  "tls-required": { mailServer: "plain", smtp: {} },
  auth: {
    mailServer: "auth",
    smtp: { isTlsRequired: false, user: "mailer", password: "${env:SMTP_PASSWORD}" },
    environment: { SMTP_PASSWORD },
  },
  "wrong-password": {
    mailServer: "auth",
    smtp: { isTlsRequired: false, user: "mailer", password: "${env:SMTP_PASSWORD}" },
    environment: { SMTP_PASSWORD: "wrong-password" },
  },
  chaos: { mailServer: "chaos", smtp: { isTlsRequired: false } },
  down: { mailServer: "plain", smtp: { isTlsRequired: false, port: DOWN_PORT } },
};
