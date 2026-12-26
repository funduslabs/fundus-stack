import { err, FundusError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../constants/JSON_API.ts";
import type { IVersioned } from "../interfaces/IVersioned.ts";

/**
 * Reads a resource of the platform with its `ETag`. Screens read before
 * they ask the user, so the confirmation describes the state the change
 * is sent against; an answer without an `ETag` is refused (`conflict`).
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the resource.
 * @returns The resource and its `ETag`, or the `FundusError` of the read.
 */
export async function readVersioned<TAttributes>(
  fetch: PlatformFetch,
  path: string,
): Promise<IResult<IVersioned<TAttributes>, unknown>> {
  try {
    const response = await fetch(path, { headers: { accept: JSON_API } });
    const etag = response.headers.get("etag");
    const { data }: { data: { attributes: TAttributes } } = await response.json();
    if (etag === null) return err(new FundusError("conflict", "The platform sent no ETag.", { status: 409 }));
    return ok({ attributes: data.attributes, etag });
  } catch (error) {
    return err(error);
  }
}
