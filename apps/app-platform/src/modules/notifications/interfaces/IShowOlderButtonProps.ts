/** Props of {@link ShowOlderButton}. */
export interface IShowOlderButtonProps {
  /** Whether the next page is being read. */
  readonly isLoading: boolean;
  /** Reads the next page. */
  readonly onClick: () => void;
}
