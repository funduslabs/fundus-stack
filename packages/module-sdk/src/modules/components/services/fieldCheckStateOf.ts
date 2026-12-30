import type { IFieldCheck } from "../interfaces/IFieldCheck.ts";
import type { IFieldCheckState } from "../interfaces/IFieldCheckState.ts";

/**
 * Follows a `Field` from one render to the next: submitting the form shows its problem, a solved problem
 * goes at once, and a new `error` is about the current entry again.
 *
 * @param state What the field remembers.
 * @param check What it knows now.
 * @returns The new state, or `state` itself when nothing changed.
 */
export function fieldCheckStateOf(state: IFieldCheckState, check: IFieldCheck): IFieldCheckState {
  const isSubmitted = check.submitCount !== state.submitCount;
  const isNewError = check.hasError && !state.hasError;
  const isProblemShown = check.hasProblem && (state.isProblemShown || isSubmitted);
  const isErrorOutdated = state.isErrorOutdated && !isNewError;
  const isSame =
    !isSubmitted &&
    check.hasError === state.hasError &&
    isProblemShown === state.isProblemShown &&
    isErrorOutdated === state.isErrorOutdated;
  if (isSame) return state;
  const { submitCount, hasError } = check;
  return { submitCount, hasError, isEdited: state.isEdited, isProblemShown, isErrorOutdated };
}
