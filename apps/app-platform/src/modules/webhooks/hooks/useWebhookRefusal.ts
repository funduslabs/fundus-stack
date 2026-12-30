import { FundusError } from "@fundusstack/platform-sdk/core";
import { useState } from "react";
import type { IWebhookInput } from "../interfaces/IWebhookInput.ts";
import type { IWebhookRefusal } from "../interfaces/IWebhookRefusal.ts";
import { fieldErrorsOf } from "../services/fieldErrorsOf.ts";
import { useWebhookFieldErrors } from "./useWebhookFieldErrors.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * Why the platform refused a new or changed webhook, at its fields where it names them.
 *
 * @returns The refusal, what takes a new one and what forgets it.
 */
export function useWebhookRefusal(): IWebhookRefusal {
  const t = useWebhooksText();
  const fields = useWebhookFieldErrors();
  const [failure, setFailure] = useState<string>();
  const refuse = (error: unknown, input: IWebhookInput): void => {
    if (error instanceof FundusError && error.status === 412) {
      setFailure(t("formChangedMeanwhile"));
      return;
    }
    const found = fieldErrorsOf(error, input.eventTypes, t);
    if (found === undefined) setFailure(error instanceof Error ? error.message : String(error));
    else fields.showErrors(found);
  };
  const forget = (): void => {
    fields.showErrors({});
    setFailure(undefined);
  };
  return { fields, failure, refuse, forget };
}
