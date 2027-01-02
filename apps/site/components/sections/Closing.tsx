"use client";

import { RoomCta, useLane } from "@/components/lane-context";
import { PortraitMedia } from "@/components/Portrait";
import { LANES } from "@/lib/lanes";

// Back to the first frame: the counterpart of the room picked above (interview by default).
export function Closing() {
  const { lane } = useLane();
  const { counterpart } = LANES[lane];
  return (
    <section className="sec-closing">
      <div className="rv closing" style={{ borderRadius: "24px", background: "#0D0F13", overflow: "hidden" }}>
        <div className="closing-media">
          <PortraitMedia key={counterpart.portrait.src} portrait={counterpart.portrait} alt={`${counterpart.name}, ${counterpart.role.toLowerCase()}`} loading="lazy" playback={{ role: "closing" }} />
          <div style={{ position: "absolute", left: "0px", right: "0px", bottom: "0px", height: "50%", background: "linear-gradient(to top, rgba(10,11,14,.85), rgba(10,11,14,0))" }}></div>
          <div style={{ position: "absolute", left: "32px", bottom: "32px", fontSize: "24px", fontWeight: "500", color: "#fff" }}>“Ready when you are.”</div>
        </div>
        <div className="closing-copy" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: "24px" }}>
          <div className="mono" style={{ fontSize: "11px", color: "#8A919C" }}>Your first room is ready</div>
          <h2 className="serif h-closing" style={{ margin: "0", lineHeight: "1.02", fontWeight: "400", letterSpacing: "-0.02em", color: "#F3F4F6" }}>The interview before the interview.</h2>
          <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.55", color: "#A9AFB8" }}>Walk in having already heard the hard question.</p>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "14px" }}>
            <RoomCta />
            <p style={{ margin: "0", fontSize: "14px", lineHeight: "1.5", color: "#A9AFB8" }}>Free while in beta. Paid plans at launch.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
