import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IStatusReasonProps } from "../interfaces/IStatusReasonProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * Why the platform keeps a product or a customer service off, on a line of
 * its own; the platform says it in English.
 *
 * @param props The reason.
 * @returns The reason.
 */
export function StatusReason({ reason }: IStatusReasonProps): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  return (
    <span className="block">
      {t.fixed("statusReason")} <span lang={i18n.language === "en" ? undefined : "en"}>{reason}</span>
    </span>
  );
}
