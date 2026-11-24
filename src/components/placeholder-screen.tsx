import { StyleSheet } from "react-native";

import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";

// Henüz yapılmamış ekranlar için geçici yer tutucu.
export function PlaceholderScreen({ title, description }: { title: string; description?: string }) {
  return (
    <Screen contentStyle={styles.content}>
      <Text variant="heading">{title}</Text>
      {description ? (
        <Text variant="muted" style={styles.description}>
          {description}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: "center", justifyContent: "center", gap: 8 },
  description: { textAlign: "center" },
});
