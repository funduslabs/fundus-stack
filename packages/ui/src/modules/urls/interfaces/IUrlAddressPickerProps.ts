import type { Ref } from "react";
import type { IUrlControlProps } from "./IUrlControlProps.ts";

/** Props of `UrlAddressPicker`. */
export interface IUrlAddressPickerProps extends Pick<
  IUrlControlProps,
  "value" | "addresses" | "addressUrl" | "onAddressSelect" | "manageHref" | "problem" | "disabled"
> {
  /** The button that opens the list. */
  readonly ref: Ref<HTMLButtonElement>;
}
