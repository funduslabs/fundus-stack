import { type ChangeEvent, type FocusEvent, useContext, useState } from "react";
import type { ICheckedField } from "../interfaces/ICheckedField.ts";
import type { IFieldCheckState } from "../interfaces/IFieldCheckState.ts";
import type { IFieldProps } from "../interfaces/IFieldProps.ts";
import { FormContext } from "../providers/FormContext.ts";
import { fieldCheckStateOf } from "../services/fieldCheckStateOf.ts";
import { useUiTranslation } from "./useUiTranslation.ts";

/** Whether the event comes from the field itself, not from a popup of its control. */
function isInField(event: FocusEvent<HTMLDivElement> | ChangeEvent<HTMLDivElement>): boolean {
  return event.target instanceof Node && event.currentTarget.contains(event.target);
}

/**
 * Decides when a `Field` shows what is wrong with its entry: once the user leaves it after typing, or
 * submits the form, and until the entry is right. An `error` shows at once; in a `Form` it goes when the
 * user changes the entry it was about.
 *
 * @param props The props of the field.
 * @returns The message to show and the handlers for its element.
 */
export function useFieldCheck(props: IFieldProps): ICheckedField {
  const t = useUiTranslation();
  const submitCount = useContext(FormContext);
  const problem = props.problem || (props.isMissing === true && t.fixed("field.missing"));
  const hasProblem = Boolean(problem);
  const hasError = Boolean(props.error);
  const [stored, setStored] = useState<IFieldCheckState>({
    submitCount,
    hasError,
    isEdited: false,
    isProblemShown: false,
    isErrorOutdated: false,
  });
  const state = fieldCheckStateOf(stored, { submitCount, hasProblem, hasError });
  if (state !== stored) setStored(state);
  const isErrorShown = hasError && !(state.isErrorOutdated && submitCount !== undefined);
  return {
    message: (isErrorShown && props.error) || (state.isProblemShown && problem),
    handleBlur: (event) => {
      props.onBlur?.(event);
      const isLeft = isInField(event) && !event.currentTarget.contains(event.relatedTarget);
      // Leaving can also complete the entry, as in `TagInput`: the next render knows whether it is right.
      if (isLeft && state.isEdited) setStored({ ...state, isProblemShown: true });
    },
    handleChange: (event) => {
      props.onChange?.(event);
      if (isInField(event)) setStored({ ...state, isEdited: true, isErrorOutdated: true });
    },
  };
}
