import * as React from "react";

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useLayoutEffect(() => {
    // Use the same media query as Tailwind's md breakpoint, including browser zoom.
    const tablet = window.matchMedia("(min-width: 48rem)");
    const update = () => setIsMobile(!tablet.matches);
    update();
    tablet.addEventListener("change", update);
    return () => tablet.removeEventListener("change", update);
  }, []);

  return isMobile;
}
