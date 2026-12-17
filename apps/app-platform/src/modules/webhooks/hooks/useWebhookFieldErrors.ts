import { useEffect, useRef, useState } from "react";
import type { IWebhookFieldErrorState } from "../interfaces/IWebhookFieldErrorState.ts";
import type { IWebhookFieldErrors } from "../interfaces/IWebhookFieldErrors.ts";

/**
 * The field errors of the webhook form. Showing errors moves focus to the
 * first invalid field after the render that attaches its error, so screen
 * readers announce it.
 *
 * @returns The errors, what shows them, and the fields.
 */
export function useWebhookFieldErrors(): IWebhookFieldErrorState {
  const [errors, setErrors] = useState<IWebhookFieldErrors>({});
  const urlInput = useRef<HTMLInputElement>(null);
  const eventTypesInput = useRef<HTMLTextAreaElement>(null);
  // The first invalid field, focused after the render that attaches its error.
  const pendingFocus = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  useEffect(() => {
    pendingFocus.current?.focus();
    pendingFocus.current = null;
  });
  const showErrors = (found: IWebhookFieldErrors): void => {
    if (found.url !== undefined) pendingFocus.current = urlInput.current;
    else pendingFocus.current = found.eventTypes === undefined ? null : eventTypesInput.current;
    setErrors(found);
  };
  return { errors, showErrors, urlInput, eventTypesInput };
}
