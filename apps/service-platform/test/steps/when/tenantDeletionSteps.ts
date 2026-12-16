/**
 * @file `When` steps of the deletion of a tenant: an operator's change of the
 * status, with the tenant's current `ETag`.
 */
import { When } from "@cucumber/cucumber";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

When(
  "{string} sets the status of tenant {string} to {string}",
  async function (this: PlatformWorld, operator: string, alias: string, status: string) {
    const { id } = requireTenant(this, alias);
    const path = `/api/platform/v1/tenants/${id}`;
    const read = await sendScenarioRequest(this, { method: "GET", path, principal: operator });
    this.pendingRequest = {
      headers: { "if-match": String(read.response.headers["etag"]) },
      body: JSON.stringify({ data: { type: "tenants", id, attributes: { status } } }),
    };
    await sendScenarioRequest(this, { method: "PATCH", path, principal: operator });
  },
);
