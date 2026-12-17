import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, View } from "react-native";

import { Avatar, Card, Chip, Txt } from "@/components/kit";
import { C, F, RADIUS } from "@/constants/design";
import { timeAgo } from "@/lib/format";

export type FeedPost = {
  id: number;
  title: string;
  body: string;
  kind: string;
  code?: string | null;
  language?: string | null;
  tags?: string | null;
  pinned: boolean;
  acceptedCommentId?: number | null;
  createdAt: Date | string;
  author: {
    displayName: string;
    username: string;
    avatar: string;
    staffRole: string;
  };
  community: { name: string; slug: string; icon: string } | null;
  voteCount: number;
  commentCount: number;
  myVote: number;
};

const KIND_LABEL: Record<string, string> = {
  question: "QUESTION",
  code: "CODE",
  project: "PROJECT",
  announcement: "ANNOUNCEMENT",
  text: "DISCUSSION",
};

export function PostCard({
  post,
  onPress,
  onVote,
  onAuthor,
}: {
  post: FeedPost;
  onPress: () => void;
  onVote?: (value: number) => void;
  onAuthor?: () => void;
}) {
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <Pressable onPress={onPress} style={({ pressed }) => [{ padding: 15, paddingBottom: 10 }, pressed && { opacity: 0.85 }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Pressable onPress={onAuthor} hitSlop={6}>
            <Avatar avatar={post.author.avatar} size={28} />
          </Pressable>
          <Pressable onPress={onAuthor} style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <Txt variant="monoSm" color={C.ink}>{post.author.displayName}</Txt>
              {post.author.staffRole !== "none" ? <Txt variant="monoSm" color={C.cobalt}>✦</Txt> : null}
            </View>
            <Txt variant="monoSm" color={C.faint}>
              {post.community ? `${post.community.name} · ` : ""}{timeAgo(post.createdAt)}
            </Txt>
          </Pressable>
          {post.pinned ? <Feather name="bookmark" size={12} color={C.cobalt} /> : null}
          <Chip
            label={KIND_LABEL[post.kind] ?? "DISCUSSION"}
            tone={post.kind === "question" ? "cobalt" : post.kind === "announcement" ? "warning" : post.kind === "code" ? "success" : "default"}
          />
        </View>

        <Txt variant="subhead" style={{ marginTop: 10, fontFamily: F.sansBold }} numberOfLines={3}>
          {post.title}
        </Txt>
        <Txt variant="caption" color={C.muted} numberOfLines={3} style={{ marginTop: 5, lineHeight: 18 }}>
          {post.body.replace(/[#*`>]/g, "").slice(0, 240)}
        </Txt>

        {post.code ? (
          <View style={styles.code}>
            <Txt variant="monoSm" color={C.lime} style={{ marginBottom: 4 }}>{post.language ?? "code"}</Txt>
            <Txt variant="monoSm" color={C.codeText} numberOfLines={3}>{post.code}</Txt>
          </View>
        ) : null}

        {post.tags ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 9 }}>
            {post.tags.split(",").slice(0, 3).map((tag) => (
              <Txt key={tag} variant="monoSm" color={C.cobalt}>#{tag.trim()}</Txt>
            ))}
          </View>
        ) : null}
      </Pressable>

      <View style={styles.footer}>
        <View style={styles.voteGroup}>
          <Pressable
            accessibilityLabel="Upvote"
            onPress={() => onVote?.(post.myVote === 1 ? 0 : 1)}
            style={({ pressed }) => [styles.voteButton, post.myVote === 1 && { backgroundColor: C.lime }, pressed && { opacity: 0.7 }]}
          >
            <Feather name="arrow-up" size={13} color={post.myVote === 1 ? C.ink : C.muted} />
          </Pressable>
          <Txt variant="monoSm" color={post.myVote !== 0 ? C.ink : C.muted} style={{ minWidth: 18, textAlign: "center" }}>
            {post.voteCount}
          </Txt>
          <Pressable
            accessibilityLabel="Downvote"
            onPress={() => onVote?.(post.myVote === -1 ? 0 : -1)}
            style={({ pressed }) => [styles.voteButton, post.myVote === -1 && { backgroundColor: C.redSoft }, pressed && { opacity: 0.7 }]}
          >
            <Feather name="arrow-down" size={13} color={post.myVote === -1 ? C.red : C.muted} />
          </Pressable>
        </View>
        <Pressable onPress={onPress} style={({ pressed }) => [styles.commentButton, pressed && { opacity: 0.7 }]}>
          <Feather name="message-circle" size={14} color={C.muted} />
          <Txt variant="monoSm" color={C.muted}>{post.commentCount} {post.commentCount === 1 ? "reply" : "replies"}</Txt>
          {post.acceptedCommentId ? <Feather name="check-circle" size={13} color={C.green} /> : null}
        </Pressable>
        <View style={{ flex: 1 }} />
        <Feather name="arrow-up-right" size={14} color={C.faint} />
      </View>
    </Card>
  );
}

const styles = {
  code: { backgroundColor: C.code, borderRadius: RADIUS.sm, padding: 10, marginTop: 10 },
  footer: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: C.line,
    backgroundColor: C.paper,
  },
  voteGroup: { flexDirection: "row" as const, alignItems: "center" as const, gap: 2 },
  voteButton: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    backgroundColor: C.cream,
    borderWidth: 1,
    borderColor: C.line,
  },
  commentButton: { flexDirection: "row" as const, alignItems: "center" as const, gap: 5 },
};
