import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import ChevronDownIcon from "lucide-react-native/icons/chevron-down";
import ChevronLeftIcon from "lucide-react-native/icons/chevron-left";
import ChevronRightIcon from "lucide-react-native/icons/chevron-right";
import { useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import {
  OPEN_SOURCE_NOTICES,
  type OpenSourceNotice,
  STOCKFISH_NOTICE,
} from "@/features/about/constants/open-source-notices";
import { APP_LICENSE, SOURCE_CODE_URL } from "@/features/about/constants/source-code";
import { colors, fontSize, radius, spacing } from "@/theme";

// ================================================================================================
// Açık kaynak lisans bildirimleri. En üstte uygulamanın kendi lisansı ve kaynak kodu (GPL bunu ister);
// sonra Stockfish (GPL-3.0): telif satırları, kaynak kodu
// bağlantıları ve lisansın tam metni. Altında uygulamaya giren diğer paketler; dokununca lisans metni açılır.
// Veri: scripts/generate-licenses.mjs (npm run licenses).
// ================================================================================================
const MONO = Platform.select({ ios: "Menlo", default: "monospace" });

function LicenseText({ text }: { text: string }) {
  return (
    <Text style={styles.licenseText} selectable>
      {text}
    </Text>
  );
}

function AppSourceCard() {
  return (
    <Card>
      <CardHeader
        title="ChessVolt app"
        description={`This app is free software: you can redistribute and modify it under the GNU General Public License (${APP_LICENSE}). It comes with no warranty.`}
      />
      <CardContent>
        <Button
          variant="outline"
          label="View source code"
          onPress={() => void WebBrowser.openBrowserAsync(SOURCE_CODE_URL)}
          fullWidth
        />
      </CardContent>
    </Card>
  );
}

function StockfishCard() {
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <CardHeader
        title={STOCKFISH_NOTICE.name}
        description="The chess engine that analyzes your games on this device. Licensed under the GNU General Public License v3.0."
      />
      <CardContent style={styles.stockfishContent}>
        {STOCKFISH_NOTICE.copyright.map((line) => (
          <Text key={line} variant="muted">
            {line}
          </Text>
        ))}
        <View style={styles.sourceButtons}>
          {STOCKFISH_NOTICE.sources.map((source) => (
            <Button
              key={source.url}
              variant="outline"
              label={source.label}
              onPress={() => void WebBrowser.openBrowserAsync(source.url)}
              fullWidth
            />
          ))}
        </View>
        <Button
          variant="ghost"
          label={open ? "Hide license" : "Show license (GPL-3.0)"}
          onPress={() => setOpen((value) => !value)}
          fullWidth
        />
        {open ? <LicenseText text={STOCKFISH_NOTICE.text} /> : null}
      </CardContent>
    </Card>
  );
}

function NoticeRow({ notice, open, onToggle }: { notice: OpenSourceNotice; open: boolean; onToggle: () => void }) {
  const Icon = open ? ChevronDownIcon : ChevronRightIcon;

  return (
    <View style={styles.notice}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => [styles.noticeHeader, pressed && styles.pressed]}
      >
        <View style={styles.noticeTitle}>
          <Text style={styles.noticeName}>{notice.name}</Text>
          <Text variant="small">
            {notice.version} · {notice.license}
          </Text>
        </View>
        <Icon size={18} color={colors.mutedForeground} />
      </Pressable>
      {open ? (
        <View style={styles.noticeBody}>
          {notice.url ? (
            <Text
              variant="small"
              style={styles.link}
              accessibilityRole="link"
              onPress={() => void WebBrowser.openBrowserAsync(notice.url as string)}
            >
              {notice.url}
            </Text>
          ) : null}
          <LicenseText text={notice.text} />
        </View>
      ) : null}
    </View>
  );
}

export function LicensesScreen() {
  const [openName, setOpenName] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Button
          variant="voltIcon"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/profile"))}
          accessibilityLabel="Back"
        >
          <ChevronLeftIcon size={20} color={colors.secondaryForeground} />
        </Button>
        <Text style={styles.title} accessibilityRole="header">
          Open-source licenses
        </Text>
      </View>
      <FlatList
        data={OPEN_SOURCE_NOTICES}
        keyExtractor={(notice) => notice.name}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text variant="muted">ChessVolt is built with these open-source projects. Thank you to their authors.</Text>
            <AppSourceCard />
            <StockfishCard />
            <Text style={styles.sectionTitle}>Other components</Text>
          </View>
        }
        renderItem={({ item }) => (
          <NoticeRow
            notice={item}
            open={openName === item.name}
            onToggle={() => setOpenName((current) => (current === item.name ? null : item.name))}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  title: { fontSize: fontSize.xl, fontWeight: "700" },
  content: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[10],
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },
  listHeader: { gap: spacing[6], paddingBottom: spacing[3] },
  sectionTitle: { fontSize: fontSize.base, fontWeight: "600" },
  stockfishContent: { gap: spacing[2] },
  sourceButtons: { gap: spacing[2], paddingTop: spacing[2] },
  notice: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  noticeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[3],
    minHeight: 52,
    paddingVertical: spacing[2],
  },
  noticeTitle: { flex: 1, gap: 2 },
  noticeName: { fontSize: 15, fontWeight: "500" },
  noticeBody: { gap: spacing[2], paddingBottom: spacing[4] },
  link: { textDecorationLine: "underline" },
  licenseText: {
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: 15,
    color: colors.mutedForeground,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing[3],
  },
  pressed: { opacity: 0.6 },
});
