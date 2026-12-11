import type { InteractiveLayer } from "../ShotLayers";
import { PortraitBrief } from "./PortraitBrief";
import { PortraitHero } from "./PortraitHero";
import { PortraitLanes } from "./PortraitLanes";
import { PortraitRoom } from "./PortraitRoom";

/** Every layer of the 390×844 portrait canvas: the same beats as the desktop's ShotLayers, stacked for portrait screens. */
export function PortraitShotLayers({ interactive }: { interactive: InteractiveLayer }) {
  const inert = (layer: InteractiveLayer) => interactive !== "all" && interactive !== layer;
  return (
    <>
      <div className="bg" style={{ position: "absolute", inset: "0px", background: "#F5F4F0" }}><div className="bg-lanes" style={{ position: "absolute", inset: "0px" }}></div></div>
      <PortraitRoom inert={inert("hero")} />
      <PortraitHero inert={inert("hero")} />
      <PortraitBrief inert={inert("brief")} />
      <PortraitLanes inert={inert("picker")} />
    </>
  );
}
