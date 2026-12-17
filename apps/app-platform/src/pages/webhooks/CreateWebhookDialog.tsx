import type { WebhookSecret } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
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
} from "@fundusstack/ui";
import { useQueryClient } from "@tanstack/react-query";
import { type FormEvent, type RefObject, useEffect, useRef, useState } from "react";
import { useHost } from "../../providers/HostProvider.tsx";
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
  returnFocusTo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (created: WebhookSecret) => void;
  /** The control focus goes back to when the form is dismissed. */
  returnFocusTo?: RefObject<HTMLElement | null>;
}) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [eventTypesText, setEventTypesText] = useState("");
  const [errors, setErrors] = useState<WebhookFieldErrors>({});
  const [failure, setFailure] = useState<string>();
  const [pending, setPending] = useState(false);
  const urlInput = useRef<HTMLInputElement>(null);
  const eventTypesInput = useRef<HTMLTextAreaElement>(null);
  // The first invalid field, focused after the render that attaches its error.
  const pendingFocus = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  /** Shows field errors and moves focus to the first invalid field, so screen readers announce it. */
  const showErrors = (found: WebhookFieldErrors) => {
    pendingFocus.current =
      found.url !== undefined
        ? urlInput.current
        : found.eventTypes !== undefined
          ? eventTypesInput.current
          : null;
    setErrors(found);
  };
  useEffect(() => {
    pendingFocus.current?.focus();
    pendingFocus.current = null;
  });
  const reset = () => {
    setUrl("");
    setDescription("");
    setEventTypesText("");
    setErrors({});
    setFailure(undefined);
  };
  /**
   * Sends the subscription. Not a TanStack mutation: its answer holds the
   * secret, which must not stay in the mutation cache; and without an
   * `Idempotency-Key`, so the platform keeps no copy of the answer for
   * replays. One request at a time; the dialog stays open until it settles.
   */
  const create = async (input: { url: string; description: string; eventTypes: string[] }) => {
    setPending(true);
    try {
      const created = await client.webhookSubscriptions
        .create({
          url: input.url,
          eventTypes: input.eventTypes,
          ...(input.description === "" ? {} : { description: input.description }),
        })
        .then(valueOrThrow);
      void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "webhookSubscriptions") });
      reset();
      onCreated(created);
    } catch (error) {
      const fields = fieldErrorsOf(error, input.eventTypes, i18n);
      if (fields === undefined) setFailure(error instanceof Error ? error.message : String(error));
      else showErrors(fields);
    } finally {
      setPending(false);
    }
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const eventTypes = eventTypesOf(eventTypesText);
    const found: { url?: string; eventTypes?: string } = {};
    if (!isWebUrl(url.trim())) found.url = i18n.t("webhooks.form.urlInvalid");
    if (eventTypes.length === 0) found.eventTypes = i18n.t("webhooks.form.eventTypesMissing");
    setFailure(undefined);
    showErrors(found);
    if (found.url !== undefined || found.eventTypes !== undefined) return;
    void create({ url: url.trim(), description: description.trim(), eventTypes });
  };
  /** Closes the form, never while the platform has not answered (its secret would be lost). */
  const close = (next: boolean) => {
    if (next || pending) return;
    reset();
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        closeLabel={i18n.t("webhooks.form.cancel")}
        onCloseAutoFocus={(event) => {
          const target = returnFocusTo?.current;
          if (target !== null && target !== undefined && target.isConnected) {
            event.preventDefault();
            target.focus();
          }
        }}
      >
        <form noValidate onSubmit={submit} className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle>{i18n.t("webhooks.form.title")}</DialogTitle>
            <DialogDescription>{i18n.t("webhooks.form.description")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            {failure !== undefined && (
              <Alert tone="danger" role="alert" title={i18n.t("webhooks.form.failed")}>
                {failure}
              </Alert>
            )}
            <Field
              label={i18n.t("webhooks.form.url")}
              description={i18n.t("webhooks.form.urlDescription")}
              error={errors.url}
              required
            >
              <Input
                ref={urlInput}
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder={i18n.t("webhooks.form.urlPlaceholder")}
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
                ref={eventTypesInput}
                rows={3}
                className="font-mono"
                placeholder={i18n.t("webhooks.form.eventTypesPlaceholder")}
                spellCheck={false}
                value={eventTypesText}
                onChange={(event) => setEventTypesText(event.target.value)}
              />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="secondary" disabled={pending} onClick={() => close(false)}>
              {i18n.t("webhooks.form.cancel")}
            </Button>
            <Button type="submit" variant="primary" isLoading={pending}>
              {i18n.t("webhooks.form.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
