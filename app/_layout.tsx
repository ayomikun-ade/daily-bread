import {
  ThemeProvider as CustomThemeProvider,
  useTheme,
} from "@/context/ThemeContext";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL;
SplashScreen.preventAutoHideAsync();

if (!convexUrl) {
  console.warn(
    "EXPO_PUBLIC_CONVEX_URL is not set. Convex features will not work."
  );
}

const convex = convexUrl
  ? new ConvexReactClient(convexUrl, {
      unsavedChangesWarning: false,
    })
  : null;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "Josefin Sans": require("@/assets/fonts/JosefinSans-Regular.ttf"),
    "Josefin Sans Medium": require("@/assets/fonts/JosefinSans-Medium.ttf"),
    "Josefin Sans SemiBold": require("@/assets/fonts/JosefinSans-SemiBold.ttf"),
    "Josefin Sans Bold": require("@/assets/fonts/JosefinSans-Bold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null; // Keep showing splash screen
  }
  return (
    <CustomThemeProvider>
      <ThemeProviderWrapper />
    </CustomThemeProvider>
  );
}

function ThemeProviderWrapper() {
  const { isDark } = useTheme();
  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      {convex && (
        <ConvexProvider client={convex}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="modal"
              options={{ presentation: "modal", title: "Modal" }}
            />
          </Stack>
          <StatusBar style="auto" />
        </ConvexProvider>
      )}
    </ThemeProvider>
  );
}
