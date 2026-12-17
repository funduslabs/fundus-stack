import { platformHomeWidgets, usePlugin } from "@fundusstack/module-sdk";
import { Fragment, type JSX } from "react";

/**
 * The cards of the plugins of `platform.home.widgets` on the overview, or
 * nothing without one.
 *
 * @returns The cards, or `null`.
 */
export function HomeWidgets(): JSX.Element | null {
  const widgets = usePlugin(platformHomeWidgets);
  if (widgets.length === 0) return null;
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2" data-extension-point={platformHomeWidgets.id}>
      {widgets.map(({ key, Component }) => (
        <Fragment key={key}>
          <Component />
        </Fragment>
      ))}
    </div>
  );
}
