import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { patchVersioned } from "../../../services/patchVersioned.ts";
import { readVersioned } from "../../../services/readVersioned.ts";
import { applicationIdentityOf } from "./applicationIdentityOf.ts";
import { applicationPathOf } from "./applicationPathOf.ts";
import type { IApplicationAttributes } from "../interfaces/IApplicationAttributes.ts";
import type { ISetApplicationStatusArgs } from "../interfaces/ISetApplicationStatusArgs.ts";

/**
 * Blocks or unblocks an application with `If-Match` of what the question
 * showed. An application in use changes its last use (and `ETag`) all the
 * time: on `412` it is sent once more when nothing the question showed
 * changed, else the `412` stands. Errors are the `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param args The application as the question showed it, and the status to set.
 */
export async function setApplicationStatus(
  fetch: PlatformFetch,
  args: ISetApplicationStatusArgs,
): Promise<void> {
  const { id, current, status } = args;
  const path = applicationPathOf(id);
  const send = (etag: string): Promise<void> =>
    patchVersioned(fetch, { path, type: "applications", id, etag, attributes: { status } });
  try {
    await send(current.etag);
  } catch (error) {
    if (!(error instanceof FundusError && error.status === 412)) throw error;
    const again = await readVersioned<IApplicationAttributes>(fetch, path);
    if (!again.isOk) throw again.error;
    if (applicationIdentityOf(again.value.attributes) !== applicationIdentityOf(current.attributes))
      throw error;
    await send(again.value.etag);
  }
}
