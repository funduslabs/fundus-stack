import { FundusError } from "@funduslabs/core";
import type { AnySecretProvider, SecretProvider } from "./interfaces/SecretProvider.ts";
import type { SecretResolver } from "./interfaces/SecretResolver.ts";
import { parseSecretReference } from "./parseSecretReference.ts";

/**
 * Combines providers into one resolver that picks the provider by the
 * reference's scheme. Text is parsed first; malformed text is
 * `invalid_secret_reference`, a scheme without a provider
 * `secret_provider_missing`. One provider per scheme.
 */
export function createSecretResolver(providers: readonly AnySecretProvider[]): SecretResolver {
  const byScheme = new Map<string, AnySecretProvider>();
  for (const provider of providers) {
    if (byScheme.has(provider.scheme)) {
      throw new FundusError("invalid_config", `Two secret providers for the scheme "${provider.scheme}".`);
    }
    byScheme.set(provider.scheme, provider);
  }
  return {
    resolve: (input, context) => {
      const reference = typeof input === "string" ? parseSecretReference(input) : input;
      if (reference === undefined) {
        return Promise.reject(
          new FundusError("invalid_secret_reference", "The secret reference is malformed.", { status: 400 }),
        );
      }
      const provider = byScheme.get(reference.scheme) as SecretProvider | undefined;
      if (provider === undefined) {
        return Promise.reject(
          new FundusError("secret_provider_missing", `No secret provider for "${reference.scheme}://".`, {
            status: 500,
            details: { scheme: reference.scheme },
          }),
        );
      }
      return provider.resolve(reference as never, context);
    },
  };
}
