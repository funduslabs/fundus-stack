import { Logo } from "@fundusstack/module-sdk/components";
import { ChevronDown } from "lucide-react";
import type { JSX } from "react";
import { useAreaName } from "../../../hooks/useAreaName.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { ILogoInNavigationProps } from "../interfaces/ILogoInNavigationProps.ts";

/**
 * The top left of the console with a chosen file as the logo, as large as
 * the navigation shows it. A picture only: nothing in it can be used.
 *
 * @param props The file and the theme of the console.
 * @returns The picture.
 */
export function LogoInNavigation({ file, theme }: ILogoInNavigationProps): JSX.Element {
  const { i18n, session } = useHost();
  const area = useAreaName();
  const { name } = session.tenant;
  return (
    <div
      aria-hidden="true"
      data-theme={theme}
      className="overflow-hidden rounded-md border border-border bg-canvas text-fg select-none"
    >
      <div className="rule-b flex h-12 items-center gap-2 px-4 text-base">
        <Logo name={name} src={file} size="md" isDecorative />
        <span className="min-w-0 truncate font-semibold">{name}</span>
        <span className="text-fg-subtle">{i18n.fixed("shell.separator")}</span>
        <span className="shrink-0">{area}</span>
        <ChevronDown className="-ml-1 size-3.5 shrink-0 text-fg-subtle" />
      </div>
      <div className="flex h-16">
        <div className="flex w-36 shrink-0 flex-col gap-3 border-r border-border p-4">
          <span className="h-2 w-20 rounded-sm bg-border" />
          <span className="h-2 w-14 rounded-sm bg-border" />
        </div>
        <div className="flex flex-1 flex-col gap-3 bg-surface p-4">
          <span className="h-2 w-28 rounded-sm bg-border" />
          <span className="h-2 w-44 rounded-sm bg-border-subtle" />
        </div>
      </div>
    </div>
  );
}
