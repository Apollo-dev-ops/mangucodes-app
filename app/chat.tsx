import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, TextInput, View } from "react-native";
import { BackBar, Button, ErrorView, LoadingView, Screen, Txt } from "@/components/kit";
import { useAuth } from "@/hooks/use-auth";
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
    return <Screen responsive={responsive}><BackBar /><View style={{ padding: 24, alignItems: "center" }}><Txt variant="heading">Sign in to chat</Txt><Button title="Sign in" onPress={() => router.push("/welcome")} style={{ marginTop: 16 }} /></View></Screen>;
  }
  if (!Number.isFinite(conversationId)) {
    return <Screen responsive={responsive}><BackBar /><ErrorView message="Invalid conversation." /></Screen>;
  }
  if (messages.isLoading) return <Screen responsive={responsive}><BackBar /><LoadingView label="Loading messages" /></Screen>;
  if (messages.isError) return <Screen responsive={responsive}><BackBar /><ErrorView message="Could not load messages." onRetry={() => messages.refetch()} /></Screen>;

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <View style={{ flex: 1, paddingHorizontal: 16, paddingBottom: 16 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 12, gap: 10 }}>
          {(messages.data ?? []).map((m) => (
            <View key={m.id} style={{ padding: 10, borderRadius: 10, backgroundColor: C.cream, borderWidth: 1, borderColor: C.line }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <Txt variant="bodyBold">#{m.authorId}</Txt>
                <Txt variant="monoSm" color={C.faint}>{new Date(m.createdAt as any).toLocaleTimeString()}</Txt>
                {m.edited ? <Txt variant="monoSm" color={C.faint}>(edited)</Txt> : null}
              </View>
              <Txt variant="body" color={C.ink}>{m.deletedAt ? "Message deleted" : m.content}</Txt>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 8, alignItems: "center" }}>
                <Pressable onPress={() => react.mutate({ messageId: m.id, emoji: "👍" })}><Txt variant="caption" color={C.cobalt}>👍</Txt></Pressable>
                <Pressable onPress={() => setReplyTo(m.id)}><Txt variant="caption" color={C.cobalt}>Reply</Txt></Pressable>
                <Pressable onPress={() => setThreadOpen(m.id)}><Txt variant="caption" color={C.cobalt}>Thread</Txt></Pressable>
                {m.authorId === user.id ? (
                  <>
                    <Pressable onPress={() => { setEditing({ id: m.id, content: m.content }); setEditText(m.content); }}><Txt variant="caption" color={C.cobalt}>Edit</Txt></Pressable>
                    <Pressable onPress={() => del.mutate({ id: m.id })}><Txt variant="caption" color={C.red}>Delete</Txt></Pressable>
                  </>
                ) : null}
              </View>
              {threadOpen === m.id ? (
                <View style={{ marginTop: 8, padding: 8, backgroundColor: C.white, borderRadius: 8 }}>
                  <Txt variant="label" color={C.cobalt}>THREAD</Txt>
                  {(threadReplies.data ?? []).map((r) => (
                    <View key={r.id} style={{ marginTop: 6 }}><Txt variant="bodyBold">#{r.authorId}</Txt><Txt variant="body">{r.content}</Txt></View>
                  ))}
                  <Pressable onPress={() => setThreadOpen(null)} style={{ marginTop: 6 }}><Txt variant="caption" color={C.muted}>Close</Txt></Pressable>
                </View>
              ) : null}
            </View>
          ))}
        </ScrollView>
        {replyTo ? <Txt variant="caption" color={C.muted}>Replying to #{replyTo}</Txt> : null}
        <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message"
            placeholderTextColor={C.faint}
            style={{ flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: C.ink, backgroundColor: C.white }}
            multiline
          />
          <Button title="Send" small onPress={() => { if (text.trim()) send.mutate({ conversationId, content: text.trim(), parentMessageId: replyTo ?? undefined }); }} loading={send.isPending} />
        </View>
      </View>
      <Modal visible={editing !== null} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 }}>
          <View style={{ backgroundColor: C.white, borderRadius: 12, padding: 16, gap: 12 }}>
            <Txt variant="heading">Edit message</Txt>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              multiline
              placeholder="Message"
              placeholderTextColor={C.faint}
              style={{ borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: C.ink, backgroundColor: C.cream, minHeight: 80, textAlignVertical: "top" }}
            />
            <View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
              <Button title="Cancel" variant="outline" small onPress={() => setEditing(null)} />
              <Button title="Save" small loading={edit.isPending} onPress={() => { if (editing && editText.trim()) { edit.mutate({ id: editing.id, content: editText.trim() }); setEditing(null); } }} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
