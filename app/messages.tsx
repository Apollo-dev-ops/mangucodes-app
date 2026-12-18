import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";

import { BackBar, Badge, Button, Card, EmptyState, ErrorView, ListRow, LoadingView, Screen, SearchField, Txt } from "@/components/kit";
import { useAuth } from "@/hooks/use-auth";
import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { trpc } from "@/lib/trpc";

export default function MessagesScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const router = useRouter();
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const list = trpc.commons.conversations.list.useQuery(undefined, { enabled: Boolean(user) });
  const gutter = responsive.isMobile ? 16 : 24;

  const conversations = useMemo(() => {
    const rows = list.data ?? [];
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((conv) => `${conv.title ?? ""} ${conv.kind}`.toLowerCase().includes(needle));
  }, [list.data, q]);

  if (!user) {
    return (
      <Screen responsive={responsive}>
        <BackBar />
        <EmptyState icon="lock" title="Sign in to view messages" body="Direct and group conversations from the Commons live here." action="Sign in" onAction={() => router.push("/welcome")} />
      </Screen>
    );
  }
  if (list.isLoading) {
    return (
      <Screen responsive={responsive}>
        <BackBar />
        <LoadingView label="Loading conversations" />
      </Screen>
    );
  }
  if (list.isError) {
    return (
      <Screen responsive={responsive}>
        <BackBar />
        <ErrorView message="Could not load conversations." onRetry={() => list.refetch()} />
      </Screen>
    );
  }

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 40, width: "100%", maxWidth: 880, alignSelf: "center" }} keyboardShouldPersistTaps="handled">
        <Txt variant="label" color={C.cobalt}>Commons</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Messages.</Txt>
        <Txt variant="bodyLarge" color={C.inkSoft} style={{ marginTop: 6 }}>
          Direct and group conversations.
        </Txt>

        <View style={{ marginTop: 16 }}>
          <SearchField value={q} onChangeText={setQ} placeholder="Search conversations" accessibilityLabel="Search conversations" />
        </View>

        <View style={{ marginTop: 16 }}>
          {conversations.length === 0 ? (
            <EmptyState
              icon="message-square"
              title={q ? "No matching conversations." : "No conversations yet."}
              body={q ? "Try another name or clear the search." : "Start a direct message from a member profile."}
              action={q ? "Clear search" : undefined}
              onAction={q ? () => setQ("") : undefined}
            />
          ) : (
            <Card padded={false}>
              {conversations.map((conv, index) => (
                <View key={conv.id} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                  <ListRow
                    leading={
                      <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: C.cobaltSoft, alignItems: "center", justifyContent: "center" }}>
                        <Feather name={conv.kind === "group" ? "users" : "message-square"} size={16} color={C.cobalt} />
                      </View>
                    }
                    title={conv.title ?? `${conv.kind} conversation`}
                    subtitle={conv.kind === "group" ? "Group conversation" : "Direct message"}
                    right={<Badge label={conv.kind} tone={conv.kind === "group" ? "info" : "default"} />}
                    onPress={() => router.push(`/chat?id=${conv.id}`)}
                    style={{ borderRadius: 0, minHeight: 64 }}
                  />
                </View>
              ))}
            </Card>
          )}
        </View>

        <Button title="Browse channels" variant="outline" icon="hash" onPress={() => router.push("/channels")} style={{ marginTop: 16, alignSelf: "flex-start" }} />
      </ScrollView>
    </Screen>
  );
}
