import type { CSSProperties, ReactNode, Ref } from "react";

type ContinueButtonProps = {
  shown: boolean;
  label: string;
  icon: ReactNode;
  ink: "white" | "black";
  onClick?: () => void;
  /** The id of a section to glide to (SectionNavigation.tsx). */
  glideTo?: string;
  /** Takes focus before the button hides, so the next Tab carries on from here. */
  place: Ref<HTMLDivElement>;
  button?: Ref<HTMLButtonElement>;
  style?: CSSProperties;
  /** Drawn under the button. */
  children?: ReactNode;
};

/** The round button at the foot of the screen, sized in screen pixels (.continue-button in shot.css):
 *  "Continue" while the story is stopped (ContinueShot.tsx), "Keep scrolling" after it (KeepScrolling.tsx). */
export function ContinueButton({ shown, label, icon, ink, onClick, glideTo, place, button, style, children }: ContinueButtonProps) {
  return (
    <div className="continue-place" ref={place} tabIndex={-1}>
      <div className="shot-continue" inert={!shown} style={style}>
        {children}
        <button type="button" className={`continue-button is-${ink}`} ref={button} onClick={onClick} data-glide-to={glideTo}>
          <span className="continue-face">{icon}{label}</span>
        </button>
      </div>
    </div>
  );
}
