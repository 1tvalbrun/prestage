import { ContinueShot } from "../ContinueShot";
import { KeepScrolling } from "../KeepScrolling";
import type { InteractiveLayer } from "../ShotLayers";
import { ShotProgress } from "../ShotProgress";
import { PortraitBrief } from "./PortraitBrief";
import { PortraitHero } from "./PortraitHero";
import { PortraitLanes } from "./PortraitLanes";
import { PortraitRoom } from "./PortraitRoom";

/** Every layer of the portrait canvas: the same beats as the desktop's ShotLayers, stacked for portrait screens. */
export function PortraitShotLayers({ interactive }: { interactive: InteractiveLayer }) {
  const inert = (layer: InteractiveLayer) => interactive !== "all" && interactive !== layer;
  return (
    <>
      <div className="bg" style={{ position: "absolute", inset: "0 calc(-1 * var(--bleed))", background: "#F5F4F0" }}><div className="bg-lanes" style={{ position: "absolute", inset: "0px" }}></div></div>
      <PortraitRoom inert={inert("hero")} />
      <PortraitHero inert={inert("hero")} />
      {/* Here for the tab order: right after "See how it works", which starts the story. Drawn on top (z-index). */}
      <ContinueShot />
      <PortraitBrief inert={inert("brief")} />
      {/* The dive's "30%", laid out at its size at the swap (126px, the room's 21px chip at ×6) so it is
          drawn sharp: it stands in for the room's chip as that zooms in, and for the resume's as that
          zooms out, so both sides of the swap show this one element (.swap-chip in shot.css). */}
      <div className="swap-chip" aria-hidden="true" style={{ position: "absolute", left: "6px", top: "288px", width: "378px", height: "174px", visibility: "hidden", transformOrigin: "189px 12px", fontSize: "126px", lineHeight: "174px", fontWeight: "600", textAlign: "center", color: "#0D0F13", fontKerning: "none", fontFeatureSettings: "'kern' 0, 'calt' 0" }}>30%</div>
      <PortraitLanes inert={inert("picker")} />
      <KeepScrolling />
      <ShotProgress portrait />
    </>
  );
}
