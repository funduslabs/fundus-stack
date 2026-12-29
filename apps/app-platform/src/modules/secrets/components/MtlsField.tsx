import { Alert, Field, Link, Switch } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { CERTIFICATE_AUTHORITY_PATH } from "../../../constants/CERTIFICATE_AUTHORITY_PATH.ts";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { IMtlsFieldProps } from "../interfaces/IMtlsFieldProps.ts";

/**
 * Whether a secret source asks for a client certificate, with a note about
 * the authority that signs it. It is locked while the address needs one.
 *
 * @param props The state of the form.
 * @returns The switch and, while it is on, the note.
 */
export function MtlsField({ form }: IMtlsFieldProps): JSX.Element {
  const t = useSecretsText();
  function handleCheckedChange(isMtlsEnabled: boolean): void {
    form.change({ isMtlsEnabled });
  }
  return (
    <div className="flex flex-col gap-3">
      <Field
        orientation="horizontal"
        label={t.fixed("sourceMtls")}
        description={t.fixed(form.isMtlsRequired ? "sourceMtlsLocked" : "sourceMtlsHint")}
        disabled={form.isMtlsRequired}
      >
        <Switch checked={form.draft.isMtlsEnabled} onCheckedChange={handleCheckedChange} />
      </Field>
      {form.draft.isMtlsEnabled && (
        <Alert title={t.fixed("sourceMtlsNote")}>
          {t.fixed("sourceMtlsNoteDescription")}{" "}
          <Link asChild>
            <RouterLink to={CERTIFICATE_AUTHORITY_PATH}>{t.fixed("sourceMtlsNoteLink")}</RouterLink>
          </Link>
        </Alert>
      )}
    </div>
  );
}
