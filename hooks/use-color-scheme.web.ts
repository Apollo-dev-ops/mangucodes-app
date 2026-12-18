import { useThemeContext } from "@/lib/theme-provider";

/**
 * Web uses the shared theme provider so a stored light, dark or system
 * preference is respected on web exactly as it is on native.
 */
export function useColorScheme() {
  return useThemeContext().colorScheme;
}
