import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { BackBar, Button, Card, ErrorView, LoadingView, Screen, Txt } from "@/components/kit";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function MessagesScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const router = useRouter();
  const { user } = useAuth();
  const list = trpc.commons.conversations.list.useQuery(undefined, { enabled: Boolean(user) });

  if (!user) {
    return <Screen responsive={responsive}><BackBar /><View style={{ padding: 24, alignItems: "center" }}><Feather name="lock" size={25} color={C.faint} /><Txt variant="heading" style={{ marginTop: 10 }}>Sign in to view messages</Txt><Button title="Sign in" onPress={() => router.push("/welcome")} style={{ marginTop: 16 }} /></View></Screen>;
  }
  if (list.isLoading) return <Screen responsive={responsive}><BackBar /><LoadingView label="Loading conversations" /></Screen>;
  if (list.isError) return <Screen responsive={responsive}><BackBar /><ErrorView message="Could not load conversations." onRetry={() => list.refetch()} /></Screen>;

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}>
        <Txt variant="label" color={C.cobalt}>COMMONS</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Messages.</Txt>
        <Txt variant="body" color={C.muted} style={{ marginTop: 6 }}>Direct and group conversations.</Txt>
        <View style={{ gap: 10, marginTop: 16 }}>
          {(list.data ?? []).length === 0 ? (
            <Card><Txt variant="bodyBold">No conversations yet.</Txt><Txt variant="caption" color={C.muted} style={{ marginTop: 5 }}>Start a direct message from a member profile.</Txt></Card>
          ) : (list.data ?? []).map((conv) => (
            <Pressable key={conv.id} onPress={() => router.push(`/chat?id=${conv.id}`)} style={({ pressed }) => [pressed && { opacity: 0.8 }]}>
              <Card style={{ padding: 13 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: C.cobaltSoft, alignItems: "center", justifyContent: "center" }}><Feather name="message-square" size={15} color={C.cobalt} /></View>
                  <View style={{ flex: 1 }}>
                    <Txt variant="bodyBold">{conv.title ?? `${conv.kind} conversation`}</Txt>
                    <Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>{conv.kind}</Txt>
                  </View>
                  <Feather name="chevron-right" size={18} color={C.faint} />
                </View>
              </Card>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
