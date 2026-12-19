import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";

/**
 * Stops the gateway and the platform first (so it can still reach its
 * dependencies while shutting down), then the stubs and the worker's own
 * containers, and stops reading the run's webhook receiver and collector.
 * What the run shares is stopped by `scripts/runFeatures.ts`.
 */
export async function stopEnvironment(environment: TestEnvironment): Promise<void> {
  await environment.service.stop();
  await environment.platform.stop();
  await Promise.all([
    environment.stubProduct.stop(),
    environment.hostServer.stop(),
    environment.plainHostServer.stop(),
    environment.webhookReceiver.stop(),
    ...environment.containers.map((container) => container.stop()),
  ]);
  environment.otlpCollector.stop();
}
