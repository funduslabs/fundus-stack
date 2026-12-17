import { FundusError } from "@fundusstack/core";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import {
  Alert,
  Button,
  Combobox,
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
  toast,
} from "@fundusstack/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { expiryOf } from "../../services/expiryOf.ts";
import { isInvalidDate } from "../../services/isInvalidDate.ts";
import { errorText } from "../../services/errorText.ts";
import { useHost } from "../../providers/HostProvider.tsx";
import { invalidFieldsOf } from "../../services/invalidFieldsOf.ts";
import { useUserNames } from "./useUserNames.ts";

/**
 * Creates a service account: name, description, owner (the signed-in user
 * unless another is picked) and an optional expiry. Opens the new account.
 */
export function CreateServiceAccountDialog({
  open,
  onOpenChange,
  onCloseAutoFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where focus goes when the dialog closes. */
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const { i18n, session } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { users } = useUserNames();
  const ownUserId = session.principal.type === "user" ? session.principal.id : null;
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [ownerId, setOwnerId] = useState<string | null>(ownUserId);
  const [expiresOn, setExpiresOn] = useState("");
  const [badDate, setBadDate] = useState(false);
  // One key per submission: retrying the same form after a lost answer creates one account.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const edit =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setIdempotencyKey(crypto.randomUUID());
    };
  const create = useMutation({
    mutationFn: () =>
      client.serviceAccounts
        .create({
          name: name.trim(),
          ...(description.trim() === "" ? {} : { description: description.trim() }),
          ownerId: ownerId ?? "",
          idempotencyKey,
          ...expiryOf(expiresOn),
        })
        .then(valueOrThrow),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "serviceAccounts", "list") });
      toast(i18n.t("serviceAccounts.created", { name: created.name }), { variant: "success" });
      onOpenChange(false);
      void navigate({ to: `/organization/service-accounts/${created.id}` });
    },
  });
  const invalid = invalidFieldsOf(create.error);
  const nameTaken = create.error instanceof FundusError && create.error.code === "name_taken";
  const fieldError = (field: string) =>
    invalid.has(field) ? i18n.t(`serviceAccounts.form.invalid.${field}`) : undefined;
  const otherError = create.isError && invalid.size === 0 && !nameTaken;
  const ownerOptions = [
    ...users
      .filter((user) => user.status !== "deactivated")
      .map((user) => ({
        value: user.id,
        label: user.displayName ?? user.id,
        ...(user.email === undefined ? {} : { description: user.email, keywords: [user.email] }),
      })),
    // The signed-in user, also without `platform.view_directory`.
    ...(ownUserId === null || users.some((user) => user.id === ownUserId)
      ? []
      : [{ value: ownUserId, label: session.principal.displayName }]),
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) create.reset();
        onOpenChange(next);
      }}
    >
      <DialogContent closeLabel={i18n.t("common.close")} onCloseAutoFocus={onCloseAutoFocus}>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault();
            const invalidDate = isInvalidDate(expiresOn);
            setBadDate(invalidDate);
            if (!invalidDate) create.mutate();
          }}
        >
          <DialogHeader>
            <DialogTitle>{i18n.t("serviceAccounts.create")}</DialogTitle>
            <DialogDescription>{i18n.t("serviceAccounts.form.intro")}</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            {otherError && (
              <Alert tone="danger" role="alert">
                {errorText(i18n, create.error)}
              </Alert>
            )}
            <Field
              label={i18n.t("serviceAccounts.form.name")}
              description={i18n.t("serviceAccounts.form.nameDescription")}
              error={nameTaken ? i18n.t("errors.name_taken") : fieldError("name")}
              required
            >
              <Input
                value={name}
                onChange={(event) => edit(setName)(event.target.value)}
                maxLength={120}
                autoComplete="off"
                required
              />
            </Field>
            <Field label={i18n.t("serviceAccounts.form.description")} error={fieldError("description")}>
              <Textarea
                value={description}
                onChange={(event) => edit(setDescription)(event.target.value)}
                maxLength={500}
                rows={2}
              />
            </Field>
            <Field
              label={i18n.t("serviceAccounts.form.owner")}
              description={i18n.t("serviceAccounts.form.ownerDescription")}
              error={fieldError("owner")}
              required
            >
              <Combobox
                options={ownerOptions}
                value={ownerId}
                onValueChange={edit(setOwnerId)}
                placeholder={i18n.t("serviceAccounts.form.ownerPlaceholder")}
                searchPlaceholder={i18n.t("common.search")}
                emptyText={i18n.t("common.noResults")}
              />
            </Field>
            <Field
              label={i18n.t("serviceAccounts.form.expiresOn")}
              description={i18n.t("serviceAccounts.form.expiresOnDescription")}
              error={badDate ? i18n.t("serviceAccounts.form.invalid.expiresAt") : fieldError("expiresAt")}
            >
              <Input
                type="date"
                value={expiresOn}
                onChange={(event) => edit(setExpiresOn)(event.target.value)}
              />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              {i18n.t("common.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={name.trim() === "" || ownerId === null || create.isPending}
            >
              {i18n.t("serviceAccounts.form.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
