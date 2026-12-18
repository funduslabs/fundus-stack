/**
 * @file Steps for the gateway routes of a service: registering and switching
 * them, what their target received, and the targets the gateway must not
 * reach.
 */
import { After, type DataTable, Given, Then, When } from "@cucumber/cucumber";
import { interpolate, requireLastExchange } from "@fundusstack/testing";
import { type AddressInfo, createServer } from "node:net";
import { decodeJwt } from "jose";
import { equal, ok } from "node:assert/strict";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { privateAddressOfHost } from "../../support/wayOut/privateAddressOfHost.ts";
import { traceIdOf } from "../../support/telemetry/traceIdOf.ts";

/** The path of the gateway routes of a service at the platform. */
const ROUTES_PATH = "/api/platform/v1/gateway-routes";

/** Registers a route of the service and returns its id; throws unless the platform created it. */
async function registerRoute(
  world: PlatformWorld,
  input: {
    readonly service: string;
    readonly tenant: string;
    readonly target: string;
    readonly url: string;
    readonly authority?: string;
    readonly isEnabled: boolean;
  },
): Promise<string> {
  world.pendingRequest = {
    headers: {},
    body: JSON.stringify({
      data: {
        type: "gateway-routes",
        attributes: {
          target: input.target,
          url: input.url,
          isEnabled: input.isEnabled,
          ...(input.authority === undefined ? {} : { certificateAuthority: input.authority }),
        },
      },
    }),
  };
  const { response } = await sendScenarioRequest(world, {
    method: "POST",
    path: ROUTES_PATH,
    tenant: input.tenant,
    principal: input.service,
  });
  equal(response.status, 201, `${input.target}: ${response.text}`);
  const id = (response.json as { readonly data?: { readonly id?: string } } | undefined)?.data?.id;
  ok(id, "The platform named no route.");
  return id;
}

Given(
  "the service {string} registered the gateway route {string} of {string} to the customer server",
  async function (this: PlatformWorld, service: string, target: string, tenant: string) {
    const id = await registerRoute(this, {
      service,
      tenant,
      target,
      url: interpolate("{customerServerUrl}", this.values),
      authority: JSON.parse(`"${this.values.get("customerServerAuthority") ?? ""}"`) as string,
      isEnabled: false,
    });
    this.values.set(`route.${target}`, id);
  },
);

Given(
  "the service {string} registered the gateway route {string} of {string} to {string}, switched on",
  async function (this: PlatformWorld, service: string, target: string, tenant: string, url: string) {
    const id = await registerRoute(this, {
      service,
      tenant,
      target,
      url: interpolate(url, this.values),
      isEnabled: true,
    });
    this.values.set(`route.${target}`, id);
  },
);

When(
  /^the service "([^"]*)" switches the gateway route "([^"]*)" of "([^"]*)" (on|off)$/u,
  async function (this: PlatformWorld, service: string, target: string, tenant: string, state: string) {
    const id = this.values.get(`route.${target}`);
    ok(id, `The scenario registered no route ${target}.`);
    const read = await sendScenarioRequest(this, {
      method: "GET",
      path: `${ROUTES_PATH}/${id}`,
      tenant,
      principal: service,
    });
    const etag = read.response.headers["etag"];
    ok(typeof etag === "string", `No ETag: ${read.response.status} ${read.response.text}`);
    this.pendingRequest = {
      headers: { "if-match": etag },
      body: JSON.stringify({
        data: { type: "gateway-routes", id, attributes: { isEnabled: state === "on" } },
      }),
    };
    const { response } = await sendScenarioRequest(this, {
      method: "PATCH",
      path: `${ROUTES_PATH}/${id}`,
      tenant,
      principal: service,
    });
    equal(response.status, 200, response.text);
  },
);

Given("a port at a private address that closes every connection", async function (this: PlatformWorld) {
  // Held for the scenario, so no server of another scenario takes the port meanwhile.
  const server = createServer((socket) => socket.destroy());
  const address = privateAddressOfHost();
  await new Promise<void>((resolve) => server.listen(0, address, resolve));
  this.closingServer = server;
  this.values.set("closedTargetUrl", `https://${address}:${(server.address() as AddressInfo).port}`);
});

Then("the response text contains {string}", function (this: PlatformWorld, text: string) {
  const exchange = requireLastExchange(this);
  ok(
    exchange.response.text.includes(text),
    `The response does not contain ${text}: ${exchange.response.text}`,
  );
});

After(async function (this: PlatformWorld) {
  const server = this.closingServer;
  if (server !== undefined) await new Promise((resolve) => server.close(resolve));
});

When(
  "{string} registers, switches on and {string} calls each of these gateway routes of tenant {string}:",
  async function (this: PlatformWorld, service: string, caller: string, tenant: string, table: DataTable) {
    const answers: string[] = [];
    for (const { target = "", url = "" } of table.hashes()) {
      await registerRoute(this, {
        service,
        tenant,
        target,
        url: interpolate(url, this.values),
        authority: JSON.parse(`"${this.values.get("internalAuthority") ?? ""}"`) as string,
        isEnabled: true,
      });
      const { response } = await sendScenarioRequest(this, {
        method: "GET",
        path: `/api/${service}/v1/proxy/${target}/orders`,
        tenant,
        principal: caller,
      });
      const code = (response.json as { readonly errors?: readonly { readonly code?: string }[] } | undefined)
        ?.errors?.[0]?.code;
      const marked = response.headers[`x-fundus-${service}-error`] === `${service}_unreachable`;
      ok(marked, `${target}: the answer does not say that the gateway could not reach the target.`);
      answers.push(
        `${target} ${response.status} ${code ?? ""} ${traceIdOf(response.headers["traceresponse"])}`,
      );
    }
    this.values.set("refusedAnswers", JSON.stringify(answers));
  },
);

Then(
  "the customer server received {string} through the route with the client certificate of {string}, a JWT for {string} and no other credential",
  function (this: PlatformWorld, path: string, tenant: string, audience: string) {
    const last = this.customerServer?.lastRequest();
    ok(last, "The customer server received no request.");
    equal(last.path, path);
    equal(last.clientName, `tenant ${requireTenant(this, tenant).id}`);
    const claims = decodeJwt(last.token);
    equal(claims.aud, audience);
    equal(claims.tenantId, requireTenant(this, tenant).id);
    equal(last.headers["authorization"], `Bearer ${last.token}`);
    for (const name of Object.keys(last.headers)) {
      ok(
        !["cookie", "proxy-authorization"].includes(name) && !name.startsWith("x-fundus-"),
        `The target received the header ${name}.`,
      );
    }
  },
);

Then("the customer server received the body {string}", function (this: PlatformWorld, body: string) {
  equal(this.customerServer?.lastRequest()?.body, body);
});

Then("the customer server received {int} request(s)", function (this: PlatformWorld, count: number) {
  equal(this.customerServer?.requests(), count);
});
