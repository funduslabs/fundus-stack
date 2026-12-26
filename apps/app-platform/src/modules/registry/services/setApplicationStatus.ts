import { attempt, err, FundusError, type IResult } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { patchVersioned } from "../../../services/patchVersioned.ts";
import { readVersioned } from "../../../services/readVersioned.ts";
import type { IApplicationAttributes } from "../interfaces/IApplicationAttributes.ts";
import type { ISetApplicationStatusArgs } from "../interfaces/ISetApplicationStatusArgs.ts";
import { applicationIdentityOf } from "./applicationIdentityOf.ts";
import { applicationPathOf } from "./applicationPathOf.ts";

/**
 * Blocks or unblocks an application with `If-Match` of what the question
 * showed. An application in use changes its last use (and `ETag`) all the
 * time: on `412` it is sent once more when nothing the question showed
 * changed, else the `412` stands.
 *
 * @param fetch The platform API with the session of the page.
 * @param args The application as the question showed it, and the status to set.
 * @returns Nothing, or the `FundusError` of the change or of the read in between.
 */
export async function setApplicationStatus(
  fetch: PlatformFetch,
  args: ISetApplicationStatusArgs,
): Promise<IResult<void, unknown>> {
  const { id, current, status } = args;
  const path = applicationPathOf(id);
  const send = (etag: string): Promise<IResult<void, unknown>> =>
    attempt(() => patchVersioned(fetch, { path, type: "applications", id, etag, attributes: { status } }));
  const sent = await send(current.etag);
  if (sent.isOk || !(sent.error instanceof FundusError && sent.error.status === 412)) return sent;
  const again = await readVersioned<IApplicationAttributes>(fetch, path);
  if (!again.isOk) return again;
  if (applicationIdentityOf(again.value.attributes) !== applicationIdentityOf(current.attributes))
    return err(sent.error);
  return send(again.value.etag);
}
