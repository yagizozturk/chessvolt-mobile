import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppErrorScreen } from "@/components/app-error-screen/app-error-screen";
import { useAppRouteState } from "@/features/auth/utilities/use-app-route-state";
import { useAuthBootstrap } from "@/features/auth/utilities/use-auth-bootstrap";
import { colors } from "@/theme";
import { appFonts } from "@/theme/fonts";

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

  // Fontlar yerel dosyadan birkaç ms içinde yüklenir; o arada app.json backgroundColor görünür.
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Protected guard={routeState === "app"}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="game-analysis/[gameId]" />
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
