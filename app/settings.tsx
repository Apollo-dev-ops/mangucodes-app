import { useResponsive } from "@/hooks/use-responsive";
import { useDesignColors } from "@/hooks/use-design-colors";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { startTransition, useEffect, useState } from "react";
import { Alert, Linking, Platform, Pressable, ScrollView, View } from "react-native";

import { Avatar, BackBar, Button, Card, Chip, Field, LoadingView, Screen, Txt } from "@/components/kit";
import { AVATAR_KEYS, avatarFor, RADIUS } from "@/constants/design";
import { useAuth } from "@/hooks/use-auth";
import { BrandMark } from "@/components/brand-mark";
import { trpc } from "@/lib/trpc";

const LEVELS = ["beginner", "developing", "intermediate", "advanced", "expert"] as const;
type Level = (typeof LEVELS)[number];

export default function SettingsScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const styles = createStyles(C);
  const router = useRouter();
  const params = useLocalSearchParams<{ github?: string; githubScope?: string }>();
  const { user, logout } = useAuth();
  const utils = trpc.useUtils();
  const query = trpc.profile.me.useQuery(undefined, { enabled: Boolean(user) });
  const githubQuery = trpc.github.status.useQuery(undefined, { enabled: Boolean(user), refetchOnWindowFocus: true });
  const refetchGithubStatus = githubQuery.refetch;
  const update = trpc.profile.update.useMutation();
  const startGithubConnect = trpc.github.startConnect.useMutation();
  const startGithubInstall = trpc.github.startInstall.useMutation();
  const unlinkGithub = trpc.github.unlink.useMutation();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState("");
  const [skillLevel, setSkillLevel] = useState<Level>("beginner");
  const [dailyGoal, setDailyGoal] = useState(1);
  const [avatar, setAvatar] = useState("bot");
  const [isPrivate, setIsPrivate] = useState(false);
  const [feedPosts, setFeedPosts] = useState(true);
  const [feedProjects, setFeedProjects] = useState(true);
  const [feedLessons, setFeedLessons] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [githubNotice, setGithubNotice] = useState<string | null>(null);

  useEffect(() => {
    if (params.github) void refetchGithubStatus();
  }, [params.github, refetchGithubStatus]);

  useEffect(() => {
    const profile = query.data?.profile;
    if (!profile) return;
    startTransition(() => {
    setDisplayName(profile.displayName);
    setBio(profile.bio ?? "");
    setInterests(profile.interests ?? "");
    setSkillLevel(profile.skillLevel);
    setDailyGoal(profile.dailyGoal);
    setAvatar(profile.avatar);
    setIsPrivate(profile.isPrivate ?? false);
    setFeedPosts(profile.feedPosts ?? true);
    setFeedProjects(profile.feedProjects ?? true);
    setFeedLessons(profile.feedLessons ?? true);
    });
  }, [query.data?.profile]);

  if (!user) {
    return (
      <Screen responsive={responsive}>
        <BackBar />
        <View style={{ padding: 24, alignItems: "center" }}>
          <Feather name="settings" size={24} color={C.faint} />
          <Txt variant="heading" style={{ marginTop: 10 }}>Sign in to manage your profile</Txt>
          <Button title="Sign in to continue" onPress={() => router.push("/welcome")} style={{ marginTop: 16 }} />
        </View>
      </Screen>
    );
  }

  if (query.isLoading) {
    return (
      <Screen responsive={responsive}>
        <BackBar />
        <LoadingView />
      </Screen>
    );
  }

  const save = async () => {
    setError(null);
    setSaved(false);
    if (displayName.trim().length < 2) return setError("Your display name is too short.");
    try {
      await update.mutateAsync({
        displayName: displayName.trim(),
        bio: bio.trim(),
        interests: interests.trim(),
        skillLevel,
        dailyGoal,
        avatar,
        isPrivate,
        feedPosts,
        feedProjects,
        feedLessons,
      });
      await utils.profile.me.invalidate();
      setSaved(true);
    } catch (mutationError) {
      setError(mutationError instanceof Error ? mutationError.message : "Could not save changes.");
    }
  };

  const signOut = async () => {
    await logout();
    utils.invalidate();
    router.replace("/welcome");
  };

  const launchGithubFlow = async (kind: "connect" | "personal" | "organization") => {
    setGithubError(null);
    setGithubNotice(null);
    try {
      const platform = Platform.OS === "web" ? "web" : "native";
      const result = kind === "connect"
        ? await startGithubConnect.mutateAsync({ platform })
        : await startGithubInstall.mutateAsync({ platform, scope: kind });
      if (Platform.OS === "web" && typeof window !== "undefined") window.location.assign(result.url);
      else await Linking.openURL(result.url);
    } catch (flowError) {
      setGithubError(flowError instanceof Error ? flowError.message : "Could not open GitHub. Try again shortly.");
    }
  };

  const finishGithubUnlink = async () => {
    setGithubError(null);
    setGithubNotice(null);
    try {
      const result = await unlinkGithub.mutateAsync();
      await githubQuery.refetch();
      await utils.projects.mine.invalidate();
      setGithubNotice(result.providerRevoked
        ? "GitHub was disconnected and the stored authorization was revoked."
        : "GitHub was disconnected from ManguCodes, but automatic token revocation could not be confirmed. Remove ManguCodes from GitHub Settings → Applications if you no longer want to authorize it.");
    } catch (unlinkError) {
      setGithubError(unlinkError instanceof Error ? unlinkError.message : "Could not disconnect GitHub.");
    }
  };

  const confirmGithubUnlink = () => {
    const message = "Disconnect GitHub? Private and internal repository associations will be removed from your projects. Public project links remain.";
    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.confirm(message)) void finishGithubUnlink();
      return;
    }
    Alert.alert("Disconnect GitHub?", message, [
      { text: "Cancel", style: "cancel" },
      { text: "Disconnect", style: "destructive", onPress: () => void finishGithubUnlink() },
    ]);
  };

  const githubReturnMessages: Record<string, string> = {
    connected: "GitHub is connected to this ManguCodes account.",
    cancelled: "GitHub connection was cancelled.",
    unlink_first: "Disconnect the currently linked GitHub account before connecting another one.",
    already_linked: "That GitHub account is already linked to another ManguCodes account.",
    installed: params.githubScope === "organization"
      ? "The organization installation was verified for your GitHub account."
      : "The personal-account installation was verified for your GitHub account.",
    approval_pending: "GitHub has not confirmed an installation yet. An owner or administrator may need to approve it.",
    reconnect: "Reconnect GitHub, then retry the installation check.",
    error: "GitHub could not complete that request. Check the App setup and try again.",
  };

  return (
    <Screen responsive={responsive}>
      <BackBar right={saved ? <Txt variant="label" color={C.green}>SAVED</Txt> : undefined} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Txt variant="label" color={C.cobalt}>YOUR ACCOUNT</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Settings.</Txt>

        <View style={{ alignItems: "center", marginTop: 20 }}>
          <Avatar avatar={avatar} size={72} />
          <Txt variant="monoSm" color={C.faint} style={{ marginTop: 6 }}>@{query.data?.profile.username}</Txt>
        </View>

        <View style={{ gap: 15, marginTop: 22 }}>
          <Field label="Display name" value={displayName} onChangeText={setDisplayName} />
          <Field label="Bio" value={bio} onChangeText={setBio} placeholder="A line about what you build" multiline style={{ height: 90 }} hint={`${bio.length}/240 characters`} />
          <Field label="Interests" value={interests} onChangeText={setInterests} placeholder="Python, robotics, design" hint="Comma-separated" />
        </View>

        <Txt variant="label" color={C.muted} style={{ marginTop: 20 }}>SKILL LEVEL</Txt>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 8 }}>
          {LEVELS.map((level) => (
            <Chip key={level} label={level} active={skillLevel === level} onPress={() => setSkillLevel(level)} />
          ))}
        </View>

        <Txt variant="label" color={C.muted} style={{ marginTop: 20 }}>DAILY GOAL</Txt>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
          {[1, 2, 3, 4, 5].map((goal) => (
            <Pressable
              key={goal}
              onPress={() => setDailyGoal(goal)}
              style={({ pressed }) => [styles.goal, dailyGoal === goal && { backgroundColor: C.lime, borderColor: C.ink }, pressed && { opacity: 0.8 }]}
            >
              <Txt variant="bodyBold">{goal}</Txt>
              <Txt variant="label" color={C.faint}>/ DAY</Txt>
            </Pressable>
          ))}
        </View>

        <Txt variant="label" color={C.muted} style={{ marginTop: 20 }}>AVATAR</Txt>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 8 }}>
          {AVATAR_KEYS.map((key) => {
            const spec = avatarFor(key);
            return (
              <Pressable
                key={key}
                onPress={() => setAvatar(key)}
                style={({ pressed }) => [
                  styles.avatarChoice,
                  { backgroundColor: spec.bg },
                  avatar === key && { borderColor: C.cobalt, borderWidth: 2.5 },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Txt style={{ fontSize: 24 }}>{spec.emoji}</Txt>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: isPrivate }}
          onPress={() => setIsPrivate((value) => !value)}
          style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 20, padding: 12, borderWidth: 1, borderColor: C.line, borderRadius: RADIUS.md, backgroundColor: C.cream }}
        >
          <Feather name={isPrivate ? "lock" : "globe"} size={16} color={C.ink} />
          <View style={{ flex: 1 }}>
            <Txt variant="bodyBold">Private profile</Txt>
            <Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>
              Only accepted followers see your posts, projects and learning activity. New followers need your approval.
            </Txt>
          </View>
          <View style={{ minWidth: 40, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: isPrivate ? C.cobalt : C.line, backgroundColor: isPrivate ? C.cobalt : C.paper, alignItems: "center" }}>
            <Txt variant="label" color={isPrivate ? C.white : C.muted}>{isPrivate ? "ON" : "OFF"}</Txt>
          </View>
        </Pressable>

        <Txt variant="label" color={C.muted} style={{ marginTop: 22 }}>WHAT APPEARS IN THE FOLLOW FEED</Txt>
        {[
          { key: "posts", label: "Posts", value: feedPosts, set: setFeedPosts },
          { key: "projects", label: "New projects", value: feedProjects, set: setFeedProjects },
          { key: "lessons", label: "Finished lessons", value: feedLessons, set: setFeedLessons },
        ].map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="switch"
            accessibilityLabel={`Show ${item.label} in your followers feed`}
            accessibilityState={{ checked: item.value }}
            onPress={() => item.set((value) => !value)}
            style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line }}
          >
            <Txt variant="bodyBold" style={{ flex: 1 }}>{item.label}</Txt>
            <View style={{ minWidth: 40, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: item.value ? C.cobalt : C.line, backgroundColor: item.value ? C.cobalt : C.paper, alignItems: "center" }}>
              <Txt variant="label" color={item.value ? C.white : C.muted}>{item.value ? "ON" : "OFF"}</Txt>
            </View>
          </Pressable>
        ))}

        {error ? <Txt variant="caption" color={C.red} style={{ marginTop: 14 }}>{error}</Txt> : null}
        <Button title="Save changes" variant="lime" icon="check" onPress={save} loading={update.isPending} style={{ marginTop: 22 }} />

        <Card style={{ marginTop: 22, backgroundColor: C.cream }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
            <Feather name="github" size={17} color={C.ink} />
            <View style={{ flex: 1 }}>
              <Txt variant="label" color={C.cobalt}>GITHUB REPOSITORY ACCESS</Txt>
              <Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>
                Separate from ManguCodes sign-in. Repository access stays governed by GitHub.
              </Txt>
            </View>
          </View>

          {githubQuery.isLoading ? (
            <Txt variant="caption" color={C.muted} style={{ marginTop: 14 }}>Checking GitHub connection…</Txt>
          ) : githubQuery.isError ? (
            <Txt variant="caption" color={C.red} style={{ marginTop: 14 }}>
              {githubQuery.error.message || "GitHub status is unavailable."}
            </Txt>
          ) : githubQuery.data?.connected ? (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
                <View style={{ flex: 1 }}>
                  <Txt variant="bodyBold">Connected as @{githubQuery.data.githubLogin}</Txt>
                  {githubQuery.data.needsReconnect ? (
                    <Txt variant="caption" color={C.red} style={{ marginTop: 3 }}>Authorization needs to be renewed.</Txt>
                  ) : null}
                  {githubQuery.data.providerUnavailable ? (
                    <Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>GitHub could not verify installations right now. Try again shortly.</Txt>
                  ) : null}
                </View>
                <Chip label="CONNECTED" tone="success" />
              </View>

              {githubQuery.data.configured ? (
                <View style={{ gap: 9, marginTop: 14 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <Txt variant="caption" color={C.ink}>Personal repositories</Txt>
                    <Chip label={githubQuery.data.personalInstallation ? "INSTALLED" : "NOT INSTALLED"} tone={githubQuery.data.personalInstallation ? "success" : "default"} />
                  </View>
                  <Button
                    title={githubQuery.data.personalInstallation ? "Manage personal repositories" : "Install for my personal account"}
                    variant="outline"
                    icon="user"
                    onPress={() => void launchGithubFlow("personal")}
                    loading={startGithubInstall.isPending}
                  />
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <Txt variant="caption" color={C.ink}>{githubQuery.data.organizationLogin} organization</Txt>
                    <Chip label={githubQuery.data.organizationInstallation ? "INSTALLED" : "NOT INSTALLED"} tone={githubQuery.data.organizationInstallation ? "success" : "default"} />
                  </View>
                  <Button
                    title={githubQuery.data.organizationInstallation ? "Manage organization repositories" : "Request/install organization access"}
                    variant="outline"
                    icon="users"
                    onPress={() => void launchGithubFlow("organization")}
                    loading={startGithubInstall.isPending}
                  />
                </View>
              ) : (
                <Txt variant="caption" color={C.muted} style={{ marginTop: 10 }}>
                  GitHub App setup is incomplete. An administrator must finish configuration before repositories can be browsed.
                </Txt>
              )}

              <Button
                title="Disconnect GitHub"
                variant="outline"
                icon="link-2"
                onPress={confirmGithubUnlink}
                loading={unlinkGithub.isPending}
                style={{ marginTop: 14 }}
              />
            </>
          ) : (
            <>
              <Txt variant="caption" color={C.muted} style={{ marginTop: 12, lineHeight: 18 }}>
                Connect GitHub explicitly to choose repositories you can access. This does not change how you sign in to ManguCodes.
              </Txt>
              <Button
                title="Connect GitHub"
                variant="lime"
                icon="github"
                onPress={() => void launchGithubFlow("connect")}
                loading={startGithubConnect.isPending}
                disabled={!githubQuery.data?.configured}
                style={{ marginTop: 12 }}
              />
              {!githubQuery.data?.configured ? (
                <Txt variant="caption" color={C.muted} style={{ marginTop: 8 }}>
                  GitHub App setup is not available yet. An administrator must configure it first.
                </Txt>
              ) : null}
            </>
          )}

          {params.github && githubReturnMessages[params.github] ? (
            <Txt variant="caption" color={params.github === "error" || params.github === "already_linked" ? C.red : C.green} style={{ marginTop: 12 }}>
              {githubReturnMessages[params.github]}
            </Txt>
          ) : null}
          {githubNotice ? <Txt variant="caption" color={C.muted} style={{ marginTop: 10 }}>{githubNotice}</Txt> : null}
          {githubError ? <Txt variant="caption" color={C.red} style={{ marginTop: 10 }}>{githubError}</Txt> : null}
        </Card>

        <Card style={{ marginTop: 22, backgroundColor: C.cream }}>
          <Txt variant="label" color={C.cobalt}>ACCOUNT</Txt>
          <View style={{ gap: 10, marginTop: 10 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Txt variant="caption" color={C.muted}>Email</Txt>
              <Txt variant="caption" color={C.ink}>{user.email ?? "Not shared"}</Txt>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Txt variant="caption" color={C.muted}>Sign-in method</Txt>
              <Txt variant="caption" color={C.ink}>{user.loginMethod ?? "Email + password"}</Txt>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Txt variant="caption" color={C.muted}>Member since</Txt>
              <Txt variant="caption" color={C.ink}>{new Date(user.lastSignedIn).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</Txt>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: 16 }}>
          <Txt variant="label" color={C.cobalt}>MEMBER RESOURCES</Txt>
          <Pressable onPress={() => router.push("/connected-services")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12 }}>
            <View><Txt variant="bodyBold">Connected services</Txt><Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>GitHub, Discord, storage and AI health</Txt></View>
            <Feather name="chevron-right" size={18} color={C.faint} />
          </Pressable>
          <Pressable onPress={() => router.push("/developer")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.line }}>
            <View><Txt variant="bodyBold">Developer Hub</Txt><Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>Pull requests, issues and the Kanban board</Txt></View>
            <Feather name="chevron-right" size={18} color={C.faint} />
          </Pressable>
          <Pressable onPress={() => router.push("/study")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.line }}>
            <View><Txt variant="bodyBold">Flashcards</Txt><Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>Build a deck and review it</Txt></View>
            <Feather name="chevron-right" size={18} color={C.faint} />
          </Pressable>
          <Pressable onPress={() => router.push("/courses")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.line }}>
            <View><Txt variant="bodyBold">Courses</Txt><Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>Build or join a full programme</Txt></View>
            <Feather name="chevron-right" size={18} color={C.faint} />
          </Pressable>
          <Pressable onPress={() => router.push("/library")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12 }}>
            <View><Txt variant="bodyBold">Private library</Txt><Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>Open approved app-controlled files</Txt></View>
            <Feather name="chevron-right" size={18} color={C.faint} />
          </Pressable>
          <Pressable onPress={() => router.push("/legal")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.line }}>
            <View><Txt variant="bodyBold">Terms and privacy</Txt><Txt variant="caption" color={C.muted} style={{ marginTop: 3 }}>Review the current policies</Txt></View>
            <Feather name="chevron-right" size={18} color={C.faint} />
          </Pressable>
        </Card>

        <Button title="Sign out" variant="outline" icon="log-out" onPress={signOut} style={{ marginTop: 16 }} />

        <View style={{ marginTop: 24, alignItems: "center", gap: 4 }}>
          <BrandMark size={24} />
          <Txt variant="monoSm" color={C.faint}>MANGUCODES MOBILE · V1.0.0</Txt>
        </View>
      </ScrollView>
    </Screen>
  );
}

const createStyles = (C: ReturnType<typeof useDesignColors>) => ({
  goal: { flex: 1, borderWidth: 1, borderColor: C.lineDark, borderRadius: RADIUS.md, paddingVertical: 10, alignItems: "center" as const, backgroundColor: C.cream },
  avatarChoice: { width: 52, height: 52, borderRadius: 15, borderWidth: 1, borderColor: C.line, alignItems: "center" as const, justifyContent: "center" as const },
});
