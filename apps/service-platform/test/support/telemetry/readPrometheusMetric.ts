import { strictEqual } from "node:assert/strict";
import { sumPrometheusSamples } from "./sumPrometheusSamples.ts";

/**
 * Scrapes the Prometheus endpoint and adds up the samples of `name` whose
 * labels include `labelList` (`key=value,key=value`). Each scrape opens a
 * connection of its own: a pooled one may be idle for as long as the
 * endpoint keeps it and be closed by it while the scrape is sent.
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
  const response = await fetch(metricsUrl, { headers: { connection: "close" } });
  strictEqual(response.status, 200);
  return sumPrometheusSamples(await response.text(), name, labels);
}
