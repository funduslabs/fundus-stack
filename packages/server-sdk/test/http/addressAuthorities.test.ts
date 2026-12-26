import { describe, expect, it } from "vitest";
import {
  ADDRESS_AUTHORITY_CACHE_MS,
  ADDRESS_AUTHORITY_CHANGE_MS,
  addressAuthorityKeysOf,
} from "@fundusstack/server-sdk/http";

describe("addressAuthorityKeysOf", () => {
  it("gives every tenant and every origin a key of its own", () => {
    const acme = addressAuthorityKeysOf({ tenantId: "acme" });
    const globex = addressAuthorityKeysOf({ tenantId: "globex" });
    const keys = [
      acme.changed,
      globex.changed,
      acme.cacheOf("https://service.test"),
      acme.cacheOf("https://service.test:8443"),
      acme.cacheOf("https://other.test"),
      globex.cacheOf("https://service.test"),
    ];

    expect(new Set(keys).size).toBe(keys.length);
    expect(acme.cacheOf("https://service.test")).toBe(
      addressAuthorityKeysOf({ tenantId: "acme" }).cacheOf("https://service.test"),
    );
  });

  it("puts nothing of the origin into the key", () => {
    expect(addressAuthorityKeysOf({ tenantId: "acme" }).cacheOf("https://service.test")).toMatch(
      /^fundus:address-authority:cache:acme:[\w-]{43}$/u,
    );
  });

  it("refuses the cache for longer than an entry from before the change lives", () => {
    expect(ADDRESS_AUTHORITY_CHANGE_MS).toBeGreaterThan(ADDRESS_AUTHORITY_CACHE_MS);
  });
});
