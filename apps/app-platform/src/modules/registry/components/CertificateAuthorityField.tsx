import { Field, Textarea } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IDraftFieldProps } from "../interfaces/IDraftFieldProps.ts";

/**
 * The PEM of the authority of the server's certificate.
 *
 * @param props The form, the field's error and what happens on a change.
 * @returns The field.
 */
export function CertificateAuthorityField({
  draft,
  problem,
  error,
  onChange,
}: IDraftFieldProps): JSX.Element {
  const t = useRegistryText();
  return (
    <Field
      label={t.fixed("certificateAuthority")}
      description={t.fixed("certificateAuthorityDescription")}
      problem={problem}
      error={error}
      required
    >
      <Textarea
        rows={6}
        className="font-mono"
        spellCheck={false}
        value={draft.certificateAuthority}
        onChange={(event) => onChange({ ...draft, certificateAuthority: event.target.value })}
      />
    </Field>
  );
}
