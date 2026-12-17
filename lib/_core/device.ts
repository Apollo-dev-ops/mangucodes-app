import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { DEVICE_ID_KEY } from "@/constants/api";

function createDeviceId(): string {
  const bytes = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  const hex = bytes.map((value) => value.toString(16).padStart(2, "0")).join("");
  return `mc-${hex}`;
}

export async function getDeviceId(): Promise<string> {
  const read = Platform.OS === "web"
    ? () => (typeof window === "undefined" ? null : window.localStorage.getItem(DEVICE_ID_KEY))
    : () => SecureStore.getItemAsync(DEVICE_ID_KEY);
  const write = (value: string) => Platform.OS === "web"
    ? (typeof window !== "undefined" ? window.localStorage.setItem(DEVICE_ID_KEY, value) : undefined)
    : SecureStore.setItemAsync(DEVICE_ID_KEY, value);

  try {
    const existing = await read();
    if (existing && /^mc-[a-f0-9]{32}$/.test(existing)) return existing;
    const created = createDeviceId();
    await write(created);
    return created;
  } catch {
    // A device identifier is a binding hint, not an auth secret. A transient
    // storage failure still gets a bounded identifier for this claim attempt.
    return createDeviceId();
  }
}
