/**
 * @file Public API of `@fundusstack/testing`: the black-box test setup of a
 * code-first Fundus service (ADR G-0013 §3): containers, the service's image
 * and the service process, the service's PostgreSQL database and roles and queries as a
 * tenant, HTTP exchanges with an explicit `Host`, Mailpit, the generic
 * Cucumber steps on responses, the API coverage gate, and the fake
 * platform a product's features run against, with its steps, a fake secret
 * provider, and the
 * contract test suite every service runs (ADR G-0011 §12).
 */
export { checkApiCoverage } from "./services/checkApiCoverage.ts";
export { createApiCallRecorder } from "./services/createApiCallRecorder.ts";
export { resetCoverage } from "./services/resetCoverage.ts";
export { saveOpenApiDocument } from "./services/saveOpenApiDocument.ts";
export type { ApiCall } from "./interfaces/ApiCall.ts";
export type { ApiCallInput } from "./interfaces/ApiCallInput.ts";
export type { ApiCallRecorder } from "./interfaces/ApiCallRecorder.ts";
export type { ApiCoverage } from "./interfaces/ApiCoverage.ts";
export type { ApiCoverageInput } from "./interfaces/ApiCoverageInput.ts";
export type { ApiOperation } from "./interfaces/ApiOperation.ts";
export type { OpenApiDocumentInput } from "./interfaces/OpenApiDocumentInput.ts";
export type { OperationCoverage } from "./interfaces/OperationCoverage.ts";

export { containerImages } from "./constants/containerImages.ts";
export { startMailpit } from "./services/startMailpit.ts";
export { startPostgres } from "./services/startPostgres.ts";
export { startSpiceDb } from "./services/startSpiceDb.ts";
export { startValkey } from "./services/startValkey.ts";
export { startVault } from "./services/startVault.ts";
export { startOtelCollector } from "./services/startOtelCollector.ts";
export { followOtelCollector } from "./services/followOtelCollector.ts";
export { followContainerLines } from "./services/followContainerLines.ts";
export type { IOtelCollectorArgs } from "./interfaces/IOtelCollectorArgs.ts";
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
export type { IScenarioTagsArgs } from "./interfaces/IScenarioTagsArgs.ts";
export type { IBuildServiceImageArgs } from "./interfaces/IBuildServiceImageArgs.ts";
export type { IRunServiceCommandArgs } from "./interfaces/IRunServiceCommandArgs.ts";
export type { IServiceCommandResult } from "./interfaces/IServiceCommandResult.ts";
export type { IServiceContainer } from "./interfaces/IServiceContainer.ts";
export type { IStartServiceContainerArgs } from "./interfaces/IStartServiceContainerArgs.ts";
export type { ContainerImageInput } from "./interfaces/ContainerImageInput.ts";
export type { IMailpitArgs } from "./interfaces/IMailpitArgs.ts";
export type { CoverageGate } from "./interfaces/CoverageGate.ts";
export type { MailpitEndpoint } from "./interfaces/MailpitEndpoint.ts";
export type { PostgresEndpoint } from "./interfaces/PostgresEndpoint.ts";
export type { PostgresInput } from "./interfaces/PostgresInput.ts";
export type { PostgresRole } from "./interfaces/PostgresRole.ts";
export type { SpiceDbEndpoint } from "./interfaces/SpiceDbEndpoint.ts";
export type { StartedContainer } from "./interfaces/StartedContainer.ts";
export type { ValkeyEndpoint } from "./interfaces/ValkeyEndpoint.ts";
export type { VaultEndpoint } from "./interfaces/VaultEndpoint.ts";

export { startFakeSecretProvider } from "./services/startFakeSecretProvider.ts";
export type { FakeSecretInput } from "./interfaces/FakeSecretInput.ts";
export type { FakeSecretProvider } from "./interfaces/FakeSecretProvider.ts";
export type { FakeSecretProviderInput } from "./interfaces/FakeSecretProviderInput.ts";
export type { FakeSecretResolution } from "./interfaces/FakeSecretResolution.ts";

export { startFakePlatform } from "./services/startFakePlatform.ts";
export type { AccessTokenInput } from "./interfaces/AccessTokenInput.ts";
export type { FakeDeletionEventType } from "./interfaces/FakeDeletionEventType.ts";
export type { FakeDeletionInput } from "./interfaces/FakeDeletionInput.ts";
export type { FakeOrganization } from "./interfaces/FakeOrganization.ts";
export type { FakePermissionGrant } from "./interfaces/FakePermissionGrant.ts";
export type { FakePlatform } from "./interfaces/FakePlatform.ts";
export type { FakePlatformInput } from "./interfaces/FakePlatformInput.ts";
export type { FakePrincipal } from "./interfaces/FakePrincipal.ts";
export type { FakePrincipalInput } from "./interfaces/FakePrincipalInput.ts";
export type { FakePrincipalType } from "./interfaces/FakePrincipalType.ts";
export type { ProductJwtInput } from "./interfaces/ProductJwtInput.ts";
export type { ReceivedPlatformEvent } from "./interfaces/ReceivedPlatformEvent.ts";

export { createServiceDatabase } from "./services/createServiceDatabase.ts";
export { postgresUrl } from "./services/postgresUrl.ts";
export { queryAsTenant } from "./services/queryAsTenant.ts";
export { useDatabase } from "./services/useDatabase.ts";
export type { PostgresUrlInput } from "./interfaces/PostgresUrlInput.ts";
export type { ServiceDatabase } from "./interfaces/ServiceDatabase.ts";
export type { ServiceDatabaseInput } from "./interfaces/ServiceDatabaseInput.ts";
export type { TenantQueryInput } from "./interfaces/TenantQueryInput.ts";

export { findFreePort } from "./services/findFreePort.ts";
export { startServiceProcess } from "./services/startServiceProcess.ts";
export { stopProcess } from "./services/stopProcess.ts";
export type { ServiceProcess } from "./interfaces/ServiceProcess.ts";
export type { ServiceProcessInput } from "./interfaces/ServiceProcessInput.ts";

export { formatExchange } from "./services/formatExchange.ts";
export { interpolate } from "./services/interpolate.ts";
export { sendHttpRequest } from "./services/sendHttpRequest.ts";
export { toReceivedResponse } from "./services/toReceivedResponse.ts";
export { listedIdsOf } from "./services/listedIdsOf.ts";
export { readJsonPointer } from "./services/readJsonPointer.ts";
export { requireLastExchange } from "./services/requireLastExchange.ts";
export { waitUntil } from "./services/waitUntil.ts";
export type { ExchangeWorld } from "./interfaces/ExchangeWorld.ts";
export type { HttpExchange } from "./interfaces/HttpExchange.ts";
export type { HttpRequestInput } from "./interfaces/HttpRequestInput.ts";
export type { IncomingResponseInput } from "./interfaces/IncomingResponseInput.ts";
export type { ReceivedResponse } from "./interfaces/ReceivedResponse.ts";
export type { SentRequest } from "./interfaces/SentRequest.ts";
export type { WaitOptions } from "./interfaces/WaitOptions.ts";

export { deleteMail } from "./services/deleteMail.ts";
export { readMail } from "./services/readMail.ts";
export { searchMails } from "./services/searchMails.ts";
export { waitForMail } from "./services/waitForMail.ts";
export type { MailMessage } from "./interfaces/MailMessage.ts";
export type { MailSearchInput } from "./interfaces/MailSearchInput.ts";
export type { MailpitSummary } from "./interfaces/MailpitSummary.ts";

export { checkContractCoverage } from "./services/checkContractCoverage.ts";
export type { ContractCoverage } from "./interfaces/ContractCoverage.ts";
export type { ContractCoverageInput } from "./interfaces/ContractCoverageInput.ts";
export type { ContractDatabase } from "./interfaces/ContractDatabase.ts";
export type { ContractModules } from "./interfaces/ContractModules.ts";
export type { ContractOutbox } from "./interfaces/ContractOutbox.ts";
export type { ContractService } from "./interfaces/ContractService.ts";
export type { ContractDeletion } from "./interfaces/ContractDeletion.ts";
export type { ContractStepsInput } from "./interfaces/ContractStepsInput.ts";
export type { ContractWebhookEndpoint } from "./interfaces/ContractWebhookEndpoint.ts";

export { defineContractSteps } from "./services/defineContractSteps.ts";
export { defineFakePlatformSteps } from "./services/defineFakePlatformSteps.ts";
export { defineResponseSteps } from "./services/defineResponseSteps.ts";
export type { FakePlatformStepsInput } from "./interfaces/FakePlatformStepsInput.ts";
export type { FakePlatformWorld } from "./interfaces/FakePlatformWorld.ts";
