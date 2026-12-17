import { useRef } from "react";

/**
 * The `Idempotency-Key` of a create, per submitted payload, for as long as
 * the form is open: submitting a payload again (a retry after a lost
 * answer, also after trying another one) sends the key it was first sent
 * with, so the platform creates the resource only once; another payload
 * gets its own key, since the platform refuses a key reused with another
 * body. A form opened anew starts with new keys.
 *
 * @returns The function that gives the key of a payload.
 */
export function useIdempotencyKey(): (payload: unknown) => string {
  const keys = useRef(new Map<string, string>());
  return (payload) => {
    const serialized = JSON.stringify(payload);
    const key = keys.current.get(serialized) ?? crypto.randomUUID();
    keys.current.set(serialized, key);
    return key;
  };
}
