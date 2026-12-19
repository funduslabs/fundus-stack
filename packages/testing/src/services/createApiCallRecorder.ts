import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { apiCallsDirectoryOf } from "./apiCallsDirectoryOf.ts";
import { compileOperationPatterns } from "./compileOperationPatterns.ts";
import type { IApiCall } from "../interfaces/IApiCall.ts";
import type { IApiCallRecorder } from "../interfaces/IApiCallRecorder.ts";
import type { IApiCoverageSettings } from "../interfaces/IApiCoverageSettings.ts";
import type { IOperationPattern } from "../interfaces/IOperationPattern.ts";
import { readApiOperations } from "./readApiOperations.ts";

/**
 * Creates the recorder the step layer calls for every response: it finds
 * the operation of the service's OpenAPI document
 * the request addressed (same method, path matching the template; none for
 * system endpoints and unknown routes) and appends the operation and status
 * to this process's file in `api/`. The document is the one the run saved
 * with `saveOpenApiDocument`, read at the first call.
 *
 * @param input - The coverage folder that holds the saved document and receives the calls.
 * @returns The recorder.
 */
export function createApiCallRecorder(input: IApiCoverageSettings): IApiCallRecorder {
  const directory = apiCallsDirectoryOf(input.coverageDirectory);
  let patterns: readonly IOperationPattern[] | undefined;
  return (call) => {
    if (patterns === undefined) {
      const operations = readApiOperations(input.coverageDirectory);
      if (!operations.isOk) throw new Error(operations.error.detail);
      patterns = compileOperationPatterns(operations.value);
    }
    const pathname = call.path.split("?")[0] ?? call.path;
    const operation = patterns.find(
      (candidate) =>
        candidate.operation.method === call.method.toUpperCase() && candidate.pattern.test(pathname),
    )?.operation;
    const recorded: IApiCall =
      operation === undefined
        ? { method: call.method, path: call.path, status: call.status }
        : {
            operationId: operation.operationId,
            method: operation.method,
            path: operation.path,
            status: call.status,
          };
    mkdirSync(directory, { recursive: true });
    appendFileSync(join(directory, `calls-${process.pid}.ndjson`), `${JSON.stringify(recorded)}\n`);
    return operation;
  };
}
