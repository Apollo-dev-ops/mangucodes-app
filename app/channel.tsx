import { useResponsive } from "@/hooks/use-responsive";
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import { LoadingView, Screen } from "@/components/kit";
import { trpc } from "@/lib/trpc";

export default function ChannelScreen() {
  const responsive = useResponsive();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const channelId = Number(params.id);
  const conv = trpc.commons.conversations.forChannel.useQuery({ channelId }, { enabled: Number.isFinite(channelId) });

  useEffect(() => {
    if (conv.data?.id) router.replace(`/chat?id=${conv.data.id}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conv.data?.id]);

  return <Screen responsive={responsive}><LoadingView label="Opening channel" /></Screen>;
}
