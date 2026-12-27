import { readFile } from "node:fs/promises";
import { attempt, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ITransitKeyManagementConfig } from "../interfaces/ITransitKeyManagementConfig.ts";

const TIMEOUT_MS = 10_000;

/**
 * One call to the transit engine: `POST` with a body, `GET` without. Returns
 * the `data` of the answer. Fails with `key_management_unavailable`; the
 * error names the operation and status, never a key or the token.
 *
 * @param config - The server address, mount, key name, namespace and token of the transit engine.
 * @param operation - The transit operation to call: `encrypt`, `decrypt` or `keys`.
 * @param body - The JSON body of the request; without one the call is a `GET`.
 * @returns The `data` of the answer, or `key_management_unavailable`.
 */
export async function transitRequest(
  config: Omit<ITransitKeyManagementConfig, "type">,
  operation: "encrypt" | "decrypt" | "keys",
  body?: Readonly<Record<string, string>>,
): Promise<IResult<unknown, IError<"key_management_unavailable">>> {
  const answer = await attempt(async () => {
    const token = config.token ?? (await readFile(config.tokenFile ?? "", "utf8")).trim();
    const base = config.address.replace(/\/+$/u, "");
    return fetch(`${base}/v1/${config.mount}/${operation}/${config.key}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        "x-vault-token": token,
        "content-type": "application/json",
        ...(config.namespace === undefined ? {} : { "x-vault-namespace": config.namespace }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  });
  if (!answer.isOk) return unavailable(operation, answer.error);
  if (!answer.value.ok) return unavailable(operation, new Error(`HTTP ${answer.value.status}`));
  const response = answer.value;
  const parsed = await attempt((): Promise<unknown> => response.json());
  if (!parsed.isOk) return unavailable(operation, parsed.error);
  const data = parsed.value;
  return ok(typeof data === "object" && data !== null && "data" in data ? data.data : undefined);
}

/** The `503` of a transit call that failed. */
function unavailable(
  operation: string,
  error: unknown,
): IResult<never, IError<"key_management_unavailable">> {
  const reason = error instanceof Error ? error.message : String(error);
  return err({
    code: "key_management_unavailable",
    detail: `Transit ${operation} failed: ${reason}`,
    cause: error,
  });
}
