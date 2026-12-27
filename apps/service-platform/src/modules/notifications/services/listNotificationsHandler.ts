import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListNotificationsRequest } from "../interfaces/IListNotificationsRequest.ts";
import { toNotificationResource } from "./toNotificationResource.ts";
import { listNotifications } from "./listNotifications.ts";

/**
 * `GET /auth/notifications`: a page of the caller's own notifications.
 *
 * @param context - The context of the request, with the signed-in user.
 * @param input - The validated request: filter, sort, page and sparse fieldsets.
 * @returns `200` with the collection document, or the error of listing.
 */
export async function listNotificationsHandler(
  context: IRequestContext,
  input: IListNotificationsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listNotifications(context, input.query);
  if (!listed.isOk) return listed;
  const { page, reader } = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((notification) =>
        applySparseFieldsets({
          resource: toNotificationResource(notification, reader.language),
          fieldsets,
        }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
