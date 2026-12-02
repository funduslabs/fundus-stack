import { readApiOperations } from "../apiCoverage/readApiOperations.ts";
import { concretePathOf } from "./concretePathOf.ts";
import { contractStateOf } from "./contractStateOf.ts";
import type { SweepInput } from "./interfaces/SweepInput.ts";
import { sendContractRequest } from "./sendContractRequest.ts";

/**
 * Calls every operation of the service's OpenAPI document that requires
 * credentials once, with the given `Authorization` (or none), without a
 * body, on the host the service names for it, and keeps the exchanges as
 * the scenario's sweep. Path parameters are ids no tenant has, so a
 * request that got past authentication could not find anything.
 */
export async function sweepCredentialOperations(input: SweepInput): Promise<void> {
  const { world, options } = input;
  const service = options.service(world);
  const operations = readApiOperations(options.coverageDirectory).filter(
    (operation) => operation.security.length > 0,
  );
  if (operations.length === 0) throw new Error("No operation of the service requires credentials.");
  const sweep = [];
  for (const operation of operations) {
    sweep.push(
      await sendContractRequest({
        world,
        options,
        method: operation.method,
        host: service.hostOf?.(operation) ?? service.host,
        path: concretePathOf(operation.path),
        operation,
        ...(input.authorization === undefined ? {} : { headers: { authorization: input.authorization } }),
      }),
    );
  }
  contractStateOf(world).sweep = sweep;
}
