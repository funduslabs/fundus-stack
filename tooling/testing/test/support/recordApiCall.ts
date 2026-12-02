import { createApiCallRecorder } from "../../src/index.ts";
import { coverageDirectory } from "./coverageDirectory.ts";

/** Maps every call of the sample product to its operation, for the contract steps and records. */
export const recordApiCall = createApiCallRecorder({ coverageDirectory });
