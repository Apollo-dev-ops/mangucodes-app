import { useDesignColors } from "@/hooks/use-design-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { BackBar, Button, Card, LoadingView, Screen, Txt } from "@/components/kit";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function CommonsProfileScreen() {
  const C = useDesignColors();
  const responsive = useResponsive();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ id?: string }>();
  const targetId = params.id ? Number(params.id) : user?.id;
  const profile = trpc.commons.profiles.get.useQuery({ userId: targetId as number }, { enabled: Boolean(targetId) });
  const upsert = trpc.commons.profiles.upsert.useMutation({ onSuccess: () => profile.refetch() });

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [editing, setEditing] = useState(false);

  const startEditing = () => {
    if (!profile.data) return;
    setUsername(profile.data.username);
    setBio(profile.data.bio ?? "");
    setSkills(profile.data.skills ?? "");
    setEditing(true);
  };

  if (profile.isLoading) return <Screen responsive={responsive}><BackBar /><LoadingView label="Loading profile" /></Screen>;

  const isSelf = user?.id === targetId;

  return (
    <Screen responsive={responsive}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}>
        <Txt variant="label" color={C.cobalt}>COMMONS</Txt>
        <Txt variant="display" style={{ marginTop: 4 }}>Profile.</Txt>

        {profile.data ? (
          <Card style={{ marginTop: 16, padding: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: C.cobaltSoft, alignItems: "center", justifyContent: "center" }}><Feather name="user" size={22} color={C.cobalt} /></View>
              <View style={{ flex: 1 }}>
                <Txt variant="heading">{profile.data.username}</Txt>
                <Txt variant="caption" color={C.muted} style={{ marginTop: 2 }}>Presence: {profile.data.presence}</Txt>
              </View>
            </View>
            {profile.data.bio ? <Txt variant="body" style={{ marginTop: 12 }}>{profile.data.bio}</Txt> : null}
            {profile.data.skills ? <Txt variant="caption" color={C.muted} style={{ marginTop: 8 }}>Skills: {profile.data.skills}</Txt> : null}
          </Card>
        ) : (
          <Card style={{ marginTop: 16 }}><Txt variant="bodyBold">No Commons profile yet.</Txt></Card>
        )}

        {isSelf ? (
          <Card style={{ marginTop: 16, padding: 16 }}>
            <Pressable onPress={editing ? () => setEditing(false) : startEditing}><Txt variant="bodyBold">{editing ? "Cancel" : "Edit profile"}</Txt></Pressable>
            {editing ? (
              <View style={{ gap: 8, marginTop: 10 }}>
                <TextInput value={username} onChangeText={setUsername} placeholder="Username" placeholderTextColor={C.faint} style={{ borderWidth: 1, borderColor: C.line, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: C.ink, backgroundColor: C.white }} />
                <TextInput value={bio} onChangeText={setBio} placeholder="Bio" placeholderTextColor={C.faint} style={{ borderWidth: 1, borderColor: C.line, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: C.ink, backgroundColor: C.white }} />
                <TextInput value={skills} onChangeText={setSkills} placeholder="Skills (comma-separated)" placeholderTextColor={C.faint} style={{ borderWidth: 1, borderColor: C.line, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: C.ink, backgroundColor: C.white }} />
                <Button title="Save" small onPress={() => { if (username.trim()) upsert.mutate({ username: username.trim(), bio, skills, presence: "online" }); setEditing(false); }} loading={upsert.isPending} />
              </View>
            ) : null}
          </Card>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
