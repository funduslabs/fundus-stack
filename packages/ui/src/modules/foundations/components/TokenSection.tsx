import type { JSX } from "react";
import type { ITokenSectionProps } from "../interfaces/ITokenSectionProps.ts";

/**
 * A group of design tokens on the foundations pages of Storybook.
 *
 * @param props See {@link ITokenSectionProps}.
 * @returns The group, with its title and description above the tokens.
 */
export function TokenSection({ title, description, children }: ITokenSectionProps): JSX.Element {
  return (
    <section className="mb-10">
      <h2 className="text-lg font-display font-medium tracking-display">{title}</h2>
      <p className="mb-4 text-base text-fg-muted">{description}</p>
      {children}
    </section>
  );
}
