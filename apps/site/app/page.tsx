import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { preload } from "react-dom";
import { LaneProvider } from "@/components/lane-context";
import { PortraitVideos } from "@/components/PortraitVideos";
import { SectionNavigation } from "@/components/SectionNavigation";
import { Closing } from "@/components/sections/Closing";
import { Debrief } from "@/components/sections/Debrief";
import { Footer } from "@/components/sections/Footer";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { SiteNav } from "@/components/sections/SiteNav";
import { Trust } from "@/components/sections/Trust";
import { Shot } from "@/components/shot/Shot";
import { HERO_PORTRAIT, stillSources } from "@/lib/portraits";
import { HOME_DESCRIPTION, HOME_STRUCTURED_DATA, HOME_TITLE, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ path: "/", title: HOME_TITLE, description: HOME_DESCRIPTION });

export default function Home() {
  const { srcSet, sizes } = stillSources(HERO_PORTRAIT);
  preload(HERO_PORTRAIT.src, { as: "image", fetchPriority: "high", imageSrcSet: srcSet, imageSizes: sizes });
  return (
    <LaneProvider>
      <main id="top">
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
      <SectionNavigation />
      <JsonLd data={HOME_STRUCTURED_DATA} />
    </LaneProvider>
  );
}
