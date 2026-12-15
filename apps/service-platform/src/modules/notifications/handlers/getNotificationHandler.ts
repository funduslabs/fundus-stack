import {
  applySparseFieldsets,
  computeEtag,
  createResourceDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetNotificationRequest } from "../interfaces/GetNotificationRequest.ts";
import { toNotificationResource } from "../mappers/toNotificationResource.ts";
import { readNotification } from "../services/readNotification.ts";

/** `GET /auth/notifications/{id}`: one of the caller's own notifications, with its `ETag`. */
export async function getNotificationHandler(
  context: RequestContext,
  input: GetNotificationRequest,
): Promise<OperationResult> {
  const { notification, reader } = await readNotification(context, { notificationId: input.path.id });
  const resource = toNotificationResource(notification, reader.language);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    headers: { etag: computeEtag(resource) },
    document: createResourceDocument({ resource: applySparseFieldsets({ resource, fieldsets }) }),
  };
}
