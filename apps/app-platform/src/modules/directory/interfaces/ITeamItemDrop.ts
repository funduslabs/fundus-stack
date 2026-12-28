import type { HTMLAttributes } from "react";

/** How a team in the tree takes what is dropped on it. */
export interface ITeamItemDrop {
  /** Whether something that can go to this team is held over it. */
  readonly isTarget: boolean;
  /** The handlers of the team's item. */
  readonly itemProps: Pick<HTMLAttributes<HTMLLIElement>, "onDragOver" | "onDragLeave" | "onDrop">;
}
