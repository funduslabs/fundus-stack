import { useLogger } from "../clients/useLogger.ts";
import type { INestedConnection } from "../interfaces/INestedConnection.ts";

/**
 * Logs that work asked for a second connection inside an open transaction,
 * which is a mistake in the code (README, Tenant work). The service tests
 * fail on this entry (`test/support/hooks.ts`).
 *
 * @param nested - The statement and where it happened.
 */
export function reportNestedConnection({ statement, error }: INestedConnection): void {
  useLogger().warn("a second database connection was taken inside a transaction", { statement, error });
}
