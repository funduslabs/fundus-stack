import { Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderFieldsProps } from "../interfaces/IIdentityProviderFieldsProps.ts";
import { draftInputOf } from "../services/draftInputOf.ts";

/**
 * The client of the organization at the provider: its ID, and its secret
 * as a write-only field. A new provider needs the secret; on an existing
 * one the field starts empty and replaces the secret only when filled.
 *
 * @param props What the form holds, its errors and what takes a change.
 * @returns The fields.
 */
export function IdentityProviderClientFields(props: IIdentityProviderFieldsProps): JSX.Element {
  const t = useIdentityProvidersText();
  return (
    <>
      <Field
        label={t.fixed("formClientId")}
        problem={props.problems.clientId}
        error={props.errors.clientId}
        required
      >
        <Input autoComplete="off" spellCheck={false} {...draftInputOf(props, "clientId")} />
      </Field>
      <Field
        label={t.fixed(props.isNew ? "formClientSecret" : "formReplaceSecret")}
        description={t.fixed(props.isNew ? "formClientSecretDescription" : "formReplaceSecretDescription")}
        problem={props.problems.clientSecret}
        error={props.errors.clientSecret}
        required={props.isNew}
      >
        <Input type="password" autoComplete="new-password" {...draftInputOf(props, "clientSecret")} />
      </Field>
    </>
  );
}
