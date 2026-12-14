import { usePlatform } from "@funduslabs/module-sdk";

/** The page of the sample module, with the user of the host's platform object. */
export function Page() {
  const { principal, product } = usePlatform();
  return <p data-testid="module-page">{`Hello ${principal.displayName} from ${product.slug}`}</p>;
}
