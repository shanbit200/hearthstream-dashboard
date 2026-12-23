import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useNavigationState } from "expo-router/react-navigation";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Icon } from "@/components/Icon";
import { Rail } from "@/components/Rail";
import { TabletDetails } from "@/components/TabletDetails";
import { VideoRow, playVideo } from "@/components/VideoRow";
import { Button, Cover, Heading, Message, ProgressBar, SectionHead, Txt } from "@/components/ui";
import { dateParts, length } from "@/lib/format";
import { useLayout } from "@/lib/layout";
import { useLibraryState } from "@/lib/library";
import { useTheme } from "@/lib/theme";

const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

/** On tablets the side navigation stays, with the tab this video was opened from marked. */
export default function VideoDetails() {
  const { tablet } = useLayout();
  const tab = useNavigationState((state) => {
    const tabs = state.routes.find((r) => r.name === "(tabs)")?.state;
    return tabs?.routes[tabs.index ?? 0]?.name;
  });
  if (!tablet) return <Details />;
  return (
    <View style={{ flex: 1, flexDirection: "row" }}>
      <Rail active={tab} onPick={(picked) => router.dismissTo(picked.href)} />
      <View style={{ flex: 1 }}><Details /></View>
    </View>
  );
}

function Details() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { tablet, wide } = useLayout();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { library, error } = useLibraryState();
  const v = library?.videos.find((x) => x.id === id);

  if (!v) {
    return (
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: t.bg }}>
        {library || error ? (
          <Message title="This video isn't available" body={error || "It may have been removed."}><Button label="Go back" onPress={goBack} /></Message>
        ) : (
          <ActivityIndicator size="large" color={t.accent} />
        )}
      </View>
    );
  }

  const date = dateParts(v.createdAt);
  const meta = [v.categoryName, length(v.duration), date && `added ${Number(date.day)} ${date.month} ${date.year}`].filter(Boolean).join(", ");
  // Same category first, then everything else.
  const others = library!.videos.filter((x) => x.id !== v.id);
  const next = [...others.filter((x) => x.categoryId === v.categoryId), ...others.filter((x) => x.categoryId !== v.categoryId)].slice(0, tablet ? (wide ? 5 : 6) : 4);

  if (tablet) return <TabletDetails v={v} meta={meta} next={next} onBack={goBack} />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <View style={{ height: 230 + insets.top }}>
        <Cover url={v.coverUrl} radius={0} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={["rgba(0,0,0,0.65)", "rgba(0,0,0,0.05)", "rgba(0,0,0,0.3)"]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, s.center, { paddingTop: insets.top }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${v.resumeAt ? "Resume" : "Play"} ${v.title}`} onPress={() => playVideo(v.id)} style={[s.play, { backgroundColor: t.accent }]}>
            <Icon name="play" color={t.onAccent} size={32} />
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={goBack} style={[s.back, { top: insets.top + 6 }]}>
          <Icon name="back" color="#ffffff" />
        </Pressable>
        {v.resumeAt > 0 && <ProgressBar percent={v.progress} style={s.progress} />}
      </View>
      <View style={{ padding: 20 }}>
        <Heading size={32}>{v.title}</Heading>
        <Txt size={14} color={t.muted} style={{ marginTop: 8 }}>{meta}</Txt>
        <View style={s.actions}>
          <Button grow icon="play" label={v.resumeAt ? "Resume" : "Play"} onPress={() => playVideo(v.id)} />
          <FavoriteButton v={v} />
        </View>
        {!!v.description && <Txt size={16} line={1.55} style={{ marginBottom: 22 }}>{v.description}</Txt>}
        {next.length > 0 && (
          <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 10 }}>
            <SectionHead title="Up next" />
            <View style={{ gap: 16, marginTop: 6 }}>{next.map((x) => <VideoRow key={x.id} v={x} />)}</View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  play: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  back: { position: "absolute", left: 12, width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(16,14,14,0.72)" },
  progress: { position: "absolute", left: 0, right: 0, bottom: 0, borderRadius: 0, backgroundColor: "rgba(255,255,255,0.3)" },
  actions: { flexDirection: "row", gap: 10, marginVertical: 18 },
});
