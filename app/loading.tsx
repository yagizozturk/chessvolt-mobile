import { ActivityIndicator, StyleSheet, View } from "react-native";

import { colors } from "@/theme";

export default function LoadingScreen() {
  return (
    <View style={styles.screen}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
});
