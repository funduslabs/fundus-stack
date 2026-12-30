import { useEffect, useRef, useState } from "react";
import type { IWebhookFieldErrorState } from "../interfaces/IWebhookFieldErrorState.ts";
import type { IWebhookFieldErrors } from "../interfaces/IWebhookFieldErrors.ts";

/**
 * The fields of the webhook form the platform refused. Showing errors moves
 * focus to the first invalid field after the render that attaches its error,
 * so screen readers announce it.
 *
 * @returns The errors, what shows them, and the form.
 */
export function useWebhookFieldErrors(): IWebhookFieldErrorState {
  const [errors, showErrors] = useState<IWebhookFieldErrors>({});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [errors]);
  return { errors, showErrors, form };
}
