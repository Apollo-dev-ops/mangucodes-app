import { useWindowDimensions } from "react-native";

export const BREAKPOINTS = {
  mobileMax: 599,
  tabletMax: 1023,
} as const;

export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();
  const isMobile = width <= BREAKPOINTS.mobileMax;
  const isTablet = width > BREAKPOINTS.mobileMax && width <= BREAKPOINTS.tabletMax;
  const isDesktop = width > BREAKPOINTS.tabletMax;
  return {
    width,
    height,
    fontScale,
    isMobile,
    isTablet,
    isDesktop,
    contentMaxWidth: isDesktop ? 1280 : isTablet ? 1080 : undefined,
    horizontalGutter: isMobile ? 20 : isTablet ? 28 : 36,
  };
}
