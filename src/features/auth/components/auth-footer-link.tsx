import { type Href, Link } from "expo-router";
import { StyleSheet } from "react-native";

import { Text } from "@/components/ui/text";

// "Don't have an account? Sign up" satırı.
export function AuthFooterLink({ prompt, label, href }: { prompt: string; label: string; href: Href }) {
  return (
    <Text variant="muted" style={styles.text}>
      {prompt}{" "}
      <Link href={href} replace style={styles.link}>
        {label}
      </Link>
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { textAlign: "center" },
  link: { textDecorationLine: "underline" },
});
