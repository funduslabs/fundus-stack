import { createContext } from "react";
import type { IStepUp } from "../interfaces/IStepUp.ts";

/** Asks for a new proof of identity; `StepUpProvider` provides it, `useStepUp` reads it. */
export const StepUpContext = createContext<IStepUp | undefined>(undefined);
