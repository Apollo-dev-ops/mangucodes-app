import { Feather } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { avatarFor, F, RADIUS, SPACE } from "@/constants/design";
import { useColors } from "@/hooks/use-colors";
import { useResponsive } from "@/hooks/use-responsive";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { BrandMark } from "@/components/brand-mark";

const VARIANTS = {
  display: { fontFamily: F.display, fontSize: 36, lineHeight: 43, letterSpacing: -0.9 },
  title: { fontFamily: F.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  heading: { fontFamily: F.display, fontSize: 22, lineHeight: 29, letterSpacing: -0.25 },
  subhead: { fontFamily: F.sansBold, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: F.sansRegular, fontSize: 15, lineHeight: 23 },
  bodyBold: { fontFamily: F.sansBold, fontSize: 15, lineHeight: 23 },
  label: { fontFamily: F.monoMedium, fontSize: 11, lineHeight: 16, letterSpacing: 1.1, textTransform: "uppercase" },
  caption: { fontFamily: F.sansRegular, fontSize: 13, lineHeight: 19 },
  mono: { fontFamily: F.mono, fontSize: 12.5, lineHeight: 19 },
  monoSm: { fontFamily: F.mono, fontSize: 11, lineHeight: 16 },
} satisfies Record<string, TextStyle>;

type Variant = keyof typeof VARIANTS;

export type TxtProps = TextProps & {
  variant?: Variant;
  color?: string;
  center?: boolean;
  uppercase?: boolean;
};

export function Txt({ variant = "body", color, center, uppercase, style, ...rest }: TxtProps) {
  const colors = useColors();
  return (
    <Text
      {...rest}
      style={[
        VARIANTS[variant],
        { color: color ?? colors.foreground },
        center && { textAlign: "center" },
        uppercase && { textTransform: "uppercase" },
        style,
      ]}
    />
  );
}

export function Screen({ children, style, edges = ["top"], responsive: responsiveProp }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; edges?: ("top" | "bottom" | "left" | "right")[]; responsive?: ReturnType<typeof useResponsive> }) {
  const colors = useColors();
  const defaultResponsive = useResponsive();
  const { contentMaxWidth } = responsiveProp ?? defaultResponsive;
  return (
    <SafeAreaView edges={edges} style={[styles.screen, { backgroundColor: colors.background }, style]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, width: "100%" }}
      >
        <View style={{ flex: 1, width: "100%", maxWidth: contentMaxWidth, alignSelf: "center" }}>
          {children}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Copilot-style shortcut to the AI assistant. Sits in the header row so it never overlaps other buttons. */
export function AssistantButton() {
  const router = useRouter();
  const pathname = usePathname();
  const colors = useColors();
  if (pathname === "/ai-assistant") return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open AI assistant"
      hitSlop={6}
      onPress={() => router.push("/ai-assistant")}
      style={({ pressed }) => [styles.assistantButton, { backgroundColor: colors.accentSurface, borderColor: colors.border }, pressed && styles.pressed]}
    >
      <Feather name="zap" size={17} color={colors.primary} />
    </Pressable>
  );
}

export function BackBar({ right, onBack, transparent }: { right?: React.ReactNode; onBack?: () => void; transparent?: boolean }) {
  const router = useRouter();
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  return (
    <View style={[styles.backBar, transparent && { backgroundColor: "transparent" }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={6}
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/(tabs)")))}
        style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && !reduceMotion && styles.pressed]}
      >
        <Feather name="arrow-left" size={18} color={colors.foreground} />
      </Pressable>
      <View style={{ flex: 1 }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>{right}<AssistantButton /></View>
    </View>
  );
}

export function BrandHeader({ right }: { right?: React.ReactNode }) {
  return (
      <View style={styles.brandHeader}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
        <BrandMark size={26} />
        <Txt variant="label" style={{ fontFamily: F.display, fontSize: 13, letterSpacing: 1.7 }}>MANGUCODES</Txt>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>{right}<AssistantButton /></View>
    </View>
  );
}

type ButtonVariant = "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "destructive" | "lime" | "cobalt";
type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof Feather.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  accessibilityLabel?: string;
};

export function Button({ title, onPress, variant = "primary", icon, loading, disabled, style, small, accessibilityLabel }: ButtonProps) {
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  const primary = variant === "primary" || variant === "lime" || variant === "cobalt";
  const destructive = variant === "destructive";
  const filled = primary || variant === "secondary" || destructive;
  const bg = primary ? colors.primary : destructive ? colors.error : variant === "secondary" ? colors.elevated : "transparent";
  const fg = primary ? colors.onPrimary : destructive ? colors.onPrimary : colors.foreground;
  const borderColor = variant === "outline" ? colors.border : destructive ? colors.error : primary ? colors.primary : "transparent";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: Boolean(disabled || loading), busy: Boolean(loading) }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: bg, borderColor, borderWidth: variant === "outline" || destructive ? 1 : 0 },
        !filled && variant === "ghost" && { backgroundColor: "transparent" },
        (disabled || loading) && { opacity: 0.48 },
        pressed && !disabled && !loading && { backgroundColor: variant === "primary" ? colors.primaryHover : colors.hover },
        pressed && !disabled && !loading && !reduceMotion && styles.pressed,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} size="small" /> : <>
        {icon ? <Feather name={icon} size={small ? 16 : 18} color={fg} /> : null}
        <Text style={[styles.buttonText, { color: fg }, small && { fontSize: 13 }]}>{title}</Text>
      </>}
    </Pressable>
  );
}

type CardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: "paper" | "cream" | "ink" | "lime" | "cobalt" | "glass" | "none";
  bordered?: boolean;
};

export function Card({ children, style, tone = "cream", bordered = true }: CardProps) {
  const colors = useColors();
  const bg = tone === "paper" ? colors.surface : tone === "cream" ? colors.elevated : tone === "ink" ? colors.foreground : tone === "lime" || tone === "cobalt" ? colors.accentSurface : tone === "glass" ? `${colors.surface}E8` : "transparent";
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: bg, borderWidth: bordered && tone !== "ink" && tone !== "none" ? 1 : 0, borderColor: colors.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Avatar({ avatar, size = 40, name, style }: { avatar?: string | null; size?: number; name?: string; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  const spec = avatarFor(avatar);
  const content = avatar ? spec.emoji : name?.slice(0, 1).toUpperCase() ?? "?";
  return (
    <View style={[{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: spec.bg, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border }, style]}>
      <Text style={{ fontSize: size * 0.46, lineHeight: size * 0.6 }}>{content}</Text>
    </View>
  );
}

export function Chip({ label, active, onPress, tone = "default", style }: { label: string; active?: boolean; onPress?: () => void; tone?: "default" | "lime" | "cobalt" | "danger" | "success" | "warning"; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  const tones = {
    default: { bg: colors.surfaceSecondary, fg: colors.mutedText },
    lime: { bg: colors.accentSurface, fg: colors.primary },
    cobalt: { bg: colors.accentSurface, fg: colors.primary },
    danger: { bg: colors.errorSurface, fg: colors.error },
    success: { bg: colors.successSurface, fg: colors.success },
    warning: { bg: colors.warningSurface, fg: colors.warning },
  }[tone];
  const chipStyle = [styles.chip, { backgroundColor: active ? colors.primary : tones.bg, borderColor: active ? colors.primary : colors.border }, style];
  const textStyle = [styles.chipText, { color: active ? colors.onPrimary : tones.fg }];
  if (!onPress) return <View style={chipStyle}><Text style={textStyle}>{label}</Text></View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: Boolean(active) }}
      onPress={onPress}
      style={({ pressed }) => [chipStyle, pressed && !reduceMotion && styles.pressed]}
    >
      <Text style={textStyle}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color, height = 8, track }: { value: number; color?: string; height?: number; track?: string }) {
  const colors = useColors();
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(safeValue) }}
      accessibilityLabel="Progress"
      style={{ height, backgroundColor: track ?? colors.border, borderRadius: height, overflow: "hidden" }}
    >
      <View style={{ height, width: `${safeValue}%`, backgroundColor: color ?? colors.primary, borderRadius: height }} />
    </View>
  );
}

export function SectionHeader({ label, title, action, onAction }: { label?: string; title: string; action?: string; onAction?: () => void }) {
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {label ? <Txt variant="label" color={colors.primary} style={{ marginBottom: 4 }}>{label}</Txt> : null}
        <Txt variant="heading">{title}</Txt>
      </View>
      {action && onAction ? (
        <Pressable accessibilityRole="button" accessibilityLabel={action} onPress={onAction} hitSlop={8} style={({ pressed }) => [styles.sectionAction, pressed && !reduceMotion && styles.pressed]}>
          <Txt variant="label" color={colors.foreground}>{action}</Txt>
          <Feather name="arrow-up-right" size={14} color={colors.foreground} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Field({ label, hint, error, style, secureTextEntry, ...props }: TextInputProps & { label?: string; hint?: string; error?: string; style?: StyleProp<TextStyle>; secureTextEntry?: boolean }) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const isSecure = Boolean(secureTextEntry) && !revealed;
  return (
    <View style={{ gap: 6 }}>
      {label ? <Txt variant="label" color={colors.mutedText}>{label}</Txt> : null}
      <View style={{ position: "relative" }}>
        <TextInput
          {...props}
          secureTextEntry={isSecure}
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={props.accessibilityHint ?? error ?? hint}
          accessibilityState={{ disabled: Boolean(props.editable === false) }}
          placeholderTextColor={colors.mutedText}
          onFocus={(event) => { setFocused(true); props.onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); props.onBlur?.(event); }}
          style={[
            styles.field,
            { backgroundColor: colors.surfaceSecondary, borderColor: error ? colors.error : focused ? colors.primary : colors.border, color: colors.foreground, paddingRight: secureTextEntry ? 46 : 14 },
            props.multiline && { height: 110, textAlignVertical: "top", paddingTop: 12 },
            style,
          ]}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? "Hide password" : "Show password"}
            onPress={() => setRevealed((value) => !value)}
            hitSlop={8}
            style={{ position: "absolute", right: 12, top: 0, bottom: 0, justifyContent: "center" }}
          >
            <Feather name={revealed ? "eye-off" : "eye"} size={18} color={colors.mutedText} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Txt accessibilityLiveRegion="polite" variant="caption" color={colors.error}>{error}</Txt> : hint ? <Txt variant="caption" color={colors.mutedText}>{hint}</Txt> : null}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }, style]} />;
}

export function Stat({ label, value, color }: { label: string; value: string | number; color?: string }) {
  const colors = useColors();
  return (
    <View style={{ flex: 1, minWidth: 80 }}>
      <Txt variant="title" color={color ?? colors.foreground} style={{ fontSize: 24, lineHeight: 30 }}>{value}</Txt>
      <Txt variant="label" color={colors.mutedText} style={{ marginTop: 3 }}>{label}</Txt>
    </View>
  );
}

export function Segmented({ options, value, onChange }: { options: { value: string; label: string }[]; value: string; onChange: (value: string) => void }) {
  const colors = useColors();
  const reduceMotion = useReducedMotion();
  return (
    <View accessibilityRole="radiogroup" style={[styles.segmented, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [styles.segment, active && { backgroundColor: colors.primary }, pressed && !reduceMotion && styles.pressed]}
          >
            <Text style={[styles.segmentText, { color: active ? colors.onPrimary : colors.muted }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function EmptyState({ icon = "compass", title, body, action, onAction }: { icon?: keyof typeof Feather.glyphMap; title: string; body?: string; action?: string; onAction?: () => void }) {
  const colors = useColors();
  return (
    <View accessibilityRole="summary" style={styles.state}>
      <View style={[styles.stateIcon, { backgroundColor: colors.accentSurface }]}>
        <Feather name={icon} size={22} color={colors.primary} />
      </View>
      <Txt variant="heading" center>{title}</Txt>
      {body ? <Txt variant="body" color={colors.mutedText} center style={{ marginTop: 6, maxWidth: 320 }}>{body}</Txt> : null}
      {action && onAction ? <Button title={action} onPress={onAction} variant="outline" small style={{ marginTop: 16 }} /> : null}
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const colors = useColors();
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.state}>
      <View style={[styles.stateIcon, { backgroundColor: colors.errorSurface }]}>
        <Feather name="alert-circle" size={22} color={colors.error} />
      </View>
      <Txt variant="heading" center>That didn&apos;t work</Txt>
      <Txt variant="body" color={colors.mutedText} center style={{ marginTop: 6, maxWidth: 320 }}>{message ?? "Check your connection, then try again."}</Txt>
      {onRetry ? <Button title="Try again" onPress={onRetry} variant="outline" small style={{ marginTop: 16 }} /> : null}
    </View>
  );
}

export function LoadingView({ label = "Loading" }: { label?: string }) {
  const colors = useColors();
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityLiveRegion="polite" style={styles.state}>
      <ActivityIndicator color={colors.primary} />
      <Txt variant="label" color={colors.mutedText} style={{ marginTop: 12 }}>{label}</Txt>
    </View>
  );
}

export function Skeleton({ height = 16, width = "100%", style }: { height?: number; width?: number | `${number}%`; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  return <View accessibilityElementsHidden style={[{ height, width, backgroundColor: colors.border, borderRadius: 8, opacity: 0.65 }, style]} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, width: "100%" },
  backBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: SPACE.md, paddingTop: SPACE.xxs, paddingBottom: SPACE.xxs, gap: SPACE.sm },
  iconButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  assistantButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  brandHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: SPACE.md, paddingTop: SPACE.xs, paddingBottom: SPACE.xs, minHeight: 52 },
  button: { minHeight: 48, borderRadius: RADIUS.md, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  buttonSmall: { minHeight: 44, paddingHorizontal: 14, borderRadius: RADIUS.sm },
  buttonText: { fontFamily: F.sansBold, fontSize: 15, letterSpacing: 0.1 },
  card: { borderRadius: RADIUS.lg, padding: SPACE.md, shadowColor: "#0B0E14", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 2 },
  chip: { minHeight: 44, paddingHorizontal: 13, paddingVertical: 9, borderRadius: RADIUS.pill, borderWidth: 1, justifyContent: "center" },
  chipText: { fontFamily: F.sansBold, fontSize: 12, letterSpacing: 0.05 },
  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 12, marginTop: 26, gap: 12, flexWrap: "wrap" },
  sectionAction: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingHorizontal: 8 },
  field: { borderWidth: 1, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontFamily: F.sansRegular, fontSize: 15, minHeight: 48 },
  segmented: { flexDirection: "row", flexWrap: "wrap", borderRadius: RADIUS.pill, borderWidth: 1, padding: 3, alignSelf: "flex-start", maxWidth: "100%" },
  segment: { minHeight: 44, paddingHorizontal: 14, paddingVertical: 9, borderRadius: RADIUS.pill, justifyContent: "center" },
  segmentText: { fontFamily: F.sansBold, fontSize: 13 },
  state: { alignItems: "center", justifyContent: "center", padding: 32, gap: 4 },
  stateIcon: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
});
