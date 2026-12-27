import { createApiCallRecorder } from "@fundusstack/testing-sdk/coverage";
import { coverageDirectory } from "./coverageDirectory.ts";

/**
 * Records one response of a scenario for the API coverage gate and returns
 * the operation of the service's `/_openapi.json` it belongs to, if any.
 * The document is the one `startEnvironment` saved from the running service.
 */
export const recordApiCall = createApiCallRecorder({ coverageDirectory });
