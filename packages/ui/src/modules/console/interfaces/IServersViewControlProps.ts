/** Props of {@link ServersViewControl}. */
export interface IServersViewControlProps {
  /** The servers shown: `all` or `attention`. */
  readonly view: string;
  /** Called with the view the user picks. */
  readonly onViewChange: (value: string) => void;
}
