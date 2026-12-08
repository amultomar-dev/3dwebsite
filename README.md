# FORME — Responsive scroll-driven property website

React + TypeScript + Vite website with a pinned, scroll-scrubbed architectural hero film. The hero's headline, supporting copy and chapter label change as the visitor scrolls through the film.

## Run locally

1. Install Node.js 20 or newer.
2. Extract the ZIP and open the `forme-scroll-3d` folder in VS Code.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL shown by Vite.

Production build:

```bash
npm run build
npm run preview
```

## Replace the hero video later

The hero video is stored at:

`public/videos/forme-property-reveal.mp4`

To use another film, replace that file with your new MP4 and keep the same filename. No animation code needs to change. If you prefer a different filename, change only `heroVideoSrc` in `src/siteConfig.ts`.

For the smoothest scroll scrubbing, export:

- MP4 container with H.264 video (`yuv420p` pixel format)
- 24–30 fps
- Frequent keyframes, ideally every 0.5 seconds
- A web-friendly resolution and bitrate; the current film is portrait 720 × 1280
- `faststart` enabled so the MP4 metadata is available early

The hero video is muted and controlled by scroll position; it does not autoplay with sound. The seek handler coalesces scroll updates so a new seek is not started while the browser is still decoding the previous requested frame.

## Change the hero copy

Edit the `chapters` array inside `ScrollVideoHero` in `src/App.tsx`. Each entry has:

- `eyebrow`: small upper label
- `title`: headline (JSX, so line breaks and italic emphasis are supported)
- `description`: supporting paragraph
- `marker`: bottom progress label

The chapter count is automatically used to divide the scroll sequence into equal sections.

## Change property images and content

Edit `src/data.ts`. Each property has its own `image` URL, name, location, specifications and description. The current remote architecture photos use Unsplash image URLs with responsive image sizing. Replace them with licensed company-owned or appropriately licensed images before publishing. Images load lazily and use a fallback if an image URL fails.

## Before launch

- Listings, prices, locations and descriptions are sample/demo content. Replace them with verified listing information.
- The contact form currently validates locally only; it does not send or store enquiries. Connect a secure backend or CRM before launch.
- Confirm brand details, legal pages, privacy policy, contact details and image/video usage rights.
- Remote property photos and Google Fonts require an internet connection.
- The website includes reduced-motion support for visitors who request less animation.
