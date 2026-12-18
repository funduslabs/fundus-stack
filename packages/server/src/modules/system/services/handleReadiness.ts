import type { ServerApplication } from "../../../interfaces/ServerApplication.ts";
import { createJsonResponse } from "../../../services/createJsonResponse.ts";
import { healthMediaType } from "../constants/healthMediaType.ts";
import { runReadinessCheck } from "./runReadinessCheck.ts";

/**
 * `GET /health/ready`: runs every readiness check of the application
 * context. `200` with `pass` when all pass, `503` with `fail` and the
 * failing checks otherwise.
 */
export async function handleReadiness(
  context: Pick<ServerApplication, "readinessChecks">,
): Promise<Response> {
  const outcomes = await Promise.all(context.readinessChecks.map(runReadinessCheck));
  const passed = outcomes.every((outcome) => outcome.status === "pass");
  const checks = Object.fromEntries(
    context.readinessChecks.map((readinessCheck, index) => [readinessCheck.name, [outcomes[index]]]),
  );
  return createJsonResponse({
    status: passed ? 200 : 503,
    body: { status: passed ? "pass" : "fail", checks },
    contentType: healthMediaType,
    headers: { "cache-control": "no-store" },
  });
}
