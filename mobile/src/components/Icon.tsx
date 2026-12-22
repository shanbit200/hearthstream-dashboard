import Svg, { Path } from "react-native-svg";

const PATHS = {
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  search: "M17.500 11a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0zM16 16l4.500 4.500",
  heart: "M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z",
  user: "M16 8.500a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4.500 20.500c1-4 4-5.800 7.500-5.800s6.500 1.800 7.500 5.800",
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  clock: "M20.500 12a8.500 8.500 0 1 1-17 0 8.500 8.500 0 0 1 17 0zM12 7v5l3.500 2",
  out: "M14 4H5v16h9M10 12h10M16.500 8.500L20 12l-3.500 3.500",
  trash: "M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13",
  lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
  back10: "M5 5v5h5M5.500 10A7.500 7.500 0 1 1 4.500 14",
  forward10: "M19 5v5h-5M18.500 10A7.500 7.500 0 1 0 19.500 14",
  shrink: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
  play: "M7 4.500v15l12.500-7.500z",
  pause: "M6 4.500h4.200v15H6zM13.800 4.500H18v15h-4.200z",
} as const;

export type IconName = keyof typeof PATHS;

/** Decorative: the button or link around it carries the label. */
export function Icon({ name, color, size = 24, filled, weight = 1.8 }: { name: IconName; color: string; size?: number; filled?: boolean; weight?: number }) {
  const solid = filled || name === "play" || name === "pause";
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={PATHS[name]} fill={solid ? color : "none"} stroke={color} strokeWidth={solid ? 0.6 : weight} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
