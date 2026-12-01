import { createApiCallRecorder } from "@fundusstack/testing";
import { operations } from "../../src/generated/operations.ts";
import { coverageDirectory } from "../support/coverageDirectory.ts";

/**
 * Records one response of a scenario for the API coverage gate and returns
 * the operation of the route table it belongs to, if any.
 */
export const recordApiCall = createApiCallRecorder({ operations, coverageDirectory });
