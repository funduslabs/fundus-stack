import { strictEqual } from "node:assert/strict";
import { sumPrometheusSamples } from "./sumPrometheusSamples.ts";

/**
 * Scrapes the Prometheus endpoint and adds up the samples of `name` whose
 * labels include `labelList` (`key=value,key=value`).
 */
export async function readPrometheusMetric(
  metricsUrl: string,
  name: string,
  labelList: string,
): Promise<number> {
  const labels = new Map(
    labelList.split(",").map((pair) => {
      const [key = "", value = ""] = pair.split("=");
      return [key.trim(), value.trim()];
    }),
  );
  const response = await fetch(metricsUrl);
  strictEqual(response.status, 200);
  return sumPrometheusSamples(await response.text(), name, labels);
}
