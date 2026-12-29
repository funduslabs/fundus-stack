import { type JSX, useId } from "react";
import { Alert } from "../../components/components/Alert.tsx";
import { Combobox } from "../../components/components/Combobox.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IUrlAddressPickerProps } from "../interfaces/IUrlAddressPickerProps.ts";
import { urlAddressOptions } from "../services/urlAddressOptions.ts";
import { UrlAddress } from "./UrlAddress.tsx";

/**
 * The part of a `UrlControl` for an address of a source: the list, the URL,
 * which cannot be edited, and what is wrong with it.
 *
 * @param props See {@link IUrlAddressPickerProps}.
 * @returns The list and, once there is a URL, the URL.
 */
export function UrlAddressPicker(props: IUrlAddressPickerProps): JSX.Element {
  const { ref, value, addresses = [], addressUrl = null, onAddressSelect, manageHref, problem } = props;
  const t = useUiTranslation();
  const problemId = useId();
  function handleValueChange(url: string | null): void {
    if (url !== null) onAddressSelect?.(url);
  }
  return (
    <>
      <Combobox
        ref={ref}
        options={urlAddressOptions(addresses)}
        value={addressUrl}
        onValueChange={handleValueChange}
        placeholder={t("urlControl.choose")}
        aria-describedby={problem && problemId}
        {...(props.disabled !== undefined && { disabled: props.disabled })}
      />
      {value !== "" && <UrlAddress value={value} manageHref={manageHref} disabled={props.disabled} />}
      {problem !== undefined && (
        <Alert id={problemId} tone="warning">
          {t.fixed(`urlControl.${problem}`)}
        </Alert>
      )}
    </>
  );
}
