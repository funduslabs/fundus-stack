/** Props of `LogoSaveStep`. */
export interface ILogoSaveStepProps {
  /** The image as a data URL. */
  readonly url: string;
  /** Whether it was drawn from an SVG. */
  readonly isFromSvg: boolean;
  /** Called once the logo is saved. */
  readonly onSaved: () => void;
}
