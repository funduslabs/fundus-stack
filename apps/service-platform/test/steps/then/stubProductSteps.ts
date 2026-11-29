/**
 * @file `Then` steps on what the stub product received and the platform
 * JWT it verified against the platform's JWKS.
 */
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { waitUntil } from "../../support/waitUntil.ts";

Then(
  "the stub product received {word} {string} with a valid platform JWT",
  async function (this: PlatformWorld, method: string, path: string) {
    const expectedPath = interpolate(path, this.values);
    const request = await waitUntil(
      () =>
        this.environment.stubProduct
          .requests()
          .find((candidate) => candidate.method === method && candidate.path === expectedPath),
      { timeoutMs: 5_000, description: `the stub product to receive ${method} ${expectedPath}` },
    );
    this.lastProductRequest = request;
    ok(request.token, "The request carried no bearer token.");
    ok(
      request.token.status === "valid",
      `The platform JWT is not valid: ${request.token.status === "invalid" ? request.token.reason : ""}`,
    );
  },
);

Then(
  "the platform JWT claim {string} is {string}",
  function (this: PlatformWorld, claim: string, expected: string) {
    const token = this.lastProductRequest?.token;
    ok(token?.status === "valid", "No valid platform JWT was received yet.");
    const value = token.claims[claim];
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);
