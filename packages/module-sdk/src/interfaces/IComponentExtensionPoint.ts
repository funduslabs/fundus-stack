import type { IExtensionPoint } from "./IExtensionPoint.ts";

/** An extension point whose plugins are React components. */
export type IComponentExtensionPoint = IExtensionPoint & { readonly kind: "component" };
