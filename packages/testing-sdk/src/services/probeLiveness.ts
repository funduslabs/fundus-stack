import { get } from "node:https";
import { attempt, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IProbeLivenessArgs } from "../interfaces/IProbeLivenessArgs.ts";

/**
 * `true` when the service answers its liveness path with `200`, `undefined`
 * while it is still starting; `unavailable` when the process has exited.
 * A service that serves HTTPS is probed over HTTPS without checking its
 * certificate.
 *
 * @param input - The service's process, its port and liveness path, and whether it serves HTTPS.
 * @returns `true` once live, `undefined` while starting, or `unavailable` when the process has exited.
 */
export async function probeLiveness(
  input: IProbeLivenessArgs,
): Promise<IResult<true | undefined, IError<"unavailable">>> {
  if (input.child.exitCode !== null) {
    return err({
      code: "unavailable",
      detail: `The service exited with code ${input.child.exitCode} during start.`,
    });
  }
  const status = await attempt(async () =>
    input.isTls === true
      ? httpsStatusOf(`https://127.0.0.1:${input.port}${input.path}`)
      : (await fetch(`http://127.0.0.1:${input.port}${input.path}`)).status,
  );
  return ok(status.isOk && status.value === 200 ? true : undefined);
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
