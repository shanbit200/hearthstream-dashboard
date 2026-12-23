import { Dimensions, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Width of the side navigation on tablets, before any safe area. */
export const RAIL_WIDTH = 96;

const between = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/**
 * How much room the app has. `tablet` turns on the side navigation and the
 * larger layouts. A phone stays a phone when the player turns it sideways, and
 * a tablet uses the phone layout while its window is phone-sized.
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const screen = Dimensions.get("screen");
  const bigScreen = Math.min(screen.width, screen.height) >= 600;
  const tablet = bigScreen && width >= 600;
  const wide = tablet && width >= 840 && width > height;
  const gutter = !tablet ? 20 : wide ? 32 : 28;
  /** Space between the side margins of a screen. */
  const content = width - insets.right - 2 * gutter - (tablet ? RAIL_WIDTH + insets.left : insets.left);
  return {
    width,
    height,
    /** The device can be used either way up. */
    rotates: bigScreen,
    tablet,
    /** A tablet held sideways, with room for two columns. */
    wide,
    gutter,
    content,
    /** Columns for small cards, large cards, and picture-beside-text rows. */
    cards: between(Math.floor(content / 250), 2, 4),
    bigCards: between(Math.floor(content / 320), 2, 4),
    rows: between(Math.floor(content / 300), 1, 3),
  };
}
