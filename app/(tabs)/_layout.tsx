import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { ActivityIndicator, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { ErrorView } from "@/components/kit";
import { F } from "@/constants/design";
import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { useAuth } from "@/hooks/use-auth";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const C = useDesignColors();
  const { isDesktop } = useResponsive();
  const { loading, error, refresh } = useAuth();
  const bottomPadding = Platform.OS === "web" ? 10 : Math.max(insets.bottom, 8);
  const tabBarHeight = 66 + bottomPadding;

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.paper }}>
        <ActivityIndicator color={C.cobalt} />
      </View>
    );
  }
  if (error) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.paper }}>
        <ErrorView message="We couldn't verify your session. Check your connection and try again." onRetry={() => void refresh()} />
      </View>
    );
  }
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarPosition: isDesktop ? "left" : "bottom",
        tabBarActiveTintColor: C.ink,
        tabBarInactiveTintColor: C.faint,
        tabBarLabelStyle: {
          fontFamily: F.sans,
          fontSize: 12,
          lineHeight: 16,
          letterSpacing: 0,
          marginTop: 3,
        },
        tabBarStyle: isDesktop
          ? {
              width: 224,
              paddingTop: 20,
              paddingBottom: 20,
              backgroundColor: C.cream,
              borderRightColor: C.line,
              borderRightWidth: 1,
            }
          : {
              paddingTop: 8,
              paddingBottom: bottomPadding + 4,
              height: tabBarHeight,
              backgroundColor: C.cream,
              borderTopColor: C.line,
              borderTopWidth: 1,
            },
        tabBarItemStyle: isDesktop
          ? { minHeight: 52, paddingHorizontal: 16, justifyContent: "flex-start" }
          : { minHeight: 44, paddingTop: 2 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color, focused }) => <Feather name="home" size={20} color={typeof color === "string" ? color : C.ink} strokeWidth={focused ? 2.4 : 1.8} /> }} />
      <Tabs.Screen name="learn" options={{ title: "Learn", tabBarIcon: ({ color, focused }) => <Feather name="book-open" size={20} color={typeof color === "string" ? color : C.ink} strokeWidth={focused ? 2.4 : 1.8} /> }} />
      <Tabs.Screen name="practice" options={{ title: "Practise", tabBarIcon: ({ color, focused }) => <Feather name="code" size={20} color={typeof color === "string" ? color : C.ink} strokeWidth={focused ? 2.4 : 1.8} /> }} />
      <Tabs.Screen name="community" options={{ title: "Commons", tabBarIcon: ({ color, focused }) => <Feather name="message-square" size={20} color={typeof color === "string" ? color : C.ink} strokeWidth={focused ? 2.4 : 1.8} /> }} />
      <Tabs.Screen name="library" options={{ title: "Library", tabBarIcon: ({ color, focused }) => <Feather name="book" size={20} color={typeof color === "string" ? color : C.ink} strokeWidth={focused ? 2.4 : 1.8} /> }} />
      <Tabs.Screen name="me" options={{ title: "Profile", tabBarIcon: ({ color, focused }) => <Feather name="user" size={20} color={typeof color === "string" ? color : C.ink} strokeWidth={focused ? 2.4 : 1.8} /> }} />
    </Tabs>
  );
}
