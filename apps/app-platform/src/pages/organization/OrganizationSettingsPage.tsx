import {
  Alert,
  Button,
  Field,
  Fieldset,
  Input,
  Page,
  PageHeader,
  PageSection,
  RadioGroup,
  RadioGroupItem,
  Skeleton,
  Switch,
  toast,
} from "@fundusstack/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { errorText } from "../../services/errorText.ts";
import type { IReadDocument } from "../../interfaces/IReadDocument.ts";
import { readDocument } from "../../services/readDocument.ts";
import { writeDocument } from "../../services/writeDocument.ts";
import { useScopedQueryKey } from "../../hooks/useScopedQueryKey.ts";
import { useHost } from "../../hooks/useHost.ts";

/** The attributes of `GET /organization` this page reads and changes. */
interface OrganizationAttributes {
  readonly name: string;
  readonly host: string;
  readonly defaultLocale: "en" | "de";
  readonly settings?: { readonly security?: { readonly mfaRequired?: boolean } };
}

/** What the form edits. */
interface OrganizationForm {
  readonly name: string;
  readonly defaultLocale: "en" | "de";
  readonly mfaRequired: boolean;
}

const ORGANIZATION = "/api/platform/v1/organization";

/**
 * The organisation's name, default language and whether everyone who
 * signs in with an email code needs an authenticator app. Every member
 * reads them; only `platform.manage_organization` changes them, else the
 * form is read-only. Saving sends the `ETag` read, so a change made
 * meanwhile is reported instead of overwritten.
 */
export function OrganizationSettingsPage() {
  const { i18n, fetch } = useHost();
  const key = useScopedQueryKey();
  const organization = useQuery({
    queryKey: key("organization"),
    queryFn: ({ signal }) => readDocument<OrganizationAttributes>(fetch, ORGANIZATION, signal),
    // Read once: a background refetch would start the form again and drop a draft.
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
  });
  return (
    <Page>
      <PageHeader title={i18n.t("organization.title")} />
      {organization.isError ? (
        <Alert tone="danger">{errorText(i18n, organization.error)}</Alert>
      ) : organization.isPending ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        // A new answer (after saving or a conflict) starts the form again from it.
        <OrganizationSettingsForm key={organization.data.etag ?? ""} organization={organization.data} />
      )}
    </Page>
  );
}

function OrganizationSettingsForm({ organization }: { organization: IReadDocument<OrganizationAttributes> }) {
  const { i18n, fetch, session } = useHost();
  const queryClient = useQueryClient();
  const key = useScopedQueryKey();
  const canEdit = session.permissions.includes("platform.manage_organization");
  const { attributes } = organization.data;
  const [form, setForm] = useState<OrganizationForm>({
    name: attributes.name,
    defaultLocale: attributes.defaultLocale,
    mfaRequired: attributes.settings?.security?.mfaRequired ?? false,
  });
  const save = useMutation({
    mutationFn: (values: OrganizationForm) =>
      writeDocument<OrganizationAttributes>(fetch, {
        method: "PATCH",
        path: ORGANIZATION,
        body: {
          data: {
            type: "organizations",
            id: organization.data.id,
            attributes: {
              name: values.name,
              defaultLocale: values.defaultLocale,
              settings: { security: { mfaRequired: values.mfaRequired } },
            },
          },
        },
        etag: organization.etag,
      }),
    onSuccess: (saved) => {
      toast(i18n.t("organization.saved"), { variant: "success" });
      if (saved !== undefined) queryClient.setQueryData(key("organization"), saved);
    },
    onError: async (error) => {
      toast(errorText(i18n, error), { variant: "error" });
      await queryClient.invalidateQueries({ queryKey: key("organization") });
    },
  });
  const name = form.name.trim();
  const changed =
    name !== attributes.name ||
    form.defaultLocale !== attributes.defaultLocale ||
    form.mfaRequired !== (attributes.settings?.security?.mfaRequired ?? false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate({ ...form, name });
  };
  return (
    <form onSubmit={submit} noValidate>
      {!canEdit && (
        <Alert tone="info" className="mb-6">
          {i18n.t("organization.readOnly")}
        </Alert>
      )}
      <PageSection
        layout="split"
        title={i18n.t("organization.general")}
        description={i18n.t("organization.generalDescription")}
      >
        <div className="flex flex-col gap-5">
          <Field
            label={i18n.t("organization.name")}
            required
            disabled={!canEdit}
            error={name === "" ? i18n.t("organization.nameRequired") : undefined}
          >
            <Input
              value={form.name}
              maxLength={120}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </Field>
          <Field
            label={i18n.t("organization.address")}
            description={i18n.t("organization.addressDescription")}
          >
            <Input value={attributes.host} readOnly />
          </Field>
          <Fieldset legend={i18n.t("organization.defaultLocale")}>
            <RadioGroup
              value={form.defaultLocale}
              disabled={!canEdit}
              aria-label={i18n.t("organization.defaultLocale")}
              onValueChange={(value) => setForm({ ...form, defaultLocale: value as "en" | "de" })}
            >
              <RadioGroupItem value="en" label={i18n.t("languages.en")} />
              <RadioGroupItem value="de" label={i18n.t("languages.de")} />
            </RadioGroup>
          </Fieldset>
        </div>
      </PageSection>
      <PageSection
        layout="split"
        title={i18n.t("organization.security")}
        description={i18n.t("organization.securityDescription")}
      >
        <Field
          label={i18n.t("organization.mfaRequired")}
          description={i18n.t("organization.mfaRequiredDescription")}
          orientation="horizontal"
          controlPlacement="end"
          disabled={!canEdit}
        >
          <Switch
            checked={form.mfaRequired}
            onCheckedChange={(checked) => setForm({ ...form, mfaRequired: checked })}
          />
        </Field>
      </PageSection>
      {canEdit && (
        <div className="flex justify-end gap-2">
          <Button type="submit" variant="primary" disabled={!changed || name === "" || save.isPending}>
            {i18n.t("organization.save")}
          </Button>
        </div>
      )}
    </form>
  );
}
