/**
 * @file Public API of `@funduslabs/testing`: the black-box test setup of a
 * code-first Fundus service (ADR G-0013 §3): containers and the service
 * process, the service's PostgreSQL database and roles and queries as a
 * tenant, HTTP exchanges with an explicit `Host`, Mailpit, the generic
 * Cucumber steps on responses, and the API coverage gate.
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
export type { MailpitEndpoint } from "./interfaces/MailpitEndpoint.ts";
export type { PostgresEndpoint } from "./interfaces/PostgresEndpoint.ts";
export type { PostgresInput } from "./interfaces/PostgresInput.ts";
export type { PostgresRole } from "./interfaces/PostgresRole.ts";
export type { SpiceDbEndpoint } from "./interfaces/SpiceDbEndpoint.ts";
export type { StartedContainer } from "./interfaces/StartedContainer.ts";
export type { ValkeyEndpoint } from "./interfaces/ValkeyEndpoint.ts";
export type { VaultEndpoint } from "./interfaces/VaultEndpoint.ts";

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

export { defineResponseSteps } from "./steps/defineResponseSteps.ts";
