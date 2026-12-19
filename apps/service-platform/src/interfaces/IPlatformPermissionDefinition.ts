/**
 * One permission of the platform's catalogue.
 */
export interface IPlatformPermissionDefinition {
  /** Permission id, `platform.<name>`. */
  readonly id: `platform.${string}`;
  /** Label shown to admins. */
  readonly name: string;
  /** What the permission allows. */
  readonly description: string;
  /** Built-in roles (besides `owner`, which holds every permission) that hold it in a new organization. */
  readonly roles: readonly ("admin" | "member")[];
}
