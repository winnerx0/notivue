---
name: notivue-ui
description: Design, build, or review any Notivue page, layout, dialog, or UI state using the product's editorial landing page and meeting workspace design system.
---

# Notivue UI

## Start here

1. Read the route and its existing layout before editing. Keep its real data, actions, navigation, and accessibility semantics.
2. Use the colors and type in `src/index.css` and primitives in `src/components/ui`. Use `Header` for public and auth pages and `WorkspaceShell` for authenticated pages.
3. Build the page around the user's primary task. Use its real content to verify spacing and wrapping before calling the design complete.

## Design system

- **Reference direction.** Use the supplied reference boards for editorial spacing, restrained navigation, precise grid lines, a product interface framed by atmosphere, and the contrast between a warm paper surface and a dark product band. Translate these into an original meeting interface. Use Notivue's logo, copy, proportions, and product data.
- **Palette.** Paper and ink define the light theme. Graphite and light text define the dark theme. Vermilion marks the primary action, focus, or an active recording. Deep blue belongs to the photographic product stage. Use semantic Tailwind colors such as `bg-card`, `text-muted-foreground`, `border-border`, and `text-primary`.
- **Type and rhythm.** Use Geist for interface and display text. Use Geist Mono for elapsed time and compact numeric metadata. Set headlines in sentence case with tight leading and tracking. Keep most body text at 14–16 px. Use 8 px spacing increments, 1 px separators, and moderate radii. Reserve deeper shadow and larger radii for elevated overlays and the landing stage.
- **Icons and copy.** Use the existing AudioLines brand mark and Lucide interface icons. Pair unfamiliar actions with a label. Show a tag only when it communicates real state. Keep one clear primary action per page section.
- **Surfaces.** Align headings, panels, and content to shared rails. Prefer borders and tonal surfaces for hierarchy. Keep decorative photography out of task-heavy panels. The product example on the public page uses real HTML, with example data marked as such.

## Page recipes

| Surface | Layout and emphasis |
| --- | --- |
| Landing | Compact navigation, centered headline and CTA, wide photographic stage with a framed Notivue example, then a dark workflow band. |
| Sign in and registration | Shared public navigation, one foreground form, and a supporting product panel on wide screens. On phones, put the form directly after navigation. |
| Meetings dashboard | Persistent workspace navigation, page title, New meeting action, and a scannable list with real meeting dates and transcript state. |
| Meeting | Title and return link above recording, transcript, and Q&A. Use two columns when space permits and stack the panels in task order on phones. Keep recording controls and the composer within reach. |
| Account settings | Shared workspace navigation. Put profile changes first and account deletion in a separate confirmation panel. |
| Loading, errors, empty states, and 404 | Apply the same surfaces and focus states. Explain the state in one sentence and provide the appropriate retry, create, or return action. |

## Verify

- Check desktop and mobile (including 320 px) in light and dark themes. Test long meeting titles, empty meetings, and an active transcript.
- Use shared button, dialog, and input primitives. Verify keyboard focus, labeled icon controls, sufficient contrast, reduced motion, and working primary actions.
- Run the production build and exercise the route's main flow in Chromium. Use fixture data for screenshots and simulated audio or AI responses when credentials are unavailable.
