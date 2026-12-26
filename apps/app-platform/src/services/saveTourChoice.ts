import type { PlatformFetch } from "@fundusstack/module-sdk";
import { FundusError } from "@fundusstack/platform-sdk/core";
import { TOUR_CHOICE_PATH } from "../constants/TOUR_CHOICE_PATH.ts";
import type { ITourChoice } from "../interfaces/ITourChoice.ts";
import type { ITourChoiceState } from "../interfaces/ITourChoiceState.ts";
import { patchVersioned } from "./patchVersioned.ts";
import { readDocument } from "./readDocument.ts";

/**
 * Stores whether the user wants the tour (`PATCH /auth/me/tour-choice`), with
 * the `ETag` the choice has right before. Errors are the `FundusError`s of
 * `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param choice The answer.
 */
export async function saveTourChoice(fetch: PlatformFetch, choice: ITourChoice): Promise<void> {
  const { data, etag } = await readDocument<ITourChoiceState>(fetch, TOUR_CHOICE_PATH);
  if (etag === undefined) throw new FundusError("conflict", "The platform sent no ETag.", { status: 409 });
  await patchVersioned(fetch, {
    path: TOUR_CHOICE_PATH,
    type: "tour-choices",
    id: data.id,
    etag,
    attributes: { choice },
  });
}
