"use client";

import { useEffect, useRef } from "react";
import { useLane } from "@/components/lane-context";
import type { LaneId } from "@/lib/lanes";
import { trackProgress } from "@/lib/track-progress";
import { isVideoPaused, setVideosAvailable, subscribeVideoPause } from "@/lib/video-pause";

type Range = readonly [from: number, to: number];

// Where each placement is on screen, as fractions of the shot's track: the keyframes in shot.css
// (beats 1–3 run over the first 46.3636% of the track, so their percentages are scaled by that).
// The stage is sticky, so this, not an IntersectionObserver, is what says what's visible.
const ROOM: Range = [0, 0.26056]; // the hero card, full bleed and room, until the room fades (56.2%)
const DIVE_START = 0.204; // roomDive starts (44%): the room freezes on its current frame
const BRIEF: Range = [0.37091, 0.4818]; // cardIn starts (80%); once lanesIn ends, the growing lane frame covers the circle exactly
const LANE: Record<LaneId, Range> = { 0: [0.481, 0.6682], 1: [0.6545, 0.7409], 2: [0.7273, 0.8136], 3: [0.8, 1] }; // lanesIn, .ln1–.ln4
// When the pull-back (worldCam, 86.5% → 98%) brings each picker card's portrait on screen. The Audit
// card is the live lane screen (lane 3 above); from when the other cards are on screen, it is also a
// card, so on phones it plays only when selected, like them.
const PICKER: Record<LaneId, Range> = { 0: [0.9247, 1], 1: [0.9247, 1], 2: [0.9232, 1], 3: [0.9232, 1] };
// How close to its range a hidden video gets ready (loaded, on the right frame, and playing if its
// face is playing on screen), so it is already in step when it appears.
const NEAR = 0.04;
// Two copies of a face playing at once are resynced if they drift further apart than this (s of video).
const MAX_DRIFT = 0.1;
// Playback speed of every counterpart video. All copies of a face play at it, so syncing by
// currentTime keeps them on the same frame.
const PLAYBACK_RATE = 1.2;

type Want = "play" | "freeze" | "ready" | "still" | "off";
// atStill: a phone picker card showing its still since it was last unselected.
type State = { want: Want; synced: boolean; busy: boolean; failed: boolean; atStill: boolean };

/**
 * Plays and pauses the counterpart videos (PortraitMedia with a playback) from the shot's scroll
 * progress, the same in browsers with scroll-driven animations and in ScrollFallback's. Rules:
 * on screen → play (the room freezes once the dive starts; on phones, only the selected picker card
 * plays and the others show their stills, with their videos released); off screen → paused. Every
 * copy of a face shows the same moment: a video that comes on screen first takes its frame from the
 * copy on screen, or from the last one that was (unless it is already showing its still). The pause
 * control (lib/video-pause.ts) holds every copy on its current frame; handoffs still sync.
 * Nothing loads until the hero still has painted, and only the hero's video until the page has
 * loaded. With reduced motion, Save-Data, refused autoplay or a failed video, the stills stay.
 */
export function PortraitVideos() {
  const { lane } = useLane();
  const selectedLane = useRef(lane);
  const requestUpdate = useRef(() => {});

  useEffect(() => {
    selectedLane.current = lane;
    requestUpdate.current();
  }, [lane]);

  useEffect(() => {
    const track = document.querySelector<HTMLElement>(".track");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!track || reducedMotion.matches || saveData) return;
    const desktop = matchMedia("(min-width: 768px)");
    const states = new WeakMap<HTMLVideoElement, State>();
    const lastOnScreen = new Map<string, HTMLVideoElement>(); // per face
    let started = false; // the hero's video may load
    let allStarted = false; // every video may
    let stopped = false;
    let frame = 0;

    const videos = () => [...document.querySelectorAll<HTMLVideoElement>("video[data-playback]")];
    const face = (video: HTMLVideoElement) => video.dataset.face ?? "";
    const state = (video: HTMLVideoElement) => {
      let s = states.get(video);
      if (!s) {
        states.set(video, (s = { want: "off", synced: false, busy: false, failed: false, atStill: false }));
        video.addEventListener("ended", () => state(video).want === "still" && release(video));
        video.addEventListener("playing", markFrame);
        video.addEventListener("seeked", markFrame);
      }
      return s;
    };
    const sameFace = (video: HTMLVideoElement) => videos().filter((other) => other !== video && face(other) === face(video) && !state(other).failed);

    // data-frame: the video has drawn a frame, so the still over it (PortraitMedia) can fade out. Not on
    // "playing" or readiness alone: iOS clears the picture as playback starts, before the first frame.
    const markFrame = (event: Event) => {
      const video = event.currentTarget as HTMLVideoElement;
      const mark = () => (video.dataset.frame = "");
      if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(mark);
      else requestAnimationFrame(mark);
    };
    // Back to the stills: load() empties the element, and the still over it shows again at once.
    const toStill = (video: HTMLVideoElement) => {
      delete video.dataset.frame;
      video.pause();
      video.preload = "none";
      video.load();
    };
    const stopAll = () => {
      stopped = true;
      setVideosAvailable(false);
      videos().forEach(toStill);
    };
    // load() resets playbackRate to defaultPlaybackRate, so both are set, and again after every load and seek.
    const setRate = (video: HTMLVideoElement) => {
      video.defaultPlaybackRate = PLAYBACK_RATE;
      video.playbackRate = PLAYBACK_RATE;
    };
    const play = (video: HTMLVideoElement) => {
      video.muted = true;
      video.loop = true;
      setRate(video);
      video.play().catch((error: DOMException) => {
        if (error.name === "NotAllowedError") stopAll(); // autoplay refused, e.g. iOS Low Power Mode
      });
    };

    // The box a video is clipped to (its parent), against the viewport.
    const onViewport = (video: HTMLVideoElement, margin = 0) => {
      const box = (video.parentElement ?? video).getBoundingClientRect();
      return box.bottom > -margin && box.top < innerHeight + margin && box.right > 0 && box.left < innerWidth;
    };

    const wantFor = (video: HTMLVideoElement, progress: number): Want => {
      const role = video.dataset.playback;
      // Below the shot: the box on screen plays; within a viewport of it, it gets ready.
      if (role === "how" || role === "closing") return onViewport(video) ? "play" : onViewport(video, innerHeight) ? "ready" : "off";
      const lane = Number(video.dataset.lane) as LaneId;
      const range = role === "room" ? ROOM : role === "brief" ? BRIEF : role === "lane" ? LANE[lane] : PICKER[lane];
      const [from, to] = range;
      // At the end of the track the stage stops sticking and scrolls away, so check the box itself:
      // within a viewport of it (on the way back up from the sections below), it gets ready.
      if (progress === 1 && !onViewport(video)) return to === 1 && onViewport(video, innerHeight) ? "ready" : "off";
      if (progress >= from && (progress < to || to === 1)) {
        if (role === "room" && progress >= DIVE_START) return "freeze";
        const pickerCard = role === "picker" || (role === "lane" && lane === 3 && progress >= PICKER[3][0]);
        if (pickerCard && !desktop.matches && selectedLane.current !== lane) return "still";
        return "play";
      }
      return progress >= from - NEAR && progress < to + NEAR ? "ready" : "off";
    };

    // A hidden "ready" copy plays only while its face is playing on screen, so it stays in step.
    const facePlaying = (video: HTMLVideoElement) => sameFace(video).some((other) => state(other).synced && state(other).want === "play");
    const apply = (video: HTMLVideoElement) => {
      const { want } = state(video);
      if (stopped) return;
      if (!isVideoPaused() && (want === "play" || (want === "ready" && facePlaying(video)))) play(video);
      else video.pause();
    };

    const loaded = (video: HTMLVideoElement) =>
      new Promise<boolean>((resolve) => {
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) return resolve(true);
        const lastSource = video.querySelector("source:last-of-type");
        const fail = () => resolve(false);
        video.addEventListener("loadeddata", () => resolve(true), { once: true });
        video.addEventListener("error", fail, { once: true });
        lastSource?.addEventListener("error", fail, { once: true }); // every source failed
        if (video.networkState !== HTMLMediaElement.NETWORK_LOADING) {
          video.preload = "auto";
          video.load();
        }
        // iOS can stop preloading at the metadata until playback is asked for, so loadeddata would never
        // come. A muted inline play() is allowed and loads the first frame; sync() pauses it again once it's in.
        play(video);
      });
    const seek = (video: HTMLVideoElement, time: number) =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 500); // a stalled seek mustn't hold the other copy paused
        const done = () => {
          clearTimeout(timer);
          resolve();
        };
        video.addEventListener("seeked", done, { once: true });
        video.currentTime = time;
      });

    // Bring a video to the moment its face is at: the copy on screen (playing first), else the last one on screen.
    const sync = async (video: HTMLVideoElement) => {
      const s = state(video);
      s.busy = true;
      const others = sameFace(video).filter((other) => state(other).synced && !state(other).busy);
      const onScreen = others.filter((other) => state(other).want === "play" || state(other).want === "freeze");
      const last = lastOnScreen.get(face(video));
      const lastUsable = last && last !== video && last.isConnected && !state(last).failed && last.readyState >= HTMLMediaElement.HAVE_METADATA;
      // A newly selected picker card starts from its still (the video's first frame): taking another
      // copy's moment would make it jump.
      const source = s.atStill ? undefined : (onScreen.find((other) => !other.paused) ?? onScreen[0] ?? (lastUsable ? last : undefined));
      s.atStill = false;
      const ok = await loaded(video);
      setRate(video);
      if (!ok) {
        s.failed = true;
        s.busy = false;
        toStill(video);
        return;
      }
      video.pause(); // loaded() may have started it; apply() below decides whether it plays
      // A playing source is held for the seek, then it and this copy start in the same frame.
      const holdSource = !!source && !stopped && !source.paused;
      if (source && !stopped) {
        if (holdSource) source.pause();
        await seek(video, source.currentTime);
        setRate(video);
      }
      s.busy = false;
      s.synced = true;
      apply(video);
      if (source && holdSource) apply(source);
      schedule();
    };

    // Back to the still, letting the video's decoder go. A playing copy first runs on to the end of its
    // loop, which is seamless and so ends on the still: nothing jumps ("ended" brings it back here).
    const release = (video: HTMLVideoElement) => {
      if (video.readyState === HTMLMediaElement.HAVE_NOTHING) return;
      if (!video.paused) {
        video.loop = false;
        return;
      }
      state(video).synced = false;
      toStill(video);
    };

    const drifted = (video: HTMLVideoElement) => {
      if (state(video).want !== "ready" || video.paused || !video.duration) return false;
      const leader = sameFace(video).find((other) => state(other).want === "play" && state(other).synced && !other.paused);
      if (!leader) return false;
      const gap = Math.abs(leader.currentTime - video.currentTime) % video.duration;
      return Math.min(gap, video.duration - gap) > MAX_DRIFT;
    };

    const evaluate = () => {
      frame = 0;
      if (!started || stopped) return;
      const progress = trackProgress(track);
      const all = videos().filter((video) => !state(video).failed && (allStarted || video.dataset.playback === "room"));
      for (const video of all) state(video).want = wantFor(video, progress);
      for (const video of all) {
        const s = state(video);
        if (s.busy) continue;
        if (s.want === "off") {
          if (s.synced) video.pause();
          s.synced = false;
        } else if (s.want === "still") {
          s.atStill = true;
          release(video);
        } else if (!s.synced || drifted(video)) {
          s.synced = false;
          void sync(video);
        } else {
          apply(video);
        }
      }
      const counted = new Set<string>();
      for (const video of all) {
        const { want, synced } = state(video);
        if (!synced || (want !== "play" && want !== "freeze") || counted.has(face(video))) continue;
        counted.add(face(video));
        lastOnScreen.set(face(video), video);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(evaluate);
    };
    requestUpdate.current = schedule;

    const start = async () => {
      // The hero's video loads once its still (the LCP image) has painted; the others once the page
      // has loaded as well.
      const heroStill = document.querySelector<HTMLImageElement>('video[data-playback="room"] + .portrait-still');
      await heroStill?.decode().catch(() => {});
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (stopped) return;
      started = true;
      setVideosAvailable(true);
      schedule();
      if (document.readyState !== "complete") await new Promise((resolve) => addEventListener("load", resolve, { once: true }));
      allStarted = true;
      schedule();
    };
    const onMotionChange = () => reducedMotion.matches && stopAll();

    void start();
    const unsubscribePause = subscribeVideoPause(schedule);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    reducedMotion.addEventListener("change", onMotionChange);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      reducedMotion.removeEventListener("change", onMotionChange);
      requestUpdate.current = () => {};
      unsubscribePause();
      setVideosAvailable(false);
    };
  }, []);

  return null;
}
