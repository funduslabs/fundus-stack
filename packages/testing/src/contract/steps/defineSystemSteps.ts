import { ok, strictEqual } from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Given, Then, When } from "@cucumber/cucumber";
import type { IError, IResult } from "@fundusstack/core";
import type { HttpExchange } from "../../interfaces/HttpExchange.ts";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { requireLastExchange } from "../../requireLastExchange.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import { operationNamed } from "../operationNamed.ts";
import { sendContractRequest } from "../sendContractRequest.ts";

/** A W3C `traceparent` or `traceresponse` value: version, trace id, parent id, flags. */
const TRACE_CONTEXT_PATTERN = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/u;

/**
 * Registers the steps every contract feature shares: preparing the
 * service (`prepare`), and calls of an operation without parameters by its
 * `operationId` on the service's own host, with or without a W3C trace
 * context, whose responses the generic response steps check. With them the
 * system feature checks health, version and trace context wherever the
 * service serves them (ADR G-0011 §12, policy 08 § 8.2 (3)).
 */
export function defineSystemSteps(options: ContractStepsInput): void {
  Given("the service is ready for the contract tests", async function (this: ExchangeWorld) {
    await options.prepare?.(this);
  });

  When("the contract tests call {string}", async function (this: ExchangeWorld, operationId: string) {
    const sent = await callOperation(this, options, operationId, {});
    if (!sent.isOk) throw new Error(sent.error.detail);
  });

  When(
    "the contract tests call {string} with a trace context",
    async function (this: ExchangeWorld, operationId: string) {
      const traceparent = `00-${randomBytes(16).toString("hex")}-${randomBytes(8).toString("hex")}-01`;
      const sent = await callOperation(this, options, operationId, { traceparent });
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

/** Sends the request of the operation, whose path has no parameters, to the service's own host. */
async function callOperation(
  world: ExchangeWorld,
  options: ContractStepsInput,
  operationId: string,
  headers: Readonly<Record<string, string>>,
): Promise<IResult<HttpExchange, IError<"invalid_config" | "not_found">>> {
  const operation = operationNamed(options.coverageDirectory, operationId);
  if (!operation.isOk) return operation;
  return sendContractRequest({
    world,
    options,
    method: operation.value.method,
    host: options.service(world).host,
    path: operation.value.path,
    headers,
    operation: operation.value,
  });
}
