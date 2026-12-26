import { type LucideProps } from "lucide-react";

/** Props of {@link NavigationIcon}. */
export interface INavigationIconProps extends Omit<LucideProps, "ref"> {
  /** A name of the icon set; an unknown name shows a neutral circle. */
  readonly name: string;
}
