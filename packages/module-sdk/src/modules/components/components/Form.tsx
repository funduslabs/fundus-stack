import { type JSX, type SubmitEvent, useState } from "react";
import { flushSync } from "react-dom";
import type { IFormProps } from "../interfaces/IFormProps.ts";
import { FormContext } from "../providers/FormContext.ts";

/**
 * A form whose `Field`s are checked when the user leaves them. Submitting shows the `problem` of every
 * field, also of those nobody has touched, and focuses the first; the browser's own messages are off.
 *
 * `onSubmit` is called in any case: do not send the form while a field has a problem. Keep the submit
 * button enabled meanwhile, so that a click says what is missing.
 *
 * @param props See {@link IFormProps}.
 * @returns The form.
 */
export function Form({ onSubmit, children, ...props }: IFormProps): JSX.Element {
  const [submitCount, setSubmitCount] = useState(0);
  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    // React also passes on the submit of a form in a dialog or popover that belongs to this one.
    if (event.target !== event.currentTarget) return;
    const form = event.currentTarget;
    // At once: a form that empties itself in `onSubmit` must not say that its fields are empty.
    flushSync(() => setSubmitCount((count) => count + 1));
    form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    onSubmit?.(event);
  }
  return (
    <form {...props} noValidate onSubmit={handleSubmit}>
      <FormContext.Provider value={submitCount}>{children}</FormContext.Provider>
    </form>
  );
}
