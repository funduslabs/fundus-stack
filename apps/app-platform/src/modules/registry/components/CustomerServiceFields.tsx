import { UrlField } from "@fundusstack/module-sdk";
import { Field, Input } from "@fundusstack/module-sdk/components";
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
  problems,
  errors,
  isNew,
  onChange,
}: ICustomerServiceFieldsProps): JSX.Element {
  const t = useRegistryText();
  function handleUrlChange(url: string): void {
    onChange({ ...draft, url });
  }
  return (
    <>
      {isNew && <SlugField draft={draft} problem={problems.slug} error={errors.slug} onChange={onChange} />}
      <Field label={t.fixed("name")} description={t.fixed("nameDescription")}>
        <Input
          maxLength={100}
          value={draft.name}
          onChange={(event) => onChange({ ...draft, name: event.target.value })}
        />
      </Field>
      <Field
        label={t.fixed("url")}
        description={t.fixed("urlDescription")}
        problem={problems.url}
        error={errors.url}
        required
      >
        <UrlField value={draft.url} onChange={handleUrlChange} />
      </Field>
      <CertificateAuthorityField
        draft={draft}
        problem={problems.certificateAuthority}
        error={errors.certificateAuthority}
        onChange={onChange}
      />
    </>
  );
}
