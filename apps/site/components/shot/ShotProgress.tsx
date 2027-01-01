import type { CSSProperties } from "react";
import { toTrack } from "@/lib/track-progress";

// Where each part of the story plays, in the desktop's percentages (shot.css): the room from when the
// hero has gone to the dive's swap, the brief to the zoom, then each lane to the middle of its
// crossfade into the next, and the last to the pull-back.
const PARTS: [from: number, to: number][] = [
  [0.0515, 0.2601], // the room
  [0.2601, 0.4818], // the brief
  [0.4818, 0.6614], // interview
  [0.6614, 0.7341], // founder
  [0.7341, 0.8068], // sales
  [0.8068, 0.865], // audit
];

/** The story's progress as six segments at the top of the screen (.shot-progress in shot.css). */
export function ShotProgress({ portrait }: { portrait: boolean }) {
  const percent = (story: number) => (toTrack(story, portrait) * 100).toFixed(3);
  return (
    <div className="shot-progress" aria-hidden="true">
      {["is-white", "is-black"].map((ink) => (
        <div key={ink} className={`progress-row ${ink}`}>
          {PARTS.map(([from, to]) => (
            <span key={from} className="progress-segment">
              <span className="progress-fill" style={{ "--from": percent(from), "--to": percent(to) } as CSSProperties}></span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
