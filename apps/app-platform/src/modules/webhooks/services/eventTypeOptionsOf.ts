import { PLATFORM_EVENT_TYPES } from "@fundusstack/platform-sdk";
import type { IComboboxOption } from "@fundusstack/module-sdk/components";
import type { IHostModule } from "../../../interfaces/IHostModule.ts";
import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";

/** Events of the operator area belong to no organization, so no webhook receives them. */
const OPERATOR_EVENT = /^platform\.operator[._]/u;

/**
 * What the field of the event types suggests: every event, the group of each
 * product, and the groups and event types of the platform. The event types of
 * the products are not known here.
 *
 * @param products The modules of the organization's products.
 * @param t The texts of the webhook screens.
 * @returns The options, the widest first.
 */
export function eventTypeOptionsOf(
  products: readonly IHostModule[],
  t: IWebhooksTranslate,
): readonly IComboboxOption[] {
  const eventTypes = PLATFORM_EVENT_TYPES.filter((eventType) => !OPERATOR_EVENT.test(eventType));
  const optionOf = (value: string, description: string): IComboboxOption => ({
    value,
    label: value,
    description,
  });
  return [
    optionOf("*", t("formEventTypesAll")),
    optionOf("platform.*", t("formEventTypesOfPlatform")),
    ...products.map(({ slug, name }) => optionOf(`${slug}.*`, t("formEventTypesOfProduct", { name }))),
    ...eventTypes.flatMap((eventType, index) => {
      const group = groupOf(eventType);
      const isFirstOfSeveral =
        groupOf(eventTypes[index - 1] ?? "") !== group && groupOf(eventTypes[index + 1] ?? "") === group;
      const option = { value: eventType, label: eventType };
      return isFirstOfSeveral ? [optionOf(`${group}.*`, t("formEventTypesOfGroup")), option] : [option];
    }),
  ];
}

/** The part of an event type before its last dot, which the types of one object share. */
function groupOf(eventType: string): string {
  return eventType.slice(0, eventType.lastIndexOf("."));
}
