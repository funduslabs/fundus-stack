/** One entry of an event's `audience`: a user, a team, the whole tenant, or whoever has a permission on a resource. */
export type IEventAudience =
  | { kind: "user"; id: string }
  | { kind: "team"; id: string }
  | { kind: "tenant" }
  | { kind: "permission"; resource: string; permission: string };
