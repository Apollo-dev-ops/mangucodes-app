import { Feather } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";

import { Avatar, BackBar, Card, Chip, ErrorView, ListRow, Screen, SearchField, Tabs, Txt } from "@/components/kit";
import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { trpc } from "@/lib/trpc";

const SUGGESTIONS = ["Python", "loops", "robotics", "web", "algorithms", "hackathon"];

const BROWSE: { icon: keyof typeof Feather.glyphMap; label: string; hint: string; route: Href }[] = [
  { icon: "book-open", label: "Learning paths", hint: "Structured paths from the mentors", route: "/(tabs)/learn" },
  { icon: "code", label: "Practice problems", hint: "Write code, run the judge", route: "/(tabs)/practice" },
  { icon: "folder", label: "Member projects", hint: "See what the club is building", route: "/projects" },
];

export default function SearchScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const router = useRouter();
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("all");
  const gutter = responsive.isMobile ? 16 : 24;

  useEffect(() => {
    const timeout = setTimeout(() => setTerm(text.trim()), 300);
    return () => clearTimeout(timeout);
  }, [text]);

  const query = trpc.search.query.useQuery({ q: term }, { enabled: term.length >= 2 });
  const data = query.data;
  const counts = useMemo(
    () => ({
      lessons: data?.lessons.length ?? 0,
      problems: data?.problems.length ?? 0,
      projects: data?.projects.length ?? 0,
      posts: data?.posts.length ?? 0,
      threads: data?.threads?.length ?? 0,
      members: data?.members.length ?? 0,
    }),
    [data],
  );
  const total = counts.lessons + counts.problems + counts.projects + counts.posts + counts.threads + counts.members;
  const tabs = [
    { value: "all", label: "All", count: total },
    { value: "lessons", label: "Lessons", count: counts.lessons },
    { value: "problems", label: "Problems", count: counts.problems },
    { value: "projects", label: "Projects", count: counts.projects },
    { value: "posts", label: "Posts", count: counts.posts },
    { value: "commons", label: "Commons", count: counts.threads },
    { value: "members", label: "Members", count: counts.members },
  ].filter((tab) => tab.value === "all" || tab.count > 0);
  const show = (key: string) => category === "all" || category === key;

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Txt variant="label" color={C.cobalt}>Search</Txt>
        <Txt variant="display" style={{ marginTop: 2 }}>Find something.</Txt>
        <Txt variant="bodyLarge" color={C.inkSoft} style={{ marginTop: 4 }}>
          Lessons, problems, projects, posts and people, all in one place.
        </Txt>

        <View style={{ marginTop: 16 }}>
          <SearchField
            value={text}
            onChangeText={setText}
            autoFocus
            placeholder="Search lessons, problems, people…"
            accessibilityLabel="Search ManguCodes"
          />
        </View>

        {term.length < 2 ? (
          <View style={{ marginTop: 20 }}>
            <Txt variant="label" color={C.muted}>Try a topic</Txt>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              {SUGGESTIONS.map((suggestion) => (
                <Chip key={suggestion} label={suggestion} onPress={() => setText(suggestion)} />
              ))}
            </View>

            <Txt variant="label" color={C.muted} style={{ marginTop: 24 }}>Browse instead</Txt>
            <Card padded={false} style={{ marginTop: 8 }}>
              {BROWSE.map((item, index) => (
                <View key={item.label} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                  <ListRow icon={item.icon} title={item.label} subtitle={item.hint} onPress={() => router.push(item.route)} style={{ borderRadius: 0 }} />
                </View>
              ))}
            </Card>
          </View>
        ) : query.isError ? (
          <ErrorView message={query.error.message} onRetry={() => query.refetch()} />
        ) : query.isFetching ? (
          <View style={{ padding: 28, alignItems: "center" }}>
            <Txt variant="body" color={C.muted}>Searching…</Txt>
          </View>
        ) : total === 0 ? (
          <View style={{ alignItems: "center", padding: 36, marginTop: 12 }}>
            <Feather name="search" size={24} color={C.muted} />
            <Txt variant="h4" style={{ marginTop: 10 }}>No matches for &quot;{term}&quot;.</Txt>
            <Txt variant="body" color={C.inkSoft} center style={{ marginTop: 6, maxWidth: 360 }}>
              Try a shorter word, a language name, or a member&apos;s username.
            </Txt>
          </View>
        ) : (
          <View style={{ marginTop: 12 }}>
            <Tabs tabs={tabs} value={category} onChange={setCategory} />

            {show("lessons") && data?.lessons.length ? (
              <View style={{ marginTop: 16 }}>
                <Txt variant="label" color={C.muted} style={{ marginBottom: 6 }}>Lessons</Txt>
                <Card padded={false}>
                  {data.lessons.map((lesson, index) => (
                    <View key={lesson.id} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                      <ListRow
                        icon="book-open"
                        title={lesson.title}
                        subtitle={lesson.pathTitle}
                        onPress={() => router.push(`/learn/${lesson.pathSlug}/${lesson.slug}`)}
                        style={{ borderRadius: 0 }}
                      />
                    </View>
                  ))}
                </Card>
              </View>
            ) : null}

            {show("problems") && data?.problems.length ? (
              <View style={{ marginTop: 16 }}>
                <Txt variant="label" color={C.muted} style={{ marginBottom: 6 }}>Practice problems</Txt>
                <Card padded={false}>
                  {data.problems.map((problem, index) => (
                    <View key={problem.id} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                      <ListRow
                        icon="code"
                        title={problem.title}
                        meta={problem.difficulty.toUpperCase()}
                        onPress={() => router.push(`/problem/${problem.slug}`)}
                        style={{ borderRadius: 0 }}
                      />
                    </View>
                  ))}
                </Card>
              </View>
            ) : null}

            {show("projects") && data?.projects.length ? (
              <View style={{ marginTop: 16 }}>
                <Txt variant="label" color={C.muted} style={{ marginBottom: 6 }}>Projects</Txt>
                <Card padded={false}>
                  {data.projects.map((project, index) => (
                    <View key={project.id} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                      <ListRow
                        icon="folder"
                        title={project.title}
                        subtitle={project.summary}
                        onPress={() => router.push(`/project/${project.slug}`)}
                        style={{ borderRadius: 0 }}
                      />
                    </View>
                  ))}
                </Card>
              </View>
            ) : null}

            {show("posts") && data?.posts.length ? (
              <View style={{ marginTop: 16 }}>
                <Txt variant="label" color={C.muted} style={{ marginBottom: 6 }}>Posts</Txt>
                <Card padded={false}>
                  {data.posts.map((post, index) => (
                    <View key={post.id} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                      <ListRow icon="message-circle" title={post.title} onPress={() => router.push(`/post/${post.id}`)} style={{ borderRadius: 0 }} />
                    </View>
                  ))}
                </Card>
              </View>
            ) : null}

            {show("commons") && data?.threads?.length ? (
              <View style={{ marginTop: 16 }}>
                <Txt variant="label" color={C.muted} style={{ marginBottom: 6 }}>Commons threads</Txt>
                <Card padded={false}>
                  {data.threads.map((thread, index) => (
                    <View key={thread.id} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                      <ListRow icon="message-square" title={thread.content} onPress={() => router.push("/chat")} style={{ borderRadius: 0 }} />
                    </View>
                  ))}
                </Card>
              </View>
            ) : null}

            {show("members") && data?.members.length ? (
              <View style={{ marginTop: 16 }}>
                <Txt variant="label" color={C.muted} style={{ marginBottom: 6 }}>Members</Txt>
                <Card padded={false}>
                  {data.members.map((member, index) => (
                    <View key={member.username} style={index > 0 ? { borderTopWidth: 1, borderTopColor: C.line } : undefined}>
                      <ListRow
                        leading={<Avatar avatar={member.avatar} size={32} />}
                        title={member.displayName}
                        subtitle={`@${member.username}`}
                        onPress={() => router.push(`/member/${member.username}`)}
                        style={{ borderRadius: 0 }}
                      />
                    </View>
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
