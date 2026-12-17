import { useResponsive } from "@/hooks/use-responsive";
import { useDesignColors } from "@/hooks/use-design-colors";
import { Feather } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import React from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";

import { Avatar, BrandHeader, Button, Card, ErrorView, ProgressBar, Screen, Skeleton, Txt } from "@/components/kit";
import { BrandMark } from "@/components/brand-mark";
import { RADIUS, STAFF_LABEL } from "@/constants/design";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

const ACHIEVEMENT_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  book: "book",
  graduation: "award",
  check: "check-circle",
  code: "code",
  rocket: "send",
  message: "message-circle",
  flame: "zap",
  zap: "zap",
};

const SKILL_ORDER = ["beginner", "developing", "intermediate", "advanced", "expert"] as const;

const MENU: { icon: keyof typeof Feather.glyphMap; label: string; route: Href }[] = [
  { icon: "layers", label: "My learning", route: "/(tabs)/learn" },
  { icon: "book-open", label: "Book library", route: "/library" },
  { icon: "terminal", label: "My submissions", route: "/submissions" },
  { icon: "folder", label: "My projects", route: "/projects" },
  { icon: "award", label: "Leaderboard", route: "/leaderboard" },
  { icon: "bell", label: "Notifications", route: "/notifications" },
  { icon: "settings", label: "Settings", route: "/settings" },
  { icon: "life-buoy", label: "Support & resources", route: "/support" },
  { icon: "info", label: "About ManguCodes", route: "/about" },
];

export default function MeScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const styles = createStyles(C);
  const router = useRouter();
  const { user, logout } = useAuth();
  const profile = trpc.profile.me.useQuery(undefined, { enabled: Boolean(user) });
  const learning = trpc.learn.myLearning.useQuery(undefined, { enabled: Boolean(user) });
  const notifications = trpc.notifications.list.useQuery(undefined, { enabled: Boolean(user) });
  const utils = trpc.useUtils();

  const signOut = async () => {
    await logout();
    utils.invalidate();
    router.replace("/welcome");
  };

  if (!user) {
    return (
      <Screen responsive={responsive}>
        <BrandHeader />
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Txt variant="label" color={C.cobalt} style={{ marginTop: 12 }}>YOUR CORNER</Txt>
          <Txt variant="display" style={{ marginTop: 4 }}>Me.</Txt>
          <Card tone="lime" style={{ marginTop: 22, borderColor: C.ink }}>
            <BrandMark size={54} />
            <Txt variant="heading" style={{ marginTop: 14 }}>Sign in to make this yours.</Txt>
            <Txt variant="body" color={C.inkSoft} style={{ marginTop: 6 }}>
              Your streak, XP, solved problems, projects and drafts all live here once you join.
            </Txt>
            <Button title="Sign in to continue" icon="arrow-right" onPress={() => router.push("/welcome")} style={{ marginTop: 16 }} />
          </Card>
          <Card style={{ marginTop: 12 }}>
            <Txt variant="label" color={C.cobalt}>WHAT YOU GET</Txt>
            {["A public member profile", "XP, levels and club achievements", "A submission history with mentor feedback", "Access to contests and project showcases"].map((item) => (
              <View key={item} style={{ flexDirection: "row", gap: 9, marginTop: 10, alignItems: "center" }}>
                <Feather name="check" size={14} color={C.green} />
                <Txt variant="body" style={{ flex: 1 }}>{item}</Txt>
              </View>
            ))}
          </Card>
        </ScrollView>
      </Screen>
    );
  }

  if (profile.isLoading) {
    return (
      <Screen responsive={responsive}>
        <BrandHeader />
        <View style={{ padding: 20, gap: 12 }}>
          <Skeleton height={80} />
          <Skeleton height={150} />
          <Skeleton height={200} />
        </View>
      </Screen>
    );
  }

  if (profile.isError) {
    return (
      <Screen responsive={responsive}>
        <BrandHeader />
        <ErrorView message={profile.error.message} onRetry={() => profile.refetch()} />
      </Screen>
    );
  }

  const data = profile.data;
  if (!data) {
    router.replace("/onboarding");
    return null;
  }

  const { profile: me, engagement } = data;
  const staff = STAFF_LABEL[me.staffRole];
  const lessonsDone = (learning.data ?? []).reduce((sum, item) => sum + item.completed, 0);
  const unread = notifications.data?.unread ?? 0;
  const nextLevel = engagement.level.nextMin;

  return (
    <Screen responsive={responsive}>
      <BrandHeader
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="Open settings" onPress={() => router.push("/settings")} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
            <Feather name="settings" size={19} color={C.ink} />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={profile.isRefetching}
            onRefresh={() => {
              profile.refetch();
              learning.refetch();
              notifications.refetch();
            }}
            tintColor={C.cobalt}
          />
        }
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginTop: 14 }}>
          <Avatar avatar={me.avatar} size={66} />
          <View style={{ flex: 1 }}>
            <Txt variant="title" style={{ fontSize: 26, lineHeight: 30 }}>{me.displayName}</Txt>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 3 }}>
              <Txt variant="monoSm" color={C.muted}>@{me.username}</Txt>
              {staff ? (
                <View style={styles.staff}>
                  <Txt variant="monoSm" color={C.cobalt}>{staff.toUpperCase()}</Txt>
                </View>
              ) : null}
            </View>
          </View>
          <Pressable onPress={() => router.push("/settings")} style={styles.edit}>
            <Feather name="edit-2" size={14} color={C.ink} />
          </Pressable>
        </View>

        {me.bio ? <Txt variant="body" color={C.inkSoft} style={{ marginTop: 14, lineHeight: 22 }}>{me.bio}</Txt> : null}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
          {me.interests
            ? me.interests.split(",").filter(Boolean).map((interest) => (
                <View key={interest} style={styles.interest}>
                  <Txt variant="monoSm" color={C.muted}>{interest.trim()}</Txt>
                </View>
              ))
            : null}
        </View>

        <Card tone="ink" style={{ marginTop: 20 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View>
              <Txt variant="label" color={C.lime}>LEVEL {engagement.level.n}</Txt>
              <Txt variant="title" color={C.paper} style={{ marginTop: 3, fontSize: 27 }}>{engagement.level.name}</Txt>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Txt variant="title" color={C.lime} style={{ fontSize: 25 }}>{engagement.xp}</Txt>
              <Txt variant="label" color={C.muted}>TOTAL XP</Txt>
            </View>
          </View>
          <View style={{ marginTop: 14 }}>
            <ProgressBar value={engagement.level.progress} color={C.lime} track={C.line} height={6} />
          </View>
          <Txt variant="monoSm" color={C.muted} style={{ marginTop: 7 }}>
            {nextLevel ? `${nextLevel - engagement.xp} XP to the next level` : "Top level. You are the standard."}
          </Txt>
          <View style={{ flexDirection: "row", marginTop: 14, paddingTop: 13, borderTopWidth: 1, borderTopColor: C.line }}>
            <View style={{ flex: 1 }}>
              <Txt variant="subhead" color={C.paper}>{engagement.streak} days</Txt>
              <Txt variant="label" color={C.muted}>STREAK</Txt>
            </View>
            <View style={{ flex: 1, borderLeftWidth: 1, borderLeftColor: C.line, paddingLeft: 12 }}>
              <Txt variant="subhead" color={C.paper}>{engagement.todayCount}/{engagement.goal}</Txt>
              <Txt variant="label" color={C.muted}>TODAY</Txt>
            </View>
            <View style={{ flex: 1, borderLeftWidth: 1, borderLeftColor: C.line, paddingLeft: 12 }}>
              <Txt variant="subhead" color={C.paper}>{engagement.acceptedCount}</Txt>
              <Txt variant="label" color={C.muted}>SOLVED</Txt>
            </View>
          </View>
        </Card>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <Card style={{ flex: 0.8, padding: 13, minHeight: 84, justifyContent: "space-between" }}>
            <Txt variant="title" style={{ fontSize: 23, lineHeight: 26 }}>{lessonsDone}</Txt>
            <Txt variant="label" color={C.faint} numberOfLines={1}>LESSONS</Txt>
          </Card>
          <Card style={{ flex: 0.9, padding: 13, minHeight: 84, justifyContent: "space-between" }}>
            <Txt variant="title" style={{ fontSize: 23, lineHeight: 26 }}>{engagement.earnedCount}/{engagement.achievements.length}</Txt>
            <Txt variant="label" color={C.faint} numberOfLines={1}>BADGES</Txt>
          </Card>
          <Card style={{ flex: 1.3, padding: 13, minHeight: 84, justifyContent: "space-between" }}>
            <Txt variant="title" numberOfLines={1} style={{ fontSize: 23, lineHeight: 26 }}>
              LVL {Math.max(1, SKILL_ORDER.indexOf(me.skillLevel as (typeof SKILL_ORDER)[number]) + 1)}
            </Txt>
            <Txt variant="label" color={C.faint} numberOfLines={1} style={{ fontSize: 9, letterSpacing: 0.9 }}>
              {me.skillLevel.toUpperCase()}
            </Txt>
          </Card>
        </View>

        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 26, marginBottom: 12 }}>
          <View>
            <Txt variant="label" color={C.cobalt}>TROPHY CABINET</Txt>
            <Txt variant="heading" style={{ marginTop: 3 }}>Achievements</Txt>
          </View>
          <Txt variant="monoSm" color={C.faint}>{engagement.earnedCount} EARNED</Txt>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9 }}>
          {engagement.achievements.map((achievement) => (
            <View key={achievement.key} style={[styles.achievement, !achievement.earned && { opacity: 0.45 }]}>
              <View style={[styles.achievementIcon, achievement.earned && { backgroundColor: C.lime, borderColor: C.ink }]}>
                <Feather name={ACHIEVEMENT_ICONS[achievement.icon] ?? "award"} size={16} color={C.ink} />
              </View>
              <Txt variant="bodyBold" style={{ marginTop: 8 }}>{achievement.title}</Txt>
              <Txt variant="caption" color={C.muted} style={{ marginTop: 2, lineHeight: 16 }}>{achievement.desc}</Txt>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 26 }}>
          <Card style={{ padding: 0 }}>
            {MENU.map((item, index) => (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                onPress={() => router.push(item.route)}
                style={({ pressed }) => [styles.menuRow, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.paper }]}
              >
                <View style={styles.menuIcon}>
                  <Feather name={item.icon} size={15} color={C.ink} />
                </View>
                <Txt variant="body" style={{ flex: 1 }}>{item.label}</Txt>
                {item.route === "/notifications" && unread > 0 ? (
                  <View style={styles.unread}>
                    <Txt variant="monoSm" color={C.paper}>{unread}</Txt>
                  </View>
                ) : null}
                <Feather name="chevron-right" size={15} color={C.faint} />
              </Pressable>
            ))}
          </Card>
        </View>

        <Button title="Sign out" variant="outline" icon="log-out" onPress={signOut} style={{ marginTop: 20 }} />
        <Txt variant="monoSm" color={C.faint} center style={{ marginTop: 14 }}>MANGUCODES · V1.0 · BUILT IN THE LAB</Txt>
      </ScrollView>
    </Screen>
  );
}

const createStyles = (C: ReturnType<typeof useDesignColors>) => ({
  staff: { backgroundColor: C.cobaltSoft, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2 },
  edit: { width: 44, height: 44, borderRadius: 13, backgroundColor: C.cream, borderWidth: 1, borderColor: C.lineDark, alignItems: "center" as const, justifyContent: "center" as const },
  interest: { backgroundColor: C.cream, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  achievement: {
    width: "48.6%" as const,
    backgroundColor: C.cream,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  achievementIcon: { width: 32, height: 32, borderRadius: 9, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, alignItems: "center" as const, justifyContent: "center" as const },
  menuRow: { flexDirection: "row" as const, alignItems: "center" as const, gap: 11, paddingHorizontal: 14, paddingVertical: 13 },
  menuIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: C.paper, alignItems: "center" as const, justifyContent: "center" as const },
  unread: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: C.cobalt, alignItems: "center" as const, justifyContent: "center" as const, paddingHorizontal: 5 },
});
