import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateNotificationRequest } from "../interfaces/UpdateNotificationRequest.ts";
import { toNotificationResource } from "../mappers/toNotificationResource.ts";
import { updateNotification } from "../services/updateNotification.ts";

/** `PATCH /auth/notifications/{id}`: marks one of the caller's own notifications as read or unread. */
export async function updateNotificationHandler(
  context: RequestContext,
  input: UpdateNotificationRequest,
): Promise<OperationResult> {
  const { notification, reader } = await updateNotification(context, input);
  return createResourceResult({
    status: 200,
    resource: toNotificationResource(notification, reader.language),
  });
}
