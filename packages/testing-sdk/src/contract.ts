/**
 * @file Public API of `@fundusstack/testing-sdk/contract`: the contract test suite every service runs; its features are `@fundusstack/testing-sdk/contract/<name>.feature`.
 */
export { checkContractCoverage } from "./services/checkContractCoverage.ts";
export type { IContractCoverage } from "./interfaces/IContractCoverage.ts";
export type { ICheckContractCoverageArgs } from "./interfaces/ICheckContractCoverageArgs.ts";
export type { IContractDatabase } from "./interfaces/IContractDatabase.ts";
export type { IContractService } from "./interfaces/IContractService.ts";
export type { IContractDeletion } from "./interfaces/IContractDeletion.ts";
export type { IContractSteps } from "./interfaces/IContractSteps.ts";
export type { IContractWebhookEndpoint } from "./interfaces/IContractWebhookEndpoint.ts";
export { defineContractSteps } from "./services/defineContractSteps.ts";
export { defineDatabaseContractSteps } from "./services/defineDatabaseContractSteps.ts";
