import { ok, strictEqual } from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Given, Then, When } from "@cucumber/cucumber";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { requireLastExchange } from "../../requireLastExchange.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { sendContractRequest } from "../sendContractRequest.ts";

/** A W3C `traceparent` or `traceresponse` value: version, trace id, parent id, flags. */
const TRACE_CONTEXT_PATTERN = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/u;

/**
 * Registers the steps every contract feature shares: preparing the
 * service (`prepare`), and requests to the service's own host, with or
 * without a W3C trace context, whose responses the generic response steps
 * check. With them the system feature checks health, version and trace
 * context (ADR G-0011 §12).
 */
export function defineSystemSteps(options: ContractStepsInput): void {
  Given("the service is ready for the contract tests", async function (this: ExchangeWorld) {
    await options.prepare?.(this);
  });

  When(
    "the contract tests send {word} {string}",
    async function (this: ExchangeWorld, method: string, path: string) {
      const sent = await sendContractRequest({
        world: this,
        options,
        method,
        host: options.service(this).host,
        path,
      });
      if (!sent.isOk) throw new Error(sent.error.detail);
    },
  );

  When(
    "the contract tests send {word} {string} with a trace context",
    async function (this: ExchangeWorld, method: string, path: string) {
      const traceparent = `00-${randomBytes(16).toString("hex")}-${randomBytes(8).toString("hex")}-01`;
      const sent = await sendContractRequest({
        world: this,
        options,
        method,
        host: options.service(this).host,
        path,
        headers: { traceparent },
      });
      if (!sent.isOk) throw new Error(sent.error.detail);
    },
  );

  Then("the response continues the trace of the request", function (this: ExchangeWorld) {
    const { request, response } = requireLastExchange(this);
    const sent = TRACE_CONTEXT_PATTERN.exec(request.headers.traceparent ?? "");
    ok(sent, "The request carried no trace context.");
    const answered = TRACE_CONTEXT_PATTERN.exec(response.headers.traceresponse ?? "");
    ok(answered, `The response has no valid traceresponse header: ${response.headers.traceresponse}`);
    strictEqual(answered[1], sent[1], "The response belongs to another trace.");
  });
}
