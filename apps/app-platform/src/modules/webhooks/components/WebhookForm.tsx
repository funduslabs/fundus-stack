import {
  Alert,
  Button,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IWebhookFormProps } from "../interfaces/IWebhookFormProps.ts";
import { WebhookFields } from "./WebhookFields.tsx";

/**
 * The content of the dialog that creates or changes a webhook: the fields,
 * why the platform refused, and the buttons.
 *
 * @param props The state of the form, its texts and what dismisses it.
 * @returns The form.
 */
export function WebhookForm({ form, onCancel, ...texts }: IWebhookFormProps): JSX.Element {
  const t = useWebhooksText();
  return (
    <Form ref={form.fields.form} onSubmit={form.handleSubmit} className="flex min-h-0 flex-col">
      <DialogHeader>
        <DialogTitle>{texts.title}</DialogTitle>
        <DialogDescription>{texts.description}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        {form.failure !== undefined && (
          <Alert tone="danger" role="alert" title={texts.failureTitle}>
            {form.failure}
          </Alert>
        )}
        <WebhookFields
          draft={form.draft}
          problems={form.problems}
          fields={form.fields}
          onChange={form.handleChange}
        />
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="secondary" disabled={form.isPending} onClick={onCancel}>
          {t.fixed("formCancel")}
        </Button>
        <Button type="submit" variant="primary" isLoading={form.isPending}>
          {texts.submit}
        </Button>
      </DialogFooter>
    </Form>
  );
}
