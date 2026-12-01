import { findFreePort, saveOpenApiDocument } from "@fundusstack/testing";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startStubProduct } from "../stubs/startStubProduct.ts";
import { startWebhookReceiver } from "../stubs/startWebhookReceiver.ts";
import { startContainers } from "./containers/startContainers.ts";
import { coverageDirectory } from "./coverageDirectory.ts";
import { createTestClient } from "./createTestClient.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";
import { startService } from "./service/startService.ts";
import { waitForReadiness } from "./service/waitForReadiness.ts";
import { writeTestConfig } from "./service/writeTestConfig.ts";

/**
 * Starts everything a test run needs: the PostgreSQL, SpiceDB, Valkey and
 * Mailpit containers (empty), the stub product and the webhook receiver,
 * then the service as a real process with a generated test
 * `fundus.config.yaml`, waits until it has migrated the database and
 * written the SpiceDB schema, and saves its `/_openapi.json` for the API
 * coverage gate.
 */
export async function startEnvironment(): Promise<TestEnvironment> {
  const runDirectory = mkdtempSync(join(tmpdir(), "fundus-service-platform-test-"));
  const v8CoverageDirectory = join(coverageDirectory, "v8");
  mkdirSync(v8CoverageDirectory, { recursive: true });
  const servicePort = await findFreePort();
  const [containers, stubProduct, webhookReceiver] = await Promise.all([
    startContainers(),
    startStubProduct({ servicePort }),
    startWebhookReceiver(),
  ]);
  const configFile = writeTestConfig({ ...containers, stubProduct, directory: runDirectory });
  const service = await startService({ port: servicePort, configFile, runDirectory, v8CoverageDirectory });
  await waitForReadiness(service.port);
  await saveOpenApiDocument({ port: service.port, coverageDirectory });
  const identity = {
    harnessOperator: { client: createTestClient(), sessionExpiresAt: 0 },
    claimedOperators: 0,
  };
  return {
    ...containers,
    service,
    stubProduct,
    webhookReceiver,
    runDirectory,
    v8CoverageDirectory,
    identity,
  };
}
