/** Props of `AddNameStep`. */
export interface IAddNameStepProps {
  /** The name typed so far. */
  readonly name: string;
  /** Takes the name after every change. */
  readonly onNameChange: (name: string) => void;
  /** Adds the app under the name. */
  readonly onSubmit: () => void;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Why the app could not be added. */
  readonly error: Error | null;
}
