/** Props of {@link CallsChartBars}. */
export interface ICallsChartBarsProps {
  /** Tool calls per hour, oldest first. */
  readonly calls: readonly number[];
  /** The highest number of calls in an hour. */
  readonly max: number;
}
