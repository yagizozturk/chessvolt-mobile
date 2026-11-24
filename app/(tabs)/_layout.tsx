import { Tabs } from "expo-router";
import { Image, type ImageSourcePropType } from "react-native";

import { colors, fontFamily } from "@/theme";

// Web kenar çubuğundaki ikonlar (public/images/icons/*.png).
function TabIcon({ source, focused }: { source: ImageSourcePropType; focused: boolean }) {
  return <Image source={source} style={{ width: 28, height: 28, opacity: focused ? 1 : 0.5 }} />;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.foreground,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: { fontFamily: fontFamily.medium },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Analyze",
          tabBarIcon: ({ focused }) => (
            <TabIcon source={require("../../assets/images/icons/icon-blunder-double.png")} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="tracker"
        options={{
          title: "Volt Tracker",
          tabBarIcon: ({ focused }) => (
            <TabIcon source={require("../../assets/images/icons/icon-favorite.png")} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => (
            <TabIcon source={require("../../assets/images/icons/icon-user-profile.png")} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
