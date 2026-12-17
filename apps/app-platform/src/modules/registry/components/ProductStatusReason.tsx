import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IProductStatusReasonProps } from "../interfaces/IProductStatusReasonProps.ts";

/**
 * Why the platform keeps a product off, on a line of its own; the platform
 * says it in English.
 *
 * @param props The reason.
 * @returns The reason.
 */
export function ProductStatusReason({ reason }: IProductStatusReasonProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <span className="block">
      {i18n.t("productOverview.cannotLoad.reason")}{" "}
      <span lang={i18n.language === "en" ? undefined : "en"}>{reason}</span>
    </span>
  );
}
