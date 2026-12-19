/**
 * @file `Given` steps of a platform with a short deletion period on the
 * scenario's fresh installation, so a final deletion is reached through the
 * API alone, and of a tenant its operator created there.
 */
import { findFreePort, waitUntil } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { Given } from "@cucumber/cucumber";
import { callAsClient } from "../../support/http/callAsClient.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

/** A tenant as `POST` and `GET /tenants/{id}` return it. */
interface TenantDocument {
  readonly data: {
    readonly id: string;
    readonly attributes: { readonly slug: string; readonly host: string; readonly status: string };
  };
}

Given(
  "the service runs on that installation with the deletion period {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, period: string) {
    ok(this.installation !== undefined, "A short deletion period needs Given a fresh installation.");
    await startReplicaBehindGateway(this, {
      name: `deletion-${this.scenarioId}`,
      config: { settings: [{ path: ["platform", "durations", "deletionPeriod"], value: period }] },
      readyTimeoutMs: 120_000,
      // Its own addresses, so its operator address answers the requests sent to its gateway.
      gatewayPort: await findFreePort(),
    });
    const gateway = this.replicas[0];
    ok(gateway !== undefined, "The service has no gateway.");
    // Sign-ins and the harness helpers go to this service from now on.
    this.environment = { ...this.environment, service: gateway };
  },
);

Given(
  "{string} created the tenant {string}",
  async function (this: PlatformWorld, operator: string, alias: string) {
    const { client } = requirePrincipal(this, operator);
    const slug = `${alias}-${this.scenarioId}`;
    const created = (await callAsClient({
      environment: this.environment,
      client,
      method: "POST",
      host: testBaseHost,
      path: "/api/platform/v1/tenants",
      body: {
        data: {
          type: "tenants",
          attributes: { name: alias, slug, ownerEmail: `${alias}-owner.${this.scenarioId}@mail.test` },
        },
      },
      expectedStatus: 201,
    })) as TenantDocument;
    const { id } = created.data;
    // The outbox finishes the setup of the tenant; the deletion needs it active.
    const tenant = await waitUntil(
      async () => {
        const read = (await callAsClient({
          environment: this.environment,
          client,
          method: "GET",
          host: testBaseHost,
          path: `/api/platform/v1/tenants/${id}`,
          expectedStatus: 200,
        })) as TenantDocument;
        return read.data.attributes.status === "active" ? read : undefined;
      },
      { timeoutMs: 15_000, description: `tenant ${alias} to be active` },
    );
    const { host } = tenant.data.attributes;
    this.tenants.set(alias, { id, alias, slug, host });
    this.values.set(`${alias}.id`, id);
    this.values.set(`${alias}.host`, host);
  },
);
