/**
 * @file Steps for the server of a customer service that trusts only the
 * client certificates of one tenant's authority, what it received, and the
 * customer services the gateway must not reach.
 */
import { After, type DataTable, Given, Then, When } from "@cucumber/cucumber";
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { decodeJwt } from "jose";
import { deepEqual, equal, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { startCustomerServer } from "../../support/containers/startCustomerServer.ts";
import { authorityThroughApi } from "../../support/trust/authorityThroughApi.ts";
import { traceIdOf } from "../../support/telemetry/traceIdOf.ts";
import { awaitManifestState } from "../../support/registry/awaitManifestState.ts";
import packageJson from "../../../package.json" with { type: "json" };

/**
 * The platform range a test manifest accepts: the running platform's own
 * minor (major from 1), so a version bump of service-platform does not make
 * it incompatible.
 */
const PLATFORM_RANGE = ((): string => {
  const [major = "0", minor = "0"] = packageJson.version.split(".");
  return major === "0" ? `^0.${minor}` : `${major}.x`;
})();

/** A localized text with the same words in English and German. */
function text(words: string): { readonly en: string; readonly de: string } {
  return { en: words, de: words };
}

Given(
  "a customer server that trusts only the client certificates of {string}",
  async function (this: PlatformWorld, tenant: string) {
    const trusted = await authorityThroughApi(this, tenant);
    // On the run's network, as in a customer's network: the gateway never reaches loopback.
    const server = await startCustomerServer({
      trusted,
      name: `customer-${this.scenarioId}`,
      network: this.environment.network,
    });
    this.customerServer = server;
    this.values.set("customerServerUrl", server.url);
    this.values.set("customerServerAuthority", JSON.stringify(server.authority).slice(1, -1));
  },
);

Then(
  "the customer server received {string} with the client certificate of {string} and a JWT for {string}",
  async function (this: PlatformWorld, path: string, tenant: string, audience: string) {
    const last = await this.customerServer?.lastRequest();
    ok(last, "The customer server received no request.");
    equal(last.path, path);
    equal(last.clientName, `tenant ${requireTenant(this, tenant).id}`);
    equal(decodeJwt(last.token).aud, audience);
  },
);

Given(
  "the customer server serves a manifest of {string} that declares the permissions {string}",
  async function (this: PlatformWorld, slug: string, names: string) {
    ok(this.customerServer, "The scenario has no customer server.");
    const permissions = names
      .split(",")
      .filter((name) => name !== "")
      .map((name) => ({ name, title: text(`Permission ${name}`), description: text(`Allows ${name}.`) }));
    await this.customerServer.serveManifest(
      JSON.stringify({ slug, name: text(slug), requiredPlatformVersion: PLATFORM_RANGE, permissions }),
    );
  },
);

Given("the customer server serves the manifest:", async function (this: PlatformWorld, manifest: string) {
  ok(this.customerServer, "The scenario has no customer server.");
  const values = new Map([...this.values, ["platformRange", PLATFORM_RANGE]]);
  await this.customerServer.serveManifest(interpolate(manifest, values));
});

Given("the customer server serves no manifest", async function (this: PlatformWorld) {
  ok(this.customerServer, "The scenario has no customer server.");
  await this.customerServer.serveManifest(undefined);
});

Then(
  "the customer server was asked for its manifest with the client certificate of {string} and no credential",
  async function (this: PlatformWorld, tenant: string) {
    const last = await this.customerServer?.lastManifestRequest();
    ok(last, "The customer server was not asked for its manifest.");
    equal(last.clientName, `tenant ${requireTenant(this, tenant).id}`);
    equal(last.token, "");
    equal(last.headers["x-fundus-customer-service"], undefined);
  },
);

Then(
  "the customer server received {string} with the client certificate of {string} and no credential",
  async function (this: PlatformWorld, path: string, tenant: string) {
    const last = await this.customerServer?.lastRequest();
    ok(last, "The customer server received no request.");
    equal(last.path, path);
    equal(last.clientName, `tenant ${requireTenant(this, tenant).id}`);
    equal(last.token, "");
    equal(last.headers["x-fundus-customer-service"], undefined);
  },
);

Given(
  "a customer server on every address of this machine, loopback included, that trusts {string}",
  async function (this: PlatformWorld, tenant: string) {
    const trusted = await authorityThroughApi(this, tenant);
    // On the loopback of the scenario's gateway, which it must never dial.
    const gateway = this.replicas.find((replica) => replica.port === this.servicePort);
    ok(gateway, "The scenario has no gateway of its own.");
    const server = await startCustomerServer({
      trusted,
      name: `internal-customer-${this.scenarioId}`,
      network: this.environment.network,
      inNetworkOf: gateway.container,
    });
    this.internalCustomerServer = server;
    this.values.set("internalPort", String(server.port));
    this.values.set("internalAuthority", JSON.stringify(server.authority).slice(1, -1));
  },
);

When(
  "{string} registers and calls each of these customer services of tenant {string}:",
  { timeout: 120_000 },
  async function (this: PlatformWorld, principal: string, tenant: string, table: DataTable) {
    ok(this.customerServer, "The scenario has no customer server.");
    // Each service first gets a valid manifest from the customer server (`/<slug>/.well-known/…`); the last valid
    // manifest stays in use when it moves, so the gateway admits the call to its new address and the guard decides.
    await this.customerServer.serveManifest(
      JSON.stringify({ slug: "{slug}", name: text("Service"), requiredPlatformVersion: PLATFORM_RANGE }),
    );
    const answers: string[] = [];
    for (const { slug = "", url = "" } of table.hashes()) {
      const id = await registerWithManifest(this, { principal, tenant, slug });
      this.pendingRequest = {
        headers: { "if-match": this.values.get(`${slug}.etag`) ?? "" },
        body: JSON.stringify({
          data: {
            type: "customer-services",
            id,
            attributes: {
              url: interpolate(url, this.values),
              certificateAuthority: JSON.parse(`"${this.values.get("internalAuthority") ?? ""}"`) as string,
            },
          },
        }),
      };
      const moved = await sendScenarioRequest(this, {
        method: "PATCH",
        path: `/api/platform/v1/organization/customer-services/${id}`,
        tenant,
        principal,
      });
      equal(moved.response.status, 200, `${slug}: ${moved.response.text}`);
      const { response } = await sendScenarioRequest(this, {
        method: "GET",
        path: `/api/${slug}/v1/orders`,
        tenant,
        principal,
      });
      const code = (response.json as { readonly errors?: readonly { readonly code?: string }[] } | undefined)
        ?.errors?.[0]?.code;
      answers.push(
        `${slug} ${response.status} ${code ?? ""} ${traceIdOf(response.headers["traceresponse"])}`,
      );
    }
    this.values.set("refusedAnswers", JSON.stringify(answers));
  },
);

/**
 * Registers a customer service at `<customer server>/<slug>` and waits until its manifest is valid; remembers
 * `{<slug>.etag}`.
 */
async function registerWithManifest(
  world: PlatformWorld,
  input: { readonly principal: string; readonly tenant: string; readonly slug: string },
): Promise<string> {
  world.pendingRequest = {
    headers: {},
    body: JSON.stringify({
      data: {
        type: "customer-services",
        attributes: {
          slug: input.slug,
          url: `${world.values.get("customerServerUrl") ?? ""}/${input.slug}`,
          certificateAuthority: JSON.parse(
            `"${world.values.get("customerServerAuthority") ?? ""}"`,
          ) as string,
        },
      },
    }),
  };
  const created = await sendScenarioRequest(world, {
    method: "POST",
    path: "/api/platform/v1/organization/customer-services",
    tenant: input.tenant,
    principal: input.principal,
  });
  equal(created.response.status, 201, `${input.slug}: ${created.response.text}`);
  const id = (created.response.json as { readonly data: { readonly id: string } }).data.id;
  await awaitManifestState(world, { ...input, customerServiceId: id, state: "valid" });
  world.values.set(`${input.slug}.etag`, String(created.response.headers["etag"] ?? ""));
  return id;
}

Then(
  "each answered 502 {string}, and the gateway refused its address before connecting",
  async function (this: PlatformWorld, code: string) {
    const answers = JSON.parse(this.values.get("refusedAnswers") ?? "[]") as string[];
    ok(answers.length > 0, "No customer service was called.");
    deepEqual(
      answers.map((answer) => answer.split(" ").slice(0, 3).join(" ")),
      answers.map((answer) => `${answer.split(" ")[0]} 502 ${code}`),
    );
    const gateway = this.replicas.find((replica) =>
      replica.logFile.endsWith(`mtls-${this.scenarioId}-gateway.log`),
    );
    ok(gateway, "The scenario has no gateway of its own.");
    // The guard, not an unreachable address, ended each call: its code is the cause in the gateway's log.
    for (const answer of answers) {
      const [slug, , , traceId = ""] = answer.split(" ");
      ok(traceId !== "", `${slug}: the answer has no traceresponse.`);
      await waitUntil(
        async () =>
          readFileSync(gateway.logFile, "utf8")
            .split("\n")
            .some((line) => line.includes(traceId) && line.includes('"code":"outbound_address_forbidden"')) ||
          undefined,
        { timeoutMs: 10_000, description: `the refusal of ${slug} in the gateway's log` },
      );
    }
  },
);

Then(
  "no client of {string} reached the customer server on every address",
  async function (this: PlatformWorld, tenant: string) {
    ok(this.internalCustomerServer, "The scenario has no customer server on every address.");
    // It trusts only the tenant's authority, so every client that completed a handshake is one of the tenant.
    deepEqual(
      await this.internalCustomerServer.clients(),
      [],
      `A client of ${tenant} reached the customer server.`,
    );
  },
);

After(async function (this: PlatformWorld) {
  await this.customerServer?.close();
  await this.internalCustomerServer?.close();
});

Given(
  "{string} waits until the manifest of the customer service {string} in {string} is {string}",
  { timeout: 30_000 },
  async function (this: PlatformWorld, principal: string, service: string, tenant: string, state: string) {
    const customerServiceId = interpolate(service, this.values);
    await awaitManifestState(this, { principal, tenant, customerServiceId, state });
  },
);
