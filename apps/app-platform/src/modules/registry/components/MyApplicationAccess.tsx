import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IMyApplicationCellProps } from "../interfaces/IMyApplicationCellProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * What an application may do for the user: the products it acts as them
 * in, by the name of the product's module, and whether it signs them in.
 *
 * @param props What the user allowed the application.
 * @returns The cell's content.
 */
export function MyApplicationAccess({ attributes }: IMyApplicationCellProps): JSX.Element {
  const t = useRegistryText();
  const { modules } = useHost();
  const nameOf = (product: string): string =>
    modules.find(({ module }) => module.slug === product)?.module.name ?? product;
  const access = [
    ...attributes.access.map(({ product }) => t("myApplicationsActsIn", { product: nameOf(product) })),
    ...(attributes.signIn === null ? [] : [t("myApplicationsSignIn")]),
  ];
  return (
    <ul className="flex flex-col gap-0.5">
      {access.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
  );
}
