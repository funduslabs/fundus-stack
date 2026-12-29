import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IMyApplicationDateProps } from "../interfaces/IMyApplicationDateProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The date when the user allowed an application or it last used its
 * access, or that it never did.
 *
 * @param props The time.
 * @returns The date.
 */
export function MyApplicationDate({ timestamp }: IMyApplicationDateProps): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  if (timestamp === null) return <>{t.fixed("myApplicationsNever")}</>;
  return <>{new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }).format(new Date(timestamp))}</>;
}
