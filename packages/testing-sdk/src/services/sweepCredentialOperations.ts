import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readApiOperations } from "./readApiOperations.ts";
import { concretePathOf } from "./concretePathOf.ts";
import { writeContractState } from "./writeContractState.ts";
import type { ISweepCredentialOperationsArgs } from "../interfaces/ISweepCredentialOperationsArgs.ts";
import { sendContractRequest } from "./sendContractRequest.ts";

/**
 * Calls every operation of the service's OpenAPI document that requires
 * credentials, and that the service serves where the scenario calls it
 * (`isServed`), once, with the given `Authorization` (or none), without a
 * body, on the host the service names for it, and keeps the exchanges as
 * the scenario's sweep. Path parameters are ids no tenant has, so a
 * request that got past authentication could not find anything. `not_found`
 * when no operation requires credentials.
 *
 * @param input - The scenario's world, the contract options and the `Authorization` to send.
 * @returns Nothing, or `invalid_config` when the OpenAPI document cannot be read and `not_found` as above.
 */
export async function sweepCredentialOperations(
  input: ISweepCredentialOperationsArgs,
): Promise<IResult<void, IError<"invalid_config" | "not_found">>> {
  const { world, options } = input;
  const service = options.service(world);
  const read = readApiOperations(options.coverageDirectory);
  if (!read.isOk) return read;
  const operations = read.value.filter(
    (operation) => operation.security.length > 0 && service.isServed?.(operation) !== false,
  );
  if (operations.length === 0) {
    return err({ code: "not_found", detail: "No operation of the service requires credentials." });
  }
  const sweep = [];
  for (const operation of operations) {
    const exchange = await sendContractRequest({
      world,
      options,
      method: operation.method,
      host: service.hostOf?.(operation) ?? service.host,
      path: concretePathOf(operation.path),
      operation,
      ...(input.authorization === undefined ? {} : { headers: { authorization: input.authorization } }),
    });
    if (!exchange.isOk) return exchange;
    sweep.push(exchange.value);
  }
  writeContractState(world, { sweep });
  return ok(undefined);
}
