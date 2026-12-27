import { createApiCallRecorder, type IApiCallRecorder } from "@fundusstack/testing-sdk/coverage";
import { coverageDirectory } from "./coverageDirectory.ts";

/** Maps every call of the sample product to its operation, for the contract steps and records. */
export const recordApiCall: IApiCallRecorder = createApiCallRecorder({ coverageDirectory });
