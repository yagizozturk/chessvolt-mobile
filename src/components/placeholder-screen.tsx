import { StyleSheet, Text, View } from "react-native";

// Henüz yapılmamış ekranlar için geçici yer tutucu.
export function PlaceholderScreen({ title, description }: { title: string; description?: string }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8, padding: 24, backgroundColor: "#15121D" },
  title: { color: "#F7F3FF", fontSize: 20, fontWeight: "700" },
  description: { color: "#9990AB", fontSize: 14, textAlign: "center" },
});
