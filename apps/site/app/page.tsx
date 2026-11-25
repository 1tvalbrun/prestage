import type { Metadata } from "next";
import { preload } from "react-dom";
import { LaneProvider } from "@/components/lane-context";
import { PortraitVideos } from "@/components/PortraitVideos";
import { Closing } from "@/components/sections/Closing";
import { Debrief } from "@/components/sections/Debrief";
import { Footer } from "@/components/sections/Footer";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { SiteNav } from "@/components/sections/SiteNav";
import { Trust } from "@/components/sections/Trust";
import { Shot } from "@/components/shot/Shot";
import { HERO_PORTRAIT } from "@/lib/portraits";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  preload(HERO_PORTRAIT.src, { as: "image", fetchPriority: "high" });
  return (
    <LaneProvider>
      <main>
        <Shot />
        {/* After the shot: the page just reads */}
        <div className="after-shot" style={{ position: "relative", background: "#F5F4F0" }}>
          <SiteNav page="home" />
          <Debrief />
          <HowItWorks />
          <Trust />
          <Closing />
          <Footer page="home" />
        </div>
      </main>
      <PortraitVideos />
    </LaneProvider>
  );
}
