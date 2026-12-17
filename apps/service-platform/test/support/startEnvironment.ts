import { findFreePort, saveOpenApiDocument } from "@fundusstack/testing";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startOtlpCollector } from "../stubs/startOtlpCollector.ts";
import { startStubProduct } from "../stubs/startStubProduct.ts";
import { startWebhookReceiver } from "../stubs/startWebhookReceiver.ts";
import { startContainers } from "./containers/startContainers.ts";
import { buildSampleRemote } from "./modules/buildSampleRemote.ts";
import { coverageDirectory } from "./coverageDirectory.ts";
import { createTestClient } from "./createTestClient.ts";
import { harnessOperatorEmail } from "./identity/harnessOperatorEmail.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";
import { startGateway } from "./service/startGateway.ts";
import { startService } from "./service/startService.ts";
import { waitForReadiness } from "./service/waitForReadiness.ts";
import { writeTestConfig } from "./service/writeTestConfig.ts";
import { testWayOut } from "./wayOut/testWayOut.ts";

/**
 * Starts everything a test run needs: the PostgreSQL, SpiceDB, Valkey and
 * Mailpit containers (empty), the build of the sample remote, the stub
 * product, the webhook receiver and the stub OTLP collector, then the service as a real process with a generated test
 * `fundus.config.yaml`, waits until it has migrated the database and
 * written the SpiceDB schema, then `service-gateway` in front of it on the
 * public port (`service`), and saves the `/_openapi.json` of the platform
 * for the API coverage gate.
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
  const [containers, moduleDirectory, webhookReceiver, otlpCollector] = await Promise.all([
    startContainers(),
    buildSampleRemote(runDirectory),
    startWebhookReceiver(),
    startOtlpCollector(),
  ]);
  const stubProduct = await startStubProduct({ servicePort, moduleDirectory });
  const configFile = writeTestConfig({
    ...containers,
    stubProduct,
    servicePort,
    telemetry: { prometheusPort, otlpEndpoint: otlpCollector.url },
    directory: runDirectory,
  });
  const platform = await startService({ port: platformPort, configFile, runDirectory, v8CoverageDirectory });
  await waitForReadiness(platform.port);
  const service = await startGateway({
    port: servicePort,
    platformPort,
    valkeyUrl: containers.valkey.url,
    wayOut: testWayOut({ port: wayOutPort, host: "127.0.0.1" }),
    telemetry: { prometheusPort: gatewayPrometheusPort, otlpEndpoint: otlpCollector.url },
    runDirectory,
    v8CoverageDirectory,
  });
  await waitForReadiness(service.port);
  await saveOpenApiDocument({ port: service.port, coverageDirectory });
  const identity = {
    harnessOperator: { email: harnessOperatorEmail, client: createTestClient(), sessionExpiresAt: 0 },
    claimedOperators: 0,
  };
  return {
    ...containers,
    service,
    platform,
    wayOutUrl: `http://127.0.0.1:${wayOutPort}`,
    stubProduct,
    webhookReceiver,
    otlpCollector,
    metricsUrl: `http://127.0.0.1:${prometheusPort}/metrics`,
    gatewayMetricsUrl: `http://127.0.0.1:${gatewayPrometheusPort}/metrics`,
    configFile,
    runDirectory,
    v8CoverageDirectory,
    identity,
  };
}
