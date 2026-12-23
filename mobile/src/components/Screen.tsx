import { useState, type ReactNode } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLayout } from "@/lib/layout";
import { useLibraryState, type Library } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { Button, Message } from "./ui";

/**
 * A scrolling tab screen with pull-to-refresh. Shows loading and connection
 * problems until the library is there, then hands it to the screen.
 */
export function LibraryScreen({ children, bleedTop }: { children: (library: Library) => ReactNode; bleedTop?: boolean }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { tablet, gutter } = useLayout();
  const { library, error, refreshing, refresh } = useLibraryState();
  // Once content reaches the clock and battery icons, put a solid strip behind them.
  const [covered, setCovered] = useState(false);
  const coverAt = bleedTop ? 180 : 8;

  if (!library) {
    return (
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: t.bg }}>
        {error && !refreshing ? (
          <Message title="Can't load your library" body={error}>
            <Button label="Try again" onPress={refresh} />
          </Message>
        ) : (
          <ActivityIndicator size="large" color={t.accent} accessibilityLabel="Loading your library" />
        )}
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView
        onScroll={(e) => setCovered(e.nativeEvent.contentOffset.y > coverAt)}
        scrollEventThrottle={32}
        contentContainerStyle={{ 
          paddingTop: bleedTop ? 0 : insets.top + (tablet ? 24 : 14),
          paddingLeft: gutter,
          paddingRight: gutter + (tablet ? insets.right : 0),
          // Without a tab bar below, keep clear of the system navigation.
          paddingBottom: tablet ? insets.bottom + 32 : 28,
        }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={t.accent} colors={[t.accent]} progressBackgroundColor={t.panel} progressViewOffset={insets.top} />}
      >
        {children(library)}
      </ScrollView>
      {covered && <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height: insets.top, backgroundColor: t.bg }} />}
    </View>
  );
}
