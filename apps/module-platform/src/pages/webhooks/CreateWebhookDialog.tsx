import type { WebhookSecret } from "@funduslabs/platform-sdk";
import { platformQueryKey, usePlatformClient } from "@funduslabs/platform-sdk/react";
import {
  Alert,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  Textarea,
} from "@funduslabs/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useHost } from "../../host/HostContext.tsx";
import { fieldErrorsOf, type WebhookFieldErrors } from "./fieldErrorsOf.ts";

/** The entries of the event types field: one per line or separated by commas. */
function eventTypesOf(text: string): string[] {
  return text
    .split(/[\s,]+/u)
    .map((eventType) => eventType.trim())
    .filter((eventType) => eventType !== "");
}

/** Whether a text is an http(s) URL; the platform decides whether it delivers to it. */
function isWebUrl(text: string): boolean {
  try {
    const { protocol } = new URL(text);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Creates a webhook subscription: endpoint, optional description and event
 * types (exact types, namespaces with `.*`, or `*`). Hands the created
 * subscription and its secret, shown only once, to `onCreated`.
 */
export function CreateWebhookDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (created: WebhookSecret) => void;
}) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [eventTypesText, setEventTypesText] = useState("");
  const [errors, setErrors] = useState<WebhookFieldErrors>({});
  const create = useMutation({
    mutationFn: (input: { url: string; description: string; eventTypes: string[] }) =>
      client.webhookSubscriptions.create(
        {
          url: input.url,
          eventTypes: input.eventTypes,
          ...(input.description === "" ? {} : { description: input.description }),
        },
        { idempotencyKey: crypto.randomUUID() },
      ),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "webhookSubscriptions") });
      reset();
      onCreated(created);
    },
    onError: (error, input) => setErrors(fieldErrorsOf(error, input.eventTypes, i18n) ?? {}),
  });
  const reset = () => {
    setUrl("");
    setDescription("");
    setEventTypesText("");
    setErrors({});
    create.reset();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const eventTypes = eventTypesOf(eventTypesText);
    const found: { url?: string; eventTypes?: string } = {};
    if (!isWebUrl(url.trim())) found.url = i18n.t("webhooks.form.urlInvalid");
    if (eventTypes.length === 0) found.eventTypes = i18n.t("webhooks.form.eventTypesMissing");
    setErrors(found);
    if (found.url !== undefined || found.eventTypes !== undefined) return;
    create.mutate({ url: url.trim(), description: description.trim(), eventTypes });
  };
  const failedElsewhere = create.isError && errors.url === undefined && errors.eventTypes === undefined;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent closeLabel={i18n.t("webhooks.form.cancel")}>
        <form noValidate onSubmit={submit} className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle>{i18n.t("webhooks.form.title")}</DialogTitle>
            <DialogDescription>{i18n.t("webhooks.form.description")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            {failedElsewhere && (
              <Alert tone="danger" title={i18n.t("webhooks.form.failed")}>
                {create.error.message}
              </Alert>
            )}
            <Field
              label={i18n.t("webhooks.form.url")}
              description={i18n.t("webhooks.form.urlDescription")}
              error={errors.url}
              required
            >
              <Input
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder="https://siem.example.com/fundus"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
              />
            </Field>
            <Field
              label={i18n.t("webhooks.form.label")}
              description={i18n.t("webhooks.form.labelDescription")}
            >
              <Input
                maxLength={500}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </Field>
            <Field
              label={i18n.t("webhooks.form.eventTypes")}
              description={i18n.t("webhooks.form.eventTypesDescription")}
              error={errors.eventTypes}
              required
            >
              <Textarea
                rows={3}
                className="font-mono"
                placeholder="mcp_gateway.*"
                spellCheck={false}
                value={eventTypesText}
                onChange={(event) => setEventTypesText(event.target.value)}
              />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              {i18n.t("webhooks.form.cancel")}
            </Button>
            <Button type="submit" variant="primary" loading={create.isPending}>
              {i18n.t("webhooks.form.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
