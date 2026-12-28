import { useState } from "react";
import type { IConfirmation } from "../interfaces/IConfirmation.ts";
import type { IConfirmationState } from "../interfaces/IConfirmationState.ts";

/**
 * The question before a change, asked in one `ConfirmDialog` for a whole table.
 *
 * @returns The question, and what asks and closes it.
 */
export function useConfirmation(): IConfirmationState {
  const [confirmation, setConfirmation] = useState<IConfirmation>();
  return { confirmation, ask: setConfirmation, close: () => setConfirmation(undefined) };
}
