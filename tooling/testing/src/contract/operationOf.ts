import { compileOperationPatterns } from "../apiCoverage/compileOperationPatterns.ts";
import type { ApiOperation } from "../apiCoverage/interfaces/ApiOperation.ts";
import { readApiOperations } from "../apiCoverage/readApiOperations.ts";
import type { ContractRequestInput } from "./interfaces/ContractRequestInput.ts";

/**
 * The operation of the service's saved OpenAPI document a request
 * addresses (same method, path matching the template), if any.
 */
export function operationOf(input: ContractRequestInput): ApiOperation | undefined {
  const pathname = input.path.split("?")[0] ?? input.path;
  return compileOperationPatterns(readApiOperations(input.options.coverageDirectory)).find(
    (candidate) =>
      candidate.operation.method === input.method.toUpperCase() && candidate.pattern.test(pathname),
  )?.operation;
}
