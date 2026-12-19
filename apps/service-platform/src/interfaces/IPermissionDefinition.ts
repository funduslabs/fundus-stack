/**
 * One permission of the catalogue (ADR G-0012 §6.6): a platform permission
 * or one of a product (`<slug>.use` and those its manifest declares).
 */
export interface IPermissionDefinition {
  /** Permission id, `<slug>.<name>`. */
  readonly id: string;
  /** Label shown to admins. */
  readonly name: string;
  /** What the permission allows. */
  readonly description: string;
  /** `platform` or the product's namespace. */
  readonly namespace: string;
  /** Slug of the product it belongs to; absent for platform permissions. */
  readonly product?: string;
  /** Only users may hold it: a product's permission its manifest marks `isPeopleOnly`. */
  readonly isPeopleOnly?: boolean;
  /** Built-in roles (besides `owner`, which holds every permission) that hold it in a new organization. */
  readonly roles: readonly ("admin" | "member")[];
}
