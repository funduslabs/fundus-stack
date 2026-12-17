/** Props of `SubteamsSwitch`. */
export interface ISubteamsSwitchProps {
  /** Whether the assignment also reaches the members of every subteam. */
  readonly checked: boolean;
  /** Changes it. */
  readonly onCheckedChange: (checked: boolean) => void;
}
