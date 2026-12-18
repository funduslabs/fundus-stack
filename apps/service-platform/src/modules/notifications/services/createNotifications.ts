import { createUuidV7, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { isOperatorEvent } from "../../../services/isOperatorEvent.ts";
import { platformSlug } from "../../../constants/platformSlug.ts";
import { serviceOfEventType } from "../../../services/serviceOfEventType.ts";
import type { CreateNotificationsInput } from "../interfaces/CreateNotificationsInput.ts";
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
 */
export async function createNotifications(
  context: ApplicationContext,
  input: CreateNotificationsInput,
): Promise<IResult<void, RequestError>> {
  const { event } = input;
  const product = serviceOfEventType(event.type);
  if (product === platformSlug || (event.audience ?? []).length === 0 || isOperatorEvent(event)) {
    return ok(undefined);
  }
  const template = await input.findNotificationTemplate(context, { product, eventType: event.type });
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
