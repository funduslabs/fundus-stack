import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * The host of a redirect URI; native apps redirect to their own scheme
 * (`com.example.app:/callback`), which stands in for the host.
 *
 * @param uri The redirect URI.
 * @returns The host or scheme, or the error of an address that is none.
 */
export function hostOf(uri: string): IResult<string, unknown> {
  try {
    const url = new URL(uri);
    return ok(url.host === "" ? url.protocol : url.host);
  } catch (error) {
    return err(error);
  }
}
