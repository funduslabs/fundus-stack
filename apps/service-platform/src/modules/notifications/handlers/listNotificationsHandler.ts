import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListNotificationsRequest } from "../interfaces/ListNotificationsRequest.ts";
import { toNotificationResource } from "../mappers/toNotificationResource.ts";
import { listNotifications } from "../services/listNotifications.ts";

/** `GET /auth/notifications`: a page of the caller's own notifications. */
export async function listNotificationsHandler(
  context: RequestContext,
  input: ListNotificationsRequest,
): Promise<OperationResult> {
  const { page, reader } = await listNotifications(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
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
  };
}
