import { timingSafeEqual } from "node:crypto";
import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { checkNotPurged } from "../services/checkNotPurged.ts";
import { checkKeyVersion } from "../services/checkKeyVersion.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { findTenantKey } from "./findTenantKey.ts";
import { insertTenantKey } from "./insertTenantKey.ts";
import type { ImportPseudonymKeyInput } from "../interfaces/ImportPseudonymKeyInput.ts";
import type { SqlPseudonymKeysInput } from "../interfaces/SqlPseudonymKeysInput.ts";
import { namesOf } from "../services/namesOf.ts";

/** Bytes of a tenant key. */
const KEY_BYTES = 32;

/** `SqlPseudonymKeys.importKey`: stores a key that exists already, never over another one. */
export async function importTenantKey(
  store: SqlPseudonymKeysInput,
  input: ImportPseudonymKeyInput,
): Promise<IResult<void, IError>> {
  const { sql, tenantId, version, key } = input;
  const checkedVersion = checkKeyVersion(version);
  if (!checkedVersion.isOk) return checkedVersion;
  if (key.length !== KEY_BYTES)
    return err({ code: "bad_request", detail: `A pseudonymization key is ${KEY_BYTES} bytes.` });
  const checked = await checkTenantTransaction(sql, tenantId);
  if (!checked.isOk) return checked;
  const [versions] = await sql.query(
    `select purged_at from ${namesOf(store.tables).key} where tenant_id = $1 for share`,
    [tenantId],
  );
  const notPurged = checkNotPurged(versions);
  if (!notPurged.isOk) return notPurged;
  const inserted = await insertTenantKey(store, input, Buffer.from(key).toString("base64"));
  if (!inserted.isOk) return inserted;
  const stored = await findTenantKey(store, input);
  if (!stored.isOk) return stored;
  if (stored.value !== undefined && timingSafeEqual(stored.value, key)) return ok(undefined);
  return err({
    code: "conflict",
    detail: `The tenant has another key of version ${version} already.`,
    cause: { version },
  });
}
