import type { CSSProperties } from "react";
import type { LaneId } from "@/lib/lanes";
import { stillSources, type Portrait } from "@/lib/portraits";

/** How a still loads: the hero is "high"; the other portraits in the shot are "low"; portraits
 *  below the shot are lazy. Nothing set: the browser's default. */
export type PortraitLoading = { fetchPriority?: "high" | "low"; loading?: "lazy" };

/** The moment a placement belongs to. A counterpart with a video plays it there (PortraitVideos.tsx
 *  decides when); without a playback, or without a video, the placement is a still. */
export type Playback = { role: "room" | "brief" | "how" | "closing" } | { role: "lane" | "picker"; lane: LaneId };

/** Fills its positioned, overflow-clipped parent with the portrait's crop: the still, or the
 *  counterpart's idle loop under the still. The video loads nothing until PortraitVideos.tsx starts
 *  it, and the still hides only once the video has drawn a frame (.portrait-still in globals.css).
 *  Not a poster: iOS drops a poster when playback starts, before the first frame is drawn. */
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
  if (!portrait.video || !playback) return <img src={portrait.src} {...stillSources(portrait)} alt={alt} fetchPriority={fetchPriority} loading={loading} style={style} />;
  return (
    <>
      <video
        tabIndex={-1} // Firefox makes a video a tab stop
        muted
        playsInline
        loop
        preload="none"
        data-playback={playback.role}
        data-lane={"lane" in playback ? playback.lane : undefined}
        data-face={portrait.src}
        aria-hidden="true"
        style={style}
      >
        {portrait.video.map((source) => (
          <source key={source.src} src={source.src} type={source.type} media={source.media} />
        ))}
      </video>
      <img className="portrait-still" src={portrait.src} {...stillSources(portrait)} alt={alt} fetchPriority={fetchPriority} loading={loading} style={style} />
    </>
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
