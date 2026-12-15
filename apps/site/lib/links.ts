import { LANES, type LaneId } from "./lanes";

// Where the app lives. Preview deployments can point this at another app address.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.prestageprep.ai";

// "waitlist" (the default while the app is invite-only) sends every CTA to the app's waitlist;
// "signup" sends them to its sign-up instead. A typo fails the build rather than shipping dead buttons.
const CTA_MODE = process.env.NEXT_PUBLIC_CTA_MODE || "waitlist";
const WAITLIST_URL = process.env.NEXT_PUBLIC_WAITLIST_URL || new URL("/waitlist", APP_URL).toString();
if (CTA_MODE !== "signup" && CTA_MODE !== "waitlist") throw new Error(`NEXT_PUBLIC_CTA_MODE must be "signup" or "waitlist", not "${CTA_MODE}"`);

// The room the visitor picked, if any, goes along as ?room=, so the next step opens on it.
function withRoom(url: string | URL, room?: LaneId) {
  const target = new URL(url);
  if (room !== undefined) target.searchParams.set("room", LANES[room].slug);
  return target.toString();
}

export const signInUrl = () => new URL("/sign-in", APP_URL).toString();
export const signUpUrl = (room?: LaneId) => withRoom(new URL("/sign-up", APP_URL), room);

/** Every CTA button: what it says, whether it names the picked room, and where it goes. */
export const CTA =
  CTA_MODE === "waitlist"
    ? { label: "Request access", namesRoom: false, url: (room?: LaneId) => withRoom(WAITLIST_URL, room) }
    : { label: "Start practicing", namesRoom: true, url: signUpUrl };
