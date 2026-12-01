import type { OperationDefinition } from "@fundusstack/server";
import type { ApiCallInput } from "./ApiCallInput.ts";

/**
 * Records one response for the coverage gate and returns the operation the
 * request addressed, if any.
 */
export type ApiCallRecorder = (input: ApiCallInput) => OperationDefinition | undefined;
