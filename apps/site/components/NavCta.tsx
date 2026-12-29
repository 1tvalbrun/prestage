"use client";

import type { CSSProperties } from "react";
import { useLaneIfAny } from "@/components/lane-context";
import { CTA } from "@/lib/links";

/** The nav's CTA, carrying the picked room like the picker's (RoomCta). With
 *  `yieldToPicker` (the landing page's sticky header), it fades out while the picker's own CTA is
 *  on screen, so the two never show at once, and comes back once that has scrolled away. */
export function NavCta({ className, style, yieldToPicker }: { className?: string; style: CSSProperties; yieldToPicker: boolean }) {
  const lanes = useLaneIfAny();
  const yielding = yieldToPicker && !!lanes?.pickerCtaInView;
  return (
    <a href={CTA.url(lanes?.picked ?? undefined)} className={className} style={style} data-yielding={yielding || undefined} inert={yielding}>
      {CTA.label}
    </a>
  );
}
