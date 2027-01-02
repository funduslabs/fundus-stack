/**
 * @file `Given` steps that prepare the next request: headers and body.
 * Values in `{name}` are replaced by remembered values when it is sent.
 */
import { Given } from "@cucumber/cucumber";
import { ok } from "node:assert/strict";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { ServiceTls } from "../../support/interfaces/ServiceTls.ts";

Given("the request header {string} is {string}", function (this: PlatformWorld, name: string, value: string) {
  this.pendingRequest = {
    ...this.pendingRequest,
    headers: { ...this.pendingRequest.headers, [name.toLowerCase()]: value },
  };
});

Given("the request has no Origin header", function (this: PlatformWorld) {
  this.pendingRequest = { ...this.pendingRequest, hasNoOrigin: true };
});

Given("the request body is:", function (this: PlatformWorld, body: string) {
  this.pendingRequest = { ...this.pendingRequest, body };
});

Given(
  "the request body has the operation {string} for {string} of the labels {int} to {int}",
  function (this: PlatformWorld, operation: string, links: string, first: number, last: number) {
    const relations = links.split(",").map((link) => link.trim().split("@"));
    const updates = Array.from({ length: last - first + 1 }, (_, index) =>
      relations.map(([relation, subject]) => ({
        operation,
        relationship: { resource: `notes/label:l${first + index}_{scenario}`, relation, subject },
      })),
    ).flat();
    const body = JSON.stringify({ data: { type: "relationship-updates", attributes: { updates } } });
    this.pendingRequest = { ...this.pendingRequest, body };
  },
);

Given("the requests of the scenario go to the platform behind the proxy", function (this: PlatformWorld) {
  const { certificates, platform } = this.environment;
  this.servicePort = platform.port;
  this.serviceTls = { authorityFile: certificates.authorityFile, client: certificates.proxy };
});

Given("the requests of the scenario go through the proxy again", function (this: PlatformWorld) {
  delete this.servicePort;
  delete this.serviceTls;
});

Given(
  "the requests of the scenario go to the platform behind the proxy with {string}",
  function (this: PlatformWorld, credential: string) {
    const { certificates, platform } = this.environment;
    const clients: Readonly<Record<string, ServiceTls["client"]>> = {
      "no certificate": undefined,
      "the certificate of the proxy": certificates.proxy,
      "the certificate of the platform": certificates.platform,
      "a certificate of another authority": certificates.stranger,
    };
    ok(Object.hasOwn(clients, credential), `Unknown client credential: ${credential}`);
    const client = clients[credential];
    this.servicePort = platform.port;
    this.serviceTls = {
      authorityFile: certificates.authorityFile,
      ...(client === undefined ? {} : { client }),
    };
  },
);
