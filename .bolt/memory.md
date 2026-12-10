# Project memory

## Product intent & audience

- **Lamsaha — Touch Theory** (لمساحة): Arabic RTL educational site making abstract theory tangible via touch interaction, not just reading.
- Three active labs: Photo (upload → tap pixel → RGB/binary/zoom grid), Computer (type tiny code like `print("hi")` or `2+3` → animated CPU execution steps), Network (message → binary → animated packet between two phones).
- Home page shows the 3 active lab cards plus a grey non-clickable teaser card **"رياضيات الواقع - قريباً"** with a "قريباً" badge and text: "صور أي شي، باب، طاولة، شارك، ونحسب لك مساحته ومسافته ومعادلته. حول الرياضيات من كتاب لواقع." (future lab: photo of real object → area/distance/equation).
- Original Math Lab (pizza fractions + rectangle sliders) was fully removed at user request — do not restore.
- Audience: mobile-first, casual learners; Yemeni-teacher style — simple, friendly Arabic phrasing in UI copy.
- No signup, no server storage — all computation client-side (photo never leaves device).

## Brand personality & voice

## Visual design & UX direction

- Warm lab-themed palette, Arabic webfont, RTL layout via `dir="rtl"` and viewport export.
- Big touch-friendly buttons; shared lab header component; home page is a grid of lab cards; coming-soon card is grey with badge and not interactive.
- Interactions: zoomed ×8 pixel grid, animated binary pulse travel between phones.
- "شغّل" (run) action with step-by-step animated CPU stages; example-code shortcut buttons.

## Decisions, constraints & rationale

- Next.js 13.5 + Tailwind 3.3 + shadcn stack; client components carry `"use client"`.
- Tiny safe interpreter built in-house for the Computer Lab (no eval of arbitrary code beyond simple patterns).
- Avoided Tailwind 3.3-only classes (`min-h-14` → `min-h-[3.5rem]`); avoided `Viewport` type import (inline typing with `viewport` export).
- Photo Lab zoom grid typed as flattened single string array to satisfy TS.
- **Mobile file upload pattern (Photo Lab):** never use `display:none` on the hidden file input. Use a real button whose `onClick` calls `document.getElementById('photoInput').click()`, input visually hidden via `opacity: 0` + absolute positioning, `id="photoInput"`. Reset input value after upload so re-selecting the same photo re-triggers change.

## Open questions & assumptions

- Touch behavior unverified on actual devices — the upload fix (button → `input.click()`) needs confirmation that the phone gallery opens.
- Photo Lab pixel precision on high-DPI/touch devices (tap coordinate → pixel mapping) untested.
- "رياضيات الواقع" future lab: real implementation details (photo → area/distance/equation) undefined; assume it may reuse Photo Lab image handling.