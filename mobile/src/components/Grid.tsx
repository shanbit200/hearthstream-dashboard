import { Children, type ReactNode } from "react";
import { View } from "react-native";

/** Equal columns that wrap onto new rows. */
export function Grid({ columns, gap = 22, rowGap = gap, children }: { columns: number; gap?: number; rowGap?: number; children: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -gap / 2, rowGap }}>
      {Children.map(children, (child) => (
        // Rounded down so the last column is never pushed onto the next row.
        <View style={{ width: `${Math.floor(10000 / columns) / 100}%`, paddingHorizontal: gap / 2 }}>{child}</View>
      ))}
    </View>
  );
}
