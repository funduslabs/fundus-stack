import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { listedIdsOf } from "./listedIdsOf.ts";
import { requireLastExchange } from "./requireLastExchange.ts";
import { appendContractRecord } from "./appendContractRecord.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import type { IIsolationProbe } from "../interfaces/IIsolationProbe.ts";

/**
 * Registers the steps of the two-tenant probes: after
 * a request of one tenant for a resource of another, the response is `404`
 * or an empty collection. Each records the operation for
 * `checkContractCoverage`, which fails when an operation that addresses a
 * tenant's resource by path was never probed. The service's own features
 * create the two tenants and their resources and send the requests.
 *
 * @param options - The service's settings; `coverageDirectory` receives the recorded probes.
 */
export function defineIsolationSteps(options: IContractSteps): void {
  /** Records a probe of the last exchange's operation. */
  const record = (world: IExchangeWorld, outcome: IIsolationProbe["outcome"]): void => {
    const { operation, request } = requireLastExchange(world);
    ok(operation, `${request.method} ${request.path} matched no operation of the API document.`);
    const probe: IIsolationProbe = { operationId: operation.operationId, outcome };
    appendContractRecord({ coverageDirectory: options.coverageDirectory, kind: "probes", record: probe });
  };

  Then("the resource of the other organization is not found", function (this: IExchangeWorld) {
    const { response } = requireLastExchange(this);
    strictEqual(response.status, 404, `Expected 404, got ${response.status}: ${response.text}`);
    record(this, "not_found");
  });

  Then("the response lists nothing of the other organization", function (this: IExchangeWorld) {
    const { response } = requireLastExchange(this);
    if (response.status === 404) {
      record(this, "not_found");
      return;
    }
    ok(response.status >= 200 && response.status < 300, `Expected 2xx or 404, got ${response.status}.`);
    const ids = listedIdsOf(this);
    strictEqual(ids.length, 0, `The response lists ${ids.join(", ")}.`);
    record(this, "empty");
  });
}
