import type { ISupportPluginProps } from "../interfaces/ISupportPluginProps.ts";
import type { IType } from "../interfaces/IType.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/**
 * The help of the installation: how people reach whoever helps them. The
 * host shows the plugin on the page `/support` and in a dialog above any
 * other page, with the heading "Support" in both; in the dialog the plugin
 * renders a `DialogBody` and, for its buttons, a `DialogFooter`. Pages do
 * not use the plugin: they render `SupportButton`. The first module in
 * registration order wins. Without a plugin there is no page and no
 * dialog: the buttons and menus are the contact link of the installation,
 * and without one there is no help.
 */
export const platformSupport: {
  readonly id: "platform.support";
  readonly version: 1;
  readonly kind: "component";
  readonly isMultiple: false;
  readonly description: "How people of the organization get help.";
  readonly props: IType<ISupportPluginProps>;
} = defineExtensionPoint({
  id: "platform.support",
  version: 1,
  kind: "component",
  isMultiple: false,
  description: "How people of the organization get help.",
  props: type<ISupportPluginProps>(),
});
