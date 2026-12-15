import { usePlatform } from "@funduslabs/module-sdk";
import type { JSX } from "react/jsx-runtime";

/** The page of the sample module, with the user of the host's platform object. */
export function Page(): JSX.Element {
  const { principal, product } = usePlatform();
  return <p data-testid="module-page">{`Hello ${principal.displayName} from ${product.slug}`}</p>;
}
