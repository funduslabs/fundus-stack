import { ok } from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { contractStateOf } from "../contractStateOf.ts";
import { forgeToken } from "../forgeToken.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { sweepCredentialOperations } from "../sweepCredentialOperations.ts";

/**
 * Registers the steps of the authentication feature: every operation that
 * requires credentials is called without them, with a malformed bearer
 * token and with a JWT signed by an unknown key, and must answer `401`.
 */
export function defineAuthenticationSteps(options: ContractStepsInput): void {
  When(
    "every operation that requires credentials is called without credentials",
    async function (this: ExchangeWorld) {
      const swept = await sweepCredentialOperations({ world: this, options });
      if (!swept.isOk) throw new Error(swept.error.detail);
    },
  );

  When(
    "every operation that requires credentials is called with the bearer token {string}",
    async function (this: ExchangeWorld, token: string) {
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
    async function (this: ExchangeWorld) {
      const token = await forgeToken(options.service(this));
      const swept = await sweepCredentialOperations({
        world: this,
        options,
        authorization: `Bearer ${token}`,
      });
      if (!swept.isOk) throw new Error(swept.error.detail);
    },
  );

  Then("every one of them answered {int}", function (this: ExchangeWorld, status: number) {
    const { sweep } = contractStateOf(this);
    ok(sweep.length > 0, "No operation was called; a When step must come first.");
    const wrong = sweep
      .filter((exchange) => exchange.response.status !== status)
      .map(
        (exchange) =>
          `${exchange.operation?.operationId ?? "?"}: ${exchange.request.method} ${exchange.request.path} answered ${exchange.response.status}`,
      );
    ok(wrong.length === 0, `Expected ${status} from every operation, but:\n  ${wrong.join("\n  ")}`);
  });
}
