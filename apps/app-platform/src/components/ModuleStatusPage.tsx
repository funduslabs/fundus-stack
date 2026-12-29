import { SupportButton } from "@fundusstack/module-sdk";
import { Button, EmptyState, Page, Spinner } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import { CircleOff, TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IHostTextKey } from "../interfaces/IHostTextKey.ts";
import type { IModuleStatusPageProps } from "../interfaces/IModuleStatusPageProps.ts";

/**
 * What `/<slug>/…` shows for a module whose pages cannot be shown (yet):
 * a loading state while it loads, and a page that says so when it is
 * unavailable (it did not arrive in time, or a file of it is gone, which a
 * reload may fix) or defective (it failed a check of the platform). The
 * reason is for the administration, not for every user, who can ask for help
 * when the installation offers it. A local module
 * that does not answer says what the developer can check.
 *
 * @param props The module and how far the host got with it.
 * @returns The page.
 */
export function ModuleStatusPage({ module, status }: IModuleStatusPageProps): JSX.Element {
  const { i18n } = useHost();
  if (status === "loading" || status === "ready") {
    return (
      <Page>
        <h1 className="sr-only">{i18n.t("module.loadingTitle", { module: module.name })}</h1>
        <div className="flex justify-center py-16 text-2xl text-fg-muted">
          <Spinner label={i18n.t("common.loading")} />
        </div>
      </Page>
    );
  }
  const isDefective = status === "defective";
  const title = i18n.t(isDefective ? "module.defectiveTitle" : "module.unavailableTitle", {
    module: module.name,
  });
  return (
    <Page>
      <h1 className="sr-only">{title}</h1>
      <EmptyState
        icon={isDefective ? <TriangleAlert /> : <CircleOff />}
        title={title}
        description={i18n.fixed(descriptionKeyOf(module, isDefective))}
        actions={
          <>
            {!isDefective && (
              <Button variant="primary" onClick={() => location.reload()}>
                {i18n.fixed("module.reload")}
              </Button>
            )}
            <Button asChild variant="secondary">
              <Link to="/">{i18n.fixed("module.backHome")}</Link>
            </Button>
            {module.localUrl === undefined && <SupportButton variant="ghost" subject={title} />}
          </>
        }
      />
    </Page>
  );
}

/** The text under the title: what failed, and for an unavailable local module what to check. */
function descriptionKeyOf(module: IModuleStatusPageProps["module"], isDefective: boolean): IHostTextKey {
  if (isDefective) return "module.defectiveDescription";
  return module.localUrl === undefined
    ? "module.unavailableDescription"
    : "localModules.unavailableDescription";
}
