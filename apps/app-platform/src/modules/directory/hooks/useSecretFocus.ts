import type { ICreatedServiceAccountCredential } from "@fundusstack/platform-sdk";
import { type RefObject, useEffect, useRef } from "react";

/**
 * The field of a new client secret, focused once the secret shows: the
 * submit button is gone by then.
 *
 * @param created The created secret, or `undefined`.
 * @returns The ref of the field.
 */
export function useSecretFocus(
  created: ICreatedServiceAccountCredential | undefined,
): RefObject<HTMLInputElement | null> {
  const secretField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (created !== undefined) secretField.current?.focus();
  }, [created]);
  return secretField;
}
