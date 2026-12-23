import { Gelasio_500Medium } from "@expo-google-fonts/gelasio/500Medium";
import { Gelasio_600SemiBold } from "@expo-google-fonts/gelasio/600SemiBold";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { setStatusBarStyle, StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useLayout } from "@/lib/layout";
import { LibraryProvider } from "@/lib/library";
import { SessionProvider, useSession } from "@/lib/session";
import { ThemeProvider, useThemeChoice } from "@/lib/theme";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SessionProvider>
          <LibraryProvider>
            <Navigator />
          </LibraryProvider>
        </SessionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Navigator() {
  const { theme, ready: themeReady } = useThemeChoice();
  const { loading, signedIn } = useSession();
  const { rotates, tablet } = useLayout();
  const playing = usePathname().startsWith("/player/");
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Gelasio_500Medium, Gelasio_600SemiBold,
  });
  const ready = themeReady && !loading && (fontsLoaded || Boolean(fontError));

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.bg);
  }, [theme.bg]);

  const barStyle = theme.dark || !signedIn || playing ? "light" : "dark";
  // Android resets the icon colour when it leaves full screen, after the
  // rotation has finished, so set it again then.
  useEffect(() => {
    if (playing) return;
    const timers = [300, 1000].map((ms) => setTimeout(() => setStatusBarStyle(barStyle), ms));
    return () => timers.forEach(clearTimeout);
  }, [playing, barStyle]);

  if (!ready) return null;
  return (
    <>
      {/* The only StatusBar in the app: a second one would reset this style when it closes. */}
      <StatusBar hidden={playing} style={barStyle} />
      <Stack screenOptions={{ headerShown: false, orientation: rotates ? "default" : "portrait", contentStyle: { backgroundColor: theme.bg } }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          {/* A fade keeps the side navigation still on tablets. */}
          <Stack.Screen name="video/[id]" options={{ animation: tablet ? "fade" : "default" }} />
          <Stack.Screen name="player/[id]" options={{ orientation: rotates ? "default" : "landscape", animation: "fade", navigationBarHidden: true, contentStyle: { backgroundColor: "#000" } }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="sign-in" options={{ animation: "fade" }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
