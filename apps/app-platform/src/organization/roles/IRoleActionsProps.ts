import type { IRoleEdit } from "./IRoleEdit.ts";

/** Props of `RoleActions`: a custom role as read. */
export type IRoleActionsProps = Pick<IRoleEdit, "role" | "etag">;
