import type { IRole } from "@fundusstack/platform-sdk";

/** Props of `RoleChoiceItem`. */
export interface IRoleChoiceItemProps {
  /** The role. */
  readonly role: IRole;
  /** Whether the subject holds it directly already; shown checked and locked. */
  readonly isAssigned: boolean;
  /** The search whose matches are marked; empty for none. */
  readonly search: string;
  /** The ids chosen. */
  readonly selected: ReadonlySet<string>;
  /** Changes the choice. */
  readonly onSelectedChange: (selected: ReadonlySet<string>) => void;
}
