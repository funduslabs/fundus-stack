import { readFile } from "node:fs/promises";
import { FundusError } from "@fundusstack/core";
import type { TransitKeyManagementConfig } from "./interfaces/TransitKeyManagementConfig.ts";

const TIMEOUT_MS = 10_000;

/**
 * One call to the transit engine: `POST` with a body, `GET` without. Returns
 * the `data` of the answer. Fails with `key_management_unavailable`; the
 * error names the operation and status, never a key or the token.
 */
export async function transitRequest(
  config: Omit<TransitKeyManagementConfig, "type">,
  operation: "encrypt" | "decrypt" | "keys",
  body?: Readonly<Record<string, string>>,
): Promise<unknown> {
  try {
    const token = config.token ?? (await readFile(config.tokenFile ?? "", "utf8")).trim();
    const base = config.address.replace(/\/+$/u, "");
    const response = await fetch(`${base}/v1/${config.mount}/${operation}/${config.key}`, {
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
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const answer: unknown = await response.json();
    return typeof answer === "object" && answer !== null && "data" in answer ? answer.data : undefined;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new FundusError("key_management_unavailable", `Transit ${operation} failed: ${reason}`, {
      status: 503,
      cause: error,
    });
  }
}
