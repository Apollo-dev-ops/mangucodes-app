import { useResponsive } from "@/hooks/use-responsive";
import { useNow } from "@/hooks/use-now";
import { useDesignColors } from "@/hooks/use-design-colors";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, RefreshControl, ScrollView, TextInput, View } from "react-native";

import { Avatar, BrandHeader, Card, Chip, ErrorView, Screen, SectionHeader, Skeleton, Txt } from "@/components/kit";
import { F, RADIUS } from "@/constants/design";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function PracticeScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const styles = createStyles(C);
  const router = useRouter();
  const { user } = useAuth();
  const [platform, setPlatform] = useState<"all" | "mangucodes" | "codeforces" | "leetcode">("all");
  const [topic, setTopic] = useState("all");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | undefined>(undefined);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const problems = trpc.practice.problems.useQuery({ platform, topic, difficulty, q: q.trim() || undefined, page, limit: 30 });
  const contests = trpc.contests.list.useQuery();
  const now = useNow();
  const leaderboard = trpc.community.leaderboard.useQuery({ period: "week" });

  const nextContest = contests.data?.find((contest) => new Date(contest.endsAt).getTime() > now);
  const solvedCount = problems.data?.solvedCount ?? 0;
  const total = problems.data?.total ?? 0;

  return (
    <Screen responsive={responsive}>
      <BrandHeader
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="Open leaderboard" onPress={() => router.push("/leaderboard")} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
            <Feather name="award" size={19} color={C.ink} />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={problems.isRefetching}
            onRefresh={() => {
              problems.refetch();
              contests.refetch();
              leaderboard.refetch();
            }}
            tintColor={C.cobalt}
          />
        }
      >
        <Txt variant="label" color={C.cobalt} style={{ marginTop: 12 }}>THE JUDGE IS OPEN</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Practice.</Txt>
        <Txt variant="body" color={C.muted} style={{ marginTop: 6, maxWidth: 340 }}>
          Practice ManguCodes challenges, then explore public Codeforces and LeetCode problem catalogs by topic and difficulty.
        </Txt>

        {nextContest ? (
          <Pressable onPress={() => router.push(`/contest/${nextContest.slug}`)} style={{ marginTop: 18 }}>
            <Card tone="cobalt" style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14 }}>
              <View style={styles.trophy}>
                <Feather name="zap" size={18} color={C.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="label" color={C.limeSoft}>CONTEST · {new Date(nextContest.startsAt).toLocaleDateString(undefined, { day: "numeric", month: "short" }).toUpperCase()}</Txt>
                <Txt variant="bodyBold" color={C.white} style={{ marginTop: 2 }} numberOfLines={1}>{nextContest.title}</Txt>
              </View>
              <Feather name="arrow-up-right" size={18} color={C.white} />
            </Card>
          </Pressable>
        ) : null}

        <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
          <Card style={{ flex: 1, padding: 13 }}>
            <Txt variant="title" style={{ fontSize: 24, lineHeight: 27 }}>{solvedCount}</Txt>
            <Txt variant="label" color={C.faint} style={{ marginTop: 2 }}>SOLVED</Txt>
          </Card>
          <Card style={{ flex: 1, padding: 13 }}>
            <Txt variant="title" style={{ fontSize: 24, lineHeight: 27 }}>{total}</Txt>
            <Txt variant="label" color={C.faint} style={{ marginTop: 2 }}>IN VIEW</Txt>
          </Card>
          <Card style={{ flex: 1, padding: 13 }}>
            <Txt variant="title" style={{ fontSize: 24, lineHeight: 27 }}>{problems.data?.topics.length ?? 0}</Txt>
            <Txt variant="label" color={C.faint} style={{ marginTop: 2 }}>TOPICS</Txt>
          </Card>
        </View>

        <View style={styles.search}>
          <Feather name="search" size={16} color={C.faint} />
          <TextInput
            value={q}
            onChangeText={(value) => { setQ(value); setPage(1); }}
            placeholder="Search problems or topics"
            placeholderTextColor={C.faint}
            style={{ flex: 1, fontFamily: F.sansRegular, fontSize: 14, color: C.ink }}
            returnKeyType="search"
          />
          {q ? (
            <Pressable onPress={() => setQ("")} hitSlop={8}>
              <Feather name="x" size={15} color={C.muted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingVertical: 12, paddingRight: 20 }}>
          <Chip label="All platforms" active={platform === "all"} onPress={() => { setPlatform("all"); setTopic("all"); setPage(1); }} />
          <Chip label="ManguCodes" active={platform === "mangucodes"} onPress={() => { setPlatform("mangucodes"); setTopic("all"); setPage(1); }} />
          <Chip label="Codeforces" active={platform === "codeforces"} onPress={() => { setPlatform("codeforces"); setTopic("all"); setPage(1); }} />
          <Chip label="LeetCode" active={platform === "leetcode"} onPress={() => { setPlatform("leetcode"); setTopic("all"); setPage(1); }} />
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingVertical: 5, paddingRight: 20 }}>
          <Chip label="All topics" active={topic === "all"} onPress={() => { setTopic("all"); setPage(1); }} />
          {(problems.data?.topics ?? []).map((item) => (
            <Chip key={item} label={item} active={topic === item} onPress={() => { setTopic(item); setPage(1); }} />
          ))}
        </ScrollView>

        <View style={{ flexDirection: "row", gap: 7, marginBottom: 4 }}>
          <Chip label="Any level" active={!difficulty} onPress={() => { setDifficulty(undefined); setPage(1); }} />
          <Chip label="Easy" active={difficulty === "easy"} onPress={() => { setDifficulty("easy"); setPage(1); }} tone="success" />
          <Chip label="Medium" active={difficulty === "medium"} onPress={() => { setDifficulty("medium"); setPage(1); }} tone="warning" />
          <Chip label="Hard" active={difficulty === "hard"} onPress={() => { setDifficulty("hard"); setPage(1); }} tone="danger" />
        </View>

        {problems.isLoading ? (
          <View style={{ gap: 8, marginTop: 14 }}>
            <Skeleton height={64} />
            <Skeleton height={64} />
            <Skeleton height={64} />
          </View>
        ) : problems.isError ? (
          <ErrorView message={problems.error.message} onRetry={() => problems.refetch()} />
        ) : problems.data?.problems.length ? (
          <View style={{ gap: 8, marginTop: 12 }}>
            {problems.data.problems.map((problem, index) => (
              <Pressable key={problem.id} onPress={() => router.push(`/problem/${problem.slug}`)}>
                <Card style={{ padding: 13 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <View style={[styles.index, problem.solved && { backgroundColor: C.greenSoft, borderColor: C.green }]}>
                      {problem.solved ? (
                        <Feather name="check" size={14} color={C.green} />
                      ) : (
                        <Txt variant="monoSm" color={C.muted}>{String(index + 1).padStart(2, "0")}</Txt>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt variant="bodyBold" numberOfLines={1}>{problem.title}</Txt>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 3 }}>
                        <Txt variant="monoSm" color={C.muted}>{problem.platform.toUpperCase()} · {problem.topic}{problem.sourceRating ? ` · ${problem.sourceRating}` : ""}</Txt>
                        <Txt variant="monoSm" color={C.faint}>·</Txt>
                        <Txt variant="monoSm" color={problem.difficulty === "easy" ? C.green : problem.difficulty === "medium" ? C.amber : problem.difficulty === "hard" ? C.red : C.faint}>
                          {problem.difficulty === "unknown" ? "UNRATED" : problem.difficulty.toUpperCase()}
                        </Txt>
                        {problem.attempted && !problem.solved ? (
                          <>
                            <Txt variant="monoSm" color={C.faint}>·</Txt>
                            <Txt variant="monoSm" color={C.faint}>ATTEMPTED</Txt>
                          </>
                        ) : null}
                      </View>
                    </View>
                    <Feather name="chevron-right" size={16} color={C.faint} />
                  </View>
                </Card>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={{ alignItems: "center", padding: 26 }}>
            <Feather name="inbox" size={22} color={C.faint} />
            <Txt variant="body" color={C.muted} style={{ marginTop: 8 }}>No problems match that filter.</Txt>
              <Pressable onPress={() => { setPlatform("all"); setTopic("all"); setDifficulty(undefined); setQ(""); setPage(1); }}>
              <Txt variant="label" color={C.cobalt} style={{ marginTop: 10 }}>CLEAR FILTERS</Txt>
            </Pressable>
          </View>
        )}

        {problems.data && problems.data.pages > 1 ? (
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
            <Pressable disabled={page <= 1} onPress={() => setPage((value) => Math.max(1, value - 1))}>
              <Txt variant="label" color={page <= 1 ? C.faint : C.cobalt}>‹ PREVIOUS</Txt>
            </Pressable>
            <Txt variant="monoSm" color={C.muted}>{page} / {problems.data.pages}</Txt>
            <Pressable disabled={page >= problems.data.pages} onPress={() => setPage((value) => Math.min(problems.data!.pages, value + 1))}>
              <Txt variant="label" color={page >= problems.data.pages ? C.faint : C.cobalt}>NEXT ›</Txt>
            </Pressable>
          </View>
        ) : null}

        {!user ? (
          <Card style={{ marginTop: 16, backgroundColor: C.limeSoft, borderColor: C.limeSoft }}>
            <Txt variant="bodyBold">Ready to submit?</Txt>
            <Txt variant="caption" color={C.inkSoft} style={{ marginTop: 4 }}>
              Sign in to submit code, get a verdict and keep a record of what you solve.
            </Txt>
          </Card>
        ) : null}

        {leaderboard.data?.length ? (
          <>
            <SectionHeader label="WEEKLY BOARD" title="Leading the pack" action="Full board" onAction={() => router.push("/leaderboard")} />
            <Card style={{ padding: 0 }}>
              {leaderboard.data.slice(0, 4).map((member, index) => (
                <Pressable
                  key={member.userId}
                  onPress={() => router.push(`/member/${member.username}`)}
                  style={[styles.boardRow, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}
                >
                  <Txt variant="monoSm" color={index === 0 ? C.cobalt : C.faint} style={{ width: 22 }}>{String(member.rank).padStart(2, "0")}</Txt>
                  <Avatar avatar={member.avatar} size={30} />
                  <Txt variant="body" style={{ flex: 1 }} numberOfLines={1}>{member.displayName}</Txt>
                  <Txt variant="monoSm" color={C.muted}>{member.xp} XP</Txt>
                </Pressable>
              ))}
            </Card>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const createStyles = (C: ReturnType<typeof useDesignColors>) => ({
  trophy: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.lime,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  search: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    backgroundColor: C.cream,
    borderWidth: 1,
    borderColor: C.lineDark,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 44,
    marginTop: 18,
  },
  index: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.paper,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  boardRow: { flexDirection: "row" as const, alignItems: "center" as const, gap: 10, paddingHorizontal: 13, paddingVertical: 10 },
});
