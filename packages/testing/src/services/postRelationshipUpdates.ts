import { attempt, createUuidV7, err, ok, type IResult } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import type { IIdempotentRelationshipWrite } from "../interfaces/IIdempotentRelationshipWrite.ts";
import type { IIdempotentWrite } from "../interfaces/IIdempotentWrite.ts";
import { checkCallerPermission } from "./checkCallerPermission.ts";
import { authenticateCaller } from "./authenticateCaller.ts";
import { readAttributes } from "./readAttributes.ts";
import { readAuthzQuery } from "./readAuthzQuery.ts";
import { MAX_IDEMPOTENCY_KEY_LENGTH } from "../constants/MAX_IDEMPOTENCY_KEY_LENGTH.ts";
import { sendRelationshipUpdates } from "./sendRelationshipUpdates.ts";
import { writeTenantRelationships } from "./writeTenantRelationships.ts";

/**
 * `POST /api/platform/v1/authz/relationship-updates`:
 * the product, with its own JWT (`403` `permission_missing`
 * otherwise), applies the batch of `touch`, `create` and `delete` updates
 * atomically, only to resources of its namespace and only in its token's
 * tenant: a `tenant` relation must name that tenant, a resource that joins
 * a tenant in the batch must not belong to another, every other resource
 * and subject must belong to the tenant (`403`). A `create` of an existing
 * relationship fails the batch (`409`), and so does deleting a `tenant`
 * link while other relationships of the resource remain. Writes run one
 * after another. `201` with `Fundus-ZedToken` and the `relationship-updates`
 * resource, which is not stored.
 * With `Idempotency-Key`, a retry with the same body gets the first
 * answer again; the key with another body is `422`, while the first still
 * runs `409`.
 *
 * @param input - The product's request with its updates, the response to write and the fake platform's state.
 * @returns Nothing once the `201` is written, or the error to answer (`401`, `403`, `400`, `409`, `422`).
 */
export async function postRelationshipUpdates(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const authenticated = await authenticateCaller(input);
  if (!authenticated.isOk) return authenticated;
  const caller = authenticated.value;
  const query = readAuthzQuery(input.url, []);
  if (!query.isOk) return query;
  const permitted = await checkCallerPermission({
    state: input.state,
    caller,
    permission: "platform_write_relationships",
  });
  if (!permitted.isOk) return permitted;
  const read = await readAttributes(input.request, "relationship-updates");
  if (!read.isOk) return read;
  const { text, attributes } = read.value;
  const id = createUuidV7();
  const key = idempotencyKeyOf(input);
  if (!key.isOk) return key;
  if (key.value === undefined || key.value === "") {
    const zedToken = await writeTenantRelationships(input, { caller, attributes });
    if (!zedToken.isOk) return zedToken;
    sendRelationshipUpdates(input, { id, zedToken: zedToken.value });
    return ok(undefined);
  }
  return writeOnce(input, { caller, attributes, text, id, storeKey: `${caller.tenantId}:${key.value}` });
}

/** The `Idempotency-Key` of the request, if any; `400` when it is too long. */
function idempotencyKeyOf(input: IFakeRequest): IResult<string | undefined, IFakeError> {
  const header = input.request.headers["idempotency-key"];
  const key = Array.isArray(header) ? header[0] : header;
  if (key !== undefined && key.length > MAX_IDEMPOTENCY_KEY_LENGTH) {
    return err({
      code: "invalid_request",
      detail: `Idempotency-Key has at most ${MAX_IDEMPOTENCY_KEY_LENGTH} characters.`,
      source: { header: "Idempotency-Key" },
    });
  }
  return ok(key);
}

/**
 * Writes a batch sent with an `Idempotency-Key` once: a retry with the same
 * body gets the first answer again, the key with another body is `422`, and
 * while the first still runs `409`.
 */
async function writeOnce(
  input: IFakeRequest,
  batch: IIdempotentRelationshipWrite,
): Promise<IResult<void, IFakeError>> {
  const { state } = input;
  const { storeKey } = batch;
  const stored = state.idempotentWrites.get(storeKey);
  if (stored !== undefined) return answerAgain(input, { stored, text: batch.text });
  const write: IIdempotentWrite = { fingerprint: batch.text, id: batch.id };
  state.idempotentWrites.set(storeKey, write);
  const written = await attempt(() =>
    writeTenantRelationships(input, { caller: batch.caller, attributes: batch.attributes }),
  );
  // A failed write may be retried with the same key.
  if (!written.isOk) {
    state.idempotentWrites.delete(storeKey);
    return err({ code: "internal", detail: "The relationships could not be written.", cause: written.error });
  }
  if (!written.value.isOk) {
    state.idempotentWrites.delete(storeKey);
    return written.value;
  }
  state.idempotentWrites.set(storeKey, { ...write, zedToken: written.value.value });
  sendRelationshipUpdates(input, { id: batch.id, zedToken: written.value.value });
  return ok(undefined);
}

/** Answers a retry of a stored write again; `422` for another body, `409` while the first still runs. */
function answerAgain(
  input: IFakeRequest,
  retry: { readonly stored: IIdempotentWrite; readonly text: string },
): IResult<void, IFakeError> {
  const { stored } = retry;
  if (stored.fingerprint !== retry.text) {
    return err({
      code: "idempotency_key_reused",
      detail: "This Idempotency-Key was used for a different request.",
      source: { header: "Idempotency-Key" },
    });
  }
  if (stored.zedToken === undefined) {
    return err({
      code: "idempotency_key_in_use",
      detail: "A request with this Idempotency-Key is still running.",
      source: { header: "Idempotency-Key" },
    });
  }
  sendRelationshipUpdates(input, { id: stored.id, zedToken: stored.zedToken });
  return ok(undefined);
}
