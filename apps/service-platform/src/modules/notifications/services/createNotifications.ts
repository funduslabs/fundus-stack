import { createUuidV7 } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import { type EventConsumer, platformSlug, serviceOfEventType } from "../../../shared/outbox/index.ts";
import { findNotificationTemplate, isProductEnabled } from "../../registry/index.ts";
import { fillTemplate } from "../mappers/fillTemplate.ts";
import { insertNotifications } from "../repositories/insertNotifications.ts";
import { announceNotification } from "./announceNotification.ts";
import { receiversOf } from "./receiversOf.ts";

/**
 * Outbox consumer of every event: where the manifest of the publishing
 * product declares the event's type as a notification and the product is
 * enabled for the tenant, stores one notification for every user of the
 * event's `audience` and announces each new one on the realtime channel. This
 * is the only way a notification is created.
 */
export const createNotifications: EventConsumer = async (context, event) => {
  const product = serviceOfEventType(event.type);
  if (product === platformSlug || (event.audience ?? []).length === 0) return;
  const template = await findNotificationTemplate(context, { product, eventType: event.type });
  if (template === undefined) return;
  if (!(await isProductEnabled(context, { tenantId: event.tenantId, product }))) return;
  const title = fillTemplate(template.title, event.data);
  const body = fillTemplate(template.body, event.data);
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
        })),
      ),
  });
  await Promise.all(created.map((notification) => announceNotification(context, notification)));
};
