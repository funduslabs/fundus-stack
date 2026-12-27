/**
 * @file `Then` steps on what the stub product received and the platform
 * JWT it verified against the platform's JWKS, which a product may forward
 * to the platform (`I remember the platform JWT as …`). A step on a request
 * the stub product received takes the latest one of that method and path.
 */
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { equal, ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Then } from "@cucumber/cucumber";
import { decodeProtectedHeader } from "jose";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Then(
  "the stub product received {word} {string} with a valid platform JWT",
  async function (this: PlatformWorld, method: string, path: string) {
    const expectedPath = interpolate(path, this.values);
    const request = await waitUntil(
      () =>
        this.environment.stubProduct
          .requests()
          .findLast((candidate) => candidate.method === method && candidate.path === expectedPath),
      { timeoutMs: 5_000, description: `the stub product to receive ${method} ${expectedPath}` },
    );
    this.lastProductRequest = request;
    ok(request.token, "The request carried no bearer token.");
    ok(
      request.token.status === "valid",
      `The platform JWT is not valid: ${request.token.status === "invalid" ? request.token.reason : request.token.status}`,
    );
  },
);

Then(
  "the platform JWT claim {string} is {string}",
  function (this: PlatformWorld, claim: string, expected: string) {
    const token = this.lastProductRequest?.token;
    ok(token?.status === "valid", "No valid platform JWT was received yet.");
    const value = (token.claims as unknown as Readonly<Record<string, unknown>>)[claim];
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);

Then(
  "the platform JWT header {string} is {string}",
  function (this: PlatformWorld, name: string, expected: string) {
    const bearer = this.lastProductRequest?.bearer;
    ok(bearer !== undefined, "The stub product received no bearer token yet.");
    strictEqual(decodeProtectedHeader(bearer)[name], expected);
  },
);

Then(
  "the platform JWT expires {int} seconds after it was issued",
  function (this: PlatformWorld, seconds: number) {
    const token = this.lastProductRequest?.token;
    ok(token?.status === "valid", "No valid platform JWT was received yet.");
    equal(Number(token.claims.exp) - Number(token.claims.iat), seconds);
  },
);

Then("I remember the platform JWT as {string}", function (this: PlatformWorld, name: string) {
  const bearer = this.lastProductRequest?.bearer;
  ok(bearer !== undefined, "The stub product received no bearer token yet.");
  this.values.set(name, bearer);
});

Then("I remember the key of the platform JWT as {string}", function (this: PlatformWorld, name: string) {
  const bearer = this.lastProductRequest?.bearer;
  ok(bearer !== undefined, "The stub product received no bearer token yet.");
  this.values.set(name, String(decodeProtectedHeader(bearer).kid));
});

Then(
  "the stub product request header {string} is {string}",
  function (this: PlatformWorld, name: string, expected: string) {
    strictEqual(this.lastProductRequest?.headers[name.toLowerCase()], interpolate(expected, this.values));
  },
);

Then("the stub product request has no header {string}", function (this: PlatformWorld, name: string) {
  strictEqual(this.lastProductRequest?.headers[name.toLowerCase()], undefined);
});

Then("the stub product received no request for {string}", async function (this: PlatformWorld, path: string) {
  const expectedPath = interpolate(path, this.values);
  await sleep(300);
  const received = this.environment.stubProduct.requests().some((request) => request.path === expectedPath);
  ok(!received, `The stub product received a request for ${expectedPath}.`);
});

Then(
  "the stub product received {word} {string} without credentials",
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
    for (const header of ["authorization", "cookie", "proxy-authorization"]) {
      strictEqual(request.headers[header], undefined, `The request carried ${header}.`);
    }
  },
);

Then(
  "the stub product received {int} request(s) for {string}",
  async function (this: PlatformWorld, count: number, path: string) {
    const expectedPath = interpolate(path, this.values);
    await sleep(300);
    const received = this.environment.stubProduct
      .requests()
      .filter((request) => request.path === expectedPath).length;
    strictEqual(received, count, `The stub product received ${received} requests for ${expectedPath}.`);
  },
);

Then(
  "the stub product received no request below {string}",
  async function (this: PlatformWorld, prefix: string) {
    const expectedPrefix = interpolate(prefix, this.values);
    await sleep(300);
    const received = this.environment.stubProduct
      .requests()
      .filter((request) => request.path.startsWith(expectedPrefix))
      .map((request) => request.path);
    ok(received.length === 0, `The stub product received ${received.join(", ")}.`);
  },
);

Then(
  "the stub product request header {string} starts with {string}",
  function (this: PlatformWorld, name: string, prefix: string) {
    const value = this.lastProductRequest?.headers[name.toLowerCase()] ?? "";
    ok(value.startsWith(interpolate(prefix, this.values)), `${name} is ${value}.`);
  },
);
