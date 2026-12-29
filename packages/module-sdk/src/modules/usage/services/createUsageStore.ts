import { CUSTOMER_MODULE } from "../constants/CUSTOMER_MODULE.ts";
import type { ICreateUsageStoreArgs } from "../interfaces/ICreateUsageStoreArgs.ts";
import type { IUsageEventContent } from "../interfaces/IUsageEventContent.ts";
import type { IUsagePage } from "../interfaces/IUsagePage.ts";
import type { IUsageRoute } from "../interfaces/IUsageRoute.ts";
import type { IUsageStore } from "../interfaces/IUsageStore.ts";
import { createUsageReceivers } from "./createUsageReceivers.ts";
import { usageActionOf } from "./usageActionOf.ts";
import { usageErrorOf } from "./usageErrorOf.ts";
import { usageProductOf } from "./usageProductOf.ts";

/**
 * Hands the reports of the host and the modules to the receivers of usage
 * events. Without a receiver a report is dropped at once: nothing is built,
 * kept or sent. A receiver gets events after the code that reported them has
 * finished, and one that throws or rejects affects nobody else.
 *
 * @param args The version of the platform and where errors of receivers go.
 * @returns The store, without a receiver.
 */
export function createUsageStore(args: ICreateUsageStoreArgs): IUsageStore {
  const receivers = createUsageReceivers(args);
  let current: { readonly page: IUsagePage; readonly isShown: boolean } | undefined;
  return Object.freeze<IUsageStore>({
    addReceiver(receiver) {
      const remove = receivers.add(receiver);
      if (current !== undefined) receivers.announce(current.page, receiver);
      if (current?.isShown === true) receivers.send(viewOf(current.page), receiver);
      return remove;
    },
    announcePage(route) {
      current = { page: pageOf(route), isShown: false };
      receivers.announce(current.page);
    },
    showPage(route) {
      current = { page: pageOf(route), isShown: true };
      if (!receivers.isEmpty()) receivers.send(viewOf(current.page));
    },
    reportAction(slug, action) {
      if (receivers.isEmpty()) return;
      const content = usageActionOf(usageProductOf(slug), action);
      if (content !== undefined) receivers.send(content);
    },
    reportError(slug, error) {
      if (receivers.isEmpty()) return;
      const product = slug === undefined ? (current?.page.product ?? "platform") : usageProductOf(slug);
      receivers.send(errorEventOf(product, current?.page.route, error));
    },
  });
}

/** A page as receivers know it: of the module of a customer without its route. */
function pageOf({ slug, route, isRecordable }: IUsageRoute): IUsagePage {
  const product = usageProductOf(slug);
  // The pages of a customer's module are never recorded, whatever the host says.
  if (product === CUSTOMER_MODULE) return Object.freeze({ product, isRecordable: false });
  return Object.freeze({ product, route, isRecordable });
}

/** The event that a page is shown. */
function viewOf({ isRecordable: _isRecordable, ...properties }: IUsagePage): IUsageEventContent {
  return { name: "page_viewed", properties };
}

/** The event of an error; names and files of the module of a customer could name the customer. */
function errorEventOf(product: string, route: string | undefined, error: unknown): IUsageEventContent {
  if (product === CUSTOMER_MODULE) return { name: "interface_error", properties: { product } };
  const properties = { product, ...(route !== undefined && { route }), ...usageErrorOf(error) };
  return { name: "interface_error", properties };
}
