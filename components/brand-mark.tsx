import React from "react";
import { Image, type ImageStyle, type StyleProp } from "react-native";

const LOGO = require("../assets/images/brand-mark.png");

type BrandMarkProps = {
  size?: number;
  style?: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
};

export function BrandMark({ size = 36, style, accessibilityLabel = "ManguCodes logo" }: BrandMarkProps) {
  return (
    <Image
      source={LOGO}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      resizeMode="cover"
      style={[{ width: size, height: size, borderRadius: size * 0.2 }, style]}
    />
  );
}
