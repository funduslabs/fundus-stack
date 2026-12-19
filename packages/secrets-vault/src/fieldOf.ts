import { FundusError } from "@fundusstack/core";
import type { FieldOfInput } from "./interfaces/FieldOfInput.ts";

/**
 * The value of one field of a secret; `secret_field_missing` when the
 * secret has no such field.
 *
 * @param input - The secret's fields, the field name wanted and the subject named in errors.
 * @returns The field's value.
 */
export function fieldOf(input: FieldOfInput): string {
  const value = Object.hasOwn(input.data, input.field) ? input.data[input.field] : undefined;
  if (value === undefined) {
    throw new FundusError("secret_field_missing", `The secret "${input.subject}" has no such field.`, {
      status: 404,
      details: { subject: input.subject },
    });
  }
  return value;
}
