/**
 * @file Steps for the certificate authorities a service registers for
 * addresses: registering one, or an address without one, replacing it,
 * blocking the address and removing the entry.
 */
import { Given, When } from "@cucumber/cucumber";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { equal, ok } from "node:assert/strict";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The path of the certificate authorities of addresses at the platform. */
const AUTHORITIES_PATH = "/api/platform/v1/address-certificate-authorities";

/** Remembers the entry of the last answer for the steps about "that authority". */
function rememberEntry(
  world: PlatformWorld,
  response: { readonly headers: object; readonly json?: unknown },
) {
  const { id } = (response.json as { readonly data: { readonly id: string } }).data;
  world.values.set("addressAuthorityId", id);
  world.values.set("addressAuthorityEtag", String(new Map(Object.entries(response.headers)).get("etag")));
}

/** The path of the entry the scenario registered last. */
function entryPath(world: PlatformWorld): string {
  const id = world.values.get("addressAuthorityId");
  ok(id, "The scenario registered no authority.");
  return `${AUTHORITIES_PATH}/${id}`;
}

Given(
  "the service {string} registered the address {string} in {string}",
  async function (this: PlatformWorld, service: string, origin: string, tenant: string) {
    this.pendingRequest = {
      headers: {},
      body: `{"data":{"type":"address-certificate-authorities","attributes":{"origin":"${origin}","certificateAuthority":null}}}`,
    };
    const { response } = await sendScenarioRequest(this, {
      method: "POST",
      path: AUTHORITIES_PATH,
      tenant,
      principal: service,
    });
    equal(response.status, 201, `${interpolate(origin, this.values)}: ${response.text}`);
    rememberEntry(this, response);
  },
);

When(
  /^the service "([^"]*)" (blocks|unblocks) that address in "([^"]*)"$/u,
  async function (this: PlatformWorld, service: string, change: string, tenant: string) {
    this.pendingRequest = {
      headers: { "if-match": this.values.get("addressAuthorityEtag") ?? "" },
      body: `{"data":{"type":"address-certificate-authorities","id":"{addressAuthorityId}","attributes":{"isBlocked":${change === "blocks"}}}}`,
    };
    const { response } = await sendScenarioRequest(this, {
      method: "PATCH",
      path: entryPath(this),
      tenant,
      principal: service,
    });
    equal(response.status, 200, response.text);
    rememberEntry(this, response);
  },
);

Given(
  "the service {string} registered the authority {string} for {string} in {string}",
  async function (this: PlatformWorld, service: string, authority: string, origin: string, tenant: string) {
    this.pendingRequest = {
      headers: {},
      body: `{"data":{"type":"address-certificate-authorities","attributes":{"origin":"${origin}","certificateAuthority":"${authority}"}}}`,
    };
    const { response } = await sendScenarioRequest(this, {
      method: "POST",
      path: AUTHORITIES_PATH,
      tenant,
      principal: service,
    });
    equal(response.status, 201, `${interpolate(origin, this.values)}: ${response.text}`);
    rememberEntry(this, response);
  },
);

When(
  "the service {string} replaces that authority with {string} in {string}",
  async function (this: PlatformWorld, service: string, authority: string, tenant: string) {
    this.pendingRequest = {
      headers: { "if-match": this.values.get("addressAuthorityEtag") ?? "" },
      body: `{"data":{"type":"address-certificate-authorities","id":"{addressAuthorityId}","attributes":{"certificateAuthority":"${authority}"}}}`,
    };
    const { response } = await sendScenarioRequest(this, {
      method: "PATCH",
      path: entryPath(this),
      tenant,
      principal: service,
    });
    equal(response.status, 200, response.text);
    rememberEntry(this, response);
  },
);

When(
  "the service {string} removes that authority in {string}",
  async function (this: PlatformWorld, service: string, tenant: string) {
    this.pendingRequest = {
      headers: { "if-match": this.values.get("addressAuthorityEtag") ?? "" },
    };
    const { response } = await sendScenarioRequest(this, {
      method: "DELETE",
      path: entryPath(this),
      tenant,
      principal: service,
    });
    equal(response.status, 204, response.text);
  },
);
