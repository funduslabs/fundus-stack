import { Button, EmptyState, Page } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import { MapPinOff } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";

/**
 * Any path no route matches, products the user may not use among them.
 *
 * @returns The page.
 */
export function NotFoundPage(): JSX.Element {
  const { i18n } = useHost();
  return (
    <Page>
      <h1 className="sr-only">{i18n.t("notFound.title")}</h1>
      <EmptyState
        icon={<MapPinOff />}
        title={i18n.t("notFound.title")}
        description={i18n.t("notFound.description")}
        actions={
          <Button asChild variant="secondary">
            <Link to="/">{i18n.t("module.backHome")}</Link>
          </Button>
        }
      />
    </Page>
  );
}
