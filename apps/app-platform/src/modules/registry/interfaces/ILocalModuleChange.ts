/**
 * A change to the user's local modules: run a module from an address (a
 * slug the user has gets the new address and is switched on), switch one
 * on or off, or remove one.
 */
export type ILocalModuleChange =
  | { readonly kind: "save"; readonly slug: string; readonly url: string }
  | { readonly kind: "switch"; readonly id: string; readonly isEnabled: boolean }
  | { readonly kind: "remove"; readonly id: string };
