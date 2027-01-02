import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatElapsed = (fromMs: number, toMs: number) => {
  const seconds = Math.max(0, Math.floor((toMs - fromMs) / 1000))
  const m = String(Math.floor(seconds / 60)).padStart(2, "0")
  const s = String(seconds % 60).padStart(2, "0")
  return `${m}:${s}`
}

// The local calendar date as a day count. Built in UTC, where every day is
// 24 hours, so daylight saving can't shift the difference between two.
const calendarDay = (at: number) => {
  const date = new Date(at)
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
}

export const relativeDay = (at: number | null): string => {
  if (at === null) return ""
  const days = calendarDay(Date.now()) - calendarDay(at)
  if (days <= 0) return "Today"
  if (days === 1) return "Yesterday"
  const date = new Date(at)
  // The year rides along only once it stops being implied — "Sep 12" from
  // a previous calendar year would read as this year's.
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(date.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
  })
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
