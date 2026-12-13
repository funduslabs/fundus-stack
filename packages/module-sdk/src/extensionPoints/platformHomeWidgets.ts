import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/** Cards of modules on the home page of the host, below the products. They get no props. */
export const platformHomeWidgets = defineExtensionPoint({
  id: "platform.home.widgets",
  version: 1,
  kind: "component",
  isMultiple: true,
  description: "Cards of modules on the home page of the host.",
  props: type<Record<string, never>>(),
});
