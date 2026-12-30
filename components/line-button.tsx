"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { type Place, putLine } from "@/lib/line-place";
import { Border, Spiral } from "./line";

/** A download button. At the top of the page Skink's spiral lets itself out and
 * goes round it; at the bottom it curls up again. */
export function LineButton({
  href,
  place,
  children,
  describedBy,
}: {
  href: string;
  place: Extract<Place, "top" | "bottom">;
  children: ReactNode;
  describedBy?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const button = ref.current;
    if (!button) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio > 0.95) putLine(place);
      },
      { threshold: 0.96 },
    );
    watch.observe(button);
    return () => watch.disconnect();
  }, [place]);

  return (
    <a
      className={`main lined ${place}`}
      href={href}
      ref={ref}
      aria-describedby={describedBy}
    >
      {children}
      <Spiral />
      <Border tail={45} steps={48} />
    </a>
  );
}
