import { createRoot } from "react-dom/client";
import { DevHost } from "../components/DevHost.tsx";
import type { IDevHostProps } from "../interfaces/IDevHostProps.ts";

/**
 * Renders the development host of a module into `element`: the entry of the
 * page the build preset serves on `pnpm dev`.
 * @param element Where the development host renders.
 * @param props The slug and the `load` of the module.
 */
export function mountDevHost(element: Element, props: IDevHostProps): void {
  createRoot(element).render(<DevHost {...props} />);
}
