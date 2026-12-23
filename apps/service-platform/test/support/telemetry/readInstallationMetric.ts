import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { readPrometheusMetric } from "./readPrometheusMetric.ts";

/**
 * Adds up a Prometheus metric over the shared platform and the replicas the
 * scenario started with a Prometheus endpoint (`replicaMetricsUrls`): every
 * platform on the worker's database works through the same mail queue, so
 * any of them may count a mail.
 */
export async function readInstallationMetric(
  world: PlatformWorld,
  name: string,
  labelList: string,
): Promise<number> {
  const urls = [world.environment.metricsUrl, ...world.replicaMetricsUrls];
  const values = await Promise.all(urls.map((url) => readPrometheusMetric(url, name, labelList)));
  return values.reduce((sum, value) => sum + value, 0);
}
