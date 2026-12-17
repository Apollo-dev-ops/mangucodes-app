import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import React, { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { BackBar, Button, Card, LoadingView, Screen, Txt } from "@/components/kit";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function SavedScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const items = trpc.commons.saved.list.useQuery(undefined, { enabled: Boolean(user) });
  const collections = trpc.commons.saved.collections.list.useQuery(undefined, { enabled: Boolean(user) });
  const createCollection = trpc.commons.saved.collections.create.useMutation({ onSuccess: () => { setName(""); collections.refetch(); } });
  const toggle = trpc.commons.saved.toggle.useMutation({ onSuccess: () => items.refetch() });

  if (!user) return <Screen responsive={responsive}><BackBar /><View style={{ padding: 24, alignItems: "center" }}><Txt variant="heading">Sign in to view saved items</Txt></View></Screen>;
  if (items.isLoading) return <Screen responsive={responsive}><BackBar /><LoadingView label="Loading saved items" /></Screen>;

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}>
        <Txt variant="label" color={C.cobalt}>COMMONS</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Saved.</Txt>
        <Txt variant="body" color={C.muted} style={{ marginTop: 6 }}>Messages, threads and resources you kept.</Txt>

        <Card style={{ marginTop: 16, padding: 14 }}>
          <Txt variant="bodyBold">New collection</Txt>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <TextInput value={name} onChangeText={setName} placeholder="Collection name" placeholderTextColor={C.faint} style={{ flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: C.ink, backgroundColor: C.white }} />
            <Button title="Create" small onPress={() => { if (name.trim()) createCollection.mutate({ name: name.trim() }); }} loading={createCollection.isPending} />
          </View>
        </Card>

        {(collections.data ?? []).length ? (
          <View style={{ marginTop: 12, gap: 6 }}>
            <Txt variant="label" color={C.cobalt}>COLLECTIONS</Txt>
            {(collections.data ?? []).map((c) => <Card key={c.id} style={{ padding: 10 }}><Txt variant="bodyBold">{c.name}</Txt></Card>)}
          </View>
        ) : null}

        <View style={{ gap: 10, marginTop: 16 }}>
          {(items.data ?? []).length === 0 ? <Card><Txt variant="bodyBold">Nothing saved yet.</Txt></Card> : (items.data ?? []).map((it) => (
            <Card key={it.id} style={{ padding: 12 }}>
              <Txt variant="caption" color={C.muted}>{it.messageId ? `Message #${it.messageId}` : it.resourceId ? `Resource #${it.resourceId}` : "Item"}</Txt>
              {it.note ? <Txt variant="body" style={{ marginTop: 4 }}>{it.note}</Txt> : null}
              <Pressable onPress={() => toggle.mutate({ id: it.id })} style={{ marginTop: 8 }}>
                <Txt variant="caption" color={C.red}>Remove</Txt>
              </Pressable>
            </Card>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
