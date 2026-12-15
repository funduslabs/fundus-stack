import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { listedIdsOf } from "../../listedIdsOf.ts";
import { requireLastExchange } from "../../requireLastExchange.ts";
import { appendContractRecord } from "../appendContractRecord.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import type { IsolationProbe } from "../interfaces/IsolationProbe.ts";

/**
 * Registers the steps of the two-tenant probes (ADR G-0011 §7.4.11): after
 * a request of one tenant for a resource of another, the response is `404`
 * or an empty collection. Each records the operation for
 * `checkContractCoverage`, which fails when an operation that addresses a
 * tenant's resource by path was never probed. The service's own features
 * create the two tenants and their resources and send the requests.
 */
export function defineIsolationSteps(options: ContractStepsInput): void {
  /** Records a probe of the last exchange's operation. */
  const record = (world: ExchangeWorld, outcome: IsolationProbe["outcome"]): void => {
    const { operation, request } = requireLastExchange(world);
    ok(operation, `${request.method} ${request.path} matched no operation of the API document.`);
    const probe: IsolationProbe = { operationId: operation.operationId, outcome };
    appendContractRecord({ coverageDirectory: options.coverageDirectory, kind: "probes", record: probe });
  };

  Then("the resource of the other organization is not found", function (this: ExchangeWorld) {
    const { response } = requireLastExchange(this);
    strictEqual(response.status, 404, `Expected 404, got ${response.status}: ${response.text}`);
    record(this, "not_found");
  });

  Then("the response lists nothing of the other organization", function (this: ExchangeWorld) {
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
