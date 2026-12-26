import { ok } from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { contractStateOf } from "./contractStateOf.ts";
import { forgeToken } from "./forgeToken.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import { sweepCredentialOperations } from "./sweepCredentialOperations.ts";

/**
 * Registers the steps of the authentication feature: every operation that
 * requires credentials is called without them, with a malformed bearer
 * token and with a JWT signed by an unknown key, and must answer `401`.
 *
 * @param options - The running service, its coverage folder with the OpenAPI document and the call recorder.
 */
export function defineAuthenticationSteps(options: IContractSteps): void {
  When(
    "every operation that requires credentials is called without credentials",
    async function (this: IExchangeWorld) {
      const swept = await sweepCredentialOperations({ world: this, options });
      if (!swept.isOk) throw new Error(swept.error.detail);
    },
  );

  When(
    "every operation that requires credentials is called with the bearer token {string}",
    async function (this: IExchangeWorld, token: string) {
      const swept = await sweepCredentialOperations({
        world: this,
        options,
        authorization: `Bearer ${token}`,
      });
      if (!swept.isOk) throw new Error(swept.error.detail);
    },
  );

  When(
    "every operation that requires credentials is called with a JWT signed by an unknown key",
    async function (this: IExchangeWorld) {
      const token = await forgeToken(options.service(this));
      const swept = await sweepCredentialOperations({
        world: this,
        options,
        authorization: `Bearer ${token}`,
      });
      if (!swept.isOk) throw new Error(swept.error.detail);
    },
  );

  Then("every one of them answered {int}", function (this: IExchangeWorld, status: number) {
    assertEveryAnswered(this, status);
  });
}

/** Asserts that every operation of the sweep answered `status`. */
function assertEveryAnswered(world: IExchangeWorld, status: number): void {
  const { sweep } = contractStateOf(world);
  ok(sweep.length > 0, "No operation was called; a When step must come first.");
  const wrong = sweep
    .filter((exchange) => exchange.response.status !== status)
    .map(
      (exchange) =>
        `${exchange.operation?.operationId ?? "?"}: ${exchange.request.method} ${exchange.request.path} answered ${exchange.response.status}`,
    );
  ok(wrong.length === 0, `Expected ${status} from every operation, but:\n  ${wrong.join("\n  ")}`);
}
