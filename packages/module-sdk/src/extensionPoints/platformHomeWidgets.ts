import type { IType } from "../interfaces/IType.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/** Cards of modules on the home page of the host, below the products. They get no props. */
export const platformHomeWidgets: {
  readonly id: "platform.home.widgets";
  readonly version: 1;
  readonly kind: "component";
  readonly isMultiple: true;
  readonly description: "Cards of modules on the home page of the host.";
  readonly props: IType<Record<string, never>>;
} = defineExtensionPoint({
  id: "platform.home.widgets",
  version: 1,
  kind: "component",
  isMultiple: true,
  description: "Cards of modules on the home page of the host.",
  props: type<Record<string, never>>(),
});
