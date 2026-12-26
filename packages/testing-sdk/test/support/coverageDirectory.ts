import { fileURLToPath } from "node:url";

/** `packages/testing-sdk/coverage/` (git-ignored): the saved OpenAPI document of the sample product and the contract records. */
export const coverageDirectory: string = fileURLToPath(new URL("../../coverage", import.meta.url));
