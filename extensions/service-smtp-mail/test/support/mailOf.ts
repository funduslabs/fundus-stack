import { randomUUID } from "node:crypto";
import type { IMail } from "@fundusstack/server-sdk/mail";
import { SENDER, SIGN_IN_CODE } from "./constants.ts";

/** The subject of every mail of the tests, by kind. */
export const SUBJECTS: Readonly<Record<string, string>> = {
  "sign-in-code": "Dein Anmeldecode",
  invitation: "Your invitation",
};

/**
 * A finished mail of the platform to the recipient, valid for ten minutes: a sign-in mail carries
 * `SIGN_IN_CODE` in its HTML and its text, in German.
 *
 * @param kind - The kind of the mail.
 * @param recipient - The address of the recipient.
 * @returns The mail.
 */
export function mailOf(kind: string, recipient: string): IMail {
  return {
    id: randomUUID(),
    kind,
    sender: SENDER,
    recipient: { address: recipient, name: "Ada Lovelace" },
    subject: SUBJECTS[kind] ?? `A mail of the kind ${kind}`,
    html: `<!doctype html><html lang="de"><body><p>Dein Anmeldecode ist <strong>${SIGN_IN_CODE}</strong>.</p></body></html>`,
    text: `Dein Anmeldecode ist ${SIGN_IN_CODE}. Er gilt 10 Minuten.`,
    language: "de",
    expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
  };
}
