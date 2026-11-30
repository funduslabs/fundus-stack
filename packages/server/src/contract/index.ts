/**
 * @file Public API of `@fundusstack/server/contract`: the contract
 * generator, run at development time by a service's `pnpm generate`.
 */
export { generateContract } from "./generateContract.ts";
export type { GenerateContractInput } from "./interfaces/GenerateContractInput.ts";
