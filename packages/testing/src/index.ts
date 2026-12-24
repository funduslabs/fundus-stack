/**
 * @file Public API of `@fundusstack/testing`: the black-box test setup of a
 * code-first Fundus service: containers, the service's image
 * and the service process, the service's PostgreSQL database and roles and queries as a
 * tenant, HTTP exchanges with an explicit `Host`, Mailpit, the generic
 * Cucumber steps on responses, the API coverage gate, and the fake
 * platform a product's features run against, with its steps, a fake secret
 * source, and the
 * contract test suite every service runs.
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

export { CONTAINER_IMAGES } from "./constants/CONTAINER_IMAGES.ts";
export { startMailpit } from "./services/startMailpit.ts";
export { startPostgres } from "./services/startPostgres.ts";
export { startSpiceDb } from "./services/startSpiceDb.ts";
export { startValkey } from "./services/startValkey.ts";
export { startVault } from "./services/startVault.ts";
export { startOtelCollector } from "./services/startOtelCollector.ts";
export { followOtelCollector } from "./services/followOtelCollector.ts";
export { followContainerLines } from "./services/followContainerLines.ts";
export type { IStartOtelCollectorArgs } from "./interfaces/IStartOtelCollectorArgs.ts";
export type { IOtelRecords } from "./interfaces/IOtelRecords.ts";
export type { IOtelCollector } from "./interfaces/IOtelCollector.ts";
export type { IExportedSpan } from "./interfaces/IExportedSpan.ts";
export type { IExportedMetricPoint } from "./interfaces/IExportedMetricPoint.ts";
export type { IOtlpAttribute } from "./interfaces/IOtlpAttribute.ts";
export { buildServiceImage } from "./services/buildServiceImage.ts";
export { removeServiceImage } from "./services/removeServiceImage.ts";
export { runServiceCommand } from "./services/runServiceCommand.ts";
export { startServiceContainer } from "./services/startServiceContainer.ts";
export { networkAliasOf } from "./services/networkAliasOf.ts";
export { findScenarioTagProblems } from "./services/findScenarioTagProblems.ts";
export type { IFindScenarioTagProblemsArgs } from "./interfaces/IFindScenarioTagProblemsArgs.ts";
export type { IBuildServiceImageArgs } from "./interfaces/IBuildServiceImageArgs.ts";
export type { IRunServiceCommandArgs } from "./interfaces/IRunServiceCommandArgs.ts";
export type { IServiceCommandResult } from "./interfaces/IServiceCommandResult.ts";
export type { IServiceContainer } from "./interfaces/IServiceContainer.ts";
export type { IStartServiceContainerArgs } from "./interfaces/IStartServiceContainerArgs.ts";
export type { IContainerImage } from "./interfaces/IContainerImage.ts";
export type { IStartMailpitArgs } from "./interfaces/IStartMailpitArgs.ts";
export type { ICoverageGate } from "./interfaces/ICoverageGate.ts";
export type { IMailpitEndpoint } from "./interfaces/IMailpitEndpoint.ts";
export type { IPostgresEndpoint } from "./interfaces/IPostgresEndpoint.ts";
export type { IStartPostgresArgs } from "./interfaces/IStartPostgresArgs.ts";
export type { IPostgresRole } from "./interfaces/IPostgresRole.ts";
export type { ISpiceDbEndpoint } from "./interfaces/ISpiceDbEndpoint.ts";
export type { IStartedContainer } from "./interfaces/IStartedContainer.ts";
export type { IValkeyEndpoint } from "./interfaces/IValkeyEndpoint.ts";
export type { IVaultEndpoint } from "./interfaces/IVaultEndpoint.ts";

export { startFakeSecretSource } from "./services/startFakeSecretSource.ts";
export type { IRemoveSecretArgs } from "./interfaces/IRemoveSecretArgs.ts";
export type { ISetSecretArgs } from "./interfaces/ISetSecretArgs.ts";
export type { IFakeSecretSource } from "./interfaces/IFakeSecretSource.ts";
export type { IStartFakeSecretSourceArgs } from "./interfaces/IStartFakeSecretSourceArgs.ts";
export type { IFakeSecretResolution } from "./interfaces/IFakeSecretResolution.ts";

export { startFakePlatform } from "./services/startFakePlatform.ts";
export type { IIssueAccessTokenArgs } from "./interfaces/IIssueAccessTokenArgs.ts";
export type { IFakeDemoMode } from "./interfaces/IFakeDemoMode.ts";
export type { ISetDemoModeArgs } from "./interfaces/ISetDemoModeArgs.ts";
export type { IFakeDeletionEventType } from "./interfaces/IFakeDeletionEventType.ts";
export type { IDeletionEventOfArgs } from "./interfaces/IDeletionEventOfArgs.ts";
export type { IFakeOrganization } from "./interfaces/IFakeOrganization.ts";
export type { IFakePermissionGrant } from "./interfaces/IFakePermissionGrant.ts";
export type { IFakePlatform } from "./interfaces/IFakePlatform.ts";
export type { IStartFakePlatformArgs } from "./interfaces/IStartFakePlatformArgs.ts";
export type { IFakePrincipal } from "./interfaces/IFakePrincipal.ts";
export type { IFakeServiceAccount } from "./interfaces/IFakeServiceAccount.ts";
export type { IFakeCredential } from "./interfaces/IFakeCredential.ts";
export type { IAddPrincipalArgs } from "./interfaces/IAddPrincipalArgs.ts";
export type { IFakePrincipalType } from "./interfaces/IFakePrincipalType.ts";
export type { IMintProductJwtArgs } from "./interfaces/IMintProductJwtArgs.ts";
export type { IReceivedPlatformEvent } from "./interfaces/IReceivedPlatformEvent.ts";

export { createServiceDatabase } from "./services/createServiceDatabase.ts";
export { postgresUrl } from "./services/postgresUrl.ts";
export { queryAsTenant } from "./services/queryAsTenant.ts";
export { useDatabase } from "./services/useDatabase.ts";
export type { IPostgresUrlArgs } from "./interfaces/IPostgresUrlArgs.ts";
export type { IServiceDatabase } from "./interfaces/IServiceDatabase.ts";
export type { ICreateServiceDatabaseArgs } from "./interfaces/ICreateServiceDatabaseArgs.ts";
export type { IQueryAsTenantArgs } from "./interfaces/IQueryAsTenantArgs.ts";

export { findFreePort } from "./services/findFreePort.ts";
export { startServiceProcess } from "./services/startServiceProcess.ts";
export { stopProcess } from "./services/stopProcess.ts";
export type { IServiceProcess } from "./interfaces/IServiceProcess.ts";
export type { IStartServiceProcessArgs } from "./interfaces/IStartServiceProcessArgs.ts";

export { formatExchange } from "./services/formatExchange.ts";
export { interpolate } from "./services/interpolate.ts";
export { sendHttpRequest } from "./services/sendHttpRequest.ts";
export { toReceivedResponse } from "./services/toReceivedResponse.ts";
export { listedIdsOf } from "./services/listedIdsOf.ts";
export { readJsonPointer } from "./services/readJsonPointer.ts";
export { requireLastExchange } from "./services/requireLastExchange.ts";
export { waitUntil } from "./services/waitUntil.ts";
export type { IExchangeWorld } from "./interfaces/IExchangeWorld.ts";
export type { IHttpExchange } from "./interfaces/IHttpExchange.ts";
export type { ISendHttpRequestArgs } from "./interfaces/ISendHttpRequestArgs.ts";
export type { IToReceivedResponseArgs } from "./interfaces/IToReceivedResponseArgs.ts";
export type { IReceivedResponse } from "./interfaces/IReceivedResponse.ts";
export type { ISentRequest } from "./interfaces/ISentRequest.ts";
export type { IWaitUntilArgs } from "./interfaces/IWaitUntilArgs.ts";

export { deleteMail } from "./services/deleteMail.ts";
export { readMail } from "./services/readMail.ts";
export { searchMails } from "./services/searchMails.ts";
export { waitForMail } from "./services/waitForMail.ts";
export type { IMailMessage } from "./interfaces/IMailMessage.ts";
export type { IWaitForMailArgs } from "./interfaces/IWaitForMailArgs.ts";
export type { IMailpitSummary } from "./interfaces/IMailpitSummary.ts";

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
export { defineFakePlatformSteps } from "./services/defineFakePlatformSteps.ts";
export { defineResponseSteps } from "./services/defineResponseSteps.ts";
export type { IFakePlatformSteps } from "./interfaces/IFakePlatformSteps.ts";
export type { IFakePlatformWorld } from "./interfaces/IFakePlatformWorld.ts";
