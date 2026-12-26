import type { IErrorCode } from "@fundusstack/platform-sdk/core";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import type { ISecretSourceState } from "../interfaces/ISecretSourceState.ts";
import { sourceClientOf } from "./sourceClientOf.ts";

/** What the error codes of the client mean for the state of a source. */
const STATUSES: Partial<Record<IErrorCode, ISecretSourceState["status"]>> = {
  secret_source_auth_failed: "unauthorized",
  secret_source_rejected: "incompatible",
} as const;

/**
 * Asks a source for its status, which also tells whether it speaks a
 * version of the contract the platform knows.
 *
 * @param context - The context of the request, for the log.
 * @param tenant - The tenant.
 * @param source - The source.
 * @returns What it answered.
 */
export async function checkSource(
  context: IRequestContext,
  tenant: ITenant,
  source: Pick<ISecretSource, "url">,
): Promise<ISecretSourceState> {
  const client = sourceClientOf(tenant, source);
  const answer = client.isOk ? await client.value.status({ tenantId: tenant.id }) : client;
  if (answer.isOk) return { status: "ok", contractVersion: answer.value.contractVersion };
  const status = STATUSES[answer.error.code] ?? "unavailable";
  context.logger.info("secret source not usable", { status, code: answer.error.code });
  return { status };
}
