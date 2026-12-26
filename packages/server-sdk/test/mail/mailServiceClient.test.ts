import { verifyWebhookSignature } from "@fundusstack/server-sdk/webhooks";
import { beforeEach, describe, expect, it } from "vitest";
import {
  createMailServiceClient,
  type IMailServiceClient,
  type IMailServiceFetch,
  MAIL_SERVICE_CONTRACT_VERSION,
} from "@fundusstack/server-sdk/mail";
import { errorAnswer, fakeMailService, type IFakeMailService } from "./support/fakeMailService.ts";
import { mailOf, OTHER_SECRET, SECRET } from "./support/mails.ts";

const URL_OF_SERVICE = "http://service-mail-fake:3000/api/mail-fake/v1/";

/** The client of the platform, sending with `fetch`. */
function clientOf(fetch: IMailServiceFetch, secret = SECRET): IMailServiceClient {
  const client = createMailServiceClient({ url: URL_OF_SERVICE, secret, fetch });
  if (!client.isOk) throw new Error(client.error.detail);
  return client.value;
}

/** A mail service that never answers: the request ends only when it is aborted. */
const hanging: IMailServiceFetch = (_url, init) =>
  new Promise((_resolve, reject) => {
    init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
  });

let service: IFakeMailService;
let client: IMailServiceClient;

beforeEach(() => {
  service = fakeMailService(SECRET);
  client = clientOf(service.fetch);
});

describe("createMailServiceClient", () => {
  it("keeps the URL without its trailing slash", () => {
    expect(client.url).toBe("http://service-mail-fake:3000/api/mail-fake/v1");
  });

  it.each([
    ["http outside the installation", "http://mail.example.com/v1", SECRET],
    ["a query", "https://mail.example.com/v1?x=1", SECRET],
    ["user info", "https://user:pass@mail.example.com/v1", SECRET],
    ["no URL", "mail service", SECRET],
    ["a secret without whsec_", "https://mail.example.com/v1", Buffer.alloc(32).toString("base64")],
    ["a short secret", "https://mail.example.com/v1", `whsec_${Buffer.alloc(16).toString("base64")}`],
  ])("refuses %s", (_case, url, secret) => {
    const result = createMailServiceClient({ url, secret });
    expect(result).toMatchObject({ isOk: false, error: { code: "invalid_config" } });
    expect(JSON.stringify(result)).not.toContain(secret);
  });
});

describe("status", () => {
  it("names the version of the contract the mail service speaks", async () => {
    expect(await client.status()).toEqual({
      isOk: true,
      value: { status: "ok", contractVersion: MAIL_SERVICE_CONTRACT_VERSION },
    });
    expect(service.received).toEqual(["GET /status 200"]);
  });

  it("is mail_service_auth_failed when the mail service knows another secret", async () => {
    const result = await clientOf(service.fetch, OTHER_SECRET).status();
    expect(result).toMatchObject({ isOk: false, error: { code: "mail_service_auth_failed" } });
  });

  it("is mail_service_rejected for a mail service of another major version", async () => {
    const result = await clientOf(() =>
      Promise.resolve(Response.json({ meta: { status: "ok", contractVersion: "2.0.0" } })),
    ).status();
    expect(result).toMatchObject({ isOk: false, error: { code: "mail_service_rejected" } });
  });

  it("is mail_service_unavailable when the mail service cannot send", async () => {
    const result = await clientOf(() =>
      Promise.resolve(errorAnswer({ code: "unavailable", detail: "The provider is down." })),
    ).status();
    expect(result).toMatchObject({ isOk: false, error: { code: "mail_service_unavailable" } });
  });
});

describe("send", () => {
  it("hands a mail over, signed, with its ID as webhook-id", async () => {
    const mail = mailOf();
    expect(await client.send(mail)).toEqual({ isOk: true, value: undefined });
    expect(service.delivered).toEqual([mail]);
    expect(service.lastHeaders()["webhook-id"]).toBe(mail.id);
    expect(service.lastHeaders()["content-type"]).toBe("application/vnd.api+json");
  });

  it("posts the same ID again, which the mail service delivers only once", async () => {
    const mail = mailOf();
    await client.send(mail);
    expect(await client.send(mail)).toEqual({ isOk: true, value: undefined });
    expect(service.delivered).toEqual([mail]);
    expect(service.received).toEqual(["POST /mails 202", "POST /mails 202"]);
  });

  it("signs every attempt so that Standard Webhooks verify it", async () => {
    const mail = mailOf();
    let verified = false;
    await clientOf((url, init) => {
      const headers = Object.fromEntries(new Headers(init.headers));
      verified = verifyWebhookSignature({
        secret: SECRET,
        headers,
        body: typeof init.body === "string" ? init.body : "",
      });
      return Promise.resolve(new Response(null, { status: 202 }));
    }).send(mail);
    expect(verified).toBe(true);
  });

  it.each([
    [
      "mail_refused",
      () => errorAnswer({ code: "mail_refused", detail: "The provider refuses the recipient." }),
    ],
    ["invalid_request", () => errorAnswer({ code: "invalid_request", detail: "Malformed." })],
  ])("is mail_refused for good when the mail service answers %s", async (_code, answer) => {
    service.answerWith(answer);
    expect(await client.send(mailOf())).toMatchObject({ isOk: false, error: { code: "mail_refused" } });
  });

  it("is mail_refused when the mail service finds the mail expired", async () => {
    const result = await clientOf(() =>
      Promise.resolve(errorAnswer({ code: "mail_expired", detail: "Too late." })),
    ).send(mailOf());
    expect(result).toMatchObject({ isOk: false, error: { code: "mail_refused" } });
  });

  it("is mail_service_unavailable with the seconds of Retry-After", async () => {
    service.answerWith(() =>
      errorAnswer({ code: "rate_limited", detail: "Slow down." }, { "retry-after": "30" }),
    );
    expect(await client.send(mailOf())).toMatchObject({
      isOk: false,
      error: { code: "mail_service_unavailable", retryAfterSeconds: 30 },
    });
  });

  it("reads Retry-After as an HTTP date", async () => {
    const later = new Date(Date.now() + 120_000).toUTCString();
    service.answerWith(() => errorAnswer({ code: "unavailable", detail: "Down." }, { "retry-after": later }));
    const result = await client.send(mailOf());
    expect(result.isOk ? undefined : result.error.retryAfterSeconds).toBeGreaterThanOrEqual(118);
  });

  it("is mail_service_unavailable without Retry-After, leaving the wait to the platform", async () => {
    service.answerWith(() => errorAnswer({ code: "unavailable", detail: "Down." }));
    const result = await client.send(mailOf());
    expect(result).toMatchObject({ isOk: false, error: { code: "mail_service_unavailable" } });
    expect(result.isOk ? undefined : result.error).not.toHaveProperty("retryAfterSeconds");
  });

  it("tries again later when the mail service refuses the signature", async () => {
    const result = await clientOf(service.fetch, OTHER_SECRET).send(mailOf());
    expect(result).toMatchObject({
      isOk: false,
      error: {
        code: "mail_service_unavailable",
        detail: "The mail service refused the signature of the platform.",
      },
    });
    expect(service.delivered).toEqual([]);
  });

  it("is mail_service_unavailable when the mail service cannot be reached", async () => {
    const result = await clientOf(() => Promise.reject(new TypeError("fetch failed"))).send(mailOf());
    expect(result).toMatchObject({
      isOk: false,
      error: { code: "mail_service_unavailable", detail: "The mail service could not be reached." },
    });
  });

  it("is mail_service_unavailable when the mail service does not answer in time", async () => {
    const timed = createMailServiceClient({
      url: URL_OF_SERVICE,
      secret: SECRET,
      fetch: hanging,
      timeout: 20,
    });
    const result = timed.isOk ? await timed.value.send(mailOf()) : timed;
    expect(result).toMatchObject({
      isOk: false,
      error: { code: "mail_service_unavailable", detail: "The mail service did not answer in time." },
    });
  });

  it("refuses a mail outside the contract without sending it", async () => {
    const result = await client.send(mailOf({ language: "English" }));
    expect(result).toMatchObject({ isOk: false, error: { code: "mail_refused" } });
    expect(service.received).toEqual([]);
  });
});
