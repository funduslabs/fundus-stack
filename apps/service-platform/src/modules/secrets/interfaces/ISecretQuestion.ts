import type { ISecretPlaceName } from "./ISecretPlaceName.ts";

/** One secret a service asks for: by its reference, or by the name its manifest declares. */
export type ISecretQuestion =
  | { readonly reference: string; readonly place: ISecretPlaceName }
  | { readonly declaredName: string };
