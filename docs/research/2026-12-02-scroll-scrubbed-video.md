# Scroll-scrubbed video: how the big sites do it, and our settings

Researched 2026-12-02 for the Creative Director page's three 3D scenes (/exp/cd-3, `Cd3Scene`): the
office, the whiteboard room, the film set. The team renders them as videos; the page plays them by the
scroll, never on its own.

## How it is done

1. **Image sequence on a canvas (Apple).** A tall section, a pinned canvas; scroll progress picks a frame
   index; that frame is drawn. Apple's iPhone 13 page went further: a custom diff format
   (`flow_manifest.json`; full keyframes plus only the changed 8×8 blocks per frame, drawn onto the
   canvas; ~150 frames, chapters ~760×568, scaled up). Lesson: short sequences, modest resolution, clean
   slow motion. Most reliable across browsers.
2. **All-intra MP4 + `video.currentTime`.** Every frame a keyframe (`-g 1`) so a seek decodes one frame;
   2–3× the bytes of a normal encode. Player: fetch the whole file as a blob first, at most one seek in
   flight (chain on `seeked`), ease toward the target (lerp ~0.12), skip changes < 0.005s. iOS Safari
   needs `play()` then `pause()` on the first touch. Reference recipes: 720p / 24fps, ~8 MB per 30s,
   plus a 480p phone variant.
3. **WebCodecs.** Decode a small normal-GOP MP4 off the main thread into frames, keep a window of
   decoded frames around the scroll position, draw to canvas. Smallest download, most code, no published
   smoothness numbers.

## What we have

`app/exp/cd/ScrubVideo.tsx` is approach 1: WebP frames, loaded coarse to fine (every 16th, 8th, 4th,
2nd, all), the eased position, a cross-fade between neighbouring frames. The Akai clip: 636 frames,
1440 wide, 60fps made from 30 with ffmpeg minterpolate, **33 MB** — too heavy to repeat three times.

## Settings for the three scenes

Smoothness when scrubbing is frames per pixel of scroll, not fps in time. A scene has 320vh of scroll
(~2,900px on a laptop); a frame every 6–8px is fluid, so **~360–480 frames a scene** is enough.

**The render (brief for the team)**
- Native 60fps, ~6–8 s a scene (360–480 frames). No interpolation.
- Master at 1920×1080 or larger (ProRes or PNG frames); we cut the web sizes.
- Steady, continuous camera moves; no hard cuts or whip-pans inside a scene.
- Light motion blur (hides the step between frames on fast scrolls).
- Clean, low-noise frames: no film grain (it multiplies the bytes).
- Scene 2: the push into the whiteboard is in the render, ending full-frame on the board (the page
  grows the frame to the screen first).

**Delivery**
- WebP sequence (decodes faster than AVIF, which matters while scrubbing).
- Desktop 1600 wide, q≈75; phones 960 wide, q≈70.
- Estimate for clean CG: 25–40 KB a frame → ~12–18 MB a scene desktop, ~4–6 MB phones (measure on the
  first render).
- Load a scene only within ~2 screens, one scene at a time, coarse to fine; free a passed scene's
  frames. Optionally pre-decode with `createImageBitmap`.
- Fallback if the total is too heavy: all-intra H.264 MP4 (`-g 1`, CRF≈23, 1600 wide, ~8–12 MB a
  scene), with the seek rules above; less reliable on iOS.

Commands (ffmpeg needs installing here first):

```sh
# WebP sequence, desktop
ffmpeg -i master.mov -vf "scale=1600:-2:flags=lanczos" -c:v libwebp -quality 75 -compression_level 6 out/%03d.webp
# phones
ffmpeg -i master.mov -vf "scale=960:-2:flags=lanczos" -c:v libwebp -quality 70 -compression_level 6 out-sm/%03d.webp
# all-intra MP4 fallback
ffmpeg -i master.mov -an -vf "scale=1600:-2:flags=lanczos" -c:v libx264 -preset slow -crf 23 \
  -x264-params keyint=1:min-keyint=1:scenecut=0 -pix_fmt yuv420p -movflags +faststart scene.mp4
# check every frame is a keyframe
ffprobe -v error -select_streams v:0 -show_entries frame=pict_type -of csv=p=0 scene.mp4 | sort | uniq -c
```

Plan when the first render lands: cut it both ways, measure bytes and frame time on a laptop and a
phone, then fix the settings for all three. Wire it with `frames={{ dir, count, poster }}` on its
`Cd3Scene` in `app/exp/cd-3/Cd3Page.tsx`.

## Sources

- Apple's flow format, reverse-engineered: https://dev.to/tetra2000/compression-algorithm-for-iphone-13s-product-page-3gde
- https://akoum.me/scroll-driven-video
- https://github.com/HermeticOrmus/scroll-scrub
- https://gist.github.com/jeffpamer/f3134c5145238d0fd4752221b2d75eb7
- https://dev.to/abhishekcghosh/playing-with-video-scrubbing-animations-on-the-web-29k
- https://developer.chrome.com/docs/web-platform/best-practices/webcodecs
- https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API
