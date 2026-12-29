import { EScene } from "./EScene";
import { HeroLeft } from "./HeroLeft";
import { Lanes } from "./Lanes";
import { Room } from "./Room";
import { ZoomOverlays } from "./ZoomOverlays";

/** Which layer's controls are reachable. The live shot keeps them all; each frozen frame only the one on screen. */
export type InteractiveLayer = "all" | "hero" | "brief" | "picker" | "none";

/** Every layer of the 1440×900 shot canvas, in the reference's stacking order. */
export function ShotLayers({ interactive }: { interactive: InteractiveLayer }) {
  const inert = (layer: InteractiveLayer) => interactive !== "all" && interactive !== layer;
  return (
    <>
      <div className="bg" style={{ position: "absolute", inset: "0px", background: "#F5F4F0" }}><div className="bg-lanes" style={{ position: "absolute", inset: "0px" }}></div></div>
      <Room inert={inert("hero")} />
      <HeroLeft inert={inert("hero")} />
      <EScene inert={inert("brief")} />
      <ZoomOverlays />
      <Lanes inert={inert("picker")} />
    </>
  );
}
