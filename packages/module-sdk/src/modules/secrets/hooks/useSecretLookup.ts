import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import { useQuery } from "@tanstack/react-query";
import type { ISecretLookup } from "../interfaces/ISecretLookup.ts";
import { lookUpSecret } from "../services/lookUpSecret.ts";
import { useSecretStore } from "./useSecretStore.ts";

/**
 * What a reference resolves to for the user.
 *
 * @param reference The reference, `secret://<folder>/<NAME>`; anything else is missing.
 * @returns The lookup; its status is `unknown` until the platform answers and when it cannot.
 */
export function useSecretLookup(reference: string): ISecretLookup {
  const { client, keyOf } = useSecretStore();
  const { data } = useQuery({
    queryKey: keyOf("lookup", reference),
    queryFn: async ({ signal }): Promise<ISecretLookup> => {
      const uri = parseSecretUri(reference);
      return uri === undefined ? { status: "missing" } : lookUpSecret({ client, uri, signal });
    },
    // Never the data of another key, which may belong to another principal.
    placeholderData: () => undefined,
  });
  return data ?? { status: "unknown" };
}
