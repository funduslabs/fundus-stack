import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import { PRINCIPAL_TYPES } from "../constants/PRINCIPAL_TYPES.ts";

/**
 * A resource identifier as a user, team or service account.
 *
 * @param data The `data` of a relationship.
 * @returns The principal; `undefined` for none and for any other kind.
 */
export function principalOf(
  data: { readonly type: string; readonly id: string } | null | undefined,
): IPrincipalReference | undefined {
  const type = PRINCIPAL_TYPES.find((candidate) => candidate === data?.type);
  return type === undefined || data === null || data === undefined ? undefined : { type, id: data.id };
}
