import type { ReactNode } from "react";
import { Image, type ImageSourcePropType, StyleSheet, View } from "react-native";

import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { fontSize } from "@/theme";

// ================================================================================================
// Web auth formlarının kartı: solda renkli şeritte başlık, sağda 180px genişliğinde görsel
// (public/images/form/*-header.png), altında form.
// ================================================================================================
type AuthCardProps = {
  title: string;
  headerColor: string;
  image: ImageSourcePropType;
  children: ReactNode;
};

const IMAGE_WIDTH = 180;

export function AuthCard({ title, headerColor, image, children }: AuthCardProps) {
  const { width, height } = Image.resolveAssetSource(image);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.titleStrip, { backgroundColor: headerColor }]}>
          <Text style={styles.title}>{title}</Text>
        </View>
        <Image source={image} style={{ width: IMAGE_WIDTH, height: (IMAGE_WIDTH * height) / width }} />
      </View>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingTop: 0 },
  header: { flexDirection: "row" },
  titleStrip: { flex: 1, justifyContent: "flex-end", padding: 16 },
  title: { fontSize: fontSize.lg, fontWeight: "700" },
});
