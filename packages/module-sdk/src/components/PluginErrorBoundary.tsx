import { Component, type ReactNode } from "react";

/** The props of `PluginErrorBoundary`. */
export interface IPluginErrorBoundaryProps {
  /** What is shown instead of a plugin that crashed. */
  readonly fallback: ReactNode;
  /** The plugin. */
  readonly children?: ReactNode;
}

/** The state of `PluginErrorBoundary`. */
interface IPluginErrorBoundaryState {
  /** Whether the plugin crashed. */
  readonly hasFailed: boolean;
}

/** Keeps a plugin that crashes to its own place. */
export class PluginErrorBoundary extends Component<IPluginErrorBoundaryProps, IPluginErrorBoundaryState> {
  override state: IPluginErrorBoundaryState = { hasFailed: false };

  /**
   * Shows the fallback after an error.
   * @returns The new state.
   */
  static getDerivedStateFromError(): IPluginErrorBoundaryState {
    return { hasFailed: true };
  }

  override render(): ReactNode {
    return this.state.hasFailed ? this.props.fallback : this.props.children;
  }
}
