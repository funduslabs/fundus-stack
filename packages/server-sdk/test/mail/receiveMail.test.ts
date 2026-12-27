import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { describe, expect, it } from "vitest";
import {
  isMailExpired,
  MAIL_REQUEST_TOLERANCE_SECONDS,
  receiveMail,
  verifyMailServiceRequest,
} from "@fundusstack/server-sdk/mail";
import { bodyOf, mailOf, OTHER_SECRET, SECRET, signedHeaders } from "./support/mails.ts";

/** A signed `POST /mails` of a mail, as a mail service receives it. */
function requestOf(mail = mailOf(), options: { readonly secret?: string; readonly timestamp?: number } = {}) {
  const body = bodyOf(mail);
  return { secret: SECRET, body, headers: signedHeaders({ id: mail.id, body, ...options }) };
}

describe("receiveMail", () => {
  it("returns the mail of a request with a valid signature", () => {
    const mail = mailOf();
    expect(receiveMail(requestOf(mail))).toEqual({ isOk: true, value: mail });
  });

  it("refuses a request signed with another secret", () => {
    const result = receiveMail(requestOf(mailOf(), { secret: OTHER_SECRET }));
    expect(result).toMatchObject({ isOk: false, error: { code: "unauthenticated" } });
  });

  it.each(["webhook-id", "webhook-timestamp", "webhook-signature"])(
    "refuses a request without %s",
    (name) => {
      const request = requestOf();
      const headers = { ...request.headers, [name]: undefined };
      expect(receiveMail({ ...request, headers })).toMatchObject({
        isOk: false,
        error: { code: "unauthenticated", detail: "The request carries no signature of the platform." },
      });
    },
  );

  it("refuses a request whose signature is too old, or from the future", () => {
    const now = Math.floor(Date.now() / 1000);
    for (const timestamp of [
      now - MAIL_REQUEST_TOLERANCE_SECONDS - 5,
      now + MAIL_REQUEST_TOLERANCE_SECONDS + 5,
    ]) {
      expect(receiveMail(requestOf(mailOf(), { timestamp }))).toMatchObject({
        isOk: false,
        error: { code: "unauthenticated", detail: expect.stringContaining("too old") },
      });
    }
  });

  it("accepts a request signed a little earlier", () => {
    const timestamp = Math.floor(Date.now() / 1000) - MAIL_REQUEST_TOLERANCE_SECONDS + 30;
    expect(receiveMail(requestOf(mailOf(), { timestamp })).isOk).toBe(true);
  });

  it("refuses a body changed after it was signed", () => {
    const request = requestOf();
    const body = request.body.replace("123456", "654321");
    expect(receiveMail({ ...request, body })).toMatchObject({
      isOk: false,
      error: { code: "unauthenticated", detail: "The signature of the request is wrong." },
    });
  });

  it("accepts any of several signatures while the secret is changed", () => {
    const request = requestOf();
    const old = signedHeaders({
      id: request.headers["webhook-id"] ?? "",
      body: request.body,
      secret: OTHER_SECRET,
    });
    const signature = `${old["webhook-signature"]} ${request.headers["webhook-signature"]}`;
    expect(
      receiveMail({ ...request, headers: { ...request.headers, "webhook-signature": signature } }).isOk,
    ).toBe(true);
  });

  it("refuses a mail whose ID differs from webhook-id", () => {
    const mail = mailOf();
    const body = bodyOf(mail);
    const headers = signedHeaders({ id: createUuidV7(), body });
    expect(receiveMail({ secret: SECRET, body, headers })).toMatchObject({
      isOk: false,
      error: { code: "invalid_request", source: { pointer: "/data/id" } },
    });
  });

  it("refuses a malformed document and names the member, never its value", () => {
    const mail = mailOf();
    const body = bodyOf(mail, { subject: "" });
    const result = receiveMail({ secret: SECRET, body, headers: signedHeaders({ id: mail.id, body }) });
    expect(result).toMatchObject({
      isOk: false,
      error: { code: "invalid_request", source: { pointer: "/data/attributes/subject" } },
    });
    expect(JSON.stringify(result)).not.toContain("ada@example.com");
  });

  it("refuses a body that is no JSON", () => {
    const id = createUuidV7();
    const body = "not json";
    expect(receiveMail({ secret: SECRET, body, headers: signedHeaders({ id, body }) })).toMatchObject({
      isOk: false,
      error: { code: "invalid_request", source: { pointer: "" } },
    });
  });

  it("reads a kind and attributes of a later minor version, and drops what it does not know", () => {
    const mail = mailOf({ kind: "password-reset" });
    const body = bodyOf(mail, { priority: "high" });
    const result = receiveMail({ secret: SECRET, body, headers: signedHeaders({ id: mail.id, body }) });
    expect(result).toEqual({ isOk: true, value: mail });
  });

  it("refuses a mail that has expired", () => {
    const mail = mailOf();
    const result = receiveMail({ ...requestOf(mail), now: new Date(Date.parse(mail.expiresAt) + 1) });
    expect(result).toMatchObject({ isOk: false, error: { code: "mail_expired" } });
  });
});

describe("verifyMailServiceRequest", () => {
  it("accepts a signed request with an empty body, as GET /status sends it", () => {
    const id = createUuidV7();
    expect(
      verifyMailServiceRequest({ secret: SECRET, body: "", headers: signedHeaders({ id, body: "" }) }),
    ).toEqual({
      isOk: true,
      value: id,
    });
  });

  it("refuses a request signed with another secret", () => {
    const headers = signedHeaders({ id: createUuidV7(), body: "", secret: OTHER_SECRET });
    expect(verifyMailServiceRequest({ secret: SECRET, body: "", headers }).isOk).toBe(false);
  });
});

describe("isMailExpired", () => {
  it("is true from expiresAt on", () => {
    const expiresAt = "2026-12-23T12:10:00Z";
    expect(isMailExpired({ expiresAt }, new Date("2026-12-23T12:09:59Z"))).toBe(false);
    expect(isMailExpired({ expiresAt }, new Date("2026-12-23T12:10:00Z"))).toBe(true);
  });
});
