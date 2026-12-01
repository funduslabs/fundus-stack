import { generateKeyPair, exportJWK, SignJWT } from "jose";
import { FundusError } from "@fundusstack/core";
import { describe, expect, it } from "vitest";
import {
  applySparseFieldsets,
  assertIfMatch,
  computeEtag,
  createCollectionDocument,
  decodeCursor,
  encodeCursor,
  formatTraceparent,
  handleLiveness,
  handleReadiness,
  handleVersion,
  parseSort,
  readBearerToken,
  readCookie,
  serializeCookie,
  verifyJwtOfIssuer,
} from "./index.ts";

const base = "https://acme.demo.test/api/demo/v1";

describe("health and version", () => {
  it("answers liveness, readiness with every check and the build", async () => {
    const live = await handleLiveness();
    expect(live.headers.get("content-type")).toBe("application/health+json");
    expect(live.headers.get("cache-control")).toBe("no-store");
    expect(await live.json()).toEqual({ status: "pass" });
    const ready = await handleReadiness({ readinessChecks: [{ name: "database", check: async () => {} }] });
    expect(ready.status).toBe(200);
    expect(await ready.json()).toEqual({ status: "pass", checks: { database: [{ status: "pass" }] } });
    const notReady = await handleReadiness({
      readinessChecks: [
        { name: "database", check: async () => {} },
        { name: "cache", check: () => Promise.reject(new Error("connection refused")) },
      ],
    });
    expect(notReady.status).toBe(503);
    expect(await notReady.json()).toEqual({
      status: "fail",
      checks: { database: [{ status: "pass" }], cache: [{ status: "fail", output: "connection refused" }] },
    });
    const version = await handleVersion({ build: { name: "demo", version: "1.0.0", apiVersions: ["v1"] } });
    expect(version.headers.get("content-type")).toBe("application/json");
    expect(await version.json()).toEqual({ name: "demo", version: "1.0.0", apiVersions: ["v1"] });
  });
});

describe("JSON:API helpers", () => {
  it("round-trips cursors and parses sort", () => {
    expect(decodeCursor(encodeCursor(["2026-01-01", "usr_1"]), "page[after]")).toEqual([
      "2026-01-01",
      "usr_1",
    ]);
    expect(() => decodeCursor("%%%", "page[after]")).toThrow(FundusError);
    expect(parseSort({ value: "-createdAt,name", allowed: ["createdAt", "name"] })).toEqual([
      { field: "createdAt", direction: "descending" },
      { field: "name", direction: "ascending" },
    ]);
  });

  it("builds collection documents and sparse fieldsets", () => {
    const document = createCollectionDocument({
      resources: [{ type: "things", id: "thg_1" }],
      url: new URL(`${base}/things?page[size]=1`),
      nextCursor: "abc",
    });
    expect(document.links.next).toContain("page%5Bafter%5D=abc");
    expect(document.links.prev).toBeNull();
    expect(
      applySparseFieldsets({
        resource: { type: "things", id: "thg_1", attributes: { name: "A", colour: "red" } },
        fieldsets: { things: ["name"] },
      }).attributes,
    ).toEqual({ name: "A" });
  });

  it("checks If-Match against the current ETag", () => {
    const etag = computeEtag({ type: "things", id: "thg_1" });
    expect(() => assertIfMatch({ ifMatch: etag, currentEtag: etag })).not.toThrow();
    expect(() => assertIfMatch({ ifMatch: '"other"', currentEtag: etag })).toThrow(
      expect.objectContaining({ status: 412 }),
    );
  });
});

describe("HTTP helpers", () => {
  it("reads and writes cookies, bearer tokens and trace parents", () => {
    const request = new Request(base, {
      headers: { cookie: "a=1; fundus_session=x%20y", authorization: "Bearer abc.def" },
    });
    expect(readCookie(request, "fundus_session")).toBe("x y");
    expect(readCookie(request, "missing")).toBeUndefined();
    expect(readBearerToken(request)).toBe("abc.def");
    expect(serializeCookie({ name: "s", value: "v", path: "/", maxAgeMs: 60_000, sameSite: "Lax" })).toBe(
      "s=v; Path=/; Max-Age=60; HttpOnly; Secure; SameSite=Lax",
    );
    expect(formatTraceparent({ traceId: "t".repeat(32), spanId: "s".repeat(16), flags: "01" })).toBe(
      `00-${"t".repeat(32)}-${"s".repeat(16)}-01`,
    );
  });
});

describe("verifyJwtOfIssuer", () => {
  it("verifies a token against the JWKS of its issuer and refuses another issuer's key", async () => {
    const { privateKey, publicKey } = await generateKeyPair("RS256");
    const jwk = { ...(await exportJWK(publicKey)), kid: "k1", alg: "RS256" };
    const issuer = "https://acme.platform.test/";
    const documents: Record<string, unknown> = {
      [`${issuer}.well-known/oauth-authorization-server`]: { jwks_uri: `${issuer}.well-known/jwks.json` },
      [`${issuer}.well-known/jwks.json`]: { keys: [jwk] },
    };
    const fetchJson = async (url: URL): Promise<unknown> => documents[url.href];
    const token = await new SignJWT({ tenantId: "ten_1" })
      .setProtectedHeader({ alg: "RS256", kid: "k1" })
      .setIssuer(issuer)
      .setAudience("demo")
      .setExpirationTime("5m")
      .sign(privateKey);
    const verified = await verifyJwtOfIssuer({ token, audience: "demo", fetchJson });
    expect(verified.status === "valid" && verified.claims["tenantId"]).toBe("ten_1");
    const other = await generateKeyPair("RS256");
    const forged = await new SignJWT({})
      .setProtectedHeader({ alg: "RS256", kid: "k1" })
      .setIssuer(issuer)
      .sign(other.privateKey);
    expect((await verifyJwtOfIssuer({ token: forged, fetchJson })).status).toBe("invalid");
    expect(await verifyJwtOfIssuer({ token: "not-a-jwt", fetchJson })).toMatchObject({ status: "invalid" });
  });
});
