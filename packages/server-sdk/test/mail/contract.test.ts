import { describe, expect, it } from "vitest";
import document from "@fundusstack/server-sdk/mail/mailService.v1.json" with { type: "json" };
import {
  MAIL_KINDS,
  MAIL_SERVICE_CONTRACT_VERSION,
  MAIL_SERVICE_STATUS,
  mailSchema,
} from "@fundusstack/server-sdk/mail";
import { mailRequestSchema, responseSchemaOf } from "./support/contractSchemaOf.ts";
import { bodyOf, mailOf } from "./support/mails.ts";

describe("mailService.v1.json", () => {
  it("has the version the package implements", () => {
    expect(document.info.version).toBe(MAIL_SERVICE_CONTRACT_VERSION);
  });

  it("names every kind the package knows", () => {
    for (const kind of MAIL_KINDS) {
      expect(document.components.schemas.MailAttributes.properties.kind.description).toContain(`\`${kind}\``);
    }
  });

  it("documents the status a mail service answers", () => {
    expect(responseSchemaOf("/status", "get", 200)?.parse(MAIL_SERVICE_STATUS)).toEqual(MAIL_SERVICE_STATUS);
  });

  it.each([
    ["a mail", {}],
    ["a mail without display names", { sender: { address: "no-reply@acme.example" } }],
    ["a mail in German", { language: "de", kind: "deletion-reminder" }],
  ])("and the package accept %s alike", (_case, overrides) => {
    const mail = mailOf(overrides);
    expect(mailRequestSchema().safeParse(JSON.parse(bodyOf(mail))).success).toBe(true);
    expect(mailSchema.safeParse(mail).success).toBe(true);
  });

  it.each([
    ["an empty subject", { subject: "" }],
    ["a kind in capitals", { kind: "Sign-In" }],
    ["a language that is no tag", { language: "English" }],
    ["an address without @", { recipient: { address: "ada" } }],
    ["an ID that is no UUID", { id: "mail-1" }],
    ["an expiry that is no timestamp", { expiresAt: "tomorrow" }],
  ])("and the package refuse %s alike", (_case, overrides) => {
    const mail = mailOf(overrides);
    expect(mailRequestSchema().safeParse(JSON.parse(bodyOf(mail))).success).toBe(false);
    expect(mailSchema.safeParse(mail).success).toBe(false);
  });
});
