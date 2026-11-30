import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppErrorScreen } from "@/components/app-error-screen/app-error-screen";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { useAppRouteState } from "@/features/auth/utilities/use-app-route-state";
import { useAuthBootstrap } from "@/features/auth/utilities/use-auth-bootstrap";
import { colors } from "@/theme";
import { appFonts } from "@/theme/fonts";

// Splash (koyu zemin + logo) fontlar yüklenip kayıtlı oturum okunana kadar kalır; profil yüklenirken
// loading ekranı görünür.
void SplashScreen.preventAutoHideAsync().catch(() => undefined);

// Render hatasında beyaz ekran yerine hata ekranı (Expo Router bunu bu route'un etrafına koyar).
export { AppErrorScreen as ErrorBoundary };

// ================================================================================================
// Yönlendirme Stack.Protected guard'larıyla yapılır. Bir guard false olunca o ekranlar geçmişten
// silinir ve kullanıcı ilk erişilebilir ekrana gider. Sıra önemli değil çünkü aynı anda tek grup açık.
// auth/callback her zaman açık: OAuth ve e-posta linkleri (chessvolt://auth/callback) oraya düşer.
// ================================================================================================
export default function RootLayout() {
  useAuthBootstrap();
  const routeState = useAppRouteState();
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const authReady = useAuthStore((s) => s.status !== "initializing");
  const ready = (fontsLoaded || fontError !== null) && authReady;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  // Fontlar yerel dosyadan birkaç ms içinde yüklenir; o arada splash görünür.
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Protected guard={routeState === "app"}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="game-analysis/[gameId]" />
            <Stack.Screen name="licenses" />
          </Stack.Protected>

          <Stack.Protected guard={routeState === "onboarding"}>
            <Stack.Screen name="onboarding" />
          </Stack.Protected>

          <Stack.Protected guard={routeState === "password-recovery"}>
            <Stack.Screen name="reset-password" />
          </Stack.Protected>

          <Stack.Protected guard={routeState === "loading"}>
            <Stack.Screen name="loading" />
          </Stack.Protected>

          <Stack.Protected guard={routeState === "signed-out"}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>

          <Stack.Screen name="auth/callback" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
