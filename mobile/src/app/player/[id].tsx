/* eslint-disable react-hooks/immutability -- expo-video players are controlled by setting their properties */
import Slider from "@react-native-community/slider";
import { useEvent, useEventListener } from "expo";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/Icon";
import { Button, Message, Txt } from "@/components/ui";
import { clock } from "@/lib/format";
import { useLayout } from "@/lib/layout";
import { useLibraryState } from "@/lib/library";
import { FixedTheme, useTheme } from "@/lib/theme";

const SAVE_EVERY_MS = 10_000;
const HIDE_AFTER_MS = 3500;

const close = () => (router.canGoBack() ? router.back() : router.replace("/"));

function Player({ id }: { id: string }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { tablet } = useLayout();
  const edge = tablet ? 32 : 24;
  const { library, playbackLink, saveProgress } = useLibraryState();
  const video = library?.videos.find((v) => v.id === id);

  const [error, setError] = useState("");
  const [ended, setEnded] = useState(false);
  const [controls, setControls] = useState(true);
  const [touched, setTouched] = useState(0);
  const [time, setTime] = useState(video?.resumeAt ?? 0);
  const [total, setTotal] = useState(video?.duration ?? 0);
  const [dragging, setDragging] = useState<number | null>(null);

  const player = useVideoPlayer(null, (p) => {
    p.timeUpdateEventInterval = 0.5;
  });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  const { status } = useEvent(player, "statusChange", { status: player.status });

  // The latest position is kept here because the player is already gone when
  // this screen closes and the last save happens.
  const at = useRef({ position: 0, duration: 0, savedAt: 0, saved: -1 });
  const resumeAt = useRef(video?.resumeAt ?? 0);
  const saveRef = useRef(saveProgress);
  useEffect(() => {
    saveRef.current = saveProgress;
  }, [saveProgress]);

  const save = useCallback(() => {
    const now = at.current;
    if (now.duration <= 0 || now.position <= 0 || now.position === now.saved) return;
    now.savedAt = Date.now();
    now.saved = now.position;
    void saveRef.current(id, now.position, now.duration);
  }, [id]);

  const load = useCallback(async () => {
    setError("");
    try {
      const { src, hls } = await playbackLink(id);
      await player.replaceAsync({ uri: src, contentType: hls ? "hls" : "auto", headers: src.includes("/api/media/") ? { Authorization: "Bearer local-viewer" } : undefined });
      player.play();
    } catch (e) {
      setError((e as Error).message);
    }
  }, [id, playbackLink, player]);

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void load();
  }, [load]);

  useEffect(() => save, [save]);

  /** Learns the length and, once, continues from last time. False until the length is known. */
  const begin = () => {
    if (!(player.duration > 0)) return false;
    at.current.duration = player.duration;
    setTotal(player.duration);
    const from = resumeAt.current;
    resumeAt.current = 0;
    if (from > 1 && from < player.duration - 1) {
      player.currentTime = from;
      at.current.position = from;
      setTime(from);
      return false;
    }
    return true;
  };

  useEventListener(player, "statusChange", ({ status: next, error: problem }) => {
    if (next === "error") {
      resumeAt.current = at.current.position || resumeAt.current;
      setError(problem?.message ? "This video couldn't be played. Your connection may have dropped, or the video may have been removed." : "This video couldn't be played.");
    }
    if (next === "readyToPlay") begin();
  });
  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    // Skip updates from before a resumed video has jumped ahead.
    if (!begin()) return;
    at.current.position = currentTime;
    setTime(currentTime);
    if (Date.now() - at.current.savedAt > SAVE_EVERY_MS) save();
  });
  useEventListener(player, "playingChange", ({ isPlaying: playing }) => {
    if (playing) setEnded(false);
    else save();
  });
  useEventListener(player, "playToEnd", () => {
    at.current.position = at.current.duration;
    setTime(at.current.duration);
    setEnded(true);
    setControls(true);
    save();
  });

  // Hide the controls while the video plays, and bring them back on a tap.
  useEffect(() => {
    if (!controls || !isPlaying || dragging !== null) return;
    const timer = setTimeout(() => setControls(false), HIDE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [controls, isPlaying, dragging, touched]);

  const seek = (to: number) => {
    const target = Math.max(0, Math.min(to, at.current.duration));
    player.currentTime = target;
    at.current.position = target;
    setTime(target);
    setEnded(false);
    setTouched((n) => n + 1);
  };
  const toggle = () => {
    setTouched((n) => n + 1);
    if (ended) {
      setEnded(false);
      player.replay();
    } else if (isPlaying) player.pause();
    else player.play();
  };

  const side = { paddingLeft: Math.max(insets.left, edge), paddingRight: Math.max(insets.right, edge) };
  // Android reports "idle" once a video has finished.
  const loading = !error && !ended && status !== "readyToPlay";
  const shown = dragging ?? time;

  return (
    <View style={s.fill}>
      <VideoView player={player} style={StyleSheet.absoluteFill} nativeControls={false} contentFit="contain" />
      <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={controls ? "Hide controls" : "Show controls"} onPress={() => setControls((on) => !on)} />

      {(controls || error) && (
        <View style={[StyleSheet.absoluteFill, s.controls, side, { paddingBottom: Math.max(insets.bottom, 12) }, tablet && { paddingTop: Math.max(insets.top, 24), paddingBottom: Math.max(insets.bottom, 24) }]} pointerEvents="box-none">
          <LinearGradient pointerEvents="none" colors={["rgba(0,0,0,0.75)", "rgba(0,0,0,0.15)", "rgba(0,0,0,0.15)", "rgba(0,0,0,0.85)"]} locations={[0, 0.34, 0.6, 1]} style={StyleSheet.absoluteFill} />
          <View style={s.top} pointerEvents="box-none">
            <Pressable accessibilityRole="button" accessibilityLabel="Close player" onPress={close} style={s.icon}><Icon name="back" color="#fff" size={28} /></Pressable>
            <View style={{ flex: 1 }} pointerEvents="none">
              <Txt size={tablet ? 24 : 18} weight={600} color="#fff" numberOfLines={1}>{video?.title ?? "Video"}</Txt>
              <Txt size={tablet ? 16 : 14} color="#e2d6cd">{video?.categoryName}</Txt>
            </View>
          </View>

          {error ? (
            <Message title="Playback stopped" body={error}><Button label="Try again" onPress={load} /></Message>
          ) : (
            <View style={[s.middle, tablet && { gap: 64 }]} pointerEvents="box-none">
              <Skip back onPress={() => seek(time - 10)} />
              <Pressable accessibilityRole="button" accessibilityLabel={loading ? "Loading" : ended ? "Play again" : isPlaying ? "Pause" : "Play"} disabled={loading} onPress={toggle} style={[s.play, tablet && s.playTablet, { backgroundColor: t.accent }]}>
                {loading ? <ActivityIndicator size="large" color={t.onAccent} /> : <Icon name={isPlaying ? "pause" : "play"} color={t.onAccent} size={tablet ? 48 : 36} />}
              </Pressable>
              <Skip onPress={() => seek(time + 10)} />
            </View>
          )}

          <View style={[s.bottom, tablet && { gap: 16 }, error ? { opacity: 0 } : null]} pointerEvents={error ? "none" : "box-none"}>
            <Txt size={tablet ? 17 : 14} weight={600} color="#fff">{clock(shown)}</Txt>
            <Slider
              accessibilityLabel="Position in video"
              accessibilityValue={{ text: `${clock(shown)} of ${clock(total)}` }}
              style={{ flex: 1, height: 48 }}
              minimumValue={0}
              maximumValue={Math.max(total, 1)}
              value={time}
              onValueChange={(v) => dragging !== null && setDragging(v)}
              onSlidingStart={(v) => setDragging(v)}
              onSlidingComplete={(v) => {
                setDragging(null);
                seek(v);
              }}
              minimumTrackTintColor={t.accent}
              maximumTrackTintColor="rgba(255,255,255,0.5)"
              thumbTintColor={t.accent}
            />
            <Txt size={tablet ? 17 : 14} weight={600} color="#fff">{clock(total)}</Txt>
            <Pressable accessibilityRole="button" accessibilityLabel="Exit full screen" onPress={close} style={s.icon}><Icon name="shrink" color="#fff" /></Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

function Skip({ back, onPress }: { back?: boolean; onPress: () => void }) {
  const { tablet } = useLayout();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={back ? "Back 10 seconds" : "Forward 10 seconds"} onPress={onPress} style={[s.skip, tablet && s.skipTablet]}>
      <Icon name={back ? "back10" : "forward10"} color="#fff" size={48} weight={1.4} />
      <View style={[StyleSheet.absoluteFill, s.center, { paddingTop: 2 }]} pointerEvents="none"><Txt size={12} weight={700} color="#fff">10</Txt></View>
    </Pressable>
  );
}

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Always dark behind a video, even in the light Journal theme.
  return <FixedTheme id="cinema"><Player key={id} id={id} /></FixedTheme>;
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: "#000" },
  center: { alignItems: "center", justifyContent: "center" },
  controls: { justifyContent: "space-between", paddingTop: 12 },
  top: { flexDirection: "row", alignItems: "center", gap: 8 },
  middle: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 44 },
  bottom: { flexDirection: "row", alignItems: "center", gap: 10 },
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  play: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center" },
  playTablet: { width: 108, height: 108, borderRadius: 54 },
  skipTablet: { width: 76, height: 76, borderRadius: 38 },
  skip: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.5)" },
});
