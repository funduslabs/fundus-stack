import type { IComboboxOption } from "@fundusstack/module-sdk/components";
import { useMemo } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { isCustomerModuleSlug } from "../../../services/isCustomerModuleSlug.ts";
import { eventTypeOptionsOf } from "../services/eventTypeOptionsOf.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * The suggestions for the event types of a webhook, with a group for each product of the organization.
 *
 * @returns The options.
 */
export function useEventTypeOptions(): readonly IComboboxOption[] {
  const t = useWebhooksText();
  const { modules } = useHost();
  return useMemo(() => {
    const products = modules.map(({ module }) => module).filter(({ slug }) => !isCustomerModuleSlug(slug));
    return eventTypeOptionsOf(products, t);
  }, [modules, t]);
}
