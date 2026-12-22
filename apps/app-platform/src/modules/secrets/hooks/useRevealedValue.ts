import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { REVEAL_DURATION_MS } from "../constants/REVEAL_DURATION_MS.ts";
import type { IRevealedValue } from "../interfaces/IRevealedValue.ts";
import type { ISecretDetail } from "../interfaces/ISecretDetail.ts";
import { revealValue } from "../services/revealValue.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * The value of a secret, asked for on demand and dropped after 30 seconds,
 * with the component and when the page is left. Only the state of the
 * component holds it: it leaves the mutation through that state, never as
 * its result, so no cache keeps it.
 *
 * @param detail The secret.
 * @returns The value while it is shown, and what shows and hides it.
 */
export function useRevealedValue(detail: ISecretDetail): IRevealedValue {
  const { client } = useSecretsStore();
  const [value, setValue] = useState<string>();
  const { mutate, isPending, error } = useMutation({
    mutationFn: async () => setValue(await revealValue(client, detail)),
    gcTime: 0,
  });
  useEffect(() => {
    if (value === undefined) return undefined;
    const hide = (): void => setValue(undefined);
    const timer = setTimeout(hide, REVEAL_DURATION_MS);
    // The browser can keep a page that was left, and show it again.
    window.addEventListener("pagehide", hide);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", hide);
    };
  }, [value]);
  return { value, isPending, error, reveal: () => mutate(), hide: () => setValue(undefined) };
}
