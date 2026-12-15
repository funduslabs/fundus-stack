import { usePlatform } from "@fundusstack/module-sdk";
import type { JSX } from "react/jsx-runtime";

/** The page of the sample module, with the user of the host's platform object. */
export function Page(): JSX.Element {
  const { principal, module } = usePlatform();
  return <p data-testid="module-page">{`Hello ${principal.displayName} from ${module.slug}`}</p>;
}
