import type { IUiTextKey } from "../../components/interfaces/IUiTextKey.ts";
import { SECRET_VALUE_MAX_BYTES } from "../constants/SECRET_VALUE_MAX_BYTES.ts";

/**
 * What keeps a text from being the value of a secret: it is empty or longer than 64 KiB.
 *
 * @param value The value the user entered.
 * @returns The key of the text that says so; `undefined` for a valid value.
 */
export function secretValueError(value: string): IUiTextKey | undefined {
  if (value === "") return "secretCreateForm.valueMissing";
  const bytes = new TextEncoder().encode(value).length;
  return bytes > SECRET_VALUE_MAX_BYTES ? "secretCreateForm.valueTooLong" : undefined;
}
