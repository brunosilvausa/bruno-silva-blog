// Pure math for the scroll-driven video hero on the home page (components/ScrollVideoHero.jsx).

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/** How far the page has scrolled through the hero track, in [0, 1]. `top` is the track's getBoundingClientRect().top. */
export function scrollProgress(top, trackHeight, viewport) {
  const room = trackHeight - viewport;
  if (!(room > 0)) return 0;
  return clamp(-top / room, 0, 1);
}

/** One frame of eased catch-up from `current` toward `target`; snaps once close enough. */
export function follow(current, target, k = 0.085) {
  const next = current + (target - current) * k;
  return Math.abs(target - next) < 0.0004 ? target : next;
}

/** Video time for a progress value, kept just short of the end so the last frame never blanks. */
export function videoTime(p, duration) {
  if (!Number.isFinite(duration)) return 0;
  return clamp(p, 0, 1) * Math.max(0, duration - 0.05);
}

/**
 * Opacity of a text scene shown between `start` and `end` (progress values), fading over `fade`.
 * The first scene (start 0) is fully visible at the top; a scene ending past 1 stays visible at the end.
 */
export function sceneOpacity(p, start, end, fade = 0.07) {
  if (start === 0 && p < fade) return 1;
  if (end > 1 && p > end - fade) return 1;
  let o;
  if (p < start || p > end) o = 0;
  else if (p < start + fade) o = (p - start) / fade;
  else if (p > end - fade) o = (end - p) / fade;
  else o = 1;
  return clamp(o, 0, 1);
}
