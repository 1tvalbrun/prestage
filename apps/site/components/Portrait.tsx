import type { CSSProperties } from "react";
import type { LaneId } from "@/lib/lanes";
import type { Portrait } from "@/lib/portraits";

/** How a still loads: the hero is "high"; the other portraits in the shot are "low"; portraits
 *  below the shot are lazy. Nothing set: the browser's default. These apply to the still <img> only:
 *  a video's poster takes neither, so the hero's poster is preloaded at high priority in page.tsx. */
export type PortraitLoading = { fetchPriority?: "high" | "low"; loading?: "lazy" };

/** The moment a placement belongs to. A counterpart with a video plays it there (PortraitVideos.tsx
 *  decides when); without a playback, or without a video, the placement is a still. */
export type Playback = { role: "room" | "brief" | "how" | "closing" } | { role: "lane" | "picker"; lane: LaneId };

/** Fills its positioned, overflow-clipped parent with the portrait's crop: the still, or the
 *  counterpart's idle loop with the still as its poster. The video loads nothing until
 *  PortraitVideos.tsx starts it, so the still is always what paints first. */
export function PortraitMedia({ portrait, alt = "", fetchPriority, loading, playback }: { portrait: Portrait; alt?: string; playback?: Playback } & PortraitLoading) {
  const style: CSSProperties = {
    position: "absolute",
    inset: "0px",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: portrait.position,
    transform: `scale(${portrait.zoom})`,
    transformOrigin: portrait.position,
  };
  if (!portrait.video || !playback) return <img src={portrait.src} alt={alt} fetchPriority={fetchPriority} loading={loading} style={style} />;
  return (
    <video
      poster={portrait.src}
      muted
      playsInline
      loop
      preload="none"
      data-playback={playback.role}
      data-lane={"lane" in playback ? playback.lane : undefined}
      data-face={portrait.src}
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      style={style}
    >
      {portrait.video.map((source) => (
        <source key={source.src} src={source.src} type={source.type} media={source.media} />
      ))}
    </video>
  );
}

/** A round avatar. The crop's zoom needs a clipping wrapper; the mock used a bare round <img>. */
export function PortraitCircle({ portrait, size, style, ...media }: { portrait: Portrait; size: number; style?: CSSProperties; alt?: string; playback?: Playback } & PortraitLoading) {
  return (
    <span
      style={{
        position: "relative",
        display: "block",
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "50%",
        overflow: "hidden",
        flex: "none",
        ...style,
      }}
    >
      <PortraitMedia portrait={portrait} {...media} />
    </span>
  );
}
