import { UrlControl } from "../../urlControls/components/UrlControl.tsx";
import type { JSX } from "react";
import { useUrlField } from "../hooks/useUrlField.ts";
import type { IUrlFieldProps } from "../interfaces/IUrlFieldProps.ts";

/**
 * The field for the URL of a customer's system, wherever the host or a
 * product needs one. People enter a custom URL or, when a module provides a
 * plugin of `platformUrlSources`, choose one of its addresses. The value is
 * always the plain URL, in which the field recognises an address again:
 *
 * ```tsx
 * <Field label="URL" required>
 *   <UrlField value={url} onChange={setUrl} />
 * </Field>
 * ```
 *
 * It needs the platform object and a `QueryClientProvider`, which the host
 * gives every page.
 *
 * @param props See {@link IUrlFieldProps}.
 * @returns The input, and the switch to the sources when there are any.
 */
export function UrlField(props: IUrlFieldProps): JSX.Element {
  const { ref, value, onChange, placeholder, disabled, required } = props;
  const { sources, source, address, problem, handleValueChange, handleSourceChange } = useUrlField(props);
  return (
    <UrlControl
      ref={ref}
      value={value}
      onValueChange={handleValueChange}
      sources={sources}
      sourceId={source?.id ?? null}
      onSourceChange={handleSourceChange}
      addresses={source?.addresses ?? []}
      addressUrl={address?.url ?? null}
      onAddressSelect={onChange}
      manageHref={address?.managePath}
      problem={problem}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
    />
  );
}
