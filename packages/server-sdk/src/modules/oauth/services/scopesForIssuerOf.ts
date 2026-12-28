import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { fetchMetadata } from "./fetchMetadata.ts";
import type { IDiscoverOAuthTargetArgs } from "../interfaces/IDiscoverOAuthTargetArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import { protectedResourceMetadataSchema } from "../schemas/protectedResourceMetadataSchema.ts";

/**
 * The `scopes_supported` of a protected resource's metadata (RFC 9728) for a
 * configured issuer, taken only if the metadata names that issuer in
 * `authorization_servers`. Its `resource` is not compared: a target that
 * needs a configured issuer often names another resource there, e.g. its origin. Metadata that is
 * missing, unreadable, malformed or for another issuer gives no scopes, so
 * discovery goes on without them; only the caller's cancellation is passed on.
 * The authorization server's `scopes_supported` is no fallback: it lists every
 * scope of the server, not those of this resource.
 *
 * @param context - The client's configuration with the URL policy and the way out.
 * @param input - The discovery's arguments with the configured issuer and the abort signal.
 * @param urls - The metadata URLs to try: the challenge's `resource_metadata`, else the well-known URLs.
 * @returns The scopes, `undefined` for none, or `client_closed_request`.
 */
export async function scopesForIssuerOf(
  context: IOAuthContext,
  input: IDiscoverOAuthTargetArgs,
  urls: readonly string[],
): Promise<IResult<readonly string[] | undefined, IError>> {
  const fetched = await fetchMetadata(context, urls, input.signal);
  if (!fetched.isOk) return fetched.error.code === "client_closed_request" ? fetched : ok(undefined);
  const parsed = protectedResourceMetadataSchema.safeParse(fetched.value);
  const issuer = input.issuer;
  if (!parsed.success || issuer === undefined || !parsed.data.authorization_servers.includes(issuer)) {
    return ok(undefined);
  }
  return ok(parsed.data.scopes_supported);
}
