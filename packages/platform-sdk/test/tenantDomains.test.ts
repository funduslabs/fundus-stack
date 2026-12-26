import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { ok } from "@fundusstack/platform-sdk/core";
import {
  createPlatformClient,
  createSecretClient,
  handleDeletionEvent,
  type IPlatformTransport,
} from "@fundusstack/platform-sdk";

const TENANT = "01900000-0001-7413-8100-000000000000";

/** A demo domain beside the domain of the other tenants, as in Fundus Cloud. */
const BESIDE = { platformUrl: "https://dev.example.com", demoPlatformUrl: "https://demo.example.com" };
/** A demo domain that is a label below the domain of the other tenants. */
const BELOW = { platformUrl: "https://example.com", demoPlatformUrl: "https://demo.example.com" };
/** An installation without a domain for demos. */
const ONE = { platformUrl: "https://dev.example.com" };

/** A transport with a credential of the tenant at the issuer. */
function transportOf(issuer: string): IPlatformTransport {
  return { credential: async () => ok({ token: "a.b.c", issuer, tenantId: TENANT }) };
}

/** A `fetch` that records the origin of every request and answers `404`. */
function recordingFetch(sentTo: string[]) {
  return async (request: Request) => {
    sentTo.push(new URL(request.url).origin);
    return HttpResponse.json(
      { errors: [{ status: "404", code: "not_found", title: "Not found" }] },
      { status: 404 },
    );
  };
}

/** Sends one request with a credential of the issuer: where it went, and the code of the error when it was not sent. */
async function send(domains: typeof ONE & { readonly demoPlatformUrl?: string }, issuer: string) {
  const sentTo: string[] = [];
  const client = createPlatformClient({
    ...domains,
    transport: transportOf(issuer),
    fetch: recordingFetch(sentTo),
  });
  const answer = await client.authz.check({ resource: "a:b", permission: "c" });
  return { sentTo, code: answer.isOk ? undefined : answer.error.code };
}

describe("tenants on two domains", () => {
  it.each([
    ["beside", BESIDE, "https://acme.dev.example.com/"],
    ["beside", BESIDE, "https://acme-x7.demo.example.com/"],
    ["beside", BESIDE, "https://dev.example.com/"],
    ["below", BELOW, "https://acme.example.com/"],
    ["below", BELOW, "https://acme-x7.demo.example.com/"],
    ["below", BELOW, "https://example.com/"],
  ])("sends the credential of a tenant to its own origin (%s: %s, %s)", async (_case, domains, issuer) => {
    const { sentTo } = await send(domains, issuer);

    expect(sentTo).toEqual([new URL(issuer).origin]);
  });

  it.each([
    // Neither domain, but alike.
    ["beside", BESIDE, "https://evil-demo.example.com/"],
    ["beside", BESIDE, "https://acme.evil-demo.example.com/"],
    ["beside", BESIDE, "https://acmedemo.example.com/"],
    ["beside", BESIDE, "https://demo.example.com.attacker.test/"],
    ["beside", BESIDE, "https://acme.demo.example.com.attacker.test/"],
    ["beside", BESIDE, "https://demo.example.com@attacker.test/"],
    // Between and above the domains.
    ["beside", BESIDE, "https://acme.example.com/"],
    ["beside", BESIDE, "https://example.com/"],
    // A deeper level.
    ["beside", BESIDE, "https://a.b.demo.example.com/"],
    ["beside", BESIDE, "https://a.b.dev.example.com/"],
    ["below", BELOW, "https://a.b.demo.example.com/"],
    ["below", BELOW, "https://a.b.example.com/"],
    ["below", BELOW, "https://acme.evil-demo.example.com/"],
    // The domain of the demos itself, which is no tenant.
    ["beside", BESIDE, "https://demo.example.com/"],
    ["below", BELOW, "https://demo.example.com/"],
    // Another scheme or port.
    ["beside", BESIDE, "http://acme.demo.example.com/"],
    ["beside", BESIDE, "https://acme.demo.example.com:8443/"],
    ["beside", BESIDE, "no url"],
  ])("sends the credential of any other issuer nowhere (%s: %s, %s)", async (_case, domains, issuer) => {
    expect(await send(domains, issuer)).toEqual({ sentTo: [], code: "unauthenticated" });
  });

  it("refuses a demo while the service names no domain for demos", async () => {
    expect(await send(ONE, "https://acme.demo.example.com/")).toEqual({
      sentTo: [],
      code: "unauthenticated",
    });
    expect((await send(ONE, "https://acme.dev.example.com/")).sentTo).toEqual([
      "https://acme.dev.example.com",
    ]);
  });

  it("checks the domains before it uses the internal address too", async () => {
    const sentTo: string[] = [];
    const clientOf = (issuer: string) =>
      createPlatformClient({
        ...BESIDE,
        internalUrl: "https://platform.internal:3000",
        transport: transportOf(issuer),
        fetch: recordingFetch(sentTo),
      });

    await clientOf("https://acme.demo.example.com/").authz.check({ resource: "a:b", permission: "c" });
    await clientOf("https://acme.evil-demo.example.com/").authz.check({ resource: "a:b", permission: "c" });

    expect(sentTo).toEqual(["https://platform.internal:3000"]);
  });

  it("resolves the secrets of a demo and confirms its deletion", async () => {
    const sentTo: string[] = [];
    const connection = {
      ...BESIDE,
      credentials: { forTenant: () => transportOf("https://acme.demo.example.com/") },
      fetch: recordingFetch(sentTo),
    };

    await createSecretClient(connection).resolve("secret://mcp/TOKEN", { tenantId: TENANT });
    const handled = await handleDeletionEvent({
      ...connection,
      event: {
        id: "01900000-0003-7413-8100-000000000000",
        type: "platform.tenant.purge_due",
        tenantId: TENANT,
        occurredAt: "2026-01-31T00:00:00.000Z",
        actor: { type: "system" },
        data: { tenantId: TENANT },
      },
      serviceSlug: "notes",
      deleteData: async () => ok(undefined),
    });

    expect(sentTo).toEqual(["https://acme.demo.example.com", "https://acme.demo.example.com"]);
    expect(handled).toEqual(ok("alreadyDone"));
  });
});
