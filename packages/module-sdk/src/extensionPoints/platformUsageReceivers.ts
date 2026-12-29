import type { IType } from "../interfaces/IType.ts";
import type { IConnectUsageReceiver } from "../modules/usage/interfaces/IConnectUsageReceiver.ts";
import type { IUsageReceiver } from "../modules/usage/interfaces/IUsageReceiver.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/**
 * Receivers of usage events: pages shown, steps of flows and errors of the
 * interface, from the host and every module. Without a plugin nothing is
 * collected. A plugin loads a receiver, or a function that connects one
 * only while it may listen.
 */
export const platformUsageReceivers: {
  readonly id: "platform.usage-receivers";
  readonly version: 1;
  readonly kind: "value";
  readonly isMultiple: true;
  readonly description: "Receivers of the usage events of the host and every module.";
  readonly value: IType<IUsageReceiver | IConnectUsageReceiver>;
} = defineExtensionPoint({
  id: "platform.usage-receivers",
  version: 1,
  kind: "value",
  isMultiple: true,
  description: "Receivers of the usage events of the host and every module.",
  value: type<IUsageReceiver | IConnectUsageReceiver>(),
});
