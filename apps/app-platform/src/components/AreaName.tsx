import type { JSX } from "react";
import { useAreaName } from "../hooks/useAreaName.ts";

/**
 * The area's name as text, e.g. the title of the mobile navigation drawer.
 *
 * @returns The name.
 */
export function AreaName(): JSX.Element {
  return <>{useAreaName()}</>;
}
