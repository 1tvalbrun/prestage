"use client";

import { useEffect } from "react";

// Fallback for browsers without ::details-content + interpolate-size (those animate the native
// <details> in CSS; sections.css). Here a click on a question keeps the answer rendered while
// .faq-a's grid rows animate 0fr → 1fr (or back), and only then closes the <details>, so the
// native semantics and keyboard behaviour stay as they are. Reduced motion: native, instant.
export function FaqAccordion() {
  useEffect(() => {
    if (CSS.supports("interpolate-size: allow-keywords") && CSS.supports("selector(::details-content)")) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const summaries = [...document.querySelectorAll<HTMLElement>("details.faq-item > summary")];

    const toggle = (event: MouseEvent) => {
      if (reduce.matches) return;
      const details = (event.currentTarget as HTMLElement).parentElement as HTMLDetailsElement;
      const answer = details.querySelector<HTMLElement>(".faq-a");
      if (!answer) return;
      event.preventDefault();
      // Still closing counts as closed, so a second click reverses the close.
      if (!details.open || details.dataset.anim === "closed") {
        if (!details.open) {
          details.dataset.anim = "closed";
          details.open = true;
          answer.getBoundingClientRect(); // start from 0fr
        }
        details.dataset.anim = "open";
        return;
      }
      details.dataset.anim = "closed";
      const finish = () => {
        answer.removeEventListener("transitionend", onEnd);
        clearTimeout(timer);
        if (details.dataset.anim === "closed") details.open = false;
      };
      const onEnd = (e: TransitionEvent) => {
        if (e.target === answer && e.propertyName === "grid-template-rows") finish();
      };
      answer.addEventListener("transitionend", onEnd);
      const timer = setTimeout(finish, 400); // in case the transition never runs
    };

    summaries.forEach((s) => s.addEventListener("click", toggle));
    return () => summaries.forEach((s) => s.removeEventListener("click", toggle));
  }, []);

  return null;
}
