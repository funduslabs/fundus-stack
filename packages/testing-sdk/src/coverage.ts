/**
 * @file Public API of `@fundusstack/testing-sdk/coverage`: gates on what the features of a service cover: the operations of its OpenAPI document and the tags of its scenarios.
 */
export { checkApiCoverage } from "./services/checkApiCoverage.ts";
export { createApiCallRecorder } from "./services/createApiCallRecorder.ts";
export { resetCoverage } from "./services/resetCoverage.ts";
export { saveOpenApiDocument } from "./services/saveOpenApiDocument.ts";
export type { IApiCall } from "./interfaces/IApiCall.ts";
export type { IRecordedCall } from "./interfaces/IRecordedCall.ts";
export type { IApiCallRecorder } from "./interfaces/IApiCallRecorder.ts";
export type { IApiCoverage } from "./interfaces/IApiCoverage.ts";
export type { IApiCoverageSettings } from "./interfaces/IApiCoverageSettings.ts";
export type { IApiOperation } from "./interfaces/IApiOperation.ts";
export type { ISaveOpenApiDocumentArgs } from "./interfaces/ISaveOpenApiDocumentArgs.ts";
export type { IOperationCoverage } from "./interfaces/IOperationCoverage.ts";
export { findScenarioTagProblems } from "./services/findScenarioTagProblems.ts";
export type { IFindScenarioTagProblemsArgs } from "./interfaces/IFindScenarioTagProblemsArgs.ts";
export type { ICoverageGate } from "./interfaces/ICoverageGate.ts";
