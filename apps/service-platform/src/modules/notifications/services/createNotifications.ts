import { createUuidV7 } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { isOperatorEvent } from "../../../shared/outbox/isOperatorEvent.ts";
import { platformSlug } from "../../../shared/outbox/platformSlug.ts";
import { serviceOfEventType } from "../../../shared/outbox/serviceOfEventType.ts";
import type { CreateNotificationsInput } from "../interfaces/CreateNotificationsInput.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import { fillLink } from "../mappers/fillLink.ts";
import { fillTemplate } from "../mappers/fillTemplate.ts";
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
): Promise<void> {
  const { event } = input;
  const product = serviceOfEventType(event.type);
  if (product === platformSlug || (event.audience ?? []).length === 0 || isOperatorEvent(event)) return;
  const template = await input.findNotificationTemplate(context, { product, eventType: event.type });
  if (template === undefined) return;
  if (!(await isProductEnabled(context, { tenantId: event.tenantId, product }))) return;
  const title = fillTemplate(template.title, event.data);
  const body = fillTemplate(template.body, event.data);
  const link = template.link === undefined ? null : fillLink(product, template.link, event.data);
  const userIds = await receiversOf(context, event);
  const created = await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) =>
      insertNotifications(
        transaction,
        userIds.map((userId) => ({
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
}
