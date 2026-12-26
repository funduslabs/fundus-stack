import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { isOperatorEvent } from "../../../services/isOperatorEvent.ts";
import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";
import { serviceOfEventType } from "../../../services/serviceOfEventType.ts";
import type { ICreateNotificationsArgs } from "../interfaces/ICreateNotificationsArgs.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import { fillLink } from "./fillLink.ts";
import { fillTemplate } from "./fillTemplate.ts";
import { insertNotifications } from "../repositories/insertNotifications.ts";
import { announceNotification } from "./announceNotification.ts";
import { receiversOf } from "./receiversOf.ts";

/**
 * Outbox consumer of every event: where the manifest of the publishing
 * product declares the event's type as a notification and the product is
 * enabled for the tenant, stores one notification for every user of the
 * event's `audience` (none for an event about the work of operators), with the link to what it is about, and announces each new one on the realtime channel. This
 * is the only way a notification is created.
 *
 * @param context - The context of the consumer.
 * @param input - The event and how to find the notification template of its type.
 * @returns `ok`, or the error of finding the receivers so the outbox retries.
 */
export async function createNotifications(
  context: IWorkContext,
  input: ICreateNotificationsArgs,
): Promise<IResult<void, IRequestError>> {
  const { event } = input;
  const product = serviceOfEventType(event.type);
  if (product === PLATFORM_SLUG || (event.audience ?? []).length === 0 || isOperatorEvent(event)) {
    return ok(undefined);
  }
  const template = await input.findNotificationTemplate({ product, eventType: event.type });
  if (template === undefined) return ok(undefined);
  if (!(await isProductEnabled(context, { tenantId: event.tenantId, product }))) return ok(undefined);
  const title = fillTemplate(template.title, event.data);
  const body = fillTemplate(template.body, event.data);
  const link = template.link === undefined ? null : fillLink(product, template.link, event.data);
  const userIds = await receiversOf(context, event);
  if (!userIds.isOk) return userIds;
  const created = await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) =>
      insertNotifications(
        transaction,
        userIds.value.map((userId) => ({
          id: createUuidV7(),
          userId,
          eventId: event.id,
          eventType: event.type,
          title,
          body,
          link,
        })),
      ),
  });
  await Promise.all(created.map((notification) => announceNotification(context, notification)));
  return ok(undefined);
}
