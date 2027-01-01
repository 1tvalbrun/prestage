import { CanvasSwitch } from "./CanvasSwitch";
import { KeepPlace } from "./KeepPlace";
import { PortraitShotLayers } from "./portrait/PortraitShotLayers";
import { ReducedMotionFrames } from "./ReducedMotionFrames";
import { ScrollFallback } from "./ScrollFallback";
import { ShotFocusScroll } from "./ShotFocusScroll";
import { ShotLayers } from "./ShotLayers";

// The scroll-driven shot: a tall track whose view timeline (--story) drives every
// animation in shot.css, a sticky viewport-high stage whose background letterboxes
// the scene, and the fixed 1440×900 canvas scaled to fit it.
export function Shot() {
  return (
    <>
      <div className="track" style={{ height: "11900px", position: "relative" }}>
        <div className="stage" style={{ position: "sticky", top: "0px", height: "100vh", overflow: "clip" }}>
          <CanvasSwitch portrait={<PortraitShotLayers interactive="all" />}>
            <ShotLayers interactive="all" />
          </CanvasSwitch>
        </div>
        <ScrollFallback />
        <ShotFocusScroll />
        <KeepPlace />
      </div>
      <ReducedMotionFrames />
    </>
  );
}
