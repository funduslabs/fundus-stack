import { Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderFieldsProps } from "../interfaces/IIdentityProviderFieldsProps.ts";
import { draftInputOf } from "../services/draftInputOf.ts";

/**
 * The scopes and the email domains of an identity provider.
 *
 * @param props What the form holds, its errors and what takes a change.
 * @returns The two fields.
 */
export function IdentityProviderScopeFields(props: IIdentityProviderFieldsProps): JSX.Element {
  const t = useIdentityProvidersText();
  return (
    <>
      <Field
        label={t.fixed("formScopes")}
        description={t.fixed("formScopesDescription")}
        problem={props.problems.scopesText}
        error={props.errors.scopesText}
      >
        <Input autoComplete="off" spellCheck={false} {...draftInputOf(props, "scopesText")} />
      </Field>
      <Field
        label={t.fixed("formEmailDomains")}
        description={t.fixed("formEmailDomainsDescription")}
        problem={props.problems.emailDomainsText}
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
