import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { BackBar, Button, Card, ErrorView, LoadingView, Screen, Txt } from "@/components/kit";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function ChannelsScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const router = useRouter();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const channels = trpc.commons.channels.list.useQuery();
  const create = trpc.commons.channels.create.useMutation({ onSuccess: () => { setName(""); setSlug(""); channels.refetch(); } });

  if (channels.isLoading) return <Screen responsive={responsive}><BackBar /><LoadingView label="Loading channels" /></Screen>;
  if (channels.isError) return <Screen responsive={responsive}><BackBar /><ErrorView message="Could not load channels." onRetry={() => channels.refetch()} /></Screen>;

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}>
        <Txt variant="label" color={C.cobalt}>COMMONS</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Channels.</Txt>
        <Txt variant="body" color={C.muted} style={{ marginTop: 6 }}>Persistent spaces for conversation.</Txt>

        {user ? (
          <Card style={{ marginTop: 16, padding: 14 }}>
            <Txt variant="bodyBold">Create a channel</Txt>
            <TextInput value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={C.faint} style={{ marginTop: 8, borderWidth: 1, borderColor: C.line, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: C.ink, backgroundColor: C.white }} />
            <TextInput value={slug} onChangeText={setSlug} placeholder="slug" placeholderTextColor={C.faint} style={{ marginTop: 8, borderWidth: 1, borderColor: C.line, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: C.ink, backgroundColor: C.white }} />
            <Button title="Create" small style={{ marginTop: 10, alignSelf: "flex-start" }} loading={create.isPending} onPress={() => { if (name.trim() && slug.trim()) create.mutate({ name: name.trim(), slug: slug.trim() }); }} />
          </Card>
        ) : null}

        <View style={{ gap: 10, marginTop: 16 }}>
          {(channels.data ?? []).length === 0 ? (
            <Card><Txt variant="bodyBold">No channels yet.</Txt></Card>
          ) : (channels.data ?? []).map((ch) => (
            <Pressable key={ch.id} onPress={() => router.push(`/channel?id=${ch.id}`)}>
              <Card style={{ padding: 13 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: C.cobaltSoft, alignItems: "center", justifyContent: "center" }}><Feather name="hash" size={15} color={C.cobalt} /></View>
                  <View style={{ flex: 1 }}>
                    <Txt variant="bodyBold">{ch.name}</Txt>
                    {ch.description ? <Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>{ch.description}</Txt> : null}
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
