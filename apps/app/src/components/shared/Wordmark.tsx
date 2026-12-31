import { cn } from "@/lib/utils"
import { PRE_PATHS, STAGE_PATHS, WORDMARK_VIEW_BOX } from "@/lib/wordmark"

// The logo. Its colors follow the surface it sits on (globals.css), so it is
// right in light, dark and the always-dark room. Size it by height.
export const Wordmark = ({ className }: { className?: string }) => (
  <svg
    role="img"
    aria-label="Prestage"
    viewBox={WORDMARK_VIEW_BOX}
    className={cn("block w-auto flex-none", className)}
  >
    <g className="fill-wordmark-pre">
      {PRE_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
    <g className="fill-wordmark-stage">
      {STAGE_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  </svg>
)
