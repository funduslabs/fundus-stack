import type { ITeamReference } from "./ITeamReference.ts";
import type { IAccessSlotProps } from "./IAccessSlotProps.ts";
import type { ITeamProps } from "./ITeamProps.ts";

/** Props of `TeamDetails`. */
export interface ITeamDetailsProps extends ITeamProps, IAccessSlotProps<ITeamReference> {}
