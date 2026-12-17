import { useResponsive } from "@/hooks/use-responsive";
import { useDesignColors } from "@/hooks/use-design-colors";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";

import { Avatar, BackBar, Card, Chip, ErrorView, Screen, Txt } from "@/components/kit";
import { F, RADIUS } from "@/constants/design";
import { trpc } from "@/lib/trpc";

const SUGGESTIONS = ["Python", "loops", "robotics", "web", "algorithms", "hackathon"];

export default function SearchScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const styles = createStyles(C);
  const router = useRouter();
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => setTerm(text.trim()), 300);
    return () => clearTimeout(timeout);
  }, [text]);

  const query = trpc.search.query.useQuery({ q: term }, { enabled: term.length >= 2 });
  const data = query.data;
  const total = data ? data.lessons.length + data.problems.length + data.projects.length + data.posts.length + data.members.length + (data.threads?.length ?? 0) : 0;

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <View style={{ paddingHorizontal: 20 }}>
        <Txt variant="label" color={C.cobalt}>SEARCH</Txt>
        <Txt variant="display" style={{ marginTop: 2 }}>Find something.</Txt>
        <Txt variant="body" color={C.muted} style={{ marginTop: 4 }}>
          Lessons, problems, projects and people, all in one place.
        </Txt>
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10 }}>
        <View style={styles.search}>
          <Feather name="search" size={18} color={C.faint} />
          <TextInput
            value={text}
            onChangeText={setText}
            autoFocus
            placeholder="Search lessons, problems, people…"
            placeholderTextColor={C.faint}
            style={[styles.input, { outlineStyle: "none" } as never]}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {text ? (
            <Pressable onPress={() => setText("")} hitSlop={8}>
              <Feather name="x" size={16} color={C.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        {term.length < 2 ? (
          <View style={{ marginTop: 16 }}>
            <Txt variant="label" color={C.cobalt}>TRY A TOPIC</Txt>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
              {SUGGESTIONS.map((suggestion) => (
                <Chip key={suggestion} label={suggestion} tone="cobalt" onPress={() => setText(suggestion)} />
              ))}
            </View>
            <Card style={{ marginTop: 24 }}>
              <Txt variant="bodyBold">One search, five places.</Txt>
              <Txt variant="caption" color={C.muted} style={{ marginTop: 5, lineHeight: 18 }}>
                We look through lessons, practice problems, member projects, The Lab and member profiles.
              </Txt>
            </Card>
            <View style={{ marginTop: 24 }}>
              <Txt variant="label" color={C.muted}>BROWSE INSTEAD</Txt>
              <Card style={{ padding: 0, marginTop: 8 }}>
                {[
                  { icon: "book-open" as const, label: "Learning paths", hint: "Four paths, six lessons each", route: "/(tabs)/learn" as const },
                  { icon: "code" as const, label: "Practice problems", hint: "Write code, run the judge", route: "/(tabs)/practice" as const },
                  { icon: "folder" as const, label: "Member projects", hint: "See what the club is building", route: "/projects" as const },
                ].map((item, index) => (
                  <Pressable
                    key={item.label}
                    onPress={() => router.push(item.route)}
                    style={({ pressed }) => [styles.browseRow, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.paper }]}
                  >
                    <View style={styles.browseIcon}>
                      <Feather name={item.icon} size={15} color={C.ink} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Txt variant="bodyBold">{item.label}</Txt>
                      <Txt variant="caption" color={C.muted} style={{ marginTop: 1 }}>{item.hint}</Txt>
                    </View>
                    <Feather name="arrow-up-right" size={15} color={C.faint} />
                  </Pressable>
                ))}
              </Card>
            </View>
          </View>
        ) : query.isError ? (
          <ErrorView message={query.error.message} onRetry={() => query.refetch()} />
        ) : query.isFetching ? (
          <View style={{ padding: 26, alignItems: "center" }}>
            <Txt variant="label" color={C.muted}>SEARCHING…</Txt>
          </View>
        ) : total === 0 ? (
          <View style={{ alignItems: "center", padding: 36 }}>
            <Feather name="search" size={24} color={C.faint} />
            <Txt variant="heading" style={{ marginTop: 10 }}>No matches for &quot;{term}&quot;.</Txt>
            <Txt variant="body" color={C.muted} center style={{ marginTop: 6 }}>Try a shorter word, a language name, or a member&apos;s username.</Txt>
          </View>
        ) : (
          <View style={{ gap: 22, marginTop: 8 }}>
            {data?.lessons.length ? (
              <View>
                <Txt variant="label" color={C.cobalt}>LESSONS · {data.lessons.length}</Txt>
                <Card style={{ padding: 0, marginTop: 8 }}>
                  {data.lessons.map((lesson, index) => (
                    <Pressable
                      key={lesson.id}
                      onPress={() => router.push(`/learn/${lesson.pathSlug}/${lesson.slug}`)}
                      style={({ pressed }) => [styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.paper }]}
                    >
                      <Feather name="book-open" size={15} color={C.cobalt} />
                      <View style={{ flex: 1 }}>
                        <Txt variant="body">{lesson.title}</Txt>
                        <Txt variant="caption" color={C.muted} numberOfLines={1}>{lesson.pathTitle}</Txt>
                      </View>
                      <Feather name="chevron-right" size={14} color={C.faint} />
                    </Pressable>
                  ))}
                </Card>
              </View>
            ) : null}

            {data?.problems.length ? (
              <View>
                <Txt variant="label" color={C.cobalt}>PRACTICE · {data.problems.length}</Txt>
                <Card style={{ padding: 0, marginTop: 8 }}>
                  {data.problems.map((problem, index) => (
                    <Pressable
                      key={problem.id}
                      onPress={() => router.push(`/problem/${problem.slug}`)}
                      style={({ pressed }) => [styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.paper }]}
                    >
                      <Feather name="code" size={15} color={C.cobalt} />
                      <Txt variant="body" style={{ flex: 1 }}>{problem.title}</Txt>
                      <Txt variant="monoSm" color={C.faint}>{problem.difficulty.toUpperCase()}</Txt>
                      <Feather name="chevron-right" size={14} color={C.faint} />
                    </Pressable>
                  ))}
                </Card>
              </View>
            ) : null}

            {data?.projects.length ? (
              <View>
                <Txt variant="label" color={C.cobalt}>PROJECTS · {data.projects.length}</Txt>
                <Card style={{ padding: 0, marginTop: 8 }}>
                  {data.projects.map((project, index) => (
                    <Pressable
                      key={project.id}
                      onPress={() => router.push(`/project/${project.slug}`)}
                      style={({ pressed }) => [styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.paper }]}
                    >
                      <Feather name="folder" size={15} color={C.cobalt} />
                      <View style={{ flex: 1 }}>
                        <Txt variant="body">{project.title}</Txt>
                        <Txt variant="caption" color={C.muted} numberOfLines={1}>{project.summary}</Txt>
                      </View>
                      <Feather name="chevron-right" size={14} color={C.faint} />
                    </Pressable>
                  ))}
                </Card>
              </View>
            ) : null}

            {data?.posts.length ? (
              <View>
                <Txt variant="label" color={C.cobalt}>THE LAB · {data.posts.length}</Txt>
                <Card style={{ padding: 0, marginTop: 8 }}>
                  {data.posts.map((post, index) => (
                    <Pressable
                      key={post.id}
                      onPress={() => router.push(`/post/${post.id}`)}
                      style={({ pressed }) => [styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.paper }]}
                    >
                      <Feather name="message-circle" size={15} color={C.cobalt} />
                      <Txt variant="body" style={{ flex: 1 }}>{post.title}</Txt>
                      <Feather name="chevron-right" size={14} color={C.faint} />
                    </Pressable>
                  ))}
                </Card>
              </View>
            ) : null}

            {data?.threads?.length ? (
              <View>
                <Txt variant="label" color={C.cobalt}>COMMONS · {data.threads.length}</Txt>
                <Card style={{ padding: 0, marginTop: 8 }}>
                  {data.threads.map((thread, index) => (
                    <Pressable
                      key={thread.id}
                      onPress={() => router.push("/chat")}
                      style={({ pressed }) => [styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.paper }]}
                    >
                      <Feather name="message-square" size={15} color={C.cobalt} />
                      <Txt variant="body" style={{ flex: 1 }} numberOfLines={1}>{thread.content}</Txt>
                      <Feather name="chevron-right" size={14} color={C.faint} />
                    </Pressable>
                  ))}
                </Card>
              </View>
            ) : null}

            {data?.members.length ? (
              <View>
                <Txt variant="label" color={C.cobalt}>MEMBERS · {data.members.length}</Txt>
                <Card style={{ padding: 0, marginTop: 8 }}>
                  {data.members.map((member, index) => (
                    <Pressable
                      key={member.username}
                      onPress={() => router.push(`/member/${member.username}`)}
                      style={({ pressed }) => [styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: C.line }, pressed && { backgroundColor: C.paper }]}
                    >
                      <Avatar avatar={member.avatar} size={28} />
                      <View style={{ flex: 1 }}>
                        <Txt variant="body">{member.displayName}</Txt>
                        <Txt variant="monoSm" color={C.muted}>@{member.username}</Txt>
                      </View>
                      <Feather name="chevron-right" size={14} color={C.faint} />
                    </Pressable>
                  ))}
                </Card>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const createStyles = (C: ReturnType<typeof useDesignColors>) => ({
  search: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 9,
    backgroundColor: C.cream,
    borderWidth: 1,
    borderColor: C.cobalt,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    height: 48,
  },
  input: { flex: 1, fontFamily: F.sansRegular, fontSize: 15, color: C.ink },
  row: { flexDirection: "row" as const, alignItems: "center" as const, gap: 10, paddingHorizontal: 13, paddingVertical: 12 },
  browseRow: { flexDirection: "row" as const, alignItems: "center" as const, gap: 11, paddingHorizontal: 13, paddingVertical: 12 },
  browseIcon: { width: 32, height: 32, borderRadius: 9, backgroundColor: C.lime, borderWidth: 1, borderColor: C.ink, alignItems: "center" as const, justifyContent: "center" as const },
});
