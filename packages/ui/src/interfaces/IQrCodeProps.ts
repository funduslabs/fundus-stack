import { type ComponentProps } from "react";

export interface IQrCodeProps extends Omit<ComponentProps<"svg">, "children" | "viewBox" | "role"> {
  /** The text to encode, e.g. an `otpauth://` URI. */
  value: string;
  /** Describes the code for screen readers, e.g. "QR code for your authenticator app". */
  label: string;
}
