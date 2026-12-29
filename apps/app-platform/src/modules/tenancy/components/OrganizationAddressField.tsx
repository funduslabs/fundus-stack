import { CopyButton, Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { IOrganizationAddressFieldProps } from "../interfaces/IOrganizationAddressFieldProps.ts";
import { organizationAddressOf } from "../services/organizationAddressOf.ts";
import { OrganizationAddressInfo } from "./OrganizationAddressInfo.tsx";

/**
 * The address the members sign in at, read-only: the organization's own
 * part, the domain it shares with others at the end of the field, and a
 * button that copies the whole address.
 *
 * @param props The host and the shared domain.
 * @returns The field.
 */
export function OrganizationAddressField({ host, baseDomain }: IOrganizationAddressFieldProps): JSX.Element {
  const t = useTenancyText();
  const { own, shared } = organizationAddressOf(host, baseDomain);
  const trailing = (
    <span className="flex items-center gap-1.5">
      {shared}
      <CopyButton
        value={`${globalThis.location.protocol}//${host}`}
        label={t("addressCopy")}
        className="-mr-1.5 size-7"
      />
    </span>
  );
  return (
    <Field
      label={t.fixed("addressLabel")}
      description={t.fixed("addressDescription")}
      info={<OrganizationAddressInfo />}
    >
      <Input value={own} trailing={trailing} readOnly />
    </Field>
  );
}
