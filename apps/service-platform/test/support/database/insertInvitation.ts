import { createHash, randomBytes } from "node:crypto";
import type { InvitationRowInput } from "./interfaces/InvitationRowInput.ts";
import { useDatabase } from "./useDatabase.ts";

/** How long a seeded invitation can be accepted. */
const VALIDITY_MS = 60_000;

/**
 * Writes a pending invitation the way the service does: as the application
 * role in a transaction of the tenant, with the SHA-256 (base64url) of the
 * token. Stands in for `POST /organization/invitations` until it is built
 * (FUN-22); accepting it goes through the API.
 */
export async function insertInvitation(input: InvitationRowInput): Promise<void> {
  const id = `inv_${randomBytes(8).toString("hex")}`;
  const tokenHash = createHash("sha256").update(input.token, "utf8").digest("base64url");
  const expiresAt = new Date(Date.now() + VALIDITY_MS);
  await useDatabase(input.url, (sql) =>
    sql.begin(async (transaction) => {
      await transaction`select set_config('app.tenant_id', ${input.tenantId}, true)`;
      await transaction`insert into platform.directory_invitation (tenant_id, id, email, token_hash, roles, expires_at)
        values (${input.tenantId}, ${id}, ${input.email}, ${tokenHash}, ${transaction.json([...input.roles])}, ${expiresAt})`;
    }),
  );
}
