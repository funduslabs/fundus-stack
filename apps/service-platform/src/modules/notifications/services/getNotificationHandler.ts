import {
  applySparseFieldsets,
  computeEtag,
  createResourceDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { type IResult, ok } from "@fundusstack/core";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetNotificationRequest } from "../interfaces/IGetNotificationRequest.ts";
import { toNotificationResource } from "./toNotificationResource.ts";
import { readNotification } from "./readNotification.ts";

/** `GET /auth/notifications/{id}`: one of the caller's own notifications, with its `ETag`. */
export async function getNotificationHandler(
  context: IRequestContext,
  input: IGetNotificationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const read = await readNotification(context, { notificationId: input.path.id });
  if (!read.isOk) return read;
  const { notification, reader } = read.value;
  const resource = toNotificationResource(notification, reader.language);
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    headers: { etag: computeEtag(resource) },
    document: createResourceDocument({ resource: applySparseFieldsets({ resource, fieldsets }) }),
  });
}
