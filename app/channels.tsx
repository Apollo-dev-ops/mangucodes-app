import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";

import { BackBar, Button, Card, EmptyState, ErrorView, Field, ListRow, LoadingView, Screen, Txt } from "@/components/kit";
import { useAuth } from "@/hooks/use-auth";
import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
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
  const gutter = responsive.isMobile ? 16 : 24;

  if (channels.isLoading) return <Screen responsive={responsive}><BackBar /><LoadingView label="Loading channels" /></Screen>;
  if (channels.isError) return <Screen responsive={responsive}><BackBar /><ErrorView message="Could not load channels." onRetry={() => channels.refetch()} /></Screen>;

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Txt variant="label" color={C.cobalt}>Commons</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Channels.</Txt>
        <Txt variant="bodyLarge" color={C.inkSoft} style={{ marginTop: 6 }}>Persistent spaces for conversation.</Txt>

        {user ? (
          <Card style={{ marginTop: 18 }}>
            <Txt variant="h4">Create a channel</Txt>
            <View style={{ gap: 12, marginTop: 12 }}>
              <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. robotics" />
              <Field label="Slug" value={slug} onChangeText={setSlug} placeholder="robotics" autoCapitalize="none" />
              <Button
                title="Create channel"
                small
                icon="plus"
                style={{ alignSelf: "flex-start" }}
                loading={create.isPending}
                onPress={() => { if (name.trim() && slug.trim()) create.mutate({ name: name.trim(), slug: slug.trim() }); }}
              />
            </View>
          </Card>
        ) : null}

        <View style={{ marginTop: 18 }}>
          {(channels.data ?? []).length === 0 ? (
            <EmptyState icon="hash" title="No channels yet." body="Create the first channel for your club." />
          ) : (
            <Card padded={false}>
              {(channels.data ?? []).map((ch, index) => (
                <View key={ch.id} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                  <ListRow
                    icon="hash"
                    title={ch.name}
                    subtitle={ch.description ?? undefined}
                    onPress={() => router.push(`/channel?id=${ch.id}`)}
                    style={{ borderRadius: 0 }}
                  />
                </View>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
