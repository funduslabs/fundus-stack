import type { components } from "../generated/v1.ts";

/** An in-app notification of the signed-in user (`notifications`), `title` and `body` in their language. */
export type Notification = { readonly id: string } & Readonly<
  components["schemas"]["NotificationsAttributes"]
>;
