/**
 * @file Public API of `@fundusstack/testing`: the black-box test setup of a
 * code-first Fundus service (ADR G-0013 §3): containers and the service
 * process, the service's PostgreSQL database and roles and queries as a
 * tenant, HTTP exchanges with an explicit `Host`, Mailpit, the generic
 * Cucumber steps on responses, the API coverage gate, and the fake
 * platform a product's features run against, with its steps, a fake secret
 * provider, and the
 * contract test suite every service runs (ADR G-0011 §12).
 */
export { checkApiCoverage } from "./apiCoverage/checkApiCoverage.ts";
export { createApiCallRecorder } from "./apiCoverage/createApiCallRecorder.ts";
export { resetCoverage } from "./apiCoverage/resetCoverage.ts";
export { saveOpenApiDocument } from "./apiCoverage/saveOpenApiDocument.ts";
export type { ApiCall } from "./apiCoverage/interfaces/ApiCall.ts";
export type { ApiCallInput } from "./apiCoverage/interfaces/ApiCallInput.ts";
export type { ApiCallRecorder } from "./apiCoverage/interfaces/ApiCallRecorder.ts";
export type { ApiCoverage } from "./apiCoverage/interfaces/ApiCoverage.ts";
export type { ApiCoverageInput } from "./apiCoverage/interfaces/ApiCoverageInput.ts";
export type { ApiOperation } from "./apiCoverage/interfaces/ApiOperation.ts";
export type { OpenApiDocumentInput } from "./apiCoverage/interfaces/OpenApiDocumentInput.ts";
export type { OperationCoverage } from "./apiCoverage/interfaces/OperationCoverage.ts";

export { containerImages } from "./containers/containerImages.ts";
export { startMailpit } from "./containers/startMailpit.ts";
export { startPostgres } from "./containers/startPostgres.ts";
export { startSpiceDb } from "./containers/startSpiceDb.ts";
export { startValkey } from "./containers/startValkey.ts";
export { startVault } from "./containers/startVault.ts";
export type { ContainerImageInput } from "./interfaces/ContainerImageInput.ts";
export type { CoverageGate } from "./interfaces/CoverageGate.ts";
export type { MailpitEndpoint } from "./interfaces/MailpitEndpoint.ts";
export type { PostgresEndpoint } from "./interfaces/PostgresEndpoint.ts";
export type { PostgresInput } from "./interfaces/PostgresInput.ts";
export type { PostgresRole } from "./interfaces/PostgresRole.ts";
export type { SpiceDbEndpoint } from "./interfaces/SpiceDbEndpoint.ts";
export type { StartedContainer } from "./interfaces/StartedContainer.ts";
export type { ValkeyEndpoint } from "./interfaces/ValkeyEndpoint.ts";
export type { VaultEndpoint } from "./interfaces/VaultEndpoint.ts";

export { startFakeSecretProvider } from "./fakeSecretProvider/startFakeSecretProvider.ts";
export type { FakeSecretInput } from "./fakeSecretProvider/interfaces/FakeSecretInput.ts";
export type { FakeSecretProvider } from "./fakeSecretProvider/interfaces/FakeSecretProvider.ts";
export type { FakeSecretProviderInput } from "./fakeSecretProvider/interfaces/FakeSecretProviderInput.ts";
export type { FakeSecretResolution } from "./fakeSecretProvider/interfaces/FakeSecretResolution.ts";

export { startFakePlatform } from "./fakePlatform/startFakePlatform.ts";
export type { AccessTokenInput } from "./fakePlatform/interfaces/AccessTokenInput.ts";
export type { FakeDeletionEventType } from "./fakePlatform/interfaces/FakeDeletionEventType.ts";
export type { FakeDeletionInput } from "./fakePlatform/interfaces/FakeDeletionInput.ts";
export type { FakeOrganization } from "./fakePlatform/interfaces/FakeOrganization.ts";
export type { FakePermissionGrant } from "./fakePlatform/interfaces/FakePermissionGrant.ts";
export type { FakePlatform } from "./fakePlatform/interfaces/FakePlatform.ts";
export type { FakePlatformInput } from "./fakePlatform/interfaces/FakePlatformInput.ts";
export type { FakePrincipal } from "./fakePlatform/interfaces/FakePrincipal.ts";
export type { FakePrincipalInput } from "./fakePlatform/interfaces/FakePrincipalInput.ts";
export type { FakePrincipalType } from "./fakePlatform/interfaces/FakePrincipalType.ts";
export type { ProductJwtInput } from "./fakePlatform/interfaces/ProductJwtInput.ts";
export type { ReceivedPlatformEvent } from "./fakePlatform/interfaces/ReceivedPlatformEvent.ts";

export { createServiceDatabase } from "./postgres/createServiceDatabase.ts";
export { postgresUrl } from "./postgres/postgresUrl.ts";
export { queryAsTenant } from "./postgres/queryAsTenant.ts";
export { useDatabase } from "./postgres/useDatabase.ts";
export type { PostgresUrlInput } from "./postgres/interfaces/PostgresUrlInput.ts";
export type { ServiceDatabase } from "./postgres/interfaces/ServiceDatabase.ts";
export type { ServiceDatabaseInput } from "./postgres/interfaces/ServiceDatabaseInput.ts";
export type { TenantQueryInput } from "./postgres/interfaces/TenantQueryInput.ts";

export { findFreePort } from "./service/findFreePort.ts";
export { startServiceProcess } from "./service/startServiceProcess.ts";
export { stopProcess } from "./service/stopProcess.ts";
export type { ServiceProcess } from "./interfaces/ServiceProcess.ts";
export type { ServiceProcessInput } from "./interfaces/ServiceProcessInput.ts";

export { formatExchange } from "./formatExchange.ts";
export { interpolate } from "./http/interpolate.ts";
export { sendHttpRequest } from "./http/sendHttpRequest.ts";
export { toReceivedResponse } from "./http/toReceivedResponse.ts";
export { listedIdsOf } from "./listedIdsOf.ts";
export { readJsonPointer } from "./readJsonPointer.ts";
export { requireLastExchange } from "./requireLastExchange.ts";
export { waitUntil } from "./waitUntil.ts";
export type { ExchangeWorld } from "./interfaces/ExchangeWorld.ts";
export type { HttpExchange } from "./interfaces/HttpExchange.ts";
export type { HttpRequestInput } from "./interfaces/HttpRequestInput.ts";
export type { IncomingResponseInput } from "./interfaces/IncomingResponseInput.ts";
export type { ReceivedResponse } from "./interfaces/ReceivedResponse.ts";
export type { SentRequest } from "./interfaces/SentRequest.ts";
export type { WaitOptions } from "./interfaces/WaitOptions.ts";

export { deleteMail } from "./mailpit/deleteMail.ts";
export { readMail } from "./mailpit/readMail.ts";
export { searchMails } from "./mailpit/searchMails.ts";
export { waitForMail } from "./mailpit/waitForMail.ts";
export type { MailMessage } from "./interfaces/MailMessage.ts";
export type { MailSearchInput } from "./mailpit/interfaces/MailSearchInput.ts";
export type { MailpitSummary } from "./mailpit/interfaces/MailpitSummary.ts";

export { checkContractCoverage } from "./contract/checkContractCoverage.ts";
export type { ContractCoverage } from "./contract/interfaces/ContractCoverage.ts";
export type { ContractCoverageInput } from "./contract/interfaces/ContractCoverageInput.ts";
export type { ContractDatabase } from "./contract/interfaces/ContractDatabase.ts";
export type { ContractModules } from "./contract/interfaces/ContractModules.ts";
export type { ContractOutbox } from "./contract/interfaces/ContractOutbox.ts";
export type { ContractService } from "./contract/interfaces/ContractService.ts";
export type { ContractDeletion } from "./contract/interfaces/ContractDeletion.ts";
export type { ContractStepsInput } from "./contract/interfaces/ContractStepsInput.ts";
export type { ContractWebhookEndpoint } from "./contract/interfaces/ContractWebhookEndpoint.ts";

export { defineContractSteps } from "./steps/defineContractSteps.ts";
export { defineFakePlatformSteps } from "./steps/defineFakePlatformSteps.ts";
export { defineResponseSteps } from "./steps/defineResponseSteps.ts";
export type { FakePlatformStepsInput } from "./interfaces/FakePlatformStepsInput.ts";
export type { FakePlatformWorld } from "./interfaces/FakePlatformWorld.ts";
