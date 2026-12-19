import { attempt, err, type IError, type IResult, isErrorCode, ok } from "@fundusstack/core";
import { formatSecretReference } from "./formatSecretReference.ts";
import type { IAnySecretProvider } from "../interfaces/IAnySecretProvider.ts";
import type { IResolvedSecret } from "../interfaces/IResolvedSecret.ts";
import type { ISecretResolveContext } from "../interfaces/ISecretResolveContext.ts";
import type { ISecretReference } from "../interfaces/ISecretReference.ts";
import type { ISecretResolver } from "../interfaces/ISecretResolver.ts";
import { parseSecretReference } from "./parseSecretReference.ts";

/**
 * Combines providers into one resolver that picks the provider by the
 * reference's scheme. Text and parsed references pass the same grammar
 * (`parseSecretReference`) before a provider sees them; a malformed one
 * is `invalid_secret_reference`, a scheme without a provider
 * `secret_provider_missing`. One provider per scheme.
 *
 * @param providers - The providers to combine; each one serves its own `scheme`.
 * @returns The resolver, or `invalid_config` when two providers share a scheme.
 */
export function createSecretResolver(
  providers: readonly IAnySecretProvider[],
): IResult<ISecretResolver, IError<"invalid_config">> {
  const byScheme = new Map<string, IAnySecretProvider>();
  for (const provider of providers) {
    if (byScheme.has(provider.scheme)) {
      return err({
        code: "invalid_config",
        detail: `Two secret providers for the scheme "${provider.scheme}".`,
      });
    }
    byScheme.set(provider.scheme, provider);
  }
  return ok({
    resolve: (input, context) => {
      const reference = parseSecretReference(typeof input === "string" ? input : textOf(input));
      if (reference === undefined) {
        return Promise.resolve(
          err({ code: "invalid_secret_reference", detail: "The secret reference is malformed." }),
        );
      }
      const provider = byScheme.get(reference.scheme);
      const resolve = provider === undefined ? undefined : resolveOf(provider, reference);
      if (resolve === undefined) {
        return Promise.resolve(
          err({
            code: "secret_provider_missing",
            detail: `No secret provider for "${reference.scheme}://".`,
          }),
        );
      }
      return resolvedResultOf(() => resolve(context));
    },
  });
}

/** The provider's resolution of the reference, when the provider is of its scheme. */
function resolveOf(
  provider: IAnySecretProvider,
  reference: ISecretReference,
): ((context: ISecretResolveContext) => Promise<IResolvedSecret>) | undefined {
  if (provider.scheme === "vault" && reference.scheme === "vault") {
    return (context) => provider.resolve(reference, context);
  }
  if (provider.scheme === "azkv" && reference.scheme === "azkv") {
    return (context) => provider.resolve(reference, context);
  }
  return undefined;
}

/** The text of a parsed reference, or an empty string for one of an unknown scheme. */
function textOf(reference: ISecretReference): string {
  return reference.scheme === "vault" || reference.scheme === "azkv" ? formatSecretReference(reference) : "";
}

/** The result of a provider's resolution, which rejects on failure. */
async function resolvedResultOf(
  resolve: () => Promise<IResolvedSecret>,
): Promise<IResult<IResolvedSecret, IError>> {
  const resolved = await attempt(resolve);
  if (resolved.isOk) return resolved;
  const { error } = resolved;
  if (error instanceof Error && "code" in error && isErrorCode(error.code)) {
    return err({ code: error.code, detail: error.message, cause: error });
  }
  return err({ code: "internal", detail: "The secret could not be resolved.", cause: error });
}
