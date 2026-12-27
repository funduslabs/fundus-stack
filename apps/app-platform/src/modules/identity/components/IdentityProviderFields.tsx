import { Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderFieldsProps } from "../interfaces/IIdentityProviderFieldsProps.ts";
import { draftInputOf } from "../services/draftInputOf.ts";
import { IdentityProviderClientFields } from "./IdentityProviderClientFields.tsx";

/**
 * The fields of an identity provider: name, issuer, client ID and secret,
 * scopes and email domains.
 *
 * @param props What the form holds, its errors and what takes a change.
 * @returns The fields.
 */
export function IdentityProviderFields(props: IIdentityProviderFieldsProps): JSX.Element {
  const t = useIdentityProvidersText();
  return (
    <>
      <Field label={t("formName")} description={t("formNameDescription")} error={props.errors.name} required>
        <Input maxLength={100} {...draftInputOf(props, "name")} />
      </Field>
      <Field
        label={t("formIssuer")}
        description={t("formIssuerDescription")}
        error={props.errors.issuer}
        required
      >
        <Input
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder={t("formIssuerPlaceholder")}
          {...draftInputOf(props, "issuer")}
        />
      </Field>
      <IdentityProviderClientFields {...props} />
      <Field label={t("formScopes")} description={t("formScopesDescription")} error={props.errors.scopesText}>
        <Input autoComplete="off" spellCheck={false} {...draftInputOf(props, "scopesText")} />
      </Field>
      <Field
        label={t("formEmailDomains")}
        description={t("formEmailDomainsDescription")}
        error={props.errors.emailDomainsText}
      >
        <Input
          autoComplete="off"
          spellCheck={false}
          placeholder={t("formEmailDomainsPlaceholder")}
          {...draftInputOf(props, "emailDomainsText")}
        />
      </Field>
    </>
  );
}
