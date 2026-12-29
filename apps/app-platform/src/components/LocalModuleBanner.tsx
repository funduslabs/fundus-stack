import { AppShellBanner, Button, Code } from "@fundusstack/module-sdk/components";
import { Fragment, type JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useSwitchOffLocalModules } from "../hooks/useSwitchOffLocalModules.ts";

/**
 * Says on every page that the page loaded local modules, which ones and
 * from where, with the button that switches them off; nothing without one.
 *
 * @returns The banner, or nothing.
 */
export function LocalModuleBanner(): JSX.Element | null {
  const { i18n, localModules } = useHost();
  const switchOff = useSwitchOffLocalModules();
  if (localModules.length === 0) return null;
  return (
    <AppShellBanner
      actions={
        <Button
          size="sm"
          variant="secondary"
          isLoading={switchOff.isPending}
          onClick={() => switchOff.mutate()}
        >
          {i18n.fixed("localModules.switchOff")}
        </Button>
      }
    >
      {i18n.fixed("localModules.banner")}{" "}
      {localModules.map(({ id, slug, url }, index) => (
        <Fragment key={id}>
          {index > 0 && ", "}
          <Code>{slug}</Code> {i18n.t("localModules.from", { url })}
        </Fragment>
      ))}
    </AppShellBanner>
  );
}
