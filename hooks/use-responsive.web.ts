import { useEffect, useState } from "react";

export const BREAKPOINTS = {
  mobileMax: 599,
  tabletMax: 1023,
} as const;

function readViewport() {
  if (typeof window === "undefined") return { width: 1280, height: 900 };
  return {
    width: window.innerWidth || document.documentElement.clientWidth || 1280,
    height: window.innerHeight || document.documentElement.clientHeight || 900,
  };
}

/**
 * Web viewport hook. Reads the real window size on first render and follows
 * resize events, so deep links do not start with a stale zero width.
 */
export function useResponsive() {
  const [size, setSize] = useState(readViewport);

  useEffect(() => {
    const update = () => setSize(readViewport());
    update();
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);

  const { width, height } = size;
  const isMobile = width <= BREAKPOINTS.mobileMax;
  const isTablet = width > BREAKPOINTS.mobileMax && width <= BREAKPOINTS.tabletMax;
  const isDesktop = width > BREAKPOINTS.tabletMax;
  return {
    width,
    height,
    fontScale: 1,
    isMobile,
    isTablet,
    isDesktop,
    contentMaxWidth: isDesktop ? 1280 : isTablet ? 1080 : undefined,
    horizontalGutter: isMobile ? 20 : isTablet ? 28 : 36,
  };
}
