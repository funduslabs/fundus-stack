/**
 * @file Steps for the server of a customer service that trusts only the
 * client certificates of one tenant's authority, what it received, and the
 * customer services the gateway must not reach.
 */
import { After, type DataTable, Given, Then, When } from "@cucumber/cucumber";
import { interpolate, useDatabase, waitUntil } from "@fundusstack/testing";
import { decodeJwt } from "jose";
import { deepEqual, equal, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { privateAddressOfHost } from "../../support/wayOut/privateAddressOfHost.ts";
import { startCustomerServer } from "../../stubs/startCustomerServer.ts";

/** The certificate of a tenant's authority, once the platform created it. */
async function tenantAuthorityOf(world: PlatformWorld, tenantId: string): Promise<string> {
  return waitUntil(
    () =>
      useDatabase(superuserUrl(world), async (sql) => {
        const rows = await sql<{ certificate: string }[]>`
          select certificate from platform.trust_tenant_authority where tenant_id = ${tenantId}`;
        return rows[0]?.certificate;
      }),
    { timeoutMs: 15_000, description: `the authority of tenant ${tenantId}` },
  );
}

Given(
  "a customer server that trusts only the client certificates of {string}",
  async function (this: PlatformWorld, tenant: string) {
    const trusted = await tenantAuthorityOf(this, requireTenant(this, tenant).id);
    // At a private address, as in a customer's network: the gateway never reaches loopback.
    const server = await startCustomerServer({ trusted, address: privateAddressOfHost() });
    this.customerServer = server;
    this.values.set("customerServerUrl", server.url);
    this.values.set("customerServerAuthority", JSON.stringify(server.authority).slice(1, -1));
  },
);

Then(
  "the customer server received {string} with the client certificate of {string} and a JWT for {string}",
  function (this: PlatformWorld, path: string, tenant: string, audience: string) {
    const last = this.customerServer?.lastRequest();
    ok(last, "The customer server received no request.");
    equal(last.path, path);
    equal(last.clientName, `tenant ${requireTenant(this, tenant).id}`);
    equal(decodeJwt(last.token).aud, audience);
  },
);

Given(
  "a customer server on every address of this machine, loopback included, that trusts {string}",
  async function (this: PlatformWorld, tenant: string) {
    const trusted = await tenantAuthorityOf(this, requireTenant(this, tenant).id);
    const server = await startCustomerServer({ trusted });
    this.internalCustomerServer = server;
    this.values.set("internalPort", String(server.port));
    this.values.set("internalAuthority", JSON.stringify(server.authority).slice(1, -1));
  },
);

When(
  "{string} registers and calls each of these customer services of tenant {string}:",
  async function (this: PlatformWorld, principal: string, tenant: string, table: DataTable) {
    const answers: string[] = [];
    for (const { slug = "", url = "" } of table.hashes()) {
      this.pendingRequest = {
        headers: {},
        body: JSON.stringify({
          data: {
            type: "customer-services",
            attributes: {
              slug,
              url: interpolate(url, this.values),
              certificateAuthority: JSON.parse(`"${this.values.get("internalAuthority") ?? ""}"`) as string,
            },
          },
        }),
      };
      const created = await sendScenarioRequest(this, {
        method: "POST",
        path: "/api/platform/v1/organization/customer-services",
        tenant,
        principal,
      });
      equal(created.response.status, 201, `${slug}: ${created.response.text}`);
      const { response } = await sendScenarioRequest(this, {
        method: "GET",
        path: `/api/${slug}/v1/orders`,
        tenant,
        principal,
      });
      const code = (response.json as { readonly errors?: readonly { readonly code?: string }[] } | undefined)
        ?.errors?.[0]?.code;
      answers.push(`${slug} ${response.status} ${code ?? ""} ${response.headers["x-request-id"] ?? ""}`);
    }
    this.values.set("customerServiceAnswers", JSON.stringify(answers));
  },
);

Then(
  "each answered 502 {string}, and the gateway refused its address before connecting",
  async function (this: PlatformWorld, code: string) {
    const answers = JSON.parse(this.values.get("customerServiceAnswers") ?? "[]") as string[];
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
      const [slug, , , requestId = ""] = answer.split(" ");
      ok(requestId !== "", `${slug}: the answer has no x-request-id.`);
      await waitUntil(
        async () =>
          readFileSync(gateway.logFile, "utf8")
            .split("\n")
            .some(
              (line) => line.includes(requestId) && line.includes('"code":"outbound_address_forbidden"'),
            ) || undefined,
        { timeoutMs: 10_000, description: `the refusal of ${slug} in the gateway's log` },
      );
    }
  },
);

Then("the customer server on every address received no connection", function (this: PlatformWorld) {
  ok(this.internalCustomerServer, "The scenario has no customer server on every address.");
  equal(this.internalCustomerServer.connections(), 0);
});

After(async function (this: PlatformWorld) {
  await this.customerServer?.close();
  await this.internalCustomerServer?.close();
});
