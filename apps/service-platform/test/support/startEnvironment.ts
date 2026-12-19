import { createMtlsFetch, loadTlsIdentity, tlsFilesSchema } from "@fundusstack/mtls";
import { findFreePort, followOtelCollector, saveOpenApiDocument } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startHostServer } from "../stubs/startHostServer.ts";
import { startStubProduct } from "./containers/startStubProduct.ts";
import { connectWebhookReceiver } from "./containers/connectWebhookReceiver.ts";
import { networkOf } from "./containers/networkOf.ts";
import { sharedInfrastructure } from "./containers/sharedInfrastructure.ts";
import { workerNumber } from "./workerNumber.ts";
import { startContainers } from "./containers/startContainers.ts";
import { buildSampleRemote } from "./modules/buildSampleRemote.ts";
import { coverageDirectory } from "./coverageDirectory.ts";
import { subnetOf } from "./containers/subnetOf.ts";
import { hostOf } from "./service/hostOf.ts";
import { privateAddressOfHost } from "./wayOut/privateAddressOfHost.ts";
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

/** The address range of Docker's bridge networks, whose gateways forward the published ports. */
const DOCKER_BRIDGES = "172.16.0.0/12";

/**
 * Starts everything one worker of a test run needs: on the network and
 * next to the data stores the run shares (`sharedInfrastructure`), the
 * worker's database and SpiceDB, the build of the sample remote, the
 * worker's internal authority, the stub product, the image of
 * `app-platform`, the stubs on the private address of this machine, then
 * the run's image of the service as a container with a generated test
 * `fundus.config.yaml`, waits until it has migrated the database and
 * written the SpiceDB schema, then the image of `service-gateway` in front
 * of it on the public port (`service`), and saves the platform's published
 * OpenAPI document for the API coverage gate. It reads the run's webhook
 * receiver and its own receiver of the OpenTelemetry Collector. The
 * platform, the gateway and the stub product connect over mutual TLS, as in
 * an installation: the platform knows the gateway only by its certificate
 * (`tls_client_auth`).
 */
export async function startEnvironment(): Promise<TestEnvironment> {
  const runDirectory = mkdtempSync(join(tmpdir(), "fundus-service-platform-test-"));
  const shared = sharedInfrastructure();
  const network = await networkOf(shared);
  const trustedNetworks = [await subnetOf(network), DOCKER_BRIDGES];
  const servicePort = await findFreePort();
  const platformPort = await findFreePort();
  const prometheusPort = await findFreePort();
  const gatewayPrometheusPort = await findFreePort();
  const wayOutPort = await findFreePort();
  const [containers, moduleDirectory, webhookReceiver, otlpCollector, certificates] = await Promise.all([
    startContainers(shared, network),
    buildSampleRemote(runDirectory),
    connectWebhookReceiver(shared.webhookReceiver),
    followOtelCollector({ containerId: shared.otelCollector.containerId, receiver: workerNumber() }),
    writeInternalCertificates(internalDirectoryOf(runDirectory)),
  ]);
  const otlpEndpoint = shared.otelCollector.networkUrls[workerNumber()] ?? "";
  const hostServer = await startHostServer({
    directory: hostDirectory(),
    tls: { ...certificates.appPlatform, authorityFile: certificates.authorityFile },
  });
  const plainHostServer = await startHostServer({ directory: hostDirectory() });
  const stubProduct = await startStubProduct({
    network,
    servicePort,
    moduleDirectory,
    mcpServerUrl: shared.mcpServer.url,
    tls: certificates.product,
  });
  const tls = internalTlsOf(runDirectory);
  const wayOutUrl = `https://${hostOf("gateway")}:${wayOutPort}`;
  const configFile = writeTestConfig({
    ...containers,
    trustedNetworks,
    wayOutUrl,
    stubProduct,
    servicePort,
    telemetry: { prometheusPort, otlpEndpoint },
    directory: runDirectory,
    setting: { path: ["platform", "http", "tls"], value: tls.platform },
  });
  const platform = await startService({
    port: platformPort,
    configFile,
    extraPorts: [prometheusPort],
    runDirectory,
    network,
    name: "platform",
    isTls: true,
  });
  await waitForReadiness(platform.port, undefined, certificates.authorityFile);
  const service = await startGateway({
    port: servicePort,
    platformUrl: `https://${platform.host}:${platformPort}`,
    appPlatformUrl: hostServer.url,
    tls: tls.gateway,
    valkeyUrl: containers.valkey.networkUrl ?? containers.valkey.url,
    trustedNetworks,
    // All addresses: its certificate is for `localhost`, whichever address that is.
    wayOut: testWayOut({ port: wayOutPort }),
    telemetry: { prometheusPort: gatewayPrometheusPort, otlpEndpoint },
    runDirectory,
    network,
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
    wayOutUrl,
    localWayOutUrl: `https://localhost:${wayOutPort}`,
    stubProduct,
    hostServer,
    plainHostServer,
    webhookReceiver,
    otlpCollector,
    otlpEndpoint,
    metricsUrl: `http://127.0.0.1:${prometheusPort}/metrics`,
    gatewayMetricsUrl: `http://127.0.0.1:${gatewayPrometheusPort}/metrics`,
    configFile,
    runDirectory,
    network,
    trustedNetworks,
    hostAddress: privateAddressOfHost(),
    identity: operators,
  };
}
