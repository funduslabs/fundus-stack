import { createMtlsFetch, loadTlsIdentity, tlsFilesSchema } from "@fundusstack/mtls";
import { findFreePort, saveOpenApiDocument } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startOtlpCollector } from "../stubs/startOtlpCollector.ts";
import { startHostServer } from "../stubs/startHostServer.ts";
import { startStubProduct } from "../stubs/startStubProduct.ts";
import { startWebhookReceiver } from "../stubs/startWebhookReceiver.ts";
import { startContainers } from "./containers/startContainers.ts";
import { buildSampleRemote } from "./modules/buildSampleRemote.ts";
import { coverageDirectory } from "./coverageDirectory.ts";
import { createTestClient } from "./createTestClient.ts";
import { harnessOperatorEmail } from "./identity/harnessOperatorEmail.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";
import { internalDirectoryOf } from "./service/internalDirectoryOf.ts";
import { internalTlsOf } from "./service/internalTlsOf.ts";
import { hostDirectory } from "./service/hostDirectory.ts";
import { startGateway } from "./service/startGateway.ts";
import { startService } from "./service/startService.ts";
import { waitForReadiness } from "./service/waitForReadiness.ts";
import { writeInternalCertificates } from "./service/writeInternalCertificates.ts";
import { writeTestConfig } from "./service/writeTestConfig.ts";
import { testWayOut } from "./wayOut/testWayOut.ts";
import { testBaseHost } from "./testBaseHost.ts";

/**
 * Starts everything a test run needs: the PostgreSQL, SpiceDB, Valkey and
 * Mailpit containers (empty), the build of the sample remote, the run's
 * internal authority, the stub product, the image of `app-platform`, the webhook receiver and the stub OTLP collector, then the service as a real process with a generated test
 * `fundus.config.yaml`, waits until it has migrated the database and
 * written the SpiceDB schema, then `service-gateway` in front of it on the
 * public port (`service`), and saves the platform's published OpenAPI
 * document for the API coverage gate. The platform, the gateway and the stub product
 * connect over mutual TLS, as in an installation: the platform knows the
 * gateway only by its certificate (`tls_client_auth`).
 */
export async function startEnvironment(): Promise<TestEnvironment> {
  const runDirectory = mkdtempSync(join(tmpdir(), "fundus-service-platform-test-"));
  const v8CoverageDirectory = join(coverageDirectory, "v8");
  mkdirSync(v8CoverageDirectory, { recursive: true });
  const servicePort = await findFreePort();
  const platformPort = await findFreePort();
  const prometheusPort = await findFreePort();
  const gatewayPrometheusPort = await findFreePort();
  const wayOutPort = await findFreePort();
  const [containers, moduleDirectory, webhookReceiver, otlpCollector, certificates] = await Promise.all([
    startContainers(),
    buildSampleRemote(runDirectory),
    startWebhookReceiver(),
    startOtlpCollector(),
    writeInternalCertificates(internalDirectoryOf(runDirectory)),
  ]);
  const hostServer = await startHostServer({
    directory: hostDirectory(),
    tls: { ...certificates.appPlatform, authorityFile: certificates.authorityFile },
  });
  const plainHostServer = await startHostServer({ directory: hostDirectory() });
  const stubProduct = await startStubProduct({ servicePort, moduleDirectory, tls: certificates.product });
  const tls = internalTlsOf(runDirectory);
  const configFile = writeTestConfig({
    ...containers,
    wayOutUrl: `https://localhost:${wayOutPort}`,
    stubProduct,
    servicePort,
    telemetry: { prometheusPort, otlpEndpoint: otlpCollector.url },
    directory: runDirectory,
    setting: { path: ["platform", "http", "tls"], value: tls.platform },
  });
  const platform = await startService({
    port: platformPort,
    configFile,
    runDirectory,
    v8CoverageDirectory,
    isTls: true,
  });
  await waitForReadiness(platform.port, undefined, certificates.authorityFile);
  const service = await startGateway({
    port: servicePort,
    platformPort,
    platformUrl: `https://localhost:${platformPort}`,
    appPlatformUrl: hostServer.url,
    tls: tls.gateway,
    valkeyUrl: containers.valkey.url,
    // All addresses: its certificate is for `localhost`, whichever address that is.
    wayOut: testWayOut({ port: wayOutPort }),
    telemetry: { prometheusPort: gatewayPrometheusPort, otlpEndpoint: otlpCollector.url },
    runDirectory,
    v8CoverageDirectory,
  });
  await waitForReadiness(service.port);
  // The gateway serves only the addresses of the installation: the operator address reaches the published document.
  await saveOpenApiDocument({
    port: service.port,
    coverageDirectory,
    path: "/.well-known/fundus-openapi/v1",
    host: `${testBaseHost}:${service.port}`,
  });
  const operators = {
    harnessOperator: { email: harnessOperatorEmail, client: createTestClient(), sessionExpiresAt: 0 },
    claimedOperators: 0,
  };
  const identity = loadTlsIdentity({
    files: tlsFilesSchema.parse(tls.platform),
    onReloadFailure: () => undefined,
  });
  ok(identity.isOk, "The certificate of the platform cannot be read.");
  const internalFetch = createMtlsFetch(identity.value);
  ok(internalFetch, "No fetch over mutual TLS for the platform.");
  return {
    ...containers,
    service,
    platform,
    certificates,
    internalFetch: internalFetch.fetch,
    wayOutUrl: `https://localhost:${wayOutPort}`,
    stubProduct,
    hostServer,
    plainHostServer,
    webhookReceiver,
    otlpCollector,
    metricsUrl: `http://127.0.0.1:${prometheusPort}/metrics`,
    gatewayMetricsUrl: `http://127.0.0.1:${gatewayPrometheusPort}/metrics`,
    configFile,
    runDirectory,
    v8CoverageDirectory,
    identity: operators,
  };
}
