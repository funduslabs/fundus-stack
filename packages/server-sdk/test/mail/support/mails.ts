import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { signWebhook } from "@fundusstack/server-sdk/webhooks";
import type { IMail } from "@fundusstack/server-sdk/mail";

/** The signing secret of the tests: `whsec_` and 32 bytes. */
export const SECRET: string = `whsec_${Buffer.alloc(32, 7).toString("base64")}`;

/** Another valid secret, which the mail service does not know. */
export const OTHER_SECRET: string = `whsec_${Buffer.alloc(32, 9).toString("base64")}`;

/** A sign-in code mail that expires in 10 minutes. */
export function mailOf(overrides: Partial<IMail> = {}): IMail {
  return {
    id: createUuidV7(),
    kind: "sign-in-code",
    sender: { address: "no-reply@acme.example", name: "Acme" },
    recipient: { address: "ada@example.com" },
    subject: "Your sign-in code",
    html: "<!doctype html><html><body><p>Your code is <b>123456</b>.</p></body></html>",
    text: "Your code is 123456.",
    language: "en",
    expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
    ...overrides,
  };
}

/** The body of `POST /mails` for a mail, with extra attributes. */
export function bodyOf(mail: IMail, extra: Record<string, unknown> = {}): string {
  const { id, ...attributes } = mail;
  return JSON.stringify({ data: { type: "mails", id, attributes: { ...attributes, ...extra } } });
}

/** The arguments of the signed request */
interface ISignedArgs {
  /** `webhook-id`. */
  readonly id: string;
  /** The body to sign. */
  readonly body: string;
  /** The secret to sign with; default `SECRET`. */
  readonly secret?: string;
  /** Seconds since the epoch; default now. */
  readonly timestamp?: number;
}

/** The Standard Webhooks headers of a request the platform signed. */
export function signedHeaders(input: ISignedArgs): Record<string, string> {
  const timestamp = input.timestamp ?? Math.floor(Date.now() / 1000);
  const signature = signWebhook({
    secret: input.secret ?? SECRET,
    id: input.id,
    timestamp,
    body: input.body,
  });
  return { "webhook-id": input.id, "webhook-timestamp": String(timestamp), "webhook-signature": signature };
}
