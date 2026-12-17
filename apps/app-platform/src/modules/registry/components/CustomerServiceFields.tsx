import { Field, Input } from "@fundusstack/ui";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceFieldsProps } from "../interfaces/ICustomerServiceFieldsProps.ts";
import { CertificateAuthorityField } from "./CertificateAuthorityField.tsx";
import { SlugField } from "./SlugField.tsx";

/**
 * The fields of a customer service: the slug (only when registering), the
 * name, the URL and the certificate authority of its server.
 *
 * @param props The form, its errors and what happens on a change.
 * @returns The fields.
 */
export function CustomerServiceFields({
  draft,
  errors,
  isNew,
  onChange,
}: ICustomerServiceFieldsProps): JSX.Element {
  const t = useRegistryText();
  return (
    <>
      {isNew && <SlugField draft={draft} error={errors.slug} onChange={onChange} />}
      <Field label={t("name")} description={t("nameDescription")}>
        <Input
          maxLength={100}
          value={draft.name}
          onChange={(event) => onChange({ ...draft, name: event.target.value })}
        />
      </Field>
      <Field label={t("url")} description={t("urlDescription")} error={errors.url} required>
        <Input
          type="url"
          inputMode="url"
          autoComplete="off"
          value={draft.url}
          onChange={(event) => onChange({ ...draft, url: event.target.value })}
        />
      </Field>
      <CertificateAuthorityField draft={draft} error={errors.certificateAuthority} onChange={onChange} />
    </>
  );
}
