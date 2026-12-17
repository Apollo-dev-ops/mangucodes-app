import { useResponsive } from "@/hooks/use-responsive";
import { C , F, RADIUS } from "@/constants/design";
import { useDesignColors } from "@/hooks/use-design-colors";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";

import { BrandHeader, Button, Card, Chip, ErrorView, ProgressBar, Screen, SectionHeader, Skeleton, Txt } from "@/components/kit";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

const ACCENTS: Record<string, string> = { lime: C.lime, cobalt: C.cobalt, amber: C.amber, ink: C.ink };

export default function LearnScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const router = useRouter();
  const { user } = useAuth();
  const paths = trpc.learn.paths.useQuery();
  const mine = trpc.learn.myLearning.useQuery(undefined, { enabled: Boolean(user) });
  const privateLibrary = trpc.support.privateLibrary.useQuery(undefined, { enabled: Boolean(user) });

  const enrolled = new Map((mine.data ?? []).map((item) => [item.path.slug, item]));
  const bookCategories = (privateLibrary.data?.items ?? []).reduce<Record<string, string[]>>((groups, item) => {
    (groups[item.category] ??= []).push(item.title);
    return groups;
  }, {});
  const refresh = () => {
    paths.refetch();
    if (user) mine.refetch();
  };

  return (
    <Screen responsive={responsive}>
      <BrandHeader
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="Search learning paths" onPress={() => router.push("/search")} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
            <Feather name="search" size={19} color={C.ink} />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={paths.isRefetching || mine.isRefetching} onRefresh={refresh} tintColor={C.cobalt} />}
      >
        <Txt variant="label" color={C.cobalt} style={{ marginTop: 12 }}>CURRICULUM</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Learn by <Txt variant="display" style={{ fontFamily: F.italic, color: C.cobalt }}>doing.</Txt></Txt>
        <Txt variant="body" color={C.muted} style={{ marginTop: 6, maxWidth: 340 }}>
          Short, practical paths written by ManguCodes mentors. Every lesson ends with something you can run.
        </Txt>

        {user && mine.data?.length ? (
          <>
            <SectionHeader label="YOUR PROGRESS" title="Pick up where you left off" />
            <View style={{ gap: 10 }}>
              {mine.data.map((item) => (
                <Pressable
                  key={item.path.id}
                  onPress={() => router.push(item.next ? `/learn/${item.path.slug}/${item.next.slug}` : `/learn/${item.path.slug}`)}
                >
                  <Card style={{ padding: 14 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                      <Txt variant="bodyBold">{item.path.title}</Txt>
                      <Txt variant="monoSm" color={C.muted}>{item.completed}/{item.total}</Txt>
                    </View>
                    <View style={{ marginTop: 9 }}>
                      <ProgressBar value={(item.completed / Math.max(1, item.total)) * 100} color={ACCENTS[item.path.accent] ?? C.cobalt} height={5} />
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                      <Txt variant="caption" color={C.muted} numberOfLines={1} style={{ flex: 1 }}>
                        {item.next ? `Next: ${item.next.title}` : "Path complete. Ship something."}
                      </Txt>
                      <Feather name="arrow-right" size={14} color={C.ink} />
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        <SectionHeader label="ALL PATHS" title="Structured learning" />

        {paths.isLoading ? (
          <View style={{ gap: 12 }}>
            <Skeleton height={150} />
            <Skeleton height={150} />
          </View>
        ) : paths.isError ? (
          <ErrorView message={paths.error.message} onRetry={() => paths.refetch()} />
        ) : (
          <View style={{ gap: 12 }}>
            {(paths.data ?? []).map((path, index) => {
              const accent = ACCENTS[path.accent] ?? C.cobalt;
              const progress = enrolled.get(path.slug);
              return (
                <Pressable key={path.id} onPress={() => router.push(`/learn/${path.slug}`)}>
                  <Card style={{ padding: 0, overflow: "hidden" }}>
                    <View style={{ flexDirection: "row" }}>
                      <View style={{ width: 5, backgroundColor: accent }} />
                      <View style={{ flex: 1, padding: 16 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                            <Txt variant="monoSm" color={C.faint}>{String(index + 1).padStart(2, "0")}</Txt>
                            <Txt variant="label" color={C.cobalt}>{path.subject}</Txt>
                          </View>
                          {progress ? <Chip label={progress.completed === progress.total ? "DONE" : "ENROLLED"} tone="success" /> : null}
                        </View>
                        <Txt variant="heading" style={{ marginTop: 8 }}>{path.title}</Txt>
                        <Txt variant="caption" color={C.muted} numberOfLines={2} style={{ marginTop: 5, lineHeight: 18 }}>
                          {path.description}
                        </Txt>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginTop: 12 }}>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                            <Feather name="layers" size={12} color={C.muted} />
                            <Txt variant="monoSm" color={C.muted}>{path.lessonsCount} lessons</Txt>
                          </View>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                            <Feather name="clock" size={12} color={C.muted} />
                            <Txt variant="monoSm" color={C.muted}>{path.estHours}h</Txt>
                          </View>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                            <Feather name="users" size={12} color={C.muted} />
                            <Txt variant="monoSm" color={C.muted}>{path.enrolledCount}</Txt>
                          </View>
                          <View style={{ flex: 1 }} />
                          <Chip
                            label={path.difficulty.toUpperCase()}
                            tone={path.difficulty === "beginner" ? "success" : path.difficulty === "intermediate" ? "warning" : "danger"}
                          />
                        </View>
                      </View>
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        )}

        <SectionHeader label="STUDIO" title="More ways to learn" />
        <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
          {[
            { icon: "award" as const, title: "Courses", body: "Full programmes built from paths", href: "/courses" },
            { icon: "layers" as const, title: "Flashcards", body: "Recall drills and quick reviews", href: "/study" },
            { icon: "zap" as const, title: "Kahoot", body: "Live club quizzes and sessions", href: "/kahoot" },
          ].map((item) => (
            <React.Fragment key={item.title}>
              <Pressable accessibilityRole="link" accessibilityLabel={item.title} onPress={() => router.push(item.href as never)} style={{ flex: 1, minWidth: 150 }}>
                <Card style={{ padding: 14, minHeight: 108 }}>
                  <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: C.cobaltSoft, alignItems: "center", justifyContent: "center" }}>
                    <Feather name={item.icon} size={15} color={C.cobalt} />
                  </View>
                  <Txt variant="bodyBold" style={{ marginTop: 9 }}>{item.title}</Txt>
                  <Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>{item.body}</Txt>
                </Card>
              </Pressable>
            </React.Fragment>
          ))}
        </View>

        <SectionHeader label="RESOURCE SHELF" title="Books for the lab" />
        <Card style={{ backgroundColor: C.cream }}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Txt variant="bodyBold">Your cybersecurity shelf</Txt>
              <Txt variant="caption" color={C.muted} style={{ marginTop: 4 }}>
                Reference books for Python, penetration testing, Linux, reverse engineering and assembly.
              </Txt>
            </View>
            <View style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: C.cobaltSoft, alignItems: "center", justifyContent: "center" }}>
              <Feather name="book-open" size={17} color={C.cobalt} />
            </View>
          </View>
          {privateLibrary.data?.requiresTerms ? (
            <Txt variant="caption" color={C.muted} style={{ marginTop: 12 }}>Accept the current Terms in your private library to open these books.</Txt>
          ) : privateLibrary.data?.items.length ? (
            <View style={{ gap: 7, marginTop: 13 }}>
              {Object.entries(bookCategories).map(([category, titles]) => (
                <View key={category} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.lime }} />
                  <Txt variant="caption" style={{ flex: 1 }}>{category}</Txt>
                  <Txt variant="monoSm" color={C.faint}>{titles.length} books</Txt>
                </View>
              ))}
            </View>
          ) : null}
          <Button title="Open book library" small variant="outline" icon="arrow-right" onPress={() => router.push("/library")} style={{ marginTop: 14, alignSelf: "flex-start" }} />
        </Card>

        {!user ? (
          <Card style={{ marginTop: 16, backgroundColor: C.cobaltSoft, borderColor: C.cobaltSoft }}>
            <Txt variant="bodyBold">Want to keep your progress?</Txt>
            <Txt variant="caption" color={C.muted} style={{ marginTop: 4 }}>
              Sign in to enrol, tick off lessons and earn XP towards Builder and beyond.
            </Txt>
          </Card>
        ) : null}

        <View style={{ marginTop: 30, padding: 16, borderWidth: 1, borderColor: C.line, borderStyle: "dashed", borderRadius: RADIUS.md }}>
          <Txt variant="label" color={C.cobalt}>FROM THE MENTORS</Txt>
          <Txt variant="body" style={{ marginTop: 6 }}>
            &quot;Do not wait until you understand everything. Write the smallest thing that runs, then make it better.&quot;
          </Txt>
          <Txt variant="monoSm" color={C.faint} style={{ marginTop: 8 }}>— Victor, club president</Txt>
        </View>
      </ScrollView>
    </Screen>
  );
}
