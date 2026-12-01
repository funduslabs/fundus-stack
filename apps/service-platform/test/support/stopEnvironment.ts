import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";

/**
 * Stops the service first (so it can still reach its dependencies while
 * shutting down), then the stubs and the containers.
 */
export async function stopEnvironment(environment: TestEnvironment): Promise<void> {
  await environment.service.stop();
  await Promise.all([
    environment.stubProduct.stop(),
    environment.webhookReceiver.stop(),
    environment.otlpCollector.stop(),
    ...environment.containers.map((container) => container.stop()),
  ]);
}
