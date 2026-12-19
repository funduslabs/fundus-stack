import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateNotificationRequest } from "../interfaces/IUpdateNotificationRequest.ts";
import { toNotificationResource } from "./toNotificationResource.ts";
import { updateNotification } from "./updateNotification.ts";

/** `PATCH /auth/notifications/{id}`: marks one of the caller's own notifications as read or unread. */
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
