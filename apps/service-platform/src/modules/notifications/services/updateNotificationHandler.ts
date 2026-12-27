import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateNotificationRequest } from "../interfaces/IUpdateNotificationRequest.ts";
import { toNotificationResource } from "./toNotificationResource.ts";
import { updateNotification } from "./updateNotification.ts";

/**
 * `PATCH /auth/notifications/{id}`: marks one of the caller's own notifications as read or unread.
 *
 * @param context - The context of the request, with the signed-in user.
 * @param input - The validated request: the id, the `If-Match` and the document with `isRead`.
 * @returns `200` with the changed resource, or the error of the change.
 */
export async function updateNotificationHandler(
  context: IRequestContext,
  input: IUpdateNotificationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const updated = await updateNotification(context, input);
  if (!updated.isOk) return updated;
  const { notification, reader } = updated.value;
  return ok(
    createResourceResult({
      status: 200,
      resource: toNotificationResource(notification, reader.language),
    }),
  );
}
