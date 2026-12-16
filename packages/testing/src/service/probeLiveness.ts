import { get } from "node:https";
import type { LivenessProbeInput } from "../interfaces/LivenessProbeInput.ts";

/**
 * `true` when the service answers `/health/live` with `200`, `undefined`
 * while it is still starting; fails when the process has exited. A service
 * that serves HTTPS is probed over HTTPS without checking its certificate.
 */
export async function probeLiveness(input: LivenessProbeInput): Promise<true | undefined> {
  if (input.child.exitCode !== null)
    throw new Error(`The service exited with code ${input.child.exitCode} during start.`);
  try {
    const status =
      input.isTls === true
        ? await httpsStatusOf(`https://127.0.0.1:${input.port}/health/live`)
        : (await fetch(`http://127.0.0.1:${input.port}/health/live`)).status;
    return status === 200 ? true : undefined;
  } catch {
    return undefined;
  }
}

/** The status of a `GET` over HTTPS that accepts any server certificate. */
function httpsStatusOf(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    get(url, { rejectUnauthorized: false }, (response) => {
      response.resume();
      resolve(response.statusCode ?? 0);
    }).once("error", reject);
  });
}
