import type { JSX } from "react";
import { useIsScrolledAway } from "../hooks/useIsScrolledAway.ts";
import type { IPageHeaderBackBarProps } from "../interfaces/IPageHeaderBackBarProps.ts";
import { PageBackBar } from "./PageBackBar.tsx";

/**
 * The back bar of a `PageHeader`, which names the page once its heading has scrolled away.
 *
 * @param props See {@link IPageHeaderBackBarProps}.
 * @returns The bar.
 */
export function PageHeaderBackBar({ back, title, heading }: IPageHeaderBackBarProps): JSX.Element {
  const isHeadingAway = useIsScrolledAway(heading);
  return <PageBackBar {...back} title={isHeadingAway ? title : undefined} />;
}
