/**
 * Look of the row of a deactivated user: thin diagonal stripes over its background. They are drawn
 * as a tile of whole pixels with a line from corner to corner, so that every stripe looks the same.
 */
export const DEACTIVATED_ROW_CLASSES =
  "bg-[linear-gradient(-45deg,var(--fui-row-stripe)_0_0.5px,transparent_0.5px_calc(50%_-_0.5px),var(--fui-row-stripe)_calc(50%_-_0.5px)_calc(50%_+_0.5px),transparent_calc(50%_+_0.5px)_calc(100%_-_0.5px),var(--fui-row-stripe)_calc(100%_-_0.5px))] bg-[length:10px_10px]";
