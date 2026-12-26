import type { ILocalModule } from "@fundusstack/platform-sdk";
import { Badge, Code, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { LocalModuleActions } from "../components/LocalModuleActions.tsx";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the user's local modules: the slug, the address, whether
 * it is on, and the buttons to switch it or remove it.
 *
 * @returns The columns.
 */
export function useLocalModuleColumns(): IDataTableColumn<ILocalModule>[] {
  const t = useRegistryText();
  return [
    { id: "slug", header: t("columnSlug"), cell: (module) => <Code>{module.slug}</Code> },
    { id: "url", header: t("localModulesColumnUrl"), cell: (module) => <Code>{module.url}</Code> },
    {
      id: "state",
      header: t("columnStatus"),
      cell: (module) =>
        module.isEnabled === false ? (
          <Badge tone="neutral" hasDot>
            {t("modulesStateOff")}
          </Badge>
        ) : (
          <Badge tone="success" hasDot>
            {t("modulesStateActive")}
          </Badge>
        ),
    },
    {
      id: "actions",
      header: <span className="sr-only">{t("localModulesColumnActions")}</span>,
      cell: (module) => <LocalModuleActions module={module} />,
    },
  ];
}
