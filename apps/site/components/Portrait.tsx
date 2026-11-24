import type { CSSProperties } from "react";
import type { Portrait } from "@/lib/portraits";

/** How a copy of a portrait loads: the hero is "high"; the other portraits in the shot are
 *  "low"; portraits below the shot are lazy. Nothing set: the browser's default. */
export type PortraitLoading = { fetchPriority?: "high" | "low"; loading?: "lazy" };

/** Fills its positioned, overflow-clipped parent with the portrait's crop. */
export function PortraitImg({ portrait, alt = "", fetchPriority, loading }: { portrait: Portrait; alt?: string } & PortraitLoading) {
  return (
    <img
      src={portrait.src}
      alt={alt}
      fetchPriority={fetchPriority}
      loading={loading}
      style={{
        position: "absolute",
        inset: "0px",
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: portrait.position,
        transform: `scale(${portrait.zoom})`,
        transformOrigin: portrait.position,
      }}
    />
  );
}

/** A round avatar. The crop's zoom needs a clipping wrapper; the mock used a bare round <img>. */
export function PortraitCircle({ portrait, size, style, ...load }: { portrait: Portrait; size: number; style?: CSSProperties } & PortraitLoading) {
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
      <PortraitImg portrait={portrait} {...load} />
    </span>
  );
}
