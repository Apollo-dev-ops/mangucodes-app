import { useColors } from "@/hooks/use-colors";

/**
 * Semantic AETHER palette expressed through the legacy design-token names.
 * This lets route compositions migrate without changing query or mutation code.
 */
export function useDesignColors() {
  const colors = useColors();
  return {
    ink: colors.foreground,
    inkSoft: colors.foreground,
    paper: colors.background,
    cream: colors.surfaceSecondary,
    white: colors.surface,
    lime: colors.primary,
    limeSoft: colors.accentSurface,
    cobalt: colors.primary,
    cobaltSoft: colors.accentSurface,
    muted: colors.mutedText,
    faint: colors.mutedText,
    line: colors.border,
    lineDark: colors.border,
    code: colors.codeBackground,
    codeText: colors.codeForeground,
    red: colors.error,
    redSoft: colors.errorSurface,
    amber: colors.warning,
    amberSoft: colors.warningSurface,
    green: colors.success,
    greenSoft: colors.successSurface,
    terracotta: colors.warmAccent,
    ochre: colors.ochre,
  } as const;
}
