import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { apiCallsDirectoryOf } from "./apiCallsDirectoryOf.ts";
import { compileOperationPatterns } from "./compileOperationPatterns.ts";
import type { ApiCall } from "./interfaces/ApiCall.ts";
import type { ApiCallRecorder } from "./interfaces/ApiCallRecorder.ts";
import type { ApiCoverageInput } from "./interfaces/ApiCoverageInput.ts";

/**
 * Creates the recorder the step layer calls for every response (ADR
 * G-0013 §3.4): it finds the operation of the route table the request
 * addressed (same method, path matching the template under one of its
 * servers; none for system endpoints and unknown routes) and appends the
 * operation and status to this process's file in `api/`.
 */
export function createApiCallRecorder(input: ApiCoverageInput): ApiCallRecorder {
  const patterns = compileOperationPatterns(input.operations);
  const directory = apiCallsDirectoryOf(input.coverageDirectory);
  return (call) => {
    const pathname = call.path.split("?")[0] ?? call.path;
    const operation = patterns.find(
      (candidate) =>
        candidate.operation.method === call.method.toUpperCase() && candidate.pattern.test(pathname),
    )?.operation;
    const recorded: ApiCall =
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
