import { STATUS_CODES } from "node:http";
import type { IServerApplication } from "../../http/interfaces/IServerApplication.ts";
import { createSystemResponse } from "./createSystemResponse.ts";
import { runReadinessCheck } from "./runReadinessCheck.ts";

/**
 * `GET /api/<slug>/v<N>/health/ready`: runs every readiness check of the
 * application context. When all pass, `200` with the JSON:API resource
 * `health-checks` `ready`, status `pass` and every check under `checks`.
 * Otherwise `503` with one error `unavailable` per failing check (its name
 * in `meta.check`) and every check under the document's `meta.checks`.
 * Every failure is logged at `warn`.
 *
 * @param context - The application context with its readiness checks and logger.
 * @returns The `200` response when every check passes, otherwise the `503` response.
 */
export async function handleReadiness(
  context: Pick<IServerApplication, "readinessChecks" | "logger">,
): Promise<Response> {
  const outcomes = await Promise.all(
    context.readinessChecks.map((readinessCheck) => runReadinessCheck(readinessCheck, context.logger)),
  );
  const checks = Object.fromEntries(
    context.readinessChecks.map((readinessCheck, index) => [readinessCheck.name, [outcomes[index]]]),
  );
  const failed = context.readinessChecks.flatMap((readinessCheck, index) => {
    const outcome = outcomes[index];
    return outcome?.status === "fail" ? [{ name: readinessCheck.name, output: outcome.output }] : [];
  });
  if (failed.length === 0) {
    return createSystemResponse({
      status: 200,
      body: { data: { type: "health-checks", id: "ready", attributes: { status: "pass", checks } } },
    });
  }
  return createSystemResponse({
    status: 503,
    body: {
      errors: failed.map(({ name, output }) => ({
        status: "503",
        code: "unavailable",
        title: STATUS_CODES[503] ?? "Service Unavailable",
        detail: output ?? `The readiness check ${name} failed.`,
        meta: { check: name },
      })),
      meta: { checks },
    },
  });
}
