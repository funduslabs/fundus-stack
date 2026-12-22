import type { ISecret } from "../interfaces/ISecret.ts";
import type { ISecretSortField } from "../interfaces/ISecretSortField.ts";

/**
 * The value of a sort field of a secret, for the cursor of a page.
 *
 * @param secret - The secret.
 * @param field - The sort field.
 * @returns The value; the id for a field that does not exist.
 */
export function secretSortValueOf(secret: ISecret, field: string): string {
  const values: Readonly<Record<string, string>> = {
    name: secret.name,
    createdAt: secret.createdAt.toISOString(),
    updatedAt: secret.updatedAt.toISOString(),
    id: secret.id,
  } satisfies Record<ISecretSortField, string>;
  return values[field] ?? secret.id;
}
