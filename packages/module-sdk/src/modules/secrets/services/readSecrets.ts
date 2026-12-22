import { SECRET_PAGE_SIZE } from "../constants/SECRET_PAGE_SIZE.ts";
import type { IReadSecretsArgs } from "../interfaces/IReadSecretsArgs.ts";
import type { ISecretResource } from "../interfaces/ISecretResource.ts";
import { nextCursorOf } from "./nextCursorOf.ts";

/**
 * Reads secrets without their values, every page of them (`GET /secrets`).
 *
 * @param args The client, which secrets to read and the signal that aborts.
 * @returns The secrets, by name; rejects with the error of the platform.
 */
export async function readSecrets(args: IReadSecretsArgs): Promise<readonly ISecretResource[]> {
  const { client, query, signal } = args;
  const { data } = await client.GET("/api/platform/v1/secrets", {
    params: { query: { "page[size]": SECRET_PAGE_SIZE, ...query } },
    signal,
  });
  const after = nextCursorOf(data?.links?.next);
  const secrets = data?.data ?? [];
  if (after === undefined) return secrets;
  return [...secrets, ...(await readSecrets({ client, query: { ...query, "page[after]": after }, signal }))];
}
