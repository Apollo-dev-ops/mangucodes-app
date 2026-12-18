import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";

import { Avatar, BackBar, Button, Dialog, EmptyState, ErrorView, LoadingView, Screen, Txt } from "@/components/kit";
import { F, RADIUS } from "@/constants/design";
import { useAuth } from "@/hooks/use-auth";
import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { trpc } from "@/lib/trpc";
import { getSupabaseClient } from "@/lib/supabase";

export default function ChatScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ id?: string }>();
  const conversationId = Number(params.id);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [threadOpen, setThreadOpen] = useState<number | null>(null);
  const [editing, setEditing] = useState<{ id: number; content: string } | null>(null);
  const [editText, setEditText] = useState("");

  const messages = trpc.commons.messages.list.useQuery({ conversationId, limit: 50 }, { enabled: Boolean(user) && Number.isFinite(conversationId), refetchInterval: 4000 });

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client || !Number.isFinite(conversationId)) return;
    const channel = client
      .channel(`messages:${conversationId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages", filter: `conversationId=eq.${conversationId}` }, () => {
        messages.refetch();
      })
      .subscribe();
    return () => {
      client.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);
  const send = trpc.commons.messages.send.useMutation({ onSuccess: () => { setText(""); setReplyTo(null); messages.refetch(); } });
  const edit = trpc.commons.messages.edit.useMutation({ onSuccess: () => messages.refetch() });
  const del = trpc.commons.messages.delete.useMutation({ onSuccess: () => messages.refetch() });
  const react = trpc.commons.reactions.toggle.useMutation({ onSuccess: () => messages.refetch() });
  const threadReplies = trpc.commons.threads.replies.useQuery({ parentMessageId: threadOpen ?? 0 }, { enabled: threadOpen !== null });

  if (!user) {
    return <Screen responsive={responsive}><BackBar /><EmptyState icon="lock" title="Sign in to chat" action="Sign in" onAction={() => router.push("/welcome")} /></Screen>;
  }
  if (!Number.isFinite(conversationId)) {
    return <Screen responsive={responsive}><BackBar /><ErrorView message="Invalid conversation." /></Screen>;
  }
  if (messages.isLoading) return <Screen responsive={responsive}><BackBar /><LoadingView label="Loading messages" /></Screen>;
  if (messages.isError) return <Screen responsive={responsive}><BackBar /><ErrorView message="Could not load messages." onRetry={() => messages.refetch()} /></Screen>;

  const rows = messages.data ?? [];

  return (
    <Screen responsive={responsive}>
      <BackBar right={<Txt variant="caption" color={C.muted}>{rows.length} messages</Txt>} />
      <View style={{ flex: 1, paddingHorizontal: responsive.isMobile ? 12 : 20, paddingBottom: 12 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 8, maxWidth: 820, width: "100%", alignSelf: "center" }}>
          {rows.length === 0 ? (
            <EmptyState icon="message-square" title="No messages yet." body="Start the conversation below." />
          ) : (
            rows.map((m) => (
              <View key={m.id} style={{ flexDirection: "row", gap: 10, paddingVertical: 10, paddingHorizontal: 8, borderRadius: RADIUS.md, backgroundColor: threadOpen === m.id ? C.subtle : "transparent" }}>
                <Avatar name={`#${m.authorId}`} size={34} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <Txt variant="bodyBold">Member #{m.authorId}</Txt>
                    <Txt variant="caption" color={C.muted}>{new Date(m.createdAt as never).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</Txt>
                    {m.edited ? <Txt variant="caption" color={C.muted}>(edited)</Txt> : null}
                    {m.authorId === user.id ? <Txt variant="caption" color={C.cobalt}>you</Txt> : null}
                  </View>
                  <Txt variant="body" color={m.deletedAt ? C.muted : C.foreground} style={{ marginTop: 3, fontStyle: m.deletedAt ? "italic" : "normal" }}>
                    {m.deletedAt ? "Message deleted" : m.content}
                  </Txt>

                  <View style={{ flexDirection: "row", gap: 4, marginTop: 6, alignItems: "center", flexWrap: "wrap" }}>
                    <Pressable accessibilityRole="button" accessibilityLabel="React with thumbs up" onPress={() => react.mutate({ messageId: m.id, emoji: "👍" })} style={({ pressed }) => [{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.sm, backgroundColor: C.subtle }, pressed && { backgroundColor: C.hover }]}>
                      <Txt variant="caption" color={C.ink}>👍 React</Txt>
                    </Pressable>
                    <MessageAction label="Reply" onPress={() => setReplyTo(m.id)} active={replyTo === m.id} />
                    <MessageAction label="Thread" onPress={() => setThreadOpen(threadOpen === m.id ? null : m.id)} active={threadOpen === m.id} />
                    {m.authorId === user.id ? (
                      <>
                        <MessageAction label="Edit" onPress={() => { setEditing({ id: m.id, content: m.content }); setEditText(m.content); }} />
                        <MessageAction label="Delete" danger onPress={() => del.mutate({ id: m.id })} />
                      </>
                    ) : null}
                  </View>

                  {threadOpen === m.id ? (
                    <View style={{ marginTop: 8, padding: 12, backgroundColor: C.subtle, borderRadius: RADIUS.md, borderLeftWidth: 2, borderLeftColor: C.cobalt }}>
                      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                        <Txt variant="label" color={C.cobalt}>Thread</Txt>
                        <Pressable accessibilityRole="button" accessibilityLabel="Close thread" onPress={() => setThreadOpen(null)} hitSlop={8}>
                          <Txt variant="caption" color={C.muted}>Close</Txt>
                        </Pressable>
                      </View>
                      {(threadReplies.data ?? []).length === 0 ? (
                        <Txt variant="caption" color={C.muted} style={{ marginTop: 8 }}>No replies yet.</Txt>
                      ) : (
                        (threadReplies.data ?? []).map((r) => (
                          <View key={r.id} style={{ marginTop: 8 }}>
                            <Txt variant="bodyBold">Member #{r.authorId}</Txt>
                            <Txt variant="body" color={C.inkSoft}>{r.content}</Txt>
                          </View>
                        ))
                      )}
                    </View>
                  ) : null}
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {replyTo ? (
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", maxWidth: 820, width: "100%", alignSelf: "center", paddingHorizontal: 8, paddingVertical: 6, backgroundColor: C.subtle, borderRadius: RADIUS.sm, marginBottom: 6 }}>
            <Txt variant="caption" color={C.inkSoft}>Replying to message #{replyTo}</Txt>
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel reply" onPress={() => setReplyTo(null)} hitSlop={8}>
              <Feather name="x" size={14} color={C.muted} />
            </Pressable>
          </View>
        ) : null}
        <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end", maxWidth: 820, width: "100%", alignSelf: "center" }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write a message…"
            placeholderTextColor={C.muted}
            accessibilityLabel="Message"
            style={{
              flex: 1,
              minHeight: 44,
              maxHeight: 120,
              borderWidth: 1,
              borderColor: C.line,
              borderRadius: RADIUS.md,
              paddingHorizontal: 12,
              paddingVertical: 10,
              color: C.foreground,
              backgroundColor: C.surface,
              fontFamily: F.sansRegular,
              fontSize: 14,
              lineHeight: 22,
            }}
            multiline
          />
          <Button title="Send" small icon="send" onPress={() => { if (text.trim()) send.mutate({ conversationId, content: text.trim(), parentMessageId: replyTo ?? undefined }); }} loading={send.isPending} />
        </View>
      </View>

      <Dialog
        visible={editing !== null}
        title="Edit message"
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button title="Cancel" variant="outline" small onPress={() => setEditing(null)} />
            <Button
              title="Save"
              small
              loading={edit.isPending}
              onPress={() => {
                if (editing && editText.trim()) {
                  edit.mutate({ id: editing.id, content: editText.trim() });
                  setEditing(null);
                }
              }}
            />
          </>
        }
      >
        <TextInput
          value={editText}
          onChangeText={setEditText}
          multiline
          placeholder="Message"
          accessibilityLabel="Edit message"
          placeholderTextColor={C.muted}
          style={{
            borderWidth: 1,
            borderColor: C.line,
            borderRadius: RADIUS.md,
            paddingHorizontal: 12,
            paddingVertical: 10,
            color: C.foreground,
            backgroundColor: C.surface,
            fontFamily: F.sansRegular,
            fontSize: 14,
            lineHeight: 22,
            minHeight: 90,
            textAlignVertical: "top",
          }}
        />
      </Dialog>
    </Screen>
  );
}

function MessageAction({ label, onPress, active, danger }: { label: string; onPress: () => void; active?: boolean; danger?: boolean }) {
  const C = useDesignColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: Boolean(active) }}
      onPress={onPress}
      style={({ pressed }) => [{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.sm, backgroundColor: active ? C.accentSurface : "transparent" }, pressed && { backgroundColor: C.hover }]}
    >
      <Txt variant="caption" color={danger ? C.red : active ? C.cobalt : C.muted} style={{ fontFamily: F.sansMedium }}>
        {label}
      </Txt>
    </Pressable>
  );
}

