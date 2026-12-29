import { ExternalLink } from "lucide-react";
import { type JSX, useId } from "react";
import { Input } from "../../components/components/Input.tsx";
import { Link } from "../../components/components/Link.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IUrlAddressProps } from "../interfaces/IUrlAddressProps.ts";

/**
 * The URL of an address in a `UrlControl`, which can be read and copied but
 * not edited, with the link to where the address is managed.
 *
 * @param props See {@link IUrlAddressProps}.
 * @returns The URL.
 */
export function UrlAddress({ value, manageHref, disabled }: IUrlAddressProps): JSX.Element {
  const t = useUiTranslation();
  // An id of its own: the label of the field belongs to the list of addresses.
  const id = useId();
  return (
    <Input
      id={id}
      readOnly
      className="bg-surface-sunken"
      required={false}
      aria-invalid={false}
      aria-label={t("urlControl.url")}
      disabled={disabled}
      value={value}
      trailing={
        manageHref !== undefined && (
          <Link
            href={manageHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm"
          >
            {t.fixed("urlControl.manage")}
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </Link>
        )
      }
    />
  );
}
