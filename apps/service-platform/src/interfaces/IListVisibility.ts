/**
 * Which rows of a permission-filtered list the principal may see, as
 * `lookupListVisibility` found out: the ids SpiceDB returned, when there
 * are at most `lists.lookupLimit` of them, or `checked` when there are more,
 * and every row of the tenant is checked in bulk instead.
 */
export type IListVisibility =
  | { readonly kind: "ids"; readonly ids: readonly string[] }
  | { readonly kind: "checked" };
