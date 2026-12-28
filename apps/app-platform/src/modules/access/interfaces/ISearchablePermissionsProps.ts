import type { IAllPermissionsChecklistProps } from "./IAllPermissionsChecklistProps.ts";

/** Props of `SearchablePermissions`. */
export type ISearchablePermissionsProps = Omit<IAllPermissionsChecklistProps, "search">;
