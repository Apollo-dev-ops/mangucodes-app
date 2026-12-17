import { useResponsive } from "@/hooks/use-responsive";
import { useDesignColors } from "@/hooks/use-design-colors";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";

import { Avatar, BrandHeader, Button, Card, Chip, ErrorView, Screen, Segmented, Skeleton, Txt } from "@/components/kit";
import { PostCard } from "@/components/post-card";

import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

type Destination =
  | "overview"
  | "conversations"
  | "communities"
  | "messages"
  | "live"
  | "discover"
  | "saved"
  | "activity";

const DESTINATIONS: { value: Destination; label: string; icon: string }[] = [
  { value: "overview", label: "Overview", icon: "grid" },
  { value: "conversations", label: "Conversations", icon: "message-square" },
  { value: "communities", label: "Communities", icon: "users" },
  { value: "messages", label: "Messages", icon: "inbox" },
  { value: "live", label: "Live", icon: "radio" },
  { value: "discover", label: "Discover", icon: "compass" },
  { value: "saved", label: "Saved", icon: "bookmark" },
  { value: "activity", label: "Activity", icon: "bell" },
];

export default function CommunityScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const styles = createStyles(C);
  const router = useRouter();
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const [sort, setSort] = useState<"hot" | "new">("hot");
  const [community, setCommunity] = useState("all");
  const [destination, setDestination] = useState<Destination>("conversations");

  const handleDestination = (value: Destination) => {
    if (value === "discover") { router.push("/search"); return; }
    if (value === "saved") { router.push("/saved"); return; }
    if (value === "activity") { router.push("/notifications"); return; }
    if (value === "messages") { router.push("/messages"); return; }
    setDestination(value);
  };

  const communities = trpc.community.communities.useQuery();
  const feed = trpc.community.feed.useQuery({ sort, community });
  const suggestions = trpc.social.suggestions.useQuery({ limit: 8 }, { enabled: Boolean(user) });
  const followSuggestion = trpc.social.follow.useMutation({ onSuccess: () => void suggestions.refetch() });
  const vote = trpc.community.vote.useMutation({
    onSuccess: () => {
      utils.community.feed.invalidate();
    },
    onError: () => router.push("/welcome"),
  });

  const renderDestination = () => {
    switch (destination) {
      case "overview":
        return (
          <View style={{ gap: 14, marginTop: 12 }}>
            <Card style={{ padding: 16 }}>
              <Txt variant="label" color={C.cobalt}>WELCOME TO THE COMMONS</Txt>
              <Txt variant="heading" style={{ marginTop: 6 }}>Your community hub.</Txt>
              <Txt variant="body" color={C.muted} style={{ marginTop: 6 }}>
                Channels, communities, messages and activity all live here. Pick a
                destination above to get started.
              </Txt>
            </Card>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              <Pressable onPress={() => router.push("/channels")} style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.8 }]}>
                <Feather name="hash" size={18} color={C.cobalt} />
                <Txt variant="bodyBold" style={{ marginTop: 6 }}>Channels</Txt>
              </Pressable>
              <Pressable onPress={() => router.push("/messages")} style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.8 }]}>
                <Feather name="inbox" size={18} color={C.cobalt} />
                <Txt variant="bodyBold" style={{ marginTop: 6 }}>Messages</Txt>
              </Pressable>
              <Pressable onPress={() => router.push("/saved")} style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.8 }]}>
                <Feather name="bookmark" size={18} color={C.cobalt} />
                <Txt variant="bodyBold" style={{ marginTop: 6 }}>Saved</Txt>
              </Pressable>
              <Pressable onPress={() => router.push("/moderation")} style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.8 }]}>
                <Feather name="shield" size={18} color={C.cobalt} />
                <Txt variant="bodyBold" style={{ marginTop: 6 }}>Moderation</Txt>
              </Pressable>
              <Pressable onPress={() => router.push("/notification-settings")} style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.8 }]}>
                <Feather name="bell" size={18} color={C.cobalt} />
                <Txt variant="bodyBold" style={{ marginTop: 6 }}>Notifs</Txt>
              </Pressable>
              <Pressable onPress={() => router.push("/commons-profile")} style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.8 }]}>
                <Feather name="user" size={18} color={C.cobalt} />
                <Txt variant="bodyBold" style={{ marginTop: 6 }}>Profile</Txt>
              </Pressable>
              <Pressable onPress={() => router.push("/ai-assistant")} style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.8 }]}>
                <Feather name="cpu" size={18} color={C.cobalt} />
                <Txt variant="bodyBold" style={{ marginTop: 6 }}>AI</Txt>
              </Pressable>
              {DESTINATIONS.filter((d) => d.value !== "overview").map((d) => (
                <Pressable
                  key={d.value}
                  onPress={() => setDestination(d.value)}
                  style={({ pressed }) => [styles.destCard, pressed && { opacity: 0.8 }]}
                >
                  <Feather name={d.icon as any} size={18} color={C.cobalt} />
                  <Txt variant="bodyBold" style={{ marginTop: 6 }}>{d.label}</Txt>
                </Pressable>
              ))}
            </View>
          </View>
        );
      case "communities":
        return (
          <View style={{ gap: 10, marginTop: 12 }}>
            <Txt variant="body" color={C.muted}>
              Browse and join communities. Tap a chip to filter conversations.
            </Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingVertical: 8 }}>
              <Chip label="✳ All spaces" active={community === "all"} onPress={() => { setCommunity("all"); setDestination("conversations"); }} />
              {(communities.data ?? []).map((item) => (
                <Chip
                  key={item.slug}
                  label={`${item.icon} ${item.name}`}
                  active={community === item.slug}
                  onPress={() => { setCommunity(item.slug); setDestination("conversations"); }}
                />
              ))}
            </ScrollView>
          </View>
        );
      case "messages":
        return (
          <Card style={{ marginTop: 12, padding: 16 }}>
            <Txt variant="bodyBold">Direct and group messages</Txt>
            <Txt variant="caption" color={C.muted} style={{ marginTop: 5 }}>
              Coming soon. One-to-one and group conversations will appear here.
            </Txt>
          </Card>
        );
      case "live":
        return (
          <Card style={{ marginTop: 12, padding: 16 }}>
            <Txt variant="bodyBold">Live sessions</Txt>
            <Txt variant="caption" color={C.muted} style={{ marginTop: 5 }}>
              Coming soon. Voice rooms, study sessions and events will appear here.
            </Txt>
          </Card>
        );
      case "discover":
      case "saved":
      case "activity":
        return null;
      case "conversations":
      default:
        return null;
    }
  };

  return (
    <Screen responsive={responsive}>
      <BrandHeader
        right={
          <>
            <Pressable accessibilityRole="button" accessibilityLabel="Open leaderboard" onPress={() => router.push("/leaderboard")} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
              <Feather name="award" size={19} color={C.ink} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Search commons" onPress={() => router.push("/search")} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
              <Feather name="search" size={19} color={C.ink} />
            </Pressable>
          </>
        }
      />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={feed.isRefetching} onRefresh={() => { feed.refetch(); }} tintColor={C.cobalt} />}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <Txt variant="label" color={C.cobalt}>COMMONS</Txt>
            <Txt variant="display" style={{ marginTop: 4 }}>The Commons.</Txt>
          </View>
          <Txt variant="monoSm" color={C.faint} style={{ marginBottom: 8 }}>{feed.data?.length ?? 0} POSTS</Txt>
        </View>
        <Txt variant="body" color={C.muted} style={{ marginTop: 6, maxWidth: 340 }}>
          Questions, build logs and honest feedback. Ask small, share early, help someone else.
        </Txt>

        {/* Destination switcher */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingVertical: 12 }}>
          {DESTINATIONS.map((d) => (
            <Chip
              key={d.value}
              label={`${d.label}`}
              active={destination === d.value}
              onPress={() => handleDestination(d.value)}
            />
          ))}
        </ScrollView>

        {destination !== "conversations" && destination !== "overview" ? renderDestination() : null}

        {destination === "overview" ? renderDestination() : null}

        {destination === "conversations" ? (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
              <Segmented
                options={[
                  { value: "hot", label: "Hot" },
                  { value: "new", label: "New" },
                ]}
                value={sort}
                onChange={(value) => setSort(value as "hot" | "new")}
              />
              {user ? (
                <Pressable onPress={() => router.push("/post/new")} style={({ pressed }) => [styles.compose, pressed && { opacity: 0.8 }]}>
                  <Feather name="edit-3" size={14} color={C.ink} />
                  <Txt variant="label" color={C.ink}>SHARE</Txt>
                </Pressable>
              ) : null}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingVertical: 14, paddingRight: 20 }}>
              <Chip label="✳ All spaces" active={community === "all"} onPress={() => setCommunity("all")} />
              {(communities.data ?? []).map((item) => (
                <Chip
                  key={item.slug}
                  label={`${item.icon} ${item.name}`}
                  active={community === item.slug}
                  onPress={() => setCommunity(item.slug)}
                />
              ))}
            </ScrollView>

            {user && suggestions.data?.length ? (
              <View style={{ marginBottom: 16 }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Txt variant="label" color={C.cobalt}>MEMBERS TO FOLLOW</Txt>
                  <Pressable accessibilityRole="link" onPress={() => router.push("/followers")} hitSlop={8}>
                    <Txt variant="monoSm" color={C.muted}>YOUR NETWORK</Txt>
                  </Pressable>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 9, paddingRight: 20 }}>
                  {suggestions.data.map((member) => (
                    <Card key={member.userId} style={{ width: 168, padding: 12 }}>
                      <Pressable accessibilityRole="link" onPress={() => router.push(`/member/${member.username}`)} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Avatar avatar={member.avatar} size={32} />
                        <View style={{ flex: 1 }}>
                          <Txt variant="bodyBold" numberOfLines={1}>{member.displayName}</Txt>
                          <Txt variant="monoSm" color={C.faint} numberOfLines={1}>@{member.username}</Txt>
                        </View>
                      </Pressable>
                      <Button title={`Follow`} variant="lime" small onPress={() => followSuggestion.mutate({ username: member.username })} loading={followSuggestion.isPending} style={{ marginTop: 8 }} />
                    </Card>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {feed.isLoading ? (
              <View style={{ gap: 10 }}>
                <Skeleton height={150} />
                <Skeleton height={130} />
                <Skeleton height={150} />
              </View>
            ) : feed.isError ? (
              <ErrorView message={feed.error.message} onRetry={() => feed.refetch()} />
            ) : feed.data?.length ? (
              <View style={{ gap: 11 }}>
                {feed.data.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post as any}
                    onPress={() => router.push(`/post/${post.id}`)}
                    onAuthor={() => router.push(`/member/${post.author.username}`)}
                    onVote={(value) => (user ? vote.mutate({ postId: post.id, value }) : router.push("/welcome"))}
                  />
                ))}
              </View>
            ) : (
              <View style={{ alignItems: "center", padding: 30 }}>
                <Feather name="message-circle" size={24} color={C.faint} />
                <Txt variant="body" color={C.muted} style={{ marginTop: 8 }}>Nothing here yet. Have a question or a build to share?</Txt>
              </View>
            )}

            <View style={{ marginTop: 22, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" }}>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.lime }} />
              <Txt variant="monoSm" color={C.faint}>BE KIND. SHOW YOUR WORK. CITE YOUR SOURCES.</Txt>
            </View>
          </>
        ) : null}

      </ScrollView>

      <Pressable
        accessibilityLabel="New post"
        onPress={() => router.push(user ? "/post/new" : "/welcome")}
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }]}
      >
        <Feather name="plus" size={24} color={C.ink} />
      </Pressable>
    </Screen>
  );
}

const createStyles = (C: ReturnType<typeof useDesignColors>) => ({
  compose: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 6,
    backgroundColor: C.lime,
    borderWidth: 1,
    borderColor: C.ink,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  fab: {
    position: "absolute" as const,
    right: 20,
    bottom: 20,
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: C.lime,
    borderWidth: 1.5,
    borderColor: C.ink,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    shadowColor: C.ink,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  destCard: {
    width: 110,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.cream,
  },
});
