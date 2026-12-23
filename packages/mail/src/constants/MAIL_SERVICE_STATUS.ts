import { MAIL_SERVICE_CONTRACT_VERSION } from "./MAIL_SERVICE_CONTRACT_VERSION.ts";

/** The body a mail service answers to `GET /status` with `200`, naming the version of the contract of this package. */
export const MAIL_SERVICE_STATUS: {
  readonly meta: { readonly status: "ok"; readonly contractVersion: typeof MAIL_SERVICE_CONTRACT_VERSION };
} = {
  meta: { status: "ok", contractVersion: MAIL_SERVICE_CONTRACT_VERSION },
} as const;
