# Design & Engineering Rules - Zaraa Birthday Web

## 1. Visual Theme: Soft 3D Doodle & Celestial Keepsake
- Aesthetic Direction: A warm, tactile keepsake experience blending soft 3D clay/puffy icons (gift box, wax-sealed envelope, puffy gold stars) with playful hand-drawn line doodles (dashed curved paths, tiny sparkles, arrows, and washi-tape corners on polaroid cards).
- Anti-Slop Rules:
  - Strictly NO generic purple/blue neon gradients, harsh glow effects, or stiff corporate layouts.
  - Use rounded squircle geometry (`rounded-2xl` to `rounded-3xl`) for cards, modals, and buttons.
  - Apply subtle tactile depth using soft inner highlights (`border border-[#d5b26b]/30`) and gentle elevation shadows rather than heavy black drop-shadows.
  - Use Framer Motion spring physics (`type: "spring", stiffness: 260, damping: 20`) for playful, bouncy interactions.

## 2. Curated Color Palette (Strict)
Use ONLY the following colors and their opacity variants:
- Primary Background (Deep Navy): `#0b1630`
- Secondary Surface / Glass Card (Royal Navy): `#1a3156`
- Accent / Gold Foil / Highlights (Warm Gold): `#d5b26b`
- Tactile Paper / Letter / Polaroid Surface (Champagne Cream): `#f3e9da`
- Primary Light Text / Clean Canvas (Off-White): `#f7f4ee`
- Dark Ink Text on Cream Surface: `#0b1630`

## 3. Typography System (Google Fonts)
- Display & Headings: `'Fraunces', serif` (soft, warm, editorial serif with expressive curves).
- Doodle Notes & Polaroid Captions: `'Caveat', cursive` (handwritten feel for personal notes, doodle callouts, and sticky-note wishes).
- Body, Forms & UI Controls: `'Plus Jakarta Sans', sans-serif` (clean, legible mobile UI font).

## 4. Mobile-First Layout & Media Handling
- Build strictly mobile-first (`max-w-md mx-auto min-h-screen relative overflow-x-hidden`), centered gracefully on desktop viewports.
- Store compressed local photos (`.webp`/`.jpg`) and short video clips (`.mp4` with `preload="metadata"`) inside `public/media/`.

## 5. Architecture, Auth & Database (Firebase Firestore)
- Single Page Application (React + Vite + Tailwind CSS + Framer Motion) so the global `<audio>` background music plays continuously across all steps after initial user interaction.
- Passcode Gate Routing:
  - `2213`: Unlocks Zara's 9-stage interactive birthday journey.
  - `1308`: Unlocks Admin View showing all media items with live comments and Zara's saved Make a Wish entries.
- Backend Persistence:
  - Use Firebase Firestore (`comments` collection keyed by `mediaId`, and `wishes` collection) with real-time `onSnapshot` updates so comments appear immediately under each photo/video card and on the final hanging-card dashboard.
  - Final personal message (Step 8) does NOT save to database; it opens WhatsApp (`https://wa.me/<PHONE_NUMBER>?text=...`) with pre-filled encoded text.

## 6. Mini-Games Specification (4 Floating Objects)
1. Hand Gesture Magic (`@mediapipe/tasks-vision` Hands): Detects Love/Peace hand gestures via webcam to trigger gold particle bursts and secret messages (include fallback/skip option for unsupported in-app browsers).
2. Catch the Stars: Touch-drag basket game catching falling gold stars with positive words.
3. Constellation Connect: Connect numbered stars on the navy sky to draw a heart/initial constellation.
4. Memory Match: Flip and match pairs of memory cards within limited moves.