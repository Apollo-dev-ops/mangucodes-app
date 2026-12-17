import Constants from "expo-constants";
import * as ReactNative from "react-native";

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;
const configuredApiUrl = extra.apiBaseUrl ?? process.env.EXPO_PUBLIC_API_BASE_URL ?? "";

export const SESSION_TOKEN_KEY = "mangucodes_session_token_v1";
export const USER_INFO_KEY = "mangucodes_user_info_v1";
export const DEVICE_ID_KEY = "mangucodes_device_id_v1";

export function getApiBaseUrl(): string {
  if (configuredApiUrl) return configuredApiUrl.replace(/\/$/, "");
  if (ReactNative.Platform.OS === "web" && typeof window !== "undefined" && window.location) {
    const { protocol, hostname } = window.location;
    const apiHostname = hostname.replace(/^8081-/, "3000-");
    if (apiHostname !== hostname) return `${protocol}//${apiHostname}`;
  }
  return "";
}
