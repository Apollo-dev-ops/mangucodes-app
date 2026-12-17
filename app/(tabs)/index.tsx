import { useResponsive } from "@/hooks/use-responsive";
import { useNow } from "@/hooks/use-now";
import { useDesignColors } from "@/hooks/use-design-colors";
import { Feather } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import React from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";

import { Avatar, BrandHeader, Button, Card, ErrorView, ProgressBar, Screen, SectionHeader, Skeleton, Txt } from "@/components/kit";
import { F, RADIUS } from "@/constants/design";
import { useAuth } from "@/hooks/use-auth";
import { compact, countdown, formatDate, timeAgo } from "@/lib/format";
import { trpc } from "@/lib/trpc";
import { BrandMark } from "@/components/brand-mark";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Habari ya asubuhi";
  if (hour < 17) return "Habari ya mchana";
  return "Habari ya jioni";
}

function todayLine() {
  return new Date()
    .toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })
    .toUpperCase();
}

export default function HomeScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const styles = createStyles(C);
  const router = useRouter();
  const { user } = useAuth();
  const authed = Boolean(user);
  const dashboard = trpc.home.dashboard.useQuery(undefined, { enabled: authed });
  const contests = trpc.contests.list.useQuery();
  const events = trpc.events.list.useQuery();
  const feed = trpc.community.feed.useQuery({ sort: "hot" }, { enabled: !authed });
  const socialFeed = trpc.social.feed.useQuery(undefined, { enabled: authed });

  const refreshing = dashboard.isRefetching || contests.isRefetching || events.isRefetching || feed.isRefetching || socialFeed.isRefetching;
  const onRefresh = () => {
    dashboard.refetch();
    contests.refetch();
    events.refetch();
    socialFeed.refetch();
    if (!authed) feed.refetch();
  };

  const data = dashboard.data;
  const now = useNow();
  const firstName = (data?.profile?.displayName ?? user?.name ?? "friend").split(" ")[0];
  const nextContest = (data?.contest ?? contests.data?.find((contest) => new Date(contest.startsAt).getTime() > now)) as
    | { slug: string; title: string; startsAt: Date | string; registeredCount?: number; registered?: boolean }
    | undefined;
  const upcomingEvents = (data?.events ?? events.data?.filter((event) => !event.past) ?? []).slice(0, 2);
  const trending = data?.trending ?? feed.data?.slice(0, 3) ?? [];
  const unread = data?.unread ?? 0;

  if (authed && dashboard.isLoading) {
    return (
      <Screen responsive={responsive}>
        <BrandHeader />
        <View style={{ padding: 20, gap: 14 }}>
          <Skeleton height={14} width="40%" />
          <Skeleton height={44} width="80%" />
          <Skeleton height={180} style={{ marginTop: 14 }} />
          <Skeleton height={90} />
          <Skeleton height={140} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen responsive={responsive}>
      <BrandHeader
        right={
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={() => router.push("/notifications")}
              style={({ pressed }) => [styles.bell, pressed && { opacity: 0.6 }]}
            >
              <Feather name="bell" size={18} color={C.ink} />
              {unread > 0 ? <View style={styles.badge} /> : null}
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={authed ? "Open profile" : "Sign in"} onPress={() => router.push(authed ? "/(tabs)/me" : "/welcome")}>
              <Avatar avatar={data?.profile?.avatar} name={firstName} size={44} />
            </Pressable>
          </>
        }
      />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.cobalt} />}
      >
        <Txt variant="label" color={C.cobalt} style={{ marginTop: 14 }}>{todayLine()}</Txt>
        <Txt variant="display" style={{ marginTop: 6 }}>
          {greeting()},{" "}
          <Txt variant="display" style={{ fontFamily: F.italic, color: C.cobalt }}>{firstName}.</Txt>
        </Txt>
        <Txt variant="body" color={C.muted} style={{ marginTop: 6 }}>
          {authed ? "Pick up where you left off, or try something new." : "Explore the club's learning paths, practice problems and community."}
        </Txt>

        <Card tone="paper" style={{ marginTop: 21, padding: 13 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <Txt variant="label" color={C.cobalt}>EXPLORE</Txt>
            <Txt variant="caption" color={C.muted}>Choose a useful next step</Txt>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {[
              { label: "Build", icon: "briefcase" as const, route: "/projects" as Href, tone: C.cobalt },
              { label: "Compete", icon: "award" as const, route: "/contests" as Href, tone: C.amber },
              { label: "Reflect", icon: "calendar" as const, route: "/events" as Href, tone: C.terracotta },
              { label: "Improve", icon: "book-open" as const, route: "/(tabs)/learn" as Href, tone: C.green },
            ].map((item) => (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                accessibilityLabel={`Explore ${item.label}`}
                onPress={() => router.push(item.route)}
                style={({ pressed }) => [styles.exploreItem, { borderColor: C.line }, pressed && styles.pressed]}
              >
                <Feather name={item.icon} size={16} color={item.tone} />
                <Txt variant="bodyBold" style={{ fontSize: 13 }}>{item.label}</Txt>
              </Pressable>
            ))}
          </View>
        </Card>

        {!authed ? (
          <Card tone="lime" style={{ marginTop: 20, borderColor: C.ink }}>
            <Txt variant="label" color={C.ink}>GUEST MODE</Txt>
            <Txt variant="heading" style={{ marginTop: 6 }}>Keep your progress with you.</Txt>
            <Txt variant="caption" color={C.inkSoft} style={{ marginTop: 6, lineHeight: 18 }}>
              Create an account or sign in to save your streak, submit code for feedback and join the conversation in The Lab.
            </Txt>
            <Button title="Sign in to continue" icon="arrow-right" onPress={() => router.push("/welcome")} style={{ marginTop: 14 }} />
          </Card>
        ) : (
          <Card tone="ink" style={{ marginTop: 20 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Txt variant="label" color={C.lime}>DAILY QUEST</Txt>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Feather name="zap" size={13} color={C.lime} />
                <Txt variant="monoSm" color={C.lime}>{data?.engagement?.streak ?? 0} DAY STREAK</Txt>
              </View>
            </View>
            <Txt variant="heading" color={C.paper} style={{ marginTop: 10, fontSize: 25, lineHeight: 30 }}>
              {data?.engagement?.goalMet ? "Quest complete. Go one further?" : "One lesson. Twenty minutes."}
            </Txt>
            <Txt variant="caption" color={C.muted} style={{ marginTop: 6 }}>
              {data?.engagement?.todayCount ?? 0} of {data?.engagement?.goal ?? 1} activities done today
            </Txt>
            <View style={{ flexDirection: "row", gap: 6, marginTop: 12 }}>
              {Array.from({ length: data?.engagement?.goal ?? 1 }).map((_, index) => (
                <View
                  key={index}
                  style={{
                    height: 7,
                    flex: 1,
                    borderRadius: 4,
                    backgroundColor: index < (data?.engagement?.todayCount ?? 0) ? C.lime : C.line,
                  }}
                />
              ))}
            </View>
            <Button
              title={data?.continuePath?.nextLesson ? `Continue: ${data.continuePath.nextLesson.title}` : "Browse learning paths"}
              variant="lime"
              icon="arrow-right"
              onPress={() =>
                data?.continuePath?.nextLesson
                  ? router.push(`/learn/${data.continuePath.slug}/${data.continuePath.nextLesson.slug}`)
                  : router.push("/(tabs)/learn")
              }
              style={{ marginTop: 16 }}
            />
          </Card>
        )}

        {authed && data?.engagement ? (
          <Card bordered style={{ marginTop: 12, paddingVertical: 14 }}>
            <View style={{ flexDirection: "row" }}>
              <View style={styles.stat}>
                <Txt variant="title" style={{ fontSize: 24, lineHeight: 28 }}>{data.engagement.streak}</Txt>
                <Txt variant="label" color={C.faint}>STREAK</Txt>
              </View>
              <View style={styles.statBorder}>
                <Txt variant="title" style={{ fontSize: 24, lineHeight: 28 }}>{compact(data.engagement.xp)}</Txt>
                <Txt variant="label" color={C.faint}>TOTAL XP</Txt>
              </View>
              <View style={[styles.statBorder, { flex: 1.5 }]}>
                <Txt
                  variant="title"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.62}
                  style={{ fontSize: 24, lineHeight: 28 }}
                >
                  {data.engagement.level.name}
                </Txt>
                <Txt variant="label" color={C.faint}>LEVEL {data.engagement.level.n}</Txt>
              </View>
            </View>
            <View style={{ marginTop: 12 }}>
              <ProgressBar value={data.engagement.level.progress} color={C.cobalt} height={5} />
            </View>
          </Card>
        ) : null}

        {authed && data?.continuePath ? (
          <>
            <SectionHeader label="KEEP GOING" title="Your current path" action="All paths" onAction={() => router.push("/(tabs)/learn")} />
            <Pressable onPress={() => router.push(`/learn/${data.continuePath?.slug}`)}>
              <Card style={{ borderLeftWidth: 4, borderLeftColor: C.lime }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <View style={{ flex: 1 }}>
                    <Txt variant="label" color={C.cobalt}>{data.continuePath.subject}</Txt>
                    <Txt variant="heading" style={{ marginTop: 5 }}>{data.continuePath.title}</Txt>
                  </View>
                  <Txt variant="monoSm" color={C.muted}>{data.continuePath.completed}/{data.continuePath.total}</Txt>
                </View>
                <View style={{ marginTop: 12 }}>
                  <ProgressBar value={(data.continuePath.completed / Math.max(1, data.continuePath.total)) * 100} color={C.cobalt} />
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
                  <Txt variant="caption" color={C.muted} numberOfLines={1} style={{ flex: 1 }}>
                    {data.continuePath.nextLesson ? `Next: ${data.continuePath.nextLesson.title}` : "Path complete. Mwalimu material."}
                  </Txt>
                  <Feather name="arrow-right" size={15} color={C.ink} />
                </View>
              </Card>
            </Pressable>
          </>
        ) : null}

        {nextContest ? (
          <>
            <SectionHeader label="COMPETE" title="Next contest" action="All contests" onAction={() => router.push("/contests")} />
            <Pressable onPress={() => router.push(`/contest/${nextContest.slug}`)}>
              <View style={styles.contest}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Txt variant="label" color={C.lime}>{countdown(nextContest.startsAt)}</Txt>
                  <Feather name="arrow-up-right" size={16} color={C.lime} />
                </View>
                <Txt variant="heading" color={C.paper} style={{ marginTop: 8 }}>{nextContest.title}</Txt>
                <View style={{ flexDirection: "row", gap: 16, marginTop: 12, alignItems: "center" }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                    <Feather name="calendar" size={12} color={C.muted} />
                    <Txt variant="monoSm" color={C.muted}>{formatDate(nextContest.startsAt)}</Txt>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                    <Feather name="users" size={12} color={C.muted} />
                    <Txt variant="monoSm" color={C.muted}>{nextContest.registeredCount ?? 0} registered</Txt>
                  </View>
                </View>
              </View>
            </Pressable>
          </>
        ) : null}

        {upcomingEvents.length ? (
          <>
            <SectionHeader label="SHOW UP" title="On the calendar" action="All events" onAction={() => router.push("/events")} />
            <View style={{ gap: 10 }}>
              {upcomingEvents.map((event) => (
                <Pressable key={event.id} onPress={() => router.push(`/event/${event.slug}`)}>
                  <Card style={{ padding: 14 }}>
                    <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                      <View style={styles.dateBox}>
                        <Txt variant="title" style={{ fontSize: 19, lineHeight: 21 }}>{new Date(event.startsAt).getDate()}</Txt>
                        <Txt variant="label" color={C.cobalt}>{new Date(event.startsAt).toLocaleDateString(undefined, { month: "short" })}</Txt>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Txt variant="bodyBold" numberOfLines={1}>{event.title}</Txt>
                        <Txt variant="caption" color={C.muted} style={{ marginTop: 2 }}>
                          {formatDate(event.startsAt)} · {event.location ?? "Venue TBA"}
                        </Txt>
                      </View>
                      <Feather name="chevron-right" size={16} color={C.faint} />
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        {authed ? (
          <>
            <SectionHeader label="YOUR CIRCLE" title="From people you follow" action="Following" onAction={() => router.push("/followers")} />
            {(data?.followingCount ?? 0) === 0 ? (
              <Card bordered style={{ padding: 18 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Feather name="users" size={16} color={C.cobalt} />
                  <Txt variant="bodyBold">You do not follow anyone yet.</Txt>
                </View>
                <Txt variant="caption" color={C.muted} style={{ marginTop: 6, lineHeight: 18 }}>
                  Follow members to see their posts, projects and finished lessons here.
                </Txt>
                <Button title="Find members" icon="search" onPress={() => router.push("/(tabs)/community")} style={{ marginTop: 12 }} small />
              </Card>
            ) : socialFeed.isError ? (
              <Card bordered style={{ padding: 16 }}>
                <Txt variant="caption" color={C.muted}>Could not load your feed.</Txt>
                <Button title="Try again" variant="outline" onPress={() => socialFeed.refetch()} style={{ marginTop: 10 }} small />
              </Card>
            ) : (socialFeed.data?.length ?? 0) === 0 ? (
              <Card bordered style={{ padding: 18 }}>
                <Txt variant="bodyBold">Nothing yet from your circle.</Txt>
                <Txt variant="caption" color={C.muted} style={{ marginTop: 6, lineHeight: 18 }}>
                  Posts, projects and finished lessons from the members you follow show up here.
                </Txt>
              </Card>
            ) : (
              <View style={{ gap: 10 }}>
                {socialFeed.data!.map((item) => (
                  <Pressable key={`${item.kind}-${item.link}`} onPress={() => router.push(item.link as Href)}>
                    <Card style={{ padding: 14 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Avatar avatar={item.actor.avatar} size={26} />
                        <Txt variant="monoSm" color={C.muted}>{item.actor.displayName}</Txt>
                        <Txt variant="monoSm" color={C.faint}>· {timeAgo(item.at)}</Txt>
                      </View>
                      <Txt variant="bodyBold" style={{ marginTop: 8 }} numberOfLines={2}>{item.title}</Txt>
                      <Txt variant="monoSm" color={C.cobalt} style={{ marginTop: 6 }}>{item.detail.toUpperCase()}</Txt>
                    </Card>
                  </Pressable>
                ))}
              </View>
            )}
          </>
        ) : null}

        <SectionHeader label="CONNECT" title="What members are saying" action="Open feed" onAction={() => router.push("/(tabs)/community")} />
        <View style={{ gap: 10 }}>
          {trending.map((post: any) => (
            <Pressable key={post.id} onPress={() => router.push(`/post/${post.id}`)}>
              <Card style={{ padding: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Avatar avatar={post.author?.avatar} size={26} />
                  <Txt variant="monoSm" color={C.muted}>{post.author?.displayName}</Txt>
                  <Txt variant="monoSm" color={C.faint}>· {timeAgo(post.createdAt)}</Txt>
                  {post.kind === "question" ? <Txt variant="label" color={C.cobalt}>QUESTION</Txt> : null}
                </View>
                <Txt variant="bodyBold" style={{ marginTop: 8 }} numberOfLines={2}>{post.title}</Txt>
                <View style={{ flexDirection: "row", gap: 14, marginTop: 8 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Feather name="arrow-up" size={12} color={C.muted} />
                    <Txt variant="monoSm" color={C.muted}>{post.voteCount ?? 0}</Txt>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Feather name="message-circle" size={12} color={C.muted} />
                    <Txt variant="monoSm" color={C.muted}>{post.commentCount ?? 0}</Txt>
                  </View>
                </View>
              </Card>
            </Pressable>
          ))}
          {!trending.length ? <Txt variant="caption" color={C.faint}>Connect is quiet. Be the first to post.</Txt> : null}
        </View>

        {authed && data?.announcements?.length ? (
          <>
            <SectionHeader label="FROM THE CLUB" title="Announcements" />
            <View style={{ gap: 8 }}>
              {data.announcements.map((announcement) => (
                <Pressable key={announcement.id} onPress={() => router.push(`/post/${announcement.id}`)} style={styles.announcement}>
                  <Feather name="volume-2" size={15} color={C.cobalt} />
                  <Txt variant="body" style={{ flex: 1 }} numberOfLines={2}>{announcement.title}</Txt>
                  <Feather name="chevron-right" size={15} color={C.faint} />
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        {dashboard.isError ? (
          <View style={{ marginTop: 20 }}>
            <ErrorView message={dashboard.error?.message} onRetry={() => dashboard.refetch()} />
          </View>
        ) : null}

        <View style={{ marginTop: 34, alignItems: "center", gap: 6 }}>
          <BrandMark size={24} />
          <Txt variant="monoSm" color={C.faint}>CODE IS A TEAM SPORT · MANGU HIGH SCHOOL</Txt>
        </View>
      </ScrollView>
    </Screen>
  );
}

const createStyles = (C: ReturnType<typeof useDesignColors>) => ({
  bell: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.lineDark,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    backgroundColor: C.cream,
  },
  badge: {
    position: "absolute" as const,
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.cobalt,
    borderWidth: 1,
    borderColor: C.cream,
  },
  exploreItem: {
    minHeight: 44,
    flexGrow: 1,
    flexBasis: "44%" as const,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    backgroundColor: C.cream,
  },
  pressed: { opacity: 0.75, transform: [{ scale: 0.985 }] },
  stat: { flex: 1 },
  statBorder: { flex: 1, borderLeftWidth: 1, borderLeftColor: C.line, paddingLeft: 12 },
  contest: { backgroundColor: C.ink, borderRadius: RADIUS.lg, padding: 18 },
  dateBox: {
    width: 48,
    height: 52,
    borderRadius: 10,
    backgroundColor: C.cobaltSoft,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  announcement: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 10,
    backgroundColor: C.cream,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: RADIUS.md,
    padding: 12,
  },
});
