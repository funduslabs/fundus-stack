import type { ReactNode } from "react";
import type { ISupportRequest } from "../../../interfaces/ISupportRequest.ts";
import type { IButtonProps } from "../../components/interfaces/IButtonProps.ts";

/** Props of {@link SupportButton}: what the request starts with, and how the button looks. */
export interface ISupportButtonProps
  extends ISupportRequest, Pick<IButtonProps, "variant" | "size" | "className"> {
  /** The label; "Contact Support" in the language of the page by default. */
  readonly children?: ReactNode;
}
