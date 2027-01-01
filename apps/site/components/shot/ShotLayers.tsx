import { ContinueShot } from "./ContinueShot";
import { EScene } from "./EScene";
import { HeroLeft } from "./HeroLeft";
import { KeepScrolling } from "./KeepScrolling";
import { Lanes } from "./Lanes";
import { Room } from "./Room";
import { ShotProgress } from "./ShotProgress";
import { ZoomOverlays } from "./ZoomOverlays";

/** Which layer's controls are reachable. The live shot keeps them all; each frozen frame only the one on screen. */
export type InteractiveLayer = "all" | "hero" | "brief" | "picker" | "none";

/** Every layer of the 1440×900 shot canvas, in the reference's stacking order. The scene is clipped to
 *  the canvas (.shot-clip); "Continue" and "Keep scrolling" reach past it, to the edges of the screen. Only
 *  the live shot has those and the progress bar. */
export function ShotLayers({ interactive }: { interactive: InteractiveLayer }) {
  const live = interactive === "all";
  const inert = (layer: InteractiveLayer) => !live && interactive !== layer;
  return (
    <>
      <div className="shot-clip">
        <div className="bg" style={{ position: "absolute", inset: "0px", background: "#F5F4F0" }}><div className="bg-lanes" style={{ position: "absolute", inset: "0px" }}></div></div>
        <Room inert={inert("hero")} />
        <HeroLeft inert={inert("hero")} live={live} />
      </div>
      {/* Here for the tab order: right after "See how it works", which starts the story. Drawn on top (z-index). */}
      {live && <ContinueShot />}
      <div className="shot-clip" style={{ pointerEvents: "none" }}>
        <EScene inert={inert("brief")} />
        <ZoomOverlays />
        <Lanes inert={inert("picker")} />
      </div>
      {live && <KeepScrolling />}
      {live && <ShotProgress portrait={false} />}
    </>
  );
}
