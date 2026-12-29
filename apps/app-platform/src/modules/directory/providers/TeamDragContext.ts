import { createContext } from "react";
import type { ITeamDrag } from "../interfaces/ITeamDrag.ts";

/** Dragging teams and members in the surrounding tree; `undefined` where they cannot be dragged. */
export const TeamDragContext = createContext<ITeamDrag | undefined>(undefined);
